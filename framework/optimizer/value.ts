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
 * sim-derived linear proxy (core.ts `memberWeights`, averaged over the HP scales) minus the MEASURED value of any set tier the
 * placement breaks (user 2026-12-06: breaks are judged by the sim, not deprioritized; each fielded member's active bonus tiers
 * are measured once per run by relabelling one piece to an unworn set, value-rules.ts `relabelSet`), and the top `placements`
 * per mode are simulated. The proxy only orders; every value is a sim, and breaking placements are reported ("breaks X 4->2").
 * PF points: `--pf-score`, default 'uncapped' here (objective.ts `pfPoints`; relics outlive this patch's 40,000 cap); MoC:
 * `--moc-score`, default 'av' (plain AV to clear per node, `plainAvCost`; 'cycles' = the Starward roster cost with OVER_TARGET).
 * SPD-lowering placements (a touched member's character-screen SPD drops) are left out of `best` / `worth` and kept in
 * `bestSpdLowering` (CLAUDE.md OP2) unless `--allow-spd-lowering`; rules in value-rules.ts.
 *
 * `scaledJudge` (the pooled perturbed sims) is also starward.ts's benefit check.
 */
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { arg, flag, num, parseRef } from './cli'
import { keysOf, loadCtx, memberWeights, spdOrderPairs, weightLines, type Ctx } from './core'
import { barWidth, errorBar, rosterTotals, type Mode, type NodeResult } from './objective'
import { dot, parseRelic, statVec, type StatVec } from './proxy'
import { DEFAULT_MIN_REL, DEFAULT_SCALES } from './robust'
import { PLANAR_SLOTS, SLOTS, type Build } from './search'
import {
  evaluateTeams,
  getMocScore,
  SimPool,
  splitKey,
  stagePoints,
  type MonteCarloTask,
  type Objective,
  type SimOut,
  type TeamEval,
  type TeamRef,
} from './sim'
import { BASE_VARIANT, type PolicyEdit, type PolicyOverride } from './policy-variants'
import {
  attemptMatches,
  AV_PER_CYCLE,
  bestPerMode,
  bestSettingIndex,
  chanceChange,
  chanceDeltas,
  chanceFallback,
  chancePairing,
  DEFAULT_ATTEMPTS,
  DEFAULT_CHANCE_SEEDS,
  DEFAULT_NOISE_K,
  evenScales,
  expectedBankedCycles,
  median,
  minDetectable,
  nodeJitter,
  parseBankedResult,
  passes,
  pricedBonus,
  relabelSet,
  parseSettingLabel,
  relicUnits,
  runOverrides,
  sampleStats,
  setCounts,
  significantGain,
  tierLabel,
  tiersLost,
  tiersLostMany,
  topSettings,
  wilson,
  withAttempts,
  type SeedOutcome,
} from './value-rules'
import { CYCLES, DEFAULT_CANDIDATES_ABS, modeOf, OPTIMIZER_DIR } from './starward'
import { attemptVerdict, expectedBestOf, lowerIsBetter, smoothValue } from './attempts'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

// ------------------------------------------------------------------------------------------------ pooled perturbed sims

/**
 * Sims of the given entries at every enemy Max HP scale (sim.ts `hpScale`), in their own pool, cached by the members' relics.
 * Pool team index = scale-major (scale index x entries + position). `relicOf` may resolve hypothetical relics (`addRelic`).
 */
export function scaledJudge(
  entryUrl: URL,
  ctx: Ctx,
  refs: TeamRef[],
  entries: number[],
  scales: number[],
  objectiveOf: (entry: number) => Objective,
  workers?: number,
  alts: Map<number, number[]> = new Map(),
) {
  const refsP: TeamRef[] = [],
    countsP: number[][] = []
  const teamP = new Map<string, number>() // `${scale index}:${entry}` -> team index in the pool
  scales.forEach((f, si) =>
    entries.forEach(i => {
      teamP.set(`${si}:${i}`, refsP.length)
      refsP.push({ ...refs[i], overrides: { ...refs[i].overrides, hpScale: f } })
      countsP.push(ctx.entries[i].sc.enemies.counts)
    }),
  )
  const pool = new SimPool(entryUrl, { role: 'sim-worker', teams: refsP }, workers)
  const extra = new Map<string, ScanRelic>()
  const relicOf = (uid: string) => extra.get(uid) ?? ctx.relicOf(uid)
  const cache = new Map<string, TeamEval>()
  const keyOf = (b: Build, si: number, i: number) =>
    `${teamP.get(`${si}:${i}`)}|${keysOf(ctx, i)
      .map(
        k =>
          `${k}=${Object.entries(b[k])
            .sort()
            .map(([, u]) => u)
            .join(',')}`,
      )
      .join('|')}`
  const relicsOf = (b: Build, i: number) => Object.fromEntries(keysOf(ctx, i).map(k => [splitKey(k)[1], Object.values(b[k]).map(relicOf)]))
  /**
   * Node settings (ledger 66): `alts` maps an entry to the same team on the same node under other settings (their own ctx entries).
   * A build is simulated under each, and `teamEval` answers with the setting that is best for THAT build (mean over the scales
   * every candidate ran), so a relic is valued at the setting the player would pick with it.
   */
  const moved = (b: Build, from: number, to: number): Build =>
    Object.fromEntries(keysOf(ctx, from).map(k => [`${to}/${splitKey(k)[1]}`, b[k]]))
  const candidatesOf = (b: Build, i: number): Array<{ entry: number; b: Build }> => [
    { entry: i, b },
    ...(alts.get(i) ?? []).map(j => ({ entry: j, b: moved(b, i, j) })),
  ]
  const choice = new Map<string, number>()
  /**
   * The scales a node's setting is chosen on (`setChoiceScales`; default every scale). Every build of a node must be compared on
   * the SAME scales: the baselines run at every scale, a placement only at its node's own, so choosing each on whatever it ran
   * let a no-change build pick another setting than its baseline (setceiling.ts self-test, 2026-12-07: PF n1, 40 points).
   */
  let choiceAt: ((i: number) => number[]) | undefined
  const choose = (b: Build, i: number): { entry: number; b: Build } => {
    const cands = candidatesOf(b, i)
    if (cands.length === 1) return cands[0]
    const ck = keyOf(b, -1, i)
    let c = choice.get(ck)
    if (c === undefined) {
      const at = (choiceAt?.(i) ?? scales.map((_, si) => si)).filter(si => cands.every(x => cache.has(keyOf(x.b, si, x.entry))))
      c = bestSettingIndex(cands.map(x => at.map(si => cache.get(keyOf(x.b, si, x.entry))!).map(e => (e.error ? -Infinity : e.sum))))
      if (at.length) choice.set(ck, c)
    }
    return cands[c]
  }
  /** Simulates (build, entry) at the scale indexes `at` (default: every scale) unless cached; an entry's other settings too. */
  const ensure = async (reqs0: Array<{ build: Build; entry: number; at?: number[] }>): Promise<void> => {
    const reqs = reqs0.flatMap(r => candidatesOf(r.build, r.entry).map(x => ({ build: x.b, entry: x.entry, ...(r.at && { at: r.at }) })))
    for (const r of reqs0) choice.delete(keyOf(r.build, -1, r.entry)) // more scales may have been added: choose again
    const todo = new Map<string, { team: number; relics: Record<string, ScanRelic[]>; objective: Objective }>()
    for (const { build, entry, at } of reqs)
      for (const si of at ?? scales.map((_, i) => i)) {
        const key = keyOf(build, si, entry)
        if (!cache.has(key) && !todo.has(key))
          todo.set(key, { team: teamP.get(`${si}:${entry}`)!, relics: relicsOf(build, entry), objective: objectiveOf(entry) })
      }
    const byObj = new Map<Objective, string[]>()
    for (const [k, t] of todo) byObj.set(t.objective, [...(byObj.get(t.objective) ?? []), k])
    await Promise.all(
      [...byObj].map(async ([obj, ks]) => {
        const res = await evaluateTeams(
          pool,
          countsP,
          ks.map(k => todo.get(k)!),
          obj,
        )
        ks.forEach((k, n) => cache.set(k, res[n]))
      }),
    )
  }
  return {
    scales,
    pool,
    countsP,
    ensure,
    relicOf,
    teamEval: (b: Build, si: number, i: number) => {
      const c = choose(b, i)
      return cache.get(keyOf(c.b, si, c.entry))
    },
    /** The entry's own setting, never another (the proxy probes run on it). */
    rawEval: (b: Build, si: number, i: number) => cache.get(keyOf(b, si, i)),
    /** The ctx entry (setting) `teamEval` uses for this build on node entry `i`. */
    settingEntry: (b: Build, i: number) => choose(b, i).entry,
    addRelic: (r: ScanRelic) => {
      extra.set(r._uid!, r)
    },
    /** Choose every build's node setting on `f(entry)` scale indexes only (the node's own scales); forgets earlier choices. */
    setChoiceScales: (f: (i: number) => number[]) => {
      choiceAt = f
      choice.clear()
    },
    close: () => pool.close(),
  }
}
export type ScaledJudge = ReturnType<typeof scaledJudge>

// ------------------------------------------------------------------------------------------------------------- engine

interface RunJson {
  /** provenance.ts: `options` holds the run's scenario options (stage-cycles, targeting, eidolon), re-applied here (review PV-6). */
  provenance?: { options?: Record<string, unknown> }
  prefix: string
  mode: Mode
  current: string[]
  joint: Array<{
    teams: string[]
    settings: Array<{
      label: string
      stageBuff?: number
      kitOptions?: Record<string, Record<string, unknown>>
      policy?: PolicyOverride
      picks?: Record<string, string>
    }>
    best: Record<string, Record<string, string>>
  }>
  /** The policy variants the run searched (policy-variants.ts): team -> variant name -> rule edits (base = none). */
  policyVariants?: Record<string, Record<string, PolicyEdit[]>>
  vsCurrent?: { verdicts: Array<{ teams: string[]; verdict: { recommend: boolean } }> }
  /** Step (0) of the run: every setting of every team x node on current builds (label + node result at enemy HP x1). */
  settingsBase?: Array<{
    team: string
    node: number
    settings: Array<{ setting: string; result?: Record<string, unknown> & { mode?: string; cost?: number; avCost?: number } }>
  }>
  /** MoC nodes already cleared (starward.ts `--banked`): "n1" -> the team banked there. */
  banked?: Record<string, string>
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
  /** Per node: the run JSON lists it as banked (MoC `banked`) with the team fielded there. */
  banked: boolean[]
}

/** A chance-priced banked MoC node (user 2026-12-12; chance-banked-design-2026-12.md). */
export interface ChanceNode {
  /** Mode index and node index (0-based) of the node; its ctx entry. */
  mi: number
  n: number
  entry: number
  /** "MOC n1 archer_rmc (Archer, ...) [policy=n1_video]". */
  name: string
  /** The banked game Cycles Used (`--banked-result`); undefined = the event is "clears at all". */
  banked?: number
  /** Game Cycles Used banked when all R attempts fail (default banked + 1) and gap = fallback - banked (1 without a banked result). */
  fallback?: number
  gap: number
}

/** A chance-priced placement's change, as people read it (`chanceChange` + its price). */
export interface ChanceValue {
  node: string
  n: number
  p0: number
  p1: number
  diff: number
  se: number
  better: number
  worse: number
  gainCycles: number
}

/** One way to wear a relic: member `key` of mode `m` (index into engine.modes). */
export interface Placement {
  m: number
  key: string
}

export interface PlacementValue extends Placement {
  /** Objective change per scale (higher = better: points, or penalised AV saved). */
  deltas: number[]
  /** Mean change in error-bar units. */
  units: number
  /** Share of scales with a positive change. */
  posShare: number
  /** Passes the benefit check: a significant gain (mean > k x SE over the scales it ran) of >= minRel of the roster. */
  worth: boolean
  /** The mean gain passes the noise rule; an insignificant gain counts as 0 in the relic value. */
  significant?: boolean
  infeasible?: string
  /** Character-screen SPD of the members it touches, before -> after (the member, and a swap partner). */
  spd: Array<{ key: string; before: number; after: number }>
  /** Some touched member's SPD drops (CLAUDE.md OP2): left out of `best` / `worth` unless --allow-spd-lowering. */
  spdLowering: boolean
  /** Set tiers this placement breaks on the member ("breaks Sacerdos' Relived Ordeal 4->2"), '' when none. */
  breaks: string
  /** Change in downed allies at enemy HP x1 (summed over the touched nodes; negative = keeps allies alive). */
  downed: number
  /** Node settings this build plays instead of the baseline's ("plays Euphoria + ...=sw, not ...=yaoguang"), '' when none. */
  setting?: string
  /** The sim refused this build (e.g. a set module that cannot model the wearer): the first error, at enemy HP x1. */
  error?: string
  /**
   * On a chance-priced banked node: `deltas` are per-seed price samples in AV (value-rules.ts `chanceDeltas`), paired by `pairing`
   * (the node's seed set), relative to `base` (the MoC roster with the node at its chance price) for the 1% floor; `chance` = the
   * per-attempt chance before -> after. Undefined on every EV placement (deltas per HP scale, base = the mode's roster value).
   */
  pairing?: string
  base?: number[]
  chance?: ChanceValue
}

/** One comparison by attempts (`attemptCompare`; user 2026-12-25). Undefined numbers when `skipped` or `error`. */
export interface AttemptResult extends Placement {
  /** Gain in the mode's unit (MoC AV saved, PF / AS points) of the expected best of --attempts tries; positive = `to` better. */
  gain?: number
  se?: number
  /** gain and its SE in error-bar units. */
  units?: number
  seUnits?: number
  worth?: boolean
  seeds?: number
  /** Expected best of k per touched node, before -> after (MoC AV to clear, PF / AS uncapped points). */
  perNode?: Array<{ entry: string; from: number; to: number }>
  skipped?: string
  error?: string
}

export interface RelicValue {
  /** Sum over modes of max(0, best placement units). */
  units: number
  worth: boolean
  /** Per mode: the best placement (or undefined when the mode has none simulated); SPD-lowering ones only when allowed. */
  best: Array<PlacementValue | undefined>
  /** Per mode: the best SPD-lowering placement when those are left out (reported apart, not recommended until settled). */
  bestSpdLowering: Array<PlacementValue | undefined>
  all: PlacementValue[]
}

const meanVec = (vs: StatVec[]): StatVec => {
  const out: StatVec = {}
  for (const v of vs) for (const [k, x] of Object.entries(v)) out[k] = (out[k] ?? 0) + x / vs.length
  return out
}

export const SLOT_SET = (slot: string) => ((PLANAR_SLOTS as readonly string[]).includes(slot) ? 'planar' : 'cavern')

/** Loads the modes' rosters, starts the pooled perturbed judge, simulates the baselines and measures the proxy weights. */
export async function loadEngine(entryUrl: URL, files: string[], o: { log?: (s: string) => void; weights?: boolean } = {}) {
  const log = o.log ?? console.log
  const scales0 = arg('scales') ? arg('scales')!.split(',').map(Number) : [...DEFAULT_SCALES]
  // Scale 1 first: its pool block then has team index = entry index (memberWeights runs on it).
  const std = [1, ...scales0.filter(x => x !== 1)]
  // Noise rule (user 2026-12-06, value-rules.ts): a gain counts when mean > k x SE over the paired HP scales. A node whose step
  // jitter makes the smallest detectable gain exceed the 1% bar runs at `--scales-noisy` scales spread evenly over the same range.
  const noiseK = num('noise-k', DEFAULT_NOISE_K)
  const nNoisy = num('scales-noisy', 9)
  const extra =
    nNoisy > std.length ? evenScales(Math.min(...std), Math.max(...std), nNoisy).filter(x => !std.some(y => Math.abs(y - x) < 1e-9)) : []
  const scales = [...std, ...extra]
  const stdIdx = std.map((_, i) => i),
    allIdx = scales.map((_, i) => i)
  /** Scale indexes each node (ctx entry) runs at: the standard ones, or all of them for a noisy node. */
  const scaleIdxOf = new Map<number, number[]>()
  const idxOf = (i: number) => scaleIdxOf.get(i) ?? stdIdx
  const minRel = num('min-rel', DEFAULT_MIN_REL)
  const allowSpd = flag('allow-spd-lowering')
  const refs: TeamRef[] = []
  // Node settings (ledger 66): besides the run's own setting, the node's next best ones under THIS engine's scoring (--settings-top).
  const settingsTop = num('settings-top', 3)
  const alts = new Map<number, number[]>()
  const settingLabel = new Map<number, string>()
  const pending: Array<Omit<ModeCtx, 'keys' | 'objective' | 'rosterBase'> & { best?: Record<string, Record<string, string>> }> = []
  for (const file of files) {
    const run = JSON.parse(readFileSync(file, 'utf8')) as RunJson
    const mode = run.mode ?? modeOf(run.prefix)
    // Review PV-6: the run's scenario options (e.g. --eidolon robin=2), so a relic is valued on the account the run optimized.
    const runOv = runOverrides(run.provenance?.options, CYCLES[mode], file)
    if (runOv.eidolons || runOv.targeting || runOv.cycles !== CYCLES[mode])
      log(
        `  ${file.split(/[\\/]/).at(-1)}: re-applying the run's options: ${[runOv.eidolons && `eidolons ${JSON.stringify(runOv.eidolons)}`, runOv.targeting && `targeting ${runOv.targeting}`, runOv.cycles !== CYCLES[mode] && `stage cycles ${runOv.cycles}`].filter(Boolean).join(', ')}`,
      )
    const rec = run.vsCurrent?.verdicts.find(v => v.verdict.recommend)
    const j = rec
      ? run.joint.find(x => x.teams.join('|') === rec.teams.join('|'))
      : run.joint.find(x => [...x.teams].sort().join('|') === [...run.current].sort().join('|'))
    if (!j) throw new Error(`${file}: no joint result for ${rec ? 'the recommended' : 'the current'} roster`)
    const entries = j.teams.map((team, n) => {
      // The run's own --candidates first (resolved from the folder Starward runs in), then the defaults.
      const own = runOv.candidates?.map(c => resolve(OPTIMIZER_DIR, c)).find(c => parseRef(c, {}).teamId === team)
      const path = own ?? DEFAULT_CANDIDATES_ABS.find(c => parseRef(c, {}).teamId === team)
      if (!path)
        throw new Error(`no candidate scenario for team ${team}${runOv.candidates ? ` in the run's --candidates or the defaults` : ''}`)
      if (!existsSync(parseRef(path, {}).scenarioPath))
        throw new Error(`${file}: team ${team}: scenario ${parseRef(path, {}).scenarioPath} not found`)
      const s = j.settings[n]
      const stage = `${run.prefix}-node${n + 1}`
      refs.push(
        parseRef(path, {
          ...runOv,
          stage,
          ...(s.stageBuff !== undefined && { stageBuff: s.stageBuff }),
          ...(s.kitOptions && { kitOptions: s.kitOptions }),
          ...(s.policy && { policy: s.policy }),
          ...(s.picks && { picks: s.picks }),
        }),
      )
      const primary = refs.length - 1
      settingLabel.set(primary, s.label)
      const scoreOf = (r: NonNullable<NonNullable<RunJson['settingsBase']>[number]['settings'][number]['result']>): number =>
        mode === 'moc' ? -Number(getMocScore() === 'av' ? r.avCost : r.cost) : stagePoints(r as never)
      const rows = (run.settingsBase?.find(x => x.team === team && x.node === n + 1)?.settings ?? []).map(x => ({
        label: x.setting,
        score: x.result ? scoreOf(x.result) : NaN,
      }))
      for (const label of topSettings(rows, s.label, settingsTop).slice(1)) {
        const p = parseSettingLabel(label)
        // A policy variant by name (none named = base): its edits as the run recorded them. Base has edits only under the variants
        // file's `default` (policy-variants.ts); a run made before that recorded none (the scenario's own policy, no override).
        const variant = p.policy ?? BASE_VARIANT
        const edits = run.policyVariants?.[team]?.[variant]
        if (variant !== BASE_VARIANT && !edits?.length)
          throw new Error(`${file}: setting "${label}" of ${team}: no policy variant "${p.policy}" in the run's policyVariants`)
        refs.push(
          parseRef(path, {
            ...runOv,
            stage,
            ...(p.stageBuff !== undefined && { stageBuff: p.stageBuff }),
            ...(p.kitOptions && { kitOptions: p.kitOptions }),
            ...(edits?.length && { policy: { team, variant, edits } }),
            ...(p.picks && { picks: p.picks }),
          }),
        )
        alts.set(primary, [...(alts.get(primary) ?? []), refs.length - 1])
        settingLabel.set(refs.length - 1, label)
      }
      return primary
    })
    const banked = j.teams.map((team, n) => mode === 'moc' && run.banked?.[`n${n + 1}`] === team)
    pending.push({
      mode,
      prefix: run.prefix,
      file,
      teams: j.teams,
      settings: j.settings.map(s => s.label),
      build: rec ? 'recommended' : 'current',
      entries,
      banked,
      ...(rec && { best: j.best }),
    })
  }
  const ctx = loadCtx(refs)
  const build: Build = {}
  const modes: ModeCtx[] = pending.map(p => {
    const keys = p.entries.flatMap(i => keysOf(ctx, i))
    for (const k of keys) {
      const label = `${ctx.entries[splitKey(k)[0]].team.id}/${splitKey(k)[1]}`
      build[k] = { ...(p.best ? p.best[label] : ctx.original[k]) }
      for (const uid of Object.values(build[k]))
        if (!ctx.relicByUid.has(uid))
          throw new Error(`${p.file}: ${label} wears relic ${uid}, not in ${ctx.exportPath} (re-run the Starward optimizer on this export)`)
    }
    const { best: _b, ...rest } = p
    return { ...rest, keys, objective: p.mode === 'moc' ? 'av' : 'score', rosterBase: [] }
  })
  const modeOfEntry = new Map(modes.flatMap((m, mi) => m.entries.map(i => [i, mi] as const)))
  const all = ctx.entries.map(e => e.idx)
  for (const [i, js] of alts) for (const j of js) modeOfEntry.set(j, modeOfEntry.get(i)!)
  const judge = scaledJudge(
    entryUrl,
    ctx,
    refs,
    all,
    scales,
    i => modes[modeOfEntry.get(i)!].objective,
    arg('workers') === undefined ? undefined : num('workers', 0),
    alts,
  )
  const t0 = performance.now()
  const primaries = modes.flatMap(m => m.entries)
  // Baselines at every scale (extra scales too: roster values and the MoC roster cost need every node at each scale); each node
  // under its run setting and its other top settings.
  await judge.ensure(primaries.map(i => ({ build, entry: i })))
  const teamBase = (i: number) =>
    scales.map((_, si) => {
      const e = judge.teamEval(build, si, i)!
      if (e.error) throw new Error(`${ctx.entries[i].team.id}: ${e.error}`)
      return e.sum
    })
  const mocCycles = getMocScore() === 'cycles'
  /** MoC --moc-score cycles: the Starward roster cost of these node results (lower is better), as the benefit check sees it. */
  const mocRosterCost = (m: ModeCtx, b: Build, si: number) =>
    rosterTotals(
      m.entries.map((i): NodeResult => {
        const e = judge.teamEval(b, si, i)!,
          st = e.stages?.[0]
        if (e.error || !st) return { cost: Infinity, cleared: false, downed: 0 }
        return {
          cost: st.cost,
          cleared: st.cleared,
          ...(st.clearedAt !== undefined && { clearedAt: st.clearedAt }),
          ...(st.cycle !== undefined && { cycle: st.cycle }),
          ...(st.waveClears && { waveClears: st.waveClears }),
          downed: st.downed,
        }
      }),
    ).cost
  for (const m of modes) {
    m.rosterBase = scales.map((_, si) =>
      m.mode === 'moc' && mocCycles ? mocRosterCost(m, build, si) : Math.abs(m.entries.reduce((t, i) => t + teamBase(i)[si], 0)),
    )
    log(
      `${m.mode.toUpperCase()} ${m.prefix} (${m.file.split(/[\\/]/).at(-1)}): ${m.teams.map((t, n) => `n${n + 1} ${t}${m.settings[n] ? ` [${m.settings[n]}]` : ''}`).join(', ')} on ${m.build === 'recommended' ? 'the recommended build' : 'current builds'}; node values at scale 1: ${m.entries.map(i => (m.objective === 'av' ? `${(-teamBase(i)[0]).toFixed(1)} AV` : `${Math.round(teamBase(i)[0])} pts`)).join(', ')}`,
    )
  }
  // Node settings: what the baseline plays under this engine's scoring (a relic may switch it; reported per placement).
  for (const m of modes)
    m.entries.forEach((i, n) => {
      const js = alts.get(i) ?? []
      if (!js.length) return
      const pick = judge.settingEntry(build, i)
      log(
        `  settings ${m.mode.toUpperCase()} n${n + 1} ${ctx.entries[i].team.id}: ${[i, ...js].map(e => `${settingLabel.get(e) || '(default)'}${e === pick ? ' <- baseline' : ''}`).join(' | ')} (top ${settingsTop} under this run's scoring, --settings-top; the run's own first)`,
      )
    })
  // Per node: step jitter (value-rules.ts `nodeJitter` on the standard scales), the smallest gain the noise rule detects, and
  // whether the node needs the extra scales (its detectable gain is above the 1% bar of its mode's roster).
  const noiseRows: string[] = []
  for (const m of modes)
    m.entries.forEach((i, n) => {
      const v = stdIdx.map(si => teamBase(i)[si])
      const jit = nodeJitter(std, v)
      const bar = minRel * Math.abs(m.rosterBase[0])
      const md5 = minDetectable(jit, std.length, noiseK)
      const noisy = extra.length > 0 && md5 > bar
      if (noisy) scaleIdxOf.set(i, allIdx)
      const unit = m.objective === 'av' ? 'AV' : 'pts'
      noiseRows.push(
        `${m.mode.toUpperCase()} n${n + 1} ${ctx.entries[i].team.id}: jitter ${jit.toFixed(1)} ${unit}; detectable gain ${md5.toFixed(1)} ${unit} at ${std.length} scales vs the 1% bar ${bar.toFixed(1)}${noisy ? ` -> NOISY: ${scales.length} scales, detectable ${minDetectable(jit, scales.length, noiseK).toFixed(1)} ${unit}` : ''}`,
      )
    })
  // From here every build of a node (baseline, placements, set-bonus probes) picks its setting on the node's own scales, so a
  // placement and its baseline are compared like with like; the roster values are recomputed under that rule.
  judge.setChoiceScales(idxOf)
  for (const m of modes)
    m.rosterBase = scales.map((_, si) =>
      m.mode === 'moc' && mocCycles ? mocRosterCost(m, build, si) : Math.abs(m.entries.reduce((t, i) => t + teamBase(i)[si], 0)),
    )
  log(
    `  noise rule: a gain counts when mean > ${noiseK} x SE over the paired HP scales (--noise-k; user 2026-12-06), and >= ${(100 * minRel).toFixed(0)}% of the roster; noisy nodes run ${scales.length} scales (--scales-noisy):`,
  )
  for (const r of noiseRows) log(`    ${r}`)
  log(
    `  MoC counted as: ${getMocScore()} (--moc-score cycles|av; objective.ts MocScore); SPD-lowering placements ${allowSpd ? 'INCLUDED (--allow-spd-lowering)' : 'left out of the value (reported apart; --allow-spd-lowering to include)'}`,
  )
  // F-09 (review-harsh-2026-12): a node with downed allies at scale 1 is not valued (its value would be survival, not the
  // relic's stats); it is flagged instead. Downed-count changes of valued placements are reported apart.
  const downedNodes = new Map<number, string>()
  for (const m of modes)
    m.entries.forEach((i, n) => {
      const e = judge.teamEval(build, 0, i)!
      if (e.downed > 0)
        downedNodes.set(
          i,
          `${m.mode.toUpperCase()} n${n + 1} ${ctx.entries[i].team.id} (${ctx.entries[i].team.members.map(x => ctx.charName(x.character)).join(', ')}): ${e.downed} allies downed at enemy HP x1 on this build`,
        )
    })
  // Chance-priced banked MoC nodes (user 2026-12-12; chance-banked-design-2026-12.md): a node the Starward run lists as banked whose EV
  // baseline downs allies is valued by its clear chance instead of F-09 (every other node: EV pricing and F-09 as before).
  const chanceOff = flag('no-chance-pricing')
  const attempts = num('attempts', DEFAULT_ATTEMPTS)
  if (!(Number.isInteger(attempts) && attempts >= 1)) throw new Error(`--attempts takes a whole number >= 1, got ${attempts}`)
  const mcTask: MonteCarloTask = {
    seeds: num('chance-seeds', DEFAULT_CHANCE_SEEDS),
    baseSeed: num('chance-seed', 1),
    crits: true,
    allyTargets: true,
    allyCc: true,
  }
  if (!(Number.isInteger(mcTask.seeds) && mcTask.seeds >= 2 && Number.isInteger(mcTask.baseSeed)))
    throw new Error(`--chance-seeds takes a whole number >= 2 and --chance-seed a whole number; got ${mcTask.seeds} / ${mcTask.baseSeed}`)
  const bankedResult = parseBankedResult(arg('banked-result'))
  const fallbackArg = arg('chance-fallback') === undefined ? undefined : num('chance-fallback', NaN)
  for (const node of bankedResult.keys()) {
    if (!modes.some(m => m.mode === 'moc' && m.banked[node - 1]))
      throw new Error(
        `--banked-result: node ${node} is not banked in the MoC run (its JSON \`banked\`: ${
          modes
            .filter(m => m.mode === 'moc')
            .map(
              m =>
                m.banked
                  .map((b, n) => (b ? `n${n + 1} ${m.teams[n]}` : ''))
                  .filter(Boolean)
                  .join(', ') || 'none',
            )
            .join('; ') || 'no MoC run'
        })`,
      )
  }
  const chanceNodes = new Map<number, ChanceNode>()
  modes.forEach((m, mi) =>
    m.entries.forEach((i, n) => {
      if (m.mode !== 'moc' || !m.banked[n] || !downedNodes.has(i)) return
      const name = `${m.mode.toUpperCase()} n${n + 1} ${ctx.entries[i].team.id} (${ctx.entries[i].team.members.map(x => ctx.charName(x.character)).join(', ')})${m.settings[n] ? ` [${m.settings[n]}]` : ''}`
      if (chanceOff) return log(`  banked ${name}: chance pricing off (--no-chance-pricing): F-09 applies`)
      if (mocCycles)
        return log(
          `  banked ${name}: not chance-priced under --moc-score cycles (the cycles roster cost has no per-node price for a chance): F-09 applies`,
        )
      chanceNodes.set(i, {
        mi,
        n,
        entry: i,
        name,
        banked: bankedResult.get(n + 1),
        ...chanceFallback(bankedResult.get(n + 1), fallbackArg),
      })
      downedNodes.delete(i)
    }),
  )
  for (const [node, b] of bankedResult)
    if (![...chanceNodes.values()].some(c => c.n + 1 === node))
      log(
        `  --banked-result ${node}=${b}: node ${node} is not chance-priced (its EV run downs no ally${chanceOff ? ', or --no-chance-pricing' : ''}): not used`,
      )
  for (const d of downedNodes.values()) log(`  NOT VALUED (downed allies, F-09): ${d}`)
  log(
    `  baselines: ${judge.pool.sims} sims in ${((performance.now() - t0) / 1000).toFixed(0)} s on ${judge.pool.size} workers; enemy HP scales ${std.join(' / ')}${extra.length ? ` (+ ${extra.join(' / ')} on noisy nodes)` : ''}`,
  )

  const chanceCache = new Map<string, { x?: boolean[]; seeds?: SeedOutcome[]; downed: number; error?: string }>()
  const chanceStats = { runs: 0, ms: 0 }
  const chanceKey = (b: Build, i: number) =>
    `${i}|${keysOf(ctx, i)
      .map(
        k =>
          `${k}=${Object.entries(b[k])
            .sort()
            .map(([, u]) => u)
            .join(',')}`,
      )
      .join('|')}`
  if (scales[0] !== 1) throw new Error('value engine: scale 1 must be the first scale (the chance runs use its pool block)')
  /**
   * Seeded runs (sim.ts `SimTask.monteCarlo`, `mcTask`: the same seeds for every build) of chance nodes on the given builds, at the stage's
   * own HP (pool block of scale 1: team index = entry), through the pool and the sim cache; each seed scored by `attemptMatches`.
   */
  const chanceRuns = async (items: Array<{ b: Build; i: number }>) => {
    const todo = new Map<string, { b: Build; i: number }>()
    for (const it of items) {
      const k = chanceKey(it.b, it.i)
      if (!chanceCache.has(k)) todo.set(k, it)
    }
    if (todo.size) {
      const t = performance.now(),
        list = [...todo]
      const res: SimOut[] = await judge.pool.run(
        list.map(([, x], id) => {
          const cs = judge.countsP[x.i]
          if (cs.length !== 1)
            throw new Error(`chance-priced node: ${ctx.entries[x.i].team.id} runs ${cs.length} enemy counts, a stage node runs one`)
          return {
            id,
            team: x.i,
            relics: Object.fromEntries(keysOf(ctx, x.i).map(k => [splitKey(k)[1], Object.values(x.b[k]).map(judge.relicOf)])),
            count: cs[0],
            monteCarlo: mcTask,
          }
        }),
      )
      list.forEach(([k, x], n) => {
        const r = res[n],
          c = chanceNodes.get(x.i)!
        const err =
          r.error ??
          r.monteCarlo?.find(s => s.error !== undefined)?.error ??
          (r.monteCarlo?.length === mcTask.seeds ? undefined : `${r.monteCarlo?.length ?? 0} seeded runs back, ${mcTask.seeds} asked`)
        chanceCache.set(
          k,
          err !== undefined
            ? { downed: 0, error: err }
            : { x: r.monteCarlo!.map(s => attemptMatches(s, c.banked)), seeds: r.monteCarlo!, downed: r.downed },
        )
      })
      chanceStats.runs += list.length
      chanceStats.ms += performance.now() - t
    }
    return items.map(it => chanceCache.get(chanceKey(it.b, it.i))!)
  }
  /** The baseline's seeded runs of chance node `i` on the current `build` (fail fast: the node can't be priced without them). */
  const chanceBase = async (i: number) => {
    const r = (await chanceRuns([{ b: build, i }]))[0]
    if (r.error !== undefined) throw new Error(`chance-priced ${chanceNodes.get(i)!.name}: the baseline's seeded runs failed: ${r.error}`)
    return r as Required<typeof r>
  }
  /** Expected banked game cycles after R attempts at per-attempt chance p (without a banked result: over the median clear of the baseline's seeds). */
  const expectedOf = (c: ChanceNode, p: number, seeds: SeedOutcome[]) => {
    const w = c.banked ?? (median(seeds.filter(s => s.cleared).map(s => s.cycle! - 1)) || 0)
    return expectedBankedCycles(p, attempts, w, w + c.gap)
  }
  /** The MoC roster value at enemy HP x1 with every chance node at its chance price (AV_PER_CYCLE x expected cycles): the 1% floor of chance placements. */
  const chanceRosterBase = async (mi: number) => {
    let t = 0
    for (const i of modes[mi].entries) {
      const c = chanceNodes.get(i)
      if (!c) {
        t += Math.abs(judge.teamEval(build, 0, i)!.sum)
        continue
      }
      const r = await chanceBase(i)
      t += AV_PER_CYCLE * expectedOf(c, r.x.filter(Boolean).length / r.x.length, r.seeds)
    }
    return t
  }
  const pct = (x: number) => `${(100 * x).toFixed(1)}%`
  /** The CHANCE-PRICED line of a node on the current build (reports: engine header, recon / upgrade / farm / set ceiling). */
  const chanceLine = async (c: ChanceNode): Promise<string> => {
    const r = await chanceBase(c.entry),
      k = r.x.filter(Boolean).length,
      n = r.x.length,
      p = k / n,
      w = wilson(k, n)
    const event =
      c.banked !== undefined
        ? `clears in <= ${c.banked} Cycles Used, the banked result (--banked-result)`
        : 'clears at all (no --banked-result given)'
    const ev = judge.rawEval(build, 0, c.entry)! // the banked setting's own EV run (the chance runs play it, never another setting)
    const e = expectedOf(c, p, r.seeds)
    return (
      `${c.name}: banked; its EV run at enemy HP x1 (the banked setting) downs ${ev.downed} allies${ev.stages?.[0]?.cleared ? '' : ' and does not clear'}, so it is priced by its clear chance (user 2026-12-12). ` +
      `Per attempt P(${event}) = ${pct(p)} (${k}/${n} seeds, 95% ${pct(w.low)}-${pct(w.high)}); with ${attempts} attempts (--attempts) ${pct(withAttempts(p, attempts))}; ` +
      (c.banked !== undefined
        ? `expected banked ${e.toFixed(2)} cycles (fallback ${c.fallback} cycles when all ${attempts} fail = banked + ${c.gap}, --chance-fallback)`
        : `expected ${(c.gap * (1 - withAttempts(p, attempts))).toFixed(2)} cycles over a clear (fallback = one cycle more than a clear)`) +
      `; a placement's gain = ${AV_PER_CYCLE} AV x ${c.gap} cycle(s) x the change in the chance with ${attempts} attempts, paired over seeds ${mcTask.baseSeed}..${mcTask.baseSeed + mcTask.seeds - 1} (enemy targets, crits, the enemies' targets of allies and their Imprisonment of allies drawn; --chance-seeds)`
    )
  }
  const chanceLines: string[] = []
  if (chanceNodes.size) {
    const tc = performance.now()
    await chanceRuns([...chanceNodes.keys()].map(i => ({ b: build, i })))
    for (const c of chanceNodes.values()) {
      const l = await chanceLine(c)
      chanceLines.push(l)
      log(`  CHANCE-PRICED: ${l}`)
    }
    log(
      `  chance baselines: ${chanceNodes.size} node(s) x ${mcTask.seeds} seeded runs in ${((performance.now() - tc) / 1000).toFixed(1)} s on ${judge.pool.size} workers (one placement on a chance node costs about the same)`,
    )
  }

  // Proxy weights (placement screen only), per mode on its build, at scale 1.
  // Proxy weights (placement screen only), per mode on its build, measured at EVERY HP scale and averaged: a finite difference
  // on a step-function objective is noisy (a bump can move one kill); the mean over the perturbed stages is steadier.
  const weights: Record<string, StatVec> = {}
  if (o.weights !== false) {
    const tw = performance.now(),
      s0 = judge.pool.sims
    const E = ctx.entries.length
    // Every (mode, scale) at once (the third speed pass, 2026-12-25: one barrier instead of one per scale); averaged in scale order.
    const all = await Promise.all(
      modes.map(m =>
        Promise.all(
          std.map((_, si) => {
            // The pool's block for scale si: team index si x E + entry (scaledJudge's layout with every entry, in order).
            const view = {
              run: (tasks: Array<{ team: number }>) => judge.pool.run(tasks.map(t => ({ ...t, team: si * E + t.team })) as never),
            } as unknown as SimPool
            const base = new Map(m.entries.map(i => [i, judge.rawEval(build, si, i)!])) // the probes run on the entry's own setting
            return memberWeights(ctx, view, judge.countsP, m.objective, m.keys, build, base)
          }),
        ),
      ),
    )
    for (const [mi, m] of modes.entries()) {
      const per: Array<Record<string, StatVec>> = []
      for (let si = 0; si < std.length; si++) {
        const w = all[mi][si]
        per.push(w.weights)
        if (si === std.length - 1 && flag('show-weights')) {
          const avg = { ...w, weights: Object.fromEntries(m.keys.map(k => [k, meanVec(per.map(x => x[k]))])) }
          for (const l of weightLines(
            avg,
            m.keys,
            () => m.rosterBase[0],
            k => `${m.mode}:${ctx.entries[splitKey(k)[0]].team.id}/${splitKey(k)[1]}`,
          ))
            log(`    ${l}`)
        }
      }
      for (const k of m.keys) weights[k] = meanVec(per.map(x => x[k]))
    }
    log(
      `  proxy weights (placement screen; mean over the ${std.length} standard HP scales): ${judge.pool.sims - s0} probe sims in ${((performance.now() - tw) / 1000).toFixed(0)} s`,
    )
  }

  // SPD with hypothetical relics (character screen, Fribbels' basic stats), cached.
  const spdCache = new Map<string, number>()
  const spdOf = (k: string, slots: Record<string, string>) => {
    const uids = SLOTS.map(s => slots[s]).filter((u): u is string => !!u) // an empty slot contributes nothing
    const ck = `${k}|${uids.join(',')}`
    let v = spdCache.get(ck)
    if (v === undefined) {
      v = (
        ctx.kernel.basicStats(ctx.units.get(k)!, { source: ctx.source, relics: uids.map(judge.relicOf) } as never) as unknown as Record<
          string,
          number
        >
      ).SPD
      spdCache.set(ck, v)
    }
    return v
  }
  const orderPairs = modes.map(m => spdOrderPairs(ctx, m.keys))
  const barOf = (m: ModeCtx, k: string) => {
    const e = splitKey(k)[0]
    const n = m.entries.indexOf(e)
    return barWidth(errorBar(m.mode, ctx.entries[e].team.id, n >= 0 ? n + 1 : undefined))
  }
  const vecCache = new Map<string, StatVec>()
  const vecOf = (r: ScanRelic) => {
    let v = vecCache.get(r._uid!)
    if (!v) {
      v = statVec(parseRelic(ctx.source, r))
      vecCache.set(r._uid!, v)
    }
    return v
  }
  /** Objective-unit change -> error-bar units (scale-1 roster value for PF / AS). */
  const toUnits = (m: ModeCtx, k: string, d: number) => (m.mode === 'moc' ? d / 100 : d / Math.max(1, m.rosterBase[0])) / barOf(m, k)

  /**
   * The mode's build with `relic` on member `key` (swap if the relic's original is worn by another member), and the entries it touches.
   * `also`: more pieces the same member wears at once, each in its own slot (a set relabel, setceiling.ts); no swap for them.
   */
  const placed = (m: ModeCtx, key: string, relic: ScanRelic, origUid?: string, also: ScanRelic[] = []): { b: Build; touched: number[] } => {
    const slot = relic.slot
    const b: Build = Object.fromEntries(m.keys.map(k => [k, { ...build[k] }]))
    const touched = new Set([splitKey(key)[0]])
    const holder = origUid ? m.keys.find(k => build[k][slot] === origUid) : undefined
    // The swap rule: the holder takes the member's piece; a member with nothing in the slot leaves the holder's slot empty (the game).
    if (holder && holder !== key) {
      if (build[key][slot] !== undefined) b[holder][slot] = build[key][slot]
      else delete b[holder][slot]
      touched.add(splitKey(holder)[0])
    }
    b[key][slot] = relic._uid!
    const slotsUsed = [slot, ...also.map(r => r.slot)]
    if (new Set(slotsUsed).size !== slotsUsed.length) throw new Error(`placed: two pieces for one slot on ${key} (${slotsUsed.join(', ')})`)
    for (const r of also) b[key][r.slot] = r._uid!
    return { b, touched: [...touched] }
  }
  // ---- Set bonuses, measured by sim (user 2026-12-06: breaking a set is judged, not excluded). Per mode, fielded member and active
  // bonus tier: one piece of the set relabelled to a set of the same kind the member does not wear (value-rules.ts `relabelSet`:
  // stats identical, only the tier drops 4->2, 2->0, planar 2->0), simulated at every HP scale; value = build - relabelled build.
  const setOfUid = (uid: string) => {
    const r = judge.relicOf(uid)
    return r.name ?? r.set_id
  }
  // An empty slot (e.g. a character wearing no Planar Sphere) is its own one-piece pseudo-set: it never forms or breaks a tier.
  const setOfSlot = (uid: string | undefined, slot: string) => (uid ? setOfUid(uid) : `\u0000empty:${slot}`)
  const kindSlots = (planar: boolean) => SLOTS.filter(s => (SLOT_SET(s) === 'planar') === planar)
  const setIds = { cavern: new Map<string, string>(), planar: new Map<string, string>() }
  for (const r of ctx.exp.relics) if (r.name) setIds[SLOT_SET(r.slot) as 'cavern' | 'planar'].set(r.name, r.set_id)
  const bonus = new Map<
    string,
    { units: number; priced: number; deltas: number[]; label: string; base: number[]; relabelled: number[]; clone: string }
  >() // `${mode}|${key}|${set}`
  {
    const tb = performance.now(),
      s0 = judge.pool.sims
    const reqs: Array<{ build: Build; entry: number; at?: number[] }> = []
    const todo: Array<{ mi: number; k: string; set: string; label: string; b: Build }> = []
    modes.forEach((m, mi) =>
      m.keys.forEach(k => {
        for (const planar of [false, true]) {
          const slots = kindSlots(planar),
            sets = slots.map(s => setOfSlot(build[k][s], s))
          for (const set of setCounts(sets).keys()) {
            if (set.startsWith('\u0000empty:')) continue
            const lost = tiersLost(sets, sets.indexOf(set), '\u0000none', planar)
            if (!lost.length) continue
            const free = [...setIds[planar ? 'planar' : 'cavern']]
              .filter(([name]) => !sets.includes(name))
              .sort((a, b) => Number(a[1]) - Number(b[1]))[0]
            if (!free) throw new Error(`no ${planar ? 'planar' : 'cavern'} set outside ${k}'s build to relabel with`)
            const slot = slots[sets.indexOf(set)]
            const clone = relabelSet(judge.relicOf(build[k][slot]), free[1], free[0], `setx:${mi}:${k}:${set}`)
            judge.addRelic(clone)
            const b: Build = Object.fromEntries(m.keys.map(x => [x, { ...build[x] }]))
            b[k][slot] = clone._uid!
            reqs.push({ build: b, entry: splitKey(k)[0], at: idxOf(splitKey(k)[0]) })
            todo.push({ mi, k, set, label: `${set} ${tierLabel(lost[0], planar)}`, b })
          }
        }
      }),
    )
    await judge.ensure(reqs)
    for (const t of todo) {
      const m = modes[t.mi],
        i = splitKey(t.k)[0],
        at = idxOf(i)
      const deltas = scales.map((_, si) =>
        !at.includes(si)
          ? NaN
          : m.mode === 'moc' && mocCycles
            ? mocRosterCost(m, t.b, si) - mocRosterCost(m, build, si)
            : judge.teamEval(build, si, i)!.sum - judge.teamEval(t.b, si, i)!.sum,
      )
      const units = toUnits(m, t.k, sampleStats(deltas).mean)
      bonus.set(`${t.mi}|${t.k}|${t.set}`, {
        units,
        priced: pricedBonus(deltas, units, noiseK),
        deltas,
        label: t.label,
        base: scales.map((_, si) => (at.includes(si) ? judge.teamEval(build, si, i)!.sum : NaN)),
        relabelled: scales.map((_, si) => (at.includes(si) ? judge.teamEval(t.b, si, i)!.sum : NaN)),
        clone: `${t.b[t.k][Object.keys(t.b[t.k]).find(sl => t.b[t.k][sl].startsWith('setx:'))!]}`,
      })
    }
    log(
      `  set bonuses measured (one piece relabelled to an unworn set; ${std.length} HP scales, ${scales.length} on noisy nodes): ${judge.pool.sims - s0} sims in ${((performance.now() - tb) / 1000).toFixed(0)} s`,
    )
    modes.forEach((m, mi) =>
      m.keys.forEach(k => {
        const xs = [...bonus]
          .filter(([key]) => key.startsWith(`${mi}|${k}|`))
          .map(
            ([, v]) =>
              `${v.label.replace(/ (\d)->(\d)$/, ' $1-piece')} worth ${v.units.toFixed(2)} bars${v.priced !== v.units && Math.abs(v.units) >= 0.005 ? ` (a gain from breaking that fails the noise rule: priced ${v.priced.toFixed(2)})` : ''}`,
          )
        if (xs.length) log(`    ${ctx.charName(ctx.memberOf.get(k)!.m.character)} ${m.mode.toUpperCase()}: ${xs.join(', ')}`)
      }),
    )
  }
  /**
   * Set tiers `relic` (with `also`: more pieces on the same member at once) would break on `key` in mode `mi`, and their measured
   * value (error-bar units; may be negative).
   */
  const breakCost = (mi: number, key: string, relic: ScanRelic, also: ScanRelic[] = []): { cost: number; label: string } => {
    const lost = [false, true].flatMap(planar => {
      const rs = [relic, ...also].filter(r => (SLOT_SET(r.slot) === 'planar') === planar)
      if (!rs.length) return []
      const slots = kindSlots(planar),
        sets = slots.map(s => setOfSlot(build[key][s], s))
      return (
        rs.length === 1
          ? tiersLost(sets, slots.indexOf(rs[0].slot as never), rs[0].name ?? rs[0].set_id, planar)
          : tiersLostMany(sets, new Map(rs.map(r => [slots.indexOf(r.slot as never), r.name ?? r.set_id])), planar)
      ).map(l => ({ ...l, planar }))
    })
    return {
      cost: lost.reduce((t, l) => t + (bonus.get(`${mi}|${key}|${l.set}`)?.priced ?? 0), 0),
      label: lost.map(l => `breaks ${l.set} ${tierLabel(l, l.planar)}`).join(', '),
    }
  }
  /** Proxy gain of `relic` on `key` in error-bar units (stats only; set bonuses priced by `breakCost`). */
  /** The stat vector of the piece `key` wears in `slot`; an empty slot (no piece equipped) is all zeros. */
  const wornVec = (key: string, slot: string): Record<string, number> => (build[key][slot] ? vecOf(judge.relicOf(build[key][slot])) : {})
  const proxyGain = (m: ModeCtx, key: string, relic: ScanRelic) => {
    const w = weights[key] ?? {}
    // The worn piece may be a hypothetical one (sequential valuation, `setBase`): read it through the judge.
    return toUnits(m, key, dot(w, vecOf(relic)) - dot(w, wornVec(key, relic.slot)))
  }
  /** The screen's score: stat proxy minus the measured value of any set tier the placement breaks. */
  const screenScore = (mi: number, key: string, relic: ScanRelic) => proxyGain(modes[mi], key, relic) - breakCost(mi, key, relic).cost
  /**
   * Cheap screen test: does `relic` carry less flat SPD than the piece `key` wears (main stat + lines; set SPD% changes are not
   * seen here, the full valuation measures the character screen)?
   */
  const lowersSpd = (key: string, relic: ScanRelic) => (vecOf(relic).SPD ?? 0) < (wornVec(key, relic.slot).SPD ?? 0) - 1e-9
  /** Top `p` placements per mode for `relic` by `screenScore` (breaks priced, not deprioritized; SPD-lowering last unless allowed). */
  const screen = (relic: ScanRelic, p: number): Placement[] =>
    modes.flatMap((m, mi) =>
      m.keys
        .map(k => ({ m: mi, key: k, low: !allowSpd && lowersSpd(k, relic), g: screenScore(mi, k, relic) }))
        .sort((a, b) => Number(a.low) - Number(b.low) || b.g - a.g)
        .slice(0, p)
        .map(({ m, key }) => ({ m, key })),
    )
  /** Per mode the top SPD-lowering placement by `screenScore`, to report what is left out (CLAUDE.md OP2). */
  const screenLowering = (relic: ScanRelic): Placement[] =>
    modes.flatMap((m, mi) =>
      m.keys
        .filter(k => lowersSpd(k, relic))
        .map(k => ({ m: mi, key: k, g: screenScore(mi, k, relic) }))
        .sort((a, b) => b.g - a.g)
        .slice(0, 1)
        .map(({ m, key }) => ({ m, key })),
    )

  /**
   * Values of relics on given placements (all simulated in one batch). `origUid` = the export relic a hypothetical relic is a
   * levelled copy of (for the swap rule). `also` = more pieces the same member wears with it (a set relabel, setceiling.ts).
   */
  const value = async (
    items: Array<{ relic: ScanRelic; origUid?: string; placements: Placement[]; also?: ScanRelic[] }>,
  ): Promise<RelicValue[]> => {
    const reqs: Array<{ build: Build; entry: number; at?: number[] }> = []
    const chanceReqs: Array<{ b: Build; i: number }> = []
    const plan = items.map(it => {
      judge.addRelic(it.relic)
      for (const r of it.also ?? []) judge.addRelic(r)
      return it.placements.map(pl => {
        const m = modes[pl.m]
        const { b, touched } = placed(m, pl.key, it.relic, it.origUid, it.also)
        const bad = orderPairs[pl.m].find(
          ([slow, fast]) => touched.includes(splitKey(slow)[0]) && spdOf(slow, b[slow]) >= spdOf(fast, b[fast]),
        )
        // The placement runs at the union of its touched nodes' scales (all of them when a touched node is noisy).
        const at = [...new Set(touched.flatMap(idxOf))].sort((x, y) => x - y)
        // A chance-priced node (design point 7): valued by seeded runs when the placement touches it alone; a swap with another node is not valued.
        const chanceAt = touched.find(i => chanceNodes.has(i))
        if (!bad && !touched.some(i => downedNodes.has(i)) && chanceAt === undefined)
          for (const i of touched) reqs.push({ build: b, entry: i, at })
        if (!bad && !touched.some(i => downedNodes.has(i)) && chanceAt !== undefined && touched.length === 1)
          chanceReqs.push({ b, i: chanceAt }, { b: build, i: chanceAt })
        const spd = m.keys
          .filter(k => SLOTS.some(sl => b[k][sl] !== build[k][sl]))
          .map(k => ({ key: k, before: spdOf(k, build[k]), after: spdOf(k, b[k]) }))
        return { pl, b, touched, bad, spd, relic: it.relic, also: it.also ?? [], at, chanceAt }
      })
    })
    await judge.ensure(reqs)
    await chanceRuns(chanceReqs)
    const chanceBaseOf = new Map<number, number>() // mode -> the MoC roster value with chance nodes at their chance price
    for (const mi of new Set(
      plan
        .flat()
        .filter(x => x.chanceAt !== undefined)
        .map(x => x.pl.m),
    ))
      chanceBaseOf.set(mi, await chanceRosterBase(mi))
    const chanceBases = new Map<number, Awaited<ReturnType<typeof chanceBase>>>()
    for (const i of new Set(chanceReqs.map(x => x.i))) chanceBases.set(i, await chanceBase(i))
    return plan.map(ps => {
      const all: PlacementValue[] = ps.map(({ pl, b, touched, bad, spd, relic, also, at, chanceAt }) => {
        const m = modes[pl.m]
        const spdLowering = spd.some(x => x.after < x.before - 1e-9)
        const breaks = breakCost(pl.m, pl.key, relic, also).label
        const off = touched.find(i => downedNodes.has(i))
        if (off !== undefined)
          return {
            ...pl,
            deltas: scales.map(() => 0),
            units: 0,
            posShare: 0,
            worth: false,
            spd,
            spdLowering,
            breaks,
            downed: 0,
            infeasible: `not valued: ${downedNodes.get(off)}`,
          }
        if (bad)
          return {
            ...pl,
            deltas: scales.map(() => 0),
            units: 0,
            posShare: 0,
            worth: false,
            spd,
            spdLowering,
            breaks,
            downed: 0,
            infeasible: `${ctx.charName(ctx.memberOf.get(bad[0])!.m.character)} would not stay slower than ${ctx.charName(ctx.memberOf.get(bad[1])!.m.character)}`,
          }
        if (chanceAt !== undefined) {
          const c = chanceNodes.get(chanceAt)!
          if (touched.length > 1)
            return {
              ...pl,
              deltas: scales.map(() => 0),
              units: 0,
              posShare: 0,
              worth: false,
              spd,
              spdLowering,
              breaks,
              downed: 0,
              infeasible: `not valued: a swap between the chance-priced banked node ${c.name} and another node (chance-banked-design-2026-12.md point 7)`,
            }
          const r0 = chanceBases.get(chanceAt)!,
            r1 = chanceCache.get(chanceKey(b, chanceAt))!
          const pairing = chancePairing(chanceAt, mcTask.baseSeed, mcTask.seeds),
            base = Array<number>(mcTask.seeds).fill(chanceBaseOf.get(pl.m)!)
          if (r1.error !== undefined)
            return {
              ...pl,
              deltas: Array<number>(mcTask.seeds).fill(-Infinity),
              units: -Infinity,
              posShare: 0,
              worth: false,
              significant: false,
              spd,
              spdLowering,
              breaks,
              downed: 0,
              error: r1.error,
              pairing,
              base,
            }
          const deltas = chanceDeltas(r0.x, r1.x!, attempts, c.gap)
          const ch = chanceChange(r0.x, r1.x!)
          const mean = sampleStats(deltas).mean
          return {
            ...pl,
            setting: '',
            deltas,
            units: toUnits(m, pl.key, mean),
            posShare: ch.better / ch.n,
            worth: passes(deltas, base, minRel, noiseK),
            significant: significantGain(deltas, noiseK),
            spd,
            spdLowering,
            breaks,
            downed: r1.downed - r0.downed,
            pairing,
            base,
            chance: { node: c.name, ...ch, gainCycles: mean / AV_PER_CYCLE },
          }
        }
        const deltas = scales.map((_, si) =>
          !at.includes(si)
            ? NaN
            : m.mode === 'moc' && mocCycles
              ? mocRosterCost(m, build, si) - mocRosterCost(m, b, si)
              : touched.reduce((t, i) => {
                  const e = judge.teamEval(b, si, i)!,
                    e0 = judge.teamEval(build, si, i)!
                  return t + (e.error ? -Infinity : e.sum - e0.sum)
                }, 0),
        )
        const { n, mean } = sampleStats(deltas)
        const setting = touched
          .map(i => [judge.settingEntry(build, i), judge.settingEntry(b, i)])
          .filter(([x, y]) => x !== y)
          .map(([x, y]) => `plays ${settingLabel.get(y) || '(default)'}, not ${settingLabel.get(x) || '(default)'}`)
          .join('; ')
        const error = touched.map(i => judge.teamEval(b, 0, i)?.error).find(Boolean)
        return {
          ...pl,
          ...(error && { error }),
          setting,
          deltas,
          units: Number.isFinite(mean) ? toUnits(m, pl.key, mean) : -Infinity,
          posShare: deltas.filter(d => d > 0).length / n,
          worth: passes(deltas, m.rosterBase, minRel, noiseK),
          significant: significantGain(deltas, noiseK),
          spd,
          spdLowering,
          breaks,
          downed: touched.reduce((t, i) => t + (judge.teamEval(b, 0, i)!.downed - judge.teamEval(build, 0, i)!.downed), 0),
        }
      })
      const best = bestPerMode(all, modes.length, allowSpd)
      const bestSpdLowering = allowSpd
        ? modes.map(() => undefined)
        : bestPerMode(
            all.filter(v => v.spdLowering),
            modes.length,
            true,
          )
      return {
        units: relicUnits(best),
        worth: all.some(v => v.worth && !v.infeasible && (allowSpd || !v.spdLowering)),
        best,
        bestSpdLowering,
        all,
      }
    })
  }
  /**
   * Zero point: a copy (new uid) of each member's worn piece in `slot`, put back on that member, must change nothing at any
   * scale (the sims are deterministic). Returns the largest |change| (0 expected).
   */
  const selfTest = async (slot = 'Head'): Promise<number> => {
    const items = modes.flatMap((m, mi) =>
      m.keys
        .filter(k => !!build[k][slot])
        .map(k => ({ relic: { ...ctx.relicOf(build[k][slot]), _uid: `self:${k}:${slot}` } as ScanRelic, placements: [{ m: mi, key: k }] })),
    )
    const v = await value(items)
    return Math.max(...v.flatMap(x => x.all.flatMap(p => p.deltas.filter(d => !Number.isNaN(d)).map(Math.abs))))
  }
  /**
   * Sequential valuation (F-10, review-harsh-2026-12): wear `relic` on `key` in mode `mi` as the new baseline (re-simulated at
   * every scale; the mode's roster value updated), so substitutes are valued against it. Returns the function that restores it.
   * Proxy weights and set-bonus values stay as measured on the original build (they only order the screen).
   */
  const setBase = async (mi: number, key: string, relic: ScanRelic, origUid?: string): Promise<() => void> => {
    const m = modes[mi],
      slot = relic.slot,
      old = build[key][slot],
      oldBase = m.rosterBase
    const holder = origUid ? m.keys.find(k => k !== key && build[k][slot] === origUid) : undefined
    judge.addRelic(relic)
    // One relic per member slot: the holder takes the replaced piece (its slot goes empty when the member wore nothing there).
    const put = (k: string, uid: string | undefined) => {
      if (uid !== undefined) build[k][slot] = uid
      else delete build[k][slot]
    }
    if (holder) put(holder, old)
    build[key][slot] = relic._uid!
    await judge.ensure(m.entries.map(i => ({ build, entry: i })))
    m.rosterBase = scales.map((_, si) =>
      m.mode === 'moc' && mocCycles
        ? mocRosterCost(m, build, si)
        : Math.abs(m.entries.reduce((t, i) => t + judge.teamEval(build, si, i)!.sum, 0)),
    )
    return () => {
      put(key, old)
      if (holder) build[holder][slot] = origUid!
      m.rosterBase = oldBase
    }
  }
  // ---- By attempts (user 2026-12-25, option (a) of attempt-pricing-design-2026-12.md): the top candidates of a run compared on seeded
  // attempts (the chance task's seeds: crits, enemy targets, allies' targets and Imprisonment drawn) in the engine's smooth measure:
  // MoC AV to clear, a failed attempt counting the window, PF / AS uncapped points, expected best of --attempts tries (attempts.ts). Each attempt runs the node's own
  // setting (the EV judge may pick another setting per build; noted per result).
  const attemptCache = new Map<string, SeedOutcome[] | { error: string }>()
  const attemptStats = { runs: 0, ms: 0 }
  /** Seeded runs of entries on builds (scale-1 pool block, team index = entry), cached by the entry's relics. */
  const attemptRuns = async (items: Array<{ b: Build; i: number }>): Promise<Array<SeedOutcome[] | { error: string }>> => {
    const todo = new Map<string, { b: Build; i: number }>()
    for (const it of items) {
      const k = chanceKey(it.b, it.i)
      if (!attemptCache.has(k)) todo.set(k, it)
    }
    if (todo.size) {
      const t = performance.now(),
        list = [...todo]
      const res: SimOut[] = await judge.pool.run(
        list.map(([, x], id) => {
          const cs = judge.countsP[x.i]
          if (cs.length !== 1)
            throw new Error(`by attempts: ${ctx.entries[x.i].team.id} runs ${cs.length} enemy counts, a stage node runs one`)
          return {
            id,
            team: x.i,
            relics: Object.fromEntries(keysOf(ctx, x.i).map(k => [splitKey(k)[1], Object.values(x.b[k]).map(judge.relicOf)])),
            count: cs[0],
            monteCarlo: mcTask,
          }
        }),
      )
      list.forEach(([k], n) => {
        const r = res[n]
        const err =
          r.error ??
          r.monteCarlo?.find(x => x.error !== undefined)?.error ??
          (r.monteCarlo?.length === mcTask.seeds ? undefined : `${r.monteCarlo?.length ?? 0} seeded runs back, ${mcTask.seeds} asked`)
        attemptCache.set(k, err !== undefined ? { error: err } : r.monteCarlo!)
      })
      attemptStats.runs += list.length
      attemptStats.ms += performance.now() - t
    }
    return items.map(it => attemptCache.get(chanceKey(it.b, it.i))!)
  }
  /** A piece to wear in a comparison: a relic (with the swap rule's `origUid` and set-relabel `also`), or undefined = the mode's build. */
  type Wear = { relic: ScanRelic; origUid?: string; also?: ScanRelic[] } | undefined
  /**
   * `to` against `from` on member `pl.key` of mode `pl.m`, by attempts: the gain of the expected best of --attempts tries over the nodes
   * either build touches, in the mode's unit (MoC AV saved, PF / AS points), with its paired bootstrap SE, in error-bar units, and the
   * verdict (gain > --noise-k x SE and >= --min-rel of the roster's value at enemy HP x1). `skipped`: not comparable by attempts here.
   */
  const attemptCompare = async (items: Array<{ pl: Placement; from?: Wear; to: Wear }>): Promise<AttemptResult[]> => {
    const plan = items.map(({ pl, from, to }) => {
      const m = modes[pl.m]
      const own = (w: Wear) => (w ? placed(m, pl.key, w.relic, w.origUid, w.also) : { b: build, touched: [splitKey(pl.key)[0]] })
      for (const w of [from, to])
        if (w) {
          judge.addRelic(w.relic)
          for (const r of w.also ?? []) judge.addRelic(r)
        }
      const a = own(from),
        b = own(to)
      const touched = [...new Set([...a.touched, ...b.touched])].sort((x, y) => x - y)
      const skip =
        m.mode === 'moc' && mocCycles
          ? 'not by attempts under --moc-score cycles'
          : touched.find(i => downedNodes.has(i)) !== undefined
            ? `a node with downed allies (F-09): ${downedNodes.get(touched.find(i => downedNodes.has(i))!)}`
            : touched.find(i => chanceNodes.has(i)) !== undefined
              ? 'a chance-priced banked node (priced by its clear chance already)'
              : orderPairs[pl.m].find(
                    ([slow, fast]) => touched.includes(splitKey(slow)[0]) && spdOf(slow, b.b[slow]) >= spdOf(fast, b.b[fast]),
                  )
                ? 'breaks a turn-order rule'
                : undefined
      return { pl, m, a, b, touched, skip }
    })
    const runs = plan
      .filter(x => !x.skip)
      .flatMap(x =>
        x.touched.flatMap(i => [
          { b: x.a.b, i },
          { b: x.b.b, i },
        ]),
      )
    const res = await attemptRuns(runs)
    let at = 0
    return plan.map(({ pl, m, touched, skip }): AttemptResult => {
      if (skip) return { ...pl, skipped: skip }
      const from: number[][] = [],
        to: number[][] = []
      let error: string | undefined
      for (const i of touched) {
        const [ra, rb] = [res[at++], res[at++]]
        for (const [r, dst] of [
          [ra, from],
          [rb, to],
        ] as const) {
          if (!Array.isArray(r)) {
            error ??= `${ctx.entries[i].team.id}: ${r.error}`
            continue
          }
          const v = r.map(x => smoothValue(x, m.mode))
          if (v.some(x => x === undefined)) {
            error ??= `${ctx.entries[i].team.id}: a seed without a stage value`
            continue
          }
          dst.push(v as number[])
        }
      }
      if (error) return { ...pl, error }
      const v = attemptVerdict(from, to, attempts, m.mode, noiseK, minRel * Math.abs(m.rosterBase[0]))
      const low = lowerIsBetter(m.mode)
      return {
        ...pl,
        gain: v.mean,
        se: v.se,
        units: toUnits(m, pl.key, v.mean),
        seUnits: Math.abs(toUnits(m, pl.key, v.se)),
        worth: v.worth,
        seeds: mcTask.seeds,
        perNode: touched.map((i, n) => ({
          entry: ctx.entries[i].team.id,
          from: expectedBestOf(from[n], attempts, low),
          to: expectedBestOf(to[n], attempts, low),
        })),
      }
    })
  }
  /** An attempt result in words: "+0.42 +- 0.15 bars by attempts (best of 3, 200 seeds): worth it" (or "clearly worse": a loss beyond --noise-k x SE). */
  const attemptText = (r: AttemptResult): string =>
    r.skipped
      ? `not by attempts: ${r.skipped}`
      : r.error
        ? `by attempts: failed (${r.error})`
        : `${r.units! >= 0 ? '+' : ''}${r.units!.toFixed(2)} +- ${r.seUnits!.toFixed(2)} bars by attempts (best of ${attempts}, ${r.seeds} seeds; ${r.perNode!.map(p => `${p.entry} ${modes[r.m].mode === 'moc' ? `${p.from.toFixed(0)} -> ${p.to.toFixed(0)} AV` : `${Math.round(p.from)} -> ${Math.round(p.to)} pts`}`).join(', ')}): ${r.worth ? 'worth it' : r.units! < -noiseK * r.seUnits! ? 'clearly worse' : 'not clearly better'}`
  const label = (k: string) => `${ctx.entries[splitKey(k)[0]].team.id}/${splitKey(k)[1]}`
  /** For people: "Sparkle in PF (team: Archer, Rin Tohsaka, Sparkle, Robin)"; `label` keeps the internal team/member id. */
  const who = (pl: Placement) => {
    const team = ctx.entries[splitKey(pl.key)[0]].team
    return `${ctx.charName(ctx.memberOf.get(pl.key)!.m.character)} in ${modes[pl.m].mode.toUpperCase()} (team: ${team.members.map(m => ctx.charName(m.character)).join(', ')})`
  }
  /** A chance-priced placement in words: "MoC n1 chance 31.0% -> 35.5% per attempt (+4.5 +- 1.5 points; 9 seeds gained, 0 lost)"; '' otherwise. */
  const chanceNote = (v: PlacementValue | undefined): string => {
    const c = v?.chance
    if (!c) return ''
    const pts = (x: number) => `${x >= 0 ? '+' : ''}${(100 * x).toFixed(1)}`
    return `${c.node.split(' (')[0]} chance ${pct(c.p0)} -> ${pct(c.p1)} per attempt (${pts(c.diff)} +- ${(100 * c.se).toFixed(1)} points; ${c.better} seeds gained, ${c.worse} lost of ${c.n})`
  }
  return {
    ctx,
    modes,
    scales,
    std,
    noiseK,
    settingLabel,
    alts,
    scaleIdxOf,
    noiseRows,
    minRel,
    allowSpd,
    mocScore: getMocScore(),
    judge,
    build,
    weights,
    screen,
    proxyGain,
    breakCost,
    bonus,
    downedNodes,
    chanceNodes,
    chanceLines,
    chanceNote,
    chanceStats,
    chanceTask: mcTask,
    attempts,
    attemptCompare,
    attemptText,
    attemptStats,
    setBase,
    value,
    selfTest,
    lowersSpd,
    screenLowering,
    toUnits,
    label,
    who,
    close: () => judge.close(),
  }
}
export type Engine = Awaited<ReturnType<typeof loadEngine>>
