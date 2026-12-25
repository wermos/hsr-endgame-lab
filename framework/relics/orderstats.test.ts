import { test } from 'node:test'
import assert from 'node:assert/strict'
import { expectedMaxOfK, expectedSlotGain } from './orderstats.ts'

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

test('max of k over a two-point distribution is exact', () => {
  // half the draws 0, half 1: E[max of k] = 1 - 0.5^k
  const s = [0, 0, 1, 1]
  for (const k of [0, 1, 2, 3, 7]) assert.ok(Math.abs(expectedMaxOfK(s, k) - (k ? 1 - 0.5 ** k : 0)) < 1e-12, `k=${k}`)
})

test('max of k matches brute force resampling from the same samples', () => {
  const r = rng(7)
  const s = Array.from({ length: 500 }, () => Math.max(0, r() - 0.8) * r()).sort((a, b) => a - b)
  for (const k of [1, 3, 10]) {
    let acc = 0
    const T = 200000
    for (let t = 0; t < T; t++) {
      let m = 0
      for (let j = 0; j < k; j++) m = Math.max(m, s[Math.floor(r() * s.length)])
      acc += m
    }
    assert.ok(Math.abs(acc / T - expectedMaxOfK(s, k)) < 2e-3 * Math.max(1e-3, expectedMaxOfK(s, k)) + 2e-5, `k=${k}`)
  }
})

test('slot gain over N boxes matches brute force (random slot, best kept)', () => {
  const r = rng(11)
  const s = Array.from({ length: 300 }, () => (r() < 0.1 ? r() : 0)).sort((a, b) => a - b)
  for (const N of [1, 6, 30]) {
    let acc = 0
    const T = 100000
    for (let t = 0; t < T; t++) {
      let m = 0
      for (let b = 0; b < N; b++) if (r() < 1 / 6) m = Math.max(m, s[Math.floor(r() * s.length)])
      acc += m
    }
    const want = expectedSlotGain(s, N)
    assert.ok(Math.abs(acc / T - want) < 0.02 * want + 2e-4, `N=${N}: ${acc / T} vs ${want}`)
  }
})

test('a hit probability below 1 equals padding the samples with zeros', () => {
  const r = rng(5)
  const hits = Array.from({ length: 50 }, () => r()).sort((a, b) => a - b)
  // pHit = 0.25: the same as 50 hits + 150 zeros
  const padded = [...Array(150).fill(0), ...hits]
  for (const k of [1, 4, 20]) assert.ok(Math.abs(expectedMaxOfK(hits, k, 0.25) - expectedMaxOfK(padded, k)) < 1e-12, `k=${k}`)
  for (const N of [6, 60]) assert.ok(Math.abs(expectedSlotGain(hits, N, 1 / 6, 0.25) - expectedSlotGain(padded, N)) < 1e-12, `N=${N}`)
  assert.ok(expectedMaxOfK(hits, 4, 0.25) < expectedMaxOfK(hits, 4), 'misses lower the expectation')
})
