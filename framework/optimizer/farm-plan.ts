/**
 * Pure maths of the farm check (farm.ts; tests: farm-plan.test.ts). No NouSR imports.
 *
 * A domain's value per run = FIVE_STARS_PER_RUN x E[value of one random 5-star drop], the expectation taken stratum by stratum.
 * Strata = (slot, main stat) (relics/drops.ts `dropStrata` gives set x slot x main stat). The domain's two sets are PAIRED per draw
 * (review FA-1): the farm draws every set's drop i of a (slot, main stat) on the same lines (common random numbers), so the sets'
 * values of one draw are not independent; `pairedStratum` combines them per draw, w_i = sum over sets of share x v(set, i), and the
 * stratified standard error runs over those w: sqrt(sum p^2 x var(w) / n).
 * Zero-inflated strata (review FA-2): a rare stratum whose n draws are all 0 has sample variance 0, which would hide it from the SE.
 * `domainEstimate` floors such a stratum's variance at that of a Bernoulli hit with Laplace's q = 1 / (n + 2) and the largest value a
 * drop of that slot reached anywhere in the run (`unseen`), and reports the rule-of-three bound (3 / n x that value) on the mean
 * those strata may hide; `neymanAllocation` spends extra draws where p x sd (floored) is largest (`--extra-samples`).
 */
import type { Domain } from '../relics/drops.ts'

/**
 * The set a drop is valued with (exact, not a screen): its own set when a fielded member wears at least one piece of it; else the
 * kind's shared "unworn" class. One piece of a set nobody wears cannot make any set bonus (a bonus needs 2 pieces), and it
 * breaks a worn set exactly as any other foreign piece does, so every unworn set of a kind gives the same value for the same
 * slot, main stat and lines.
 */
export function valuationClass(setId: string, kind: Domain['kind'], worn: ReadonlySet<string>): string {
  return worn.has(setId) ? setId : `unworn-${kind}`
}

/** The real set the unworn class of a kind is simulated with: the lowest set id of that kind nobody wears. */
export function unwornSet(domains: Domain[], kind: Domain['kind'], worn: ReadonlySet<string>): { id: string, name: string } {
  const free = domains.filter(d => d.kind === kind).flatMap(d => d.sets).filter(s => !worn.has(s.id)).sort((a, b) => Number(a.id) - Number(b.id))
  if (!free.length) throw new Error(`every ${kind} set is worn: no unworn class`)
  return free[0]
}

export interface StratumSample {
  /** Probability of the stratum among the domain's drops. */
  p: number
  /** Values of the sampled drops (error-bar units, >= 0); undefined = not simulated (counted 0). */
  values?: number[]
  /** P(a drop of this stratum helps); default the share of `values` above HELPS (`pairedStratum` sets it per set). */
  helps?: number
  /** FA-2: the value a hit could have when every draw is 0 (the largest value seen in the slot); 0 / undefined = no floor. */
  unseen?: number
}

/** Mean and sample variance (n - 1; 0 for one value) of a stratum's drops. */
export function stratumStats(values: number[]): { n: number, mean: number, variance: number } {
  const n = values.length
  if (!n) throw new Error('stratum without samples')
  const mean = values.reduce((t, x) => t + x, 0) / n
  const variance = n > 1 ? values.reduce((t, x) => t + (x - mean) ** 2, 0) / (n - 1) : 0
  return { n, mean, variance }
}

/**
 * One (slot, main stat) stratum of a domain from its sets' paired draws (review FA-1): `sets[s].values[i]` = draw i of set s, drawn on
 * the same lines for every set; w_i = sum over sets of share x value. Shares must sum to 1 and every set needs the same draws.
 */
export function pairedStratum(p: number, sets: Array<{ share: number, values: number[] }>, unseen?: number): StratumSample {
  if (!sets.length) throw new Error('paired stratum without sets')
  const n = sets[0].values.length
  if (!n || sets.some(x => x.values.length !== n)) throw new Error(`paired stratum: every set needs the same draws (${sets.map(x => x.values.length).join(' / ')})`)
  const tot = sets.reduce((t, x) => t + x.share, 0)
  if (Math.abs(tot - 1) > 1e-9) throw new Error(`paired stratum: set shares sum to ${tot}, not 1`)
  const values = Array.from({ length: n }, (_, i) => sets.reduce((t, x) => t + x.share * x.values[i], 0))
  const helps = sets.reduce((t, x) => t + x.share * x.values.filter(v => v > HELPS).length / n, 0)
  return { p, values, helps, ...(unseen && unseen > 0 && { unseen }) }
}

/** FA-2: the variance floor of a stratum whose n draws are all 0: a Bernoulli hit of size `unseen` at Laplace's q = 1 / (n + 2). */
export const zeroFloorVariance = (n: number, unseen: number): number => { const q = 1 / (n + 2); return q * (1 - q) * unseen ** 2 }

export interface DomainEstimate {
  /** E[value of one random drop], error-bar units. */
  mean: number
  /** Its standard error (stratified over paired strata, all-zero strata floored: FA-2); strata not simulated add none. */
  se: number
  /** The same without the floor (the plain sample variances). */
  seRaw: number
  /** Probability mass of the simulated strata, and of the others (counted 0). */
  massSimulated: number
  massScreened: number
  /** P(a random drop has a value > 0). */
  pHelps: number
  /** FA-2: simulated strata whose draws were all 0, their probability mass, and the rule-of-three bound on the mean they may hide. */
  zeroStrata: number
  zeroMass: number
  unseenBound: number
}

/** The domain's E[value of one drop] from its strata (their p must sum to 1). */
export function domainEstimate(strata: StratumSample[]): DomainEstimate {
  const mass = strata.reduce((t, s) => t + s.p, 0)
  if (Math.abs(mass - 1) > 1e-9) throw new Error(`strata sum to ${mass}, not 1`)
  let mean = 0, var2 = 0, varRaw = 0, massSimulated = 0, pHelps = 0, zeroStrata = 0, zeroMass = 0, unseenBound = 0
  for (const s of strata) {
    if (!s.values) continue
    const st = stratumStats(s.values)
    const zero = s.values.every(v => v <= HELPS)
    const variance = zero && s.unseen ? Math.max(st.variance, zeroFloorVariance(st.n, s.unseen)) : st.variance
    mean += s.p * st.mean
    var2 += s.p ** 2 * variance / st.n
    varRaw += s.p ** 2 * st.variance / st.n
    massSimulated += s.p
    pHelps += s.p * (s.helps ?? s.values.filter(v => v > HELPS).length / st.n)
    if (zero) { zeroStrata++; zeroMass += s.p; unseenBound += s.p * Math.min(1, 3 / st.n) * (s.unseen ?? 0) }
  }
  return { mean, se: Math.sqrt(var2), seRaw: Math.sqrt(varRaw), massSimulated, massScreened: 1 - massSimulated, pHelps, zeroStrata, zeroMass, unseenBound }
}
/** A drop "helps" when its value is above this (error-bar units; values are sums of floored-at-0 placement gains). */
export const HELPS = 1e-9

/**
 * Neyman allocation (FA-2, `--extra-samples`): `extra` more draws split over the items in proportion to `weight` (p x sd, the sd
 * floored as in `domainEstimate`), largest remainders first; all-zero weights get none (nothing to learn there by this rule).
 */
export function neymanAllocation(weights: number[], extra: number): number[] {
  if (!Number.isInteger(extra) || extra < 0) throw new Error(`extra draws ${extra}: a non-negative integer`)
  const tot = weights.reduce((t, w) => t + Math.max(0, w), 0)
  if (!(tot > 0) || !extra) return weights.map(() => 0)
  const raw = weights.map(w => (extra * Math.max(0, w)) / tot)
  const out = raw.map(Math.floor)
  let left = extra - out.reduce((t, x) => t + x, 0)
  for (const i of raw.map((_, i) => i).sort((a, b) => (raw[b] - out[b]) - (raw[a] - out[a]) || a - b)) { if (left <= 0) break; out[i]++; left-- }
  return out
}

/** Per run (FIVE_STARS_PER_RUN drops) and per 40 TP (runs of `tpCost` TP), with their standard errors. */
export function runValue(perDrop: { mean: number, se: number }, fiveStars: number, tpCost: number): { perRun: number, perRunSe: number, per40: number, per40Se: number } {
  if (!(tpCost > 0)) throw new Error(`TP cost ${tpCost}`)
  const perRun = fiveStars * perDrop.mean, perRunSe = fiveStars * perDrop.se
  return { perRun, perRunSe, per40: perRun * 40 / tpCost, per40Se: perRunSe * 40 / tpCost }
}

/** Adds `w` to `key` (contributions to a domain's value, by character / slot). */
export function addShare(m: Map<string, number>, key: string, w: number): void { m.set(key, (m.get(key) ?? 0) + w) }

/** The `n` largest contributions with their share of the total (the total of all contributions, which equals the estimate). */
export function topShares(m: Map<string, number>, n: number): Array<{ key: string, value: number, share: number }> {
  const total = [...m.values()].reduce((t, x) => t + x, 0)
  return [...m].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, n).map(([key, value]) => ({ key, value, share: total > 0 ? value / total : 0 }))
}

export interface FarmRow { kind: 'cavern' | 'planar', name: string, per40: number, per40Se: number }

/** Below this per 40 TP (error-bar units) a domain counts as worth nothing to the current builds. */
export const NOTHING = 0.005

/** The verdict's outcome: which kind wins (beyond k SE), 'tie', 'neither' (both ~0), 'one' (one kind valued) or 'none'. */
export interface FarmOutcome { kind: 'cavern' | 'planar' | 'tie' | 'neither' | 'one' | 'none', cavern?: FarmRow, planar?: FarmRow, d?: number, s?: number }

export function farmOutcome(rows: FarmRow[], k = 2): FarmOutcome {
  const best = (kind: FarmRow['kind']) => rows.filter(r => r.kind === kind).sort((a, b) => b.per40 - a.per40)[0]
  const c = best('cavern'), p = best('planar')
  if (!c || !p) return { kind: c || p ? 'one' : 'none', ...(c && { cavern: c }), ...(p && { planar: p }) }
  if (c.per40 < NOTHING && p.per40 < NOTHING) return { kind: 'neither', cavern: c, planar: p }
  // Caverns drop Head / Hands / Body / Feet, planar extractions Sphere / Rope: the two winners never share a draw, so their estimates
  // are independent and the SE of the difference is exactly the root sum of squares (review FA-1; not "conservative").
  const d = c.per40 - p.per40, s = Math.hypot(c.per40Se, p.per40Se)
  return { kind: Math.abs(d) <= k * s ? 'tie' : d > 0 ? 'cavern' : 'planar', cavern: c, planar: p, d, s }
}

/**
 * "Cavern or planar today?": the best domain of each kind by value per 40 TP; one beats the other when the difference is more
 * than `k` standard errors (sampling error only: the drop model's guesses FD1-FD5 move both, and FD1 scales a kind as a whole; see
 * `robustnessText`). Winner's curse (review FA-6, not corrected): each winner is the best of 15-17 noisy estimates, so its value is
 * biased up and its SE understates the uncertainty of "the best"; common random numbers keep it moderate inside a kind. Check a close
 * call by re-running the two winners with fresh draws (`--domains a,b --seed-salt 1`).
 */
export function farmVerdict(rows: FarmRow[], k = 2): string {
  const o = farmOutcome(rows, k)
  const show = (r: FarmRow) => `${r.name} (${r.per40.toFixed(3)} +- ${r.per40Se.toFixed(3)} bars per 40 TP)`
  const c = o.cavern!, p = o.planar!
  switch (o.kind) {
    case 'none': return 'No domain was valued.'
    case 'one': { const only = (o.cavern ?? o.planar)!; return `Only ${only.kind === 'cavern' ? 'caverns' : 'planar extractions'} were valued; the best is ${show(only)}.` }
    case 'neither': return `Neither: no domain's drops are expected to help the current builds (best cavern ${show(c)}, best planar ${show(p)}).`
    case 'tie': return `Too close to call: the best cavern ${show(c)} and the best planar ${show(p)} are within ${k} standard errors (difference ${o.d!.toFixed(3)} +- ${o.s!.toFixed(3)}); farm either, or run more --samples on these two.`
    default: {
      const [w, l] = o.kind === 'cavern' ? [c, p] : [p, c]
      return `${w.kind === 'cavern' ? 'Cavern' : 'Planar'} today: ${show(w)} beats the best ${l.kind === 'cavern' ? 'cavern' : 'planar'}, ${show(l)} (difference ${Math.abs(o.d!).toFixed(3)} +- ${o.s!.toFixed(3)}, more than ${k} standard errors).`
    }
  }
}

/** The part of an outcome a sensitivity check compares: the kind and, when one kind wins, the winning domain. */
const outcomeKey = (o: FarmOutcome) => (o.kind === 'cavern' ? `cavern ${o.cavern!.name}` : o.kind === 'planar' ? `planar ${o.planar!.name}` : o.kind)
const outcomeShort = (o: FarmOutcome) => (o.kind === 'cavern' ? `cavern (${o.cavern!.name})` : o.kind === 'planar' ? `planar (${o.planar!.name})` : o.kind === 'tie' ? 'too close' : o.kind)

/**
 * FA-5: the verdict recomputed under the drop model's other plausible values (FD1 planar five-stars per run, FD5 Feet SPD odds; the
 * drops' values do not depend on them, only the weights do). "robust to FD1 / FD5" when every variant gives the same outcome.
 */
export function robustnessText(base: FarmOutcome, variants: Array<{ label: string, outcome: FarmOutcome }>): string {
  if (!variants.length) return ''
  const moved = variants.filter(v => outcomeKey(v.outcome) !== outcomeKey(base))
  if (!moved.length) return `robust to FD1 / FD5 (same outcome at ${variants.map(v => v.label).join(', ')})`
  const same = variants.filter(v => !moved.includes(v)).map(v => v.label)
  return `DEPENDS on the drop model (FD1 / FD5): ${moved.map(v => `${v.label} -> ${outcomeShort(v.outcome)}`).join('; ')}${same.length ? ` (same at ${same.join(', ')})` : ''}`
}

// ---- the noise rule's false-positive rate (FA-4) ----
/** ln Gamma(x), Lanczos (g = 7, 9 terms). */
export function lnGamma(x: number): number {
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61503916999185, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lnGamma(1 - x)
  x -= 1
  let a = c[0]
  const t = x + 7.5
  for (let i = 1; i < 9; i++) a += c[i] / (x + i)
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a)
}

/** P(T > t) for Student's t with `df` degrees of freedom (Simpson on the density from 0 to t; t >= 0). */
export function tTail(t: number, df: number): number {
  if (!(df > 0) || !(t >= 0)) throw new Error(`tTail(${t}, ${df})`)
  const lc = lnGamma((df + 1) / 2) - lnGamma(df / 2) - 0.5 * Math.log(df * Math.PI)
  const f = (x: number) => Math.exp(lc - ((df + 1) / 2) * Math.log(1 + (x * x) / df))
  const n = 4000, h = t / n
  let s = f(0) + f(t)
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(i * h)
  return 0.5 - (s * h) / 3
}

/**
 * The noise rule (value-rules.ts `significantGain`: mean > k x SE over n paired HP scales) is a one-sided t-test with n - 1 degrees of
 * freedom: a placement with no real effect passes with this probability (normal per-scale deltas): 5.8% at 5 scales, 4.0% at 9.
 */
export const falsePositiveRate = (nScales: number, k: number): number => tTail(k, nScales - 1)

/**
 * A 32-bit seed from a string (FNV-1a). The farm check seeds by slot and main stat, so every set is valued on the same drawn lines
 * (common random numbers: domains differ by their sets, not by sampling luck) and no draw depends on which domains a run selects.
 */
export function seedOf(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) }
  return h >>> 0
}
