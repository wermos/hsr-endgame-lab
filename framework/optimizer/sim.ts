/**
 * The judge: NouSR's `runTeam` on scenarios held in memory, with members' relics replaced (no scenario file is written).
 * Runs in worker threads, one Fribbels kernel per worker; one task = one team build at one enemy count.
 * Only public functions of NouSR's run API are used (loadScenarioFile, buildBattleSetup + Battle = runTeam), plus its death-risk
 * recorder and replay for the down-risk column (downrisk.ts), and its Monte Carlo option (`BattleSetup.random`) for the seeded
 * attempts the decisions are priced by (attempts.ts).
 */
import { readFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { dirname, resolve } from 'node:path'
import { Worker } from 'node:worker_threads'
import type { MessagePort } from 'node:worker_threads'
import { loadScenarioFile, parseScenario, resolveAccountPath } from '../../tools/nousr/src/scenario/load'
import { buildBattleSetup } from '../../tools/nousr/src/run/run'
import { Battle } from '../../tools/nousr/src/battle/battle'
import { DeathRiskRecorder, simulateDeathRisk, type DeathRiskTrace } from '../../tools/nousr/src/battle/deathRisk'
import { FribbelsKernel } from '../../tools/nousr/src/kernel/fribbels/fribbelsKernel'
import { memoizeKernel } from '../../tools/nousr/src/kernel/memo'
import { repoPath } from '../../tools/nousr/src/paths'
import { STAGE_DIR } from '../../tools/nousr/src/stage/stage'
import { openSimCache, type SimCache } from './simcache'
import { mergeSeeds, partCount, splitSeeds } from './seedparts'
import { applyPolicyEdits, type PolicyOverride, type Rule } from './policy-variants'
import { leaderOf } from './leader'
import { LEAD_PICK, withLead } from './player-picks'
import { optionsRead } from './cli'
import { provenance, stageFilesOf, type Provenance } from './provenance'
import type { ScanRelic, Scenario, Team } from '../../tools/nousr/src/scenario/types'
import type { ScenarioKernel } from '../../tools/nousr/src/kernel/types'
import type { BattleResult } from '../../tools/nousr/src/battle/battle'
import type { Build, Evaluation } from './search'
import type { DownRiskOptions, RunDownRisk } from './downrisk'
import type { SeedOutcome } from './value-rules'
import {
  cycleEndAV,
  PF_PRICE_BAR,
  pfPoints,
  plainAvCost,
  stageCost,
  uncappedPoints,
  type MocScore,
  type PfScore,
  type StageOutcome,
  waveClearsOf,
} from './objective'

export interface ScenarioOverrides {
  /** Enemy counts to run (replaces `enemies.counts`). */
  counts?: number[]
  /** Enemy profile name (replaces `enemies.profile`). */
  profile?: string
  cycles?: number
  /** Run on this real stage (data/stages/<id>.json) instead of the scenario's enemies; its period replaces the scenario's. */
  stage?: string
  /** With `stage`: the targeting strategy (NouSR default highest-hp). */
  targeting?: string
  /** With `stage`: Aha's Big Help on/off (NouSR default: on for a corroded stage). */
  bigHelp?: boolean
  /** With `stage`: the node's Cacophony / Finality's Axiom (`enemies.stage_buff`: MazeBuff id or name). */
  stageBuff?: string | number
  /**
   * Kit options merged into members' `kit_options` by member key (e.g. `{ pearl: { technique_target: 'sw' } }`). A
   * `technique_bondmate` among them also makes that member the run team's leader (leader.ts).
   */
  kitOptions?: Record<string, Record<string, unknown>>
  /**
   * With `stage`: a policy variant (policy-variants.ts): its rule edits applied to team `team`'s `policy` array (the edits
   * themselves are here, so the sim cache key holds the variant's content). Absent = the scenario's own policy.
   */
  policy?: PolicyOverride
  /**
   * With `stage`: player picks for the stage's events (NouSR `teams[].picks`, local fork 2026-12-15, job nemesis-pick): pick id the stage
   * declares (e.g. the Harbinger's `nemesis`) -> member key, set on team `teamId` (else the first). Absent = the mechanic's default.
   */
  picks?: Record<string, string>
  /**
   * With `stage`: every stage enemy's Max HP x this (robust.ts: small HP perturbations move kills a little in time, so a
   * gain that is only a lucky kill timing changes sign while a real one does not). 1 or absent = the stage as it is.
   */
  hpScale?: number
  /**
   * With `stage`: eidolons by member key, replacing the account's (the scenario member's `eidolon` field), e.g. `{ robin: 2 }`, to
   * price an eidolon the user does not own yet (`--eidolon robin=2`).
   */
  eidolons?: Record<string, number>
}

/** Scenario JSON text by path, read once per thread (a roster loads the same file once per node). */
const textCache = new Map<string, string>()
const readText = (p: string) => {
  let t = textCache.get(p)
  if (t === undefined) {
    t = readFileSync(p, 'utf8').replace(/^﻿/, '')
    textCache.set(p, t)
  }
  return t
}

/** A deep-frozen copy of a parsed JSON value: nothing may change it (a change throws: ES modules are strict). */
function deepFreeze<T>(v: T): T {
  if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) {
    Object.freeze(v)
    for (const x of Object.values(v as object)) deepFreeze(x)
  }
  return v
}

/**
 * The account export by path, parsed once per thread (perf-2026-12.md, 2026-12-14: re-parsing the 2 MB export was ~7% of a
 * thread's time when a worker loads many teams). Shared by every scenario loaded here, so it is deep-frozen: a load or a battle
 * that changed it would throw instead of leaking the change into the next scenario.
 */
const accountCache = new Map<string, unknown>()
const readAccountOnce = (p: string): unknown => {
  let a = accountCache.get(p)
  if (a === undefined) {
    a = deepFreeze(JSON.parse(readText(p)))
    accountCache.set(p, a)
  }
  return a
}

/**
 * `teamId` (the team the caller runs; empty or none = the first, as `findTeam`): kit options apply to that team's members only. A scenario file may hold several teams with
 * the same member key (elation / elation_emc both have `pearl`) whose option values name teammates the other team lacks.
 */
export function loadScenario(path: string, ov: ScenarioOverrides, teamId?: string): Scenario {
  let sc: Scenario
  if (ov.stage) {
    const file = resolve(path)
    const raw = JSON.parse(readText(file)) as {
      battle: Record<string, unknown>
      enemies: Record<string, unknown>
      teams: Array<{
        id?: string
        leader?: string
        picks?: Record<string, string>
        policy?: Rule[]
        members: Array<{ key: string; kit_options?: Record<string, unknown>; eidolon?: number }>
      }>
    }
    raw.enemies = {
      stage: ov.stage,
      ...(ov.targeting && { targeting: ov.targeting }),
      ...(ov.bigHelp !== undefined && { big_help: ov.bigHelp }),
      ...(ov.stageBuff !== undefined && { stage_buff: ov.stageBuff }),
    }
    for (const [key, opts] of Object.entries(ov.kitOptions ?? {})) {
      const ms = raw.teams.filter((t, n) => (teamId ? t.id === teamId : n === 0)).flatMap(t => t.members.filter(m => m.key === key))
      if (!ms.length) throw new Error(`kitOptions: no member "${key}" in ${path}`)
      for (const m of ms) m.kit_options = { ...m.kit_options, ...opts }
    }
    // A Technique Bondmate override is the overworld leader too (leader.ts: Anaxa's Technique Type follows it, AN-R2).
    const lead = leaderOf(ov.kitOptions)
    if (lead !== undefined) for (const t of raw.teams.filter((t, n) => (teamId ? t.id === teamId : n === 0))) t.leader = lead
    // Player picks (NouSR checks the member keys and that the stage asks for each pick id).
    // `lead` (player-picks.ts LEAD_PICK, the line-up order for Lushaka's first-slot buff) is not a stage pick: it reorders the team.
    const { [LEAD_PICK]: leadPick, ...stagePickOv } = ov.picks ?? {}
    if (leadPick !== undefined) {
      const ts = raw.teams.filter((t, n) => (teamId ? t.id === teamId : n === 0))
      if (!ts.length) throw new Error(`picks: no team "${teamId}" in ${path}`)
      for (const t of ts) t.members = withLead(t.members, leadPick)
    }
    if (Object.keys(stagePickOv).length) {
      const ts = raw.teams.filter((t, n) => (teamId ? t.id === teamId : n === 0))
      if (!ts.length) throw new Error(`picks: no team "${teamId}" in ${path}`)
      for (const t of ts) t.picks = { ...t.picks, ...stagePickOv }
    }
    if (ov.policy) {
      const t = ov.policy.team ? raw.teams.find(x => x.id === ov.policy!.team) : raw.teams[0]
      if (!t) throw new Error(`policy: no team "${ov.policy.team}" in ${path}`)
      try {
        t.policy = applyPolicyEdits(t.policy ?? [], ov.policy.edits)
      } catch (e) {
        throw new Error(`policy variant "${ov.policy.variant}" on ${ov.policy.team} (${path}): ${(e as Error).message}`)
      }
    }
    for (const [key, e] of Object.entries(ov.eidolons ?? {})) {
      if (!Number.isInteger(e) || e < 0 || e > 6) throw new Error(`eidolons: ${key}=${e} must be 0 to 6`)
      for (const m of raw.teams.flatMap(t => t.members.filter(x => x.key === key))) m.eidolon = e
    }
    delete raw.battle.period // the stage's period applies
    raw.battle.cycles = ov.cycles ?? 30
    sc = parseScenario(raw, { readAccount: p => readAccountOnce(resolveAccountPath(dirname(file), p)) })
  } else {
    if (ov.stageBuff !== undefined || ov.kitOptions || ov.eidolons || ov.policy || ov.picks)
      throw new Error('stageBuff / kitOptions / eidolons / policy / picks overrides need a stage override')
    sc = loadScenarioFile(path)
    if (ov.cycles) sc.battle.cycles = ov.cycles
  }
  if (ov.targeting && sc.enemies.stage) sc.enemies.stage.targeting = ov.targeting as typeof sc.enemies.stage.targeting
  if (ov.counts && !sc.enemies.stage) sc.enemies.counts = [...ov.counts]
  if (ov.profile && !sc.enemies.stage) sc.enemies.profile = ov.profile
  if (ov.hpScale !== undefined && ov.hpScale !== 1) {
    const st = sc.enemies.stage
    if (!st) throw new Error('hpScale needs a stage override')
    const f = ov.hpScale
    // A copy: the parsed stage may be shared with other scenarios of this thread.
    sc.enemies.stage = {
      ...st,
      stage: {
        ...st.stage,
        enemies: Object.fromEntries(
          Object.entries(st.stage.enemies).map(([k, e]) => [k, { ...e, profile: { ...e.profile, hp: e.profile.hp * f } }]),
        ),
      },
    }
  }
  return sc
}

/**
 * The objective: 'av' = penalised AV to clear a MoC stage (objective.ts); 'score' = a Pure Fiction / Apocalyptic Shadow node's points
 * (NouSR `stage.score`; higher is better). The damage / dpav objectives of the single-team optimizer were retired on 2026-12-26.
 */
export type Objective = 'av' | 'score'

/** The plain numbers of a stage run (objective.ts). */
export function stageOutcome(r: BattleResult): StageOutcome | undefined {
  const s = r.stage
  if (!s) return undefined
  const waveHp = s.waves.map(() => ({ left: 0, max: 0 }))
  for (const e of s.enemies) {
    const w = waveHp[e.wave - 1]
    if (w) {
      w.left += Math.max(0, e.hp)
      w.max += e.maxHp
    }
  }
  return {
    cleared: s.cleared,
    ...(s.clearedAt !== undefined && { clearedAt: s.clearedAt }),
    ...(s.clearCycle !== undefined && { cycle: s.clearCycle }),
    ...waveClearsOf(s),
    withinLimit: s.withinLimit,
    overkill: s.overkill,
    waves: s.waves.length,
    wavesCleared: s.waves.filter(w => w.clearedAt !== undefined).length,
    waveHp,
    downed: r.downed.length,
  }
}

/**
 * A run JSON's provenance (provenance.ts, review F-14): commits, the datamine commit of the periods' stage files (NouSR's
 * STAGE_DIR), the export's file name, the command line and every option the run read (cli.ts `optionsRead`, defaults
 * included) plus `extra` (effective values not read through cli.ts, e.g. pfScore / mocScore defaults per mode). Call it when
 * writing, so every option read during the run is listed.
 */
export function runProvenance(exportPath: string, stages: string[], extra: Record<string, unknown> = {}): Provenance {
  // A period prefix (its 3 nodes) or one stage id (`...-node<n>`).
  const files = stages.flatMap(p => (/-node\d+$/.test(p) ? [resolve(STAGE_DIR, `${p}.json`)] : stageFilesOf(STAGE_DIR, p)))
  return provenance({ exportPath, stageFiles: files, options: { ...optionsRead(), ...extra } })
}

export function findTeam(sc: Scenario, id: string | undefined): Team {
  const t = id === undefined || id === '' ? sc.teams[0] : sc.teams.find(x => x.id === id)
  if (!t) throw new Error(`no team "${id}" in the scenario (teams: ${sc.teams.map(x => x.id).join(', ')})`)
  return t
}

/** One team of the roster: which scenario file and team, with the command line's overrides. */
export interface TeamRef {
  scenarioPath: string
  teamId: string
  overrides: ScenarioOverrides
}

/**
 * One run: team `team` (index into the roster) with these members' relics replaced, against `count` enemies. `deathRisk`: also
 * replay the run with random enemy targets (downrisk.ts; the run's own numbers do not change; part of the sim cache key).
 */
export interface SimTask {
  id: number
  team: number
  relics: Record<string, ScanRelic[]>
  count: number
  deathRisk?: DownRiskOptions
  /**
   * Also play the run once per seed `baseSeed` .. `baseSeed + seeds - 1` with NouSR's Monte Carlo option (random enemy targets; with
   * `crits` / `allyTargets` / `allyCc` also crits, the enemies' targets of allies and enemy Imprisonment of allies), for the setting
   * check by chance (value-rules.ts). The
   * expected-value result is unchanged; part of the sim cache key.
   */
  monteCarlo?: MonteCarloTask
  /**
   * The pool's own split of a long `monteCarlo` task (`SimPool.simulate`, perf-2026-12.md): play only the seeded battles, not the
   * expected-value run (the pool merges the parts in seed order). Never set by callers; not part of the sim cache key.
   */
  seedsOnly?: true
}
export interface MonteCarloTask {
  seeds: number
  baseSeed: number
  crits: boolean
  allyTargets: boolean
  allyCc?: boolean
}
export interface SimOut {
  id: number
  total: number
  downed: number
  /** A stage run's outcome and its penalised AV (objective.ts `stageCost`, capped at the scenario's cycles). */
  /**
   * PF / AS: `points` = the game's points (capped), `max` = the node's most, `limitAV` = the node's cycle limit in AV (PF:
   * objective.ts `uncappedPoints`), `mode` = the stage mode ('pf' | 'as').
   */
  stage?: StageOutcome & { cost: number; avCost: number; points?: number; stars?: number; max?: number; limitAV?: number; mode?: string }
  /** With `SimTask.deathRisk`: the replay's summary (downrisk.ts). */
  deathRisk?: RunDownRisk
  /** With `SimTask.monteCarlo`: each seed's outcome, in seed order (a seed that throws has `error`). */
  monteCarlo?: SeedOutcome[]
  error?: string
}

/** One seeded battle's outcome (`SimTask.monteCarlo`). */
function seedOutcome(r: BattleResult, st: SeedStage): SeedOutcome {
  const o = stageOutcome(r)
  const sc = r.stage?.score
  return {
    cleared: o?.cleared ?? false,
    ...(o?.cycle !== undefined && { cycle: o.cycle }),
    ...(o?.clearedAt !== undefined && { clearedAt: o.clearedAt }),
    ...(sc && {
      points: sc.points,
      uncapped: uncappedPoints({
        points: sc.points,
        max: sc.max,
        cleared: o?.cleared ?? false,
        ...(o?.clearedAt !== undefined && { clearedAt: o.clearedAt }),
        ...(st.limitAV !== undefined && { limitAV: st.limitAV }),
      }),
    }),
    // The AV to clear; a seed that does not clear counts the window it ran to (attempt-pricing-design-2026-12.md (a): no penalties).
    ...(o && { av: o.cleared && o.clearedAt !== undefined ? o.clearedAt : st.capAV }),
    downed: r.downed.length,
  }
}
/** What a seeded attempt's value needs from its scenario: the AV the run goes to and the PF / AS limit (as `runTask`'s stage). */
interface SeedStage {
  capAV: number
  limitAV?: number
}
const seedStageOf = (sc: Scenario): SeedStage => {
  const cyc = sc.enemies.stage?.stage.cycles
  return { capAV: cycleEndAV(sc.battle.cycles), ...(cyc?.limit !== undefined && { limitAV: cycleEndAV(cyc.limit, cyc.first, cyc.later) }) }
}

/** The replay of a recorded run, summed up for downrisk.ts (NouSR deathRisk.ts `simulateDeathRisk`). */
export function downRiskOf(trace: DeathRiskTrace, o: DownRiskOptions): RunDownRisk {
  const r = simulateDeathRisk(trace, o)
  const clean = Math.round(r.noneDowned.p * r.trials)
  if (Math.abs(clean - r.noneDowned.p * r.trials) > 1e-6)
    throw new Error(`down risk: ${r.noneDowned.p} x ${r.trials} trials is not a whole number of trials`)
  return {
    trials: r.trials,
    seed: r.seed,
    bounce: r.bounce,
    clean,
    cleanLow: r.noneDowned.low,
    cleanHigh: r.noneDowned.high,
    negativeHp: trace.steps.some(s => (s.type === 'attack' || s.type === 'loss') && s.negativeHpFloor !== undefined),
    units: r.units.map(u => ({ unit: u.unit, kind: u.kind, pDowned: u.pDowned })),
    // The most frequent causes of character downs (memosprite downs do not count).
    top: r.downs
      .filter(d => r.units.some(u => u.unit === d.unit && u.kind === 'character'))
      .slice(0, 3)
      .map(d => ({ unit: d.unit, enemyName: d.enemyName, attack: d.attack, cycle: d.cycle, wave: d.wave, p: d.p })),
    notes: r.notes,
  }
}

/** One run: total damage, downed allies and, on a stage, the clear (objective.ts); with `task.deathRisk`, its replay too. */
export function runTask(sc: Scenario, team: Team, kernel: ScenarioKernel, task: SimTask): SimOut {
  const t: Team = { ...team, members: team.members.map(m => (task.relics[m.key] ? { ...m, relics: task.relics[m.key] } : m)) }
  if (task.seedsOnly) {
    try {
      if (!task.monteCarlo) throw new Error('seedsOnly: a task without monteCarlo')
      return {
        id: task.id,
        total: 0,
        downed: 0,
        monteCarlo: seededRuns(buildBattleSetup(sc, t, task.count, { kernel }), task.monteCarlo, seedStageOf(sc)),
      }
    } catch (e) {
      return { id: task.id, total: 0, downed: 0, error: (e as Error).message.replace(/\s+/g, ' ').slice(0, 400) }
    }
  }
  try {
    // = NouSR's runTeam, with the death-risk recorder attached before the battle runs when asked (it only listens).
    const setup = buildBattleSetup(sc, t, task.count, { kernel })
    const battle = new Battle(setup)
    const recorder = task.deathRisk ? new DeathRiskRecorder(battle) : undefined
    const r = battle.run()
    const o = stageOutcome(r)
    const cyc = sc.enemies.stage?.stage.cycles
    const sc0 = r.stage?.score
    return {
      id: task.id,
      total: r.totalDamage,
      downed: r.downed.length,
      ...(o && {
        stage: {
          ...o,
          cost: stageCost(o, cycleEndAV(sc.battle.cycles)),
          avCost: plainAvCost(o, cycleEndAV(sc.battle.cycles)),
          ...(sc0 && {
            points: sc0.points,
            stars: sc0.stars,
            max: sc0.max,
            mode: sc0.mode,
            ...(cyc?.limit !== undefined && { limitAV: cycleEndAV(cyc.limit, cyc.first, cyc.later) }),
          }),
        },
      }),
      ...(recorder && { deathRisk: downRiskOf(recorder.trace(), task.deathRisk!) }),
      ...(task.monteCarlo && { monteCarlo: seededRuns(setup, task.monteCarlo, seedStageOf(sc)) }),
    }
  } catch (e) {
    return { id: task.id, total: 0, downed: 0, error: (e as Error).message.replace(/\s+/g, ' ').slice(0, 400) }
  }
}

/** The seeded battles of `SimTask.monteCarlo` (NouSR `BattleSetup.random`; the setup is reused, as NouSR's runMonteCarlo does). */
function seededRuns(setup: ReturnType<typeof buildBattleSetup>, mc: MonteCarloTask, st: SeedStage): SeedOutcome[] {
  if (!(Number.isInteger(mc.seeds) && mc.seeds >= 1 && Number.isInteger(mc.baseSeed)))
    throw new Error(`monteCarlo: a whole number of seeds >= 1 and a whole base seed; got ${mc.seeds} / ${mc.baseSeed}`)
  return Array.from({ length: mc.seeds }, (_, i) => {
    try {
      return seedOutcome(
        new Battle({
          ...setup,
          random: {
            seed: mc.baseSeed + i,
            ...(mc.crits && { crits: true }),
            ...(mc.allyTargets && { allyTargets: true }),
            ...(mc.allyCc === true && { allyCc: true }),
          },
        }).run(),
        st,
      )
    } catch (e) {
      return { cleared: false, downed: 0, error: (e as Error).message.replace(/\s+/g, ' ').slice(0, 200) }
    }
  })
}

/** A run's value for the search, higher is better: points, or minus the penalised AV to clear. A run without a stage is an error. */
export function valueOf(objective: Objective, o: SimOut): number {
  if (!o.stage) throw new Error(`the ${objective} objective needs a stage run (enemies.stage or --stage)`)
  if (objective === 'score') {
    if (o.stage.points === undefined) throw new Error('the score objective needs a Pure Fiction / Apocalyptic Shadow stage')
    return stagePoints(o.stage)
  }
  return -(mocScore === 'av' ? o.stage.avCost : o.stage.cost)
}

/**
 * Which MoC number the 'av' objective uses (objective.ts `MocScore`; 2026-12-06): 'cycles' = `stageCost` (the Starward
 * objective, default; --starward), 'av' = `plainAvCost` (--upgrade / --recon). Set once per run (`setMocScore`); main thread only.
 */
let mocScore: MocScore = 'cycles'
export const setMocScore = (how: MocScore): void => {
  mocScore = how
}
export const getMocScore = (): MocScore => mocScore

/**
 * Which Pure Fiction number the 'score' objective uses (objective.ts `pfPoints`; user 2026-12-06): set once per run by the mode
 * (`setPfScore`; --starward 'expected', --upgrade / --recon 'uncapped'). Main thread only (`valueOf` runs there). AS is unaffected.
 */
let pfScore: PfScore = 'capped'
export const setPfScore = (how: PfScore): void => {
  pfScore = how
}
export const getPfScore = (): PfScore => pfScore
/** A score node's points as the objective counts them: PF under the --pf-score setting, AS as the game gives them. */
export function stagePoints(s: NonNullable<SimOut['stage']>, how: PfScore = pfScore): number {
  if (s.points === undefined) return NaN
  return s.mode === 'pf' ? pfPoints({ ...s, points: s.points }, how, PF_PRICE_BAR) : s.points
}

export interface WorkerConfig {
  role: 'sim-worker'
  teams: TeamRef[]
}

/**
 * The pool's teams, each loaded the first time a task needs it (perf-2026-12.md): a worker of a 135-team Starward pool runs a
 * few of them, and loading one (its scenario, the 2 MB export, the stage) costs ~40 ms.
 */
function lazyTeams(refs: TeamRef[]): (i: number) => { sc: Scenario; team: Team } {
  const loaded: Array<{ sc: Scenario; team: Team }> = []
  return i => {
    if (!loaded[i]) {
      const sc = loadScenario(refs[i].scenarioPath, refs[i].overrides, refs[i].teamId)
      loaded[i] = { sc, team: findTeam(sc, refs[i].teamId) }
    }
    return loaded[i]
  }
}

/** Worker side: called from the bundle's entry when it runs as a worker. */
export function workerMain(port: MessagePort, cfg: WorkerConfig): void {
  const teamAt = lazyTeams(cfg.teams)
  // Kernel answers memoized across this worker's sims (exact; NouSR src/kernel/memo.ts, perf-2026-12.md).
  const kernel = memoizeKernel(new FribbelsKernel())
  port.on('message', (tasks: SimTask[]) => port.postMessage(tasks.map(t => runTask(teamAt(t.team).sc, teamAt(t.team).team, kernel, t))))
}

interface Job {
  task: SimTask
  resolve: (o: SimOut) => void
  reject: (e: Error) => void
}

/**
 * A fixed pool of workers running `entry` (the bundle itself) with `cfg`. Results come back in task order. Calls to `run`
 * may overlap (several searches share one pool): tasks wait in one queue and each idle worker takes the next.
 */
export class SimPool {
  private workers: Worker[]
  private idle: Worker[] = []
  private queue: Job[] = []
  private current = new Map<Worker, Job>()
  private activeSince = -1
  sims = 0
  /** Wall time with at least one task running. */
  busyMs = 0

  private inline?: { teamAt: (i: number) => { sc: Scenario; team: Team }; kernel: ScenarioKernel }
  private readonly cache?: SimCache<SimOut>

  /** size 0 = run in this thread (no workers). */
  constructor(entry: URL, cfg: WorkerConfig, size = defaultWorkers()) {
    this.cache = openSimCache<SimOut>(entry, cfg.teams, {
      // Everything NouSR reads at run time besides the bundle and the scenario + export (which are in each key).
      dataDirs: [...new Set([repoPath('data'), STAGE_DIR, repoPath('schema'), repoPath('vendor/hsr-optimizer/src/data')])],
      accountOf: (p, text) => {
        const a = (JSON.parse(text.replace(/^﻿/, '')) as { account?: unknown }).account
        return typeof a === 'string' ? resolveAccountPath(dirname(p), a) : undefined
      },
    })
    this.workers = Array.from(
      { length: size },
      () => new Worker(entry, { workerData: cfg, resourceLimits: { maxYoungGenerationSizeMb: 64 } }),
    )
    for (const w of this.workers) {
      w.on('message', (r: SimOut[]) => this.done(w, () => this.current.get(w)!.resolve(r[0])))
      w.on('error', (e: Error) => this.done(w, () => this.current.get(w)?.reject(e)))
      this.idle.push(w)
    }
    if (size === 0) {
      this.inline = {
        teamAt: lazyTeams(cfg.teams),
        kernel: memoizeKernel(new FribbelsKernel()),
      }
    }
  }

  get size(): number {
    return Math.max(1, this.workers.length)
  }

  private done(w: Worker, settle: () => void): void {
    // The parts of a split Monte Carlo task count once (`splitSeeds`): the part with the expected-value run is the sim.
    const part = this.current.get(w)?.task.seedsOnly === true
    settle()
    this.current.delete(w)
    if (!part) this.sims++
    this.idle.push(w)
    if (this.current.size === 0 && this.queue.length === 0 && this.activeSince >= 0) {
      this.busyMs += performance.now() - this.activeSince
      this.activeSince = -1
    }
    this.pump()
  }

  private pump(): void {
    while (this.idle.length && this.queue.length) {
      const w = this.idle.shift()!
      const job = this.queue.shift()!
      if (this.activeSince < 0) this.activeSince = performance.now()
      this.current.set(w, job)
      w.postMessage([job.task])
    }
  }

  /** Runs tasks through the sim cache across runs (simcache.ts; off with --no-cache): hits count as sims, as if run. */
  async run(tasks: SimTask[]): Promise<SimOut[]> {
    if (!this.cache) return this.simulate(tasks)
    let simulated = 0
    const out = await this.cache.run(tasks, t => {
      simulated += t.length
      return this.simulate(t)
    })
    // Every task counts once (the simulated ones were counted as they ran), so reports match a run without the cache.
    this.sims += tasks.length - simulated
    return out
  }

  private async simulate(tasks: SimTask[]): Promise<SimOut[]> {
    if (this.inline) {
      const t0 = performance.now()
      const { teamAt, kernel } = this.inline
      const res = tasks.map(t => runTask(teamAt(t.team).sc, teamAt(t.team).team, kernel, t))
      this.sims += tasks.length
      this.busyMs += performance.now() - t0
      return res
    }
    // A Monte Carlo task runs as parts of its seeds on the workers that would otherwise wait (seedparts.ts `partCount`, `splitSeeds`),
    // merged back in seed order. Longest runs first within a call (seeded parts, then more enemies). Results still return in task order.
    const seeded = tasks.filter(t => t.monteCarlo).length
    const free = this.workers.length - this.current.size - this.queue.length - (tasks.length - seeded)
    const parts = tasks.map(t => splitSeeds(t, t.monteCarlo ? partCount(t.monteCarlo.seeds, seeded, free) : 1))
    const flat = parts.flat()
    const order = flat
      .map((_, i) => i)
      .sort((a, b) => (flat[b].monteCarlo?.seeds ?? 0) - (flat[a].monteCarlo?.seeds ?? 0) || flat[b].count - flat[a].count || a - b)
    const out = new Array<Promise<SimOut>>(flat.length)
    for (const i of order) out[i] = new Promise<SimOut>((resolve, reject) => this.queue.push({ task: flat[i], resolve, reject }))
    this.pump()
    const res = await Promise.all(out)
    let k = 0
    return parts.map(ps => mergeSeeds(res.slice(k, (k += ps.length))))
  }

  async close(): Promise<void> {
    if (this.cache && this.cache.hits + this.cache.misses > 0)
      process.stderr.write(`sim cache: ${this.cache.hits} hits (${this.cache.rechecked} re-checked), ${this.cache.misses} simulated\n`)
    await Promise.all(this.workers.map(w => w.terminate()))
  }
}

/** 8 by default (user 2026-12-26: leaves the machine usable); pass --workers 16 only when it is otherwise idle. */
export function defaultWorkers(): number {
  return Math.max(1, Math.min(8, availableParallelism() - 2))
}

/**
 * A team's result for one build: its value per enemy count (`valueOf`: damage, or minus the penalised AV), summed, downed
 * summed, first error, and the stage outcomes (one per run, for stage scenarios).
 */
export interface TeamEval {
  parts: number[]
  sum: number
  downed: number
  error?: string
  stages?: Array<SimOut['stage']>
}

/**
 * Runs team builds (team index + member relics) at each of the team's enemy counts, all in one parallel batch.
 */
export async function evaluateTeams(
  pool: SimPool,
  counts: number[][],
  builds: Array<{ team: number; relics: Record<string, ScanRelic[]> }>,
  objective: Objective,
): Promise<TeamEval[]> {
  const tasks: SimTask[] = []
  let id = 0
  for (const b of builds) for (const count of counts[b.team]) tasks.push({ id: id++, team: b.team, relics: b.relics, count })
  const res = await pool.run(tasks)
  let k = 0
  return builds.map(b => {
    const rs = res.slice(k, (k += counts[b.team].length))
    const error = rs.find(r => r.error)?.error
    const parts = error ? rs.map(() => 0) : rs.map(r => valueOf(objective, r))
    return {
      parts,
      sum: parts.reduce((t, x) => t + x, 0),
      downed: rs.reduce((t, r) => t + r.downed, 0),
      ...(error && { error }),
      ...(rs.some(r => r.stage) && { stages: rs.map(r => r.stage) }),
    }
  })
}

/** Member keys in a roster build are `<team index>/<member key>`. */
export const rosterKey = (team: number, key: string) => `${team}/${key}`
export const splitKey = (k: string): [number, string] => {
  const i = k.indexOf('/')
  return [Number(k.slice(0, i)), k.slice(i + 1)]
}

/**
 * A roster's score from its teams' values (higher is better) [D]:
 * - damage: sum over teams of (team's summed damage / the team's start damage), so each team's relative gain counts the
 *   same however large its numbers are (for one team this orders builds exactly as raw damage does);
 * - av: (summed start AV) / (summed AV) over the teams: total penalised AV to clear, as a ratio (1 = the start);
 * - score: (summed points) / (summed start points) over the teams (a roster's score is the sum of its nodes' points).
 * `baseline[t]` = team t's start `sum`.
 */
export function rosterScore(objective: Objective, sums: number[], baseline: number[]): number {
  if (objective === 'score')
    return (
      sums.reduce((t, s) => t + s, 0) /
      Math.max(
        1,
        baseline.reduce((t, b) => t + b, 0),
      )
    )
  if (objective !== 'av') return sums.reduce((t, s, i) => t + s / baseline[i], 0)
  const base = baseline.reduce((t, b) => t - b, 0),
    cur = sums.reduce((t, s) => t - s, 0)
  return base / cur
}

/**
 * The search's `evaluate` for a roster: `rosterScore` over the teams that have members in the build (teams are indexes into
 * `counts`, so several searches over different teams can share one pool and one cache). Each team is simulated only when its
 * own members' relics changed (per-team cache). `parts` lists those teams' per-run values in team order; downed and errors
 * are summed / kept over teams.
 */
export function makeRosterEvaluator(
  pool: SimPool,
  counts: number[][],
  relicOf: (uid: string) => ScanRelic,
  baseline: number[],
  objective: Objective,
  cache = new Map<string, TeamEval>(),
  /** Replaces `rosterScore` (higher is better): e.g. Starward's cycles-then-AV roster cost. Gets the teams' evals and indexes. */
  aggregate?: (evals: TeamEval[], teams: number[]) => number,
) {
  let searched = 0
  const teamPart = (b: Build, t: number) => {
    const relics: Record<string, ScanRelic[]> = {}
    const key: string[] = []
    for (const [k, slots] of Object.entries(b).sort(([a], [c]) => (a < c ? -1 : 1))) {
      const [ti, mk] = splitKey(k)
      if (ti !== t) continue
      relics[mk] = Object.values(slots).map(relicOf)
      key.push(
        `${mk}:${Object.entries(slots)
          .sort(([a], [c]) => (a < c ? -1 : 1))
          .map(([, u]) => u)
          .join(',')}`,
      )
    }
    return { key: `${t}|${key.join('|')}`, relics }
  }
  const teamsOf = (b: Build) => [...new Set(Object.keys(b).map(k => splitKey(k)[0]))].sort((x, y) => x - y)
  const evaluate = async (builds: Build[]): Promise<Evaluation[]> => {
    const parts = builds.map(b => teamsOf(b).map(t => ({ t, ...teamPart(b, t) })))
    const todo = new Map<string, { team: number; relics: Record<string, ScanRelic[]> }>()
    for (const ps of parts) for (const p of ps) if (!cache.has(p.key) && !todo.has(p.key)) todo.set(p.key, { team: p.t, relics: p.relics })
    const keys = [...todo.keys()]
    const res = await evaluateTeams(pool, counts, [...todo.values()], objective)
    keys.forEach((k, i) => cache.set(k, res[i]))
    searched += keys.length
    return parts.map(ps => {
      const es = ps.map(p => cache.get(p.key)!)
      const error = es.find(e => e.error)?.error
      return {
        score: error
          ? -Infinity
          : aggregate
            ? aggregate(
                es,
                ps.map(p => p.t),
              )
            : rosterScore(
                objective,
                es.map(e => e.sum),
                ps.map(p => baseline[p.t]),
              ),
        parts: es.flatMap(e => e.parts),
        // Aligned with parts (one stage outcome per run, none for a non-stage run): the prune rule reads NouSR's cycles here.
        ...(es.some(e => e.stages) && { stages: es.flatMap(e => e.stages ?? e.parts.map(() => undefined)) }),
        downed: es.reduce((t, e) => t + e.downed, 0),
        ...(error && { error }),
      }
    })
  }
  return { evaluate, teamSims: () => searched, teamEval: (b: Build, t: number) => cache.get(teamPart(b, t).key) }
}
