/**
 * Pure rules of the relic-value engine (value.ts) and the upgrade planner (upgrade.ts); tests: value-rules.test.ts.
 *
 * - Noise rule [D, user 2026-12-06: a STATISTICAL TEST]: each enemy-HP scale is a paired sample (the same scale with and without
 *   the change). A gain counts only when mean(delta) > k x SE(delta) over the scales (SE = sd / sqrt(n), k = 2 by default,
 *   `--noise-k`), and, to matter, its mean is >= minRel (1%) of the roster's value: `passes`. It replaced "positive at every
 *   scale", which a long step-like node (MoC 1036 n3, +-100-160 AV from any change) passed by chance (2026-12-06 runs).
 *   Scales a placement did not run are NaN and left out. No per-node constants: noisy nodes get more scales instead (value.ts).
 * - `bestPerMode`: per mode the best placement by mean error-bar units, leaving out infeasible ones and, unless allowed,
 *   SPD-LOWERING ones (2026-12-06, CLAUDE.md OP2: the Starward optimizer lists SPD-lowering moves apart, "not recommended
 *   until settled"; `--allow-spd-lowering` opts in).
 * - `levellingGain`: the levelling question (coordinator 2026-12-06: ATK boots on Dan Heng PT were "worth levelling" because
 *   ANY non-SPD boots gained the same at +0): per mode the +15 relic's best per-scale change minus the as-is relic's best (each
 *   counted only when the optimizer would equip it, i.e. it passes the benefit check; else no change), so levelling is worth it
 *   only when the
 *   DIFFERENCE passes the benefit-check rule; units = value at +15 - value now.
 */

export interface ScoredPlacement {
  m: number
  /** Change per HP scale vs the build without the relic (higher = better). */
  deltas: number[]
  /** Mean change in error-bar units. */
  units: number
  spdLowering?: boolean
  infeasible?: string
  /** Passes the benefit check on its own (`passes`): only then would the optimizer equip it. */
  worth?: boolean
  /** The mean gain passes the statistical test (`significantGain`); an insignificant gain counts as 0 in `relicUnits`. */
  significant?: boolean
  /**
   * What `deltas` are paired over: undefined = the enemy-HP scales (an EV node); else the seed set of a chance-priced banked node
   * (`chancePairing`: one sample per seed, user 2026-12-12). Samples pair index by index only under the same pairing (`gainPasses`).
   */
  pairing?: string
  /** The value each sample is relative to for the 1% floor, aligned with `deltas` (default: the mode's roster value per scale). */
  base?: number[]
}

export const DEFAULT_NOISE_K = 2

/** n, mean, sample sd and SE of the scales that ran (NaN = not run; -Infinity = a failed run, kept). */
export function sampleStats(xs: number[]): { n: number, mean: number, sd: number, se: number } {
  const v = xs.filter(x => !Number.isNaN(x))
  const n = v.length
  if (!n) return { n, mean: NaN, sd: NaN, se: NaN }
  const mean = v.reduce((t, x) => t + x, 0) / n
  const sd = n > 1 && Number.isFinite(mean) ? Math.sqrt(v.reduce((t, x) => t + (x - mean) ** 2, 0) / (n - 1)) : 0
  return { n, mean, sd, se: sd / Math.sqrt(n) }
}

/** The noise rule: mean(delta) > k x SE(delta) (with one scale SE = 0: mean > 0). */
export function significantGain(deltas: number[], k = DEFAULT_NOISE_K): boolean {
  const { mean, se } = sampleStats(deltas)
  return mean > k * se // false when nothing ran (NaN); se >= 0, so a gain must be positive
}

/** Benefit check: a significant gain (`significantGain`) whose mean(delta / base) >= minRel, over the scales that ran. */
export function passes(deltas: number[], base: number[], minRel: number, k = DEFAULT_NOISE_K): boolean {
  const rel = deltas.map((d, s) => d / Math.max(1e-9, Math.abs(base[s])))
  return significantGain(deltas, k) && sampleStats(rel).mean >= minRel
}

/**
 * Review F-08: a node setting (Cacophony / Finality's Axiom, a kit option such as Pearl's Technique target) is picked as the best
 * of several deterministic runs at enemy HP x1, which favours a lucky kill step (winner's curse). It counts as a preference only
 * when it beats the runner-up under the benefit check (`passes`) over the paired HP scales; else "within steps (no preference)".
 * `best` / `runner`: the node value per scale, higher is better (points, or minus the cost).
 */
export function settingPreference(best: number[], runner: number[], minRel: number, k = DEFAULT_NOISE_K): { preferred: boolean, deltas: number[], meanRel: number } {
  const deltas = best.map((v, s) => v - runner[s])
  const meanRel = sampleStats(deltas.map((d, s) => d / Math.max(1e-9, Math.abs(runner[s])))).mean
  return { preferred: passes(deltas, runner, minRel, k), deltas, meanRel }
}

/**
 * Review PV-1: the scales a setting check may use: the gate scales without the ones the pick was made on (enemy HP x1), so the test
 * does not reuse the selection data. Throws when fewer than 2 are left (no standard error).
 */
export function checkScales(scales: number[], selectedOn: number[] = [1]): number[] {
  const out = scales.filter(x => !selectedOn.some(y => Math.abs(x - y) < 1e-9))
  if (out.length < 2) throw new Error(`setting check: ${out.length} scale(s) left after leaving out ${selectedOn.join(', ')} (needs >= 2; --gate-scales)`)
  return out
}

/**
 * Review PV-1 / PV-7: a node setting other than the default (the scenario's own kit options and base policy, at the pick's stage buff)
 * replaces the default only when it beats THE DEFAULT under the setting check (since 2026-12-10 by chance, `chancePreferred`; before,
 * `settingPreference` on `checkScales`, kept for reference and tests): the question is
 * "change how I play?", not "is the pick better than the runner-up?". `preferred` undefined = the check was not run (--no-setting-check:
 * the pick is kept, unchecked). A default that fails to run (a sim error) while the pick runs is replaced.
 */
export function adoptSetting(o: { pick: number, def: number, preferred?: boolean, pickFails?: boolean, defFails?: boolean }): { chosen: number, why: 'default' | 'passed' | 'default fails' | 'not checked' | 'kept default' } {
  if (o.pick === o.def) return { chosen: o.def, why: 'default' }
  if (o.defFails && !o.pickFails) return { chosen: o.pick, why: 'default fails' }
  if (o.preferred === undefined) return { chosen: o.pick, why: 'not checked' }
  return o.preferred ? { chosen: o.pick, why: 'passed' } : { chosen: o.def, why: 'kept default' }
}

/**
 * Setting choice by chance (user 2026-12-10, setting-choice-design-2026-12.md: 2b with V2, then "the fair version"). The event A = "one
 * attempt beats the default's result" (MoC: clears in fewer cycles than the default's expected-value clear; PF / AS: >= gate-min more
 * points than the median of the default's seeds) is measured for BOTH plays by Monte Carlo at the stage's own HP (NouSR
 * `BattleSetup.random`: enemy targets, crits, the enemies' targets of allies and their Imprisonment of allies drawn). A pick other than the default replaces it when
 * (1) the Wilson 95% lower bound of P_pick(A) is at least `--min-chance` (default 0.2) and (2) P_pick(A) - P_default(A) is above 0 at
 * its Newcombe 95% lower bound (the default can reach the same result by luck: the pick must be better at it, not only able to).
 * The default stays the reported fallback; with R attempts (`--attempts`, default 3, reported only) P_R = 1 - (1 - p)^R and the
 * expected banked result P_R x pick + (1 - P_R) x default. Pricing stays expected value (decision 2026-12-09).
 */
export const DEFAULT_MIN_CHANCE = 0.2
export const DEFAULT_ATTEMPTS = 3
export const DEFAULT_MC_SEEDS = 200

/** One seeded attempt (sim.ts `SimOut.monteCarlo`): NouSR's clear cycle (game Cycles Used = cycle - 1), PF / AS game points. */
/**
 * One seeded attempt. `av`: the AV to clear (MoC), a seed that does not clear counting the AV the run went to (no penalty terms:
 * a failed attempt costs the window); `uncapped`: objective.ts `uncappedPoints` (PF / AS); both for the value engine's attempt price
 * (user 2026-12-25).
 */
export interface SeedOutcome { cleared: boolean, cycle?: number, clearedAt?: number, points?: number, av?: number, uncapped?: number, downed: number, error?: string }

/** Wilson score interval of k successes in n trials (z = 1.96: 95%). */
export function wilson(k: number, n: number, z = 1.96): { low: number, high: number } {
  if (!(Number.isInteger(k) && Number.isInteger(n) && n > 0 && k >= 0 && k <= n)) throw new Error(`wilson: needs 0 <= k <= n, n >= 1 whole numbers; got ${k} / ${n}`)
  const p = k / n, z2 = z * z
  const mid = (p + z2 / (2 * n)) / (1 + z2 / n)
  const half = (z / (1 + z2 / n)) * Math.sqrt(p * (1 - p) / n + z2 / (4 * n * n))
  return { low: Math.max(0, mid - half), high: Math.min(1, mid + half) }
}

/**
 * The default's result a pick's attempt must beat. MoC: the default's expected-value clear cycle (NouSR count; undefined = the
 * default does not clear, so any clear beats it). PF / AS: the median of the default's own seeded points (NaN = none).
 */
export type BeatRef = { mode: 'moc', cycle?: number } | { mode: 'pf' | 'as', points: number }

/** Whether one attempt beats the default (MoC: clears in fewer cycles; PF / AS: >= (1 + minRel) x the default's points). */
export function beatsDefault(seed: SeedOutcome, ref: BeatRef, minRel: number): boolean {
  if (seed.error !== undefined) return false
  if (ref.mode === 'moc') return seed.cleared && seed.cycle !== undefined && (ref.cycle === undefined || seed.cycle < ref.cycle)
  if (seed.points === undefined || !Number.isFinite(seed.points)) return false
  return Number.isNaN(ref.points) ? seed.points > 0 : seed.points >= ref.points * (1 + minRel) && seed.points > ref.points
}

/** The median of the finite values (NaN when none). */
export function median(xs: number[]): number {
  const v = xs.filter(Number.isFinite).sort((a, b) => a - b)
  if (!v.length) return NaN
  const m = v.length >> 1
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2
}

/** Chance that one attempt beats the default: k of n seeds, p = k / n and its Wilson 95% interval; `errors` = seeds that failed to run. */
export function chanceToBeat(seeds: SeedOutcome[], ref: BeatRef, minRel: number): { k: number, n: number, p: number, low: number, high: number, errors: number } {
  const n = seeds.length
  if (!n) throw new Error('chanceToBeat: no seeds')
  const k = seeds.filter(s => beatsDefault(s, ref, minRel)).length
  return { k, n, p: k / n, ...wilson(k, n), errors: seeds.filter(s => s.error !== undefined).length }
}

/**
 * Newcombe's hybrid score interval (method 10) for p1 - p2 of two independent binomials, from each one's Wilson interval:
 * low = d - sqrt((p1 - l1)^2 + (u2 - p2)^2), high = d + sqrt((u1 - p1)^2 + (p2 - l2)^2), d = p1 - p2.
 */
export function newcombe(k1: number, n1: number, k2: number, n2: number, z = 1.96): { diff: number, low: number, high: number } {
  const a = wilson(k1, n1, z), b = wilson(k2, n2, z), p1 = k1 / n1, p2 = k2 / n2
  return { diff: p1 - p2, low: p1 - p2 - Math.hypot(p1 - a.low, b.high - p2), high: p1 - p2 + Math.hypot(a.high - p1, p2 - b.low) }
}

/**
 * Early stopping (user 2026-12-14, perf-2026-12.md 6.6: "B", group sequential). The setting check and the chance search look at their
 * seeds in four looks (`looksOf`: a quarter of the seeds each); at an interim look a comparison stops once it is clear at
 * LOOK_Z = 3.0 (Haybittle-Peto: the interim bound is strict enough that the last look keeps today's 95% rule unchanged); the last
 * look is today's rule on every seed. Seed i is the same battle however the looks cut the seeds (sim.ts seed parts), so a comparison
 * that reaches the last look gives exactly today's result. `--no-early-stop` plays every seed.
 */
export const LOOK_Z = 3.0

/** The looks over `seeds` seeds: a quarter each, rounded, ascending, the last = all (one look when there are fewer than 4 seeds). */
export function looksOf(seeds: number): number[] {
  if (!(Number.isInteger(seeds) && seeds >= 1)) throw new Error(`looksOf: needs a whole number of seeds >= 1, got ${seeds}`)
  return [...new Set([1, 2, 3, 4].map(j => Math.max(1, Math.round((seeds * j) / 4))))]
}

/**
 * The setting check at an interim look (`chancePreferred`'s rule at `z`): 'pass' when the pick clears both bounds, 'fail' when it
 * cannot (its chance's upper bound below `minChance`, or the difference's upper bound at or below 0), else undefined (look again).
 * Without the default's seeds (they failed to run) only the first bound applies, as in the caller's fallback.
 */
export function interimVerdict(pick: { k: number, n: number }, def: { k: number, n: number } | undefined, minChance: number, z = LOOK_Z): 'pass' | 'fail' | undefined {
  const w = wilson(pick.k, pick.n, z)
  const d = def ? newcombe(pick.k, pick.n, def.k, def.n, z) : undefined
  if (w.low >= minChance && (!d || d.low > 0)) return 'pass'
  if (w.high < minChance || (d && d.high <= 0)) return 'fail'
  return undefined
}

/**
 * The chance search at an interim look: true when a build with k beating seeds of n cannot reach the search's bar (its score k + 1
 * must exceed `bar`) even if its remaining `total - n` seeds beat at its chance's upper bound at `z`. Its score so far, k + 1, is then
 * at most `bar`, so the search never takes it.
 */
export function cannotReach(k: number, n: number, total: number, bar: number, z = LOOK_Z): boolean {
  if (!(n < total)) return false
  return k + (total - n) * wilson(k, n, z).high + 1 <= bar
}

/**
 * The fair verdict (user 2026-12-10): preferred when the pick's chance of A has its lower bound at `minChance` or above AND beats the
 * default's chance of the same event (Newcombe lower bound > 0). The caller then applies `adoptSetting`.
 */
export function chancePreferred(pick: { k: number, n: number, low: number }, def: { k: number, n: number }, minChance: number): { preferred: boolean, diff: { diff: number, low: number, high: number } } {
  const diff = newcombe(pick.k, pick.n, def.k, def.n)
  return { preferred: pick.low >= minChance && diff.low > 0, diff }
}

/** P_R = 1 - (1 - p)^R: the chance that at least one of R attempts beats the default. */
export function withAttempts(p: number, attempts: number): number {
  if (!(p >= 0 && p <= 1) || !(Number.isInteger(attempts) && attempts >= 1)) throw new Error(`withAttempts: p in [0, 1] and a whole number of attempts >= 1; got ${p} / ${attempts}`)
  return 1 - (1 - p) ** attempts
}

/**
 * Expected banked result after R attempts: P_R x (the mean result of the attempts that beat the default) + (1 - P_R) x the default's
 * (an approximation: the first beating attempt is banked, not the best of several). MoC in game cycles, PF / AS in points.
 */
export function expectedBanked(seeds: SeedOutcome[], ref: BeatRef, minRel: number, attempts: number, defaultValue: number): number {
  const wins = seeds.filter(s => beatsDefault(s, ref, minRel))
  const pR = withAttempts(wins.length / seeds.length, attempts)
  if (!wins.length) return defaultValue
  const win = wins.reduce((t, s) => t + (ref.mode === 'moc' ? s.cycle! - 1 : s.points!), 0) / wins.length
  return pR * win + (1 - pR) * defaultValue
}

/** MoC: P(clear by game cycle k) per attempt, k = 0 .. the last cycle any seed cleared in (cumulative). */
export function clearByCycle(seeds: SeedOutcome[]): Array<{ cycles: number, p: number }> {
  const done = seeds.filter(s => s.error === undefined && s.cleared && s.cycle !== undefined).map(s => s.cycle! - 1)
  if (!done.length || !seeds.length) return []
  const last = Math.max(...done)
  return Array.from({ length: last + 1 }, (_, k) => ({ cycles: k, p: done.filter(c => c <= k).length / seeds.length }))
}

/**
 * Share of seeded attempts that clear the node (user 2026-12-18: the clear chance shown next to EV, the measure on clear-or-wipe
 * nodes such as AS 3023 node 2, where HP can go negative and the down-risk column reads n/a): k cleared of the n seeds that ran,
 * p = k / n with its Wilson 95% interval. Seeds that failed to run are left out of n (they are reported separately). Undefined
 * when no seed ran.
 */
export function clearShare(seeds: SeedOutcome[]): { k: number, n: number, p: number, low: number, high: number } | undefined {
  const ran = seeds.filter(s => s.error === undefined)
  if (!ran.length) return undefined
  const k = ran.filter(s => s.cleared).length
  return { k, n: ran.length, p: k / ran.length, ...wilson(k, ran.length) }
}

// ------------------------------------------------------------- chance-scored relic search (user 2026-12-10)

/** A run's clear as the chance search reads it (NouSR cycle count; game Cycles Used = cycle - 1). */
export interface ClearOf { cleared: boolean, cycle?: number }

/**
 * Starward step 2 runs a second relic search scored by the seeded chance for a MoC (setting, default) pair only where the
 * expected-value run cannot rank the builds: the pick's EV build already clears in fewer cycles than the default's (or the default
 * does not clear), so every build that keeps that clear is the same to EV, while the chance of one attempt doing it differs
 * (Node 1, 2026-12-10: Rin's 4-piece Eagle 13% -> 29% at the same EV result).
 */
export function chanceSearchApplies(mode: string, pick: ClearOf | undefined, def: ClearOf | undefined): boolean {
  if (mode !== 'moc' || !pick?.cleared || pick.cycle === undefined) return false
  if (!def?.cleared || def.cycle === undefined) return true
  return pick.cycle < def.cycle
}

/**
 * The chance search's score of one build: k seeds of n beat the default's result, but only if the build's own EV run keeps the
 * start's clear (cleared, in no more cycles); otherwise 0, so the search never trades the EV result for luck. k + 1 keeps a
 * relative gain finite when the start beats no seed.
 */
/**
 * The chance search's score of one build: k (search seeds that beat the default's result) + 1 while the build's EV run still clears
 * in at most the start build's cycles, else 0, so no move that loses the EV clear is taken and a build with k = 0 still beats one
 * that lost the clear.
 */
export function chanceScore(k: number, ev: ClearOf | undefined, start: ClearOf): number {
  if (!ev?.cleared || ev.cycle === undefined || !start.cleared || start.cycle === undefined) return 0
  return ev.cycle <= start.cycle ? k + 1 : 0
}

/** Units that count: an insignificant gain is 0 (a loss keeps its value). */
export const countedUnits = (v: ScoredPlacement): number => (v.significant === false && v.units > 0 ? 0 : v.units)

/** Per mode, the best feasible placement by units (SPD-lowering ones only when `allowSpdLowering`). */
export function bestPerMode<T extends ScoredPlacement>(all: T[], nModes: number, allowSpdLowering: boolean): Array<T | undefined> {
  return Array.from({ length: nModes }, (_, mi) => all
    .filter(v => v.m === mi && !v.infeasible && (allowSpdLowering || !v.spdLowering))
    .sort((a, b) => countedUnits(b) - countedUnits(a))[0])
}

/** Value of a relic: sum over modes of max(0, best counted units). */
export const relicUnits = (best: Array<ScoredPlacement | undefined>): number => best.reduce((t, v) => t + Math.max(0, v ? countedUnits(v) : 0), 0)

/**
 * The per-scale change a mode's best placement brings if the optimizer would equip it: it passes the benefit check (`worth`;
 * when not given, a positive mean), else none.
 */
const equipped = (v: ScoredPlacement | undefined): ScoredPlacement | undefined => (v && (v.worth ?? v.units > 0) && !v.deltas.some(x => x === -Infinity) ? v : undefined)

/**
 * Gain of levelling over equipping as is. `best15[m]` / `bestNow[m]`: the modes' best placements of the +15 relic and the relic
 * as it is now; `base[m]` = the mode's roster value per scale. Compared with `gainPaired` / `gainPasses` (paired per HP scale, or
 * per seed on a chance-priced node; unpaired when the two sit on differently paired nodes).
 */
export function levellingGain(best15: Array<ScoredPlacement | undefined>, bestNow: Array<ScoredPlacement | undefined>, base: number[][], minRel: number, k = DEFAULT_NOISE_K): { units: number, worth: boolean, perMode: number[][] } {
  const perMode = base.map((b, m) => gainPaired(equipped(best15[m]), equipped(bestNow[m]), b).d)
  return { units: relicUnits(best15) - relicUnits(bestNow), worth: base.some((b, m) => gainPasses(equipped(best15[m]), equipped(bestNow[m]), b, minRel, k)), perMode }
}

/** Paired samples of a gain (`ScoredPlacement.deltas` with its pairing and base). */
export interface Paired { deltas: number[], pairing?: string, base?: number[] }

/**
 * `a` minus `b` (undefined = no change: zeros) as paired samples, with the base each is relative to. Same pairing (both per HP
 * scale, or both on one chance node's seeds), or one side absent: the index-wise difference (`d`), as before. Different pairings
 * (one on a chance node's seeds, one per HP scale) have no common pairing: `d` is undefined and the comparison is unpaired
 * (`unpaired`: difference of the means, SEs in quadrature, difference of the mean relative gains).
 */
export function gainPaired(a: Paired | undefined, b: Paired | undefined, modeBase: number[]): { d: number[], base: number[], unpaired?: { mean: number, se: number, rel: number } } {
  if (a && b && (a.pairing ?? '') !== (b.pairing ?? '')) {
    const sa = sampleStats(a.deltas), sb = sampleStats(b.deltas)
    const rel = (x: Paired) => sampleStats(x.deltas.map((d, s) => d / Math.max(1e-9, Math.abs((x.base ?? modeBase)[s])))).mean
    const mean = sa.mean - sb.mean
    return { d: [mean], base: [NaN], unpaired: { mean, se: Math.hypot(sa.se, sb.se), rel: rel(a) - rel(b) } }
  }
  const ref = a ?? b
  const n = ref ? ref.deltas.length : modeBase.length
  const x = a?.deltas ?? Array(n).fill(0), z = b?.deltas ?? Array(n).fill(0)
  return { d: x.map((v, s) => v - z[s]), base: ref?.base ?? modeBase }
}

/** The benefit check (`passes`: mean > k x SE and >= minRel) on `a` over `b` (`gainPaired`); unpaired: the same two tests on the unpaired mean and SE. */
export function gainPasses(a: Paired | undefined, b: Paired | undefined, modeBase: number[], minRel: number, k = DEFAULT_NOISE_K): boolean {
  const g = gainPaired(a, b, modeBase)
  if (g.unpaired) return g.unpaired.mean > k * g.unpaired.se && g.unpaired.rel >= minRel
  return passes(g.d, g.base, minRel, k)
}

// ---------------------------------------------- chance-priced banked MoC nodes (user 2026-12-12; chance-banked-design-2026-12.md)
// A banked MoC node whose expected-value run downs allies is valued by its clear chance: seeded attempts at the stage's own HP
// (common random numbers for the baseline and every placement), the event "clears in at most the banked game Cycles Used", priced
// as expected banked cycles after R attempts with a fallback F, at the engine's 100 AV per MoC cycle.

/** Default seeds per chance-priced run (`--chance-seeds`). */
export const DEFAULT_CHANCE_SEEDS = 200
/** The value engine's MoC price of one game cycle in AV (value.ts `toUnits`: MoC AV / 100 = cycles). */
export const AV_PER_CYCLE = 100

/** `--banked-result 1=0,3=10`: node (1-based) -> the game Cycles Used banked there. */
export function parseBankedResult(s: string | undefined): Map<number, number> {
  const out = new Map<number, number>()
  if (s === undefined || s === '') return out
  for (const part of s.split(',')) {
    const m = /^\s*(\d+)\s*=\s*(\d+)\s*$/.exec(part)
    if (!m || Number(m[1]) < 1) throw new Error(`--banked-result "${s}": use node=cycles[,node=cycles] (node 1..3, game Cycles Used >= 0), e.g. 1=0`)
    if (out.has(Number(m[1]))) throw new Error(`--banked-result "${s}": node ${m[1]} given twice`)
    out.set(Number(m[1]), Number(m[2]))
  }
  return out
}

/**
 * One attempt matches the banked result: it clears in at most `banked` game Cycles Used (NouSR cycle - 1); `banked` undefined = it
 * clears at all. A seed that failed to run, or a clear without a whole cycle count >= 1, is an error (fail fast).
 */
export function attemptMatches(s: SeedOutcome, banked: number | undefined): boolean {
  if (s.error !== undefined) throw new Error(`chance-priced node: a seeded run failed: ${s.error}`)
  if (!s.cleared) return false
  if (s.cycle === undefined || !Number.isInteger(s.cycle) || s.cycle < 1) throw new Error(`chance-priced node: a clear without a valid cycle count (${String(s.cycle)})`)
  return banked === undefined || s.cycle - 1 <= banked
}

/**
 * The fallback of a chance-priced node: F = the game Cycles Used banked when all R attempts fail (`--chance-fallback`; default
 * banked + 1), and gap = F - banked, the cycles one matching attempt saves. Without a banked result the gap is 1 cycle and no
 * fallback may be given.
 */
export function chanceFallback(banked: number | undefined, fallback: number | undefined): { gap: number, fallback?: number } {
  if (banked === undefined) {
    if (fallback !== undefined) throw new Error('--chance-fallback needs --banked-result for the node (the fallback is in game Cycles Used)')
    return { gap: 1 }
  }
  if (!(Number.isInteger(banked) && banked >= 0)) throw new Error(`banked result ${banked}: a whole number of game cycles >= 0`)
  const f = fallback ?? banked + 1
  if (!(Number.isFinite(f) && f > banked)) throw new Error(`--chance-fallback ${f}: must be more cycles than the banked result ${banked}`)
  return { gap: f - banked, fallback: f }
}

/** Expected banked game cycles after R attempts: P_R x banked + (1 - P_R) x fallback (`withAttempts`). */
export function expectedBankedCycles(p: number, attempts: number, banked: number, fallback: number): number {
  const pR = withAttempts(p, attempts)
  return pR * banked + (1 - pR) * fallback
}

/** The paired change of the per-attempt chance: p0 -> p1 over the same seeds, its SE from the per-seed differences, and the seeds that moved. */
export function chanceChange(x0: boolean[], x1: boolean[]): { n: number, p0: number, p1: number, diff: number, se: number, better: number, worse: number } {
  const n = x0.length
  if (!n || x1.length !== n) throw new Error(`chanceChange: needs the same seeds on both builds (${x0.length} / ${x1.length})`)
  const d = x1.map((v, i) => Number(v) - Number(x0[i]))
  const st = sampleStats(d)
  return { n, p0: x0.filter(Boolean).length / n, p1: x1.filter(Boolean).length / n, diff: st.mean, se: st.se, better: d.filter(v => v > 0).length, worse: d.filter(v => v < 0).length }
}

/**
 * Per-seed paired price samples in AV (higher = better): d_i = c x (x1_i - x0_i), c = AV_PER_CYCLE x gap x the secant slope of
 * P_R between p0 and p1 (the derivative R (1 - p)^(R - 1) when they are equal). mean(d) = AV_PER_CYCLE x gap x (P_R(p1) - P_R(p0))
 * exactly (the change in expected banked cycles, as AV), and the noise rule on d is the paired test on the chance itself.
 */
export function chanceDeltas(x0: boolean[], x1: boolean[], attempts: number, gap: number): number[] {
  if (!(gap > 0 && Number.isFinite(gap))) throw new Error(`chanceDeltas: gap ${gap} must be a positive number of cycles`)
  const { p0, p1 } = chanceChange(x0, x1)
  const slope = p1 !== p0 ? (withAttempts(p1, attempts) - withAttempts(p0, attempts)) / (p1 - p0) : attempts * (1 - p0) ** (attempts - 1)
  const c = AV_PER_CYCLE * gap * slope
  return x1.map((v, i) => c * (Number(v) - Number(x0[i])))
}

/** The pairing tag of a chance-priced node's samples: same node entry and seed set = paired per seed. */
export const chancePairing = (entry: number, baseSeed: number, seeds: number): string => `chance:${entry}:${baseSeed}:${seeds}`

// ------------------------------------------------------------------------------------------- set bonuses (user 2026-12-06)
// Breaking a set is judged by the sim, not excluded: the stat proxy cannot see a set bonus, so each active bonus tier of each
// fielded member is MEASURED once per run (value.ts: one piece of the set relabelled to a set the member does not wear; stats
// identical, only the tier drops) and a breaking placement's proxy is its stat gain minus the measured value of the tier it
// loses. Finding when breaking a 4-piece pays is where the computational approach beats a human.

/** Active bonus tier of `n` pieces of one set: cavern 2 = 4-piece, 1 = 2-piece; planar 1 = 2-piece. */
export const setTier = (n: number, planar: boolean): number => (planar ? (n >= 2 ? 1 : 0) : n >= 4 ? 2 : n >= 2 ? 1 : 0)
/** Pieces per set among the member's sets of one kind (cavern or planar). */
export function setCounts(sets: string[]): Map<string, number> {
  const c = new Map<string, number>()
  for (const s of sets) c.set(s, (c.get(s) ?? 0) + 1)
  return c
}
/** Bonus tiers lost when piece `index` of `sets` (one kind) becomes set `to`: e.g. [{ set, from: 2, to: 1 }] = 4-piece -> 2-piece. */
export function tiersLost(sets: string[], index: number, to: string, planar: boolean): Array<{ set: string, from: number, to: number }> {
  return tiersLostMany(sets, new Map([[index, to]]), planar)
}
/** `tiersLost` for several pieces changed at once (index -> new set), e.g. a set relabel of a whole kind (setceiling.ts). */
export function tiersLostMany(sets: string[], changes: Map<number, string>, planar: boolean): Array<{ set: string, from: number, to: number }> {
  const before = setCounts(sets), after = setCounts(sets.map((s, i) => changes.get(i) ?? s))
  return [...before].map(([set, n]) => ({ set, from: setTier(n, planar), to: setTier(after.get(set) ?? 0, planar) })).filter(x => x.to < x.from)
}
/** "4->2" / "2->0" for a lost tier, in pieces as the game counts bonuses. */
export const tierLabel = (t: { from: number, to: number }, _planar: boolean): string => `${2 * t.from}->${2 * t.to}` // tier x = 2x pieces
/**
 * The measuring clone: `r` with its set relabelled (main stat, substats, level and slot untouched), so only the set count of the
 * member changes. `setId` / `name` must be a set of the same kind the member does not wear (one piece of a set gives no bonus).
 */
export function relabelSet<T extends { set_id: string, name?: string, _uid?: string }>(r: T, setId: string, name: string, uid: string): T {
  return { ...r, set_id: setId, name, _uid: uid }
}

/**
 * The set-bonus value the screen prices a break with, conservatively: an apparent LOSS from breaking (mean > 0) is always charged,
 * but a GAIN from breaking (mean < 0) is credited only when it passes the noise rule (`significantGain` on the negated deltas).
 * A long, step-like node (MoC 1036 n3, ~1,300 AV) moves by +-100 AV from any change; Anaxa's Eagle 4-piece there measured -22 /
 * -16 / +163 / +137 / +102 AV (mean "-0.73 bars"), which priced every Body piece on her as a gain and filled the prefilter with
 * Body pieces (2026-12-06 run). The screen only orders: every placement is still simulated and benefit-checked.
 */
export function pricedBonus(deltas: number[], units: number, k = DEFAULT_NOISE_K): number {
  if (!sampleStats(deltas).n) return 0 // nothing measured
  if (units >= 0) return units
  return significantGain(deltas.map(d => -d), k) ? units : 0
}

// ------------------------------------------------------------------------------------- adaptive HP scales (user 2026-12-06)

/**
 * A node's step noise: the residual sd of its value against the enemy-HP scale after a straight-line fit (a smooth node follows
 * the line; kill-timing steps scatter around it). Needs >= 3 scales; NaN otherwise.
 */
export function nodeJitter(scales: number[], values: number[]): number {
  const n = scales.length
  if (n < 3) return NaN
  const mx = scales.reduce((t, x) => t + x, 0) / n, my = values.reduce((t, x) => t + x, 0) / n
  const sxx = scales.reduce((t, x) => t + (x - mx) ** 2, 0)
  const b = sxx > 0 ? scales.reduce((t, x, i) => t + (x - mx) * (values[i] - my), 0) / sxx : 0
  const res = values.map((y, i) => y - (my + b * (scales[i] - mx)))
  return Math.sqrt(res.reduce((t, r) => t + r * r, 0) / (n - 2))
}

/** Smallest mean gain the noise rule detects at this jitter: a paired delta has sd ~ sqrt(2) x jitter, so k x sqrt(2) x jitter / sqrt(n). */
export const minDetectable = (jitter: number, n: number, k = DEFAULT_NOISE_K): number => (k * Math.SQRT2 * jitter) / Math.sqrt(n)

/** n enemy-HP scales evenly over [lo, hi] (the same range as the standard ones), rounded to 1e-6. */
export const evenScales = (lo: number, hi: number, n: number): number[] => Array.from({ length: n }, (_, i) => Math.round((lo + ((hi - lo) * i) / (n - 1)) * 1e6) / 1e6)

// ------------------------------------------------------------------------------------------- node settings (ledger 66)
// A node's setting (Cacophony / Finality's Axiom, kit options such as Pearl's Technique target) is the player's choice, made per
// build: valuing a relic at the setting a Starward run picked under ANOTHER scoring (expected / capped PF points tie at the cap and
// the first setting wins) inflates or hides gains. The engine re-ranks the node's settings under its own scoring, simulates the top
// few, and values every build (baseline and with the relic) at its best one.

/**
 * "Euphoria + pearl.technique_target=sw + policy=j1" -> { stageBuff: 'Euphoria', kitOptions: { pearl: { technique_target: 'sw' } },
 * policy: 'j1' } (the policy variant's name: policy-variants.ts; the run JSON's `policyVariants` holds its edits). A part
 * `<pick id>=<member key>` other than `policy=` is a player pick (player-picks.ts, job nemesis-pick): "nemesis=sunday" -> { picks:
 * { nemesis: 'sunday' } }.
 */
export function parseSettingLabel(label: string): { stageBuff?: string, kitOptions?: Record<string, Record<string, string>>, policy?: string, picks?: Record<string, string> } {
  const out: { stageBuff?: string, kitOptions?: Record<string, Record<string, string>>, policy?: string, picks?: Record<string, string> } = {}
  for (const part of label.split(' + ').map(s => s.trim()).filter(Boolean)) {
    const m = /^([^.=\s]+)\.([^=\s]+)=(.+)$/.exec(part)
    const p = /^policy=([A-Za-z0-9_-]+)$/.exec(part)
    const k = /^([a-z][a-z0-9_]*)=([a-z][a-z0-9_]*)$/.exec(part)
    if (p) {
      if (out.policy !== undefined) throw new Error(`setting "${label}": two policy variants`)
      out.policy = p[1]
    } else if (m) out.kitOptions = { ...out.kitOptions, [m[1]]: { ...out.kitOptions?.[m[1]], [m[2]]: m[3] } }
    else if (k) {
      if (out.picks?.[k[1]] !== undefined) throw new Error(`setting "${label}": two picks for "${k[1]}"`)
      out.picks = { ...out.picks, [k[1]]: k[2] }
    }
    else if (out.stageBuff !== undefined) throw new Error(`setting "${label}": two stage buffs`)
    else out.stageBuff = part
  }
  return out
}

/**
 * Review PV-6: the scenario options of a Starward run that the value engine must re-apply when it re-reads the run (its
 * `provenance.options`): `stage-cycles` (default the mode's), `targeting`, `eidolon` ("robin=2,key=n", priced eidolons). Options the
 * engine cannot honour are refused rather than silently dropped: `hp-scale` (the engine sets enemy HP per scale itself).
 * `candidates` (the run's own team list, as given on its command line) is returned: the engine finds each team there first, then
 * among the default candidates (2026-12-25: a MoC-only run made with --candidates).
 */
export function runOverrides(options: Record<string, unknown> | undefined, defaultCycles: number, file = 'run'): { cycles: number, targeting?: string, eidolons?: Record<string, number>, candidates?: string[] } {
  const o = options ?? {}
  const given = (k: string) => o[k] !== undefined && o[k] !== null && o[k] !== false
  if (given('hp-scale') && Number(o['hp-scale']) !== 1) throw new Error(`${file}: made with --hp-scale ${String(o['hp-scale'])}; the value engine sets the enemy HP per scale itself and cannot re-read it`)
  const cycles = given('stage-cycles') ? Number(o['stage-cycles']) : defaultCycles
  if (!Number.isInteger(cycles) || cycles < 1) throw new Error(`${file}: stage-cycles ${String(o['stage-cycles'])}`)
  let eidolons: Record<string, number> | undefined
  if (given('eidolon')) {
    eidolons = Object.fromEntries(String(o.eidolon).split(',').map(kv => kv.split('=')).map(([k, v]) => {
      const e = Number(v)
      if (!k?.trim() || !Number.isInteger(e) || e < 0 || e > 6) throw new Error(`${file}: eidolon "${String(o.eidolon)}" is not key=0..6[,key=n]`)
      return [k.trim(), e]
    }))
  }
  const candidates = given('candidates') ? String(o.candidates).split(',').map(s => s.trim()).filter(Boolean) : undefined
  if (candidates && !candidates.length) throw new Error(`${file}: candidates "${String(o.candidates)}" names no team`)
  return { cycles, ...(given('targeting') && { targeting: String(o.targeting) }), ...(eidolons && { eidolons }), ...(candidates && { candidates }) }
}

/** The labels to simulate for a node: the run's own setting first, then the best others by `score` (higher = better), `k` in all. */
export function topSettings(rows: Array<{ label: string, score: number }>, chosen: string, k: number): string[] {
  const others = rows.filter(r => r.label !== chosen && Number.isFinite(r.score)).sort((a, b) => b.score - a.score).map(r => r.label)
  return [chosen, ...others].slice(0, Math.max(1, k))
}

/** Index of the best candidate by its mean over the given scales (higher = better); ties keep the earliest (the run's own). */
export function bestSettingIndex(valuesPerCandidate: number[][]): number {
  let best = 0, bestMean = -Infinity
  valuesPerCandidate.forEach((vs, i) => {
    const ok = vs.filter(Number.isFinite)
    const mean = ok.length === vs.length && ok.length ? ok.reduce((t, x) => t + x, 0) / ok.length : -Infinity
    if (mean > bestMean + 1e-9) { best = i; bestMean = mean }
  })
  return best
}
