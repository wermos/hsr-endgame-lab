/**
 * Farm plans (2026-12-24; the farm check since the old one-drop `--farm` was retired that day, user): what "farm domain X for N weeks" is worth to the
 * account, for every Cavern of Corrosion and Planar Ornament Extraction, at several horizons. Pure model and its rules:
 * farmplans-model.ts (header). Design note: farmplans-design-2026-12.md.
 *
 *   node dist/optimize.js --farm-plans runs/starward-moc-1037-12.json,runs/starward-pf-2028-4.json,runs/starward-as-3023-4.json
 *        [--weeks 1,2,3,4,6,8,9,10,11,12] [--horizon 12] [--trials 200] [--domains cavern-1211,planar-1012] [--kind cavern|planar]
 *        [--finalists 3] [--calib-trials 40] [--tables <an earlier farm-plans .json>] [--seed-salt s] [--plan-only] [--workers N] [--scales ...] [--pf-score uncapped]
 *        [--out runs/farm-plans-<date>]   (writes <out>.md, <out>.json and <out>.log)
 *
 * Steps:
 * 1. The value engine (value.ts) on the Starward runs: per wearer (a fielded member in one mode) its sim-measured proxy weights and
 *    the bars per objective unit (`toUnits`). Wearers on a node with downed allies are left out
 *    (named), as are wearers with an empty slot.
 * 2. Set tables (`--tables` reads them from an earlier run on the same export instead), measured by simulation (setceiling.ts lens 1: the wearer's own pieces with other set ids, every HP scale, the
 *    noise rule two-sided: a value counts when |mean| > 2 SE, else 0): every modelled relic set as a 4-piece, as a 2-piece probe,
 *    as a 2+2 with each set the wearer wears 2+ pieces of; "no bonus" of each kind; every modelled planar set as a pair. A relabel
 *    that lowers SPD or breaks a turn order is not allowed (-Infinity).
 * 3. Drops: per kind and trial one stream of random drops (drops.ts `drawDomainDrop` on the kind's first domain; every domain of
 *    a kind has the same shape, so the same stream gives the same slot / main stat / lines and set index on each), valued once by
 *    Fribbels' importer; a domain's plan reads its own set ids. Drops per week: 240 TP a day / 40 TP a run x FIVE_STARS_PER_RUN.
 * 4. The Monte Carlo (farmplans-model.ts `runTrial`): per domain and trial, the best end builds at each `--weeks` checkpoint.
 *    Calibration (user 2026-12-24): a first pass with `--calib-trials 40`; per wearer and kind its end builds at the median, 90th
 *    percentile and largest modelled gain are simulated, and the wearer's model gain is scaled by sim / model, clipped to [0, 1]
 *    (`calibrationFactor`: the linear proxy reads breakpoint steps as slopes, and set tables can sit inside the noise on nodes
 *    whose result jumps; the sim is the referee). Then the full pass (`--trials`) with the calibrated wearers.
 * 5. Finalists: the `--finalists` best plans at `--horizon`; their trials at the 25th / 50th / 75th percentile are simulated
 *    (each changed wearer's end build on its node at every HP scale), to check the proxy-plus-table price against the sim.
 * 6. By attempts (user 2026-12-25, attempt-pricing-design-2026-12.md option (a)): the `--attempt-top` (5) best plans' median trial, each
 *    changed wearer's end build against the current build on seeded attempts (value.ts `attemptCompare`), reported next to the model.
 * Limits: one domain per plan (no splits); levelling materials and Relic Remains not costed; every drop levelled to +15; stats are
 * priced by the linear proxy (SPD steps read as a slope; the SPD floor keeps a farmed piece from lowering flat SPD); set values are
 * relabels at the current stats; a mode's changed wearers are simulated one at a time in the finalist check; today's stages.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { arg, flag, num } from './cli'
import { mocScoreOf, pfScoreOf } from './objective'
import { parseRelic, statVec, SUB_TO_STAT, sustainFor } from './proxy'
import { SLOTS } from './search'
import { runProvenance, setMocScore, setPfScore, splitKey } from './sim'
import { spdOrderPairs } from './core'
import { loadEngine } from './value'
import { STAT_TO_SUB, sweep, type SweepItem, type SweepRow } from './statsweep'
import { sampleStats } from './value-rules'
import {
  fillersFor,
  fourPiece,
  modelledSets,
  noBonus,
  planarPair,
  relabelPieces,
  twoPiece,
  twoPlusTwo,
  PLANAR2,
  RELIC4,
  type SetOption,
  type SetRef,
} from './setceiling-plan'
import {
  calibrationFactor,
  dropsAfter,
  EXTRA_PROBES,
  MID_ROLL,
  rollValues,
  meanSe,
  positives,
  probeIndexes,
  splitPlans,
  type SplitRow,
  pairKey,
  planVerdict,
  quantileTrials,
  runTrial,
  type Build,
  type DropT,
  type PlanRow,
  type SetTable,
  type Vec,
  type Wearer,
} from './farmplans-model'
import { drawDomainDrop, FIVE_STARS_PER_RUN, loadDomains, rng, seedOf, type Domain } from '../relics/drops'
import { EQUIPMENT } from '../../tools/nousr/src/equipment'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

const short = (d: Domain) => d.name.replace(/^Cavern of Corrosion: /, '').replace(/^Planar Ornament Extraction: /, '')
const f2 = (x: number) => (x >= 0 ? '+' : '') + x.toFixed(2)

export async function farmPlans(entryUrl: URL, files: string[]): Promise<void> {
  const t0 = performance.now()
  const date = new Date().toLocaleDateString('sv-SE')
  const out = arg('out') ?? `runs/farm-plans-${date}`
  writeFileSync(`${out}.log`, '')
  const log = (s: string) => {
    console.log(s)
    appendFileSync(`${out}.log`, `${s}\n`)
  }
  setPfScore(pfScoreOf(arg('pf-score'), 'uncapped'))
  setMocScore(mocScoreOf(arg('moc-score'), 'av'))
  // Checkpoints: every split of the 12-week horizon into cavern + planar weeks needs both parts as checkpoints (splitPlans).
  const weeks = (arg('weeks') ?? '1,2,3,4,6,8,9,10,11,12')
    .split(',')
    .map(Number)
    .sort((a, b) => a - b)
  const horizon = num('horizon', 12)
  if (!weeks.includes(horizon)) throw new Error(`--horizon ${horizon} must be one of --weeks ${weeks.join(',')}`)
  const trials = num('trials', 200),
    nFinal = num('finalists', 3),
    salt = arg('seed-salt') ?? ''
  log(
    `Farm plans on the value engine — PF points ${arg('pf-score') ?? 'uncapped'}; MoC counted ${arg('moc-score') ?? 'av'}; inputs ${files.join(', ')}`,
  )
  const eng = await loadEngine(entryUrl, files, { log })
  const { ctx, modes, judge, build, weights } = eng
  log(`  export: ${ctx.exportPath.split(/[\\/]/).at(-1)}`)
  const name = (k: string) => ctx.charName(ctx.memberOf.get(k)!.m.character)
  const nodeOf = (mi: number, k: string) => `${modes[mi].name} n${modes[mi].entries.indexOf(splitKey(k)[0]) + 1}`

  // ---- 1. wearers
  const domainsAll = loadDomains()
  const pickDomains = arg('domains')
    ?.split(',')
    .map(s => s.trim())
  const kindArg = arg('kind')
  const domains = domainsAll.filter(d => (!pickDomains || pickDomains.includes(d.id)) && (!kindArg || d.kind === kindArg))
  const mods = [...EQUIPMENT.setsByName.values()].map(m => ({
    type: m.type,
    ...(m.setId !== undefined && { setId: m.setId }),
    name: m.name,
  }))
  const sets = modelledSets(mods, domainsAll)
  const cavernSets = domainsAll.filter(d => d.kind === 'cavern').flatMap(d => d.sets),
    planarSets = domainsAll.filter(d => d.kind === 'planar').flatMap(d => d.sets)
  const worn = (k: string): Record<string, ScanRelic> => Object.fromEntries(SLOTS.map(s => [s, judge.relicOf(build[k][s])]))
  interface W {
    mi: number
    key: string
  }
  const ws: W[] = []
  modes.forEach((m, mi) =>
    m.keys.forEach(key => {
      const e = splitKey(key)[0]
      const why = eng.downedNodes.has(e) ? 'downed allies on this node' : SLOTS.some(s => !build[key][s]) ? 'an empty relic slot' : ''
      if (why) log(`  left out: ${name(key)} on ${nodeOf(mi, key)} (${why})`)
      else ws.push({ mi, key })
    }),
  )
  log(
    `  wearers: ${ws.length} (${modes.map((m, mi) => `${m.name} ${ws.filter(w => w.mi === mi).length}`).join(', ')}); sets the sim can run: ${sets.relic.length} relic, ${sets.planar.length} planar; not modelled (no bonus priced): ${sets.unmodelled.map(s => s.name).join(', ') || '(none)'}`,
  )

  // ---- 2. set tables by relabel
  type Slot = { kind: 'four' | 'two' | 'twoTwo' | 'none'; set?: string; planar: boolean }
  const jobs: Array<{ w: number; option: SetOption; slot: Slot }> = []
  const zeros: Array<{ w: number; slot: Slot }> = []
  const fillerPool = sets.relic.length >= 3 ? sets.relic : cavernSets
  ws.forEach(({ key }, w) => {
    const pieces = worn(key)
    const rc = new Map<string, number>()
    for (const s of RELIC4) rc.set(pieces[s].set_id, (rc.get(pieces[s].set_id) ?? 0) + 1)
    const cur4 = [...rc].find(([, n]) => n >= 4)?.[0]
    const cur2 = [...rc]
      .filter(([, n]) => n >= 2 && n < 4)
      .map(([s]) => s)
      .sort()
    const pl = PLANAR2.map(s => pieces[s].set_id),
      curPair = pl[0] === pl[1] ? pl[0] : undefined
    // The current configuration is 0 by definition (a relabel to itself changes nothing: the self-test of setceiling.ts).
    if (cur4) zeros.push({ w, slot: { kind: 'four', set: cur4, planar: false } })
    else if (cur2.length === 2) zeros.push({ w, slot: { kind: 'twoTwo', set: pairKey(cur2[0], cur2[1]), planar: false } })
    else if (cur2.length === 1) zeros.push({ w, slot: { kind: 'two', set: cur2[0], planar: false } })
    else zeros.push({ w, slot: { kind: 'none', planar: false } })
    zeros.push({ w, slot: curPair ? { kind: 'four', set: curPair, planar: true } : { kind: 'none', planar: true } })
    const has = (x: Slot) => zeros.some(z => z.w === w && z.slot.kind === x.kind && z.slot.set === x.set && z.slot.planar === x.planar)
    const add = (option: SetOption, slot: Slot) => {
      if (!has(slot)) jobs.push({ w, option, slot })
    }
    add(noBonus('relic', cavernSets), { kind: 'none', planar: false })
    add(noBonus('planar', planarSets), { kind: 'none', planar: true })
    const wearsAny = [...rc].filter(([, n]) => n >= 2).map(([s]) => s)
    for (const s of sets.relic) {
      add(fourPiece(s), { kind: 'four', set: s.id, planar: false })
      add(twoPiece(s, fillersFor(s, fillerPool, [])), { kind: 'two', set: s.id, planar: false })
      for (const c of wearsAny)
        if (c !== s.id) {
          const cref = sets.relic.find(x => x.id === c) ?? { id: c, name: pieces[RELIC4.find(sl => pieces[sl].set_id === c)!].name ?? c }
          add(twoPlusTwo(s, cref), { kind: 'twoTwo', set: pairKey(s.id, c), planar: false })
        }
    }
    for (const s of sets.planar) add(planarPair(s), { kind: 'four', set: s.id, planar: true })
  })
  const perBuild =
    modes.reduce(
      (t, m) =>
        t +
        m.entries.reduce((a, i) => a + (1 + (eng.alts.get(i)?.length ?? 0)) * (eng.scaleIdxOf.get(i)?.length ?? eng.std.length), 0) /
          m.entries.length,
      0,
    ) / modes.length
  log(
    `\nSet tables: ${jobs.length} relabels over ${ws.length} wearers x ~${perBuild.toFixed(0)} sims (node settings x HP scales) = ~${Math.round(jobs.length * perBuild)} sims (cached ones are not repeated)`,
  )
  const maxDrops = Math.max(...domains.map(d => dropsAfter(weeks.at(-1)!, d.tpCost, FIVE_STARS_PER_RUN[d.kind])))
  log(
    `Monte Carlo: ${domains.length} domains x ${trials} trials x up to ${maxDrops} drops (${weeks.at(-1)} weeks); finalists: ${nFinal} plans x 3 trials`,
  )
  if (flag('plan-only')) {
    await eng.close()
    return
  }
  const tS = performance.now(),
    s0 = judge.pool.sims
  const tables = ws.map(() => ({
    relic: { four: {}, two: {}, twoTwo: {}, none: 0 } as SetTable,
    planar: { four: {}, two: {}, twoTwo: {}, none: 0 } as SetTable,
  }))
  const refused = ws.map(() => ({ spd: 0, order: 0, other: 0 }))
  const put = (w: number, s: Slot, v: number) => {
    const t = s.planar ? tables[w].planar : tables[w].relic
    if (s.kind === 'none') t.none = v
    else t[s.kind][s.set!] = v
  }
  const tablesFile = arg('tables')
  let tablesFrom = '',
    reasonsKnown = true
  if (tablesFile) {
    // Reuse a run's set tables (same export, wearers and engine: a rebuilt bundle starts a new sim cache, so this saves the relabels).
    type Saved = {
      export: string
      nousr?: string
      wearers: Array<{
        key: string
        mode: string
        relic: SetTable
        planar: SetTable
        refused?: { spd: number; order: number; other: number }
      }>
    }
    const saved = JSON.parse(readFileSync(tablesFile, 'utf8')) as Saved
    const exp = ctx.exportPath.split(/[\\/]/).at(-1)
    // `--tables-stale-ok` (diagnostics only): tables from another export, said so in the log; never for a result.
    if (saved.export !== exp) {
      if (!flag('tables-stale-ok')) throw new Error(`--tables ${tablesFile}: made on ${saved.export}, this run uses ${exp}`)
      log(`  WARNING: set tables from ${saved.export}, this run uses ${exp} (--tables-stale-ok: diagnostics only)`)
    }
    const fix = (t: SetTable): SetTable => JSON.parse(JSON.stringify(t), (_, x) => (x === '-Infinity' ? -Infinity : x)) as SetTable
    ws.forEach(({ mi, key }, w) => {
      const x = saved.wearers.find(y => y.key === key && y.mode === modes[mi].mode)
      if (!x) throw new Error(`--tables ${tablesFile}: no table for ${name(key)} on ${nodeOf(mi, key)}`)
      tables[w] = { relic: fix(x.relic), planar: fix(x.planar) }
      if (x.refused) refused[w] = x.refused
      else reasonsKnown = false
    })
    tablesFrom = tablesFile
    log(`  set tables read from ${tablesFile} (no relabel simulated)`)
  } else {
    // A long batch prints nothing until it ends: say every minute how far it is (pool.sims counts finished sims).
    const tick = setInterval(
      () =>
        log(
          `    set tables: ${judge.pool.sims - s0} of ~${Math.round(jobs.length * perBuild)} sims, ${((performance.now() - tS) / 60000).toFixed(0)} min`,
        ),
      60_000,
    )
    const vals = await eng.value(
      jobs.map(j => {
        const { mi, key } = ws[j.w]
        const rs = relabelPieces(worn(key), j.option, (slot, s) => `fp:${mi}:${key}:${slot}:${s.id}`)
        return { relic: rs[0], also: rs.slice(1), placements: [{ m: mi, key }] }
      }),
    )
    clearInterval(tick)
    log(`  ${judge.pool.sims - s0} sims in ${((performance.now() - tS) / 1000).toFixed(0)} s`)
    jobs.forEach((j, n) => {
      const v = vals[n].all[0]
      const { mi, key } = ws[j.w]
      let x: number
      if (v.infeasible || v.error || (!eng.allowSpd && v.spdLowering) || !Number.isFinite(v.units)) {
        x = -Infinity
        // Why: a turn order the engine checks (e.g. Archer slower than Sparkle), SPD lowered (the SPD-lowering rule, decisions.md 2026-12-06), or anything else.
        if (v.infeasible?.includes('would not stay slower')) refused[j.w].order++
        else if (!v.infeasible && !v.error && v.spdLowering) refused[j.w].spd++
        else refused[j.w].other++
      } else {
        const { mean, se } = sampleStats(v.deltas)
        x = Math.abs(mean) > eng.noiseK * se && mean !== 0 ? eng.toUnits(modes[mi], key, mean) : 0
      }
      put(j.w, j.slot, x)
    })
  }
  for (const z of zeros) put(z.w, z.slot, 0)
  const entries = tables.flatMap(t =>
    [t.relic, t.planar].flatMap(x => [...Object.values(x.four), ...Object.values(x.two), ...Object.values(x.twoTwo), x.none]),
  )
  const sum = (f: (r: { spd: number; order: number; other: number }) => number) => refused.reduce((a, r) => a + f(r), 0)
  const why = () =>
    reasonsKnown
      ? `SPD lowered ${sum(r => r.spd)}, turn order ${sum(r => r.order)}, other ${sum(r => r.other)}`
      : `reasons not recorded in ${tablesFrom}`
  log(
    `  table entries: ${entries.filter(x => Number.isFinite(x) && x !== 0).length} significant, ${entries.filter(x => x === 0).length} within noise or current (0), ${entries.filter(x => x === -Infinity).length} not allowed (${why()})`,
  )
  const spdHeavy = ws.map((x, w) => ({ x, r: refused[w] })).filter(y => y.r.spd >= 10)
  if (spdHeavy.length)
    log(
      `  most SPD refusals: ${spdHeavy.map(y => `${name(y.x.key)} ${nodeOf(y.x.mi, y.x.key)} ${y.r.spd}`).join(', ')} (leaving a set whose bonus gives SPD lowers SPD)`,
    )

  // Turn orders the engine checks (core.ts SPD_ORDER: Archer slower than Sparkle): the slow member's flat SPD headroom, from the
  // character-screen SPD of both on the current build (Fribbels' basic stats, as value.ts spdOf).
  const spdNow = (k: string) =>
    (
      ctx.kernel.basicStats(ctx.units.get(k)!, {
        source: ctx.source,
        relics: SLOTS.map(s => build[k][s])
          .filter(Boolean)
          .map(u => judge.relicOf(u)),
      } as never) as unknown as Record<string, number>
    ).SPD
  const room = new Map<string, number>()
  modes.forEach(m => {
    for (const [slow, fast] of spdOrderPairs(ctx, m.keys)) room.set(slow, Math.min(room.get(slow) ?? Infinity, spdNow(fast) - spdNow(slow)))
  })
  for (const [k, r] of room)
    log(`  SPD room: ${name(k)} on ${nodeOf(ws.find(x => x.key === k)?.mi ?? 0, k)} may gain < ${r.toFixed(2)} flat SPD (turn order)`)
  const sustainOfKey = (key: string) => {
    const m = ctx.memberOf.get(key)!.m
    return sustainFor(m.character, m.lightCone?.id)
  }
  const wearers: Wearer[] = ws.map(({ mi, key }, w) => ({
    key,
    mode: mi,
    w: weights[key] ?? {},
    unit: eng.toUnits(modes[mi], key, 1),
    worn: Object.fromEntries(
      SLOTS.map(s => {
        const r = judge.relicOf(build[key][s])
        return [s, { set: r.set_id, vec: statVec(parseRelic(ctx.source, r)) as Vec }]
      }),
    ),
    relic: tables[w].relic,
    planar: tables[w].planar,
    ...(room.has(key) && { spdRoom: room.get(key)! }),
    ...(sustainOfKey(key) && { sustain: sustainOfKey(key)! }),
  }))
  for (const w of wearers)
    if (w.sustain)
      log(
        `  sustain floor: ${name(w.key)} on ${nodeOf(w.mode, w.key)}: a farmed piece keeps at least the worn piece's ${w.sustain.stat} (base ${w.sustain.base.toFixed(0)}; sustain.ts)`,
      )

  // ---- 3. drops (one stream per kind and trial)
  const kinds = [...new Set(domains.map(d => d.kind))]
  const canon = new Map(kinds.map(k => [k, domainsAll.find(d => d.kind === k)!]))
  for (const d of domains) {
    const c = canon.get(d.kind)!
    if (d.slots.join() !== c.slots.join() || d.sets.length !== c.sets.length)
      throw new Error(`${d.id}: not the shape of ${c.id}; the shared drop stream needs every domain of a kind alike`)
  }
  const streamSeed = (kind: string, t: number) => seedOf(`farmplans|${kind}|${salt}|${t}`)
  const tD = performance.now()
  const drawn = new Map<string, DropT[][]>()
  for (const kind of kinds) {
    const c = canon.get(kind)!,
      n = Math.max(...domains.filter(d => d.kind === kind).map(d => dropsAfter(weeks.at(-1)!, d.tpCost, FIVE_STARS_PER_RUN[d.kind])))
    drawn.set(
      kind,
      Array.from({ length: trials }, (_, t) => {
        const r = rng(streamSeed(kind, t))
        return Array.from({ length: n }, (_, i) => {
          const d = drawDomainDrop(r, c, `x${i}`)
          return { setIndex: d.setIndex, slot: d.slot, vec: statVec(parseRelic(ctx.source, d.relic as unknown as ScanRelic)) as Vec }
        })
      }),
    )
  }
  /** The drop `i` of trial `t` as a relic of domain `d` (for the finalist sims). */
  const relicOf = (d: Domain, t: number, i: number): ScanRelic => {
    const r = rng(streamSeed(d.kind, t))
    for (let j = 0; ; j++) {
      const x = drawDomainDrop(r, d, `fp:${d.id}:${t}:${j}`)
      if (j === i) return x.relic as unknown as ScanRelic
    }
  }
  log(`  drops drawn and valued in ${((performance.now() - tD) / 1000).toFixed(1)} s`)

  // ---- 4. the Monte Carlo: a calibration pass, probe sims, then the full pass with the calibrated wearers
  const hi = weeks.indexOf(horizon)
  interface Res {
    d: Domain
    cps: number[]
    totals: number[][]
    wearer: Array<{ gain: number; stats: number; bonus: number; configs: Map<string, number> }>
    byWeek: number[][]
    ends: Build[][]
  }
  const monteCarlo = (ofKind: (k: Domain['kind']) => Wearer[], n: number): Res[] =>
    domains.map(d => {
      const ws2 = ofKind(d.kind)
      const cps = weeks.map(w => dropsAfter(w, d.tpCost, FIVE_STARS_PER_RUN[d.kind]))
      const setIds = d.sets.map(s => s.id)
      const totals = weeks.map(() => [] as number[])
      const wearer = ws2.map(() => ({ gain: 0, stats: 0, bonus: 0, configs: new Map<string, number>() }))
      const ends: Build[][] = []
      const byWeek = weeks.map(() => ws2.map(() => 0)) // mean gain per checkpoint and wearer
      drawn
        .get(d.kind)!
        .slice(0, n)
        .forEach(drops => {
          const r = runTrial(ws2, drops, setIds, cps)
          r.forEach((c, i) => {
            totals[i].push(c.total)
            c.builds.forEach((b, w) => {
              byWeek[i][w] += b.gain / n
            })
          })
          const end = r[hi].builds
          ends.push(end)
          end.forEach((b, w) => {
            const x = wearer[w]
            x.gain += b.gain / n
            x.stats += b.stats / n
            x.bonus += b.bonus / n
            if (Object.keys(b.pick).length) {
              const cfg = Object.entries(b.pick)
                .map(([sl, p]) => `${sl}:${d.sets.find(s => s.id === p.set)?.name ?? p.set}`)
                .join(', ')
              x.configs.set(cfg, (x.configs.get(cfg) ?? 0) + 1)
            }
          })
        })
      return { d, cps, totals, wearer, byWeek, ends }
    })
  const scaled = (kind: Domain['kind']) => wearers.map((wr, w) => ({ ...wr, scale: factor?.[w][kind]?.f ?? 1 }))
  /** The end builds of trial `t` of domain `d` after `w` weeks (calibrated wearers), replayed for the finalist sims. */
  const replay = (d: Domain, t: number, w: number): Build[] =>
    runTrial(
      scaled(d.kind),
      drawn.get(d.kind)![t],
      d.sets.map(x => x.id),
      [dropsAfter(w, d.tpCost, FIVE_STARS_PER_RUN[d.kind])],
    )[0].builds
  /** Simulates end builds (each changed wearer alone on its node, every HP scale); sim gain in bars, noise rule two-sided. */
  type Refusal = 'order' | 'spd' | 'not valued' | 'error'
  interface SimJob {
    w: number
    pieces: Array<{ d: Domain; t: number; ref: number }>
  }
  const piecesOf = (d: Domain, t: number, b: Build) => Object.values(b.pick).map(p => ({ d, t, ref: p.ref }))
  // A set without a NouSR module cannot be simulated with 2+ pieces (the scenario is refused). The model prices such a set as no bonus,
  // so for the sim each farmed piece that would make a 2nd piece of one takes a distinct unmodelled set id (stats unchanged): the
  // same "no bonus" build, now runnable. Found from run 3's refused probes (2026-12-24).
  const modelled = new Set([...sets.relic, ...sets.planar].map(x => x.id))
  const unmodelledOf = (planar: boolean) => (planar ? planarSets : cavernSets).filter(x => !modelled.has(x.id))
  let renamed = 0
  const runnable = (w: number, rs: ScanRelic[]): ScanRelic[] => {
    const key = wearers[w].key
    const final = new Map<string, string>(SLOTS.map(sl => [sl, judge.relicOf(build[key][sl]).set_id]))
    for (const r of rs) final.set(r.slot, r.set_id)
    const count = (id: string) => [...final.values()].filter(x => x === id).length
    return rs.map(r => {
      if (modelled.has(r.set_id) || count(r.set_id) < 2) return r
      const planar = (PLANAR2 as readonly string[]).includes(r.slot)
      const free = unmodelledOf(planar).find(x => !final.has(x.id) && ![...final.values()].includes(x.id))
      if (!free) throw new Error(`no free unmodelled ${planar ? 'planar' : 'relic'} set id for ${name(key)}`)
      final.set(r.slot, free.id)
      renamed++
      return { ...r, set_id: free.id, name: free.name }
    })
  }
  const simBuilds = async (list: SimJob[]): Promise<Array<{ units: number; ok: boolean; why?: Refusal; detail?: string }>> => {
    const vals = list.length
      ? await eng.value(
          list.map(({ w, pieces }) => {
            const rs = runnable(
              w,
              pieces.map(p => relicOf(p.d, p.t, p.ref)),
            )
            return { relic: rs[0], also: rs.slice(1), placements: [{ m: wearers[w].mode, key: wearers[w].key }] }
          }),
        )
      : []
    return vals.map((v, n) => {
      const x = v.all[0],
        { mode, key } = wearers[list[n].w]
      if (x.infeasible || x.error || !Number.isFinite(x.units)) {
        const why: Refusal = x.infeasible?.includes('would not stay slower') ? 'order' : x.infeasible ? 'not valued' : 'error'
        return { units: 0, ok: false, why, detail: x.infeasible ?? x.error ?? 'no finite result' }
      }
      const { mean, se } = sampleStats(x.deltas)
      const lowers = x.spdLowering && !eng.allowSpd
      return {
        units: Math.abs(mean) > eng.noiseK * se ? eng.toUnits(modes[mode], key, mean) : 0,
        ok: !lowers,
        ...(lowers && {
          why: 'spd' as Refusal,
          detail: x.spd
            .filter(y => y.after < y.before - 1e-9)
            .map(y => `${name(y.key)} SPD ${y.before.toFixed(2)} -> ${y.after.toFixed(2)}`)
            .join(', '),
        }),
      }
    })
  }

  type Fac = {
    f: number
    n: number
    confirmed: number
    model: number
    sim: number
    blocked: number
    probes: Array<{ model: number; sim: number; round: number }>
  }
  let factor: Array<Record<string, Fac>> | undefined
  const tM = performance.now()
  const calTrials = Math.min(trials, num('calib-trials', 40))
  const cal = monteCarlo(() => wearers, calTrials)
  log(`  calibration pass (uncalibrated model, ${calTrials} trials): ${((performance.now() - tM) / 1000).toFixed(1)} s`)
  // Probes per wearer and kind: its end builds over every domain of the kind, at the median / 75th / 90th percentile / largest modelled gain.
  const probes: Array<{ w: number; kind: Domain['kind']; d: Domain; t: number; b: Build; round: number }> = []
  const pools = new Map<string, Array<{ d: Domain; t: number; b: Build }>>(),
    used = new Map<string, Set<number>>()
  wearers.forEach((_, w) =>
    kinds.forEach(kind => {
      const pool = cal.filter(r => r.d.kind === kind).flatMap(r => r.ends.map((e, t) => ({ d: r.d, t, b: e[w] })))
      const idx = probeIndexes(
        pool.map(x => x.b.gain),
        [0.5, 0.75, 0.9, 1],
      )
      pools.set(`${w}|${kind}`, pool)
      used.set(`${w}|${kind}`, new Set(idx))
      for (const i of idx) probes.push({ w, kind, ...pool[i], round: 1 })
    }),
  )
  const tP = performance.now(),
    sP = judge.pool.sims
  const pSim = await simBuilds(probes.map(p => ({ w: p.w, pieces: piecesOf(p.d, p.t, p.b) })))
  // Second round (calibrationFactor's minimum of 2 confirmed probes): a wearer and kind with exactly one confirmed probe gets up to
  // three more end builds, so one noise-rule false positive neither counts alone nor zeroes a real gain seen in one probe.
  const simOf = (w: number, kind: string) =>
    probes
      .map((p, n) => ({ p, s: pSim[n] }))
      .filter(x => x.p.w === w && x.p.kind === kind)
      .map(x => ({ sim: x.s.ok ? x.s.units : 0 }))
  const extra: typeof probes = []
  wearers.forEach((_, w) =>
    kinds.forEach(kind => {
      if (positives(simOf(w, kind)) !== 1) return
      const k = `${w}|${kind}`,
        pool = pools.get(k)!,
        seen = used.get(k)!
      for (const i of probeIndexes(
        pool.map(x => x.b.gain),
        EXTRA_PROBES,
      ))
        if (!seen.has(i)) {
          seen.add(i)
          extra.push({ w, kind, ...pool[i], round: 2 })
        }
    }),
  )
  if (extra.length) {
    pSim.push(...(await simBuilds(extra.map(p => ({ w: p.w, pieces: piecesOf(p.d, p.t, p.b) })))))
    probes.push(...extra)
  }
  log(
    `  calibration probes: ${probes.length} end builds (${extra.length} in a second round for wearers with one confirmed probe), ${judge.pool.sims - sP} sims in ${((performance.now() - tP) / 1000).toFixed(0)} s; ${renamed} farmed pieces of unmodelled sets given distinct unmodelled set ids (no bonus, as the model prices them)`,
  )
  const refusedProbes = pSim.map((x, n) => ({ x, p: probes[n] })).filter(y => !y.x.ok)
  const stopAfterProbes = flag('stop-after-probes')
  if (refusedProbes.length) {
    const by = new Map<string, number>()
    for (const y of refusedProbes) by.set(y.x.why!, (by.get(y.x.why!) ?? 0) + 1)
    log(`  refused probes: ${refusedProbes.length} of ${probes.length} (${[...by].map(([k, n]) => `${k} ${n}`).join(', ')})`)
    for (const y of refusedProbes.slice(0, stopAfterProbes ? 200 : 12))
      log(`    ${name(wearers[y.p.w].key)} ${nodeOf(wearers[y.p.w].mode, wearers[y.p.w].key)} ${y.p.kind}: ${y.x.why}: ${y.x.detail}`)
  }
  if (stopAfterProbes) {
    log('  --stop-after-probes: stopping here')
    await eng.close()
    return
  }
  factor = wearers.map(
    (_, w) =>
      Object.fromEntries(
        kinds.map(kind => {
          const xs = probes.map((p, n) => ({ p, s: pSim[n] })).filter(x => x.p.w === w && x.p.kind === kind)
          const ps = xs.map(x => ({ model: x.p.b.gain, sim: x.s.ok ? x.s.units : 0, round: x.p.round }))
          // blocked: probe builds the engine refused (SPD lowered, a turn order broken, an error): their sim counts 0.
          return [
            kind,
            {
              f: calibrationFactor(ps),
              n: ps.length,
              confirmed: positives(ps),
              model: ps.reduce((a, x) => a + x.model, 0),
              sim: ps.reduce((a, x) => a + x.sim, 0),
              blocked: xs.filter(x => !x.s.ok).length,
              probes: ps,
            },
          ]
        }),
      ) as Record<string, Fac>,
  )
  const fac = factor
  const tM2 = performance.now()
  const res = monteCarlo(scaled, trials)
  log(`  Monte Carlo (calibrated, ${trials} trials) in ${((performance.now() - tM2) / 1000).toFixed(1)} s`)
  const withSets = (d: Domain) => `${short(d)} (${d.sets.map(x => x.name).join(' / ')})`
  const resOf = new Map(res.map(r => [r.d.id, r]))
  const at = (id: string, w: number) => meanSe(resOf.get(id)!.totals[weeks.indexOf(w)])
  const rowsAt = (i: number): PlanRow[] =>
    res.map(r => ({ id: r.d.id, kind: r.d.kind, name: short(r.d), totals: r.totals[i], ...meanSe(r.totals[i]) }))
  const v = planVerdict(rowsAt(hi))
  const order = [...res].sort((a, b) => meanSe(b.totals[hi]).mean - meanSe(a.totals[hi]).mean)
  const cavIds = res.filter(r => r.d.kind === 'cavern').map(r => r.d.id),
    plaIds = res.filter(r => r.d.kind === 'planar').map(r => r.d.id)
  const splits: SplitRow[] =
    cavIds.length && plaIds.length
      ? splitPlans(cavIds, plaIds, weeks, horizon, at)
      : order.map(r => ({
          cavern: r.d.kind === 'cavern' ? r.d.id : '',
          cw: r.d.kind === 'cavern' ? horizon : 0,
          planar: r.d.kind === 'planar' ? r.d.id : '',
          pw: r.d.kind === 'planar' ? horizon : 0,
          ...at(r.d.id, horizon),
        }))
  // One row per plan as people read it: a single domain once (not once per partner of the other kind at 0 weeks).
  const planKey = (x: SplitRow) => `${x.cw ? `${x.cavern}:${x.cw}` : ''}|${x.pw ? `${x.planar}:${x.pw}` : ''}`
  const plans = splits.filter((x, i, a) => a.findIndex(y => planKey(y) === planKey(x)) === i)
  const planText = (x: SplitRow) =>
    [
      x.cw ? `${withSets(resOf.get(x.cavern)!.d)} for ${x.cw} weeks` : '',
      x.pw ? `${withSets(resOf.get(x.planar)!.d)} for ${x.pw} weeks` : '',
    ]
      .filter(Boolean)
      .join(', then ')
  /** Per trial total of a plan (the two streams are independent; trial t of each). */
  const planTotals = (x: SplitRow) =>
    Array.from(
      { length: trials },
      (_, t) =>
        (x.cw ? resOf.get(x.cavern)!.totals[weeks.indexOf(x.cw)][t] : 0) + (x.pw ? resOf.get(x.planar)!.totals[weeks.indexOf(x.pw)][t] : 0),
    )

  // ---- 5. finalists: the best plans' quantile trials, joined builds simulated
  const tF = performance.now(),
    sF = judge.pool.sims
  const finals = plans.slice(0, nFinal).map(x => ({ x, qs: quantileTrials(planTotals(x), [0.25, 0.5, 0.75]) }))
  const fList: Array<SimJob & { f: number; t: number; model: number }> = []
  finals.forEach(({ x, qs }, f) =>
    qs.forEach(t => {
      const cb = x.cw ? replay(resOf.get(x.cavern)!.d, t, x.cw) : undefined,
        pb = x.pw ? replay(resOf.get(x.planar)!.d, t, x.pw) : undefined
      wearers.forEach((_, w) => {
        const pieces = [
          ...(cb ? piecesOf(resOf.get(x.cavern)!.d, t, cb[w]) : []),
          ...(pb ? piecesOf(resOf.get(x.planar)!.d, t, pb[w]) : []),
        ]
        if (pieces.length) fList.push({ f, t, w, pieces, model: (cb?.[w].gain ?? 0) + (pb?.[w].gain ?? 0) })
      })
    }),
  )
  const fSim = await simBuilds(fList)
  log(`  finalists: ${fList.length} end builds, ${judge.pool.sims - sF} sims in ${((performance.now() - tF) / 1000).toFixed(0)} s`)
  const finalRows = finals.map(({ x, qs }, f) => ({
    plan: planText(x),
    trials: qs.map(t => {
      const parts = fList
        .map((y, n) => ({ y, s: fSim[n] }))
        .filter(z => z.y.f === f && z.y.t === t)
        .map(({ y, s }) => ({
          wearer: `${name(wearers[y.w].key)} ${nodeOf(wearers[y.w].mode, wearers[y.w].key)}`,
          model: y.model,
          sim: s.units,
          ok: s.ok,
          ...(s.why && { refused: s.why }),
        }))
      return { trial: t, model: planTotals(x)[t], sim: parts.reduce((a, p) => a + (p.ok ? Math.max(0, p.sim) : 0), 0), parts }
    }),
  }))

  // ---- 6. by attempts (user 2026-12-25, attempt-pricing-design-2026-12.md option (a)): the --attempt-top best plans' median trial, each
  // changed wearer's end build against the current build on seeded attempts (value.ts `attemptCompare`), one wearer at a time.
  const attemptTop = num('attempt-top', 5)
  const attJobs: Array<{ p: number; w: number; model: number }> = [],
    attItems: Parameters<typeof eng.attemptCompare>[0] = []
  const attPlans = plans.slice(0, attemptTop).map(x => ({ x, t: quantileTrials(planTotals(x), [0.5])[0] }))
  attPlans.forEach(({ x, t }, p) => {
    const cb = x.cw ? replay(resOf.get(x.cavern)!.d, t, x.cw) : undefined,
      pb = x.pw ? replay(resOf.get(x.planar)!.d, t, x.pw) : undefined
    wearers.forEach((wr, w) => {
      const pieces = [...(cb ? piecesOf(resOf.get(x.cavern)!.d, t, cb[w]) : []), ...(pb ? piecesOf(resOf.get(x.planar)!.d, t, pb[w]) : [])]
      if (!pieces.length) return
      const rs = runnable(
        w,
        pieces.map(pp => relicOf(pp.d, pp.t, pp.ref)),
      )
      attJobs.push({ p, w, model: (cb?.[w].gain ?? 0) + (pb?.[w].gain ?? 0) })
      attItems.push({ pl: { m: wr.mode, key: wr.key }, to: { relic: rs[0], also: rs.slice(1) } })
    })
  })
  const tA = performance.now()
  const attRes = attItems.length ? await eng.attemptCompare(attItems) : []
  const attRows = attPlans.map(({ x, t }, p) => {
    const parts = attJobs.map((j, n) => ({ j, r: attRes[n] })).filter(z => z.j.p === p)
    const ok = parts.filter(z => z.r.units !== undefined)
    return {
      plan: planText(x),
      trial: t,
      model: planTotals(x)[t],
      // Worn only where it clearly helps (a wearer whose end build is not clearly better keeps its pieces: 0).
      counted: ok.reduce((a, z) => a + (z.r.worth ? z.r.units! : 0), 0),
      raw: ok.reduce((a, z) => a + z.r.units!, 0),
      se: Math.sqrt(ok.reduce((a, z) => a + z.r.seUnits! ** 2, 0)),
      parts: parts.map(({ j, r }) => ({
        wearer: `${name(wearers[j.w].key)} ${nodeOf(wearers[j.w].mode, wearers[j.w].key)}`,
        model: j.model,
        text: eng.attemptText(r),
        ...r,
      })),
    }
  })
  if (attRows.length) {
    log(
      `  by attempts: ${attItems.length} end builds of the top ${attRows.length} plans' median trials, ${((performance.now() - tA) / 1000).toFixed(0)} s`,
    )
    for (const r of attRows)
      log(`    ${r.plan}: model ${f2(r.model)}, by attempts ${f2(r.counted)} counted (all wearers ${f2(r.raw)} +- ${r.se.toFixed(2)})`)
  }

  // ---- report
  const wall = (performance.now() - t0) / 1000
  const prov = runProvenance(
    ctx.exportPath,
    modes.map(m => m.prefix),
    {
      pfScore: arg('pf-score') ?? 'uncapped',
      mocScore: eng.mocScore,
      inputs: files.join(','),
      weeks: weeks.join(','),
      horizon,
      trials,
      calibTrials: calTrials,
      finalists: nFinal,
      seedSalt: salt,
      tables: tablesFrom || null,
    },
  )
  const showWeeks = weeks.filter(w => [1, 2, 4, 8, 12].includes(w) || w === horizon)
  const md: string[] = [
    `# Farm plans ${date}`,
    '',
    `Made by \`node dist/optimize.js ${prov.args.join(' ')}\` (framework/optimizer/farmplans.ts; method in its header and farmplans-model.ts). Export: \`${prov.export}\`. ${trials} trials per plan; ${dropsAfter(1, 40, FIVE_STARS_PER_RUN.cavern)} five-star drops a week at 240 TP a day. Values are bars (error-bar units) summed over the modes, after calibration against the sim.`,
    '',
  ]
  const best = plans[0]
  if (best) {
    const runner = plans[1]
    const contrib = wearers.map(
      (_, w) =>
        (best.cw ? resOf.get(best.cavern)!.byWeek[weeks.indexOf(best.cw)][w] : 0) +
        (best.pw ? resOf.get(best.planar)!.byWeek[weeks.indexOf(best.pw)][w] : 0),
    )
    const topW = contrib
      .map((g, w) => ({ g, w }))
      .filter(y => y.g > 0.005)
      .sort((a, b) => b.g - a.g)
      .slice(0, 3)
    const d = runner ? best.mean - runner.mean : 0,
      se = runner ? Math.hypot(best.se, runner.se) : 0
    md.push(
      `**Best plan over ${horizon} weeks: farm ${planText(best)}: ${f2(best.mean)} +- ${best.se.toFixed(2)} bars.** ` +
        (runner
          ? `Next: ${planText(runner)} ${f2(runner.mean)} (${d > 2 * se ? 'clearly behind' : 'too close to call'}: difference ${f2(d)} +- ${se.toFixed(2)}). `
          : '') +
        (topW.length
          ? `Mostly from ${topW.map(y => `${name(wearers[y.w].key)} ${nodeOf(wearers[y.w].mode, wearers[y.w].key)} ${f2(y.g)}`).join('; ')}.`
          : 'No wearer gains more than 0.005 bars.'),
      '',
    )
    // What makes a farmed piece better, per wearer who gains in this plan and per part (cavern / planar): the lines it values.
    const parts = (
      [
        ['cavern', best.cavern, best.cw],
        ['planar', best.planar, best.pw],
      ] as const
    ).filter(x => x[2] > 0)
    const why = parts.flatMap(([kind, id, wk]) =>
      wearers.map((wr, w) => ({ wr, w, kind, g: resOf.get(id)!.byWeek[weeks.indexOf(wk)][w] })).filter(y => y.g > 0.005),
    )
    if (why.length) {
      md.push(
        '### What counts as a better piece',
        '',
        'Calibrated bars per middle substat roll (farmplans-model.ts `MID_ROLL`, `rollValues`): the lines that make a farmed piece better for each wearer who gains in the best plan. A farmed piece must also carry at least the flat SPD of the piece it replaces, and keep the wearer in a set whose bonus is worth as much.',
        '',
        '| Wearer | Part | Gain | Lines it values (bars per roll) |',
        '|---|---|---:|---|',
      )
      const checks: Array<SweepItem & { model: number; who: string }> = []
      for (const y of why.sort((a, b) => b.g - a.g)) {
        const rv = rollValues(y.wr.w, y.wr.unit, factor![y.w][y.kind].f).filter(x => x[1] >= 0.001)
        md.push(
          `| ${name(y.wr.key)} ${nodeOf(y.wr.mode, y.wr.key)} | ${y.kind} | ${f2(y.g)} | ${rv.length ? rv.map(([k, v]) => `${k} ${v.toFixed(3)}`).join(', ') : 'none above 0.001 (the gain is from main stats)'} |`,
        )
        // The sim check: the slot this wearer most often changes, its top 3 lines at +1 / +2 / +3 middle rolls on the worn piece.
        const id = y.kind === 'cavern' ? best.cavern : best.planar
        const cfg = [...resOf.get(id)!.wearer[y.w].configs].sort((a, b) => b[1] - a[1])[0]
        const slot = cfg?.[0].split(', ')[0].split(':')[0]
        if (!slot) continue
        for (const [stat, v] of rv.slice(0, 3))
          for (const n of [1, 2, 3]) {
            if (STAT_TO_SUB[stat])
              checks.push({
                mi: y.wr.mode,
                key: y.wr.key,
                slot,
                line: STAT_TO_SUB[stat],
                add: n * MID_ROLL[stat],
                model: n * v,
                who: `${name(y.wr.key)} ${nodeOf(y.wr.mode, y.wr.key)}`,
              })
          }
      }
      md.push('')
      const tS = performance.now(),
        sS = judge.pool.sims
      const rows = await sweep(eng, checks)
      log(
        `  better-piece sim check: ${checks.length} variants, ${judge.pool.sims - sS} sims in ${((performance.now() - tS) / 1000).toFixed(0)} s`,
      )
      if (rows.length) {
        md.push(
          '**Sim check of those lines** (statsweep.ts `sweep`): the worn piece in the slot the wearer most often changes, with 1 / 2 / 3 middle rolls added to each line, simulated on the node at every HP scale (bars, mean +- SE; * = beyond 2 SE). The model column is the calibrated straight line. A row that jumps at one roll and then stays flat is a breakpoint step: what counts is crossing it, not more of the stat.',
          '',
          '| Wearer | Slot | Line | +1 roll | +2 rolls | +3 rolls | Model (1 / 2 / 3) |',
          '|---|---|---|---:|---:|---:|---:|',
        )
        const cell = (r: SweepRow) =>
          r.problem
            ? 'refused'
            : `${f2(r.bars)} +- ${Math.abs(eng.toUnits(modes[r.mi], r.key, r.se)).toFixed(2)}${Math.abs(r.mean) > 2 * r.se ? '*' : ''}`
        for (let i = 0; i < rows.length; i += 3) {
          const g = rows.slice(i, i + 3),
            c = checks.slice(i, i + 3)
          md.push(
            `| ${c[0].who} | ${g[0].slot} | ${SUB_TO_STAT[g[0].line] ?? g[0].line} | ${g.map(cell).join(' | ')} | ${c.map(x => x.model.toFixed(2)).join(' / ')} |`,
          )
        }
        md.push('')
      }
    }
  }
  md.push(
    `## Best plans over ${horizon} weeks (one domain, or a cavern then a planar domain)`,
    '',
    '| Plan | Value | +- |',
    '|---|---:|---:|',
  )
  for (const x of plans.slice(0, 12)) md.push(`| ${planText(x)} | ${f2(x.mean)} | ${x.se.toFixed(2)} |`)
  const partly = order.filter(r => r.d.sets.some(x => !modelled.has(x.id)))
  if (partly.length)
    md.push(
      '',
      `Domains with a set the sim has no module for (its bonus is priced as nothing, so these are undervalued if that set's bonus would help): ${partly
        .map(
          r =>
            `${short(r.d)} (${r.d.sets
              .filter(x => !modelled.has(x.id))
              .map(x => x.name)
              .join(', ')})`,
        )
        .join('; ')}.`,
    )
  md.push(
    '',
    '## Each domain on its own, by week (bars; mean +- standard error)',
    '',
    `| Domain (sets) | Kind | ${showWeeks.map(w => `${w} wk`).join(' | ')} |`,
    `|---|---|${showWeeks.map(() => '---:').join('|')}|`,
  )
  for (const r of order)
    md.push(
      `| ${withSets(r.d)} | ${r.d.kind} | ${showWeeks
        .map(w => {
          const m = at(r.d.id, w)
          return `${f2(m.mean)} +- ${m.se.toFixed(2)}`
        })
        .join(' | ')} |`,
    )
  md.push('', `## Where the value comes from (each domain alone, ${horizon} weeks; top ${Math.max(nFinal, 5)})`, '')
  for (const r of order.slice(0, Math.max(nFinal, 5))) {
    md.push(`### ${withSets(r.d)}`, '')
    const top = r.wearer
      .map((x, w) => ({ x, w }))
      .filter(y => y.x.gain > 0.005)
      .sort((a, b) => b.x.gain - a.x.gain)
      .slice(0, 6)
    if (!top.length) {
      md.push('Nothing above 0.005 bars.', '')
      continue
    }
    md.push('| Wearer | Gain | Stats | Set | Most common change |', '|---|---:|---:|---:|---|')
    for (const { x, w } of top) {
      const cfg = [...x.configs].sort((a, b) => b[1] - a[1])[0]
      md.push(
        `| ${name(wearers[w].key)} ${nodeOf(wearers[w].mode, wearers[w].key)} | ${f2(x.gain)} | ${f2(x.stats)} | ${f2(x.bonus)} | ${cfg ? `${cfg[0]} (${Math.round((100 * cfg[1]) / trials)}%)` : ''} |`,
      )
    }
    md.push('')
  }
  md.push(
    '## Calibration (sim / model per wearer and kind)',
    '',
    `The uncalibrated model was run with ${calTrials} trials per plan; per wearer and kind, its ${horizon}-week end builds at the median, 75th and 90th percentile and largest modelled gain were simulated. Factor = sim / model over those builds, clipped to [0, 1] (farmplans-model.ts \`calibrationFactor\`); a gain the sim confirms (sim > 0) in fewer than 2 probes gives 0, and a wearer with exactly one confirmed probe gets up to 3 more at the 60th / 80th / 95th percentile first; a sim of 0 is a gain within the noise unless the build was refused (counted 0, shown as "refused"). Only wearers whose builds changed are listed.`,
    '',
    `| Wearer | ${kinds.map(k => `${k}: model / sim / confirmed / factor`).join(' | ')} |`,
    `|---|${kinds.map(() => '---').join('|')}|`,
  )
  wearers.forEach((wr, w) => {
    if (!kinds.some(k => fac[w][k].n)) return
    md.push(
      `| ${name(wr.key)} ${nodeOf(wr.mode, wr.key)} | ${kinds
        .map(k => {
          const c = fac[w][k]
          return c.n
            ? `${c.model.toFixed(2)} / ${c.sim.toFixed(2)} / ${c.confirmed} of ${c.n} / **${c.f.toFixed(2)}**${c.blocked ? ` (${c.blocked} of ${c.n} refused)` : ''}`
            : '-'
        })
        .join(' | ')} |`,
    )
  })
  md.push(
    '',
    `Set tables: ${tablesFrom ? `read from \`${tablesFrom.split(/[\\/]/).at(-1)}\`` : 'simulated in this run'}. Relabels not allowed: ${entries.filter(x => x === -Infinity).length} (${why()}; a relabel that leaves a set whose bonus gives SPD, or makes Poet of Mourning Collapse's 4-piece, lowers SPD: the SPD-lowering rule, decisions.md 2026-12-06).`,
    '',
  )
  md.push(
    '## Finalist check: calibrated model vs simulation',
    '',
    "The trials at the 25th / 50th / 75th percentile of each finalist plan; each changed wearer's joined end build simulated on its node at every HP scale (noise rule two-sided; refused builds count 0; a mode's wearers simulated one at a time and summed).",
    '',
    '| Plan | Trial | Model | Sim | Wearers (model / sim) |',
    '|---|---:|---:|---:|---|',
  )
  for (const f of finalRows)
    for (const t of f.trials) {
      md.push(
        `| ${f.plan} | ${t.trial} | ${f2(t.model)} | ${f2(t.sim)} | ${[...t.parts]
          .sort((a, b) => b.model - a.model)
          .slice(0, 5)
          .map(p => `${p.wearer} ${p.model.toFixed(2)} / ${p.ok ? p.sim.toFixed(2) : `refused (${p.refused})`}`)
          .join('; ')} |`,
      )
    }
  if (attRows.length) {
    md.push(
      '',
      `## Top ${attRows.length} plans by attempts (user 2026-12-25)`,
      '',
      `Each plan's median trial (by the model's total); each changed wearer's end build against the current build on ${eng.attemptTask.seeds} seeded attempts (crits, enemy targets, allies' targets and Imprisonment drawn), the expected best of ${eng.attempts} attempts (MoC AV to clear, a failed attempt counting the window, PF / AS uncapped points), one wearer at a time. "Counted" sums the wearers whose end build is clearly better (gain > ${eng.noiseK} x SE and >= ${(100 * eng.minRel).toFixed(0)}% of the roster); the others keep their pieces.`,
      '',
      '| Plan | Median trial: model | By attempts: counted | All wearers +- SE | Wearers (model; by attempts) |',
      '|---|---:|---:|---:|---|',
    )
    for (const r of attRows)
      md.push(
        `| ${r.plan} | ${f2(r.model)} | ${f2(r.counted)} | ${f2(r.raw)} +- ${r.se.toFixed(2)} | ${[...r.parts]
          .sort((a, b) => b.model - a.model)
          .slice(0, 5)
          .map(z => `${z.wearer} ${z.model.toFixed(2)}; ${z.text}`)
          .join(' / ')} |`,
      )
  }
  md.push('', `Compute: ${judge.pool.sims} sims, ${(wall / 60).toFixed(1)} min on ${judge.pool.size} workers.`)
  writeFileSync(`${out}.md`, md.join('\n') + '\n')
  writeFileSync(
    `${out}.json`,
    JSON.stringify(
      {
        provenance: prov,
        date,
        files,
        export: ctx.exportPath.split(/[\\/]/).at(-1),
        weeks,
        horizon,
        trials,
        salt,
        wearers: wearers.map((w, i) => ({
          key: w.key,
          mode: modes[w.mode].mode,
          name: name(w.key),
          node: nodeOf(w.mode, w.key),
          unit: w.unit,
          barsPerPoint: Object.fromEntries(Object.entries(w.w).map(([k, v]) => [k, v * w.unit])),
          ...(w.spdRoom !== undefined && { spdRoom: w.spdRoom }),
          ...(w.sustain && { sustain: w.sustain }),
          relic: tables[i].relic,
          planar: tables[i].planar,
          ...(reasonsKnown && { refused: refused[i] }),
          calibration: fac[i],
        })),
        tablesFrom: tablesFrom || null,
        calibTrials: calTrials,
        domains: order.map(r => ({
          domain: r.d.id,
          name: short(r.d),
          sets: r.d.sets.map(x => x.name),
          kind: r.d.kind,
          byWeek: weeks.map((w, i) => ({ weeks: w, drops: r.cps[i], ...meanSe(r.totals[i]) })),
        })),
        plans: plans.slice(0, 50).map(x => ({ ...x, text: planText(x) })),
        verdict: v.best
          ? {
              bestSingle: v.best.id,
              sameKind: v.sameKind && { id: v.sameKind.row.id, d: v.sameKind.d, se: v.sameKind.se, clear: v.sameKind.clear },
              otherKind: v.otherKind && { id: v.otherKind.row.id, d: v.otherKind.d, se: v.otherKind.se, clear: v.otherKind.clear },
            }
          : undefined,
        finalists: finalRows,
        byAttempts: attRows,
        sims: judge.pool.sims,
        wallSeconds: wall,
      },
      (_, x) => (x === -Infinity ? '-Infinity' : x),
      1,
    ) + '\n',
  )
  log(`\n${md.slice(0, 6).join('\n')}\nWrote ${out}.md, ${out}.json, ${out}.log (${(wall / 60).toFixed(1)} min)`)
  await eng.close()
}
