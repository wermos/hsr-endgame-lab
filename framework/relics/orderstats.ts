/** Order statistics over an empirical distribution of non-negative gains (used by optimizer/recon.ts; first written for the archived recon2.ts). */

/**
 * E[max(0, best of k draws)] for samples sorted ascending: integral over x >= 0 of (1 - F(x)^k) dx. With `pHit` < 1 the
 * samples describe only the draws that "hit" (e.g. a box with the right main stat); the others count as gain 0.
 */
export function expectedMaxOfK(sorted: number[], k: number, pHit = 1): number {
  if (k === 0) return 0
  const n = sorted.length
  let e = 0,
    prev = 0
  for (let i = 0; i < n; i++) {
    const x = sorted[i]
    // F(x) = (1 - pHit) + pHit x (share of the samples below x): a draw misses (gain 0) with probability 1 - pHit.
    if (x > prev) {
      e += (x - prev) * (1 - (1 - pHit + pHit * (i / n)) ** k)
      prev = x
    }
  }
  return e
}

/** E[best gain in one slot] when N boxes are opened and each lands in this slot with probability pSlot (and hits with pHit). */
export function expectedSlotGain(sorted: number[], N: number, pSlot = 1 / 6, pHit = 1): number {
  let e = 0,
    pk = (1 - pSlot) ** N
  for (let k = 0; k <= N; k++) {
    if (k > 0) pk *= (((N - k + 1) / k) * pSlot) / (1 - pSlot)
    if (pk > 1e-12) e += pk * expectedMaxOfK(sorted, k, pHit)
  }
  return e
}
