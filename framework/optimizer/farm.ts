/**
 * Farm check: which Cavern of Corrosion and which Planar Ornament Extraction is worth the most per Trailblaze Power to this
 * account, and which kind of run is worth more today. On the shared relic-value engine (value.ts), valued exactly as a Relic
 * Recon box (recon.ts): a drop = a random +15 relic, placed where it fits best across the Starward modes' rosters, simulated at
 * every enemy-HP scale against the current builds, the noise rule applied, error-bar units summed over modes.
 *
 *   node dist/optimize.js --farm runs/starward-moc-1036-12.json,runs/starward-pf-2028-4.json,runs/starward-as-3023-4.json
 *        [--samples 8] [--extra-samples 0] [--placements 2] [--domains cavern-1211,planar-1012] [--kind cavern|planar] [--plan-only]
 *        [--check-unworn 2] [--seed-salt s] [--workers N] [--scales ...] [--pf-score uncapped] [--moc-score av] [--out runs/farm-<date>]
 *        (writes <out>.md and <out>.json)
 *
 * Method:
 * 1. Drop model (framework/relics/drops.ts, sources in its SOURCES, open guesses assumptions.md FD1-FD5): a domain's drop is
 *    one of its two sets (1/2 each), a slot uniform over the domain's slots, a main stat by MAIN_ODDS, 4 initial lines with 20%,
 *    lines by SUB_WEIGHT, rolls uniform; it is valued at +15. Value per run = FIVE_STARS_PER_RUN x E[value of one drop]; per
 *    40 TP = per run x 40 / the domain's TP cost (domains.json, from the datamine; all 40 at max Equilibrium).
 * 2. Strata: E[value of one drop] = sum over (slot, main stat) of p x E[value | stratum]; lines and rolls stay random inside a
 *    stratum (`--samples` draws each, drops.ts `drawStratumDrop`). The domain's two sets are valued on the SAME draws (4), so they
 *    are combined per draw before the variance (farm-plan.ts `pairedStratum`, review FA-1); standard error: stratified over
 *    (slot, main stat) (`domainEstimate`), with a variance floor for strata whose draws were all 0 (review FA-2: a rare valuable
 *    stratum such as Feet SPD can show 0 of 8) and the rule-of-three bound on what they may hide, reported per domain.
 *    `--extra-samples N`: N more draw indexes after the pilot, spread over the (slot, main stat) pairs by Neyman allocation
 *    (p x floored sd, the largest over the selected domains; every class of a pair gets them, so the draws stay paired).
 * 3. Valuation classes (exact, no screen; farm-plan.ts `valuationClass`): a set no fielded member wears (no piece of it in any
 *    mode's build) cannot make a bonus with one piece and breaks worn sets like any foreign piece, so all unworn sets of a kind
 *    share one class, simulated with the lowest unworn set id. Worn sets are simulated as themselves. `--check-unworn N` re-values
 *    the N highest-valued drops of the unworn class with a second unworn set and requires identical results; a failure makes the
 *    verdict INVALID (exit code 1; review FA-7).
 *    (A screen on the engine's linear proxy was tried first and dropped, 2026-12-07: one member's SPD weight, a breakpoint
 *    step read as a slope, passed every stratum at ~25 bars.)
 * 4. Common random numbers: the drawn lines depend only on (slot, main stat, draw index) (farm-plan.ts `seedOf`; `--seed-salt`
 *    draws fresh lines, e.g. to re-value two winners against the winner's curse, review FA-6), so every set is valued on the same
 *    lines: domains differ by their sets, not by sampling luck; no draw depends on the selected domains.
 * 5. Each drop is valued like a Recon box (value.ts `screen`, top `--placements` per mode, then `value`). Default 2 placements
 *    (review FA-3: the screen orders members by the linear proxy, whose SPD weight reads a breakpoint step as a slope; with one
 *    placement an SPD drop was simulated only on that member). Per domain: the estimate, P(a drop helps), where the value comes
 *    from (character, mode, slot), the top strata. The verdict compares the best cavern with the best planar per 40 TP
 *    (farm-plan.ts `farmVerdict`: a winner only beyond 2 standard errors; caverns and planar extractions drop different slots, so
 *    the two estimates share no draw and are independent), then is recomputed at FD1 planar 2.0 / 2.2 five-stars per run and FD5
 *    Feet SPD 10% / 14% (`robustnessText`, review FA-5; the drops' values do not depend on them).
 * 6. The noise rule's false positives (review FA-4): a placement with no real effect passes the rule with the t-test's rate
 *    (farm-plan.ts `falsePositiveRate`: ~5.8% at 5 HP scales, 4.0% at 9), and losses are floored at 0, so every domain carries a
 *    small positive floor. Reported: that expected rate over the simulated placements, and the observed share of significant
 *    LOSSES beside the share of significant gains (a no-effect placement shows either equally often, but real losses count too:
 *    the loss share is an upper bound, 42% in a smoke run where most screened placements replace a good piece).
 * Limits: the value is the FIRST drop's, against the current builds (a second good Body of the same kind is worth less); levelling
 * materials are not costed; a set bonus that needs several new drops (a new 4-piece), or one made with owned but unworn pieces or by
 * rebuilding a member, is not seen (review FA-8; `--set-ceiling`, setceiling.ts, shows those); nodes with downed allies are not valued
 * (value.ts F-09, named in the verdict).
 * Cost: classes x (slot, main stat) pairs x samples x placements per mode x modes x HP scales sims, printed first for the run and
 * for the full run (`--plan-only` stops there).
 */
import { writeFileSync } from 'node:fs'
import { arg, flag, num } from './cli'
import {
  addShare, domainEstimate, falsePositiveRate, farmOutcome, farmVerdict, HELPS, neymanAllocation, pairedStratum, robustnessText, runValue,
  seedOf, stratumStats, topShares, unwornSet, valuationClass, zeroFloorVariance, type FarmRow,
} from './farm-plan'
import { mocScoreOf, pfScoreOf } from './objective'
import { SLOTS } from './search'
import { runProvenance, setMocScore, setPfScore } from './sim'
import { loadEngine } from './value'
import { countedUnits, sampleStats } from './value-rules'
import { domainOfSet, drawStratumDrop, dropStrata, FIVE_STARS_PER_RUN, loadDomains, MAIN_ODDS, rng, withFeetSpd, type Domain, type DropStratum } from '../relics/drops'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

/** One valuation unit: a class (worn set id or `unworn-<kind>`) x slot x main stat, and its sampled drops' values (draw index order). */
interface Unit { cls: string, set: { id: string, name: string }, slot: string, main: string, values: number[], where: Map<string, number> }
interface Stratum extends DropStratum { domain: Domain, cls: string }
type MainOdds = Record<string, Array<[string, number]>>

const short = (d: Domain) => d.name.replace(/^Cavern of Corrosion: /, '')
const unitKey = (cls: string, slot: string, main: string) => `${cls}|${slot}|${main}`
const pairKey = (slot: string, main: string) => `${slot}|${main}`

export async function farm(entryUrl: URL, files: string[]): Promise<void> {
  const t0 = performance.now()
  setPfScore(pfScoreOf(arg('pf-score'), 'uncapped'))
  setMocScore(mocScoreOf(arg('moc-score'), 'av'))
  const S = num('samples', 8), P = num('placements', 2), nCheck = num('check-unworn', 2), extraN = num('extra-samples', 0)
  const salt = arg('seed-salt')
  if (!(S >= 2)) throw new Error('--samples must be >= 2 (a stratum\'s standard error needs two drops)')
  const kind = arg('kind')
  if (kind && kind !== 'cavern' && kind !== 'planar') throw new Error(`--kind ${kind}: cavern or planar`)
  const all = loadDomains()
  const want = arg('domains')?.split(',').map(s => s.trim()).filter(Boolean)
  for (const id of want ?? []) if (!all.some(d => d.id === id)) throw new Error(`--domains: no domain ${id} (ids in framework/relics/domains.json)`)
  const selected = all.filter(d => (!want || want.includes(d.id)) && (!kind || d.kind === kind))
  console.log(`Farm check on the value engine (valued as Relic Recon boxes) — PF points ${arg('pf-score') ?? 'uncapped'}; MoC counted ${arg('moc-score') ?? 'av'}; noise rule mean > ${num('noise-k', 2)} x SE; inputs ${files.join(', ')}`)
  console.log(`  domains: ${selected.length} of ${all.length}${want ? ` (--domains ${want.join(',')})` : ''}${kind ? ` (--kind ${kind})` : ''}; ${S} drops per (class, slot, main stat)${extraN ? ` + ${extraN} draw indexes by Neyman allocation` : ''}; ${P} placement(s) per mode; five-star drops per run ${JSON.stringify(FIVE_STARS_PER_RUN)} (drops.ts, FD1)${salt ? `; seed salt "${salt}"` : ''}`)
  const eng = await loadEngine(entryUrl, files)
  const { ctx, modes } = eng
  console.log(`  export: ${ctx.exportPath.split(/[\\/]/).at(-1)}`)

  // ---- (3) valuation classes: the sets any fielded member wears (any mode's build) keep their own; the rest share one per kind
  const worn = new Set(modes.flatMap(m => m.keys.flatMap(k => Object.values(eng.build[k]).map(uid => eng.judge.relicOf(uid).set_id))))
  const unworn = { cavern: unwornSet(all, 'cavern', worn), planar: unwornSet(all, 'planar', worn) }
  const setOfClass = (cls: string, k: Domain['kind']) => (cls.startsWith('unworn-') ? unworn[k] : all.flatMap(d => d.sets).find(s => s.id === cls)!)
  const strataOf = (d: Domain, odds: MainOdds = MAIN_ODDS): Stratum[] => dropStrata(d, odds).map(s => ({ ...s, domain: d, cls: valuationClass(s.set.id, d.kind, worn) }))
  const strata: Stratum[] = all.flatMap(d => strataOf(d))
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
  console.log(`  this run: ${units.size} units x ${S} drops = ${units.size * S} drops, ~${Math.round(units.size * S * perDrop)} sims${extraN ? ` (+ the --extra-samples draws: each draw index of a (slot, main stat) costs one drop per class of that pair)` : ''}`)
  if (flag('plan-only')) { await eng.close(); return }

  // ---- (4)-(5) draw (common random numbers per slot and main stat) and value
  const r0 = performance.now()
  const draw = (u: Unit, i: number): ScanRelic => {
    const d = domainOfSet(all, u.set.id)
    const r = rng(seedOf(salt ? `${salt}|${u.slot}|${u.main}` : `${u.slot}|${u.main}`))
    let drop
    for (let j = 0; j <= i; j++) drop = drawStratumDrop(r, d, d.sets.findIndex(s => s.id === u.set.id), u.slot, u.main, `farm:${u.cls}:${u.slot}:${u.main}:${j}`)
    return drop!.relic as unknown as ScanRelic
  }
  // FA-4: the noise rule's behaviour over every simulated placement (significant gains / losses; expected false-positive rate).
  const fp = { placements: 0, sigGain: 0, sigLoss: 0, expected: 0 }
  /** Values draws [from, to) of the given units (one class at a time, progress per class). */
  const valueDraws = async (us: Unit[], from: (u: Unit) => number, to: (u: Unit) => number, what: string) => {
    for (const cls of [...new Set(us.map(u => u.cls))]) {
      const cu = us.filter(u => u.cls === cls)
      const tC = performance.now(), s0 = eng.judge.pool.sims
      const items = cu.flatMap(u => Array.from({ length: Math.max(0, to(u) - from(u)) }, (_, k) => ({ u, i: from(u) + k })))
      if (!items.length) continue
      const vals = await eng.value(items.map(it => { const relic = draw(it.u, it.i); return { relic, placements: eng.screen(relic, P) } }))
      vals.forEach((v, n) => {
        const { u, i } = items[n]
        if (u.values.length !== i) throw new Error(`farm: draw ${i} of ${u.cls} ${u.slot} ${u.main} out of order`)
        u.values.push(v.units)
        for (const b of v.best) {
          if (!b || countedUnits(b) <= 0) continue
          addShare(u.where, `${ctx.charName(ctx.memberOf.get(b.key)!.m.character)} (${modes[b.m].mode.toUpperCase()}) ${u.slot}${b.breaks ? ` [${b.breaks}]` : ''}`, countedUnits(b))
        }
        for (const pl of v.all) {
          if (pl.infeasible || pl.pairing || pl.deltas.some(x => x === -Infinity)) continue // FA-4 is about the HP-scale rule: chance-priced placements (per seed) apart
          const st = sampleStats(pl.deltas)
          if (st.n < 2) continue
          fp.placements++
          if (st.mean > eng.noiseK * st.se) fp.sigGain++
          if (st.mean < -eng.noiseK * st.se) fp.sigLoss++
          fp.expected += falsePositiveRate(st.n, eng.noiseK)
        }
      })
      const helps = items.filter((_, n) => vals[n].units > 0).length
      console.log(`  ${what}${cls.startsWith('unworn') ? `${cls} (as ${cu[0].set.name})` : cu[0].set.name}: ${items.length} drops, ${eng.judge.pool.sims - s0} sims, ${((performance.now() - tC) / 1000).toFixed(0)} s; ${helps} drops with value > 0`)
    }
  }
  await valueDraws([...units.values()], () => 0, () => S, '')

  // ---- per domain estimates (paired strata, FA-1; zero floor, FA-2), recomputable under other drop-model numbers (FA-5)
  /** FA-2: the largest value a drop of each slot reached anywhere in this run (the hit size of an all-zero stratum's floor). */
  const unseenOf = () => {
    const m = new Map<string, number>()
    for (const u of units.values()) m.set(u.slot, Math.max(m.get(u.slot) ?? 0, ...u.values))
    return m
  }
  /** A domain's (slot, main stat) strata, each pairing its sets' draws. */
  const pairedOf = (d: Domain, odds: MainOdds = MAIN_ODDS) => {
    const unseen = unseenOf()
    const byPair = new Map<string, Stratum[]>()
    for (const s of strataOf(d, odds)) byPair.set(pairKey(s.slot, s.main), [...(byPair.get(pairKey(s.slot, s.main)) ?? []), s])
    return [...byPair].map(([key, xs]) => {
      const p = xs.reduce((t, x) => t + x.p, 0)
      return { key, xs, sample: pairedStratum(p, xs.map(x => ({ share: x.p / p, values: units.get(unitKey(x.cls, x.slot, x.main))!.values })), unseen.get(xs[0].slot)) }
    })
  }

  // Neyman allocation of --extra-samples (FA-2): per (slot, main stat), weight = the largest p x floored sd over the selected domains.
  let extraOf = new Map<string, number>()
  if (extraN > 0) {
    const weight = new Map<string, number>()
    for (const d of selected) {
      for (const { key, sample } of pairedOf(d)) {
        const st = stratumStats(sample.values!)
        const zero = sample.values!.every(v => v <= HELPS)
        const sd = Math.sqrt(zero && sample.unseen ? Math.max(st.variance, zeroFloorVariance(st.n, sample.unseen)) : st.variance)
        weight.set(key, Math.max(weight.get(key) ?? 0, sample.p * sd))
      }
    }
    const keys = [...weight.keys()]
    const alloc = neymanAllocation(keys.map(k => weight.get(k)!), extraN)
    extraOf = new Map(keys.map((k, i) => [k, alloc[i]]))
    const given = keys.map((k, i) => ({ k, n: alloc[i] })).filter(x => x.n > 0).sort((a, b) => b.n - a.n)
    console.log(`\nNeyman allocation of ${extraN} extra draw indexes (p x floored sd): ${given.map(x => `${x.k} +${x.n}`).join(', ') || '(no stratum had any spread)'}`)
    await valueDraws([...units.values()], () => S, u => S + (extraOf.get(pairKey(u.slot, u.main)) ?? 0), 'extra: ')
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
  const checkFailed = check.some(c => !c.same)
  const checkTrivial = check.length > 0 && check.every(c => c.units[0] <= HELPS && c.units[1] <= HELPS)
  if (check.length) console.log(`  unworn-class check: ${check.filter(c => c.same).length}/${check.length} drops identical with a second unworn set (${check.map(c => `${c.unit}: ${c.a} ${c.units[0].toFixed(3)} vs ${c.b} ${c.units[1].toFixed(3)}`).join('; ')})`)
  if (checkTrivial) console.log('  NOTE: every checked unworn drop is worth 0, so the check is trivial here (it compares 0 with 0)')
  if (checkFailed) { console.log('  UNWORN-CLASS CHECK FAILED: unworn sets are not interchangeable here; the class reduction is invalid'); process.exitCode = 1 }
  const simSeconds = (performance.now() - r0) / 1000

  // ---- per domain
  const estimateOf = (d: Domain, odds: MainOdds = MAIN_ODDS) => domainEstimate(pairedOf(d, odds).map(x => x.sample))
  const rows = selected.map(d => {
    const ps = pairedOf(d)
    const est = domainEstimate(ps.map(x => x.sample))
    const rv = runValue(est, FIVE_STARS_PER_RUN[d.kind], d.tpCost)
    // Where the value comes from: each stratum's contributions weighted by p / n (they sum to E[value of one drop]).
    const where = new Map<string, number>(), bySet = new Map<string, number>(), byStratum = new Map<string, number>()
    const xs = ps.flatMap(x => x.xs).map(x => ({ ...x, u: units.get(unitKey(x.cls, x.slot, x.main))! }))
    for (const x of xs) {
      for (const [k, v] of x.u.where) addShare(where, k, x.p * v / x.u.values.length)
      const c = x.p * x.u.values.reduce((t, v) => t + v, 0) / x.u.values.length
      addShare(bySet, x.set.name, c)
      addShare(byStratum, `${x.set.name} ${x.slot} ${x.main}`, c)
    }
    return { d, est, rv, where: topShares(where, 5), bySet: topShares(bySet, 2), byStratum: topShares(byStratum, 5), xs }
  }).sort((a, b) => b.rv.per40 - a.rv.per40)
  const farmRows = (odds: MainOdds, five: Record<Domain['kind'], number>): FarmRow[] => selected.map(d => {
    const rv = runValue(estimateOf(d, odds), five[d.kind], d.tpCost)
    return { kind: d.kind, name: short(d), per40: rv.per40, per40Se: rv.per40Se }
  })
  const baseRows = rows.map((x): FarmRow => ({ kind: x.d.kind, name: short(x.d), per40: x.rv.per40, per40Se: x.rv.per40Se }))
  // FA-5: FD1 (planar five-stars per run, low confidence since Divergent Universe) and FD5 (Feet SPD odds) at their plausible ends.
  const variants = [
    { label: 'planar 2.0 five-stars/run', odds: MAIN_ODDS, five: { ...FIVE_STARS_PER_RUN, planar: 2.0 } },
    { label: 'planar 2.2 five-stars/run', odds: MAIN_ODDS, five: { ...FIVE_STARS_PER_RUN, planar: 2.2 } },
    { label: 'Feet SPD 10%', odds: withFeetSpd(0.10), five: FIVE_STARS_PER_RUN },
    { label: 'Feet SPD 14%', odds: withFeetSpd(0.14), five: FIVE_STARS_PER_RUN },
  ].map(v => ({ label: v.label, outcome: farmOutcome(farmRows(v.odds, v.five)) }))
  const robust = robustnessText(farmOutcome(baseRows), variants)
  const downedNote = (eng.downedNodes.size ? ` (${eng.downedNodes.size} node(s) not valued: downed allies on the current build)` : '') + (eng.chanceNodes.size ? ` (${eng.chanceNodes.size} banked node(s) priced by clear chance: ${[...eng.chanceNodes.values()].map(c => c.name.split(' (')[0]).join(', ')})` : '')
  const verdict = checkFailed
    ? `INVALID: the unworn-class check failed (unworn sets gave different values: ${check.filter(c => !c.same).map(c => c.unit).join(', ')}), so the class reduction does not hold here and no domain ranking is given; re-run with the sets valued as themselves.`
    : `${farmVerdict(baseRows)} ${robust ? `Drop model: ${robust}.` : ''}${downedNote}`.trim()
  const fpText = fp.placements
    ? `noise rule over ${fp.placements} simulated placements: ${(100 * fp.sigGain / fp.placements).toFixed(1)}% significant gains, ${(100 * fp.sigLoss / fp.placements).toFixed(1)}% significant losses (real losses of a random piece over a good one included, so the loss share bounds the no-effect rate only from above); expected false-positive rate ${(100 * fp.expected / fp.placements).toFixed(1)}% per placement (t-test, ${eng.noiseK} x SE)`
    : 'noise rule: no placements simulated'
  const pc = (x: number) => `${(100 * x).toFixed(0)}%`
  const shareText = (xs: Array<{ key: string, share: number }>) => xs.map(x => `${x.key} ${pc(x.share)}`).join('; ') || '-'
  const setText = (d: Domain) => d.sets.map(s => `${s.name}${worn.has(s.id) ? '' : ' (unworn)'}`).join(' / ')
  const zeroText = (e: typeof rows[number]['est']) => `${e.zeroStrata} strata all 0 (${(100 * e.zeroMass).toFixed(0)}% of drops; may hide <= ${e.unseenBound.toFixed(3)} per drop)`
  if (!checkFailed) {
    console.log('\nRanked by expected value per 40 TP (error-bar units, +- standard error of the sampling, zero strata floored):')
    rows.forEach((x, i) => console.log(`  ${String(i + 1).padStart(2)} ${x.d.kind.padEnd(6)} ${short(x.d).slice(0, 40).padEnd(40)} ${x.rv.per40.toFixed(3)} +- ${x.rv.per40Se.toFixed(3)} per 40 TP; P(drop helps) ${(100 * x.est.pHelps).toFixed(1)}%; ${zeroText(x.est)}; from ${shareText(x.where.slice(0, 3))}`))
  }
  console.log(`\n${verdict}`)
  console.log(`  ${fpText}`)
  await eng.close()

  // ---- outputs
  const wall = (performance.now() - t0) / 1000
  const date = new Date().toLocaleDateString('sv-SE') // local YYYY-MM-DD
  const out = arg('out') ?? `runs/farm-${date}`
  const prov = runProvenance(ctx.exportPath, modes.map(m => m.prefix), { pfScore: arg('pf-score') ?? 'uncapped', mocScore: eng.mocScore, inputs: files.join(','), samples: S, extraSamples: extraN, placements: P, seedSalt: salt ?? null })
  const md: string[] = []
  md.push(`# Farm check ${date} (PROVISIONAL: the engine is still changing)`, '')
  md.push(`Made by \`node dist/optimize.js ${prov.args.join(' ')}\` (framework/optimizer/farm.ts; method in its header). Export: \`${prov.export}\`.`, '')
  md.push(`**${verdict}**`, '')
  if (want || kind) md.push(`(A partial run: ${selected.length} of ${all.length} domains${want ? `, --domains ${want.join(',')}` : ''}${kind ? `, --kind ${kind}` : ''}.)`, '')
  md.push('Rosters valued (value.ts; per mode the roster the Starward run recommends, else the current one on current builds):', '')
  for (const m of modes) md.push(`- **${m.mode.toUpperCase()} ${m.prefix}** (${m.file.split(/[\\/]/).at(-1)}): ${m.teams.map((t, n) => `n${n + 1} ${t}${m.settings[n] ? ` [${m.settings[n]}]` : ''}`).join(', ')} — ${m.build === 'recommended' ? 'recommended build (after the benefit check)' : 'current builds'}`)
  md.push('', `**Value of a drop** = what Relic Recon gives a box (recon.ts): the drop at +15, placed on the top ${P} member(s) per mode by the proxy screen, simulated at enemy Max HP x ${eng.std.join(' / ')} (noisy nodes: ${eng.scales.length} scales), the best placement's mean gain per mode in error-bar units (MoC: AV/100 over the team's bar; PF/AS: relative points over the bar), summed over modes; a gain that fails the noise rule (mean > ${eng.noiseK} x SE over the paired scales) counts 0. PF points ${arg('pf-score') ?? 'uncapped'}, MoC counted ${eng.mocScore}. SPD-lowering placements ${eng.allowSpd ? 'counted (--allow-spd-lowering)' : 'left out (CLAUDE.md OP2)'}.`)
  md.push(`**Per run** = ${FIVE_STARS_PER_RUN.cavern} (cavern) / ${FIVE_STARS_PER_RUN.planar} (planar) five-star drops x E[value of one drop] (drops.ts FIVE_STARS_PER_RUN, assumption FD1); **per 40 TP** = per run x 40 / the domain's TP cost (all 40 at max Equilibrium, domains.json from the datamine). E[value of one drop] = sum over (slot, main stat) strata of p x the mean of ${S}${extraN ? ` (+ Neyman-allocated extra)` : ''} sampled draws, the domain's two sets combined per draw (drops.ts \`dropStrata\` / \`drawStratumDrop\`: sets 1/2 each (FD2), slots uniform (FD3), main stats by MAIN_ODDS (Feet SPD 12.4%, FD5), 4 lines with 20%); +- = the stratified standard error of that sampling, a stratum whose draws were all 0 floored at a Bernoulli hit (Laplace q = 1/(n+2)) of the largest value seen in its slot (the drop model's guesses FD1-FD5 are not in it). Every set is valued on the same drawn lines per slot and main stat (common random numbers), so differences between domains come from their sets.`)
  md.push(`**Drop-model sensitivity (FD1 / FD5):** ${robust || '-'}.`)
  md.push(`**Noise floor (FA-4):** ${fpText}; losses are floored at 0, so no-effect placements add a small positive floor to every domain (rankings within a kind move little).`)
  md.push(`**Winner's curse (FA-6):** each winner is the best of many noisy estimates (biased up, its SE too small); check a close call with fresh draws: \`--domains <cavern>,<planar> --seed-salt 1\`.`)
  md.push(`**Sets:** worn by a fielded member (valued as themselves): cavern ${wornIn('cavern').join(', ')}; planar ${wornIn('planar').join(', ')}. Every other set is "unworn": one piece cannot make a bonus, so all unworn sets of a kind are one class (simulated as ${unworn.cavern.name} / ${unworn.planar.name})${check.length ? `; check: ${check.filter(c => c.same).length} of ${check.length} drops gave identical results with a second unworn set${checkTrivial ? ' (trivially: every checked drop is worth 0)' : ''}` : ''}.`)
  md.push(`**Limits:** the value is the FIRST drop's, against the current builds (diminishing returns after a good piece lands); levelling materials are not costed; a set bonus that needs several new drops (a new 4-piece) is not seen, nor bonuses made with owned but unworn pieces or by rebuilding a member (see \`--set-ceiling\`); nodes with downed allies are not valued, except a banked MoC node, priced by its clear chance (CHANCE-PRICED).`, '')
  if (eng.downedNodes.size) md.push(...[...eng.downedNodes.values()].map(d => `- NOT VALUED (downed allies on this build): ${d}`), '')
  if (eng.chanceLines.length) md.push(...eng.chanceLines.map(l => `- CHANCE-PRICED (banked node; chance-banked-design-2026-12.md): ${l}`), '')
  if (!checkFailed) {
    md.push('| # | kind | domain | sets | TP | E[value] per run | per 40 TP | P(a drop helps) | strata all 0 (mass; may hide) | value from (character, mode, slot) | by set |', '|---|---|---|---|---|---|---|---|---|---|---|')
    rows.forEach((x, i) => md.push(`| ${i + 1} | ${x.d.kind} | ${short(x.d)} | ${setText(x.d)} | ${x.d.tpCost} | ${x.rv.perRun.toFixed(3)} +- ${x.rv.perRunSe.toFixed(3)} | **${x.rv.per40.toFixed(3)}** +- ${x.rv.per40Se.toFixed(3)} | ${(100 * x.est.pHelps).toFixed(1)}% | ${x.est.zeroStrata} (${(100 * x.est.zeroMass).toFixed(0)}%; <= ${x.est.unseenBound.toFixed(3)}) | ${shareText(x.where)} | ${shareText(x.bySet)} |`))
    md.push('', '## Top strata per domain (set, slot, main stat: share of the domain\'s value)', '')
    for (const x of rows) md.push(`- **${short(x.d)}**: ${shareText(x.byStratum)}`)
  }
  md.push('', `Compute: ${eng.judge.pool.sims} sims, ${(wall / 60).toFixed(1)} min on ${eng.judge.pool.size} workers (${(simSeconds / 60).toFixed(1)} min valuing drops).`, '')
  writeFileSync(`${out}.md`, md.join('\n'))
  writeFileSync(`${out}.json`, JSON.stringify({
    provenance: prov,
    date, files, export: prov.export, verdict, invalid: checkFailed, partial: !!(want || kind), pfScore: arg('pf-score') ?? 'uncapped', mocScore: eng.mocScore, allowSpdLowering: eng.allowSpd, noiseK: eng.noiseK,
    standardScales: eng.std, scales: eng.scales, noise: eng.noiseRows, minRel: eng.minRel, samples: S, extraSamples: extraN, extraByStratum: Object.fromEntries(extraOf), placements: P, seedSalt: salt ?? null,
    fiveStarsPerRun: FIVE_STARS_PER_RUN, mainOdds: MAIN_ODDS, slots: SLOTS, wornSets: [...worn].sort(), unwornClass: unworn, unwornCheck: check, unwornCheckTrivial: checkTrivial,
    sensitivity: { text: robust, variants: variants.map(v => ({ label: v.label, outcome: v.outcome.kind, cavern: v.outcome.cavern?.name, planar: v.outcome.planar?.name })) },
    noiseRule: { ...fp, text: fpText },
    modes: modes.map(m => ({ mode: m.mode, prefix: m.prefix, file: m.file, teams: m.teams, settings: m.settings, build: m.build, rosterBase: m.rosterBase })),
    domains: rows.map(x => ({
      id: x.d.id, kind: x.d.kind, name: x.d.name, tpCost: x.d.tpCost, sets: x.d.sets.map(s => ({ ...s, worn: worn.has(s.id) })), perDrop: x.est.mean, perDropSe: x.est.se, perDropSeRaw: x.est.seRaw, ...x.rv,
      pHelps: x.est.pHelps, zeroStrata: x.est.zeroStrata, zeroMass: x.est.zeroMass, unseenBound: x.est.unseenBound, where: x.where, bySet: x.bySet, byStratum: x.byStratum,
      strata: x.xs.map(y => ({ set: y.set.name, slot: y.slot, main: y.main, p: y.p, class: y.cls })),
    })),
    units: [...units.values()].map(u => ({ class: u.cls, set: u.set.name, slot: u.slot, main: u.main, values: u.values, where: Object.fromEntries(u.where) })),
    notValued: [...eng.downedNodes.values()], chancePriced: eng.chanceLines, sims: eng.judge.pool.sims, wallSeconds: wall, simSeconds,
  }))
  console.log(`\n${eng.judge.pool.sims} sims, ${(wall / 60).toFixed(1)} min; wrote ${out}.md and ${out}.json`)
}
