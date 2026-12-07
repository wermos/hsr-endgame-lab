/**
 * Farm check: which Cavern of Corrosion and which Planar Ornament Extraction is worth the most per Trailblaze Power to this
 * account, and which kind of run is worth more today. On the shared relic-value engine (value.ts), valued exactly as a Relic
 * Recon box (recon.ts): a drop = a random +15 relic, placed where it fits best across the Starward modes' rosters, simulated at
 * every enemy-HP scale against the current builds, the noise rule applied, error-bar units summed over modes.
 *
 *   node dist/optimize.js --farm runs/starward-moc-1036-12.json,runs/starward-pf-2028-4.json,runs/starward-as-3023-4.json
 *        [--samples 8] [--placements 1] [--domains cavern-1211,planar-1012] [--kind cavern|planar] [--plan-only]
 *        [--check-unworn 2] [--workers N] [--scales ...] [--pf-score uncapped] [--moc-score av] [--out runs/farm-<date>]
 *        (writes <out>.md and <out>.json)
 *
 * Method:
 * 1. Drop model (framework/relics/drops.ts, sources in its SOURCES, open guesses assumptions.md FD1-FD5): a domain's drop is
 *    one of its two sets (1/2 each), a slot uniform over the domain's slots, a main stat by MAIN_ODDS, 4 initial lines with 20%,
 *    lines by SUB_WEIGHT, rolls uniform; it is valued at +15. Value per run = FIVE_STARS_PER_RUN x E[value of one drop]; per
 *    40 TP = per run x 40 / the domain's TP cost (domains.json, from the datamine; all 40 at max Equilibrium).
 * 2. Strata (drops.ts `dropStrata`): E[value of one drop] = sum over (set, slot, main stat) of p x E[value | stratum]; lines and
 *    rolls stay random inside a stratum (`--samples` drops each, drops.ts `drawStratumDrop`). Standard error: stratified
 *    (farm-plan.ts `domainEstimate`).
 * 3. Valuation classes (exact, no screen; farm-plan.ts `valuationClass`): a set no fielded member wears (no piece of it in any
 *    mode's build) cannot make a bonus with one piece and breaks worn sets like any foreign piece, so all unworn sets of a kind
 *    share one class, simulated with the lowest unworn set id. Worn sets are simulated as themselves. `--check-unworn N` re-values
 *    N drops of the unworn class with a second unworn set and requires identical results (exit code 1 otherwise).
 *    (A screen on the engine's linear proxy was tried first and dropped, 2026-12-07: one member's SPD weight, a breakpoint
 *    step read as a slope, passed every stratum at ~25 bars.)
 * 4. Common random numbers: the drawn lines depend only on (slot, main stat, sample index) (farm-plan.ts `seedOf`), so every set
 *    is valued on the same lines: domains differ by their sets, not by sampling luck; no draw depends on the selected domains.
 * 5. Each drop is valued like a Recon box (value.ts `screen`, top `--placements` per mode, then `value`). Per domain: the
 *    estimate, P(a drop helps), where the value comes from (character, mode, slot), the top strata. The verdict compares the
 *    best cavern with the best planar per 40 TP (farm-plan.ts `farmVerdict`: a winner only beyond 2 standard errors; the two
 *    estimates are positively correlated by the common draws, so this is conservative).
 * Limits: the value is the FIRST drop's, against the current builds (a second good Body of the same kind is worth less); levelling
 * materials are not costed; a set bonus that needs several new drops (a new 4-piece) is not seen; FD1 (2.1 five-stars per run
 * for both kinds) scales caverns against planar directly.
 * Cost: classes x (slot, main stat) pairs x samples x placements per mode x modes x HP scales sims, printed first for the run and
 * for the full run (`--plan-only` stops there).
 */
import { writeFileSync } from 'node:fs'
import { arg, flag, num } from './cli'
import { addShare, domainEstimate, farmVerdict, runValue, seedOf, topShares, unwornSet, valuationClass, type FarmRow } from './farm-plan'
import { mocScoreOf, pfScoreOf } from './objective'
import { SLOTS } from './search'
import { runProvenance, setMocScore, setPfScore } from './sim'
import { loadEngine } from './value'
import { countedUnits } from './value-rules'
import { domainOfSet, drawStratumDrop, dropStrata, FIVE_STARS_PER_RUN, loadDomains, MAIN_ODDS, rng, type Domain, type DropStratum } from '../relics/drops'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

/** One valuation unit: a class (worn set id or `unworn-<kind>`) x slot x main stat, and its sampled drops' values. */
interface Unit { cls: string, set: { id: string, name: string }, slot: string, main: string, values: number[], where: Map<string, number> }
interface Stratum extends DropStratum { domain: Domain, cls: string }

const short = (d: Domain) => d.name.replace(/^Cavern of Corrosion: /, '')
const unitKey = (cls: string, slot: string, main: string) => `${cls}|${slot}|${main}`

export async function farm(entryUrl: URL, files: string[]): Promise<void> {
  const t0 = performance.now()
  setPfScore(pfScoreOf(arg('pf-score'), 'uncapped'))
  setMocScore(mocScoreOf(arg('moc-score'), 'av'))
  const S = num('samples', 8), P = num('placements', 1), nCheck = num('check-unworn', 2)
  if (!(S >= 2)) throw new Error('--samples must be >= 2 (a stratum\'s standard error needs two drops)')
  const kind = arg('kind')
  if (kind && kind !== 'cavern' && kind !== 'planar') throw new Error(`--kind ${kind}: cavern or planar`)
  const all = loadDomains()
  const want = arg('domains')?.split(',').map(s => s.trim()).filter(Boolean)
  for (const id of want ?? []) if (!all.some(d => d.id === id)) throw new Error(`--domains: no domain ${id} (ids in framework/relics/domains.json)`)
  const selected = all.filter(d => (!want || want.includes(d.id)) && (!kind || d.kind === kind))
  console.log(`Farm check on the value engine (valued as Relic Recon boxes) — PF points ${arg('pf-score') ?? 'uncapped'}; MoC counted ${arg('moc-score') ?? 'av'}; noise rule mean > ${num('noise-k', 2)} x SE; inputs ${files.join(', ')}`)
  console.log(`  domains: ${selected.length} of ${all.length}${want ? ` (--domains ${want.join(',')})` : ''}${kind ? ` (--kind ${kind})` : ''}; ${S} drops per (class, slot, main stat); five-star drops per run ${JSON.stringify(FIVE_STARS_PER_RUN)} (drops.ts, FD1)`)
  const eng = await loadEngine(entryUrl, files)
  const { ctx, modes } = eng
  console.log(`  export: ${ctx.exportPath.split(/[\\/]/).at(-1)}`)

  // ---- (3) valuation classes: the sets any fielded member wears (any mode's build) keep their own; the rest share one per kind
  const worn = new Set(modes.flatMap(m => m.keys.flatMap(k => Object.values(eng.build[k]).map(uid => eng.judge.relicOf(uid).set_id))))
  const unworn = { cavern: unwornSet(all, 'cavern', worn), planar: unwornSet(all, 'planar', worn) }
  const setOfClass = (cls: string, k: Domain['kind']) => (cls.startsWith('unworn-') ? unworn[k] : all.flatMap(d => d.sets).find(s => s.id === cls)!)
  const strata: Stratum[] = all.flatMap(d => dropStrata(d).map(s => ({ ...s, domain: d, cls: valuationClass(s.set.id, d.kind, worn) })))
  const unitsOf = (ds: Domain[]) => {
    const u = new Map<string, Unit>()
    for (const s of strata.filter(x => ds.includes(x.domain))) {
      const key = unitKey(s.cls, s.slot, s.main)
      if (!u.has(key)) u.set(key, { cls: s.cls, set: setOfClass(s.cls, s.domain.kind), slot: s.slot, main: s.main, values: [], where: new Map() })
    }
    return u
  }
  const wornIn = (k: Domain['kind']) => all.filter(d => d.kind === k).flatMap(d => d.sets).filter(s => worn.has(s.id)).map(s => s.name)
  console.log(`\nValuation classes: worn cavern sets (${wornIn('cavern').length}): ${wornIn('cavern').join(', ')}; worn planar sets (${wornIn('planar').length}): ${wornIn('planar').join(', ')}; every other set of a kind is valued as one unworn class (simulated as ${unworn.cavern.name} / ${unworn.planar.name})`)
  // Sims per drop: per mode P placements x the node's settings (its own + the alternatives, value.ts --settings-top) x its HP scales.
  const perDrop = P * modes.reduce((t, m) => t + m.entries.reduce((a, i) => a + (1 + (eng.alts.get(i)?.length ?? 0)) * (eng.scaleIdxOf.get(i)?.length ?? eng.std.length), 0) / m.entries.length, 0)
  const fullUnits = unitsOf(all), units = unitsOf(selected)
  console.log(`  full run (every domain): ${fullUnits.size} (class, slot, main stat) units x ${S} drops = ${fullUnits.size * S} drops x ~${perDrop.toFixed(0)} sims (modes x placements x node settings x HP scales, mean over nodes) = ~${Math.round(fullUnits.size * S * perDrop)} sims (cached sims are not repeated) instead of ${strata.length} strata`)
  console.log(`  this run: ${units.size} units x ${S} drops = ${units.size * S} drops, ~${Math.round(units.size * S * perDrop)} sims`)
  if (flag('plan-only')) { await eng.close(); return }

  // ---- (4)-(5) draw (common random numbers per slot and main stat) and value, one class at a time (progress per class)
  const r0 = performance.now()
  const draw = (u: Unit, i: number): ScanRelic => {
    const d = domainOfSet(all, u.set.id)
    const r = rng(seedOf(`${u.slot}|${u.main}`))
    let drop
    for (let j = 0; j <= i; j++) drop = drawStratumDrop(r, d, d.sets.findIndex(s => s.id === u.set.id), u.slot, u.main, `farm:${u.cls}:${u.slot}:${u.main}:${j}`)
    return drop!.relic as unknown as ScanRelic
  }
  for (const cls of [...new Set([...units.values()].map(u => u.cls))]) {
    const us = [...units.values()].filter(u => u.cls === cls)
    const tC = performance.now(), s0 = eng.judge.pool.sims
    const items = us.flatMap(u => Array.from({ length: S }, (_, i) => ({ u, relic: draw(u, i) })))
    const vals = await eng.value(items.map(it => ({ relic: it.relic, placements: eng.screen(it.relic, P) })))
    vals.forEach((v, n) => {
      const u = items[n].u
      u.values.push(v.units)
      for (const b of v.best) {
        if (!b || countedUnits(b) <= 0) continue
        addShare(u.where, `${ctx.charName(ctx.memberOf.get(b.key)!.m.character)} (${modes[b.m].mode.toUpperCase()}) ${u.slot}${b.breaks ? ` [${b.breaks}]` : ''}`, countedUnits(b))
      }
    })
    const helps = items.filter((_, n) => vals[n].units > 0).length
    console.log(`  ${cls.startsWith('unworn') ? `${cls} (as ${us[0].set.name})` : us[0].set.name}: ${items.length} drops, ${eng.judge.pool.sims - s0} sims, ${((performance.now() - tC) / 1000).toFixed(0)} s; ${helps} drops with value > 0`)
  }
  // Exactness check of the unworn class: the same drops relabelled to a second unworn set must give identical values.
  const check: Array<{ unit: string, a: string, b: string, same: boolean, units: [number, number] }> = [] // --check-unworn per kind
  for (const k of ['cavern', 'planar'] as const) {
    // The unworn drops with the highest values (a drop worth 0 would pass trivially).
    const picks = [...units.values()].filter(u => u.cls === `unworn-${k}`).flatMap(u => u.values.map((v, i) => ({ u, i, v }))).sort((a, b) => b.v - a.v).slice(0, nCheck)
    if (!picks.length) continue
    const alt = unwornSet(all, k, new Set([...worn, unworn[k].id]))
    const pairs = picks.map(({ u, i }) => { const a = draw(u, i); return { u, a, b: { ...a, set_id: alt.id, name: alt.name, _uid: `${a._uid}:alt` } as ScanRelic } })
    const vs = await eng.value(pairs.flatMap(p => [p.a, p.b].map(relic => ({ relic, placements: eng.screen(relic, P) }))))
    pairs.forEach((p, n) => {
      const va = vs[2 * n], vb = vs[2 * n + 1]
      const sig = (v: typeof va) => JSON.stringify(v.best.map(x => (x ? [x.m, x.key, x.deltas] : null)))
      check.push({ unit: `${p.u.slot} ${p.u.main}`, a: unworn[k].name, b: alt.name, same: va.units === vb.units && sig(va) === sig(vb), units: [va.units, vb.units] })
    })
  }
  if (check.length) console.log(`  unworn-class check: ${check.filter(c => c.same).length}/${check.length} drops identical with a second unworn set (${check.map(c => `${c.unit}: ${c.a} ${c.units[0].toFixed(3)} vs ${c.b} ${c.units[1].toFixed(3)}`).join('; ')})`)
  if (check.some(c => !c.same)) { console.log('  UNWORN-CLASS CHECK FAILED: unworn sets are not interchangeable here; the class reduction is invalid'); process.exitCode = 1 }
  const simSeconds = (performance.now() - r0) / 1000

  // ---- per domain
  const rows = selected.map(d => {
    const xs = strata.filter(x => x.domain === d).map(x => ({ ...x, u: units.get(unitKey(x.cls, x.slot, x.main))! }))
    const est = domainEstimate(xs.map(x => ({ p: x.p, values: x.u.values })))
    const rv = runValue(est, FIVE_STARS_PER_RUN[d.kind], d.tpCost)
    // Where the value comes from: each stratum's contributions weighted by p / n (they sum to E[value of one drop]).
    const where = new Map<string, number>(), bySet = new Map<string, number>(), byStratum = new Map<string, number>()
    for (const x of xs) {
      for (const [k, v] of x.u.where) addShare(where, k, x.p * v / x.u.values.length)
      const c = x.p * x.u.values.reduce((t, v) => t + v, 0) / x.u.values.length
      addShare(bySet, x.set.name, c)
      addShare(byStratum, `${x.set.name} ${x.slot} ${x.main}`, c)
    }
    return { d, est, rv, where: topShares(where, 5), bySet: topShares(bySet, 2), byStratum: topShares(byStratum, 5), xs }
  }).sort((a, b) => b.rv.per40 - a.rv.per40)
  const verdict = farmVerdict(rows.map((x): FarmRow => ({ kind: x.d.kind, name: short(x.d), per40: x.rv.per40, per40Se: x.rv.per40Se })))
  const pc = (x: number) => `${(100 * x).toFixed(0)}%`
  const shareText = (xs: Array<{ key: string, share: number }>) => xs.map(x => `${x.key} ${pc(x.share)}`).join('; ') || '-'
  const setText = (d: Domain) => d.sets.map(s => `${s.name}${worn.has(s.id) ? '' : ' (unworn)'}`).join(' / ')
  console.log('\nRanked by expected value per 40 TP (error-bar units, +- standard error of the sampling):')
  rows.forEach((x, i) => console.log(`  ${String(i + 1).padStart(2)} ${x.d.kind.padEnd(6)} ${short(x.d).slice(0, 40).padEnd(40)} ${x.rv.per40.toFixed(3)} +- ${x.rv.per40Se.toFixed(3)} per 40 TP; P(drop helps) ${(100 * x.est.pHelps).toFixed(1)}%; from ${shareText(x.where.slice(0, 3))}`))
  console.log(`\n${verdict}`)
  await eng.close()

  // ---- outputs
  const wall = (performance.now() - t0) / 1000
  const date = new Date().toLocaleDateString('sv-SE') // local YYYY-MM-DD
  const out = arg('out') ?? `runs/farm-${date}`
  const prov = runProvenance(ctx.exportPath, modes.map(m => m.prefix), { pfScore: arg('pf-score') ?? 'uncapped', mocScore: eng.mocScore, inputs: files.join(',') })
  const md: string[] = []
  md.push(`# Farm check ${date} (PROVISIONAL: the engine is still changing)`, '')
  md.push(`Made by \`node dist/optimize.js ${prov.args.join(' ')}\` (framework/optimizer/farm.ts; method in its header). Export: \`${prov.export}\`.`, '')
  md.push(`**${verdict}**`, '')
  if (want || kind) md.push(`(A partial run: ${selected.length} of ${all.length} domains${want ? `, --domains ${want.join(',')}` : ''}${kind ? `, --kind ${kind}` : ''}.)`, '')
  md.push('Rosters valued (value.ts; per mode the roster the Starward run recommends, else the current one on current builds):', '')
  for (const m of modes) md.push(`- **${m.mode.toUpperCase()} ${m.prefix}** (${m.file.split(/[\\/]/).at(-1)}): ${m.teams.map((t, n) => `n${n + 1} ${t}${m.settings[n] ? ` [${m.settings[n]}]` : ''}`).join(', ')} — ${m.build === 'recommended' ? 'recommended build (after the benefit check)' : 'current builds'}`)
  md.push('', `**Value of a drop** = what Relic Recon gives a box (recon.ts): the drop at +15, placed on the top ${P} member(s) per mode by the proxy screen, simulated at enemy Max HP x ${eng.std.join(' / ')} (noisy nodes: ${eng.scales.length} scales), the best placement's mean gain per mode in error-bar units (MoC: AV/100 over the team's bar; PF/AS: relative points over the bar), summed over modes; a gain that fails the noise rule (mean > ${eng.noiseK} x SE over the paired scales) counts 0. PF points ${arg('pf-score') ?? 'uncapped'}, MoC counted ${eng.mocScore}. SPD-lowering placements ${eng.allowSpd ? 'counted (--allow-spd-lowering)' : 'left out (CLAUDE.md OP2)'}.`)
  md.push(`**Per run** = ${FIVE_STARS_PER_RUN.cavern} (cavern) / ${FIVE_STARS_PER_RUN.planar} (planar) five-star drops x E[value of one drop] (drops.ts FIVE_STARS_PER_RUN, assumption FD1); **per 40 TP** = per run x 40 / the domain's TP cost (all 40 at max Equilibrium, domains.json from the datamine). E[value of one drop] = sum over (set, slot, main stat) strata of p x the mean of ${S} sampled drops (drops.ts \`dropStrata\` / \`drawStratumDrop\`: sets 1/2 each (FD2), slots uniform (FD3), main stats by MAIN_ODDS (Feet SPD 12.4%, FD5), 4 lines with 20%); +- = the stratified standard error of that sampling (the drop model's guesses FD1-FD5 are not in it). Every set is valued on the same drawn lines per slot and main stat (common random numbers), so differences between domains come from their sets.`)
  md.push(`**Sets:** worn by a fielded member (valued as themselves): cavern ${wornIn('cavern').join(', ')}; planar ${wornIn('planar').join(', ')}. Every other set is "unworn": one piece cannot make a bonus, so all unworn sets of a kind are one class (simulated as ${unworn.cavern.name} / ${unworn.planar.name})${check.length ? `; check: ${check.filter(c => c.same).length} of ${check.length} drops gave identical results with a second unworn set` : ''}.`)
  md.push(`**Limits:** the value is the FIRST drop's, against the current builds (diminishing returns after a good piece lands); levelling materials are not costed; a set bonus that needs several new drops (a new 4-piece) is not seen.`, '')
  if (eng.downedNodes.size) md.push(...[...eng.downedNodes.values()].map(d => `- NOT VALUED (downed allies on this build): ${d}`), '')
  md.push('| # | kind | domain | sets | TP | E[value] per run | per 40 TP | P(a drop helps) | value from (character, mode, slot) | by set |', '|---|---|---|---|---|---|---|---|---|---|')
  rows.forEach((x, i) => md.push(`| ${i + 1} | ${x.d.kind} | ${short(x.d)} | ${setText(x.d)} | ${x.d.tpCost} | ${x.rv.perRun.toFixed(3)} +- ${x.rv.perRunSe.toFixed(3)} | **${x.rv.per40.toFixed(3)}** +- ${x.rv.per40Se.toFixed(3)} | ${(100 * x.est.pHelps).toFixed(1)}% | ${shareText(x.where)} | ${shareText(x.bySet)} |`))
  md.push('', '## Top strata per domain (set, slot, main stat: share of the domain\'s value)', '')
  for (const x of rows) md.push(`- **${short(x.d)}**: ${shareText(x.byStratum)}`)
  md.push('', `Compute: ${eng.judge.pool.sims} sims, ${(wall / 60).toFixed(1)} min on ${eng.judge.pool.size} workers (${(simSeconds / 60).toFixed(1)} min valuing drops).`, '')
  writeFileSync(`${out}.md`, md.join('\n'))
  writeFileSync(`${out}.json`, JSON.stringify({
    provenance: prov,
    date, files, export: prov.export, verdict, partial: !!(want || kind), pfScore: arg('pf-score') ?? 'uncapped', mocScore: eng.mocScore, allowSpdLowering: eng.allowSpd, noiseK: eng.noiseK,
    standardScales: eng.std, scales: eng.scales, noise: eng.noiseRows, minRel: eng.minRel, samples: S, placements: P, fiveStarsPerRun: FIVE_STARS_PER_RUN,
    mainOdds: MAIN_ODDS, slots: SLOTS, wornSets: [...worn].sort(), unwornClass: unworn, unwornCheck: check,
    modes: modes.map(m => ({ mode: m.mode, prefix: m.prefix, file: m.file, teams: m.teams, settings: m.settings, build: m.build, rosterBase: m.rosterBase })),
    domains: rows.map(x => ({
      id: x.d.id, kind: x.d.kind, name: x.d.name, tpCost: x.d.tpCost, sets: x.d.sets.map(s => ({ ...s, worn: worn.has(s.id) })), perDrop: x.est.mean, perDropSe: x.est.se, ...x.rv,
      pHelps: x.est.pHelps, where: x.where, bySet: x.bySet, byStratum: x.byStratum,
      strata: x.xs.map(y => ({ set: y.set.name, slot: y.slot, main: y.main, p: y.p, class: y.cls })),
    })),
    units: [...units.values()].map(u => ({ class: u.cls, set: u.set.name, slot: u.slot, main: u.main, values: u.values, where: Object.fromEntries(u.where) })),
    notValued: [...eng.downedNodes.values()], sims: eng.judge.pool.sims, wallSeconds: wall, simSeconds,
  }))
  console.log(`\n${eng.judge.pool.sims} sims, ${(wall / 60).toFixed(1)} min; wrote ${out}.md and ${out}.json`)
}
