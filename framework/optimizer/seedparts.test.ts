// node --test seedparts.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MC_PART_MIN, mergeSeeds, partCount, splitSeeds, type SeedOut } from './seedparts.ts'

const task = (
  seeds: number,
  baseSeed = 1,
): {
  id: number
  team: number
  count: number
  monteCarlo: { seeds: number; baseSeed: number; crits: boolean; allyTargets: boolean; allyCc: boolean }
  seedsOnly?: true
} => ({ id: 4, team: 2, count: 1, monteCarlo: { seeds, baseSeed, crits: true, allyTargets: true, allyCc: true } })

test('partCount: an equal share of the free workers, never more parts than free workers, at least 5 seeds per part', () => {
  assert.equal(MC_PART_MIN, 5)
  // The setting check per node on an idle pool of 8: 2 tasks (pick + default) -> 4 parts each; the chance search's 1 build -> 8.
  assert.equal(partCount(200, 2, 8), 4)
  assert.equal(partCount(100, 1, 8), 8)
  assert.equal(partCount(100, 3, 8), 2)
  // As many tasks as free workers or more (step 0b's 47; the benefit check's 10 on 8): whole, as one part queued behind another
  // would ask the kernel its task's requests again for nothing. Busy workers count out: 1 task with 3 free -> 3 parts.
  assert.equal(partCount(200, 47, 8), 1)
  assert.equal(partCount(200, 10, 8), 1)
  assert.equal(partCount(200, 5, 8), 1)
  assert.equal(partCount(200, 1, 3), 3)
  assert.equal(partCount(200, 1, 0), 1)
  assert.equal(partCount(200, 1, -4), 1)
  // 30 seeds alone on 8 free: at most floor(30 / 5) = 6 parts; fewer than 2 x 5 seeds, or a bad count: one part.
  assert.equal(partCount(30, 1, 8), 6)
  assert.equal(partCount(9, 1, 8), 1)
  assert.equal(partCount(0, 1, 8), 1)
  assert.equal(partCount(2.5, 1, 8), 1)
  assert.equal(partCount(NaN, 1, 8), 1)
})

test('splitSeeds: 200 seeds from 1 in 8 parts -> seeds 1-25, 26-50, ..., 176-200; only the first runs the EV battle', () => {
  const ps = splitSeeds(task(200), 8)
  assert.deepEqual(
    ps.map(p => [p.monteCarlo!.baseSeed, p.monteCarlo!.seeds]),
    [
      [1, 25],
      [26, 25],
      [51, 25],
      [76, 25],
      [101, 25],
      [126, 25],
      [151, 25],
      [176, 25],
    ],
  )
  assert.deepEqual(
    ps.map(p => p.seedsOnly === true),
    [false, true, true, true, true, true, true, true],
  )
  // The draw options and the task's other fields go to every part unchanged.
  for (const p of ps)
    assert.deepEqual(
      { ...p, monteCarlo: { ...p.monteCarlo, seeds: 0, baseSeed: 0 }, seedsOnly: undefined },
      { ...task(0, 0), seedsOnly: undefined },
    )
})

test('splitSeeds: 100 seeds from 1,000,001 (the chance search) in 4; 100 in 16 = 4 x 7 + 12 x 6; 26 in 2; 101 in 5 = 21 + 4 x 20', () => {
  assert.deepEqual(
    splitSeeds(task(100, 1_000_001), 4).map(p => [p.monteCarlo!.baseSeed, p.monteCarlo!.seeds]),
    [
      [1_000_001, 25],
      [1_000_026, 25],
      [1_000_051, 25],
      [1_000_076, 25],
    ],
  )
  // 100 = 16 x 6 + 4: the first four parts take the extra seeds; the parts cover 1..100 once, in order.
  const p16 = splitSeeds(task(100), 16)
  assert.deepEqual(
    p16.map(p => p.monteCarlo!.seeds),
    [7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
  )
  assert.deepEqual(
    p16.flatMap(p => Array.from({ length: p.monteCarlo!.seeds }, (_, i) => p.monteCarlo!.baseSeed + i)),
    Array.from({ length: 100 }, (_, i) => 1 + i),
  )
  assert.deepEqual(
    splitSeeds(task(26), 2).map(p => [p.monteCarlo!.baseSeed, p.monteCarlo!.seeds]),
    [
      [1, 13],
      [14, 13],
    ],
  )
  assert.deepEqual(
    splitSeeds(task(101), 5).map(p => [p.monteCarlo!.baseSeed, p.monteCarlo!.seeds]),
    [
      [1, 21],
      [22, 20],
      [42, 20],
      [62, 20],
      [82, 20],
    ],
  )
})

test('splitSeeds: no Monte Carlo, one part, more parts than seeds, or a part already: the task as it is', () => {
  const plain = { id: 1, team: 0, count: 1 }
  assert.deepEqual(splitSeeds(plain, 4), [plain])
  assert.deepEqual(splitSeeds(task(200), 1), [task(200)])
  assert.deepEqual(splitSeeds(task(3), 4), [task(3)])
  const part = { ...task(200), seedsOnly: true as const }
  assert.deepEqual(splitSeeds(part, 8), [part])
})

type Out = SeedOut & { total: number; monteCarlo?: number[] }
test("mergeSeeds: the first part with every part's seeds in order; one part = itself", () => {
  const merged = mergeSeeds<Out>([
    { id: 4, total: 9, monteCarlo: [1, 2] },
    { id: 4, total: 0, monteCarlo: [3] },
    { id: 4, total: 0, monteCarlo: [4, 5] },
  ])
  assert.deepEqual(merged, { id: 4, total: 9, monteCarlo: [1, 2, 3, 4, 5] })
  const one: Out = { id: 1, total: 3, monteCarlo: [7] }
  assert.equal(mergeSeeds([one]), one)
})

test('mergeSeeds: a failed first part is the result (no seeds); a failed later part stops the run', () => {
  const failed: Out = { id: 4, total: 0, error: 'boom' }
  assert.equal(mergeSeeds<Out>([failed, { id: 4, total: 0, monteCarlo: [3] }]), failed)
  assert.throws(
    () =>
      mergeSeeds<Out>([
        { id: 4, total: 9, monteCarlo: [1] },
        { id: 4, total: 0, error: 'later' },
      ]),
    /seeded part of task 4 failed.*later/,
  )
  assert.throws(
    () =>
      mergeSeeds<Out>([
        { id: 4, total: 9, monteCarlo: [1] },
        { id: 4, total: 0 },
      ]),
    /no seeds returned/,
  )
})
