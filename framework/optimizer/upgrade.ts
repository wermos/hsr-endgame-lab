/**
 * Upgrade planner: which relics to level, to what level, and when to stop (user, 2026-12-06: "give me a list of relics to
 * upgrade to see if they're better or not; for each one, till what level to go, when to stop"). Holistic: every outcome is
 * valued by the team sim on the period's real stages, on every member of every fielded roster (value.ts), not per piece.
 *
 *   node dist/optimize.js --upgrade runs/starward-moc-1036-12.json,runs/starward-pf-2028-4.json,runs/starward-as-3023-4.json
 *        [--top 40] [--samples 24] [--placements 2] [--stop-p 0.2] [--spot 0] [--workers N] [--scales 0.96,0.98,1,1.02,1.04]
 *        [--pf-score uncapped] [--out runs/upgrade-<date>]   (writes <out>.md and <out>.json)
 *
 * 1. Candidates: the export's 5-star relics below +15 (equipped or not; the scenarios read the newest export).
 * 2. Prefilter (cheap upper bound, no sims): per relic and per member slot of every fielded roster, the best case = every
 *    random roll into the line the member's sim-derived proxy values most (core.ts `memberWeights` on the mode's build), at
 *    the HIGH tier, priced by the proxy against the worn piece; placements that lose an active set bonus are left out; per mode
 *    the best placement (floored at 0) in error-bar units, summed over modes. The top `--top` relics by this bound go on.
 *    `--spot N` also runs the full method on N relics below the cut (half just below it, half at random) to check the cut.
 * 3. Outcomes (upgrade-plan.ts): remaining upgrades = 5 - floor(level / 3); a 3-liner's first upgrade adds its known 4th line
 *    (`preview_substats`); every other roll goes into one of the 4 lines (1/4 each), priced at the MID tier. The line-count
 *    compositions (<= 56) with multinomial probabilities; at most `--samples` are simulated (all of them when there are fewer;
 *    else the 4 extremes + a probability-weighted sample), the others take the nearest simulated composition's result.
 * 4. Each simulated composition = a +15 copy of the relic, valued by value.ts on the relic's placements: per mode the top-1
 *    placement of each composition by the proxy screen, pooled over the compositions, the `--placements` most likely per mode
 *    (plus the member wearing the relic in that build, if any). Value = sum over modes of the best placement's mean gain over the
 *    enemy-HP scales, in error-bar units.
 * 5. Per relic: E[value]; P(worth it) = P(the finished relic passes the benefit check in at least one mode: gain > 0 at every HP
 *    scale and >= 1% of the roster's value on average, robust.ts; ~0.2 error bars); P(>= half a bar) as a stricter column;
 *    the placement it would win.
 * 6. Stop rule (upgrade-plan.ts `decisionTree`): at each milestone, given the rolls so far, P(worth it at +15); level on iff it is
 *    >= `--stop-p` (default 20%: below it more than 4 in 5 relics levelled on end up unused, so their materials are mostly
 *    wasted; a policy choice, tune it), and stop at once when no remaining outcome can win (P = 0).
 * Cost: sims = sum over relics of (simulated compositions x placements x HP scales), plus ~500 proxy probe sims and 45
 * baseline sims; printed before the run.
 */
import { basename } from 'node:path'
import { writeFileSync } from 'node:fs'
import { arg, flag, num } from './cli'
import { pfScoreOf } from './objective'
import { setPfScore } from './sim'
import { compositions, decisionTree, describeTree, fillNearest, finalLines, lineName, pickCompositions, planOf, showSub, type TreeNode, type UpgradePlan } from './upgrade-plan'
import { loadEngine, type Placement, type RelicValue } from './value'
import type { ExportRelic } from '../relics/oracle'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

function rng(seed: number) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}

/** A +15 copy of `r` with `add` rolls per line at tier step `tierStep` each. */
export function levelled(r: ExportRelic, plan: UpgradePlan, add: number[], tierStep: number, tag: string): ScanRelic {
  const { preview_substats: _p, ...rest } = r as ExportRelic & { preview_substats?: unknown }
  return { ...rest, level: 15, location: '', substats: finalLines(plan, add, tierStep), _uid: `up:${r._uid}:${tag}` } as unknown as ScanRelic
}

interface Row {
  uid: string, slot: string, set: string, main: string, level: number, owner: string, lines: string, bound: number, boundRank: number
  pWorth: number, pHalfBar: number, eValue: number, placement: string, placementsTried: string[], instruction: string, tree: string[]
  compositions: number, simulated: number, massSimulated: number, sims: number, spot: boolean, root: TreeNode
  perComposition: Array<{ add: number[], p: number, units: number, worth: boolean, posShare: number, best: string[] }>
}

export async function upgrade(entryUrl: URL, files: string[]): Promise<void> {
  const t0 = performance.now()
  setPfScore(pfScoreOf(arg('pf-score'), 'uncapped'))
  const K = num('top', 40), S = num('samples', 24), P = num('placements', 2), pStop = num('stop-p', 0.2), spot = num('spot', 0)
  console.log(`Upgrade planner — PROVISIONAL (engine still changing); PF points counted ${arg('pf-score') ?? 'uncapped'}; inputs ${files.join(', ')}`)
  const eng = await loadEngine(entryUrl, files, { weights: !flag('self-test') })
  const { ctx, modes } = eng
  console.log(`  export: ${basename(ctx.exportPath)}`)
  if (flag('self-test')) {
    const d = await eng.selfTest()
    console.log(`  self-test: each member's worn Head copied and put back -> largest change ${d} (must be 0)`)
    await eng.close()
    return
  }

  // ---- (2) prefilter: proxy upper bound
  const cands = ctx.exp.relics.filter(r => r.rarity === 5 && r.level < 15) as Array<ExportRelic & { preview_substats?: Array<{ key: string, count: number, step: number }> }>
  const bounds: Array<{ r: ExportRelic, plan: UpgradePlan, bound: number, by: string[] }> = []
  let unreadable = 0
  for (const r of cands) {
    let plan: UpgradePlan
    try { plan = planOf(r as never) } catch { unreadable++; continue }
    const best = plan.n === 0
      ? [levelled(r, plan, [0, 0, 0, 0], 2, 'ub')]
      : [0, 1, 2, 3].map(i => levelled(r, plan, [0, 1, 2, 3].map(j => (j === i ? plan.n : 0)), 2, `ub${i}`))
    let bound = 0
    const by: string[] = []
    modes.forEach((m, mi) => {
      let bm = 0, bk = ''
      for (const k of m.keys) {
        if (eng.breaksSet(k, best[0])) continue
        for (const h of best) { const g = eng.proxyGain(m, k, h); if (g > bm) { bm = g; bk = eng.who({ m: mi, key: k }) } }
      }
      bound += bm
      if (bk) by.push(`${bk} ${bm.toFixed(3)}`)
    })
    bounds.push({ r, plan, bound, by })
  }
  bounds.sort((a, b) => b.bound - a.bound)
  const chosen = bounds.slice(0, K).map((b, i) => ({ ...b, rank: i + 1, spot: false }))
  if (spot > 0) {
    const below = bounds.slice(K)
    const r = rng(7)
    const near = below.slice(0, Math.ceil(spot / 2))
    const rest = below.slice(near.length).filter(b => b.bound > 0)
    const far: typeof rest = []
    while (far.length < spot - near.length && rest.length) far.push(rest.splice(Math.floor(r() * rest.length), 1)[0])
    for (const b of [...near, ...far]) chosen.push({ ...b, rank: bounds.indexOf(b) + 1, spot: true })
  }
  const nPos = bounds.filter(b => b.bound > 0).length
  console.log(`\nPrefilter: ${cands.length} five-star relics below +15 (${unreadable} unreadable); ${nPos} have a positive best-case proxy bound; top ${K} kept (bound ${chosen[0]?.bound.toFixed(3)} .. ${chosen[Math.min(K, chosen.length) - 1]?.bound.toFixed(3)} error bars)${spot ? ` + ${chosen.length - Math.min(K, bounds.length)} spot-check relics below the cut` : ''}`)
  for (const b of bounds.slice(0, 10)) console.log(`    bound ${b.bound.toFixed(3)} ${b.r._uid} ${b.r.slot} ${b.r.name} ${b.r.mainstat}: ${b.by.join('; ')}`)
  const nComp = chosen.reduce((t, c) => t + Math.min(S, compositions(c.plan.n).length), 0)
  console.log(`  planned: ${nComp} simulated compositions x up to ${P * modes.length} placements x ${eng.scales.length} HP scales = at most ${nComp * P * modes.length * eng.scales.length} sims (fewer: shared builds are cached)`)

  // ---- (3)-(6) per relic
  const rows: Row[] = []
  const rnd = rng(20261206)
  for (const [ci, c] of chosen.entries()) {
    const tR = performance.now(), s0 = eng.judge.pool.sims
    const { r, plan } = c
    const comps = compositions(plan.n)
    const idx = pickCompositions(comps, S, rnd)
    const hyps = idx.map(i => levelled(r, plan, comps[i].add, 1, comps[i].add.join('')))
    // Placements: the proxy screen's top-1 per mode for each simulated composition, pooled by probability; the P most likely per mode.
    const tally = new Map<string, { pl: Placement, w: number }>()
    idx.forEach((i, n) => { for (const pl of eng.screen(hyps[n], 1)) { const k = `${pl.m}|${pl.key}`; const t = tally.get(k) ?? { pl, w: 0 }; t.w += comps[i].p; tally.set(k, t) } })
    const placements: Placement[] = modes.flatMap((m, mi) => {
      const top = [...tally.values()].filter(t => t.pl.m === mi).sort((a, b) => b.w - a.w).slice(0, P).map(t => t.pl)
      const holder = m.keys.find(k => eng.build[k][r.slot] === r._uid)
      if (holder && !top.some(p => p.key === holder)) top.push({ m: mi, key: holder })
      return top
    })
    const vals: RelicValue[] = await eng.value(hyps.map(h => ({ relic: h, origUid: r._uid, placements })))
    const units = fillNearest(comps, new Map(idx.map((i, n) => [i, vals[n].units])))
    const worth = fillNearest(comps, new Map(idx.map((i, n) => [i, vals[n].worth ? 1 : 0])))
    const eValue = comps.reduce((t, x, i) => t + x.p * units[i], 0)
    const pWorth = comps.reduce((t, x, i) => t + x.p * worth[i], 0)
    const pHalf = comps.reduce((t, x, i) => t + x.p * (units[i] >= 0.5 ? 1 : 0), 0)
    // The placement it would win: expected units of each placement when it is a mode's best, over the simulated compositions.
    const win = new Map<string, number>()
    const pSim = idx.reduce((t, i) => t + comps[i].p, 0)
    idx.forEach((i, n) => vals[n].best.forEach(b => { if (b && b.units > 0) win.set(eng.who(b), (win.get(eng.who(b)) ?? 0) + comps[i].p * b.units / pSim) }))
    const top = [...win].sort((a, b) => b[1] - a[1])[0]
    const startLevel = plan.previewFirst ? plan.levels[0] : r.level
    const tree = decisionTree(plan.n, comps, worth, units, pStop, startLevel, plan.previewFirst ? plan.levels.slice(1) : plan.levels)
    const names = plan.lines.map(l => lineName(l.key))
    const pv = plan.previewFirst ? `level to +${plan.levels[0]} (adds the known 4th line ${names[3]}); then ` : ''
    const desc = describeTree(tree, names)
    const instruction = plan.n === 0
      ? (pWorth >= pStop ? `${pv}done: worth it (P ${Math.round(100 * pWorth)}%)` : `do not level (P ${Math.round(100 * pWorth)}%)`)
      : tree.decision === 'stop'
        ? (pWorth <= 1e-12 ? 'do not level: no outcome wins' : `do not level (P(worth it) ${Math.round(100 * pWorth)}% < ${Math.round(100 * pStop)}%)`)
        : `${pv}${desc[0] ?? ''}`
    const lines = r.substats.map(s => showSub(s.key, s.value)).join(', ') + (plan.previewFirst ? ` [+ ${showSub(plan.lines[3].key, (r as { preview_substats?: Array<{ value: number }> }).preview_substats?.[0]?.value ?? 0)} at +${plan.levels[0]}]` : '')
    const row: Row = {
      uid: r._uid, slot: r.slot, set: r.name ?? r.set_id, main: r.mainstat, level: r.level, owner: r.location ? ctx.charName(r.location) : 'unequipped', lines,
      bound: c.bound, boundRank: c.rank, pWorth, pHalfBar: pHalf, eValue, placement: top ? `${top[0]}` : '(none gains)', placementsTried: placements.map(eng.who),
      instruction, tree: plan.previewFirst && tree.decision !== 'stop' ? [`level to +${plan.levels[0]} (adds the known 4th line ${names[3]})`, ...desc] : desc,
      compositions: comps.length, simulated: idx.length, massSimulated: pSim, sims: eng.judge.pool.sims - s0, spot: c.spot, root: tree,
      perComposition: idx.map((i, n) => ({ add: comps[i].add, p: comps[i].p, units: vals[n].units, worth: vals[n].worth, posShare: Math.max(0, ...vals[n].best.map(b => b?.posShare ?? 0)), best: vals[n].best.map(b => (b ? `${eng.who(b)} ${b.units.toFixed(3)}` : '-')) })),
    }
    rows.push(row)
    console.log(`  [${ci + 1}/${chosen.length}]${c.spot ? ' SPOT' : ''} ${r._uid.padStart(6)} ${r.slot.padEnd(13)} +${r.level} ${(r.name ?? '').slice(0, 26).padEnd(26)} ${r.mainstat.padEnd(18)} bound ${c.bound.toFixed(3)}  P(worth) ${(100 * pWorth).toFixed(0).padStart(3)}%  E ${eValue.toFixed(3)}  ${idx.length}/${comps.length} comps, ${row.sims} sims, ${((performance.now() - tR) / 1000).toFixed(0)} s  -> ${instruction}`)
  }
  await eng.close()

  const main = rows.filter(x => !x.spot).sort((a, b) => b.pWorth - a.pWorth || b.eValue - a.eValue)
  const spots = rows.filter(x => x.spot)
  const rankIn = (x: { pWorth: number, eValue: number }) => main.filter(y => y.pWorth > x.pWorth || (y.pWorth === x.pWorth && y.eValue > x.eValue)).length + 1
  const wall = (performance.now() - t0) / 1000
  const date = new Date().toLocaleDateString('sv-SE') // local YYYY-MM-DD
  const out = arg('out') ?? `runs/upgrade-${date}`
  const md: string[] = []
  md.push(`# Upgrade plan ${date} (PROVISIONAL: the engine is still changing)`, '')
  md.push(`Made by \`node dist/optimize.js --upgrade ${files.join(',')}\` (framework/optimizer/upgrade.ts; method in its header). Export: \`${ctx.exportPath.split(/[\\/]/).at(-1)}\`.`, '')
  md.push('Rosters valued (value.ts; per mode the roster the Starward run recommends, else the current one on current builds):', '')
  for (const m of modes) md.push(`- **${m.mode.toUpperCase()} ${m.prefix}** (${m.file.split(/[\\/]/).at(-1)}): ${m.teams.map((t, n) => `n${n + 1} ${t}${m.settings[n] ? ` [${m.settings[n]}]` : ''}`).join(', ')} — ${m.build === 'recommended' ? 'recommended build (after the benefit check)' : 'current builds'}`)
  md.push('', `Value = sum over modes of the best placement's mean gain over enemy Max HP x ${eng.scales.join(' / ')}, in error-bar units (MoC: AV/100 over the team's bar; PF/AS: relative points over the 5% bar). PF points ${arg('pf-score') ?? 'uncapped'} (objective.ts \`pfPoints\`, user 2026-12-06).`)
  md.push(`**P(worth it)** = P(the finished relic passes the benefit check in at least one mode: gain > 0 at every HP scale and >= ${(100 * eng.minRel).toFixed(0)}% of the roster's value on average; about 0.2 error bars). **P(>=½ bar)** = P(value >= 0.5 error bars). **Stop rule:** level on while P(worth it | rolls so far) >= ${Math.round(100 * pStop)}%; stop at once when nothing left can win.`)
  md.push(`Future rolls at the mid tier; line choice exact (compositions). Lines shown as the game shows them (percent truncated, flat floored; show.mjs). A 3-liner's known 4th line is shown in [brackets] with the level it appears at.`, '')
  md.push(`Prefilter: ${cands.length} five-star relics below +15; ${nPos} with a positive best-case proxy bound (all rolls high into the line the member values most; set-breaking placements left out); the top ${K} by the bound are valued in full.`)
  md.push(`Compute: ${eng.judge.pool.sims} sims, ${(wall / 60).toFixed(1)} min on ${eng.judge.pool.size} workers (at most ${S} compositions x ${P} placements per mode x ${eng.scales.length} scales per relic).`, '')
  md.push('| # | uid | slot | set | main | lvl | lines now | worn by | best placement | P(worth it) | P(>=½ bar) | E[value] | instruction |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|')
  main.forEach((x, i) => md.push(`| ${i + 1} | ${x.uid} | ${x.slot} | ${x.set} | ${x.main} | +${x.level} | ${x.lines} | ${x.owner} | ${x.placement} | ${(100 * x.pWorth).toFixed(0)}% | ${(100 * x.pHalfBar).toFixed(0)}% | ${x.eValue.toFixed(3)} | ${x.instruction} |`))
  if (spots.length) {
    md.push('', `## Spot check of the prefilter (${spots.length} relics below the cut, valued in full)`, '')
    md.push('| uid | bound rank | P(worth it) | E[value] | would rank | instruction |', '|---|---|---|---|---|---|')
    for (const x of spots) md.push(`| ${x.uid} | ${x.boundRank} | ${(100 * x.pWorth).toFixed(0)}% | ${x.eValue.toFixed(3)} | ${rankIn(x)} of ${main.length + 1} | ${x.instruction} |`)
  }
  md.push('', '## Decision trees (relics worth levelling now)', '')
  for (const x of main.filter(y => y.root.decision === 'continue' || (y.root.decision === 'done' && y.pWorth >= pStop))) {
    md.push(`**${x.uid}** ${x.slot} ${x.set} (${x.main}, +${x.level}; ${x.simulated}/${x.compositions} compositions simulated, ${(100 * x.massSimulated).toFixed(0)}% of the probability; placements tried: ${x.placementsTried.join('; ')})`, '')
    for (const l of x.tree) md.push(`- ${l}`)
    md.push('')
  }
  writeFileSync(`${out}.md`, md.join('\n'))
  writeFileSync(`${out}.json`, JSON.stringify({
    date, files, export: basename(ctx.exportPath), pfScore: arg('pf-score') ?? 'uncapped', scales: eng.scales, minRel: eng.minRel, stopP: pStop, top: K, samples: S, placements: P,
    modes: modes.map(m => ({ mode: m.mode, prefix: m.prefix, file: m.file, teams: m.teams, settings: m.settings, build: m.build, rosterBase: m.rosterBase })),
    prefilter: { candidates: cands.length, positive: nPos, bounds: bounds.slice(0, 200).map((b, i) => ({ rank: i + 1, uid: b.r._uid, bound: b.bound })) },
    relics: main.map(({ root: _r, ...x }) => ({ ...x, tree: x.tree })), trees: Object.fromEntries(main.map(x => [x.uid, x.root])),
    spot: spots.map(({ root: _r, ...x }) => ({ ...x, wouldRank: rankIn(x) })),
    sims: eng.judge.pool.sims, wallSeconds: wall,
  }, null, 1))
  console.log(`\n${eng.judge.pool.sims} sims, ${(wall / 60).toFixed(1)} min; wrote ${out}.md and ${out}.json`)
}
