/**
 * Pure maths of the farm check (farm.ts; tests: farm-plan.test.ts). No NouSR imports.
 *
 * A domain's value per run = FIVE_STARS_PER_RUN x E[value of one random 5-star drop], the expectation taken stratum by stratum:
 * E = sum over (set, slot, main stat) of p(stratum) x E[value | stratum] (relics/drops.ts `dropStrata`); each stratum contributes
 * the mean of its sampled drops, and the standard error of the domain's estimate is the stratified one: sqrt(sum p^2 x var / n).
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
}

/** Mean and sample variance (n - 1; 0 for one value) of a stratum's drops. */
export function stratumStats(values: number[]): { n: number, mean: number, variance: number } {
  const n = values.length
  if (!n) throw new Error('stratum without samples')
  const mean = values.reduce((t, x) => t + x, 0) / n
  const variance = n > 1 ? values.reduce((t, x) => t + (x - mean) ** 2, 0) / (n - 1) : 0
  return { n, mean, variance }
}

export interface DomainEstimate {
  /** E[value of one random drop], error-bar units. */
  mean: number
  /** Its standard error (stratified sampling; strata not simulated add none). */
  se: number
  /** Probability mass of the simulated strata, and of the others (counted 0). */
  massSimulated: number
  massScreened: number
  /** P(a random drop has a value > 0). */
  pHelps: number
}

/** The domain's E[value of one drop] from its strata (their p must sum to 1). */
export function domainEstimate(strata: StratumSample[]): DomainEstimate {
  const mass = strata.reduce((t, s) => t + s.p, 0)
  if (Math.abs(mass - 1) > 1e-9) throw new Error(`strata sum to ${mass}, not 1`)
  let mean = 0, var2 = 0, massSimulated = 0, pHelps = 0
  for (const s of strata) {
    if (!s.values) continue
    const st = stratumStats(s.values)
    mean += s.p * st.mean
    var2 += s.p ** 2 * st.variance / st.n
    massSimulated += s.p
    pHelps += s.p * s.values.filter(v => v > HELPS).length / st.n
  }
  return { mean, se: Math.sqrt(var2), massSimulated, massScreened: 1 - massSimulated, pHelps }
}
/** A drop "helps" when its value is above this (error-bar units; values are sums of floored-at-0 placement gains). */
export const HELPS = 1e-9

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

/**
 * "Cavern or planar today?": the best domain of each kind by value per 40 TP; one beats the other when the difference is more
 * than `k` standard errors (sampling error only: the drop model's guesses FD1-FD5 move both, and FD1 scales a kind as a whole).
 */
export function farmVerdict(rows: FarmRow[], k = 2): string {
  const best = (kind: FarmRow['kind']) => rows.filter(r => r.kind === kind).sort((a, b) => b.per40 - a.per40)[0]
  const c = best('cavern'), p = best('planar')
  const show = (r: FarmRow) => `${r.name} (${r.per40.toFixed(3)} +- ${r.per40Se.toFixed(3)} bars per 40 TP)`
  if (!c || !p) {
    const only = c ?? p
    return only ? `Only ${only.kind === 'cavern' ? 'caverns' : 'planar extractions'} were valued; the best is ${show(only)}.` : 'No domain was valued.'
  }
  if (c.per40 < NOTHING && p.per40 < NOTHING) return `Neither: no domain's drops are expected to help the current builds (best cavern ${show(c)}, best planar ${show(p)}).`
  const d = c.per40 - p.per40, s = Math.hypot(c.per40Se, p.per40Se)
  if (Math.abs(d) <= k * s) return `Too close to call: the best cavern ${show(c)} and the best planar ${show(p)} are within ${k} standard errors (difference ${d.toFixed(3)} +- ${s.toFixed(3)}); farm either, or run more --samples on these two.`
  const [w, l] = d > 0 ? [c, p] : [p, c]
  return `${w.kind === 'cavern' ? 'Cavern' : 'Planar'} today: ${show(w)} beats the best ${l.kind === 'cavern' ? 'cavern' : 'planar'}, ${show(l)} (difference ${Math.abs(d).toFixed(3)} +- ${s.toFixed(3)}, more than ${k} standard errors).`
}

/**
 * A 32-bit seed from a string (FNV-1a). The farm check seeds by slot and main stat, so every set is valued on the same drawn lines
 * (common random numbers: domains differ by their sets, not by sampling luck) and no draw depends on which domains a run selects.
 */
export function seedOf(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) }
  return h >>> 0
}
