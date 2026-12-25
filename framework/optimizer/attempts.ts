/**
 * Pricing by attempts (user 2026-12-25, option B of attempt-pricing-design-2026-12.md): the expected banked result after k attempts,
 * read off a sample of seeded attempts (crits, enemy targets, allies' targets and crowd control drawn; value-rules.ts `SeedOutcome`).
 *
 * One attempt's result is in the mode's own unit: MoC game Cycles Used (an attempt that does not clear counts as `failCycles`, the
 * whole simulated window), PF / AS game points. The banked result of k attempts is the best of them, so its expectation over the
 * empirical distribution of n seeds is exact (k draws with replacement): with the values sorted from worst to best,
 * P(best of k <= the i-th) = (i / n)^k. A roster's value is the sum over its nodes (each node's attempts are its own).
 *
 * Decisions compare two rosters on the SAME seeds (seed i is the same battle draw stream for both builds), so the gain's standard
 * error comes from a paired bootstrap over seed indices (deterministic). The rule is the noise rule (user 2026-12-06): a gain counts
 * when mean > k x SE. Pure; no sims.
 */
import type { SeedOutcome } from './value-rules'

export type AttemptMode = 'moc' | 'pf' | 'as'

/** MoC: fewer cycles is better; PF / AS: more points. */
export const lowerIsBetter = (mode: AttemptMode): boolean => mode === 'moc'

/** One attempt's result: MoC game Cycles Used (`failCycles` when it does not clear), PF / AS points (0 when none). */
export function attemptValue(s: SeedOutcome, mode: AttemptMode, failCycles: number): number {
  if (s.error !== undefined) throw new Error(`attemptValue: a seed that failed to run (${s.error}) has no result`)
  if (mode === 'moc') return s.cleared && s.cycle !== undefined ? Math.min(failCycles, s.cycle - 1) : failCycles
  const p = s.points ?? 0
  if (!Number.isFinite(p)) throw new Error(`attemptValue: points ${p} are not finite`)
  return p
}

/**
 * Expected best of k attempts drawn from `values` (with replacement): exact for the empirical distribution. `lowerIsBetter`: the best is
 * the smallest value.
 */
export function expectedBestOf(values: readonly number[], k: number, lowerIsBetter: boolean): number {
  const n = values.length
  if (!n) throw new Error('expectedBestOf: no values')
  if (!(Number.isInteger(k) && k >= 1)) throw new Error(`expectedBestOf: k must be a whole number >= 1, got ${k}`)
  // Sorted worst to best; P(best of k is at most the i-th worst-to-best) = (i / n)^k.
  const v = [...values].sort((a, b) => (lowerIsBetter ? b - a : a - b))
  let e = 0
  for (let i = 1; i <= n; i++) e += v[i - 1] * ((i / n) ** k - ((i - 1) / n) ** k)
  return e
}

/** The distribution of the best of k attempts: value -> probability (for a roster's chance of reaching a total, `chanceOfTotal`). */
export function bestOfDistribution(values: readonly number[], k: number, lowerIsBetter: boolean): Map<number, number> {
  const n = values.length
  if (!n) throw new Error('bestOfDistribution: no values')
  const v = [...values].sort((a, b) => (lowerIsBetter ? b - a : a - b))
  const out = new Map<number, number>()
  for (let i = 1; i <= n; i++) out.set(v[i - 1], (out.get(v[i - 1]) ?? 0) + ((i / n) ** k - ((i - 1) / n) ** k))
  return out
}

/** MoC: the chance that the nodes' banked results (independent, best of k each) sum to at most `target` (full stars: 12). */
export function chanceOfTotal(nodes: ReadonlyArray<readonly number[]>, k: number, target: number): number {
  let dist = new Map<number, number>([[0, 1]])
  for (const vals of nodes) {
    const d = bestOfDistribution(vals, k, true)
    const next = new Map<number, number>()
    for (const [a, pa] of dist) for (const [b, pb] of d) next.set(a + b, (next.get(a + b) ?? 0) + pa * pb)
    dist = next
  }
  let p = 0
  for (const [t, q] of dist) if (t <= target + 1e-9) p += q
  return p
}

/** A roster's expected banked total: the sum over its nodes of the expected best of k (each node's values one per seed). */
export function expectedBanked(nodes: ReadonlyArray<readonly number[]>, k: number, lowerIsBetter: boolean): number {
  return nodes.reduce((t, vals) => t + expectedBestOf(vals, k, lowerIsBetter), 0)
}

/** Small deterministic generator (mulberry32) for the bootstrap: the same inputs always give the same SE. */
function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface BankedGain {
  /** Gain of `b` over `a` in the mode's unit, positive = `b` better (MoC: cycles saved; PF / AS: points gained). */
  mean: number
  /** Paired bootstrap standard error of `mean`. */
  se: number
  /** `a`'s expected banked total (the base for a relative gain). */
  base: number
}

/**
 * The gain of roster `b` over roster `a`, both node x seed values on the same seeds (seed i of node j is the same draw stream in both),
 * with a paired bootstrap SE over the seed indices (`resamples` draws, deterministic). Every node must have the same number of seeds
 * in `a` and `b`.
 */
export function pairedBankedGain(
  a: ReadonlyArray<readonly number[]>,
  b: ReadonlyArray<readonly number[]>,
  k: number,
  mode: AttemptMode,
  resamples = 400,
  seed = 1,
): BankedGain {
  if (a.length !== b.length) throw new Error(`pairedBankedGain: ${a.length} vs ${b.length} nodes`)
  a.forEach((x, j) => {
    if (x.length !== b[j].length || !x.length) throw new Error(`pairedBankedGain: node ${j + 1} has ${x.length} vs ${b[j].length} seeds`)
  })
  const low = lowerIsBetter(mode)
  const sign = low ? 1 : -1
  const gainOf = (pa: ReadonlyArray<readonly number[]>, pb: ReadonlyArray<readonly number[]>) =>
    sign * (expectedBanked(pa, k, low) - expectedBanked(pb, k, low))
  const mean = gainOf(a, b)
  // Each node sorted once (worst to best, a stable index order); a resample counts how often it drew each seed and walks the sorted
  // order with those counts, which is the sorted resample itself: the same draws, products and sums as sorting every resample
  // (`pairedBankedGainSlow` in the tests), bit for bit, about 9x faster (the third speed pass, 2026-12-25: it ran on the main thread
  // while workers waited).
  const prep = a.map((x, j) => {
    const n = x.length,
      w = new Float64Array(n)
    for (let i = 1; i <= n; i++) w[i - 1] = (i / n) ** k - ((i - 1) / n) ** k
    const order = (v: readonly number[]) => Array.from(v.keys()).sort((p, q) => (low ? v[q] - v[p] : v[p] - v[q]))
    return { n, w, xa: x, xb: b[j], oa: order(x), ob: order(b[j]), c: new Uint32Array(n) }
  })
  const walk = (o: number[], v: readonly number[], c: Uint32Array, w: Float64Array) => {
    let e = 0,
      pos = 0
    for (const s of o) for (let m = c[s]; m > 0; m--) e += v[s] * w[pos++]
    return e
  }
  const r = rng(seed)
  const reps: number[] = []
  for (let t = 0; t < resamples; t++) {
    let ea = 0,
      eb = 0
    for (const p of prep) {
      p.c.fill(0)
      for (let i = 0; i < p.n; i++) p.c[Math.floor(r() * p.n)]++
    }
    for (const p of prep) {
      ea += walk(p.oa, p.xa, p.c, p.w)
      eb += walk(p.ob, p.xb, p.c, p.w)
    }
    reps.push(sign * (ea - eb))
  }
  const m = reps.reduce((t, x) => t + x, 0) / reps.length
  const se = Math.sqrt(reps.reduce((t, x) => t + (x - m) ** 2, 0) / Math.max(1, reps.length - 1))
  return { mean, se, base: expectedBanked(a, k, low) }
}

/**
 * One attempt's value in the value engine's smooth measure (user 2026-12-25, option (a) of attempt-pricing-design-2026-12.md: relics
 * outlive the period, so not the banked Cycles Used): MoC AV to clear (`av`; a seed that does not clear counts the AV the run went to,
 * the window; lower is better), PF / AS uncapped points (`uncapped`, objective.ts `uncappedPoints`). Undefined when the seed carries no
 * such value (not a stage run).
 */
export function smoothValue(s: SeedOutcome, mode: AttemptMode): number | undefined {
  if (s.error !== undefined) return undefined
  const v = mode === 'moc' ? s.av : s.uncapped
  return v !== undefined && Number.isFinite(v) ? v : undefined
}

/**
 * The one decision rule (maintenance plan 2.1, user 2026-12-26: "one rule makes sense"): `b` replaces `a` when its paired best-of-k gain
 * on the same seeds is > noiseK x SE and >= minRel of `a`'s expected banked result. EV at x1 only screens; this decides the setting
 * check, the chance search, the final pass and the benefit check alike.
 */
export interface Decision extends BankedGain {
  /** The gain relative to |a's expected banked result|. */
  rel: number
  worth: boolean
}

export function decide(
  a: ReadonlyArray<readonly number[]>,
  b: ReadonlyArray<readonly number[]>,
  k: number,
  mode: AttemptMode,
  noiseK: number,
  minRel: number,
): Decision {
  const g = pairedBankedGain(a, b, k, mode)
  const rel = g.mean / Math.max(1e-12, Math.abs(g.base))
  return { ...g, rel, worth: g.mean > noiseK * g.se && rel >= minRel }
}

/**
 * The rule at an interim look of a group-sequential check (early stopping, user 2026-12-14; z = value-rules.ts LOOK_Z): 'fail' when the
 * gain cannot plausibly be positive (mean + z x SE <= 0), 'pass' when it is clear at z and above the floor, else undefined (look again).
 */
export function interimDecision(d: Decision, z: number, minRel: number): 'pass' | 'fail' | undefined {
  if (d.mean + z * d.se <= 0) return 'fail'
  if (d.mean > z * d.se && d.rel >= minRel) return 'pass'
  return undefined
}

export interface AttemptVerdict extends BankedGain {
  /** mean > noiseK x SE and mean >= minGain (the 1% floor in the mode's unit). */
  worth: boolean
}

/** The value engine's rule on attempts: the gain of `to` over `from` (node x seed, same seeds) passes the noise rule and the floor. */
export function attemptVerdict(
  from: ReadonlyArray<readonly number[]>,
  to: ReadonlyArray<readonly number[]>,
  k: number,
  mode: AttemptMode,
  noiseK: number,
  minGain: number,
): AttemptVerdict {
  const g = pairedBankedGain(from, to, k, mode)
  return { ...g, worth: g.mean > noiseK * g.se && g.mean >= minGain }
}
