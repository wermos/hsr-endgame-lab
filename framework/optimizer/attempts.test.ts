// node --test attempts.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  attemptValue,
  bestOfDistribution,
  chanceOfTotal,
  decide,
  expectedBanked,
  expectedBestOf,
  interimDecision,
  pairedBankedGain,
} from './attempts.ts'

const close = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`)

test('attemptValue: MoC game Cycles Used, a fail counts as the window; PF / AS points', () => {
  assert.equal(attemptValue({ cleared: true, cycle: 3, downed: 0 }, 'moc', 30), 2)
  assert.equal(attemptValue({ cleared: false, downed: 4 }, 'moc', 30), 30)
  assert.equal(attemptValue({ cleared: true, cycle: 40, downed: 0 }, 'moc', 30), 30)
  assert.equal(attemptValue({ cleared: true, points: 3247, downed: 0 }, 'as', 30), 3247)
  assert.equal(attemptValue({ cleared: false, downed: 4 }, 'pf', 30), 0)
  assert.throws(() => attemptValue({ cleared: false, downed: 0, error: 'boom' }, 'moc', 30))
})

test('expectedBestOf: k = 1 is the mean; a coin flip best of 2 / 3 by hand', () => {
  close(expectedBestOf([1, 2, 3, 6], 1, true), 3)
  // Values 10 (clear) and 30 (fail), half each: best of 2 is 30 only when both fail (1/4): 10 x 3/4 + 30 x 1/4 = 15.
  close(expectedBestOf([10, 30], 2, true), 15)
  close(expectedBestOf([30, 10, 10, 30], 3, true), (10 * 7) / 8 + 30 / 8)
  // Higher is better: points 0 or 40,000: best of 3 is 40,000 x 7/8.
  close(expectedBestOf([0, 40000], 3, false), 35000)
})

test('expectedBestOf matches a brute-force enumeration of every k-tuple', () => {
  const vals = [14, 13, 30, 18, 13, 26, 30]
  for (const low of [true, false]) {
    for (const k of [1, 2, 3]) {
      let sum = 0,
        cnt = 0
      const rec = (depth: number, best: number) => {
        if (depth === k) {
          sum += best
          cnt++
          return
        }
        for (const v of vals) rec(depth + 1, depth === 0 ? v : low ? Math.min(best, v) : Math.max(best, v))
      }
      rec(0, NaN)
      close(expectedBestOf(vals, k, low), sum / cnt, 1e-9)
    }
  }
})

test('bestOfDistribution sums to 1 and gives the same mean; chanceOfTotal convolves nodes', () => {
  const vals = [1, 1, 2, 30]
  const d = bestOfDistribution(vals, 3, true)
  close(
    [...d.values()].reduce((a, b) => a + b, 0),
    1,
  )
  close(
    [...d].reduce((t, [v, p]) => t + v * p, 0),
    expectedBestOf(vals, 3, true),
  )
  // Node A: 1 always; node B: 10 or 30 half each. Best of 2: B = 10 with 3/4. Total <= 12 with 3/4.
  close(
    chanceOfTotal(
      [
        [1, 1],
        [10, 30],
      ],
      2,
      12,
    ),
    0.75,
  )
  close(
    chanceOfTotal(
      [
        [1, 1],
        [10, 30],
      ],
      2,
      10,
    ),
    0,
  )
  close(
    chanceOfTotal(
      [
        [1, 1],
        [10, 30],
      ],
      1,
      31,
    ),
    1,
  )
})

test('expectedBanked sums the nodes', () => {
  close(expectedBanked([[10, 30], [2]], 2, true), 15 + 2)
})

test('pairedBankedGain: sign, deterministic, a pure-noise swap is not a gain', () => {
  // b clears every seed a fails: a sure gain on the same seeds.
  const a = [[13, 30, 13, 30, 13, 30, 13, 30]]
  const b = [[13, 13, 13, 13, 13, 13, 13, 13]]
  const g = pairedBankedGain(a, b, 3, 'moc')
  close(g.mean, expectedBestOf(a[0], 3, true) - 13)
  assert.ok(g.mean > 0)
  close(g.base, expectedBestOf(a[0], 3, true))
  assert.deepEqual(pairedBankedGain(a, b, 3, 'moc'), g)
  const rev = pairedBankedGain(b, a, 3, 'moc')
  close(rev.mean, -g.mean)
  // Points: higher is better, so the sign follows.
  const p = pairedBankedGain([[100, 200]], [[200, 200]], 1, 'pf')
  close(p.mean, 50)
  // The same values in another seed order: mean 0, SE > 0, no gain at 2 SE.
  const n = pairedBankedGain([[13, 30, 13, 30, 13, 30]], [[30, 13, 30, 13, 30, 13]], 1, 'moc')
  close(n.mean, 0)
  assert.ok(n.se > 0 && !(n.mean > 2 * n.se))
  assert.throws(() => pairedBankedGain([[1, 2]], [[1]], 1, 'moc'))
  assert.throws(() => pairedBankedGain([[1]], [[1], [2]], 1, 'moc'))
})

test('pairedBankedGain: a real 13-point clear-rate gain on 200 seeds passes 2 SE, one on 20 seeds does not', () => {
  // Node 2 shape: a clears 50% (14 or the 30 fail), b clears 63.5%, with 36% of seeds flipping either way (the measured pairing).
  const make = (n: number) => {
    const a: number[] = [],
      b: number[] = []
    let s = 7
    const r = () => {
      s = (s * 1103515245 + 12345) % 2147483648
      return s / 2147483648
    }
    for (let i = 0; i < n; i++) {
      const ca = r() < 0.5
      const cb = ca ? r() < 0.77 : r() < 0.5
      a.push(ca ? 14 : 30)
      b.push(cb ? 14 : 30)
    }
    return { a: [a], b: [b] }
  }
  const big = make(200),
    small = make(20)
  const gb = pairedBankedGain(big.a, big.b, 1, 'moc')
  assert.ok(gb.mean > 2 * gb.se, `200 seeds: ${gb.mean} vs SE ${gb.se}`)
  const gs = pairedBankedGain(small.a, small.b, 1, 'moc')
  assert.ok(!(gs.mean > 2 * gs.se), `20 seeds: ${gs.mean} vs SE ${gs.se}`)
})

test('pairedBankedGain resamples the same seeds for both rosters: b = a - 1 on every seed has SE 0', () => {
  const a = [[13, 30, 18, 26, 14, 30, 21, 16]]
  const b = [a[0].map(v => v - 1)]
  const g = pairedBankedGain(a, b, 1, 'moc')
  close(g.mean, 1)
  close(g.se, 0, 1e-9)
})

test('smoothValue: MoC AV to clear, PF / AS uncapped points; nothing for a failed seed', async () => {
  const { smoothValue } = await import('./attempts.ts')
  assert.equal(smoothValue({ cleared: true, av: 812.5, uncapped: 1, downed: 0 }, 'moc'), 812.5)
  assert.equal(smoothValue({ cleared: true, av: 1, uncapped: 41250, downed: 0 }, 'pf'), 41250)
  assert.equal(smoothValue({ cleared: false, downed: 0, error: 'x', av: 3 }, 'moc'), undefined)
  assert.equal(smoothValue({ cleared: true, downed: 0 }, 'as'), undefined)
})

test('attemptVerdict: a steady AV saving passes, one under the floor or inside the noise does not', async () => {
  const { attemptVerdict } = await import('./attempts.ts')
  const from = [[900, 1000, 1100, 950, 1050, 980, 1020, 1010]]
  const to = [from[0].map(v => v - 40)]
  assert.equal(attemptVerdict(from, to, 3, 'moc', 2, 10).worth, true)
  assert.equal(attemptVerdict(from, to, 3, 'moc', 2, 50).worth, false)
  const swap = [[1000, 900, 950, 1100, 980, 1050, 1010, 1020]]
  assert.equal(attemptVerdict(from, swap, 1, 'moc', 2, 0).worth, false)
})

// The bootstrap as first written (sort every resample): the reference the one-sort version must match bit for bit.
function pairedBankedGainSlow(a: number[][], b: number[][], k: number, mode: 'moc' | 'pf' | 'as', resamples = 400, seed = 1) {
  const low = mode === 'moc',
    sign = low ? 1 : -1
  const gainOf = (pa: number[][], pb: number[][]) => sign * (expectedBanked(pa, k, low) - expectedBanked(pb, k, low))
  let s0 = seed >>> 0
  const r = () => {
    s0 = (s0 + 0x6d2b79f5) >>> 0
    let t = s0
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const reps: number[] = []
  for (let t = 0; t < resamples; t++) {
    const ra: number[][] = [],
      rb: number[][] = []
    a.forEach((x, j) => {
      const xa: number[] = [],
        xb: number[] = []
      for (let i = 0; i < x.length; i++) {
        const s = Math.floor(r() * x.length)
        xa.push(x[s])
        xb.push(b[j][s])
      }
      ra.push(xa)
      rb.push(xb)
    })
    reps.push(gainOf(ra, rb))
  }
  const m = reps.reduce((t, x) => t + x, 0) / reps.length
  return { mean: gainOf(a, b), se: Math.sqrt(reps.reduce((t, x) => t + (x - m) ** 2, 0) / Math.max(1, reps.length - 1)) }
}

test('pairedBankedGain (one sort per node) equals the sort-every-resample bootstrap bit for bit', () => {
  let z = 12345
  const rnd = () => {
    z = (Math.imul(z, 1103515245) + 12345) >>> 0
    return z / 4294967296
  }
  for (let c = 0; c < 40; c++) {
    const mode = (['moc', 'pf', 'as'] as const)[c % 3],
      nodes = 1 + (c % 3),
      n = [2, 7, 50, 200][c % 4],
      k = 1 + (c % 3)
    // MoC: few distinct values (many ties, 30 = not cleared); PF / AS: points with fractions.
    const val = () => (mode === 'moc' ? [1, 2, 3, 14, 30][Math.floor(rnd() * 5)] : 20000 + rnd() * 20000)
    const a = Array.from({ length: nodes }, () => Array.from({ length: n }, val))
    const b = a.map(x => x.map(v => (rnd() < 0.3 ? val() : v)))
    const fast = pairedBankedGain(a, b, k, mode, 100 + c, c + 1),
      slow = pairedBankedGainSlow(a, b, k, mode, 100 + c, c + 1)
    assert.ok(
      Object.is(fast.mean, slow.mean) && Object.is(fast.se, slow.se),
      `case ${c}: ${fast.mean}/${fast.se} vs ${slow.mean}/${slow.se}`,
    )
  }
})

test('decide: the one rule (gain > k SE and >= the floor of the base); interimDecision stops a clear loser or a clear winner', () => {
  // PF points: b is a + 150 on every seed (SE 0): a 1% floor on a base of ~10,200 passes, a 2% floor does not.
  const a = [Array.from({ length: 40 }, (_, i) => 10_000 + 37 * ((i * 7) % 11))]
  const b = [a[0].map(x => x + 150)]
  const d = decide(a, b, 3, 'pf', 2, 0.01)
  assert.ok(d.se < 1e-9)
  assert.ok(d.worth && Math.abs(d.mean - 150) < 1e-9 && d.rel > 0.014)
  assert.equal(decide(a, b, 3, 'pf', 2, 0.02).worth, false)
  assert.equal(interimDecision(d, 3, 0.01), 'pass')
  assert.equal(interimDecision(decide(b, a, 3, 'pf', 2, 0.01), 3, 0.01), 'fail')
  // MoC: the same values both ways is no gain, and not a clear fail either when there is noise around 0.
  const m = [Array.from({ length: 60 }, (_, i) => (i % 3 === 0 ? 30 : 2))]
  const same = decide(m, m, 3, 'moc', 2, 0.01)
  assert.equal(same.worth, false)
  assert.equal(interimDecision(same, 3, 0.01), 'fail') // mean 0, SE 0: cannot be positive
})
