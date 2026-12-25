// node --test attempts.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { attemptValue, bestOfDistribution, chanceOfTotal, expectedBanked, expectedBestOf, pairedBankedGain } from './attempts.ts'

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
  close(expectedBestOf([30, 10, 10, 30], 3, true), 10 * 7 / 8 + 30 / 8)
  // Higher is better: points 0 or 40,000: best of 3 is 40,000 x 7/8.
  close(expectedBestOf([0, 40000], 3, false), 35000)
})

test('expectedBestOf matches a brute-force enumeration of every k-tuple', () => {
  const vals = [14, 13, 30, 18, 13, 26, 30]
  for (const low of [true, false]) {
    for (const k of [1, 2, 3]) {
      let sum = 0, cnt = 0
      const rec = (depth: number, best: number) => {
        if (depth === k) { sum += best; cnt++; return }
        for (const v of vals) rec(depth + 1, depth === 0 ? v : (low ? Math.min(best, v) : Math.max(best, v)))
      }
      rec(0, NaN)
      close(expectedBestOf(vals, k, low), sum / cnt, 1e-9)
    }
  }
})

test('bestOfDistribution sums to 1 and gives the same mean; chanceOfTotal convolves nodes', () => {
  const vals = [1, 1, 2, 30]
  const d = bestOfDistribution(vals, 3, true)
  close([...d.values()].reduce((a, b) => a + b, 0), 1)
  close([...d].reduce((t, [v, p]) => t + v * p, 0), expectedBestOf(vals, 3, true))
  // Node A: 1 always; node B: 10 or 30 half each. Best of 2: B = 10 with 3/4. Total <= 12 with 3/4.
  close(chanceOfTotal([[1, 1], [10, 30]], 2, 12), 0.75)
  close(chanceOfTotal([[1, 1], [10, 30]], 2, 10), 0)
  close(chanceOfTotal([[1, 1], [10, 30]], 1, 31), 1)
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
    const a: number[] = [], b: number[] = []
    let s = 7
    const r = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648 }
    for (let i = 0; i < n; i++) {
      const ca = r() < 0.5
      const cb = ca ? r() < 0.77 : r() < 0.5
      a.push(ca ? 14 : 30); b.push(cb ? 14 : 30)
    }
    return { a: [a], b: [b] }
  }
  const big = make(200), small = make(20)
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
