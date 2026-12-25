// node --test revert.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { revertOptions, revertWhileNotWorse } from './revert.ts'

const KEYS = ['0/rin', '0/sparkle']
const ORIG = { '0/rin': { Head: 'r1', LinkRope: 'r6' }, '0/sparkle': { Head: 's1', LinkRope: 's6' } }

test('revertOptions: the whole revert first, then one moved slot back per option; locked or worn originals skipped', () => {
  const b = { '0/rin': { Head: 'e1', LinkRope: 'x6' }, '0/sparkle': { Head: 's1', LinkRope: 'y6' } }
  const singles = [
    { key: '0/rin', slot: 'Head', from: 'e1', to: 'r1' },
    { key: '0/rin', slot: 'LinkRope', from: 'x6', to: 'r6' },
    { key: '0/sparkle', slot: 'LinkRope', from: 'y6', to: 's6' },
  ]
  const opts = revertOptions(b, ORIG, KEYS)
  assert.deepEqual(
    opts.map(o => o.reverts),
    [singles, ...singles.map(r => [r])],
  )
  assert.deepEqual(opts[0].build, ORIG) // the whole revert is the account's build
  const o = opts[1]
  assert.equal(o.build['0/rin'].Head, 'r1')
  assert.equal(o.build['0/rin'].LinkRope, 'x6') // only that slot
  assert.equal(b['0/rin'].Head, 'e1') // the input is not changed
  // r6 locked: no whole revert (it would need r6), and no single for it.
  assert.deepEqual(
    revertOptions(b, ORIG, KEYS, new Set(['r6'])).map(o => o.reverts.map(r => r.to)),
    [['r1'], ['s6']],
  )
  // Sparkle's original rope now on Rin: one slot can't put it back (a second move), the whole revert can.
  const c = { '0/rin': { Head: 'r1', LinkRope: 's6' }, '0/sparkle': { Head: 's1', LinkRope: 'y6' } }
  assert.deepEqual(
    revertOptions(c, ORIG, KEYS).map(o => o.reverts.map(r => r.to)),
    [['r6', 's6'], ['r6']],
  )
  // One moved slot: no separate whole revert (it is the single).
  const d = { '0/rin': { Head: 'e1', LinkRope: 'r6' }, '0/sparkle': { Head: 's1', LinkRope: 's6' } }
  assert.deepEqual(
    revertOptions(d, ORIG, KEYS).map(o => o.reverts.map(r => r.to)),
    [['r1']],
  )
  assert.deepEqual(revertOptions(ORIG, ORIG, KEYS), [])
})

test('revertWhileNotWorse: a swap between two members goes back whole (MoC 1037 n1, ledger P57)', async () => {
  // Rin and Sparkle swapped ropes: neither single revert exists (each original is worn by the other), the account's build scores more.
  const swapped = { '0/rin': { Head: 'r1', LinkRope: 's6' }, '0/sparkle': { Head: 's1', LinkRope: 'r6' } }
  assert.deepEqual(
    revertOptions(swapped, ORIG, KEYS).map(o => o.reverts.length),
    [2],
  )
  const value = (b: Record<string, Record<string, string>>) => (b['0/rin'].LinkRope === 'r6' ? 52 : 37)
  const r = await revertWhileNotWorse(swapped, ORIG, KEYS, new Set(), async bs => bs.map(value))
  assert.deepEqual(r.build, ORIG)
  assert.equal(r.score, 52)
  assert.deepEqual(
    r.reverted.map(x => x.to),
    ['r6', 's6'],
  )
  // When the swap is what the chance needs, it stays.
  const keep = await revertWhileNotWorse(swapped, ORIG, KEYS, new Set(), async bs => bs.map(b => 89 - value(b)))
  assert.deepEqual(keep.build, swapped)
})

test('revertWhileNotWorse: keeps the best revert that does not lower the score, until none is left', async () => {
  const start = { '0/rin': { Head: 'e1', LinkRope: 'x6' }, '0/sparkle': { Head: 'z1', LinkRope: 'y6' } }
  // The chance needs Rin's Head e1 (+10); Sparkle's z1 costs 2, her y6 is neutral, Rin's x6 is worth 1.
  const value = (b: Record<string, Record<string, string>>) =>
    (b['0/rin'].Head === 'e1' ? 10 : 0) + (b['0/sparkle'].Head === 'z1' ? -2 : 0) + (b['0/rin'].LinkRope === 'x6' ? 1 : 0)
  let calls = 0
  const r = await revertWhileNotWorse(start, ORIG, KEYS, new Set(), async bs => {
    calls++
    return bs.map(value)
  })
  assert.deepEqual(
    r.reverted.map(x => x.to),
    ['s1', 's6'],
  ) // the gain first, then the neutral one; e1 and x6 stay
  assert.equal(r.score, 11)
  assert.deepEqual(r.build, { '0/rin': { Head: 'e1', LinkRope: 'x6' }, '0/sparkle': { Head: 's1', LinkRope: 's6' } })
  // Each round: the whole revert (while two or more slots moved) plus the singles: 1 + (1 + 4) + (1 + 3) + (1 + 2).
  assert.equal(r.evaluations, 1 + 5 + 4 + 3)
  assert.equal(calls, 4)
  // Ties go to the first option, the whole revert (fewer moves): every option scores the same here.
  const flat = await revertWhileNotWorse(start, ORIG, KEYS, new Set(), async bs => bs.map(() => 0))
  assert.deepEqual(
    flat.reverted.map(x => x.to),
    ['r1', 'r6', 's1', 's6'],
  )
  assert.deepEqual(flat.build, ORIG)
  assert.equal(flat.evaluations, 1 + 5 + 0)
  // Nothing to revert: the start comes back with its score.
  const n = await revertWhileNotWorse(ORIG, ORIG, KEYS, new Set(), async bs => bs.map(() => 5))
  assert.deepEqual(n, { build: ORIG, score: 5, reverted: [], evaluations: 1 })
})
