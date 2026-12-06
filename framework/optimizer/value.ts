/**
 * The relic-value engine (shared by the upgrade planner `--upgrade`, upgrade.ts, and Relic Recon `--recon`, recon.ts): what a
 * hypothetical relic is worth to the account, holistically, in the team sim on the period's real stages.
 *
 * Inputs: the latest Starward runs (starward.ts --json, one per mode). Per mode, the roster to field = the best roster whose
 * verdict recommends it (on its recommended build, AFTER the benefit check), else the current roster on current builds; its
 * node order and settings (Cacophony / Finality's Axiom, kit options) come from the run.
 *
 * Value of a relic X (method, user 2026-12-06):
 *   1. placements: every member of every fielded roster with X's slot. X replaces the worn piece in the mode's build (set
 *      bonuses made or broken: the sim handles it). If X itself (its export uid) is worn by another member B of that roster,
 *      B gets the replaced piece (a swap: one relic per member slot). Hard rules only: a placement that breaks a turn-order
 *      rule (core.ts `spdOrderPairs`: Archer slower than Sparkle) is not allowed. No SPD / ERR refusal: SPD is valued by the sim.
 *   2. each placement's team(s) is simulated at every enemy Max HP scale (robust.ts `DEFAULT_SCALES`, 0.96..1.04; the benefit
 *      check's perturbations): a gain that is only a lucky kill timing changes sign across scales, a real one does not; the
 *      higher-HP scales also give a capped node margin to show real value. Gain per scale = objective change vs the build
 *      without X (MoC: penalised AV saved over the roster; PF / AS: points); value = the MEAN over scales.
 *   3. per mode the best placement (floored at 0: you would not equip a loss), in error-bar units (objective.ts `errorBar` /
 *      `barWidth`: MoC AV / 100 = cycles over the team's bar; PF / AS relative to the roster's points over the bar), summed
 *      over modes (with loadouts one relic serves every mode, possibly on different characters).
 *   4. "worth equipping" in a mode = what the benefit check (robust.ts `gateMoves`) would keep: the gain is positive at every
 *      scale and its mean is >= 1% (DEFAULT_MIN_REL) of the roster's value (summed points, or summed penalised AV for MoC).
 *      About 0.2 error bars. The share of scales with a positive gain is reported too.
 * Placement screen (cost): simulating all ~12 members x 3 modes is 180 sims per relic, so placements are pre-ranked by the
 * sim-derived linear proxy (core.ts `memberWeights`, measured on these builds at scale 1) with set-bonus breaking first
 * (a placement that loses an active 2- or 4-piece bonus ranks after every one that does not), and the top `placements` per mode
 * are simulated. The proxy only orders; every value is a sim.
 * PF points: `--pf-score`, default 'uncapped' here (objective.ts `pfPoints`; relics outlive this patch's 40,000 cap).
 *
 * `scaledJudge` (the pooled perturbed sims) is also starward.ts's benefit check.
 */
import { readFileSync } from 'node:fs'
import { arg, flag, num, parseRef } from './cli'
import { keysOf, loadCtx, memberWeights, spdOrderPairs, weightLines, type Ctx } from './core'
import { barWidth, errorBar, type Mode } from './objective'
import { dot, parseRelic, statVec, type StatVec } from './proxy'
import { DEFAULT_MIN_REL, DEFAULT_SCALES } from './robust'
import { PLANAR_SLOTS, SLOTS, type Build } from './search'
import { evaluateTeams, SimPool, splitKey, type Objective, type TeamEval, type TeamRef } from './sim'
import { CYCLES, DEFAULT_CANDIDATES_ABS, modeOf } from './starward'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

// ------------------------------------------------------------------------------------------------ pooled perturbed sims

/**
 * Sims of the given entries at every enemy Max HP scale (sim.ts `hpScale`), in their own pool, cached by the members' relics.
 * Pool team index = scale-major (scale index x entries + position). `relicOf` may resolve hypothetical relics (`addRelic`).
 */
export function scaledJudge(entryUrl: URL, ctx: Ctx, refs: TeamRef[], entries: number[], scales: number[], objectiveOf: (entry: number) => Objective, workers?: number) {
  const refsP: TeamRef[] = [], countsP: number[][] = []
  const teamP = new Map<string, number>() // `${scale index}:${entry}` -> team index in the pool
  scales.forEach((f, si) => entries.forEach(i => {
    teamP.set(`${si}:${i}`, refsP.length)
    refsP.push({ ...refs[i], overrides: { ...refs[i].overrides, hpScale: f } })
    countsP.push(ctx.entries[i].sc.enemies.counts)
  }))
  const pool = new SimPool(entryUrl, { role: 'sim-worker', teams: refsP }, workers)
  const extra = new Map<string, ScanRelic>()
  const relicOf = (uid: string) => extra.get(uid) ?? ctx.relicOf(uid)
  const cache = new Map<string, TeamEval>()
  const keyOf = (b: Build, si: number, i: number) => `${teamP.get(`${si}:${i}`)}|${keysOf(ctx, i).map(k => `${k}=${Object.entries(b[k]).sort().map(([, u]) => u).join(',')}`).join('|')}`
  const relicsOf = (b: Build, i: number) => Object.fromEntries(keysOf(ctx, i).map(k => [splitKey(k)[1], Object.values(b[k]).map(relicOf)]))
  /** Simulates (build, entry) at every scale unless cached. */
  const ensure = async (reqs: Array<{ build: Build, entry: number }>): Promise<void> => {
    const todo = new Map<string, { team: number, relics: Record<string, ScanRelic[]>, objective: Objective }>()
    for (const { build, entry } of reqs) scales.forEach((_, si) => {
      const key = keyOf(build, si, entry)
      if (!cache.has(key) && !todo.has(key)) todo.set(key, { team: teamP.get(`${si}:${entry}`)!, relics: relicsOf(build, entry), objective: objectiveOf(entry) })
    })
    const byObj = new Map<Objective, string[]>()
    for (const [k, t] of todo) byObj.set(t.objective, [...(byObj.get(t.objective) ?? []), k])
    await Promise.all([...byObj].map(async ([obj, ks]) => {
      const res = await evaluateTeams(pool, countsP, ks.map(k => todo.get(k)!), obj)
      ks.forEach((k, n) => cache.set(k, res[n]))
    }))
  }
  return {
    scales, pool, countsP, ensure, relicOf,
    teamEval: (b: Build, si: number, i: number) => cache.get(keyOf(b, si, i)),
    addRelic: (r: ScanRelic) => { extra.set(r._uid!, r) },
    close: () => pool.close(),
  }
}
export type ScaledJudge = ReturnType<typeof scaledJudge>

// ------------------------------------------------------------------------------------------------------------- engine

interface RunJson {
  prefix: string
  mode: Mode
  current: string[]
  joint: Array<{ teams: string[], settings: Array<{ label: string, stageBuff?: number, kitOptions?: Record<string, Record<string, unknown>> }>, best: Record<string, Record<string, string>> }>
  vsCurrent?: { verdicts: Array<{ teams: string[], verdict: { recommend: boolean } }> }
}

export interface ModeCtx {
  mode: Mode
  prefix: string
  file: string
  teams: string[]
  settings: string[]
  /** 'recommended' (a roster whose verdict recommends it, post benefit check) or 'current' (current roster, current builds). */
  build: 'recommended' | 'current'
  /** ctx entry index per node. */
  entries: number[]
  keys: string[]
  objective: Objective
  /** Roster value per scale (PF / AS: summed points; MoC: summed penalised AV, positive). */
  rosterBase: number[]
}

/** One way to wear a relic: member `key` of mode `m` (index into engine.modes). */
export interface Placement { m: number, key: string }

export interface PlacementValue extends Placement {
  /** Objective change per scale (higher = better: points, or penalised AV saved). */
  deltas: number[]
  /** Mean change in error-bar units. */
  units: number
  /** Share of scales with a positive change. */
  posShare: number
  /** Passes the benefit check: positive at every scale and mean relative gain >= minRel. */
  worth: boolean
  infeasible?: string
}

export interface RelicValue {
  /** Sum over modes of max(0, best placement units). */
  units: number
  worth: boolean
  /** Per mode: the best placement (or undefined when the mode has none simulated). */
  best: Array<PlacementValue | undefined>
  all: PlacementValue[]
}

const meanVec = (vs: StatVec[]): StatVec => {
  const out: StatVec = {}
  for (const v of vs) for (const [k, x] of Object.entries(v)) out[k] = (out[k] ?? 0) + x / vs.length
  return out
}

export const SLOT_SET = (slot: string) => ((PLANAR_SLOTS as readonly string[]).includes(slot) ? 'planar' : 'cavern')

/** Loads the modes' rosters, starts the pooled perturbed judge, simulates the baselines and measures the proxy weights. */
export async function loadEngine(entryUrl: URL, files: string[], o: { log?: (s: string) => void, weights?: boolean } = {}) {
  const log = o.log ?? console.log
  const scales0 = arg('scales') ? arg('scales')!.split(',').map(Number) : [...DEFAULT_SCALES]
  // Scale 1 first: its pool block then has team index = entry index (memberWeights runs on it).
  const scales = [1, ...scales0.filter(x => x !== 1)]
  const minRel = num('min-rel', DEFAULT_MIN_REL)
  const refs: TeamRef[] = []
  const pending: Array<Omit<ModeCtx, 'keys' | 'objective' | 'rosterBase'> & { best?: Record<string, Record<string, string>> }> = []
  for (const file of files) {
    const run = JSON.parse(readFileSync(file, 'utf8')) as RunJson
    const mode = run.mode ?? modeOf(run.prefix)
    const rec = run.vsCurrent?.verdicts.find(v => v.verdict.recommend)
    const j = rec ? run.joint.find(x => x.teams.join('|') === rec.teams.join('|')) : run.joint.find(x => [...x.teams].sort().join('|') === [...run.current].sort().join('|'))
    if (!j) throw new Error(`${file}: no joint result for ${rec ? 'the recommended' : 'the current'} roster`)
    const entries = j.teams.map((team, n) => {
      const path = DEFAULT_CANDIDATES_ABS.find(c => parseRef(c, {}).teamId === team)
      if (!path) throw new Error(`no candidate scenario for team ${team}`)
      const s = j.settings[n]
      refs.push(parseRef(path, { cycles: CYCLES[mode], stage: `${run.prefix}-node${n + 1}`, ...(s.stageBuff !== undefined && { stageBuff: s.stageBuff }), ...(s.kitOptions && { kitOptions: s.kitOptions }) }))
      return refs.length - 1
    })
    pending.push({ mode, prefix: run.prefix, file, teams: j.teams, settings: j.settings.map(s => s.label), build: rec ? 'recommended' : 'current', entries, ...(rec && { best: j.best }) })
  }
  const ctx = loadCtx(refs)
  const build: Build = {}
  const modes: ModeCtx[] = pending.map((p) => {
    const keys = p.entries.flatMap(i => keysOf(ctx, i))
    for (const k of keys) {
      const label = `${ctx.entries[splitKey(k)[0]].team.id}/${splitKey(k)[1]}`
      build[k] = { ...(p.best ? p.best[label] : ctx.original[k]) }
      for (const uid of Object.values(build[k])) if (!ctx.relicByUid.has(uid)) throw new Error(`${p.file}: ${label} wears relic ${uid}, not in ${ctx.exportPath} (re-run the Starward optimizer on this export)`)
    }
    const { best: _b, ...rest } = p
    return { ...rest, keys, objective: p.mode === 'moc' ? 'av' : 'score', rosterBase: [] }
  })
  const modeOfEntry = new Map(modes.flatMap((m, mi) => m.entries.map(i => [i, mi] as const)))
  const all = ctx.entries.map(e => e.idx)
  const judge = scaledJudge(entryUrl, ctx, refs, all, scales, i => modes[modeOfEntry.get(i)!].objective, arg('workers') === undefined ? undefined : num('workers', 0))
  const t0 = performance.now()
  await judge.ensure(all.map(i => ({ build, entry: i })))
  const teamBase = (i: number) => scales.map((_, si) => { const e = judge.teamEval(build, si, i)!; if (e.error) throw new Error(`${ctx.entries[i].team.id}: ${e.error}`); return e.sum })
  for (const m of modes) {
    m.rosterBase = scales.map((_, si) => Math.abs(m.entries.reduce((t, i) => t + teamBase(i)[si], 0)))
    log(`${m.mode.toUpperCase()} ${m.prefix} (${m.file.split(/[\\/]/).at(-1)}): ${m.teams.map((t, n) => `n${n + 1} ${t}${m.settings[n] ? ` [${m.settings[n]}]` : ''}`).join(', ')} on ${m.build === 'recommended' ? 'the recommended build' : 'current builds'}; node values at scale 1: ${m.entries.map(i => (m.objective === 'av' ? `${(-teamBase(i)[0]).toFixed(1)} AV` : `${Math.round(teamBase(i)[0])} pts`)).join(', ')}`)
  }
  log(`  baselines: ${judge.pool.sims} sims in ${((performance.now() - t0) / 1000).toFixed(0)} s on ${judge.pool.size} workers; enemy HP scales ${scales.join(' / ')}`)

  // Proxy weights (placement screen only), per mode on its build, at scale 1.
  // Proxy weights (placement screen only), per mode on its build, measured at EVERY HP scale and averaged: a finite difference
  // on a step-function objective is noisy (a bump can move one kill); the mean over the perturbed stages is steadier.
  const weights: Record<string, StatVec> = {}
  if (o.weights !== false) {
    const tw = performance.now(), s0 = judge.pool.sims
    const E = ctx.entries.length
    for (const m of modes) {
      const per: Array<Record<string, StatVec>> = []
      for (let si = 0; si < scales.length; si++) {
        // The pool's block for scale si: team index si x E + entry (scaledJudge's layout with every entry, in order).
        const view = { run: (tasks: Array<{ team: number }>) => judge.pool.run(tasks.map(t => ({ ...t, team: si * E + t.team })) as never) } as unknown as SimPool
        const base = new Map(m.entries.map(i => [i, judge.teamEval(build, si, i)!]))
        const w = await memberWeights(ctx, view, judge.countsP, m.objective, m.keys, build, base)
        per.push(w.weights)
        if (si === scales.length - 1 && flag('show-weights')) {
          const avg = { ...w, weights: Object.fromEntries(m.keys.map(k => [k, meanVec(per.map(x => x[k]))])) }
          for (const l of weightLines(avg, m.keys, () => m.rosterBase[0], k => `${m.mode}:${ctx.entries[splitKey(k)[0]].team.id}/${splitKey(k)[1]}`)) log(`    ${l}`)
        }
      }
      for (const k of m.keys) weights[k] = meanVec(per.map(x => x[k]))
    }
    log(`  proxy weights (placement screen; mean over the ${scales.length} HP scales): ${judge.pool.sims - s0} probe sims in ${((performance.now() - tw) / 1000).toFixed(0)} s`)
  }

  // SPD with hypothetical relics (character screen, Fribbels' basic stats), cached.
  const spdCache = new Map<string, number>()
  const spdOf = (k: string, slots: Record<string, string>) => {
    const uids = SLOTS.map(s => slots[s])
    const ck = `${k}|${uids.join(',')}`
    let v = spdCache.get(ck)
    if (v === undefined) {
      v = (ctx.kernel.basicStats(ctx.units.get(k)!, { source: ctx.source, relics: uids.map(judge.relicOf) } as never) as unknown as Record<string, number>).SPD
      spdCache.set(ck, v)
    }
    return v
  }
  const orderPairs = modes.map(m => spdOrderPairs(ctx, m.keys))
  const barOf = (m: ModeCtx, k: string) => { const e = splitKey(k)[0]; const n = m.entries.indexOf(e); return barWidth(errorBar(m.mode, ctx.entries[e].team.id, n >= 0 ? n + 1 : undefined)) }
  const vecCache = new Map<string, StatVec>()
  const vecOf = (r: ScanRelic) => { let v = vecCache.get(r._uid!); if (!v) { v = statVec(parseRelic(ctx.source, r)); vecCache.set(r._uid!, v) } return v }
  /** Objective-unit change -> error-bar units (scale-1 roster value for PF / AS). */
  const toUnits = (m: ModeCtx, k: string, d: number) => (m.mode === 'moc' ? d / 100 : d / Math.max(1, m.rosterBase[0])) / barOf(m, k)

  /** The mode's build with `relic` on member `key` (swap if the relic's original is worn by another member), and the entries it touches. */
  const placed = (m: ModeCtx, key: string, relic: ScanRelic, origUid?: string): { b: Build, touched: number[] } => {
    const slot = relic.slot
    const b: Build = Object.fromEntries(m.keys.map(k => [k, { ...build[k] }]))
    const touched = new Set([splitKey(key)[0]])
    const holder = origUid ? m.keys.find(k => build[k][slot] === origUid) : undefined
    if (holder && holder !== key) { b[holder][slot] = build[key][slot]; touched.add(splitKey(holder)[0]) }
    b[key][slot] = relic._uid!
    return { b, touched: [...touched] }
  }
  const tier = (n: number, planar: boolean) => (planar ? (n >= 2 ? 1 : 0) : n >= 4 ? 2 : n >= 2 ? 1 : 0)
  const setName = (uid: string) => judge.relicOf(uid).name ?? judge.relicOf(uid).set_id
  /** Does putting `relic` in `key`'s slot lose an active set bonus of that member? */
  const breaksSet = (key: string, relic: ScanRelic) => {
    const planar = SLOT_SET(relic.slot) === 'planar'
    const slots = SLOTS.filter(s => (SLOT_SET(s) === 'planar') === planar)
    const count = (f: (s: string) => string) => { const c = new Map<string, number>(); for (const s of slots) c.set(f(s), (c.get(f(s)) ?? 0) + 1); return c }
    const before = count(s => setName(build[key][s])), after = count(s => (s === relic.slot ? (relic.name ?? relic.set_id) : setName(build[key][s])))
    return [...before].some(([set, n]) => tier(n, planar) > tier(after.get(set) ?? 0, planar))
  }
  /** Proxy gain of `relic` on `key` in error-bar units, and whether it breaks a set bonus. */
  const proxyGain = (m: ModeCtx, key: string, relic: ScanRelic) => {
    const w = weights[key] ?? {}
    const worn = ctx.relicByUid.get(build[key][relic.slot])!
    return toUnits(m, key, dot(w, vecOf(relic)) - dot(w, ctx.vec.get(worn._uid)!))
  }
  /** Top `p` placements per mode for `relic` by the proxy screen (set-keeping first). */
  const screen = (relic: ScanRelic, p: number): Placement[] => modes.flatMap((m, mi) => m.keys
    .map(k => ({ m: mi, key: k, breaks: breaksSet(k, relic), g: proxyGain(m, k, relic) }))
    .sort((a, b) => Number(a.breaks) - Number(b.breaks) || b.g - a.g).slice(0, p).map(({ m, key }) => ({ m, key })))

  /**
   * Values of relics on given placements (all simulated in one batch). `origUid` = the export relic a hypothetical relic is a
   * levelled copy of (for the swap rule).
   */
  const value = async (items: Array<{ relic: ScanRelic, origUid?: string, placements: Placement[] }>): Promise<RelicValue[]> => {
    const reqs: Array<{ build: Build, entry: number }> = []
    const plan = items.map(it => {
      judge.addRelic(it.relic)
      return it.placements.map(pl => {
        const m = modes[pl.m]
        const { b, touched } = placed(m, pl.key, it.relic, it.origUid)
        const bad = orderPairs[pl.m].find(([slow, fast]) => touched.includes(splitKey(slow)[0]) && spdOf(slow, b[slow]) >= spdOf(fast, b[fast]))
        if (!bad) for (const i of touched) reqs.push({ build: b, entry: i })
        return { pl, b, touched, bad }
      })
    })
    await judge.ensure(reqs)
    return plan.map(ps => {
      const all: PlacementValue[] = ps.map(({ pl, b, touched, bad }) => {
        const m = modes[pl.m]
        if (bad) return { ...pl, deltas: scales.map(() => 0), units: 0, posShare: 0, worth: false, infeasible: `${ctx.charName(ctx.memberOf.get(bad[0])!.m.character)} would not stay slower than ${ctx.charName(ctx.memberOf.get(bad[1])!.m.character)}` }
        const deltas = scales.map((_, si) => touched.reduce((t, i) => {
          const e = judge.teamEval(b, si, i)!, e0 = judge.teamEval(build, si, i)!
          return t + (e.error ? -Infinity : e.sum - e0.sum)
        }, 0))
        const mean = deltas.reduce((t, x) => t + x, 0) / deltas.length
        const rel = deltas.map((d, si) => d / Math.max(1e-9, m.rosterBase[si]))
        const relMean = rel.reduce((t, x) => t + x, 0) / rel.length
        return { ...pl, deltas, units: Number.isFinite(mean) ? toUnits(m, pl.key, mean) : -Infinity, posShare: deltas.filter(d => d > 0).length / deltas.length, worth: deltas.every(d => d > 0) && relMean >= minRel }
      })
      const best = modes.map((_, mi) => all.filter(v => v.m === mi && !v.infeasible).sort((a, b) => b.units - a.units)[0])
      return { units: best.reduce((t, v) => t + Math.max(0, v?.units ?? 0), 0), worth: all.some(v => v.worth), best, all }
    })
  }
  /**
   * Zero point: a copy (new uid) of each member's worn piece in `slot`, put back on that member, must change nothing at any
   * scale (the sims are deterministic). Returns the largest |change| (0 expected).
   */
  const selfTest = async (slot = 'Head'): Promise<number> => {
    const items = modes.flatMap((m, mi) => m.keys.map(k => ({ relic: { ...ctx.relicOf(build[k][slot]), _uid: `self:${k}:${slot}` } as ScanRelic, placements: [{ m: mi, key: k }] })))
    const v = await value(items)
    return Math.max(...v.flatMap(x => x.all.flatMap(p => p.deltas.map(Math.abs))))
  }
  const label = (k: string) => `${ctx.entries[splitKey(k)[0]].team.id}/${splitKey(k)[1]}`
  /** For people: "Sparkle in PF (team: Archer, Rin Tohsaka, Sparkle, Robin)"; `label` keeps the internal team/member id. */
  const who = (pl: Placement) => {
    const team = ctx.entries[splitKey(pl.key)[0]].team
    return `${ctx.charName(ctx.memberOf.get(pl.key)!.m.character)} in ${modes[pl.m].mode.toUpperCase()} (team: ${team.members.map(m => ctx.charName(m.character)).join(', ')})`
  }
  return { ctx, modes, scales, minRel, judge, build, weights, screen, proxyGain, breaksSet, value, selfTest, toUnits, label, who, close: () => judge.close() }
}
export type Engine = Awaited<ReturnType<typeof loadEngine>>
