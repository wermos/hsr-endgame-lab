// node --test robust.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gateByAttempts, gateMoves, moveGroups, undo } from './robust.ts'
import type { Build } from './search.ts'

const orig: Build = {
  rin: { Sphere: 's0', Rope: 'r0' },
  anaxa: { Rope: 'a0' },
  hyacine: { Hands: 'h0' },
}

test('moveGroups: a relic moved between members is undone together with the move that freed it', () => {
  // Rin gives her rope r0 to Anaxa and takes r1; Hyacine takes h1 (independent).
  const rec: Build = { rin: { Sphere: 's0', Rope: 'r1' }, anaxa: { Rope: 'r0' }, hyacine: { Hands: 'h1' } }
  const gs = moveGroups(orig, rec)
    .map(g =>
      g
        .map(c => `${c.member}.${c.slot}`)
        .sort()
        .join('+'),
    )
    .sort()
  assert.deepEqual(gs, ['anaxa.Rope+rin.Rope', 'hyacine.Hands'])
  // Undoing a group never leaves a relic on two members.
  for (const g of moveGroups(orig, rec)) {
    const b = undo(rec, g)
    const worn = Object.values(b).flatMap(s => Object.values(s))
    assert.equal(new Set(worn).size, worn.length)
  }
})

// Value model at 3 scales: Rin's two pieces only help together (a 2-piece set); Hyacine's hands are a timing step whose sign
// depends on the scale; Anaxa's rope is a steady gain.
const scales = [0.98, 1, 1.02]
const valueOf = (b: Build): number[] =>
  scales.map((_, s) => {
    let v = 100
    if (b.rin.Sphere === 's1' && b.rin.Rope === 'r1') v += 20
    if (b.anaxa.Rope === 'r9') v += 8
    if (b.hyacine.Hands === 'h1') v += [2, 2, -1][s]
    return v
  })
const value = async (bs: Build[]) => bs.map(valueOf)

test('gateMoves keeps a steady gain and a 2-piece pair, drops a timing step', async () => {
  const rec: Build = { rin: { Sphere: 's1', Rope: 'r1' }, anaxa: { Rope: 'r9' }, hyacine: { Hands: 'h1' } }
  const r = await gateMoves(orig, rec, value, { scales, minRel: 0.01 })
  assert.deepEqual(r.build, { rin: { Sphere: 's1', Rope: 'r1' }, anaxa: { Rope: 'r9' }, hyacine: { Hands: 'h0' } })
  assert.deepEqual(
    r.dropped.map(d => d.changes.map(c => c.member)),
    [['hyacine']],
  )
  assert.equal(r.kept.length, 3) // rin sphere, rin rope, anaxa rope: each undone alone loses something at every scale
  assert.ok(r.kept.every(k => k.pass))
})

test('gateMoves drops a gain positive everywhere but below minRel', async () => {
  const small = async (bs: Build[]) => bs.map(b => scales.map(() => 100 + (b.anaxa.Rope === 'r9' ? 0.5 : 0)))
  const r = await gateMoves(orig, { ...orig, anaxa: { Rope: 'r9' } }, small, { scales, minRel: 0.01 })
  assert.deepEqual(r.build, orig)
  assert.equal(r.dropped.length, 1)
  const big = await gateMoves(orig, { ...orig, anaxa: { Rope: 'r9' } }, small, { scales, minRel: 0.004 })
  assert.deepEqual(big.build.anaxa, { Rope: 'r9' })
})

// Noise rule (user 2026-12-06): the same paired-scale test as the relic-value engine (value-rules.ts `significantGain`).
const five = [0.96, 0.98, 1, 1.02, 1.04]
const oneMove =
  (gains: number[], base = 38400) =>
  async (bs: Build[]) =>
    bs.map(b => five.map((_, s) => base + (b.anaxa.Rope === 'r9' ? gains[s] : 0)))

test('gateMoves keeps a real gain with one tiny negative scale (The Herta Head 11649 -> 11000, MoC 1036 n3)', async () => {
  // Starward 2026-12-06 dropped it under the old every-scale rule: +21,985 / +12,875 / +13,067 / -5.6 / +10,085 (mean 30.2%).
  // mean 11,601, sd 7,884, SE 3,526: 2 x SE = 7,051 < 11,601 -> a significant gain, and 30% >= 1%.
  const r = await gateMoves(orig, { ...orig, anaxa: { Rope: 'r9' } }, oneMove([21985, 12875, 13067, -5.6, 10085]), {
    scales: five,
    minRel: 0.01,
  })
  assert.deepEqual(r.build.anaxa, { Rope: 'r9' })
  assert.equal(r.kept.length, 1)
  assert.equal(r.dropped.length, 0)
})

test('gateMoves drops pure jitter even when its mean is above minRel', async () => {
  // Step noise around zero: mean +1,040 (2.7% of 38,400) but sd 4,585, SE 2,051: 2 x SE = 4,101 > 1,040 -> dropped.
  const r = await gateMoves(orig, { ...orig, anaxa: { Rope: 'r9' } }, oneMove([5200, -4100, 3900, -3800, 4000]), {
    scales: five,
    minRel: 0.01,
  })
  assert.deepEqual(r.build, orig)
  assert.equal(r.dropped.length, 1)
  // With --noise-k 0.4 (0.4 x 2,051 = 820 < 1,040) it would be kept: the test is what drops it.
  const loose = await gateMoves(orig, { ...orig, anaxa: { Rope: 'r9' } }, oneMove([5200, -4100, 3900, -3800, 4000]), {
    scales: five,
    minRel: 0.01,
    noiseK: 0.4,
  })
  assert.deepEqual(loose.build.anaxa, { Rope: 'r9' })
})

// By attempts (user 2026-12-25): MoC, 2 nodes x 200 seeds, values = game Cycles Used (30 = not cleared). Bronya's rope turns
// a clear-or-fail node from 50% to ~64% clears with the same best case (EV sees nothing); Hyacine's hands swap which seeds clear
// (same rate: noise); Rin's pair saves a cycle on every seed of node 1.
const SEEDS = 200
const coin = (i: number, salt: number) => {
  let x = ((i + 1) * 2654435761) ^ (salt * 40503)
  x = Math.imul(x ^ (x >>> 13), 1274126177)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}
const attemptsOf = (b: Build): number[][] => {
  const n1 = Array.from({ length: SEEDS }, () => (b.rin.Sphere === 's1' && b.rin.Rope === 'r1' ? 1 : 2))
  const n2 = Array.from({ length: SEEDS }, (_, i) => {
    let clears = coin(i, 1) < 0.5
    if (b.anaxa.Rope === 'r9' && !clears && coin(i, 2) < 0.28) clears = true
    if (b.hyacine.Hands === 'h1') clears = coin(i, 1) >= 0.5
    return clears ? 14 : 30
  })
  return [n1, n2]
}
const attemptValues = async (bs: Build[]) => bs.map(attemptsOf)

test('gateByAttempts keeps a clear-chance gain EV cannot see and a sure cycle, drops a seed swap', async () => {
  const rec: Build = { rin: { Sphere: 's1', Rope: 'r1' }, anaxa: { Rope: 'r9' }, hyacine: { Hands: 'h1' } }
  const r = await gateByAttempts(orig, rec, attemptValues, { attempts: 1, mode: 'moc', minRel: 0.01 })
  assert.equal(r.build.anaxa.Rope, 'r9')
  assert.equal(r.build.rin.Sphere, 's1')
  assert.equal(r.build.hyacine.Hands, 'h0')
  assert.deepEqual(
    r.dropped.map(d => d.changes.map(c => c.member).join()),
    ['hyacine'],
  )
  const rope = r.kept.find(k => k.changes[0].member === 'anaxa')!
  assert.ok(rope.gains[0] > 2 * rope.se!, `${rope.gains[0]} vs ${rope.se}`)
})

test('gateByAttempts: with more attempts the rope still counts, a gain below minRel does not', async () => {
  const rec: Build = { rin: orig.rin, anaxa: { Rope: 'r9' }, hyacine: orig.hyacine }
  const r3 = await gateByAttempts(orig, rec, attemptValues, { attempts: 3, mode: 'moc', minRel: 0.01 })
  assert.equal(r3.build.anaxa.Rope, 'r9')
  const strict = await gateByAttempts(orig, rec, attemptValues, { attempts: 3, mode: 'moc', minRel: 0.5 })
  assert.equal(strict.build.anaxa.Rope, 'a0')
})

test('gateByAttempts: an empty slot filled with nothing gained goes back to empty', async () => {
  const o: Build = { ...orig, bronya: {} }
  const rec: Build = { ...orig, bronya: { Rope: 'x1' } }
  const r = await gateByAttempts(o, rec, attemptValues, { attempts: 3, mode: 'moc' })
  assert.equal(r.build.bronya.Rope, undefined)
})

test('gateByAttempts drops a lucky swap whose small net gain is inside 2 SE', async () => {
  // Pela's hands make 12 seeds clear and 10 others fail: +0.16 cycles on average, SE ~0.37.
  const vals = (b: Build): number[][] => [
    Array.from({ length: SEEDS }, (_, i) => {
      const base = i % 2 === 0 ? 14 : 30
      if (b.pela.Hands !== 'p1') return base
      if (base === 30 && i < 24) return 14
      if (base === 14 && i >= 180) return 30
      return base
    }),
  ]
  const o: Build = { pela: { Hands: 'p0' } }
  const r = await gateByAttempts(o, { pela: { Hands: 'p1' } }, async bs => bs.map(vals), { attempts: 1, mode: 'moc', minRel: 0.001 })
  assert.equal(r.build.pela.Hands, 'p0')
  assert.ok(r.dropped[0].gains[0] > 0)
})
