/**
 * Stage objective and MoC Starward roster maths (stage-sim-spec.md, "Optimizer" and "Roster choice").
 * Plain data in, plain data out (no NouSR imports), so `node --test objective.test.ts` runs it directly.
 *
 * Objective [D, 2026-12-05]: minimise the **penalised action value to clear** a stage (lower is better):
 *   - cleared:      AV when the last enemy fell, minus a tie-break of at most TIE_BREAK_AV (0.1 AV) that grows with overkill
 *                   (the share of the stage's HP dealt beyond what killed it). The clear AV is a step function of stats (it
 *                   only moves when a kill moves to an earlier action); the tie-break lets the search and the gradient
 *                   probes see progress on a plateau, and is too small to reorder two clears more than 0.1 AV apart.
 *   - not cleared:  the simulated cap's AV + NOT_CLEARED + NOT_CLEARED_PER_HP x (share of the stage's HP left), so any
 *                   clear beats any non-clear, and among non-clears more progress is better.
 *   - cleared after the stage's own cycle limit: + OVER_LIMIT.
 *   - each downed ally: + PER_DOWNED (and the search never accepts a move that adds downed allies).
 * Starward (MoC 12, 3 nodes): cycles used are summed over the nodes against a 45-cycle pool; full stars at <= 12 cycles
 * used (user, 2026-12-05: 33 cycles left). A roster's cost (`rosterTotals`) is lexicographic in effect: cycles above the
 * target first (OVER_TARGET each), then the AV still to cut to reach it (`cycleGap`, weighted), then summed penalised AV.
 *
 * Other modes later (Pure Fiction / Apocalyptic Shadow score, maximised): a run's value is sim.ts `valueOf(objective, run)`
 * (higher is better) and a roster's is the evaluator's `aggregate` hook (sim.ts `makeRosterEvaluator`); a score objective
 * adds a case to each and a `rosterTotals`-like aggregate here, nothing else changes.
 *
 * Pure Fiction cap [D, user 2026-12-06]: a PF node gives at most 40,000, which hides real value (Elation hits it this patch;
 * The Herta used to). `--pf-score capped|expected|uncapped` (`pfPoints`): `uncappedPoints` extrapolates a node cleared before
 * its cycle limit (max x limitAV / clearedAt); `expectedPoints` = E[min(max, uncapped x (1 + e))], e ~ U[-bar, +bar]. Defaults:
 * 'expected' for --starward decisions, 'uncapped' for --upgrade / --recon (relics outlive the patch). Apocalyptic Shadow (boss
 * HP share + AV left: practically never saturates) need no change.
 *
 * MoC cycle steps [D, user 2026-12-06 (confirmed), the same principle as the PF cap]: the Starward MoC
 * roster cost is lexicographic (OVER_TARGET = 10,000 per game cycle over 12, then the gap), so for a roster sitting at a cycle
 * boundary a tiny change reads as +-10,000. `--moc-score cycles|av` (`mocNodeCost`): 'cycles' = the Starward objective as it is
 * (per node `stageCost`, roster `rosterTotals`); 'av' = plain AV to clear per node (`plainAvCost`: the clear AV with the overkill
 * tie-break, no over-limit / downed / cycle penalties; a node that does not clear keeps its not-cleared penalty), summed over
 * the nodes. Defaults: 'cycles' for --starward (this period's decisions), 'av' for --upgrade / --recon (long-term investments).
 *
 * Error bars from the anchors' random-target spread [D, user 2026-12-09 (c); ledger 143] (section "error bars" below): a bar
 * contains every recorded miss AND the anchor's Monte Carlo 5-95% range against its expected-value run (NouSR `--random`, stored by
 * `framework/validation/anchors/run.mjs --spread --write`), rounded outwards (MoC whole cycles, PF / AS 0.5%); bars only widen.
 * Teams without an anchor keep their own bar (nominal) [user 2026-12-09]. The optimizer still prices candidates by the EV
 * run (user (a); no Monte Carlo in the pricing, not (b)); the PF price keeps the nominal width (`PF_PRICE_BAR`).
 */

export const PENALTY = {
  TIE_BREAK_AV: 0.1,
  NOT_CLEARED: 1000,
  NOT_CLEARED_PER_HP: 10000,
  OVER_LIMIT: 5000,
  PER_DOWNED: 2000,
  OVER_POOL: 5000,
} as const

/**
 * AV at the end of cycle `n` from the start of a cycle grid (150 AV first, 100 after). In MoC a wave change starts a fresh grid
 * (NouSR battle.ts / timeline.ts `restartCycle`, DESIGN.md "Stages", ledger 41 / 48 / 68), so this is NOT the elapsed AV at
 * which a multi-wave stage's cycle ends: never turn a stage's elapsed AV into a cycle with it. The cycle of a clear is what
 * NouSR reports (`StageResult.clearCycle`, per wave `waves[i].cycle`); the distance to a boundary is `cycleSegments` +
 * `cycleGap` (review F-03).
 */
export const cycleEndAV = (n: number, first = 150, later = 100): number => (n <= 0 ? 0 : first + later * (n - 1))

/** A wave's clear as NouSR reports it (`StageResult.waves[i]`): elapsed AV and the cycle it fell in. */
export interface WaveClear {
  at: number
  cycle: number
}

/** A stage run's clear, as NouSR reports it. `waveClears` = the cleared waves in order, given when a wave change restarts the cycle. */
export interface ClearInfo {
  cleared?: boolean
  clearedAt?: number
  cycle?: number
  waveClears?: WaveClear[]
}

/**
 * A cleared run cut into cycle grids [review F-03]: in a plain MoC stage each wave change starts the cycle in progress over as a
 * fresh 150 AV (NouSR `restartCycle`; the cycle NUMBER does not change), so each wave is its own grid: wave i lasts
 * `clearedAt` = its clear minus the previous wave's clear (elapsed AV) and spans `cycle` = c_i - c_(i-1) + 1 of NouSR's cycles
 * (c_0 = 1). The run's cycle = 1 + sum(cycle_i - 1). Wave i dropping k of its cycles needs it to end by `cycleEndAV(cycle_i - k)`
 * from its own start. Without `waveClears` (one wave, or a mode with no restart: PF / AS) the run is one grid.
 * All cycles come from NouSR, none is recomputed from AV. Throws when the waves do not add up to the reported clear.
 */
export function cycleSegments(n: ClearInfo & { clearedAt: number; cycle: number }): Array<{ clearedAt: number; cycle: number }> {
  const ws = n.waveClears
  if (!ws || ws.length <= 1) return [{ clearedAt: n.clearedAt, cycle: n.cycle }]
  const last = ws[ws.length - 1]
  if (Math.abs(last.at - n.clearedAt) > 1e-6 || last.cycle !== n.cycle)
    throw new Error(
      `cycleSegments: the last wave (${last.at} AV, cycle ${last.cycle}) is not the clear (${n.clearedAt} AV, cycle ${n.cycle})`,
    )
  let at = 0,
    cyc = 1
  return ws.map(w => {
    if (w.cycle < cyc || w.at < at - 1e-9) throw new Error(`cycleSegments: waves out of order (${JSON.stringify(ws)})`)
    const s = { clearedAt: w.at - at, cycle: w.cycle - cyc + 1 }
    at = w.at
    cyc = w.cycle
    return s
  })
}

/**
 * The cleared waves (`WaveClear`, NouSR's AV and cycle) of a stage whose wave change restarts the cycle: NouSR does
 * that for a stage without a mode module (battle.ts, MoC), i.e. one with no `score`. Review F-03: the optimizer's distance to a
 * cycle boundary is measured per wave from these, never from the elapsed AV on one grid.
 */
export function waveClearsOf(s: { score?: unknown; waves: Array<{ clearedAt?: number; cycle?: number }> }): { waveClears?: WaveClear[] } {
  if (s.score !== undefined || s.waves.length <= 1) return {}
  const ws: WaveClear[] = []
  for (const w of s.waves) {
    if (w.clearedAt === undefined || w.cycle === undefined) break
    ws.push({ at: w.clearedAt, cycle: w.cycle })
  }
  return { waveClears: ws }
}

/** One run for the prune rule: its cost (positive, lower is better) and its clear as NouSR reports it. */
export interface PruneRun extends ClearInfo {
  cost: number
}

/** A search Evaluation's runs for `keepWithin`: cost = minus each part, the clear from the matching stage outcome (if any). */
export function pruneRuns(e: { parts: number[]; stages?: Array<ClearInfo | undefined> }): PruneRun[] {
  return e.parts.map((p, i) => {
    const s = e.stages?.[i]
    return {
      cost: -p,
      ...(s && { cleared: s.cleared }),
      ...(s?.clearedAt !== undefined && { clearedAt: s.clearedAt }),
      ...(s?.cycle !== undefined && { cycle: s.cycle }),
      ...(s?.waveClears && { waveClears: s.waveClears }),
    }
  })
}

/**
 * Prune rule (search.ts pruneNoOps) for penalised-AV costs: a put-back is kept when no run's cost rises by more than
 * max(TIE_BREAK_AV, tolRel x its cost), no cleared run stops clearing and no run clears in a later cycle (NouSR's cycle).
 * With `target`, the runs are a Starward roster (one per node) and the AV still to cut to reach the target (`cycleGap` to the
 * next cycle, over `cycleSegments`) may not grow beyond the tie-break.
 */
export function keepWithin(cand: PruneRun[], ref: PruneRun[], tolRel: number, target?: number): boolean {
  for (let i = 0; i < ref.length; i++) {
    const c = cand[i],
      r = ref[i]
    if (c.cost > r.cost + Math.max(PENALTY.TIE_BREAK_AV, tolRel * r.cost) + 1e-9) return false
    if (r.cleared && c.cleared === false) return false
    if (c.cycle !== undefined && r.cycle !== undefined && c.cycle > r.cycle) return false
  }
  if (target === undefined) return true
  const next = (rs: PruneRun[]): number | undefined => {
    if (!rs.every(r => r.cleared !== false && r.cycle !== undefined && r.clearedAt !== undefined)) return undefined
    const excess = rs.reduce((t, r) => t + gameCycles(r.cycle!), 0) - target
    return excess > 0
      ? cycleGap(
          rs.flatMap(r => cycleSegments(r as PruneRun & { clearedAt: number; cycle: number })),
          1,
        )
      : 0
  }
  const nc = next(cand),
    nr = next(ref)
  return nc === undefined || nr === undefined || nc <= nr + PENALTY.TIE_BREAK_AV + 1e-9
}

/** What one stage run says, in plain numbers (from NouSR's `StageResult` and the run's downed list). */
export interface StageOutcome {
  cleared: boolean
  /** AV of the clear (elapsed AV since the battle started). */
  clearedAt?: number
  /** Cycle of the clear, NouSR's count (game "Cycles Used" = this - 1, `gameCycles`). */
  cycle?: number
  /**
   * Cleared waves in order, as NouSR reports them, when a wave change restarts the cycle (plain MoC stages; not PF / AS, whose
   * mode modules keep the cycle running). `cycleSegments` uses them for the distance to a cycle boundary.
   */
  waveClears?: WaveClear[]
  withinLimit: boolean
  overkill: number
  /** Number of waves in the stage. */
  waves: number
  /** Waves cleared. */
  wavesCleared: number
  /** Per wave (index 0 = wave 1): HP left and max HP of the enemies the run reported in it (summons included). */
  waveHp: Array<{ left: number; max: number }>
  downed: number
}

/** Share of the stage still to do, 0..1: each wave counts 1/waves; an uncleared wave by its HP left (1 if never reached). */
export function remainingShare(o: StageOutcome): number {
  if (o.cleared) return 0
  let left = 0
  for (let w = 0; w < o.waves; w++) {
    if (w < o.wavesCleared) continue
    const h = o.waveHp[w]
    left += h && h.max > 0 ? Math.min(1, Math.max(0, h.left / h.max)) : 1
  }
  return left / Math.max(1, o.waves)
}

/** Penalised AV to clear (lower is better). `capAV` = the AV the simulation ran to. */
export function stageCost(o: StageOutcome, capAV: number): number {
  const stageHp = o.waveHp.reduce((t, h) => t + h.max, 0)
  let c: number
  if (o.cleared && o.clearedAt !== undefined) {
    c = o.clearedAt - PENALTY.TIE_BREAK_AV * Math.min(1, Math.max(0, o.overkill) / Math.max(1, stageHp))
    if (!o.withinLimit) c += PENALTY.OVER_LIMIT
  } else {
    c = capAV + PENALTY.NOT_CLEARED + PENALTY.NOT_CLEARED_PER_HP * remainingShare(o)
  }
  return c + PENALTY.PER_DOWNED * o.downed
}

/**
 * Plain AV to clear (lower is better; `--moc-score av`): the clear AV with the overkill tie-break, WITHOUT the over-limit and
 * downed penalties (their effect on the clear is already in the AV); a node not cleared keeps `stageCost`'s not-cleared cost
 * (cap + NOT_CLEARED + NOT_CLEARED_PER_HP x share left), so any clear still beats any non-clear.
 */
export function plainAvCost(o: StageOutcome, capAV: number): number {
  const stageHp = o.waveHp.reduce((t, h) => t + h.max, 0)
  if (o.cleared && o.clearedAt !== undefined)
    return o.clearedAt - PENALTY.TIE_BREAK_AV * Math.min(1, Math.max(0, o.overkill) / Math.max(1, stageHp))
  return capAV + PENALTY.NOT_CLEARED + PENALTY.NOT_CLEARED_PER_HP * remainingShare(o)
}

/** `--moc-score`: 'cycles' = the Starward objective (`stageCost`, `rosterTotals`); 'av' = `plainAvCost` summed over nodes. */
export type MocScore = 'cycles' | 'av'

export function mocScoreOf(s: string | undefined, def: MocScore): MocScore {
  const v = (s ?? def) as MocScore
  if (v !== 'cycles' && v !== 'av') throw new Error(`--moc-score ${s}: use cycles or av`)
  return v
}

/** One team's result on one node, for the roster maths. `cost` = `stageCost`; `cycle` / `waveClears` as NouSR reports them. */
export interface NodeResult {
  cost: number
  cleared: boolean
  clearedAt?: number
  cycle?: number
  waveClears?: WaveClear[]
  downed: number
}

export interface RosterTotals {
  /** Lower is better: OVER_TARGET per cycle above the target + GAP_WEIGHT x gap + summed node costs (+ OVER_POOL). */
  cost: number
  /** Cycles used over the nodes; Infinity when a node was not cleared. */
  cycles: number
  /** Least total AV the nodes must lose to bring the cycles down to the target (0 when there; Infinity if impossible). */
  gap: number
  withinPool: boolean
  /** 'full stars (<=12 cycles)', 'cleared (<=45 cycles)', 'failed'. */
  tier: string
  downed: number
}

/**
 * MoC Starward [user, 2026-12-05]: 45-cycle pool over the 3 nodes; full stars need at least 33 cycles LEFT, i.e. at most
 * 12 cycles used in total. (The stage file's targets read "win with at least 15 / 30 cycles left"; the user's in-game
 * reading of the full-star requirement is 33 left, which we use.) Reaching the target is the primary goal, then AV.
 */
export const STARWARD = { pool: 45, target: 12 } as const

/**
 * The game's "Cycles Used" for a node cleared in NouSR cycle `c` [ledger 42, assumptions EN4, 2026-12-05]: the results
 * screen counts cycle boundaries crossed, so a clear in NouSR's cycle 2 shows "Cycles Used: Cycle 1" (45 - 1 = 44 left).
 * The 12-cycle target and the 45-cycle pool are in this (game) count.
 */
export const gameCycles = (nousrCycle: number): number => nousrCycle - 1

/** Per cycle above the target: larger than any AV difference a build can make, so the target comes first. */
export const OVER_TARGET = 10000
/**
 * Weight of the gap (AV still to cut on the nodes closest to a cycle boundary) while above the target: large, so being
 * nearer the target outranks a lower AV sum (a gap of 1 vs 10 AV is worth 180 AV elsewhere), but below OVER_TARGET.
 */
export const GAP_WEIGHT = 20

/**
 * Least total AV to cut so the summed cycles drop by `excess`, over cycle grids (`cycleSegments`: one per wave of a MoC node,
 * since a wave change restarts the cycle): grid i dropping k cycles (k < its cycle) costs clearedAt_i - cycleEndAV(cycle_i - k)
 * (its own start = 0); the cheapest split over the grids (exact, small DP). A grid that NouSR closed exactly on a boundary
 * costs 0 to drop (any cut does it).
 */
export function cycleGap(nodes: Array<{ clearedAt: number; cycle: number }>, excess: number): number {
  if (excess <= 0) return 0
  let best = new Array<number>(excess + 1).fill(Infinity)
  best[0] = 0
  for (const n of nodes) {
    const next = [...best]
    for (let have = 0; have <= excess; have++) {
      if (!Number.isFinite(best[have])) continue
      for (let k = 1; k < n.cycle && have + k <= excess; k++) {
        const c = best[have] + Math.max(0, n.clearedAt - cycleEndAV(n.cycle - k))
        if (c < next[have + k]) next[have + k] = c
      }
    }
    best = next
  }
  return best[excess]
}

export function rosterTotals(nodes: NodeResult[], o: { pool?: number; target?: number } = {}): RosterTotals {
  const pool = o.pool ?? STARWARD.pool,
    target = o.target ?? STARWARD.target
  const allCleared = nodes.every(n => n.cleared && n.cycle !== undefined && n.clearedAt !== undefined)
  const cycles = allCleared ? nodes.reduce((t, n) => t + gameCycles(n.cycle!), 0) : Infinity
  const withinPool = cycles <= pool
  const downed = nodes.reduce((t, n) => t + n.downed, 0)
  const sum = nodes.reduce((t, n) => t + n.cost, 0)
  // Failed rosters (a node not cleared, or over the pool) all count as pool + 1 cycles, then by their node costs (an
  // uncleared node's cost already carries NOT_CLEARED).
  const failedExcess = pool + 1 - target
  let cost: number, gap: number
  if (!allCleared) {
    gap = Infinity
    cost = sum + PENALTY.OVER_POOL + OVER_TARGET * failedExcess
  } else {
    const excess = Math.max(0, Math.min(cycles - target, failedExcess))
    const ns = nodes.flatMap(n => cycleSegments(n as NodeResult & { clearedAt: number; cycle: number }))
    gap = withinPool ? cycleGap(ns, excess) : Infinity
    // The cost uses the AV to the NEXT cycle down (at most 100 AV, so GAP_WEIGHT x it stays below OVER_TARGET).
    const next = excess > 0 ? cycleGap(ns, 1) : 0
    cost =
      OVER_TARGET * excess + (Number.isFinite(next) ? GAP_WEIGHT * Math.min(next, 150) : 0) + sum + (withinPool ? 0 : PENALTY.OVER_POOL)
  }
  const tier = !withinPool
    ? 'failed'
    : cycles <= target
      ? `full stars (<=${target} cycles)`
      : `cleared, ${cycles - target} cycle(s) over ${target}`
  return { cost, cycles, gap, withinPool, tier: downed > 0 && withinPool ? `${tier}, ${downed} downed` : tier, downed }
}

export interface Assignment<N = NodeResult, T extends { cost: number } = RosterTotals> {
  /** Team per node, in node order. */
  teams: string[]
  nodes: N[]
  totals: T
}

function* combinations<T>(xs: T[], k: number, from = 0, acc: T[] = []): Generator<T[]> {
  if (acc.length === k) {
    yield [...acc]
    return
  }
  for (let i = from; i <= xs.length - (k - acc.length); i++) yield* combinations(xs, k, i + 1, [...acc, xs[i]])
}

function* permutations<T>(xs: T[]): Generator<T[]> {
  if (xs.length <= 1) {
    yield [...xs]
    return
  }
  for (let i = 0; i < xs.length; i++) for (const p of permutations([...xs.slice(0, i), ...xs.slice(i + 1)])) yield [xs[i], ...p]
}

/**
 * Every fieldable roster (one team per node, no conflicts) with every assignment of its teams to the nodes, best first
 * (lowest roster cost; ties by team ids). `conflicts(teams)` lists why those teams cannot be fielded together (empty = fine).
 * `only` restricts to rosters made of exactly these teams (any order).
 */
export function rankAssignments(
  teams: string[],
  nodeCount: number,
  result: (team: string, node: number) => NodeResult,
  conflicts: (teams: string[]) => string[],
  opts: { pool?: number; target?: number; only?: string[] } = {},
): { ranked: Assignment[]; unfieldable: Array<{ teams: string[]; why: string[] }> } {
  return rankBy(teams, nodeCount, result, conflicts, nodes => rosterTotals(nodes, opts), opts.only)
}

/** `rankAssignments` for any node result and roster totals (lowest `cost` first): Pure Fiction / Apocalyptic Shadow use `scoreTotals`. */
export function rankBy<N, T extends { cost: number }>(
  teams: string[],
  nodeCount: number,
  result: (team: string, node: number) => N,
  conflicts: (teams: string[]) => string[],
  totalsOf: (nodes: N[]) => T,
  onlyTeams?: string[],
  /** Per node, a team every assignment must put there (a banked MoC node, banked.ts); undefined = open. */
  pinned?: Array<string | undefined>,
): { ranked: Array<Assignment<N, T>>; unfieldable: Array<{ teams: string[]; why: string[] }> } {
  const opts = { only: onlyTeams }
  const rosterTotals = totalsOf
  const ranked: Array<Assignment<N, T>> = []
  const unfieldable: Array<{ teams: string[]; why: string[] }> = []
  const only = opts.only && [...opts.only].sort().join('|')
  for (const combo of combinations(teams, nodeCount)) {
    if (only !== undefined && [...combo].sort().join('|') !== only) continue
    if (pinned?.some(t => t !== undefined && !combo.includes(t))) continue
    const why = conflicts(combo)
    if (why.length) {
      unfieldable.push({ teams: combo, why })
      continue
    }
    for (const p of permutations(combo)) {
      if (pinned?.some((t, n) => t !== undefined && p[n] !== t)) continue
      const nodes = p.map((t, n) => result(t, n))
      ranked.push({ teams: p, nodes, totals: rosterTotals(nodes) })
    }
  }
  ranked.sort((a, b) => a.totals.cost - b.totals.cost || (a.teams.join('|') < b.teams.join('|') ? -1 : 1))
  return { ranked, unfieldable }
}

/** The best assignment of each distinct roster (set of teams), best roster first. */
export function bestPerRoster<A extends { teams: string[] }>(ranked: A[]): A[] {
  const seen = new Set<string>()
  return ranked.filter(a => {
    const k = [...a.teams].sort().join('|')
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

// ------------------------------------------------------------------------- Pure Fiction / Apocalyptic Shadow (Starward)

export type ScoreMode = 'pf' | 'as'

/**
 * Starward lines for the total of the 3 nodes (NouSR src/modes/mode.ts STARWARD, from ChallengeStoryTargetConfig 4000-4003 /
 * ChallengeBossTargetConfig 5000-5003 and game text): Pure Fiction 60,000 / 75,000 / 90,000 stars, 99,000 Prismatic Star (user confirmed in game);
 * Apocalyptic Shadow 6,000 / 7,800 / 9,900 stars, 10,200 Prismatic Star.
 */
export const SCORE_STARWARD: Readonly<Record<ScoreMode, { lines: readonly number[]; prismatic: number }>> = {
  pf: { lines: [60000, 75000, 90000], prismatic: 99000 },
  as: { lines: [6000, 7800, 9900], prismatic: 10200 },
}

/** One team's result on one score node. `points` NaN = the run failed (error). */
export interface ScoreNode {
  points: number
  downed: number
}

export interface ScoreTotals {
  /** Lower is better: minus the summed points (Infinity when a node failed). */
  cost: number
  points: number
  /** Stars reached (0-3) and whether the Prismatic Star line is reached. */
  stars: number
  prismatic: boolean
  /** Points minus each line (stars 1-3, then Prismatic): positive = above it. */
  margins: number[]
  tier: string
  downed: number
}

/** Stars a total reaches, with the Prismatic Star as a 4th step. */
export function scoreSteps(points: number, mode: ScoreMode): number {
  const s = SCORE_STARWARD[mode]
  return [...s.lines, s.prismatic].filter(l => points >= l).length
}

/** A Starward roster's score: the sum of the nodes' points against the lines (maximised; `cost` = minus points). */
export function scoreTotals(nodes: ScoreNode[], mode: ScoreMode): ScoreTotals {
  const s = SCORE_STARWARD[mode]
  const ok = nodes.every(n => Number.isFinite(n.points))
  const points = ok ? nodes.reduce((t, n) => t + n.points, 0) : NaN
  const downed = nodes.reduce((t, n) => t + n.downed, 0)
  const steps = ok ? scoreSteps(points, mode) : 0
  const stars = Math.min(3, steps)
  const prismatic = steps > 3
  const margins = [...s.lines, s.prismatic].map(l => points - l)
  const fmt = (x: number) => Math.round(x).toLocaleString('en-US')
  const next = [...s.lines, s.prismatic][steps]
  const tier = !ok
    ? 'failed (a node errored)'
    : `${stars} star${stars === 1 ? '' : 's'}${prismatic ? ' + Prismatic' : ''}${next !== undefined ? `, ${fmt(next - points)} short of ${fmt(next)}` : `, ${fmt(points - s.prismatic)} above Prismatic`}${downed ? `, ${downed} downed` : ''}`
  return { cost: ok ? -points : Infinity, points, stars, prismatic, margins, tier, downed }
}

/**
 * Pure Fiction node points with the cap lifted [D, user 2026-12-06]. A PF node is worth at most `max` (40,000: Ensemble 8,000 +
 * two rank >= 3 units 16,000 each, NouSR src/modes/pureFiction.ts); a team that defeats every scoring unit (the stage is cleared)
 * gets the max however early it finished, so the capped score hides how much margin it has (Elation hits the cap this patch).
 * Uncapped = max x limitAV / clearedAt for a node cleared at `clearedAt` (limitAV = the node's cycle limit in AV, read from the
 * stage: `cycleEndAV(cycles.limit, first, later)`, 450 AV for PF's 4 cycles); below the max the points as the game gives them.
 * Continuous at the boundary (a clear exactly at the limit = max). It measures headroom: how much harder the node could get
 * before the team drops below the max.
 */
export function uncappedPoints(o: { points: number; max?: number; cleared: boolean; clearedAt?: number; limitAV?: number }): number {
  if (!o.cleared || o.clearedAt === undefined || !(o.clearedAt > 0) || o.max === undefined || o.limitAV === undefined) return o.points
  return (o.max * o.limitAV) / o.clearedAt
}

/**
 * Expected game points of a node under model error [D, user 2026-12-06]: E over e ~ Uniform[-b, +b] of min(max, uncapped x (1 + e)),
 * b = the PF error bar (`barWidth(errorBar('pf', ...))`), by the midpoint rule on `n` points (exact to ~1e-6 relative at n = 2000).
 * Far below the cap: about the points; exactly at the cap: less than the max (in game it would fall short half the time); margin
 * above the cap earns its way back to the max.
 */
export function expectedPoints(uncapped: number, max: number, b: number, n = 2000): number {
  if (!(b > 0)) return Math.min(max, uncapped)
  let s = 0
  for (let i = 0; i < n; i++) s += Math.min(max, uncapped * (1 + (-b + (2 * b * (i + 0.5)) / n)))
  return s / n
}

/**
 * Which PF number the objective uses (`--pf-score`): 'capped' = the game's points; 'uncapped' = `uncappedPoints` (relic
 * investments: they outlive this patch's cap); 'expected' = `expectedPoints` (what to field this period). Apocalyptic Shadow
 * (boss HP share + AV left; practically never saturates) and MoC (penalised AV) need no such switch.
 */
export type PfScore = 'capped' | 'expected' | 'uncapped'

export function pfScoreOf(s: string | undefined, def: PfScore): PfScore {
  const v = (s ?? def) as PfScore
  if (v !== 'capped' && v !== 'expected' && v !== 'uncapped') throw new Error(`--pf-score ${s}: use capped, expected or uncapped`)
  return v
}

/** A PF node's points under `how` (b = the PF error bar for 'expected'). */
export function pfPoints(
  o: { points: number; max?: number; cleared: boolean; clearedAt?: number; limitAV?: number },
  how: PfScore,
  b: number,
): number {
  if (how === 'capped') return o.points
  const u = uncappedPoints(o)
  return how === 'uncapped' || o.max === undefined ? u : expectedPoints(u, o.max, b)
}

/**
 * Prune rule for score runs (higher is better; `cand`/`ref` are per-node points): a put-back is kept when no node loses more
 * than max(1 point, tolRel x its points) and, with `mode`, the summed points reach no fewer Starward steps.
 */
export function keepScore(cand: number[], ref: number[], tolRel: number, mode?: ScoreMode): boolean {
  for (let i = 0; i < ref.length; i++) if (cand[i] < ref[i] - Math.max(1, tolRel * Math.abs(ref[i])) - 1e-9) return false
  if (mode === undefined) return true
  const sum = (xs: number[]) => xs.reduce((t, x) => t + x, 0)
  return scoreSteps(sum(cand), mode) >= scoreSteps(sum(ref), mode)
}

// ------------------------------------------------------------------------------------------------------------ error bars

export type Mode = 'moc' | ScoreMode

/**
 * How far the game may sit from the sim [user agreed, 2026-12-05, CLAUDE.md "Error bars"; tighten as recordings arrive]:
 * MoC in game cycles per node (game = sim + [lo, hi]); PF / AS relative (game = sim x (1 + [lo, hi])).
 * - MoC anchored teams: `MOC_ANCHORS` (each bar contains every recorded miss and the anchor's random-target spread;
 *   objective.test.ts checks it against the stored anchor results and the stored spread). Validated only on the anchored node;
 *   elsewhere the same bar, flagged unvalidated (review F-05).
 * - MoC other teams: no anchor -> nominal [-1, +1], flagged unvalidated [D].
 * - AS: per node (`AS_NODE_BARS`, user 2026-12-06), with the node anchor's spread (`AS_SPREADS`).
 * - PF: anchored teams `PF_ANCHORS` (user 2026-12-09 (c)); other teams nominal +-5%, flagged unvalidated [D].
 * - Teams without an anchor on the node (MoC / PF): their own bar, NOT widened by other teams' spreads (user 2026-12-09: the spread
 *   is a property of a team's fight, not of the node; `nodeSpread` is kept for comparisons, opt-in).
 *
 * Bars from the anchors' random-target spread [D, user 2026-12-09 (c); ledger 143]. A bar contains
 *   (1) every recorded miss: the bar the misses set (`fromMisses`; the bars of 2026-12-05..08, which only new recordings narrow:
 *       the user's rule), and
 *   (2) the anchor's Monte Carlo 5-95% range against its expected-value (EV) run (`spread`): NouSR's seeds over random enemy
 *       targets (`run.mjs --spread`, DESIGN.md "Random targets on crowds"), each seed read as a game outcome the model allows:
 *       MoC seed - EV game cycles; AS seed / EV - 1 points; PF EV / seed - 1 for a clear AV (uncapped points = max x limitAV /
 *       clear AV, `uncappedPoints`) (`spreadInBarUnits`).
 * The bar = the hull of (1) and (2), rounded outwards (`roundOut`: MoC whole cycles, PF / AS 0.5%). So a bar only widens: (2)
 * adds what target luck alone can do, which a recorded miss of a single run does not show.
 * The `spread` numbers are literals generated from the newest stored file, framework/validation/anchors/spread/spread-<date>.json
 * (never a Monte Carlo inside the optimizer: user decision 2026-12-09, not (b)); objective.test.ts recomputes every literal from
 * that file and prints the literal to paste when one differs. The gate's anchors line warns when the file is stale.
 * A team with no anchor on a node takes its own bar (nominal, or its anchor's bar off its node) widened by the spreads of the
 * teams anchored on that node (spread only: a miss is that team's model bias, the spread is how far target luck moves a clear
 * on that stage), flagged unvalidated [D, agent 2026-12-09] -- SUPERSEDED (user 2026-12-09): teams without an anchor keep their
 * own bar; the node-spread widening is opt-in (`opts.nodeSpread: true`) for comparisons only.
 * The spreads belong to this period's stages (MoC 1036, PF 2028, AS 3022/3023): at a reset they go with the anchors.
 * The optimizer's PF price (`expectedPoints` in sim.ts `stagePoints`) keeps the nominal width `PF_PRICE_BAR`: the EV run is
 * the price (user decision 2026-12-09 (a)); these bars judge verdicts and ranges.
 */
export interface ErrorBar {
  lo: number
  hi: number
  unit: 'cycles' | 'relative'
  validated: boolean
  note: string
}

/** The smallest interval holding every given one. */
export const hull = (...bs: ReadonlyArray<readonly [number, number]>): [number, number] => [
  Math.min(...bs.map(b => b[0])),
  Math.max(...bs.map(b => b[1])),
]

/** A bar rounded outwards: MoC to whole cycles, PF / AS to 0.5% (1e-9 slack, so a float hair past a step does not add one). */
export function roundOut(b: readonly [number, number], unit: ErrorBar['unit']): [number, number] {
  const per = unit === 'cycles' ? 1 : 200
  return [Math.floor(b[0] * per + 1e-9) / per + 0, Math.ceil(b[1] * per - 1e-9) / per + 0] // + 0: no -0
}

/** Percentile of a sorted list, linear interpolation between order statistics (as NouSR's Monte Carlo and run.mjs --spread). */
export function quantile(sorted: readonly number[], p: number): number {
  const x = p * (sorted.length - 1)
  const lo = Math.floor(x)
  const hi = Math.min(sorted.length - 1, lo + 1)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (x - lo)
}

/** How an anchor's quantity becomes a bar's unit: MoC clear cycles, AS points, PF clear AV (as uncapped points). */
export type SpreadUnit = 'cycles' | 'relative' | 'pf-clear-av'

/**
 * An anchor's random-target spread in bar units, unrounded: the 5% and 95% percentiles over the seeds of
 * 'cycles' seed - EV, 'relative' seed / EV - 1, 'pf-clear-av' EV / seed - 1 (game = sim x (1 + e) on uncapped points, which
 * scale as 1 / clear AV). `seeds` = each seed's value from the stored spread file. A seed with no value (it did not clear) has
 * no bar reading: throws, so such a bar is set by hand with a ledger row (fail fast, ledger 112).
 */
export function spreadInBarUnits(how: SpreadUnit, ev: number, seeds: ReadonlyArray<number | null>): [number, number] {
  if (!(Number.isFinite(ev) && ev > 0)) throw new Error(`spreadInBarUnits: the EV run has no value (${ev})`)
  if (!seeds.length || seeds.some(v => v === null || !Number.isFinite(v)))
    throw new Error('spreadInBarUnits: a seed without a value (not cleared); set this bar by hand')
  const e = (seeds as number[]).map(v => (how === 'cycles' ? v - ev : how === 'relative' ? v / ev - 1 : ev / v - 1)).sort((a, b) => a - b)
  return [quantile(e, 0.05), quantile(e, 0.95)]
}

const fmtBar = (b: readonly [number, number], unit: ErrorBar['unit']): string => {
  const one = (x: number) => (unit === 'cycles' ? `${x >= 0 ? '+' : ''}${x}` : `${x >= 0 ? '+' : ''}${(100 * x).toFixed(1)}%`)
  return `${one(b[0])}..${one(b[1])}`
}

/**
 * Apocalyptic Shadow bars per node (user, 2026-12-06: the bar reflects how far each boss's model is trusted; set from the anchors,
 * narrowed only by new recordings). AS 3022/3023: node 1 Conductor +0.7% (Elation run, ledger 56), node 2 Guide -9.8%
 * (Archer + Hyacine run, ledger 56; after the Steadfast fix, ledger 105, re-anchored on the recording's targeting: -7.6%,
 * ledger 106; on NouSR c09234f, with the Fragrance of Death turns, fixed Atrophy DMG and the survival-aware play (job as-n2-calib, ledger 214):
 * sim 3,029 -> -8.0%; the rec-0041 anchor The Herta / Anaxa / Tribbie / Hyacine -7.1% (-4.7% on NouSR caf3d91: Tenacious Resolve
 * counts Anaxa's applied Weaknesses, ledger 220; in-sample, fitted on rec-0041 / rec-0030, AGENTS.md V7). That fight is clear-or-wipe (its seed 5-95% range
 * -65%..0); user 2026-12-18: its spread is NOT added to the bar, the clear chance is reported instead (Starward's down-risk column)),
 * node 3 Silver Knight anchored on recording rec-0023 (Phainon / Dan Heng PT / Sunday / Sparkle, game 3,249; job
 * as-n3-calib, ledger 211): on NouSR b258a82 (an enemy turn's last action sets its next turn, job as-n3-followups) sim 3,274 on the
 * stage's statue Weakness order A -> miss game / sim - 1 = -0.8%, order B (the other 50%) 3,307 -> -1.8%; inside the nominal +-5%,
 * which it keeps (bars only widen), now validated (on fdd960b: sim 3,324 / order B 3,358 -> -2.3% / -3.2%). These are the bars the
 * misses set; `asNodeBar` adds the spread (`AS_SPREADS`).
 */
export const AS_NODE_BARS: Readonly<Record<number, ErrorBar>> = {
  1: { lo: -0.05, hi: 0.05, unit: 'relative', validated: true, note: 'AS node 1 +-5% (anchor +0.7%, ledger 56)' },
  2: {
    lo: -0.1,
    hi: 0.1,
    unit: 'relative',
    validated: true,
    note: 'AS node 2 +-10% (anchor -8.0%: sim 3,029 vs game 3,293 with the targeting of the recording and the survival-aware play, Archer / Rin / Hyacine on the left Long Arm; ledger 47 corrected, 106, 214)',
  },
  3: {
    lo: -0.05,
    hi: 0.05,
    unit: 'relative',
    validated: true,
    note: 'AS node 3 +-5% (anchor +0.5%: sim 3,265 vs game 3,249, recording rec-0023, a pass since ledger 225, in-sample: rec-0023 fed ledgers 211 / 213 / 215; statue order B -1.8% on fdd960b; ledger 211, 215)',
  },
}
/**
 * The team each AS anchor recorded (framework/nousr/as-user-run-node<n>.scenario.json; node 3:
 * framework/validation/anchors/scenarios/rec0023-as3022-n3-phainon.scenario.json). The bar's width is the boss's (user decision);
 * "validated" holds for the anchored team only (review-harsh F-05: another team on the node borrows the width, unvalidated).
 */
export const AS_ANCHOR_TEAMS: Readonly<Record<number, string>> = { 1: 'elation', 2: 'archer_hyacine', 3: 'phainon_dhpt_sunday_sparkle' }

/**
 * The random-target spread of each AS node anchor (points, seed / EV - 1; spread/spread-2026-12-09.json, NouSR d6f7f13, 200
 * seeds): node 1 Elation EV 3,766, seeds 3,740-3,766 (5-95%: -0.69%..0); node 2 Archer + Hyacine EV 3,042 in every seed (one
 * boss, no random target the kits draw). Both inside today's bars: no AS bar moves (ledger 143). Node 3 (spread/spread-2026-12-18.json,
 * NouSR b258a82, 200 seeds): Phainon / Dan Heng PT / Sunday / Sparkle EV 3,274, seeds 3,247-3,314 (5-95%: -0.82%..+1.22%; Stardeath
 * Verdict's bounces drawn), inside +-5%: the bar stays +-5%.
 */
export const AS_SPREADS: Readonly<Record<number, { anchor: string; spread: readonly [number, number] }>> = {
  1: { anchor: 'as3022-n1-elation-points', spread: [-0.006903876792352603, 0] },
  2: { anchor: 'as3022-n2-archer-hyacine-points', spread: [0, 0] },
  3: { anchor: 'as3022-n3-phainon-points', spread: [-0.007044410413476254, 0.007457886676875969] },
}

/** An AS node's bar: the misses' bar (`AS_NODE_BARS`) with the node anchor's spread, rounded outwards. */
export function asNodeBar(node: number): ErrorBar {
  const b = AS_NODE_BARS[node],
    s = AS_SPREADS[node]
  if (!s) return b
  const [lo, hi] = roundOut(hull([b.lo, b.hi], s.spread), 'relative')
  const inside = lo === b.lo && hi === b.hi
  return {
    ...b,
    lo,
    hi,
    note: `${b.note}${inside ? '; random-target spread inside' : `; widened to ${fmtBar([lo, hi], 'relative')} by the random-target spread ${fmtBar(s.spread, 'relative')}`}`,
  }
}

/** An AS node bar for `team`: validated only on the anchor's own team. */
function asBarFor(node: number, team: string): ErrorBar {
  const bar = asNodeBar(node)
  const anchor = AS_ANCHOR_TEAMS[node]
  if (!bar.validated || anchor === undefined || anchor === team) return bar
  return { ...bar, validated: false, note: `${bar.note}, applied to ${team} (anchor team ${anchor})` }
}

/**
 * MoC anchors [review F-04 / F-33]: a recorded clear against the sim on the pinned scenario (framework/nousr/<scenario>.result.json,
 * each pinned to the export of its recording: 2026-12-04T20-38-19 (ledger 50) or, for J3, 2026-12-07T04-11-37). `sim` = its `clear_cycle`; `game` = the game's clears in NouSR's count (results
 * screen "Cycles Used" + 1, ledger 42); miss = game - sim. The bar must contain every miss and, since 2026-12-09, the random-target
 * spread (objective.test.ts reads the stored results and the stored spread file, so a rerun that moves `sim` or the spread fails
 * the test until the bar is reviewed). Keyed by exact team id, not a pattern.
 * - elation, node 2: sim 4, game 2 (results "Cycle 1", ledger 32 / 42; the sim moved 3 -> 4 in ledger 54): miss -2 -> [-2, 0]
 *   (was [-1, 0], which excluded its own anchor).
 * - phainon_dhpt_sunday_sparkle, node 3: sim 8, game 11 and 10 (results "10" and "9", ledger 36 / 44; the user's run-to-run spread
 *   is ~1 cycle): misses +3, +2 -> [+1, +3] (was [+1, +2]); later sim 9, bar [+1, +2]; sim 11 (2026-12-09): misses 0, -1 -> [-1, 0];
 *   sim 10 (NouSR f71d758, ledger 137): misses +1, 0 -> [0, +1].
 * - herta_dhpt, node 3 (J3, export 2026-12-07T04-11-37): sim 11, game 11 (results "10", ledger 76): miss 0 -> [-1, +1]; sim 13 (ledger 94)
 *   -> [-2, 0]; sim 11 again (NouSR f71d758, ledger 137) -> [-1, +1].
 * - Random-target spread (user 2026-12-09 (c), ledger 143; spread/spread-2026-12-09.json, NouSR d6f7f13, 200 seeds): elation n2
 *   EV 3, every seed 3 -> [0, 0], bar stays [-2, 0]; phainon_dhpt_sunday_sparkle n3 EV 10, seeds 7-11 (5-95% 8..11) -> [-2, +1],
 *   bar [0, +1] -> [-2, +1]; herta_dhpt n3 EV 11, seeds 10-13 (5-95% 10..13) -> [-1, +2], bar [-1, +1] -> [-1, +2].
 * (Entries below carry their current numbers; the notes above are the history. `fromMisses` = the bar the misses set, the
 * anchors' `gap_bound` (V4: the bar contains it); `spread` = the 5-95% range against the EV, from the stored spread file.)
 */
export interface BarAnchor {
  team: string
  node: number
  /** The anchor file (framework/validation/anchors/<id>.json) whose stored spread `spread` comes from. */
  anchor: string
  /** The bar the recorded misses set, game - sim (MoC cycles) or game / sim - 1 (PF points), before the spread. */
  fromMisses: readonly [number, number]
  /** The anchor's random-target 5-95% range against its EV run, in bar units, unrounded (`spreadInBarUnits`). */
  spread: readonly [number, number]
  ledger: string
  /**
   * Set while the user holds the bar unchanged although the anchor moved outside it (the anchor file then carries a
   * `known_failure`): the reason. `fromMisses` / `spread` keep the values the bar was last set from; the tests check only that
   * `sim` is the stored result and that the anchor is a known failure.
   */
  frozen?: string
}

export const MOC_ANCHORS: ReadonlyArray<BarAnchor & { scenario: string; sim: number; game: readonly number[] }> = [
  {
    team: 'elation',
    node: 2,
    scenario: 'elation-team-moc12-node2',
    anchor: 'moc1036-n2-elation-clear',
    sim: 3,
    game: [2],
    fromMisses: [-2, 0],
    spread: [0, 0],
    ledger: 'ledger 32, 42, 54, 84, 143',
  },
  // Widened to [0, +3] until the TL1 carry-over check (user 2026-12-07, ledger 87); TL1 measured (ledger 89) and the TL2 / TL3 fix
  // merged (ledger 94): misses 0 / +1 -> back to [0, +1] as the user's rule says.
  // Sim 9 -> 11 on NouSR 1354a05 (Souldragon Coreflame fix, ledgers 116, 119, 123): misses 0 / -1 -> [-1, 0]. The anchor itself is
  // kept a gap by the user (2026-12-09: the recorded play order gives 12 vs the game's 10; anchors/moc1036-n3-phainon-clear.json).
  // Sim 11 -> 10 on NouSR f71d758 (MoC period for every team, Moon Rage pack timer; ledger 137): misses +1 / 0 -> [0, +1].
  // Random-target spread 8..11 around the EV 10 (ledger 143): the bar [-2, +1].
  // Sim 10 -> 9 on NouSR 0faf314 (PH-SD: Coreflame by the skill's game target selection, ledger 176; seeds mean 9.30, 5-95% 8..10):
  // the user keeps the fix and the anchor as a known failure (2026-12-13, ledger 181); the bar is held at its sim-10 values.
  {
    team: 'phainon_dhpt_sunday_sparkle',
    node: 3,
    scenario: 'phainon-team-moc12-node3',
    anchor: 'moc1036-n3-phainon-clear',
    sim: 9,
    game: [11, 10],
    fromMisses: [0, 1],
    spread: [-2, 1],
    ledger: 'ledger 36, 44, 84, 87, 89, 94, 104, 116, 119, 123, 137, 143, 176, 181',
    frozen: 'user 2026-12-13: known failure after PH-SD (ledger 176 / 181); bar held at its sim-10 values',
  },
  // J3 (ledger 76: 10 Cycles Used = NouSR 11), pinned on the DEFAULT policy (no SP reserve; review PV-3: ledger 84's carry-over fit
  // used this policy, cycle 11 with carry-over and 12 without; the export of the run, 2026-12-07T04-11-37, and the one before the
  // recording, 2026-12-06T18-01-55, both give 11). Miss 0. Bar [-1, +1]: one recording (run-to-run spread ~1 cycle, as Phainon's
  // two). Carry-over measured (ledger 89). After the TL2 / TL3 fix (ledger 94: shield hits take 180 across layers) the sim gives 13:
  // miss -2 (a ~2 AV ordering shift around The Herta's layer break snowballs through the break windows) -> bar [-2, 0].
  // On NouSR f71d758 (MoC period's Laughter / +5 Punchline for every team, ledger 137) the sim gives 11 again: miss 0 -> [-1, +1].
  // Random-target spread 10..13 around the EV 11 (ledger 143; the 2-cycle step noise ledger 94 saw): the bar [-1, +2].
  // Sim 11 -> 13 on NouSR fdd43c5 (Anaxa's implants count for toughness, ledger 149; no implant bug, the EV path is a knife edge,
  // seeds mean 11.23): the user holds the bar until J3's wave-2 phase 1 is decoded (2026-12-09); the anchor is a known failure.
  // Sim 13 -> 12 on merged NouSR 8d566a2 (AN-R2: Anaxa's Technique implants the leader's Type, The Herta's hit counts; ledger 191,
  // 198): miss -1, inside fromMisses. User 2026-12-14 (ledger 199): known-failure mark removed, bar no longer held; spread from
  // spread-2026-12-14 (EV 12, seeds 10..13 = EV -2..+1).
  // Sim 12 -> 13 on NouSR b258a82 (an enemy turn's last action sets its next turn: the Judge's / Envoy's extra actions; job
  // as-n3-followups): miss -2 -> fromMisses [-2, +1]; spread-2026-12-18 EV 13, seeds 10..14 = EV -3..+1 -> the bar [-3, +1]
  // (rule (c), bars only widen; the wave-1 sub-anchor now matches the recording, 4 vs 4). Lead / user: or hold as on 2026-12-09.
  {
    team: 'herta_dhpt',
    node: 3,
    scenario: 'herta-dhpt-moc12-node3',
    anchor: 'moc1036-n3-herta-dhpt-clear',
    sim: 13,
    game: [11],
    fromMisses: [-2, 1],
    spread: [-3, 1],
    ledger: 'ledger 76, 82, 84, 94, 137, 143, 149, 198, 199; review PV-3; job as-n3-followups',
  },
]

/**
 * Pure Fiction anchors [user 2026-12-09 (c), ledger 143]: PF 2028 node 1, Elation, recording I1 (P29, ledger 67 / 75 / 117;
 * anchors/pf2028-n1-elation-clear-av.json, scenario pinned to export 2026-12-06T18-01-55). The anchor is a clear AV; the bar is
 * on uncapped points (game = sim x (1 + e), points = max x limitAV / clear AV): miss e = sim AV / game AV - 1. Sim (EV) 342.16 AV
 * vs game ~290-300 AV: misses +14.1% / +18.0%; with today's nominal +-5% (bars only widen) -> [-5%, +18%]. Random-target spread
 * (spread/spread-2026-12-09.json, regenerated on NouSR f0b5343 with the drawn Top Loot Box effect, ledger 144 / 145; 200 seeds):
 * clear 311.4-386.2 AV (5-95%) -> EV / seed - 1 = -11.4%..+9.9%; hulled with the misses [-5%, +18%] -> the bar [-11.5%, +18%]
 * (on d6f7f13, without the drawn box effect: 290.1-370.4 AV, -7.6%..+17.9%, bar [-8%, +18%]).
 * On NouSR fdd43c5 (SW LV.999's Technique box at every wave entry, ledgers 148 / 150): EV 290.13 AV (misses 0.0% / -3.3%, inside
 * [-5%, +18%]: bars only widen) but every seed slower: 309.4-386.2 AV (5-95%) -> -24.9%..-6.2% -> the bar [-25%, +18%].
 * On NouSR 07e96c2 (the Grit fix, ledger 153: the 290.13 was an EV artifact, expected Bean boxes counted as whole +2 Grit): EV
 * 370.43 AV, misses +23.5% / +27.7%; seeds 318.3-386.2 AV -> -4.1%..+16.4% -> the bar [-5%, +28%] (the -25% edge came from the
 * artifact's spread and goes with it; the upper edge widens).
 * On NouSR d726e8d (the Punchline taken into account and Certified Banger reach Fribbels uncapped, ledger 160): EV 319.58 AV,
 * cycle 3 = game, misses +6.5% / +10.2% (inside: bars only widen); seeds 318.7-386.2 AV -> -17.2%..+0.3% -> the bar [-17.5%, +28%].
 * On NouSR 0faf314 (War Armor, WA-D and the recheck fixes, ledgers 170-181): EV 319.58 AV unchanged; seeds 316.5-386.2 AV ->
 * -17.2%..+1.0%, inside the bar (unchanged). `sim` / `game` as the anchor file and the stored spread file give them (objective.test.ts checks).
 * On merged NouSR 8d566a2 (pf-cc, pf-dmg without the Fragrance of Death, loose-ends: Book-Smart + Sparxie's / SW LV.999's Technique
 * hits, ledgers 186, 195, 198; spread/spread-2026-12-14.json): EV 342.16 AV, cycle 3 = game, misses +14.1% / +18.0% (inside
 * fromMisses); seeds 319.4-386.2 AV (5-95%) -> -11.4%..+7.1% -> the bar [-11.5%, +28%] (the lower edge narrows from -17.5% with the
 * spread it came from, as on 07e96c2; lead to confirm, the PF price keeps PF_PRICE_BAR). NouSR addffec (spread-2026-12-19.json): seeds
 * 319.6-386.2 AV -> -11.4%..+7.1%, the same bar. NouSR 3fabff3 (the Truce at the stage level 85, ledger 224; spread-2026-12-20.json): EV
 * 325.84 AV, misses +8.6% / +12.4% (inside fromMisses); seeds 308.7-386.2 AV -> -15.6%..+5.6% -> the bar [-16%, +28%] (ledger 225).
 */
export const PF_ANCHORS: ReadonlyArray<
  BarAnchor & { scenario: string; quantity: 'clear-av' | 'points'; sim: number; game: readonly number[] }
> = [
  {
    team: 'elation',
    node: 1,
    scenario: 'framework/validation/anchors/scenarios/i1-pf2028-n1-elation.scenario.json',
    anchor: 'pf2028-n1-elation-clear-av',
    quantity: 'clear-av',
    sim: 325.8405821430087,
    game: [290, 300],
    fromMisses: [-0.05, 0.28],
    spread: [-0.156210537206405, 0.05554101621285734],
    ledger: 'P29, ledger 67, 75, 117, 140, 143, 153, 160, 181, 198',
  },
  // PF 2028 node 1, Herta (4-star) / The Herta / Tribbie / Dan Heng PT, Delirium, The Herta entering (recording rec-0933,
  // 2026-12-14; anchors/pf2028-n1-herta-herta-dhpt-points.json, user 2026-12-14, ledger 203). The anchor is the score (the node is
  // not maxed: points = uncapped points): miss e = game / sim - 1 = 25,800 / 25,920 - 1 = -0.46% on NouSR 8208190 (ledger 238: Dan
  // Heng PT's Empyreanity read at use; 25,680 / +0.47% on addffec, ledger 221; 25,760 / +0.16% on cde1bc3), inside the nominal +-5%
  // (fromMisses keeps the nominal width: bars only widen). Spread (spread/spread-2026-12-26.json, NouSR 8208190): seeds 24,560-26,880
  // (5-95%) = EV -5.2%..+3.7% -> the bar [-5.5%, +5%] (2026-12-19 on addffec: -4.4%..+4.7%).
  {
    team: 'herta_herta_dhpt',
    node: 1,
    scenario: 'framework/validation/anchors/scenarios/rec0933-pf2028-n1-herta-herta-dhpt.scenario.json',
    anchor: 'pf2028-n1-herta-herta-dhpt-points',
    quantity: 'points',
    sim: 25920,
    game: [25800],
    fromMisses: [-0.05, 0.05],
    spread: [-0.05246913580246915, 0.03703703703703698],
    ledger: 'ledger 203, 221, 238',
  },
]

/** PF nominal bar (no anchor) [D, 2026-12-05]. */
export const PF_NOMINAL: readonly [number, number] = [-0.05, 0.05]
/**
 * The PF bar width inside the optimizer's price (`expectedPoints`, sim.ts `stagePoints`): the nominal +-5%. The price stays the
 * EV run with this fixed width (user decision 2026-12-09 (a)); the spread-set bars below judge verdicts and ranges only.
 */
export const PF_PRICE_BAR = 0.05

/**
 * The spreads of the teams anchored on a MoC / PF node (spread only, not their misses), hulled; undefined when none is anchored
 * there. A team without an anchor on that node is widened by it (header: "Bars from the anchors' random-target spread").
 */
export function nodeSpread(mode: 'moc' | 'pf', node: number): { spread: [number, number]; teams: string[] } | undefined {
  const on = (mode === 'moc' ? MOC_ANCHORS : PF_ANCHORS).filter(a => a.node === node)
  return on.length ? { spread: hull(...on.map(a => a.spread)), teams: on.map(a => a.team) } : undefined
}

/**
 * The error bar of `team` in `mode`, on `node` (1-based) when known; without a node, AS takes its widest node bar and MoC / PF
 * the team's own bar (an anchored team's, or the nominal one). `opts.nodeSpread: true` widens a team without an anchor on the node
 * by the node's anchored spreads (the agent's alternative rule, for comparisons only; the user chose the own bar, 2026-12-09).
 */
export function errorBar(mode: Mode, team: string, node?: number, opts: { nodeSpread?: boolean } = {}): ErrorBar {
  if (mode === 'as') {
    if (node !== undefined && AS_NODE_BARS[node]) return asBarFor(node, team)
    const bars = Object.keys(AS_NODE_BARS).map(n => asBarFor(Number(n), team))
    const widest = bars.reduce((a, b) => (barWidth(b) > barWidth(a) ? b : a))
    return { ...widest, validated: bars.every(b => b.validated), note: `AS, node unknown: the widest node bar (${widest.note})` }
  }
  const unit: ErrorBar['unit'] = mode === 'moc' ? 'cycles' : 'relative'
  const label = mode === 'moc' ? 'MoC' : 'PF'
  const a = (mode === 'moc' ? MOC_ANCHORS : PF_ANCHORS).find(x => x.team === team)
  const own = a
    ? roundOut(hull(a.fromMisses, a.spread), unit)
    : mode === 'moc'
      ? ([-1, 1] as [number, number])
      : ([...PF_NOMINAL] as [number, number])
  const onNode = a !== undefined && node === a.node
  const ns = !onNode && node !== undefined && opts.nodeSpread === true ? nodeSpread(mode, node) : undefined
  const bar = ns ? roundOut(hull(own, ns.spread), unit) : own
  const wider = ns !== undefined && (bar[0] < own[0] || bar[1] > own[1])
  const base = a
    ? `game = sim ${fmtBar(own, unit)} (anchor node ${a.node}: misses ${fmtBar(a.fromMisses, unit)}, random-target spread ${fmtBar(roundOut(a.spread, unit), unit)}; ${a.ledger})${onNode ? '' : `, applied off its node${node === undefined ? '' : ` (node ${node})`}`}`
    : `no anchor, nominal ${fmtBar(own, unit)}`
  const held = a?.frozen ? `; bar held (${a.frozen})` : ''
  const widened = wider
    ? `; widened to ${fmtBar(bar, unit)} by the random-target spread of ${ns.teams.join(' / ')} on node ${node} (${fmtBar(roundOut(ns.spread, unit), unit)})`
    : ''
  return { lo: bar[0], hi: bar[1], unit, validated: onNode, note: `${team} ${label}: ${base}${widened}${held}` }
}

/** Half-width of a bar (the size a gain must exceed). */
export const barWidth = (b: ErrorBar): number => Math.max(Math.abs(b.lo), Math.abs(b.hi))

/**
 * One node of a roster change, for `verdict` [user, 2026-12-06, review F-06 / F-07]. `from` / `to` = the node's headline number
 * before / after (MoC game cycles, lower is better; PF / AS points, higher is better). `swapped` = the team playing the node (or its
 * setting) changes; `relics` = the team's relics change.
 */
export interface NodeChange {
  node: number
  fromTeam: string
  toTeam: string
  from: number
  to: number
  swapped: boolean
  relics: boolean
}

/**
 * Review PV-2: a roster's node changes against the baseline roster. `fromSettings[n]` = the setting the BASELINE's team played on node
 * n when the baseline was ranked (step 1), not the live chosen table: a setting switched later (step 2's re-check on the optimized
 * build) is then a change and carries the node's bar, as a team change does.
 */
export function nodeChanges(o: {
  fromTeams: string[]
  toTeams: string[]
  fromSettings: string[]
  toSettings: string[]
  from: number[]
  to: number[]
  relics: boolean[]
}): NodeChange[] {
  return o.toTeams.map((t, n) => ({
    node: n + 1,
    fromTeam: o.fromTeams[n],
    toTeam: t,
    from: o.from[n],
    to: o.to[n],
    swapped: o.fromTeams[n] !== t || o.fromSettings[n] !== o.toSettings[n],
    relics: o.relics[n],
  }))
}

/** Quadrature [user, F-06]: the combined half-width of independent per-node bars = sqrt(sum of the widths squared). */
export const quadrature = (widths: number[]): number => Math.sqrt(widths.reduce((t, w) => t + w * w, 0))

export interface Verdict {
  recommend: boolean
  /** The gain: game cycles saved (MoC) or points relative to the changed nodes' points (PF / AS). */
  gain: number
  /** The bar the gain had to beat, in the gain's units (0 when only relics moved: the noise rule judged those). */
  bar: number
  /** The bar in the mode's own unit (MoC cycles, PF / AS points; `bar` x the changed nodes' points before): what an attempts gain
   *  of a team swap must also beat (the roster verdict, maintenance plan 2.1). */
  barAbs: number
  validated: boolean
  /** 'bar' = some node's team / setting changed; 'noise' = relic moves inside unchanged teams only; 'none' = nothing changed. */
  rule: 'bar' | 'noise' | 'none'
  text: string
}

/**
 * Whether a roster change is a recommendation [user rules, 2026-12-06: F-06 quadrature, F-07 node-relative + noise test].
 * - Gain: MoC = game cycles saved over the roster; PF / AS = points gained over the changed nodes, relative to those nodes'
 *   points before (not to the 3-node total).
 * - A node whose team changes carries the error bars of both the outgoing and the incoming team on that node (`errorBar`; two
 *   sim estimates, each with its own bias); a setting change on the same team carries that team's bar once. All these bars
 *   combine in quadrature: MoC sqrt(sum w^2) cycles; PF / AS sqrt(sum (w x points)^2), the outgoing team's on its points before
 *   and the incoming team's on its points after, over the same denominator as the gain. The gain must exceed that bar.
 * - Relic moves inside an unchanged team are not judged by the level-bias bar: the benefit check (robust.ts `gateByAttempts`,
 *   the one decision rule) already kept only moves that pass, so with no swapped node the
 *   change is recommended when its gain is positive; their gains still count in a change that also swaps a node.
 * Unvalidated bars still decide, but the text says so.
 */
export function verdict(mode: Mode, nodes: NodeChange[]): Verdict {
  const changed = nodes.filter(n => n.swapped || n.relics || n.from !== n.to)
  const swapped = nodes.filter(n => n.swapped)
  const moc = mode === 'moc'
  const sum = (xs: number[]) => xs.reduce((t, x) => t + x, 0)
  const denom = moc ? 1 : Math.max(1, sum(changed.map(n => Math.abs(n.from))))
  const gain = moc ? sum(nodes.map(n => n.from - n.to)) : sum(nodes.map(n => n.to - n.from)) / denom
  const fmt = (x: number) => (moc ? `${Number.isInteger(x) ? x : x.toFixed(2)} cycle(s)` : `${(100 * x).toFixed(1)}%`)
  if (!changed.length) return { recommend: false, gain: 0, bar: 0, barAbs: 0, validated: true, rule: 'none', text: 'no change' }
  if (!swapped.length) {
    const recommend = gain > 1e-9
    return {
      recommend,
      gain,
      bar: 0,
      barAbs: 0,
      validated: true,
      rule: 'noise',
      text: `${recommend ? 'RECOMMEND' : 'no gain (no recommendation)'}: gain ${fmt(gain)}${moc ? '' : ' of the changed nodes'}; relic moves inside unchanged teams, judged by the benefit check's noise rule, no level-bias bar`,
    }
  }
  // A team swap compares two sim estimates, each with its own bias: the outgoing team's bar (on its points before) and the
  // incoming team's (on its points after) both enter the quadrature (user, 2026-12-06). A setting change keeps one team: one bar.
  const terms = swapped.flatMap(n => [
    { b: errorBar(mode, n.toTeam, n.node), v: n.to },
    ...(n.fromTeam !== n.toTeam ? [{ b: errorBar(mode, n.fromTeam, n.node), v: n.from }] : []),
  ])
  const bars = terms.map(t => t.b)
  const bar = moc ? quadrature(bars.map(barWidth)) : quadrature(terms.map(t => barWidth(t.b) * Math.abs(t.v))) / denom
  const validated = bars.every(b => b.validated)
  const recommend = gain > bar + 1e-9
  const where = `${swapped.length} node(s) swapped: ${swapped.map(n => `n${n.node} ${n.fromTeam === n.toTeam ? `${n.toTeam} (setting)` : `${n.fromTeam}->${n.toTeam}`}`).join(', ')}${swapped.length > 1 ? ', bars in quadrature' : ''}`
  return {
    recommend,
    gain,
    bar,
    barAbs: moc ? bar : bar * denom,
    validated,
    rule: 'bar',
    text: `${recommend ? 'RECOMMEND' : 'within error bars (no recommendation)'}: gain ${fmt(gain)}${moc ? '' : ' of the changed nodes'} vs bar ${fmt(bar)} (${where})${validated ? '' : ' [unvalidated bar]'}`,
  }
}

/**
 * Game range of a roster result [F-06: quadrature]: MoC game cycles, PF / AS points. Each node's bar is shifted to its centre
 * and the half-widths combine in quadrature (independent nodes); MoC rounds outwards to whole cycles and never goes below the
 * per-node floor of 0 cycles. `teams[i]` played node i.
 */
export function rosterRange(mode: Mode, teams: string[], perNode: number[]): [number, number] {
  let centre = 0,
    floor = 0
  const halves: number[] = []
  teams.forEach((t, i) => {
    const b = errorBar(mode, t, i + 1),
      v = perNode[i]
    if (b.unit === 'cycles') {
      centre += v + (b.lo + b.hi) / 2
      halves.push((b.hi - b.lo) / 2)
      floor += Math.max(0, v + b.lo)
    } else {
      centre += v * (1 + (b.lo + b.hi) / 2)
      halves.push((v * (b.hi - b.lo)) / 2)
    }
  })
  const h = quadrature(halves)
  if (mode !== 'moc') return [centre - h, centre + h]
  const lo = Math.floor(Math.max(floor, centre - h) + 1e-9)
  return [lo + 0, Math.max(lo, Math.ceil(centre + h - 1e-9)) + 0] // + 0: no -0
}

/**
 * Joint start for a roster from builds optimized team by team (each with the whole account to itself): members are
 * visited in the given order (higher-priority teams first); each slot keeps its optimized relic if nobody took it yet,
 * else goes back to the member's original relic if free, else gets `fallback(member, slot, taken)` (a free relic).
 * Returns the build and the slots that could not keep their optimized relic.
 */
export function mergeBuilds(
  order: string[],
  optimized: Record<string, Record<string, string>>,
  original: Record<string, Record<string, string>>,
  fallback: (member: string, slot: string, taken: Set<string>) => string | undefined,
): { build: Record<string, Record<string, string>>; lost: Array<{ member: string; slot: string; wanted: string; got: string }> } {
  const taken = new Set<string>()
  const build: Record<string, Record<string, string>> = {}
  const lost: Array<{ member: string; slot: string; wanted: string; got: string }> = []
  // Original relics of members visited later are reserved only after the optimized picks: first pass takes optimized
  // picks in priority order, second pass fills the rest.
  for (const m of order) {
    build[m] = {}
    for (const [slot, uid] of Object.entries(optimized[m]))
      if (!taken.has(uid)) {
        build[m][slot] = uid
        taken.add(uid)
      }
  }
  for (const m of order) {
    for (const [slot, uid] of Object.entries(optimized[m])) {
      if (build[m][slot] !== undefined) continue
      const orig = original[m]?.[slot]
      const got = orig !== undefined && !taken.has(orig) ? orig : fallback(m, slot, taken)
      if (got === undefined) throw new Error(`no free relic for ${m} ${slot}`)
      build[m][slot] = got
      taken.add(got)
      lost.push({ member: m, slot, wanted: uid, got })
    }
  }
  return { build, lost }
}
