// node --test finalpass.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { finalPass, type FinalPassInput } from './finalpass.ts'
import type { Build } from './search.ts'

const SEEDS = 200
const coin = (i: number, salt: number) => {
  let x = Math.imul((i + 1) ^ (salt * 40503), 2654435761)
  x = Math.imul(x ^ (x >>> 13), 1274126177)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

// One MoC node, values = game Cycles Used (30 = not cleared). Bronya's rope: none 50% clears; 'k' (Broken Keel) 64%; 'p' 60%;
// 's' a lucky swap (same rate, other seeds). Sunday's hands: 'h2' saves a cycle on every clear.
const node = (b: Build): number[] =>
  Array.from({ length: SEEDS }, (_, i) => {
    const rope = b.bronya['Link Rope']
    let clears = coin(i, 1) < 0.5
    if (rope === 'k' && !clears && coin(i, 2) < 0.28) clears = true
    if (rope === 'p' && !clears && coin(i, 2) < 0.2) clears = true
    if (rope === 's') clears = coin(i, 1) >= 0.5
    return clears ? (b.sunday.Hands === 'h2' ? 13 : 14) : 30
  })

function input(over: Partial<FinalPassInput> = {}): FinalPassInput & { calls: number[] } {
  const calls: number[] = []
  return {
    calls,
    keys: ['bronya', 'sunday'],
    start: { bronya: {}, sunday: { Hands: 'h1' } },
    candidates: (key, slot) =>
      key === 'bronya' && slot === 'Link Rope' ? ['s', 'p', 'k'] : key === 'sunday' && slot === 'Hands' ? ['h2'] : [],
    values: async (bs, n) => {
      calls.push(n)
      return bs.map(b => [node(b).slice(0, n)])
    },
    looks: [50, 100, 150, 200],
    attempts: 3,
    mode: 'moc',
    minRel: 0.005,
    noiseK: 2,
    lookZ: 3,
    ...over,
  }
}

test('finalPass fills an empty slot with the piece that clears most often, takes a sure cycle, skips a lucky swap', async () => {
  const r = await finalPass(input())
  assert.equal(r.build.bronya['Link Rope'], 'k')
  assert.equal(r.build.sunday.Hands, 'h2')
  assert.deepEqual(
    r.moves.map(m => `${m.key}.${m.slot}:${m.from}->${m.to}`),
    ['bronya.Link Rope:->k', 'sunday.Hands:h1->h2'],
  )
  for (const m of r.moves) assert.ok(m.gain > 2 * m.se)
  assert.deepEqual(
    r.moves.map(m => m.rank),
    [3, 1],
  ) // 'k' is third in Bronya's list, 'h2' first in Sunday's
})

test('finalPass: the interim looks stop a clearly worse candidate early', async () => {
  // 'w' fails every seed: stops at the first look; 'k' is priced on every look.
  const inp = input({ keys: ['bronya'], candidates: () => ['w', 'k'] })
  const base = inp.values
  const seen: Array<{ n: number; ropes: string[] }> = []
  inp.values = async (bs, n) => {
    seen.push({ n, ropes: bs.map(b => b.bronya['Link Rope'] ?? '-') })
    return (await base(bs, n)).map((v, i) => (bs[i].bronya['Link Rope'] === 'w' ? [(v as number[][])[0].map(() => 30)] : v))
  }
  const r = await finalPass(inp)
  assert.equal(r.build.bronya['Link Rope'], 'k')
  const afterFirst = seen.filter(s => s.n > 50 && s.n <= 200).flatMap(s => s.ropes)
  assert.ok(seen.some(s => s.n === 50 && s.ropes.includes('w')))
  assert.ok(!afterFirst.includes('w'), JSON.stringify(seen))
  assert.deepEqual(r.reached, [12, 1, 1, 1]) // 6 slots x 2 at the first look; the 5 others tie (gain 0) and stop with 'w'
})

test("finalPass never takes a teammate's piece, nor a build accept rejects, and keeps the current piece when nothing is clearly better", async () => {
  const start: Build = { bronya: { 'Link Rope': 'k' }, sunday: { Hands: 'h1' } }
  const r = await finalPass(input({ start, keys: ['sunday'], candidates: () => ['k', 'h2'], accept: b => b.sunday.Hands !== 'h2' }))
  assert.deepEqual(r.moves, [])
  assert.equal(r.build.sunday.Hands, 'h1')
  const r2 = await finalPass(input({ start, keys: ['bronya'], candidates: () => ['s'] }))
  assert.equal(r2.build.bronya['Link Rope'], 'k')
})

test('finalPass rejects bad looks', async () => {
  await assert.rejects(() => finalPass(input({ looks: [100, 50] })))
  await assert.rejects(() => finalPass(input({ looks: [] })))
})

test('finalPass skips a lucky piece whose small net gain is inside 2 SE', async () => {
  // 'l' clears 12 seeds that failed and fails 10 that cleared: a small positive mean, well inside the noise.
  const vals = (b: Build): number[] =>
    Array.from({ length: SEEDS }, (_, i) => {
      const v = i % 2 === 0 ? 14 : 30
      if (b.bronya['Link Rope'] !== 'l') return v
      return v === 30 && i < 24 ? 14 : v === 14 && i >= 180 ? 30 : v
    })
  const r = await finalPass(
    input({
      keys: ['bronya'],
      start: { bronya: { 'Link Rope': 'x' }, sunday: {} },
      candidates: () => ['l'],
      attempts: 1,
      minRel: 0.001,
      values: async (bs, n) => bs.map(b => [vals(b).slice(0, n)]),
    }),
  )
  assert.equal(r.build.bronya['Link Rope'], 'x')
})

test('finalPass skips a candidate the sim refuses and still takes the best one that runs; a refused reference stops it', async () => {
  const inp = input({ keys: ['bronya'], candidates: () => ['bad', 'k'] })
  const base = inp.values
  inp.values = async (bs, n) => {
    const v = await base(bs, n)
    return bs.map((b, i) => (b.bronya['Link Rope'] === 'bad' ? { error: 'set 315 has no module' } : v[i]))
  }
  const r = await finalPass(inp)
  assert.equal(r.build.bronya['Link Rope'], 'k')
  assert.deepEqual(
    r.refused.map(x => x.uid),
    ['bad'],
  )
  const inp2 = input({ keys: ['bronya'] })
  inp2.values = async bs => bs.map(() => ({ error: 'boom' }))
  await assert.rejects(() => finalPass(inp2), /start build failed/)
})
