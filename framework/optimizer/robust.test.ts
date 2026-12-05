// node --test robust.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gateMoves, moveGroups, undo } from './robust.ts'
import type { Build } from './search.ts'

const orig: Build = {
  rin: { Sphere: 's0', Rope: 'r0' },
  anaxa: { Rope: 'a0' },
  hyacine: { Hands: 'h0' },
}

test('moveGroups: a relic moved between members is undone together with the move that freed it', () => {
  // Rin gives her rope r0 to Anaxa and takes r1; Hyacine takes h1 (independent).
  const rec: Build = { rin: { Sphere: 's0', Rope: 'r1' }, anaxa: { Rope: 'r0' }, hyacine: { Hands: 'h1' } }
  const gs = moveGroups(orig, rec).map(g => g.map(c => `${c.member}.${c.slot}`).sort().join('+')).sort()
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
const valueOf = (b: Build): number[] => scales.map((_, s) => {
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
  assert.deepEqual(r.dropped.map(d => d.changes.map(c => c.member)), [['hyacine']])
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
