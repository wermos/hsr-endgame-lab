/**
 * Upgrade planner: which relics to level, to what level, and when to stop (user, 2026-12-06: "give me a list of relics to
 * upgrade to see if they're better or not; for each one, till what level to go, when to stop"). Holistic: every outcome is
 * valued by the team sim on the period's real stages, on every member of every fielded roster (value.ts), not per piece.
 *
 *   node dist/optimize.js --upgrade runs/starward-moc-1036-12.json,runs/starward-pf-2028-4.json,runs/starward-as-3023-4.json
 *        [--top 40] [--samples 24] [--placements 2] [--stop-p 0.05] [--spot 0] [--workers N] [--scales 0.96,0.98,1,1.02,1.04]
 *        [--pf-score uncapped] [--allow-spd-lowering] [--relics uid,uid] [--attempt-top 5] [--out runs/upgrade-<date>]
 *        (writes <out>.md and <out>.json; --relics values just those relics, for probes)
 *
 * 1. Candidates: the export's 5-star relics below +15 (equipped or not; the scenarios read the newest export).
 * 2. Prefilter (a proxy screen, no sims; NOT an upper bound: the proxy is linear in stats while the sim has set bonuses, SPD
 *    thresholds and kill steps, so `--spot` checks relics below the cut, review F-11): per relic and per member slot of every fielded roster, the best case = every
 *    random roll into the line the member's sim-derived proxy values most (core.ts `memberWeights` on the mode's build), at
 *    the HIGH tier, priced by the proxy against the worn piece, minus the measured value of any set tier it breaks (value.ts:
 *    each fielded member's active bonuses measured by sim; breaks are judged, not excluded, user 2026-12-06); per mode
 *    the best placement (floored at 0) in error-bar units, summed over modes. The top `--top` relics by this screen go on.
 *    `--spot N` also runs the full method on N relics below the cut (half just below it, half at random) to check the cut.
 * 3. Outcomes (upgrade-plan.ts): remaining upgrades = 5 - floor(level / 3); a 3-liner's first upgrade adds its known 4th line
 *    (`preview_substats`); every other roll goes into one of the 4 lines (1/4 each), priced at the MID tier. The line-count
 *    compositions (<= 56) with multinomial probabilities; at most `--samples` are simulated (all of them when there are fewer;
 *    else the 4 extremes + a probability-weighted sample), the others take the nearest simulated composition's result. Early stop
 *    A1 (user 2026-12-14; opt-in, user 2026-12-15): with `--stop-after n` (12 measured) the sample is valued in draw order, first n
 *    of them; a relic none of those is worth levelling stops there (printed "stopped early"). It can lose a "level" instruction at
 *    P(worth levelling) 5-20% (perf-2026-12.md 6.7), the long shots `--stop-p 0.05` keeps, so the default values the whole sample.
 * 4. Each simulated composition = a +15 copy of the relic, valued by value.ts on the relic's placements: per mode the top-1
 *    placement of each composition by the proxy screen, pooled over the compositions, the `--placements` most likely per mode
 *    (plus the member wearing the relic in that build, if any). Value = sum over modes of the best placement's mean gain over the
 *    enemy-HP scales, in error-bar units.
 * 5. Per relic: the relic AS IT IS NOW (current level and lines) is valued on the same placements (value now; * when it already
 *    passes the benefit check = an optimizer move, "equip as is"). The levelling question is the DIFFERENCE (2026-12-06: ATK
 *    boots for Dan Heng PT gained as much at +0 as at +15): P(worth levelling) = P(per mode, the +15 relic's per-scale gain minus
 *    the as-is relic's passes the benefit-check rule, value-rules.ts `levellingGain` / `passes`: mean > 2 SE over the paired HP
 *    scales (the noise rule, 2026-12-06) and >= 1% of the roster's value on average); E[gain] = E[value at +15] - value now; P(gain >= half a bar); the placement it
 *    would win. Placements that LOWER a member's SPD are left out and listed apart (the SPD-lowering rule, decisions.md 2026-12-06; `--allow-spd-lowering`).
 *    Placements that lower a shield / heal unit's sustain stat are left out (the sustain floor, sustain.ts, ledger 242).
 *    MoC is valued as plain AV to clear (objective.ts `plainAvCost`).
 * 6. Stop rule (upgrade-plan.ts `decisionTree`): at each milestone, given the rolls so far, P(worth levelling); level on iff it is
 *    >= `--stop-p` (default 5%, user 2026-12-06: a large stock of upgrade materials, so long shots are taken; the .md shows
 *    P(worth levelling) at every milestone so a stricter cut can be read off), and stop at once when no remaining outcome can
 *    win (P = 0).
 * 7. Substitutes (F-10, review-harsh-2026-12): candidates winning the same placement (mode, member, slot) compete for one
 *    slot; per group the top one is taken as levelled (its probability-weighted median +15 copy, value.ts `setBase`) and the
 *    others are re-valued against that build; the report is grouped by best placement. "Decided at +0": when the +15 value
 *    barely depends on the rolls ((P90 - P10) / E < 50%), the value comes from the set / main stat: "equip at +0 and check".
 *    Downed allies (F-09): nodes with downed allies at enemy HP x1 are not valued in the EV screen (flagged); downed changes are
 *    notes. The check by attempts (step 9) prices them too: its seeds draw the downs. (Chance-priced banked nodes retired
 *    2026-12-26, one decision rule.)
 * 8. Every relic is printed as in game (framework/relics/display.ts `relicLine`, as show.mjs: uid, slot, +level, set, main,
 *    substats truncated / floored, wearer). "Farm instead?": a character whose top candidates are mostly off-set (a set other
 *    than the one it wears in that slot) is flagged in one line (no farming analysis).
 * 9. By attempts (maintenance plan 2.1, user 2026-12-26: one rule; steps 1-7 only screen): every relic the EV plan levels plus the top
 *    `--attempt-top` (5) by the rank of 7: their median +15 outcome against the relic as it is (against the worn piece when the relic
 *    as it is does not beat it: EV's "value now" floored at 0), on the placement it wins, on seeded attempts (value.ts
 *    `attemptCompare`: expected best of --attempts tries, MoC AV to clear (a failed attempt counts the window), PF / AS uncapped
 *    points). The attempts decide the instruction: an EV "level" not confirmed becomes "do not level", a gain the EV plan missed
 *    becomes "level to +15"; a check that cannot run leaves the EV plan, marked.
 * Cost: sims = sum over relics of (simulated compositions x placements x HP scales), plus ~500 proxy probe sims and 45
 * baseline sims; printed before the run.
 */
import { basename } from 'node:path'
import { writeFileSync } from 'node:fs'
import { arg, flag, num } from './cli'
import { mocScoreOf, pfScoreOf } from './objective'
import { runProvenance, setMocScore, setPfScore } from './sim'
import { levellingGain } from './value-rules'
import {
  compositions,
  DECIDED_MIN_VALUE,
  DECIDED_SPREAD,
  decisionTree,
  describeTree,
  farmFlags,
  fillNearest,
  firstLook,
  rollSpreadOf,
  finalLines,
  lineName,
  pickOrdered,
  planOf,
  showSub,
  type TreeNode,
  type UpgradePlan,
} from './upgrade-plan'
import { relicLine, setOf, type DisplayRelic } from '../relics/display'
import { loadEngine, type AttemptResult, type Placement, type PlacementValue, type RelicValue } from './value'
import type { ExportRelic } from '../relics/oracle'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A +15 copy of `r` with `add` rolls per line at tier step `tierStep` each. */
export function levelled(r: ExportRelic, plan: UpgradePlan, add: number[], tierStep: number, tag: string): ScanRelic {
  const { preview_substats: _p, ...rest } = r as ExportRelic & { preview_substats?: unknown }
  return {
    ...rest,
    level: 15,
    location: '',
    substats: finalLines(plan, add, tierStep),
    _uid: `up:${r._uid}:${tag}`,
  } as unknown as ScanRelic
}

interface Row {
  uid: string
  slot: string
  set: string
  main: string
  level: number
  owner: string
  lines: string
  bound: number
  boundRank: number
  /** P(levelling is worth it: the +15 relic's gain over the relic as it is now passes the benefit-check rule). */
  pWorth: number
  /** P(the +15 relic itself passes the benefit check), the old column (equipping and levelling together). */
  pWorth15: number
  /** P(levelling gain >= half an error bar). */
  pHalfBar: number
  /** Value of the relic as it is now (current level and lines), error-bar units; and whether it already passes the check. */
  valueNow: number
  worthNow: boolean
  placementNow: string
  /** E[value at +15]; E[levelling gain] = E[value at +15] - value now. */
  eValue15: number
  eValue: number
  placement: string
  placementsTried: string[]
  spdLowering: string
  /** The instruction: the EV plan, then decided by attempts where checked (maintenance plan 2.1: one rule). */
  instruction: string
  /** The EV plan's instruction when attempts changed it. */
  evInstruction?: string
  /** The EV plan levels it (a decision tree that does not stop at once). */
  levels: boolean
  tree: string[]
  /** The relic as the game shows it (display.ts `relicLine`). */
  relic: string
  /** P(worth levelling) after the next roll, by the line it goes into ("" at +15). */
  nextRoll: string
  /** The character it would win on, the set that character wears in this slot, and whether this relic is off that set. */
  winner: string
  wornSet: string
  offSet: boolean
  /** Its winning placement (the group it competes in) and a representative +15 copy (the probability-weighted median value). */
  winPl?: Placement
  repr: ScanRelic
  /** The relic as it is now (the levelling baseline). */
  nowRelic: ScanRelic
  /** Every relic the EV plan levels plus the top `--attempt-top`: its median +15 outcome against the relic as it is, on `winPl`, by attempts. */
  byAttempts?: AttemptResult & { text: string }
  /** (P90 - P10) / E of the +15 value over the roll outcomes; "decided at +0" when the rolls barely matter (F-10). */
  rollSpread: number
  decidedAt0: boolean
  /** Downed-ally changes of its best placements at enemy HP x1, reported apart from the value (F-09). */
  downedNote: string
  /** Sequential valuation (F-10): the relic of its group assumed levelled first, and this relic's values when valued alone. */
  after?: string
  alone?: { pWorth: number; eValue: number; placement: string }
  compositions: number
  simulated: number
  massSimulated: number
  /** Early stop A1: none of the first `after` of `of` sampled compositions was worth levelling, so the rest were not simulated. */
  stoppedEarly?: { after: number; of: number }
  sims: number
  spot: boolean
  root: TreeNode
  perComposition: Array<{
    add: number[]
    p: number
    units: number
    levelUnits: number
    worthLevel: boolean
    worth15: boolean
    posShare: number
    best: string[]
    deltas: Array<number[] | undefined>
  }>
}

export async function upgrade(entryUrl: URL, files: string[]): Promise<void> {
  const t0 = performance.now()
  setPfScore(pfScoreOf(arg('pf-score'), 'uncapped'))
  // MoC value as plain AV to clear (objective.ts MocScore; 2026-12-06, the PF-cap principle): relics outlive this period's cycle boundary.
  setMocScore(mocScoreOf(arg('moc-score'), 'av'))
  const K = num('top', 40),
    S = num('samples', 24),
    P = num('placements', 2),
    pStop = num('stop-p', 0.05),
    spot = num('spot', 0)
  // Early stop A1 (user 2026-12-14; opt-in, user 2026-12-15): with --stop-after n, a relic none of whose first n simulated
  // compositions is worth levelling stops there. Off by default: it loses long shots (P(worth levelling) 5-20%) that --stop-p keeps.
  const stopAfter = arg('stop-after') === undefined ? Infinity : num('stop-after', NaN)
  console.log(
    `Upgrade planner — PROVISIONAL (engine still changing); PF points counted ${arg('pf-score') ?? 'uncapped'}; MoC counted ${arg('moc-score') ?? 'av'}; noise rule mean > ${num('noise-k', 2)} x SE; inputs ${files.join(', ')}`,
  )
  const eng = await loadEngine(entryUrl, files, { weights: !flag('self-test') })
  const { ctx, modes } = eng
  console.log(`  export: ${basename(ctx.exportPath)}`)
  if (flag('self-test')) {
    const d = await eng.selfTest()
    console.log(`  self-test: each member's worn Head copied and put back -> largest change ${d} (must be 0)`)
    // Set-bonus measurement, raw (`--self-test`): per member and active tier, the team value per HP scale with the set as worn
    // and with one piece relabelled to an unworn set (value.ts), so a 0.00 can be told from a lost relabel.
    const moved = [...eng.bonus.values()].filter(v => v.base.some((x, i) => x !== v.relabelled[i])).length
    const wrong = [...eng.bonus].filter(
      ([k, v]) => k.split('|')[2] === (eng.judge.relicOf(v.clone).name ?? eng.judge.relicOf(v.clone).set_id),
    )
    console.log(
      `  set-bonus relabel: ${moved} of ${eng.bonus.size} measured tiers change the team value at >= 1 HP scale; clones still carrying their original set: ${wrong.length} (must be 0)`,
    )
    if (wrong.length || !moved) process.exitCode = 1
    for (const [k, v] of eng.bonus)
      console.log(
        `    set bonus ${k} ${v.label}: base ${v.base.map(x => x.toFixed(1)).join(' / ')} | relabelled ${v.relabelled.map(x => x.toFixed(1)).join(' / ')} | ${v.units.toFixed(3)} bars (clone ${eng.judge.relicOf(v.clone).set_id} ${eng.judge.relicOf(v.clone).name})`,
      )
    await eng.close()
    return
  }

  // ---- (2) prefilter: proxy upper bound
  // --relics may name a finished +15 piece too: its only composition is itself, so the row answers "worth equipping?".
  const only = arg('relics')
    ?.split(',')
    .map(x => x.trim())
  const cands = ctx.exp.relics.filter(r => r.rarity === 5 && (r.level < 15 || !!only?.includes(r._uid))) as Array<
    ExportRelic & { preview_substats?: Array<{ key: string; count: number; step: number }> }
  >
  const bounds: Array<{ r: ExportRelic; plan: UpgradePlan; bound: number; by: string[] }> = []
  let unreadable = 0
  for (const r of cands) {
    let plan: UpgradePlan
    try {
      plan = planOf(r as never)
    } catch {
      unreadable++
      continue
    }
    const best =
      plan.n === 0
        ? [levelled(r, plan, [0, 0, 0, 0], 2, 'ub')]
        : [0, 1, 2, 3].map(i =>
            levelled(
              r,
              plan,
              [0, 1, 2, 3].map(j => (j === i ? plan.n : 0)),
              2,
              `ub${i}`,
            ),
          )
    let bound = 0
    const by: string[] = []
    modes.forEach((m, mi) => {
      let bm = 0,
        bk = ''
      for (const k of m.keys) {
        const brk = eng.breakCost(mi, k, best[0]).cost // a set tier it breaks, priced by its measured value (not excluded)
        for (const h of best) {
          if (!eng.allowSpd && eng.lowersSpd(k, h)) continue
          if (eng.lowersSustain(k, h)) continue // the sustain floor (sustain.ts, ledger 242)
          const g = eng.proxyGain(m, k, h) - brk
          if (g > bm) {
            bm = g
            bk = eng.who({ m: mi, key: k })
          }
        }
      }
      bound += bm
      if (bk) by.push(`${bk} ${bm.toFixed(3)}`)
    })
    bounds.push({ r, plan, bound, by })
  }
  bounds.sort((a, b) => b.bound - a.bound)
  // --relics uid,uid: value exactly these (probes; the prefilter rank is still reported).
  const chosen = only
    ? only.map(u => {
        const i = bounds.findIndex(b => b.r._uid === u)
        if (i < 0) throw new Error(`--relics: ${u} is not a readable 5-star relic (below +15 unless named here)`)
        return { ...bounds[i], rank: i + 1, spot: false }
      })
    : bounds.slice(0, K).map((b, i) => ({ ...b, rank: i + 1, spot: false }))
  if (spot > 0 && !only) {
    const below = bounds.slice(K)
    const r = rng(7)
    const near = below.slice(0, Math.ceil(spot / 2))
    const rest = below.slice(near.length).filter(b => b.bound > 0)
    const far: typeof rest = []
    while (far.length < spot - near.length && rest.length) far.push(rest.splice(Math.floor(r() * rest.length), 1)[0])
    for (const b of [...near, ...far]) chosen.push({ ...b, rank: bounds.indexOf(b) + 1, spot: true })
  }
  const nPos = bounds.filter(b => b.bound > 0).length
  console.log(
    `\nPrefilter: ${cands.length} five-star relics below +15 (${unreadable} unreadable); ${nPos} have a positive best-case proxy bound; top ${K} kept (bound ${chosen[0]?.bound.toFixed(3)} .. ${chosen[Math.min(K, chosen.length) - 1]?.bound.toFixed(3)} error bars)${spot ? ` + ${chosen.length - Math.min(K, bounds.length)} spot-check relics below the cut` : ''}`,
  )
  for (const b of bounds.slice(0, 10))
    console.log(`    bound ${b.bound.toFixed(3)} ${b.r._uid} ${b.r.slot} ${b.r.name} ${b.r.mainstat}: ${b.by.join('; ')}`)
  const nComp = chosen.reduce((t, c) => t + Math.min(S, compositions(c.plan.n).length), 0)
  console.log(
    `  planned: ${nComp} simulated compositions x up to ${P * modes.length} placements x ${eng.scales.length} HP scales = at most ${nComp * P * modes.length * eng.scales.length} sims (fewer: shared builds are cached)`,
  )

  // ---- (3)-(6) per relic
  type Chosen = (typeof chosen)[number]
  /** Values one relic against the engine's current baseline (all of steps 3-6). `tag` labels the log line. */
  const valueRelic = async (c: Chosen, tag: string): Promise<Row> => {
    const tR = performance.now(),
      s0 = eng.judge.pool.sims
    const { r, plan } = c
    const comps = compositions(plan.n)
    const ordered = pickOrdered(comps, S, rng(20261206 + Number(r._uid))) // per relic: a re-valuation simulates the same compositions
    const picked = [...ordered].sort((a, b) => a - b)
    const hypOf = new Map(picked.map(i => [i, levelled(r, plan, comps[i].add, 1, comps[i].add.join(''))]))
    // Placements: the proxy screen's top-P per mode for each simulated composition, pooled by probability; the P most likely per
    // mode (top-1 alone left the second slot empty whenever every composition agreed: Yao Guang's PF sphere was missed, 2026-12-06).
    const tally = new Map<string, { pl: Placement; w: number }>()
    picked.forEach(i => {
      for (const pl of eng.screen(hypOf.get(i)!, P)) {
        const k = `${pl.m}|${pl.key}`
        const t = tally.get(k) ?? { pl, w: 0 }
        t.w += comps[i].p
        tally.set(k, t)
      }
    })
    const placements: Placement[] = modes.flatMap((m, mi) => {
      const top = [...tally.values()]
        .filter(t => t.pl.m === mi)
        .sort((a, b) => b.w - a.w)
        .slice(0, P)
        .map(t => t.pl)
      const holder = m.keys.find(k => eng.build[k][r.slot] === r._uid)
      if (holder && !top.some(p => p.key === holder)) top.push({ m: mi, key: holder })
      return top
    })
    // The relic as it is now (current level and lines, no further rolls), on the same placements: the levelling baseline.
    const { preview_substats: _pv, ...asIs } = r as ExportRelic & { preview_substats?: unknown }
    const nowRelic = { ...asIs, location: '', _uid: `now:${r._uid}` } as unknown as ScanRelic
    // A1: the first look's compositions (with the relic as it is), then the rest only when one of them is worth levelling.
    const look = firstLook(ordered, Number.isFinite(stopAfter) ? stopAfter : ordered.length)
    const valueOf = (is: number[]) => is.map(i => ({ relic: hypOf.get(i)!, origUid: r._uid, placements }))
    const first = [...look.first].sort((a, b) => a - b) // index order: with no stop, the very call (and order) of before A1
    const firstVals: RelicValue[] = await eng.value([
      ...valueOf(first),
      {
        relic: nowRelic,
        origUid: r._uid,
        placements: eng.allowSpd
          ? placements
          : [...placements, ...eng.screenLowering(nowRelic).filter(p => !placements.some(q => q.m === p.m && q.key === p.key))],
      },
    ])
    const now = firstVals.pop()!
    const base = modes.map(m => m.rosterBase)
    const valueByIdx = new Map(first.map((i, n) => [i, firstVals[n]]))
    const stoppedEarly = look.rest.length > 0 && !firstVals.some(v => levellingGain(v.best, now.best, base, eng.minRel, eng.noiseK).worth)
    if (!stoppedEarly && look.rest.length) (await eng.value(valueOf(look.rest))).forEach((v, n) => valueByIdx.set(look.rest[n], v))
    const idx = picked.filter(i => valueByIdx.has(i))
    const hyps = idx.map(i => hypOf.get(i)!)
    const vals = idx.map(i => valueByIdx.get(i)!)
    const lg = vals.map(v => levellingGain(v.best, now.best, base, eng.minRel, eng.noiseK))
    const units15 = fillNearest(comps, new Map(idx.map((i, n) => [i, vals[n].units])))
    const units = fillNearest(comps, new Map(idx.map((i, n) => [i, lg[n].units])))
    const worth = fillNearest(comps, new Map(idx.map((i, n) => [i, lg[n].worth ? 1 : 0])))
    const worth15 = fillNearest(comps, new Map(idx.map((i, n) => [i, vals[n].worth ? 1 : 0])))
    const eValue15 = comps.reduce((t, x, i) => t + x.p * units15[i], 0)
    const eValue = comps.reduce((t, x, i) => t + x.p * units[i], 0)
    const pWorth = comps.reduce((t, x, i) => t + x.p * worth[i], 0)
    const pWorth15 = comps.reduce((t, x, i) => t + x.p * worth15[i], 0)
    const pHalf = comps.reduce((t, x, i) => t + x.p * (units[i] >= 0.5 ? 1 : 0), 0)
    // The placement it would win: expected units of each placement when it is a mode's best, over the simulated compositions.
    const win = new Map<string, number>()
    const winPl = new Map<string, PlacementValue>()
    const pSim = idx.reduce((t, i) => t + comps[i].p, 0)
    idx.forEach((i, n) =>
      vals[n].best.forEach(b => {
        if (b && b.units > 0) {
          win.set(eng.who(b), (win.get(eng.who(b)) ?? 0) + (comps[i].p * b.units) / pSim)
          winPl.set(eng.who(b), b)
        }
      }),
    )
    const top = [...win].sort((a, b) => b[1] - a[1])[0]
    const withBreak = (w: string | undefined) =>
      w
        ? `${w}${[winPl.get(w)?.breaks, winPl.get(w)?.setting]
            .filter(Boolean)
            .map(x => ` (${x})`)
            .join('')}`
        : ''
    const nowBest = now.best.filter(b => b && b.units > 0).sort((a, b) => b!.units - a!.units)[0]
    // SPD-lowering placements that would beat the allowed best (left out of the value; the SPD-lowering rule, decisions.md 2026-12-06).
    const lowNotes = new Map<string, number>()
    for (const v of [now, ...vals])
      v.bestSpdLowering.forEach((b, mi) => {
        if (!b || b.units <= Math.max(0, v.best[mi]?.units ?? 0)) return
        const k = `${eng.who(b)} SPD ${b.spd.map(x => `${Math.floor(x.before)}->${Math.floor(x.after)}`).join(', ')}`
        lowNotes.set(k, Math.max(lowNotes.get(k) ?? -Infinity, b.units))
      })
    const spdLowering = [...lowNotes]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([k, u]) => `${k}: up to ${u.toFixed(2)} bars (SPD-lowering, not counted)`)
      .join('; ')
    const startLevel = plan.previewFirst ? plan.levels[0] : r.level
    const tree = decisionTree(plan.n, comps, worth, units, pStop, startLevel, plan.previewFirst ? plan.levels.slice(1) : plan.levels)
    const names = plan.lines.map(l => lineName(l.key))
    const pv = plan.previewFirst ? `level to +${plan.levels[0]} (adds the known 4th line ${names[3]}); then ` : ''
    const desc = describeTree(tree, names)
    const asIsNote = now.worth ? `equip as is (optimizer move: ${nowBest ? eng.who(nowBest) : '?'}, ${now.units.toFixed(2)} bars now)` : ''
    const instruction =
      plan.n === 0
        ? pWorth >= pStop
          ? `${pv}done: worth it (P ${Math.round(100 * pWorth)}%)`
          : asIsNote
            ? `${asIsNote}; levelling adds nothing`
            : `do not level (P ${Math.round(100 * pWorth)}%)`
        : tree.decision === 'stop'
          ? asIsNote
            ? `${asIsNote}; levelling adds nothing (P(worth levelling) ${Math.round(100 * pWorth)}%)`
            : pWorth <= 1e-12
              ? 'do not level: no outcome wins'
              : `do not level (P(worth levelling) ${Math.round(100 * pWorth)}% < ${Math.round(100 * pStop)}%)`
          : `${pv}${desc[0] ?? ''}${asIsNote ? ` (${asIsNote} already)` : ''}`
    const extra = plan.previewFirst
      ? ` [+ ${showSub(plan.lines[3].key, (r as { preview_substats?: Array<{ value: number }> }).preview_substats?.[0]?.value ?? 0)} at +${plan.levels[0]}]`
      : ''
    const lines = r.substats.map(s => showSub(s.key, s.value)).join(', ') + extra
    const owner = r.location ? ctx.charName(r.location) : 'unequipped'
    const relicPlain = relicLine(r as unknown as DisplayRelic, owner, { extra })
    const relic = relicLine(r as unknown as DisplayRelic, owner, { extra, sep: ' · ' }) // Markdown-safe
    // P(worth levelling) after the next random roll, by line (whatever the stop rule says), so a stricter cut can be read off.
    const full =
      plan.n > 0
        ? decisionTree(plan.n, comps, worth, units, 0, startLevel, plan.previewFirst ? plan.levels.slice(1) : plan.levels)
        : undefined
    const nextRoll = full?.children
      ? `at +${full.children[0].level}: ${full.children.map((ch, i) => `${names[i]} ${Math.round(100 * ch.pWorth)}%`).join(', ')}`
      : ''
    const wp = top ? winPl.get(top[0]) : undefined
    // An empty slot (nothing worn there: e.g. a character without a Link Rope) has no worn set.
    const wornUid = wp ? eng.build[wp.key][r.slot] : undefined
    const wornSet = wornUid ? setOf(eng.judge.relicOf(wornUid) as unknown as DisplayRelic) : ''
    // A representative +15 copy: the simulated composition at the probability-weighted median of the +15 value.
    const order = idx.map((i, n) => ({ n, p: comps[i].p, u: vals[n].units })).sort((a, b) => a.u - b.u)
    let acc = 0
    const med = order.find(o => (acc += o.p) >= pSim / 2) ?? order[order.length - 1]
    // Roll sensitivity: (P90 - P10) / E of the +15 value over all compositions (filled).
    const rollSpread = rollSpreadOf(comps.map((x, i) => ({ p: x.p, u: units15[i] })))
    const decidedAt0 = plan.n > 0 && eValue15 >= DECIDED_MIN_VALUE && rollSpread < DECIDED_SPREAD
    const dn = new Map<string, number>()
    for (const v of vals) for (const b of v.best) if (b && b.downed !== 0) dn.set(eng.who(b), b.downed)
    const downedNote = [...dn]
      .map(([w, d]) => `${w}: ${d < 0 ? `keeps ${-d} more ally(s) alive` : `${d} more ally(s) downed`} at enemy HP x1 (not in the value)`)
      .join('; ')
    const instr0 =
      decidedAt0 && tree.decision !== 'stop'
        ? `decided at +0 (value from the set / main stat, not the rolls: +15 outcomes spread ${Math.round(100 * rollSpread)}% of E): equip at +0 and check, then ${instruction}`
        : instruction
    const instr = stoppedEarly
      ? `${instr0} (stopped early: none of the first ${look.first.length} of ${ordered.length} sampled outcomes is worth levelling)`
      : instr0
    const row: Row = {
      winPl: wp ? { m: wp.m, key: wp.key } : undefined,
      repr: hyps[med.n],
      nowRelic,
      rollSpread,
      decidedAt0,
      downedNote,
      uid: r._uid,
      slot: r.slot,
      set: r.name ?? r.set_id,
      main: r.mainstat,
      level: r.level,
      owner,
      lines,
      relic,
      nextRoll,
      winner: wp ? ctx.charName(ctx.memberOf.get(wp.key)!.m.character) : '',
      wornSet,
      offSet: !!wp && !!wornSet && wornSet !== setOf(r as unknown as DisplayRelic),
      bound: c.bound,
      boundRank: c.rank,
      pWorth,
      pWorth15,
      pHalfBar: pHalf,
      valueNow: now.units,
      worthNow: now.worth,
      placementNow: nowBest
        ? `${eng.who(nowBest)}${nowBest.setting ? ` (${nowBest.setting})` : ''}${nowBest.breaks ? ` (${nowBest.breaks})` : ''}`
        : '',
      eValue15,
      eValue,
      placement: top ? withBreak(top[0]) : '(none gains)',
      placementsTried: placements.map(eng.who),
      spdLowering,
      instruction: instr,
      levels: plan.n > 0 && tree.decision !== 'stop',
      tree:
        plan.previewFirst && tree.decision !== 'stop'
          ? [`level to +${plan.levels[0]} (adds the known 4th line ${names[3]})`, ...desc]
          : desc,
      compositions: comps.length,
      simulated: idx.length,
      ...(stoppedEarly && { stoppedEarly: { after: look.first.length, of: ordered.length } }),
      massSimulated: pSim,
      sims: eng.judge.pool.sims - s0,
      spot: c.spot,
      root: tree,
      perComposition: idx.map((i, n) => ({
        add: comps[i].add,
        p: comps[i].p,
        units: vals[n].units,
        levelUnits: lg[n].units,
        worthLevel: lg[n].worth,
        worth15: vals[n].worth,
        posShare: Math.max(0, ...vals[n].best.map(b => b?.posShare ?? 0)),
        best: vals[n].best.map(b => (b ? `${eng.who(b)} ${b.units.toFixed(3)}` : '-')),
        deltas: vals[n].best.map(b => b?.deltas.map(x => Math.round(10 * x) / 10)),
      })),
    }
    console.log(
      `  [${tag}]${c.spot ? ' SPOT' : ''} ${relicPlain}  bound ${c.bound.toFixed(3)}  now ${now.units.toFixed(2)}${now.worth ? '*' : ''}  P(worth levelling) ${(100 * pWorth).toFixed(0).padStart(3)}% (+15 alone ${(100 * pWorth15).toFixed(0)}%)  E[gain] ${eValue.toFixed(3)}  ${idx.length}/${comps.length} comps, ${row.sims} sims, ${((performance.now() - tR) / 1000).toFixed(0)} s  -> ${instr}`,
    )
    return row
  }
  const rows: Row[] = []
  for (const [ci, c] of chosen.entries()) rows.push(await valueRelic(c, `${ci + 1}/${chosen.length}`))

  // Sequential valuation (F-10, review-harsh-2026-12): candidates that win the same placement are substitutes (one relic per
  // member slot). Per group, the top one (P(worth levelling), then E[gain]) is taken as levelled (its median +15 copy) and the
  // others are re-valued against the build that includes it. One greedy pass per (mode, member, slot) group.
  const groupKey = (x: Row) => (x.winPl ? `${x.winPl.m}|${x.winPl.key}|${x.slot}` : `none|${x.uid}`)
  const rank = (a: Row, b: Row) => b.pWorth - a.pWorth || b.eValue - a.eValue
  const groups = new Map<string, Row[]>()
  for (const x of rows.filter(y => !y.spot)) groups.set(groupKey(x), [...(groups.get(groupKey(x)) ?? []), x])
  let reval = 0
  for (const [g, xs] of groups) {
    if (xs.length < 2 || g.startsWith('none')) continue
    xs.sort(rank)
    const topR = xs[0]
    // Only a relic the plan would actually level is taken as levelled (P(worth levelling) >= the stop rule).
    if (!(topR.eValue15 > 0) || !topR.winPl || topR.pWorth < pStop) continue
    const restore = await eng.setBase(topR.winPl.m, topR.winPl.key, topR.repr, topR.uid)
    console.log(
      `  sequential: ${topR.uid} (${topR.set} ${topR.slot}) taken as levelled on ${eng.who(topR.winPl)}; re-valuing ${xs.length - 1} substitute(s)`,
    )
    for (const x of xs.slice(1)) {
      const c = chosen.find(y => y.r._uid === x.uid)!
      const nx = await valueRelic(c, `after ${topR.uid}`)
      nx.after = `${topR.uid} (${topR.set} ${topR.slot} on ${topR.winner}) taken as levelled first`
      nx.alone = { pWorth: x.pWorth, eValue: x.eValue, placement: x.placement }
      // "Farm instead?" compares with the set the winner wears on the account's build, not with the relic assumed levelled.
      if (nx.winner === x.winner) {
        nx.wornSet = x.wornSet
        nx.offSet = x.offSet
      }
      rows[rows.indexOf(x)] = nx
      reval++
    }
    restore()
  }
  // By attempts (maintenance plan 2.1, user 2026-12-26: one rule; the EV plan only screens): every relic the EV plan levels plus the top
  // --attempt-top (rank above), their median +15 outcome against the relic as it is, on the placement it wins, on seeded attempts
  // (value.ts `attemptCompare`), on the account's build (not after a substitute). The attempts decide the instruction: a level the
  // attempts do not confirm becomes "do not level", and a gain the EV plan missed becomes "level"; a check that cannot run (a turn-order
  // rule, a failed run) leaves the EV plan, marked.
  const attemptTop = num('attempt-top', 5)
  if (!(Number.isInteger(attemptTop) && attemptTop >= 0)) throw new Error(`--attempt-top takes a whole number >= 0, got ${attemptTop}`)
  const ranked = rows.filter(x => !x.spot && x.winPl).sort(rank)
  const byAtt = ranked.filter((x, n) => n < attemptTop || x.levels)
  if (byAtt.length) {
    const tA = performance.now()
    // As the EV value floors "value now" at 0 (a piece worse than the worn one is not worn): the relic as it is against the worn piece
    // first; levelling is then the median +15 outcome against the better of the two.
    const nowVsWorn = await eng.attemptCompare(byAtt.map(x => ({ pl: x.winPl!, to: { relic: x.nowRelic, origUid: x.uid } })))
    const res = await eng.attemptCompare(
      byAtt.map((x, n) => ({
        pl: x.winPl!,
        ...(nowVsWorn[n].worth && { from: { relic: x.nowRelic, origUid: x.uid } }),
        to: { relic: x.repr, origUid: x.uid },
      })),
    )
    console.log(
      `\nTop ${byAtt.length} by attempts (median +15 outcome vs the relic as it is when that already beats the worn piece, else vs the worn piece; on its best placement; ${((performance.now() - tA) / 1000).toFixed(0)} s):`,
    )
    byAtt.forEach((x, n) => {
      const against = nowVsWorn[n].worth ? 'vs the relic as it is' : 'vs the worn piece'
      x.byAttempts = { ...res[n], text: `${against}: ${eng.attemptText(res[n])}` }
      const a = x.byAttempts
      const ev = x.instruction
      if (a.skipped || a.error) x.instruction = `${ev} (EV only, not decided by attempts: ${a.text})`
      else if (x.levels && a.worth) x.instruction = `${ev}; by attempts: ${a.text}`
      else if (x.levels)
        x.instruction = `do not level: by attempts the median +15 outcome is not clearly better (${a.text}; EV plan: ${ev})`
      else if (a.worth && x.level < 15)
        x.instruction = `level to +15: by attempts the median +15 outcome is worth it (${a.text}; EV plan: ${ev})`
      else if (a.worth) x.instruction = `equip as is: by attempts it beats the worn piece (${a.text}; EV plan: ${ev})`
      if (x.instruction !== ev && !x.instruction.startsWith(ev)) x.evInstruction = ev
      console.log(
        `  ${x.uid} ${x.set} ${x.slot} on ${x.winner}: ${x.byAttempts.text}${x.evInstruction ? ' -> the attempts change the instruction' : ''}`,
      )
    })
  }
  await eng.close()

  // Report grouped by best placement: groups in the order of their best row, rows inside a group by rank.
  const main0 = rows.filter(x => !x.spot)
  const gOf = new Map<string, Row[]>()
  for (const x of main0) {
    const k = x.alone ? groupKey({ ...x, winPl: rows.find(y => y.uid === x.after?.split(' ')[0])?.winPl } as Row) : groupKey(x)
    gOf.set(k, [...(gOf.get(k) ?? []), x])
  }
  // Groups in the order of their best row (a substitute valued after the top one can be the group's real candidate).
  const bestOf = (xs: Row[]) => [...xs].sort(rank)[0]
  const gList = [...gOf.values()]
    .map(xs => xs.sort((a, b) => Number(!!a.after) - Number(!!b.after) || rank(a, b)))
    .sort((a, b) => rank(bestOf(a), bestOf(b)))
  const main = gList.flat()
  const spots = rows.filter(x => x.spot)
  const rankIn = (x: { pWorth: number; eValue: number }) =>
    main.filter(y => y.pWorth > x.pWorth || (y.pWorth === x.pWorth && y.eValue > x.eValue)).length + 1
  const wall = (performance.now() - t0) / 1000
  const date = new Date().toLocaleDateString('sv-SE') // local YYYY-MM-DD
  const out = arg('out') ?? `runs/upgrade-${date}`
  const md: string[] = []
  md.push(`# Upgrade plan ${date} (PROVISIONAL: the engine is still changing)`, '')
  md.push(
    `Made by \`node dist/optimize.js --upgrade ${files.join(',')}\` (framework/optimizer/upgrade.ts; method in its header). Export: \`${ctx.exportPath.split(/[\\/]/).at(-1)}\`.`,
    '',
  )
  md.push('Rosters valued (value.ts; per mode the roster the Starward run recommends, else the current one on current builds):', '')
  for (const m of modes)
    md.push(
      `- **${m.name}** (${m.file.split(/[\\/]/).at(-1)}): ${m.teams.map((t, n) => `n${n + 1} ${t}${m.settings[n] ? ` [${m.settings[n]}]` : ''}`).join(', ')} — ${m.build === 'recommended' ? 'recommended build (after the benefit check)' : m.build === 'worn now' ? 'what each character wears now (a recent period of the basket)' : 'current builds'}`,
    )
  md.push(
    '',
    `**Noise rule** (user 2026-12-06): each enemy Max HP scale is a paired sample (the same scale with and without the change); a gain counts only when mean(delta) > ${eng.noiseK} x SE(delta) over the scales (\`--noise-k\`), and it must also be >= ${(100 * eng.minRel).toFixed(0)}% of the roster's value. A node whose step jitter makes the smallest detectable gain exceed that 1% bar runs at ${eng.scales.length} scales instead of ${eng.std.length} (\`--scales-noisy\`). Per node:`,
    '',
    ...eng.noiseRows.map(r => `- ${r}`),
    '',
  )
  md.push(
    `Value = sum over modes of the best placement's mean gain over enemy Max HP x ${eng.std.join(' / ')} (noisy nodes: ${eng.scales.length} scales), in error-bar units (MoC: AV/100 over the team's bar; PF/AS: relative points over the bar). PF points ${arg('pf-score') ?? 'uncapped'} (objective.ts \`pfPoints\`, user 2026-12-06); MoC counted ${eng.mocScore} (\`--moc-score\`; 'av' = plain AV to clear per node, no cycle-boundary penalties; 2026-12-06).`,
  )
  md.push(
    `**Value now** = the relic as it is (current level and lines) on the same placements; * = it already passes the benefit check (an optimizer move, no levelling needed). **E[gain]** = E[value at +15] - value now. **P(worth levelling)** = P(the +15 relic's per-scale gain over the relic as it is now passes the benefit check in at least one mode: a significant gain by the noise rule and >= ${(100 * eng.minRel).toFixed(0)}% of the roster's value on average; about 0.2 error bars). **P(>=½ bar)** = P(levelling gain >= 0.5 error bars). **Stop rule:** level on while P(worth levelling | rolls so far) >= ${Math.round(100 * pStop)}%; stop at once when nothing left can win.`,
  )
  md.push(
    `**SPD-lowering placements** (a member's character-screen SPD drops) are left out of every value ${eng.allowSpd ? '— NOT here: this run has --allow-spd-lowering' : 'and listed apart (the SPD-lowering rule, decisions.md 2026-12-06: not recommended until settled; `--allow-spd-lowering` counts them)'}.`,
    "**Sustain floor** (sustain.ts, ledger 242): a placement that gives a shield / heal unit (sustain-stats.json: Dan Heng PT's ATK, Hyacine's HP, Pearl's DEF) less of that stat than the piece it wears is not valued; the screens price stats on runs with nobody downed, where that stat reads as near worthless.",
  )
  md.push(
    `Future rolls at the mid tier; line choice exact (compositions). Relics shown as the game shows them (uid, slot, +level, set, main, substats with percent truncated and flat floored, wearer; framework/relics/display.ts, as show.mjs). A 3-liner's known 4th line is shown in [brackets] with the level it appears at. **P by the next roll** = P(worth levelling) after the next upgrade, by the line it goes into (the decision trees below give it at every milestone, so a stricter cut than ${Math.round(100 * pStop)}% can be read off).`,
    '',
  )
  md.push(
    only
      ? `Relics valued: ${only.join(', ')} (--relics).`
      : `Prefilter: ${cands.length} five-star relics below +15; ${nPos} with a positive best-case proxy bound (all rolls high into the line the member values most; a set tier it breaks priced at its measured value${eng.allowSpd ? '' : '; SPD-lowering placements left out'}); the top ${K} by the bound are valued in full.`,
  )
  md.push(
    `Set bonuses: each fielded member's active bonus tiers were measured by sim (one piece relabelled to an unworn set; stats unchanged); a placement that breaks a tier is screened at its stat gain minus that measured value and then simulated like any other (marked "breaks X 4->2" in the best placement).`,
  )
  md.push(
    `Compute: ${eng.judge.pool.sims} sims, ${(wall / 60).toFixed(1)} min on ${eng.judge.pool.size} workers (at most ${S} compositions + the relic as it is x ${P} placements per mode x ${eng.scales.length} scales per relic; ${reval} substitute(s) re-valued sequentially).`,
    '',
  )
  const pc = (x: number) => `${(100 * x).toFixed(0)}%`
  md.push(
    `Rows are **grouped by best placement** (G1, G2, ...; one relic per member slot): inside a group the first row is valued on the build as it is, and the others (F-10, sequential) against the build with that first relic levelled (its median +15 outcome), so they show what a SECOND candidate adds; their stand-alone values are in the notes. Nodes with downed allies at enemy HP x1 are not valued (F-09), except a banked MoC node, which is priced by its clear chance (CHANCE-PRICED below; user 2026-12-12), and downed-ally changes are notes, not value.`,
    '',
  )
  if (eng.downedNodes.size) md.push(...[...eng.downedNodes.values()].map(d => `- NOT VALUED (downed allies on this build): ${d}`), '')
  md.push(
    '| # | group | relic (uid, slot, +level, set, main, substats now, worn by) | best placement | value now | E[value +15] | E[gain] | P(worth levelling) | P by the next roll | P(>=½ bar) | instruction | notes |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|',
  )
  let gi = 0,
    n = 0
  for (const xs of gList) {
    gi++
    for (const x of xs) {
      n++
      const notes = [
        x.after ? `valued after ${x.after}; alone: P ${pc(x.alone!.pWorth)}, E[gain] ${x.alone!.eValue.toFixed(3)}` : '',
        x.spdLowering,
        x.downedNote,
      ]
        .filter(Boolean)
        .join('; ')
      md.push(
        `| ${n} | G${gi} | ${x.relic} | ${x.placement} | ${x.valueNow.toFixed(3)}${x.worthNow ? '*' : ''} | ${x.eValue15.toFixed(3)} | ${x.eValue.toFixed(3)} | ${pc(x.pWorth)} | ${x.nextRoll || '-'} | ${pc(x.pHalfBar)} | ${x.instruction} | ${notes || '-'} |`,
      )
    }
  }
  // "Farm instead?" (user 2026-12-06): a character whose top candidates (by P(worth levelling), up to 5) are mostly off-set.
  if (byAtt.length) {
    md.push('', `## By attempts: ${byAtt.length} relics (the deciding check)`, '')
    md.push(
      `The best-case (EV) price above plays every hit at its average and every target by aggro. Here every relic the EV plan levels plus the top ${attemptTop} (by P(worth levelling), then E[gain]), ${byAtt.length} in all, are checked on ${eng.attemptTask.seeds} seeded attempts (crits, enemy targets, allies' targets and Imprisonment drawn): the relic's median +15 outcome against the relic as it is when that already beats the worn piece (else against the worn piece, as the EV value floors \"value now\" at 0), on the placement it wins, as the expected best of ${eng.attempts} attempts (MoC AV to clear, a failed attempt counting the window, PF / AS uncapped points; attempts.ts), in error-bar units with its paired SE. "Worth it" = gain > ${eng.noiseK} x SE and >= ${(100 * eng.minRel).toFixed(0)}% of the roster. Valued on the account's build (no substitute assumed levelled). The attempts decide (maintenance plan 2.1): the instruction column above already follows this table.`,
      '',
    )
    md.push(
      '| relic | placement | EV: E[gain] / P(worth levelling) | by attempts: median +15 outcome | decision |',
      '|---|---|---|---|---|',
    )
    for (const x of byAtt) {
      const a = x.byAttempts!
      const decision =
        a.skipped || a.error
          ? 'EV plan (attempts could not decide)'
          : a.worth === x.levels
            ? 'EV plan confirmed'
            : x.levels
              ? 'do not level (EV said level; no clear gain at the median outcome)'
              : 'level (attempts see a gain EV does not)'
      md.push(`| ${x.relic} | ${x.placement} | ${x.eValue.toFixed(3)} / ${pc(x.pWorth)} | ${a.text} | ${decision} |`)
    }
  }
  const farm = farmFlags(main)
  md.push('', '## Farm instead? (a flag, not a farming analysis)', '')
  md.push(...(farm.length ? farm : ['(no character whose top candidates are mostly off-set)']))
  const asIs = main.filter(x => x.worthNow)
  md.push('', `## Equip as is (already worth it at the current level: optimizer moves, not levelling questions)`, '')
  if (!asIs.length) md.push('(none)')
  for (const x of asIs)
    md.push(
      `- ${x.relic}: ${x.valueNow.toFixed(3)} bars now on ${x.placementNow}; levelling adds E ${x.eValue.toFixed(3)} (P(worth levelling) ${pc(x.pWorth)})`,
    )
  if (spots.length) {
    md.push('', `## Spot check of the prefilter (${spots.length} relics below the cut, valued in full)`, '')
    md.push('| relic | bound rank | value now | P(worth levelling) | E[gain] | would rank | instruction |', '|---|---|---|---|---|---|---|')
    for (const x of spots)
      md.push(
        `| ${x.relic} | ${x.boundRank} | ${x.valueNow.toFixed(3)}${x.worthNow ? '*' : ''} | ${pc(x.pWorth)} | ${x.eValue.toFixed(3)} | ${rankIn(x)} of ${main.length + 1} | ${x.instruction} |`,
      )
  }
  md.push('', '## Decision trees (relics worth levelling now)', '')
  for (const x of main.filter(y => y.root.decision === 'continue' || (y.root.decision === 'done' && y.pWorth >= pStop))) {
    md.push(
      `**${x.relic}** (${x.simulated}/${x.compositions} compositions simulated, ${(100 * x.massSimulated).toFixed(0)}% of the probability; placements tried: ${x.placementsTried.join('; ')})`,
      '',
    )
    for (const l of x.tree) md.push(`- ${l}`)
    md.push('')
  }
  writeFileSync(`${out}.md`, md.join('\n'))
  writeFileSync(
    `${out}.json`,
    JSON.stringify({
      provenance: runProvenance(
        ctx.exportPath,
        modes.map(m => m.prefix),
        { pfScore: arg('pf-score') ?? 'uncapped', mocScore: eng.mocScore, inputs: files.join(',') },
      ),
      date,
      files,
      export: basename(ctx.exportPath),
      pfScore: arg('pf-score') ?? 'uncapped',
      mocScore: eng.mocScore,
      allowSpdLowering: eng.allowSpd,
      noiseK: eng.noiseK,
      standardScales: eng.std,
      noise: eng.noiseRows,
      scales: eng.scales,
      minRel: eng.minRel,
      stopP: pStop,
      top: K,
      samples: S,
      placements: P,
      modes: modes.map(m => ({
        mode: m.mode,
        prefix: m.prefix,
        file: m.file,
        teams: m.teams,
        settings: m.settings,
        build: m.build,
        rosterBase: m.rosterBase,
      })),
      prefilter: {
        candidates: cands.length,
        positive: nPos,
        bounds: bounds.slice(0, 200).map((b, i) => ({ rank: i + 1, uid: b.r._uid, bound: b.bound })),
      },
      relics: main.map(({ root: _r, ...x }) => ({ ...x, tree: x.tree })),
      trees: Object.fromEntries(main.map(x => [x.uid, x.root])),
      spot: spots.map(({ root: _r, ...x }) => ({ ...x, wouldRank: rankIn(x) })),
      revalued: reval,
      notValued: [...eng.downedNodes.values()],
      byAttemptsRuns: {
        seeds: eng.attemptTask.seeds,
        baseSeed: eng.attemptTask.baseSeed,
        attempts: eng.attempts,
        runs: eng.attemptStats.runs,
        seconds: eng.attemptStats.ms / 1000,
      },
      setBonuses: Object.fromEntries([...eng.bonus].map(([k, v]) => [k, v])),
      sims: eng.judge.pool.sims,
      wallSeconds: wall,
    }),
  )
  console.log(`\n${eng.judge.pool.sims} sims, ${(wall / 60).toFixed(1)} min; wrote ${out}.md and ${out}.json`)
}
