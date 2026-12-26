/**
 * Set ceiling: is a character's best relic / planar set one the account never farmed? The optimizer and the old one-drop farm check
 * rearranged or added single owned pieces, so a set bonus that needs several new drops (a new 4-piece, a planar pair) was invisible
 * to them (the farm-plan check, farmplans.ts, now prices sets too). This mode shows it, per character x mode node where the Starward runs field the character.
 *
 *   node dist/optimize.js --set-ceiling <character|all> [--starward-runs basket|current|<run files>]   (default basket: basket.json)
 *        [--pairs 3] [--top 3] [--draws 2000] [--max-tp 87600] [--no-2p2] [--plan-only] [--workers N] [--scales ...] [--pf-score uncapped]
 *        [--out runs/set-ceiling-<date>]   (writes <out>.md, <out>.json and <out>.log)
 *
 * Method (pure parts in setceiling-plan.ts; every value is a sim on the shared relic-value engine, value.ts):
 * 1. Relabel (the set ceiling): the character keeps its exact pieces and stats; only the set ids change (value-rules.ts
 *    `relabelSet`). Options: every relic set the sim can run as a 4-piece (Head / Hands / Body / Feet), every planar set as a
 *    2-piece (Planar Sphere + Link Rope), every relic set as a 2-piece probe (Head + Hands, one filler set each on Body / Feet), and
 *    2+2 pairs of the `--pairs` best probes. "Can run" = NouSR's equipment registry has a module (a set without one stops a
 *    scenario); the domains' other sets are listed as unmodelled. Each option is simulated on the character's node of every mode
 *    (its team, stage, node settings: the engine picks each build's best setting, ledger 66) at every enemy-HP scale (value.ts:
 *    0.96-1.04 paired, 9 scales on noisy nodes), gain = objective change vs the current build, in error-bar units (bars).
 *    The noise rule (value-rules.ts): a gain counts when mean > 2 x SE over the paired scales; it "passes" when also >= 1% of the
 *    mode's roster. Account value of an option = the sum over modes of its counted gain floored at 0 (loadouts: a mode where it does
 *    not help keeps its old pieces). SPD-lowering builds and turn-order breaks (Archer slower than Sparkle) do not count (the SPD-lowering rule, decisions.md 2026-12-06).
 *    Self-test: the current sets relabelled to themselves (per build: a character may wear other sets in another mode) must change
 *    nothing (the run is INVALID otherwise). Reference: "no bonus" of each kind (every piece a different filler set).
 * 2. Owned lens: for the `--top` options per kind (by account value), the account's own pieces of the target set (any main stat),
 *    the best by the sim-derived proxy (core.ts `memberWeights`, averaged over the HP scales), not worn by another member of that
 *    mode's roster; when every slot has one, that real build is simulated too (so the sim, not the proxy, judges it).
 * 3. Cost to acquire (the same `--top` options): the reference build = the mode where the option counts most. A slot needs farming
 *    unless the worn piece already is the target set or an owned piece of it is AT LEAST AS GOOD: proxy value >= the worn piece's
 *    (the engine's sim-measured stat weights of that member on that node: a linear proxy calibrated by finite differences of the
 *    sim; it weighs main stats too, so any main stat may qualify) AND carries no less flat SPD (the SPD floor, the SPD-lowering rule, decisions.md 2026-12-06: the
 *    engine does not count SPD-lowering builds, and the proxy alone reads a node where stats barely matter, e.g. MoC n3 for the
 *    Elation team, as "any piece will do"). A drop of the target set in that slot is at least as good with
 *    probability q = sum over main stats of MAIN_ODDS x q(main), each q(main) from `--draws` random +15 drops (drops.ts
 *    `drawStratumDrop`: 4 lines with 20%, line weights and roll tiers from Fribbels' kernel); a slot with no qualifying drop uses
 *    the rule-of-three bound 3/draws (flagged ">="). Per drop p = 1/2 (set) x 1/slots x q; expected drops until every needed slot
 *    of a domain is hit = exact inclusion-exclusion; TP = drops x TP cost / five-stars per run (drops.ts FIVE_STARS_PER_RUN,
 *    assumption FD1), domains added. Levelling materials are not counted. The looser proxy-only TP (no SPD floor) is reported
 *    beside it. The owned lens also takes only owned pieces with no less flat SPD than the worn ones.
 * 4. Verdict per character and kind (setceiling-plan.ts `setVerdict`): farm Y when Y's ceiling passes (paired) against the current
 *    build, against "no bonus" (else the gain comes from dropping the current set: step noise, named but not counted) and against
 *    the best owned alternative, and its expected TP is within `--max-tp` (default a year of regenerated TP, 240 x 365 = 87,600; a
 *    farther one is named "out of reach"); re-equip owned X when its real build passes; else keep. The best combined pair (best
 *    relic ceiling + best planar ceiling, each only if it passes) is simulated together and costed (TP added).
 * 5. By attempts (user 2026-12-25, attempt-pricing-design-2026-12.md option (a)): the run's `--attempt-top` (5) options by account value,
 *    each on the mode where it counts most, relabelled pieces against the current build on seeded attempts (value.ts `attemptCompare`).
 * 6. The verdicts by attempts (maintenance plan 2.1, user 2026-12-26: one rule; step 4 only screens): each farm verdict's ceiling and each
 *    re-equip option (the owned pieces) is checked the same way; a verdict the attempts do not confirm falls back (farm -> re-equip when
 *    that passes, else keep; re-equip -> keep). A check that cannot run (a turn-order rule, a failed run) leaves the EV verdict, marked.
 * Limits: a relabel keeps the worn stats, so the ceiling of a set is "these stats with that bonus" (a set whose bonus wants other
 * stats, e.g. a Break Effect set on a CRIT build, is undervalued until the optimizer rebuilds around it); the best of ~70 options
 * is biased up (winner's curse; ~5% of no-effect options pass the noise rule by chance); the proxy only judges "at least as good"
 * (the gain itself is always a sim); other members' pieces are not rearranged.
 */
import { appendFileSync, writeFileSync } from 'node:fs'
import { arg, flag, num } from './cli'
import { mocScoreOf, pfScoreOf } from './objective'
import { dot, parseRelic, statVec, sustainFor } from './proxy'
import { lowersSustain, sustainOf, type Sustain } from './sustain'
import { SLOTS } from './search'
import { runProvenance, setMocScore, setPfScore, splitKey } from './sim'
import { loadEngine, type PlacementValue } from './value'
import { sampleStats } from './value-rules'
import {
  assignments22,
  beats,
  countedIn,
  currentOption,
  expectedTp,
  fillersFor,
  fourPiece,
  modelledSets,
  noBonus,
  ownedChoice,
  perKiloTp,
  planarPair,
  qOf,
  relabelPieces,
  PLANAR2,
  RELIC4,
  setVerdict,
  topPairs,
  totalUnits,
  twoPiece,
  worthAny,
  type Candidate,
  type ModeScore,
  type Need,
  type OptionKind,
  type OwnedPiece,
  type SetOption,
  type SetRef,
  type Verdict,
} from './setceiling-plan'
import { domainOfSet, drawStratumDrop, FIVE_STARS_PER_RUN, loadDomains, MAIN_ODDS, rng, seedOf, type Domain } from '../relics/drops'
import { relicLine, type DisplayRelic } from '../relics/display'
import { EQUIPMENT } from '../../tools/nousr/src/equipment'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

/** One option of one character: per mode its result (undefined = not fielded there). */
interface Row {
  option: SetOption
  ceiling: Array<ModeScore | undefined>
  raw: Array<PlacementValue | undefined>
  owned?: OwnedRow
  cost?: CostRow
}
interface OwnedRow {
  complete: boolean
  missing: string[]
  perMode?: Array<ModeScore | undefined>
  pieces: Array<Record<string, string> | undefined>
  option?: SetOption
}
interface CostRow {
  tp: number
  tpLoose: number
  bound: boolean
  domains: string[]
  refMode: number
  farm: Array<{
    slot: string
    set: string
    main: string
    q: number
    qSpd: number
    domain: string
    byMain: Array<{ main: string; p: number; q: number; qSpd: number }>
    ownedCovers: boolean
  }>
  unfarmable?: string
  option: SetOption
}

export async function setCeiling(entryUrl: URL, who: string, files: string[]): Promise<void> {
  const t0 = performance.now()
  const date = new Date().toLocaleDateString('sv-SE')
  const out = arg('out') ?? `runs/set-ceiling-${date}`
  writeFileSync(`${out}.log`, '')
  const log = (s: string) => {
    console.log(s)
    appendFileSync(`${out}.log`, `${s}\n`)
  }
  setPfScore(pfScoreOf(arg('pf-score'), 'uncapped'))
  setMocScore(mocScoreOf(arg('moc-score'), 'av'))
  const nPairs = num('pairs', 3),
    topN = num('top', 3),
    draws = num('draws', 2000),
    do22 = !flag('no-2p2')
  // Out of reach: more TP than a year of regeneration (1 TP per 6 minutes = 240 a day, x 365), the default `--max-tp`.
  const maxTp = num('max-tp', 240 * 365)
  log(
    `Set ceiling on the value engine — PF points ${arg('pf-score') ?? 'uncapped'}; MoC counted ${arg('moc-score') ?? 'av'}; inputs ${files.join(', ')}; characters: ${who}`,
  )
  const eng = await loadEngine(entryUrl, files, { log })
  const { ctx, modes, judge, build } = eng
  const allowSpd = eng.allowSpd
  log(`  export: ${ctx.exportPath.split(/[\\/]/).at(-1)}`)

  // ---- characters and their nodes
  const keysOf = new Map<string, Array<{ mi: number; key: string; node: number }>>()
  modes.forEach((m, mi) =>
    m.keys.forEach(k => {
      const c = ctx.memberOf.get(k)!.m.character
      keysOf.set(c, [...(keysOf.get(c) ?? []), { mi, key: k, node: m.entries.indexOf(splitKey(k)[0]) + 1 }])
    }),
  )
  const wanted =
    who.toLowerCase() === 'all'
      ? [...keysOf.keys()]
      : who
          .split(',')
          .map(s => s.trim())
          .map(s => {
            const id = [...keysOf.keys()].find(c => c === s || ctx.charName(c).toLowerCase() === s.toLowerCase())
            if (!id)
              throw new Error(`--set-ceiling ${s}: not fielded in these runs (fielded: ${[...keysOf.keys()].map(ctx.charName).join(', ')})`)
            return id
          })
  // A character with an empty slot (e.g. no Planar Sphere) has nothing to relabel there: skipped, and said so.
  const emptySlot = (c: string) => keysOf.get(c)!.some(x => SLOTS.some(sl => !build[x.key][sl]))
  const want = wanted.filter(c => !emptySlot(c))
  for (const c of wanted.filter(emptySlot))
    log(
      `  skipped ${ctx.charName(c)}: an empty relic slot (${SLOTS.filter(sl => keysOf.get(c)!.some(x => !build[x.key][sl])).join(', ')}): equip a piece there first`,
    )
  const nodeName = (mi: number, node: number) => `${modes[mi].name} n${node}`

  // ---- sets the sim can run
  const domains = loadDomains()
  const mods = [...EQUIPMENT.setsByName.values()].map(m => ({
    type: m.type,
    ...(m.setId !== undefined && { setId: m.setId }),
    name: m.name,
  }))
  const sets = modelledSets(mods, domains)
  log(
    `  sets the sim can run: ${sets.relic.length} relic, ${sets.planar.length} planar; not modelled (cannot be simulated): ${sets.unmodelled.map(s => s.name).join(', ') || '(none)'}`,
  )

  const worn = (k: string): Record<string, ScanRelic> => Object.fromEntries(SLOTS.map(s => [s, judge.relicOf(build[k][s])]))
  const toScore = (mi: number, k: string, v: PlacementValue): ModeScore => ({
    deltas: v.deltas,
    base: modes[mi].rosterBase,
    units: v.units,
    se: eng.toUnits(modes[mi], k, sampleStats(v.deltas).se),
    worth: v.worth,
    significant: !!v.significant,
    spdLowering: v.spdLowering,
    ...(v.infeasible && { infeasible: v.infeasible }),
    ...(v.error && { error: v.error }),
  })
  /** Simulates options (per character, on each of its nodes) as relabels of the worn pieces, or as given real pieces. */
  const simulate = async (
    jobs: Array<{ c: string; option: SetOption; pieces?: Array<Record<string, string> | undefined> }>,
  ): Promise<Array<{ perMode: Array<ModeScore | undefined>; raw: Array<PlacementValue | undefined> }>> => {
    const items: Array<{ relic: ScanRelic; also: ScanRelic[]; placements: Array<{ m: number; key: string }> }> = []
    const where: Array<Array<{ mi: number; item: number } | undefined>> = []
    for (const j of jobs) {
      const w: Array<{ mi: number; item: number } | undefined> = modes.map(() => undefined)
      for (const { mi, key } of keysOf.get(j.c)!) {
        let rs: ScanRelic[]
        if (j.pieces) {
          const p = j.pieces[mi]
          if (!p) continue
          rs = Object.entries(p)
            .filter(([slot, uid]) => build[key][slot] !== uid)
            .map(([, uid]) => ctx.relicOf(uid))
        } else {
          // The current option is each build's own sets (a character may wear other sets on another mode's build).
          const o = j.option.current ? currentOption(j.option.kind, worn(key)) : j.option
          rs = relabelPieces(worn(key), o, (slot, s) => `ceil:${mi}:${key}:${slot}:${s.id}`)
        }
        if (!rs.length) continue
        w[mi] = { mi, item: items.length }
        items.push({ relic: rs[0], also: rs.slice(1), placements: [{ m: mi, key }] })
      }
      where.push(w)
    }
    const vals = await eng.value(items)
    return jobs.map((j, n) => {
      const raw = where[n].map(x => (x ? vals[x.item].all[0] : undefined))
      return { raw, perMode: raw.map((v, mi) => (v ? toScore(mi, keysOf.get(j.c)!.find(x => x.mi === mi)!.key, v) : undefined)) }
    })
  }

  // ---- (1) relabels
  const rows = new Map<string, Row[]>() // character -> options
  const currents = new Map<string, { relic: Row; planar: Row }>()
  const fillerPool = sets.relic.length >= 3 ? sets.relic : domains.filter(d => d.kind === 'cavern').flatMap(d => d.sets)
  const cavernSets = domains.filter(d => d.kind === 'cavern').flatMap(d => d.sets),
    planarSets = domains.filter(d => d.kind === 'planar').flatMap(d => d.sets)
  const nones = new Map<string, { relic: Row; planar: Row }>()
  const jobs: Array<{ c: string; option: SetOption }> = []
  for (const c of want) {
    const k0 = keysOf.get(c)![0].key
    const w0 = worn(k0)
    jobs.push({ c, option: currentOption('relic', w0) }, { c, option: currentOption('planar', w0) })
    jobs.push({ c, option: noBonus('relic', cavernSets) }, { c, option: noBonus('planar', planarSets) })
    // A set the character already wears in every slot of the kind on every node is its current option (simulated once, above).
    const wearsAll = (s: SetRef, slots: readonly string[]) =>
      keysOf.get(c)!.every(x => slots.every(sl => judge.relicOf(build[x.key][sl]).set_id === s.id))
    for (const s of sets.relic) if (!wearsAll(s, RELIC4)) jobs.push({ c, option: fourPiece(s) })
    if (do22) for (const s of sets.relic) jobs.push({ c, option: twoPiece(s, fillersFor(s, fillerPool, [])) })
    for (const s of sets.planar) if (!wearsAll(s, PLANAR2)) jobs.push({ c, option: planarPair(s) })
  }
  const perDrop =
    modes.reduce(
      (t, m) =>
        t +
        m.entries.reduce((a, i) => a + (1 + (eng.alts.get(i)?.length ?? 0)) * (eng.scaleIdxOf.get(i)?.length ?? eng.std.length), 0) /
          m.entries.length,
      0,
    ) / modes.length
  const nodeCount = want.reduce((t, c) => t + keysOf.get(c)!.length, 0)
  const nBuilds = jobs.reduce((t, j) => t + keysOf.get(j.c)!.length, 0)
  log(
    `\nRelabels: ${want.length} characters on ${nodeCount} nodes, ${jobs.length} options (~${(jobs.length / want.length).toFixed(0)} per character) = ${nBuilds} builds x ~${perDrop.toFixed(0)} sims (node settings x HP scales) = ~${Math.round(nBuilds * perDrop)} sims (cached ones are not repeated)${do22 ? `; then 2+2 pairs of the ${nPairs} best 2-piece probes` : ''}`,
  )
  if (flag('plan-only')) {
    await eng.close()
    return
  }
  const tR = performance.now(),
    s0 = judge.pool.sims
  const res = await simulate(jobs)
  jobs.forEach((j, n) => {
    const row: Row = { option: j.option, ceiling: res[n].perMode, raw: res[n].raw }
    if (j.option.current || j.option.none) {
      const into = j.option.current ? currents : nones
      const cur = into.get(j.c) ?? ({} as { relic: Row; planar: Row })
      cur[j.option.kind] = row
      into.set(j.c, cur)
    } else rows.set(j.c, [...(rows.get(j.c) ?? []), row])
  })
  log(`  ${judge.pool.sims - s0} sims in ${((performance.now() - tR) / 1000).toFixed(0)} s`)
  // Self-test: the current sets relabelled to themselves (stats and bonus unchanged) must change nothing at any scale.
  const selfDev = Math.max(
    0,
    ...[...currents.values()]
      .flatMap(c => [c.relic, c.planar])
      .flatMap(r => r.ceiling.flatMap(x => (x ? x.deltas.filter(d => !Number.isNaN(d)).map(Math.abs) : []))),
  )
  const invalid = selfDev > 1e-9
  for (const [c, cur] of currents)
    for (const r of [cur.relic, cur.planar])
      r.ceiling.forEach((x, mi) => {
        const d = Math.max(0, ...(x?.deltas.filter(v => !Number.isNaN(v)).map(Math.abs) ?? []))
        if (d > 1e-9) log(`  SELF-TEST FAILED: ${ctx.charName(c)} ${modes[mi].name} ${r.option.kind}: largest change ${d}`)
      })
  log(
    `  self-test (current sets relabelled to themselves): largest change ${selfDev}${invalid ? ' -> INVALID: a relabel that changes nothing moved the result' : ' (0 expected)'}`,
  )

  // ---- 2+2 pairs of the best 2-piece probes (by account value)
  if (do22) {
    const pj: Array<{ c: string; option: SetOption }> = []
    for (const c of want) {
      const probes = rows
        .get(c)!
        .filter(r => r.option.probe)
        .map(r => ({ set: r.option.bonus[0], units: totalUnits(r.ceiling, allowSpd) }))
      for (const [a, b] of topPairs(probes, nPairs)) pj.push({ c, option: { ...assignments22(a, b)[0] } })
    }
    if (pj.length) {
      const s1 = judge.pool.sims
      const pr = await simulate(pj)
      pj.forEach((j, n) => rows.get(j.c)!.push({ option: j.option, ceiling: pr[n].perMode, raw: pr[n].raw }))
      log(`  2+2 pairs: ${pj.length} options, ${judge.pool.sims - s1} sims`)
    }
  }

  // ---- (2) owned lens and (3) costs for the top options per kind
  const relicByUid = ctx.relicByUid
  const proxyOf = (k: string, r: ScanRelic) => dot(eng.weights[k] ?? {}, statVec(parseRelic(ctx.source, r)))
  const spdOf = (r: ScanRelic) => statVec(parseRelic(ctx.source, r)).SPD ?? 0
  // The sustain floor (sustain.ts, ledger 242): a shield / heal unit's piece may not carry less of its sustain stat than the worn one.
  const sustains = new Map<string, Sustain | undefined>()
  const sustainOfKey = (k: string) => {
    if (!sustains.has(k)) {
      const m = ctx.memberOf.get(k)!.m
      sustains.set(k, sustainFor(m.character, m.lightCone?.id))
    }
    return sustains.get(k)
  }
  const susOf = (k: string, r: ScanRelic): number | undefined => {
    const su = sustainOfKey(k)
    return su ? sustainOf(su, statVec(parseRelic(ctx.source, r))) : undefined
  }
  const keepsSustain = (k: string, r: ScanRelic, cur: ScanRelic) =>
    !lowersSustain(sustainOfKey(k), statVec(parseRelic(ctx.source, r)), statVec(parseRelic(ctx.source, cur)))
  const owned5 = ctx.exp.relics.filter(r => r.rarity === 5)
  const ownedFor = (k: string): OwnedPiece[] =>
    owned5.map(r => ({
      uid: r._uid!,
      set_id: r.set_id,
      slot: r.slot,
      mainstat: r.mainstat,
      level: r.level,
      proxy: proxyOf(k, ctx.relicOf(r._uid!)),
      spd: spdOf(ctx.relicOf(r._uid!)),
      sus: susOf(k, ctx.relicOf(r._uid!)),
    }))
  const ownedCache = new Map<string, OwnedPiece[]>()
  const ownedOf = (k: string) => {
    let v = ownedCache.get(k)
    if (!v) {
      v = ownedFor(k)
      ownedCache.set(k, v)
    }
    return v
  }
  const unavailableIn = (mi: number, k: string) => new Set(modes[mi].keys.filter(x => x !== k).flatMap(x => Object.values(build[x])))
  const wornInfo = (k: string) =>
    Object.fromEntries(
      SLOTS.map(s => {
        const r = judge.relicOf(build[k][s])
        return [s, { uid: build[k][s], set_id: r.set_id, mainstat: r.mainstat, spd: spdOf(r), sus: susOf(k, r) }]
      }),
    )
  /** The layout of an option to use for its owned lens / cost (a 2+2 has six). */
  const layouts = (o: SetOption) => (o.bonus.length === 2 ? assignments22(o.bonus[0], o.bonus[1]) : [o])
  /**
   * q of a drop in `slot` (any main stat, by MAIN_ODDS) being at least as good as the piece `k` wears there: proxy >= (and, for
   * qSpd, flat SPD >=). Per main stat from `draws` drops (seeded by member, slot and main stat), averaged with the main-stat odds.
   * A slot where no drop of any main stat qualified uses the rule-of-three bound per main stat (the TP is then a lower bound,
   * flagged). The drop's set does not change its lines, so q depends on the member and slot only.
   */
  const qCache = new Map<
    string,
    { q: number; qSpd: number; bound: boolean; byMain: Array<{ main: string; p: number; q: number; qSpd: number }> }
  >()
  const qFor = (k: string, slot: string, d: Domain, setId: string) => {
    const ck = `${k}|${slot}`
    const hit = qCache.get(ck)
    if (hit) return hit
    const cur = judge.relicOf(build[k][slot]),
      pc = proxyOf(k, cur),
      sc = spdOf(cur)
    const byMain = MAIN_ODDS[slot].map(([main, p]) => {
      const r = rng(seedOf(`${ck}|${main}`))
      let n1 = 0,
        n2 = 0
      for (let i = 0; i < draws; i++) {
        const drop = drawStratumDrop(
          r,
          d,
          d.sets.findIndex(s => s.id === setId),
          slot,
          main,
          `q:${ck}:${main}:${i}`,
        ).relic as unknown as ScanRelic
        if (proxyOf(k, drop) >= pc - 1e-12) {
          n1++
          if (spdOf(drop) >= sc - 1e-9 && keepsSustain(k, drop, cur)) n2++ // SPD and sustain floors
        }
      }
      return { main, p, q: qOf(n1, draws).q, qSpd: qOf(n2, draws).q }
    })
    const sum = (f: (x: (typeof byMain)[number]) => number) => byMain.reduce((t, x) => t + x.p * f(x), 0)
    const q0 = sum(x => x.q),
      qs0 = sum(x => x.qSpd),
      floor = qOf(0, draws).used
    const v = { q: q0 > 0 ? q0 : floor, qSpd: qs0 > 0 ? qs0 : floor, bound: q0 === 0 || qs0 === 0, byMain }
    qCache.set(ck, v)
    return v
  }
  const costOf = (c: string, row: Row): CostRow => {
    const ks = keysOf.get(c)!
    const ref = ks
      .slice()
      .sort(
        (a, b) =>
          countedIn(row.ceiling[b.mi], allowSpd) - countedIn(row.ceiling[a.mi], allowSpd) ||
          (row.ceiling[b.mi]?.units ?? -Infinity) - (row.ceiling[a.mi]?.units ?? -Infinity),
      )[0]
    const wi = wornInfo(ref.key),
      own = ownedOf(ref.key),
      unav = unavailableIn(ref.mi, ref.key)
    let best: CostRow | undefined
    for (const o of layouts(row.option)) {
      const farm: CostRow['farm'] = [],
        needs: Need[] = [],
        needsLoose: Need[] = []
      let unfarmable: string | undefined,
        bound = false
      for (const [slot, s] of Object.entries(o.slots)) {
        if (wi[slot].set_id === s.id) continue
        const cur = judge.relicOf(build[ref.key][slot]),
          curProxy = proxyOf(ref.key, cur),
          curSpd = spdOf(cur)
        // An owned piece of the set (any main stat, free in the reference mode) at least as good covers the slot (per variant).
        const good = own.filter(p => p.slot === slot && p.set_id === s.id && !unav.has(p.uid) && p.proxy >= curProxy - 1e-12)
        const curSus = susOf(ref.key, cur)
        const goodSpd = good.some(p => (p.spd ?? 0) >= curSpd - 1e-9 && (curSus === undefined || (p.sus ?? 0) >= curSus - 1e-9))
        if (goodSpd) continue
        let d: Domain
        try {
          d = domainOfSet(domains, s.id)
        } catch {
          unfarmable = `no domain drops ${s.name}`
          continue
        }
        const q = qFor(ref.key, slot, d, s.id)
        bound ||= q.bound
        const top = [...q.byMain].sort((a, b) => b.p * b.q - a.p * a.q)[0]
        const top2 = [...q.byMain].sort((a, b) => b.p * b.qSpd - a.p * a.qSpd)[0]
        farm.push({
          slot,
          set: s.name,
          main: top2.qSpd > 0 ? top2.main : top.q > 0 ? top.main : '-',
          q: q.q,
          qSpd: q.qSpd,
          domain: d.name.replace(/^Cavern of Corrosion: /, ''),
          byMain: q.byMain,
          ownedCovers: good.length > 0,
        })
        needs.push({ domain: d, setId: s.id, slot, q: q.qSpd })
        if (!good.length) needsLoose.push({ domain: d, setId: s.id, slot, q: q.q })
      }
      const e = expectedTp(needs, MAIN_ODDS, FIVE_STARS_PER_RUN),
        el = expectedTp(needsLoose, MAIN_ODDS, FIVE_STARS_PER_RUN)
      const cr: CostRow = {
        tp: unfarmable ? Infinity : e.tp,
        tpLoose: unfarmable ? Infinity : el.tp,
        bound,
        domains: [...new Set(farm.map(f => f.domain))],
        refMode: ref.mi,
        farm,
        ...(unfarmable && { unfarmable }),
        option: o,
      }
      if (!best || cr.tp < best.tp) best = cr
    }
    return best!
  }
  const ownedRowOf = (c: string, row: Row): OwnedRow => {
    let bestO: OwnedRow | undefined
    for (const o of layouts(row.option)) {
      const pieces: Array<Record<string, string> | undefined> = modes.map(() => undefined)
      const missing = new Set<string>()
      let changed = 0,
        proxySum = 0
      for (const { mi, key } of keysOf.get(c)!) {
        const ch = ownedChoice(o, wornInfo(key), ownedOf(key), unavailableIn(mi, key))
        for (const s of ch.missing) missing.add(s)
        changed += ch.changed.length
        proxySum += ch.changed.reduce((t, s) => t + ownedOf(key).find(p => p.uid === ch.pieces[s])!.proxy, 0)
        pieces[mi] = { ...Object.fromEntries(SLOTS.map(s => [s, build[key][s]])), ...ch.pieces }
      }
      const cand: OwnedRow & { score: number } = {
        complete: missing.size === 0 && changed > 0,
        missing: [...missing],
        pieces,
        option: o,
        score: -missing.size * 1e9 + proxySum,
      }
      if (!bestO || cand.score > (bestO as OwnedRow & { score: number }).score) bestO = cand
    }
    return bestO!
  }
  const ownedJobs: Array<{ c: string; row: Row }> = []
  const tO = performance.now(),
    s2 = judge.pool.sims
  for (const c of want) {
    for (const kind of ['relic', 'planar'] as OptionKind[]) {
      const top = rows
        .get(c)!
        .filter(r => r.option.kind === kind && !r.option.probe)
        .sort((a, b) => totalUnits(b.ceiling, allowSpd) - totalUnits(a.ceiling, allowSpd) || meanUnits(b) - meanUnits(a))
        .slice(0, topN)
      for (const r of top) {
        r.cost = costOf(c, r)
        r.owned = ownedRowOf(c, r)
        if (r.owned.complete) ownedJobs.push({ c, row: r })
      }
    }
  }
  if (ownedJobs.length) {
    const or = await simulate(ownedJobs.map(j => ({ c: j.c, option: j.row.owned!.option ?? j.row.option, pieces: j.row.owned!.pieces })))
    ownedJobs.forEach((j, n) => {
      j.row.owned!.perMode = or[n].perMode
    })
  }
  log(
    `  owned lens: ${ownedJobs.length} owned builds simulated (${judge.pool.sims - s2} sims, ${((performance.now() - tO) / 1000).toFixed(0)} s); costs from ${draws} random drops per (member, slot, main stat)`,
  )

  // ---- (4) verdicts and the combined pair
  const verdicts = new Map<string, { relic: Verdict; planar: Verdict }>()
  const candOf = (r: Row): Candidate => ({
    option: r.option,
    ceiling: r.ceiling,
    ...(r.owned && {
      owned: { complete: r.owned.complete, missing: r.owned.missing, ...(r.owned.perMode && { perMode: r.owned.perMode }) },
    }),
    ...(r.cost && {
      cost: r.cost.unfarmable ? { unfarmable: r.cost.unfarmable } : { tp: r.cost.tp, domains: r.cost.domains, bound: r.cost.bound },
    }),
  })
  for (const c of want) {
    const v = (kind: OptionKind) =>
      setVerdict(
        rows
          .get(c)!
          .filter(r => r.option.kind === kind && !r.option.probe && r.cost)
          .map(candOf),
        eng.minRel,
        eng.noiseK,
        allowSpd,
        maxTp,
        nones.get(c)![kind].ceiling,
      )
    verdicts.set(c, { relic: v('relic'), planar: v('planar') })
  }
  const combos: Array<{ c: string; relic?: Row; planar?: Row; option: SetOption }> = []
  for (const c of want) {
    const best = (kind: OptionKind) =>
      rows
        .get(c)!
        .filter(
          r =>
            r.option.kind === kind &&
            !r.option.probe &&
            beats(r.ceiling, undefined, eng.minRel, eng.noiseK, allowSpd) &&
            beats(r.ceiling, nones.get(c)![kind].ceiling, eng.minRel, eng.noiseK, allowSpd) &&
            worthAny(r.ceiling, allowSpd),
        )
        .sort((a, b) => totalUnits(b.ceiling, allowSpd) - totalUnits(a.ceiling, allowSpd))[0]
    const relic = best('relic'),
      planar = best('planar')
    if (relic && planar)
      combos.push({
        c,
        relic,
        planar,
        option: {
          kind: 'relic',
          label: `${relic.option.label} + ${planar.option.label}`,
          slots: { ...relic.option.slots, ...planar.option.slots },
          bonus: [...relic.option.bonus, ...planar.option.bonus],
        },
      })
  }
  const comboRes = combos.length ? await simulate(combos.map(x => ({ c: x.c, option: x.option }))) : []
  log(`  combined pairs simulated: ${combos.length}`)

  // ---- (5) by attempts (user 2026-12-25, attempt-pricing-design-2026-12.md option (a)): the --attempt-top options of the run by account
  // value (every character, both kinds), each on the mode where it counts most, relabelled pieces against the current build.
  const attemptTop = num('attempt-top', 5)
  const topA = want
    .flatMap(c =>
      rows
        .get(c)!
        .filter(r => !r.option.probe)
        .map(r => ({ c, r })),
    )
    .filter(x => totalUnits(x.r.ceiling, allowSpd) > 0)
    .sort((a, b) => totalUnits(b.r.ceiling, allowSpd) - totalUnits(a.r.ceiling, allowSpd))
    .slice(0, attemptTop)
    .map(x => {
      const mi = x.r.ceiling.reduce((bi, v, i) => ((v?.units ?? -Infinity) > (x.r.ceiling[bi]?.units ?? -Infinity) ? i : bi), 0)
      const key = keysOf.get(x.c)!.find(y => y.mi === mi)!.key
      return { ...x, mi, key, rs: relabelPieces(worn(key), x.r.option, (slot, s) => `ceil:${mi}:${key}:${slot}:${s.id}`) }
    })
    .filter(x => x.rs.length)
  const attRes = topA.length
    ? await eng.attemptCompare(topA.map(x => ({ pl: { m: x.mi, key: x.key }, to: { relic: x.rs[0], also: x.rs.slice(1) } })))
    : []
  if (topA.length) {
    log(`\nTop ${topA.length} options by attempts (each on the mode where it counts most; relabelled pieces vs the current build):`)
    topA.forEach((x, n) =>
      log(
        `  ${ctx.charName(x.c)} ${x.r.option.label} (${modes[x.mi].name}): EV ${totalUnits(x.r.ceiling, allowSpd).toFixed(2)} bars; ${eng.attemptText(attRes[n])}`,
      ),
    )
  }

  // ---- (6) the verdicts by attempts (maintenance plan 2.1, user 2026-12-26: one rule; the EV verdict above only screens). Each farm
  // verdict's ceiling (relabelled pieces) and each re-equip option (the owned pieces) is checked on seeded attempts on the mode where
  // it counts most; a verdict the attempts do not confirm falls back: farm -> the re-equip when that passes, else keep; re-equip -> keep.
  const bestMi = (pm: Array<ModeScore | undefined>) =>
    pm.reduce((bi, v, i) => ((v?.units ?? -Infinity) > (pm[bi]?.units ?? -Infinity) ? i : bi), 0)
  const rowOf = (c: string, cand: Candidate) => rows.get(c)!.find(r => r.option === cand.option)
  type VCheck = { c: string; kind: OptionKind; what: 'farm' | 're-equip'; mi: number; key: string; rs: ScanRelic[]; at?: number }
  const vChecks: VCheck[] = []
  for (const c of want)
    for (const kind of ['relic', 'planar'] as OptionKind[]) {
      const v = verdicts.get(c)![kind]
      const F = v.kind === 'farm' ? v.farm && rowOf(c, v.farm) : undefined
      if (F) {
        const mi = bestMi(F.ceiling),
          key = keysOf.get(c)!.find(y => y.mi === mi)!.key
        const rs = relabelPieces(worn(key), F.option, (slot, s) => `ceil:${mi}:${key}:${slot}:${s.id}`)
        const reuse = topA.findIndex(x => x.c === c && x.r === F && x.mi === mi)
        if (rs.length) vChecks.push({ c, kind, what: 'farm', mi, key, rs, ...(reuse >= 0 && { at: reuse }) })
      }
      const O = v.reequip && rowOf(c, v.reequip)
      if (O?.owned?.perMode) {
        const mi = bestMi(O.owned.perMode),
          key = keysOf.get(c)!.find(y => y.mi === mi)!.key
        const pieces = O.owned.pieces[mi] ?? {}
        const rs = SLOTS.filter(s => pieces[s] && pieces[s] !== build[key][s]).map(s => judge.relicOf(pieces[s]))
        if (rs.length) vChecks.push({ c, kind, what: 're-equip', mi, key, rs })
      }
    }
  const fresh = vChecks.filter(x => x.at === undefined)
  const vRes0 = fresh.length
    ? await eng.attemptCompare(fresh.map(x => ({ pl: { m: x.mi, key: x.key }, to: { relic: x.rs[0], also: x.rs.slice(1) } })))
    : []
  const vRes = vChecks.map(x => (x.at !== undefined ? attRes[x.at] : vRes0[fresh.indexOf(x)]))
  // undefined = no decision by attempts (nothing to compare, a turn-order rule, or a failed run): the EV verdict stands, marked.
  const confirmed = (c: string, kind: OptionKind, what: VCheck['what']) => {
    const n = vChecks.findIndex(x => x.c === c && x.kind === kind && x.what === what)
    return n < 0 || vRes[n].skipped || vRes[n].error ? undefined : { ok: !!vRes[n].worth, text: eng.attemptText(vRes[n]) }
  }
  const evVerdicts = new Map([...verdicts].map(([c, v]) => [c, { ...v }]))
  if (vChecks.length) log(`\nVerdicts by attempts (${vChecks.length} checks; the EV verdict only screens):`)
  for (const c of want)
    for (const kind of ['relic', 'planar'] as OptionKind[]) {
      const v = verdicts.get(c)![kind]
      if (v.kind === 'keep') continue
      const f = v.kind === 'farm' ? confirmed(c, kind, 'farm') : undefined
      const o = v.reequip ? confirmed(c, kind, 're-equip') : undefined
      const why = (what: VCheck['what']) => {
        const n = vChecks.findIndex(x => x.c === c && x.kind === kind && x.what === what)
        return n < 0 ? 'nothing to compare' : eng.attemptText(vRes[n])
      }
      let next: Verdict
      if ((v.kind === 'farm' && !f) || (v.kind === 're-equip' && !o))
        next = { ...v, text: `${v.text} (EV only, not decided by attempts: ${why(v.kind)})` }
      else if (v.kind === 'farm' && f?.ok)
        next = { ...v, text: `${v.text}; by attempts: ${f.text}${o ? `; the re-equip by attempts: ${o.text}` : ''}` }
      else if (o?.ok)
        next = {
          kind: 're-equip',
          text: `re-equip owned ${v.reequip!.option.label} (by attempts: ${o.text})${v.kind === 'farm' ? `; EV said farm ${v.farm!.option.label}, by attempts ${f ? f.text : 'not checked'}` : ''}`,
          reequip: v.reequip,
          ...(v.unfarmable && { unfarmable: v.unfarmable }),
        }
      else
        next = {
          kind: 'keep',
          text: `keep (EV said ${v.kind === 'farm' ? `farm ${v.farm!.option.label}` : `re-equip ${v.reequip!.option.label}`}; by attempts: ${(f ?? o)?.text ?? 'not checked'}${f && o ? `; the re-equip by attempts: ${o.text}` : ''})`,
          ...(v.unfarmable && { unfarmable: v.unfarmable }),
        }
      verdicts.get(c)![kind] = next
      log(`  ${ctx.charName(c)} ${kind}: ${next.text}`)
    }

  // ---- report
  await eng.close()
  const fmt = (x: number) => (x >= 0 ? `+${x.toFixed(2)}` : x.toFixed(2))
  const cell = (x: ModeScore | undefined) => {
    if (!x) return '-'
    if (x.error) return `refused (${x.error.slice(0, 60)})`
    if (x.infeasible) return `not allowed (${x.infeasible})`
    if (!Number.isFinite(x.units)) return 'fails'
    return `${fmt(x.units)} +- ${x.se.toFixed(2)}${x.worth ? '*' : x.significant ? '~' : ''}${x.spdLowering ? ' SPD-' : ''}`
  }
  const tpCell = (r: Row) =>
    !r.cost
      ? ''
      : r.cost.unfarmable
        ? r.cost.unfarmable
        : !r.cost.farm.length
          ? 'owned (0 TP)'
          : `${Number.isFinite(r.cost.tp) ? `${r.cost.bound ? '>=' : ''}${Math.round(r.cost.tp).toLocaleString('en-US')}` : 'never'} (proxy only ${Number.isFinite(r.cost.tpLoose) ? Math.round(r.cost.tpLoose).toLocaleString('en-US') : 'never'}) at ${r.cost.domains.join(' + ')}`
  const ownedCell = (r: Row) =>
    !r.owned
      ? ''
      : r.owned.complete
        ? `yes: ${totalUnits(r.owned.perMode ?? [], allowSpd) > 0 ? fmt(totalUnits(r.owned.perMode ?? [], allowSpd)) : '+0.00'} (${r.owned.perMode
            ?.map(cell)
            .filter(x => x !== '-')
            .join(' / ')})`
        : r.owned.missing.length
          ? `no (missing ${r.owned.missing.join(', ')})`
          : 'already worn'
  const describe = (uid: string) => {
    const r = relicByUid.get(uid)!
    return relicLine(r as unknown as DisplayRelic, r.location ? ctx.charName(r.location) : 'unequipped', { sep: ' · ' })
  }
  const md: string[] = []
  const prov = runProvenance(
    ctx.exportPath,
    modes.map(m => m.prefix),
    {
      pfScore: arg('pf-score') ?? 'uncapped',
      mocScore: eng.mocScore,
      inputs: files.join(','),
      characters: who,
      pairs: nPairs,
      top: topN,
      draws,
      maxTp,
      twoPlusTwo: do22,
    },
  )
  md.push(`# Set ceiling ${date} (PROVISIONAL: the engine is still changing)`, '')
  md.push(
    `Made by \`node dist/optimize.js ${prov.args.join(' ')}\` (framework/optimizer/setceiling.ts; method in its header). Export: \`${prov.export}\`.`,
    '',
  )
  if (invalid) md.push(`**INVALID: the self-test failed (a relabel to the current sets moved the result by ${selfDev}).**`, '')
  md.push(
    "**How to read:** each character keeps its exact pieces; only the set ids change (relabel), so a gain is purely the set bonus, simulated on the node(s) where the Starward runs field the character. Gains in error-bar units (bars: MoC AV/100 over the team's bar, PF/AS relative points over the bar) +- the standard error over the paired enemy-HP scales; `*` = passes the benefit check (mean > 2 SE and >= 1% of the roster), `~` = significant but under 1%, `SPD-` = lowers the character-screen SPD (not counted: the SPD-lowering rule). **total** = sum over modes of the counted gains (floored at 0: loadouts let a mode keep its old set). **owned** = the account's own pieces of that set (any main stat, no less flat SPD, best by the sim-derived proxy, not worn by another member of the mode's roster), simulated as a real build. **TP** = expected Trailblaze Power until every slot that needs it has a drop of the set (any main stat) at least as good by the sim-derived proxy and with no less flat SPD (in brackets: the proxy alone, without the SPD floor); levelling not counted; `>=` = a slot had no qualifying drop in the sample (rule-of-three bound).",
    '',
  )
  md.push(
    `Rosters: ${modes.map(m => `**${m.name}** (${m.prefix}) ${m.teams.map((t, n) => `n${n + 1} ${t}`).join(', ')} (${m.build} builds)`).join('; ')}.`,
    '',
  )
  md.push(
    `Sets simulated: ${sets.relic.length} relic, ${sets.planar.length} planar (those with a NouSR module). Not modelled, so never suggested: ${sets.unmodelled.map(s => s.name).join(', ') || '(none)'}.`,
    '',
  )
  md.push(
    `**Limits:** a relabel keeps the worn stats, so a set whose bonus wants other stats is undervalued until a rebuild; the best of many options is biased up (winner's curse; ~5% of no-effect options pass by chance), so the EV verdict only screens and each farm / re-equip verdict is decided on seeded attempts (maintenance plan 2.1; one that is not clearly better falls back to re-equip or keep); costs use the proxy only to judge "at least as good" (every gain is a sim); other members' pieces are not rearranged; the EV screen leaves out nodes with downed allies (value.ts F-09), the attempts draw the downs.`,
    '',
  )
  if (eng.downedNodes.size) md.push(...[...eng.downedNodes.values()].map(d => `- NOT VALUED (downed allies on this build): ${d}`), '')
  md.push('## Summary', '', '| character | nodes | relic verdict | planar verdict | best combined ceiling |', '|---|---|---|---|---|')
  const jsonChars: unknown[] = []
  for (const c of want) {
    const name = ctx.charName(c),
      ks = keysOf.get(c)!,
      v = verdicts.get(c)!
    const ci = combos.findIndex(x => x.c === c)
    const comboText =
      ci < 0
        ? '-'
        : (() => {
            const pm = comboRes[ci].perMode,
              u = totalUnits(pm, allowSpd)
            const tp = (combos[ci].relic!.cost?.tp ?? 0) + (combos[ci].planar!.cost?.tp ?? 0)
            return `${combos[ci].option.label}: ${fmt(u)} bars (${pm
              .map(cell)
              .filter(x => x !== '-')
              .join(' / ')})${Number.isFinite(tp) ? `, ~${Math.round(tp).toLocaleString('en-US')} TP` : ''}`
          })()
    md.push(`| ${name} | ${ks.map(x => nodeName(x.mi, x.node)).join(', ')} | ${v.relic.text} | ${v.planar.text} | ${comboText} |`)
  }
  for (const c of want) {
    const name = ctx.charName(c),
      ks = keysOf.get(c)!,
      v = verdicts.get(c)!,
      cur = currents.get(c)!
    md.push('', `## ${name} (${ks.map(x => `${nodeName(x.mi, x.node)} ${ctx.entries[splitKey(x.key)[0]].team.id}`).join(', ')})`, '')
    const builds = new Map<string, string[]>()
    for (const x of ks) {
      const sig = SLOTS.map(s => build[x.key][s]).join(',')
      builds.set(sig, [...(builds.get(sig) ?? []), nodeName(x.mi, x.node)])
    }
    for (const [sig, where] of builds) {
      const wk = ks.find(x => where.includes(nodeName(x.mi, x.node)))!.key
      md.push(
        `Worn${builds.size > 1 ? ` in ${where.join(', ')}` : ''}: ${currentOption('relic', worn(wk)).label.replace('current: ', 'relic ')}; ${currentOption('planar', worn(wk)).label.replace('current: ', 'planar ')}`,
        '',
      )
      for (const uid of sig.split(',')) md.push(`- ${describe(uid)}`)
      md.push('')
    }
    // The nearest ceiling per kind (by account value, then by mean units), so a "keep" shows what came closest.
    const nearest = (kind: OptionKind) => {
      const r = rows
        .get(c)!
        .filter(x => x.option.kind === kind && !x.option.probe)
        .sort((a, b) => totalUnits(b.ceiling, allowSpd) - totalUnits(a.ceiling, allowSpd) || meanUnits(b) - meanUnits(a))[0]
      return r ? `${r.option.label}: ${ks.map(x => `${nodeName(x.mi, x.node)} ${cell(r.ceiling[x.mi])}`).join(', ')}` : '-'
    }
    md.push(
      `**Relic verdict:** ${v.relic.text}. Highest relic ceiling: ${nearest('relic')}`,
      '',
      `**Planar verdict:** ${v.planar.text}. Highest planar ceiling: ${nearest('planar')}`,
      '',
    )
    for (const vv of [v.relic, v.planar]) {
      const o = vv.reequip
      if (!o) continue
      const row = rows.get(c)!.find(r => r.option === o.option)!
      md.push(`Owned pieces for ${o.option.label}:`)
      row.owned!.pieces.forEach((p, mi) => {
        if (!p) return
        const k = ks.find(x => x.mi === mi)!.key
        for (const [slot, uid] of Object.entries(p)) if (build[k][slot] !== uid) md.push(`- ${modes[mi].name}: ${describe(uid)}`)
      })
      md.push('')
    }
    for (const vv of [v.relic, v.planar]) {
      const f = vv.farm
      if (!f) continue
      const row = rows.get(c)!.find(r => r.option === f.option)!
      md.push(
        `Farm plan for ${f.option.label} (reference build: ${modes[row.cost!.refMode].name}; q = chance a drop of that set and slot is at least as good by the proxy with no less flat SPD, over its main stats): ${row.cost!.farm.map(x => `${x.slot} ${x.set} at ${x.domain}${x.ownedCovers ? ' (an owned piece is as good by the proxy but carries less SPD)' : ''}: q ${x.qSpd.toFixed(3)} (proxy only ${x.q.toFixed(3)}), mostly main ${x.main}`).join('; ') || 'nothing to farm'}`,
        '',
      )
    }
    for (const kind of ['relic', 'planar'] as OptionKind[]) {
      const rs = rows
        .get(c)!
        .filter(r => r.option.kind === kind)
        .sort((a, b) => totalUnits(b.ceiling, allowSpd) - totalUnits(a.ceiling, allowSpd) || meanUnits(b) - meanUnits(a))
      const shown = rs.slice(0, kind === 'relic' ? 10 : 8)
      md.push(
        `| ${kind} option | ${ks.map(x => nodeName(x.mi, x.node)).join(' | ')} | total | owned | TP to farm |`,
        `|---|${ks.map(() => '---|').join('')}---|---|---|`,
      )
      md.push(`| ${(kind === 'relic' ? cur.relic : cur.planar).option.label} | ${ks.map(() => '0').join(' | ')} | 0 | worn | - |`)
      const nb = nones.get(c)![kind]
      md.push(
        `| ${nb.option.label} | ${ks.map(x => cell(nb.ceiling[x.mi])).join(' | ')} | ${fmt(totalUnits(nb.ceiling, allowSpd))} | - | - |`,
      )
      for (const r of shown)
        md.push(
          `| ${r.option.label}${r.option.probe ? ' probe' : ''} | ${ks.map(x => cell(r.ceiling[x.mi])).join(' | ')} | ${fmt(totalUnits(r.ceiling, allowSpd))} | ${ownedCell(r)} | ${tpCell(r)} |`,
        )
      md.push(`(${rs.length - shown.length} more options with lower totals in the JSON.)`, '')
    }
    const scoreJson = (pm: Array<ModeScore | undefined>) =>
      pm.map((x, mi) =>
        x
          ? {
              mode: modes[mi].mode,
              units: x.units,
              se: x.se,
              worth: x.worth,
              significant: x.significant,
              spdLowering: x.spdLowering,
              deltas: x.deltas,
              ...(x.error && { error: x.error }),
              ...(x.infeasible && { infeasible: x.infeasible }),
            }
          : null,
      )
    jsonChars.push({
      id: c,
      name,
      nodes: ks.map(x => ({
        mode: modes[x.mi].mode,
        node: x.node,
        team: ctx.entries[splitKey(x.key)[0]].team.id,
        worn: SLOTS.map(s => build[x.key][s]),
      })),
      current: { relic: cur.relic.option.label, planar: cur.planar.option.label },
      noBonus: { relic: scoreJson(nones.get(c)!.relic.ceiling), planar: scoreJson(nones.get(c)!.planar.ceiling) },
      verdict: { relic: { kind: v.relic.kind, text: v.relic.text }, planar: { kind: v.planar.kind, text: v.planar.text } },
      evVerdict: (({ relic, planar }) => ({
        relic: { kind: relic.kind, text: relic.text },
        planar: { kind: planar.kind, text: planar.text },
      }))(evVerdicts.get(c)!),
      combined: (() => {
        const i = combos.findIndex(x => x.c === c)
        return i < 0
          ? null
          : { option: combos[i].option.label, total: totalUnits(comboRes[i].perMode, allowSpd), perMode: scoreJson(comboRes[i].perMode) }
      })(),
      options: rows.get(c)!.map(r => ({
        kind: r.option.kind,
        label: r.option.label,
        probe: !!r.option.probe,
        slots: Object.fromEntries(Object.entries(r.option.slots).map(([s, x]) => [s, x.id])),
        total: totalUnits(r.ceiling, allowSpd),
        perMode: scoreJson(r.ceiling),
        ...(r.owned && {
          owned: {
            complete: r.owned.complete,
            missing: r.owned.missing,
            pieces: r.owned.pieces,
            ...(r.owned.perMode && { total: totalUnits(r.owned.perMode, allowSpd), perMode: scoreJson(r.owned.perMode) }),
          },
        }),
        ...(r.cost && {
          cost: {
            tp: r.cost.tp,
            tpProxyOnly: r.cost.tpLoose,
            bound: r.cost.bound,
            domains: r.cost.domains,
            refMode: modes[r.cost.refMode].mode,
            farm: r.cost.farm,
            unfarmable: r.cost.unfarmable ?? null,
            perKiloTp: perKiloTp(totalUnits(r.ceiling, allowSpd), r.cost.tp),
          },
        }),
      })),
    })
  }
  const wall = (performance.now() - t0) / 1000
  md.push('', `Compute: ${judge.pool.sims} sims, ${(wall / 60).toFixed(1)} min on ${judge.pool.size} workers.`, '')
  if (topA.length) {
    md.push(
      '',
      `## Top ${topA.length} options by attempts (user 2026-12-25)`,
      '',
      `The best-case (EV) price above plays every hit at its average and every target by aggro. Here the run's top ${topA.length} options by account value are checked on ${eng.attemptTask.seeds} seeded attempts (crits, enemy targets, allies' targets and Imprisonment drawn), each on the mode where it counts most: the relabelled pieces against the current build, the expected best of ${eng.attempts} attempts (MoC AV to clear, a failed attempt counting the window, PF / AS uncapped points), in error-bar units with its paired SE; "worth it" = gain > ${eng.noiseK} x SE and >= ${(100 * eng.minRel).toFixed(0)}% of the roster.`,
      '',
      '| Character | Option | Mode | EV account value | By attempts |',
      '|---|---|---|---:|---|',
    )
    topA.forEach((x, n) =>
      md.push(
        `| ${ctx.charName(x.c)} | ${x.r.option.label} | ${modes[x.mi].name} | ${fmt(totalUnits(x.r.ceiling, allowSpd))} | ${eng.attemptText(attRes[n])} |`,
      ),
    )
  }
  writeFileSync(`${out}.md`, md.join('\n'))
  writeFileSync(
    `${out}.json`,
    JSON.stringify({
      provenance: prov,
      date,
      files,
      invalid,
      selfTestMaxChange: selfDev,
      pfScore: arg('pf-score') ?? 'uncapped',
      mocScore: eng.mocScore,
      allowSpdLowering: allowSpd,
      noiseK: eng.noiseK,
      minRel: eng.minRel,
      standardScales: eng.std,
      scales: eng.scales,
      noise: eng.noiseRows,
      fiveStarsPerRun: FIVE_STARS_PER_RUN,
      mainOdds: MAIN_ODDS,
      draws,
      pairs: nPairs,
      top: topN,
      sets: sets,
      modes: modes.map(m => ({ mode: m.mode, prefix: m.prefix, file: m.file, teams: m.teams, settings: m.settings, build: m.build })),
      characters: jsonChars,
      byAttempts: topA.map((x, n) => ({
        character: ctx.charName(x.c),
        option: x.r.option.label,
        mode: modes[x.mi].mode,
        ev: totalUnits(x.r.ceiling, allowSpd),
        ...attRes[n],
      })),
      notValued: [...eng.downedNodes.values()],
      sims: judge.pool.sims,
      wallSeconds: wall,
    }),
  )
  for (const c of want) {
    const v = verdicts.get(c)!
    log(`  ${ctx.charName(c)}: relic ${v.relic.text} | planar ${v.planar.text}`)
  }
  log(`\n${judge.pool.sims} sims, ${(wall / 60).toFixed(1)} min; wrote ${out}.md, ${out}.json and ${out}.log`)
}

/** Tie-break for options that count 0 everywhere: the mean of their raw units over the modes that ran. */
function meanUnits(r: { ceiling: Array<ModeScore | undefined> }): number {
  const xs = r.ceiling.filter((x): x is ModeScore => !!x && Number.isFinite(x.units)).map(x => x.units)
  return xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : -Infinity
}
