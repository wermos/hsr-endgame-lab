// node --test robust.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gateByAttempts, moveGroups, undo } from './robust.ts'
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
