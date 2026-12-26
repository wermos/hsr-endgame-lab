// node --test farmplans-model.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  assign,
  bestBuild,
  calibrationFactor,
  positives,
  rollValues,
  probeIndexes,
  splitPlans,
  dropsAfter,
  Inventory,
  meanSe,
  pairedDiff,
  planarBonus,
  planVerdict,
  quantileTrials,
  relicBonus,
  runTrial,
  type DropT,
  type SetTable,
  type Wearer,
} from './farmplans-model.ts'

const near = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`)
const table = (o: Partial<SetTable> = {}): SetTable => ({ four: {}, two: {}, twoTwo: {}, none: 0, ...o })

/** A wearer in 4-piece A + planar pair P, CRIT DMG weight 1 objective unit per point, 0.1 bars per unit. */
function wearer(o: Partial<Wearer> = {}): Wearer {
  const worn = Object.fromEntries(['Head', 'Hands', 'Body', 'Feet'].map(s => [s, { set: 'A', vec: { 'CRIT DMG': 10 } }]))
  return {
    key: 'k',
    mode: 0,
    w: { 'CRIT DMG': 1, SPD: 2 },
    unit: 0.1,
    worn: {
      ...worn,
      Feet: { set: 'A', vec: { 'CRIT DMG': 10, SPD: 5 } },
      'Planar Sphere': { set: 'P', vec: {} },
      'Link Rope': { set: 'P', vec: {} },
    },
    relic: table({ four: { A: 0, B: 3 }, two: { A: -2, B: -1 }, twoTwo: { 'A|B': -0.5 }, none: -4 }),
    planar: table({ four: { P: 0, Q: 1 }, none: -2 }),
    ...o,
  }
}

test('relicBonus: 4-piece, 2+2 measured, 2+2 additive, 2-piece, none, a set without a module', () => {
  const t = table({ four: { A: 0, B: 3 }, two: { A: -2, B: -1, C: -1.5 }, twoTwo: { 'A|B': -0.5 }, none: -4 })
  near(relicBonus(t, ['A', 'A', 'A', 'A']), 0)
  near(relicBonus(t, ['B', 'B', 'B', 'B']), 3)
  near(relicBonus(t, ['A', 'B', 'A', 'B']), -0.5)
  near(relicBonus(t, ['B', 'C', 'C', 'B']), -1 + -1.5 - -4) // not measured: two(B) + two(C) - none
  near(relicBonus(t, ['A', 'A', 'A', 'X']), -2) // a 3-piece is a 2-piece
  near(relicBonus(t, ['A', 'X', 'Y', 'Z']), -4)
  near(relicBonus(t, ['X', 'X', 'X', 'X']), -4) // X has no module: no bonus
  near(relicBonus(t, ['X', 'X', 'A', 'A']), -2)
  near(relicBonus(t, ['C', 'C', 'C', 'C']), -1.5) // no measured 4-piece: at least its 2-piece
})

test('planarBonus: a pair or nothing', () => {
  const t = table({ four: { P: 0, Q: 1 }, none: -2 })
  near(planarBonus(t, ['Q', 'Q']), 1)
  near(planarBonus(t, ['P', 'Q']), -2)
  near(planarBonus(t, ['Z', 'Z']), -2)
})

test('bestBuild: no farmed piece, or a copy of the worn piece, gains nothing', () => {
  const wr = wearer(),
    inv = new Inventory(wr)
  assert.deepEqual(bestBuild(inv), { gain: 0, stats: 0, bonus: 0, pick: {} })
  inv.add('Head', { set: 'A', vec: { 'CRIT DMG': 10 }, ref: 0 })
  near(bestBuild(inv).gain, 0)
  assert.deepEqual(bestBuild(inv).pick, {})
})

test('bestBuild: a better piece of the same set is taken for its stats', () => {
  const inv = new Inventory(wearer())
  inv.add('Head', { set: 'A', vec: { 'CRIT DMG': 30 }, ref: 7 })
  const b = bestBuild(inv)
  near(b.gain, 0.1 * 20)
  near(b.bonus, 0)
  assert.equal(b.pick.Head.ref, 7)
})

test('bestBuild: one piece of another set breaking the 4-piece is refused unless its stats pay for it', () => {
  const inv = new Inventory(wearer())
  inv.add('Head', { set: 'B', vec: { 'CRIT DMG': 30 }, ref: 1 }) // 3A + 1B -> 2-piece A (-2) for +2 stats
  near(bestBuild(inv).gain, 0)
  inv.add('Hands', { set: 'B', vec: { 'CRIT DMG': 60 }, ref: 2 }) // 2A + 2B (-0.5) for +2 + 5 stats
  const b = bestBuild(inv)
  near(b.gain, 0.1 * (20 + 50) - 0.5)
  assert.deepEqual(Object.keys(b.pick).sort(), ['Hands', 'Head'])
})

test('bestBuild: a full 4-piece of a new set is found even when every piece is worse (the set value a first-drop check cannot see)', () => {
  const inv = new Inventory(wearer())
  const sl = ['Head', 'Hands', 'Body', 'Feet']
  sl.forEach((s, i) => inv.add(s, { set: 'B', vec: { 'CRIT DMG': 5, ...(s === 'Feet' && { SPD: 5 }) }, ref: i }))
  const b = bestBuild(inv)
  near(b.gain, 3 + 0.1 * (-5 * 4))
  assert.equal(Object.keys(b.pick).length, 4)
})

test('Inventory: the SPD floor drops a piece with less flat SPD than the worn one; keeps the best 3 per (slot, set)', () => {
  const inv = new Inventory(wearer())
  inv.add('Feet', { set: 'A', vec: { 'CRIT DMG': 99, SPD: 4 }, ref: 0 })
  assert.equal(inv.top.size, 0)
  for (let i = 1; i <= 5; i++) inv.add('Head', { set: 'A', vec: { 'CRIT DMG': i }, ref: i })
  assert.deepEqual(
    inv.top.get('Head|A')!.map(p => p.ref),
    [5, 4, 3],
  )
  assert.deepEqual(
    inv.options('Head', new Set([5])).map(p => p.ref),
    [4],
  )
})
test('Inventory: the sustain floor drops a piece with less of the sustain stat than the worn one (sustain.ts, ledger 242)', () => {
  const base = wearer()
  const wr = wearer({
    sustain: { stat: 'ATK', base: 1000 },
    worn: { ...base.worn, Body: { set: 'A', vec: { 'ATK%': 43.2 } } },
  })
  const inv = new Inventory(wr)
  inv.add('Body', { set: 'B', vec: { 'CRIT DMG': 64.8, SPD: 6 }, ref: 1 }) // CRIT DMG main: the shield's ATK is gone
  inv.add('Body', { set: 'B', vec: { 'ATK%': 43.2, 'CRIT DMG': 5 }, ref: 2 })
  inv.add('Body', { set: 'C', vec: { 'ATK%': 40, ATK: 33, 'CRIT DMG': 1 }, ref: 3 }) // 40 + 3.3 >= 43.2: kept
  assert.deepEqual([...inv.top.keys()].sort(), ['Body|B', 'Body|C'])
  assert.deepEqual(
    inv.top.get('Body|B')!.map(p => p.ref),
    [2],
  )
  const free = new Inventory(wearer({ worn: wr.worn })) // no floor without a sustain entry
  free.add('Body', { set: 'B', vec: { 'CRIT DMG': 64.8, SPD: 6 }, ref: 1 })
  assert.equal(free.top.size, 1)
})

test('bestBuild: a disallowed relabel (-Infinity: SPD-lowering or a turn-order break) is never chosen', () => {
  const wr = wearer({ relic: table({ four: { A: 0, B: -Infinity }, two: { A: -2, B: -1 }, twoTwo: { 'A|B': -0.5 }, none: -4 }) })
  const inv = new Inventory(wr)
  ;['Head', 'Hands', 'Body', 'Feet'].forEach((s, i) =>
    inv.add(s, { set: 'B', vec: { 'CRIT DMG': 100, ...(s === 'Feet' && { SPD: 5 }) }, ref: i }),
  )
  const b = bestBuild(inv)
  assert.ok(Number.isFinite(b.gain))
  assert.ok(Object.keys(b.pick).length < 4)
})

test('assign: one farmed piece serves one wearer per mode; wearers of different modes may share it', () => {
  const a = wearer({ key: 'a', mode: 0 }),
    b = wearer({ key: 'b', mode: 0, unit: 0.05 }),
    c = wearer({ key: 'c', mode: 1 })
  const invs = [a, b, c].map(w => new Inventory(w))
  for (const inv of invs) inv.add('Head', { set: 'A', vec: { 'CRIT DMG': 30 }, ref: 0 })
  const out = assign(invs)
  near(out[0].gain, 2)
  near(out[1].gain, 0)
  near(out[2].gain, 2)
})

test('runTrial: checkpoints grow with the drops; nothing at 0 drops', () => {
  const drops: DropT[] = [
    { setIndex: 0, slot: 'Head', vec: { 'CRIT DMG': 30 } },
    { setIndex: 1, slot: 'Planar Sphere', vec: {} },
    { setIndex: 1, slot: 'Link Rope', vec: {} },
  ]
  const cps = runTrial([wearer({ planar: table({ four: { P: 0, Q: 1 }, none: -2 }) })], drops, ['A', 'Q'], [0, 1, 3])
  near(cps[0].total, 0)
  near(cps[1].total, 2)
  near(cps[2].total, 3)
})

test('dropsAfter / meanSe / pairedDiff / quantileTrials / planVerdict', () => {
  assert.equal(dropsAfter(1, 40, 2.1), Math.round(42 * 2.1))
  assert.equal(dropsAfter(4, 40, 2.1), 353)
  const m = meanSe([1, 2, 3, 4])
  near(m.mean, 2.5)
  near(m.se, Math.sqrt((2.25 + 0.25 + 0.25 + 2.25) / 3 / 4))
  near(pairedDiff([3, 4], [1, 3]).mean, 1.5)
  assert.deepEqual(quantileTrials([5, 1, 3, 9, 7], [0, 0.5, 1]), [1, 0, 3])
  const rows = [
    { id: 'c1', kind: 'cavern' as const, name: 'C1', totals: [2, 2.2, 1.8], ...meanSe([2, 2.2, 1.8]) },
    { id: 'c2', kind: 'cavern' as const, name: 'C2', totals: [1, 1.2, 0.8], ...meanSe([1, 1.2, 0.8]) },
    { id: 'p1', kind: 'planar' as const, name: 'P1', totals: [1.9, 2.1, 2.0], ...meanSe([1.9, 2.1, 2.0]) },
  ]
  const v = planVerdict(rows)
  assert.equal(v.best!.id, 'c1')
  assert.equal(v.sameKind!.row.id, 'c2')
  assert.equal(v.sameKind!.clear, true) // paired: C1 - C2 = 1 every trial
  assert.equal(v.otherKind!.row.id, 'p1')
  assert.equal(v.otherKind!.clear, false)
})

test('bestBuild: gains are relative to the current build even when the table does not price the current sets at 0 (a 2+2 priced additively)', () => {
  const t = table({ four: {}, two: { A: -1, B: -1 }, twoTwo: {}, none: -4 }) // current 2A + 2B: additive -1 + -1 + 4 = 2, not 0
  const wr = wearer({
    relic: t,
    worn: { ...wearer().worn, Body: { set: 'B', vec: { 'CRIT DMG': 10 } }, Feet: { set: 'B', vec: { 'CRIT DMG': 10, SPD: 5 } } },
  })
  const inv = new Inventory(wr)
  inv.add('Head', { set: 'A', vec: { 'CRIT DMG': 30 }, ref: 0 })
  const b = bestBuild(inv)
  near(b.gain, 2)
  near(b.bonus, 0)
  near(b.stats, 2)
})

test('calibration: the scale multiplies stats and set gains; 0 freezes the wearer', () => {
  const inv = new Inventory(wearer({ scale: 0.5 }))
  inv.add('Head', { set: 'B', vec: { 'CRIT DMG': 30 }, ref: 1 })
  inv.add('Hands', { set: 'B', vec: { 'CRIT DMG': 60 }, ref: 2 })
  const b = bestBuild(inv)
  near(b.stats, 0.5 * 0.1 * 70)
  near(b.bonus, 0.5 * -0.5)
  near(b.gain, 0.5 * (7 - 0.5))
  const z = new Inventory(wearer({ scale: 0 }))
  z.add('Head', { set: 'A', vec: { 'CRIT DMG': 99 }, ref: 0 })
  assert.deepEqual(bestBuild(z), { gain: 0, stats: 0, bonus: 0, pick: {} })
})

test('calibrationFactor: sim / model clipped to [0, 1]; 1 without evidence; 0 when fewer than 2 probes are confirmed', () => {
  near(
    calibrationFactor([
      { model: 10, sim: 2 },
      { model: 30, sim: 6 },
    ]),
    0.2,
  )
  near(
    calibrationFactor([
      { model: 1, sim: 5 },
      { model: 1, sim: 1 },
    ]),
    1,
  )
  near(calibrationFactor([{ model: 1, sim: 5 }]), 0) // one confirmed probe: could be the noise rule's false positive
  near(calibrationFactor([{ model: 1, sim: 5 }], 1), 1)
  // the leak: one positive probe among four against a hugely inflated model gave 1.33 / 182; now 0
  near(
    calibrationFactor([
      { model: 30, sim: 0 },
      { model: 40, sim: 0 },
      { model: 50, sim: 0 },
      { model: 62, sim: 1.33 },
    ]),
    0,
  )
  near(
    calibrationFactor([
      { model: 30, sim: 0 },
      { model: 40, sim: 0.5 },
      { model: 50, sim: 0 },
      { model: 62, sim: 1.33 },
    ]),
    1.83 / 182,
  )
  assert.equal(positives([{ sim: 0 }, { sim: 2 }, { sim: -1 }]), 1)
  near(
    calibrationFactor([
      { model: 2, sim: -1 },
      { model: 2, sim: 0.5 },
    ]),
    0,
  )
  near(calibrationFactor([]), 1)
  near(calibrationFactor([{ model: 0, sim: 3 }]), 1)
})

test('rollValues: bars per middle roll, calibrated, positive only, best first', () => {
  const r = rollValues({ SPD: 0.05, 'CRIT DMG': 0.004, 'ATK%': 0, 'Effect RES': -1 }, 1, 0.5)
  assert.deepEqual(
    r.map(x => x[0]),
    ['SPD', 'CRIT DMG'],
  )
  near(r[0][1], 0.05 * 2.3 * 0.5)
  near(r[1][1], 0.004 * 5.832 * 0.5)
  assert.deepEqual(rollValues({ SPD: 1 }, 1, 0), [])
})

test('probeIndexes: median, 90th percentile and largest of the positive gains, distinct', () => {
  // positives sorted: 1 2 3 4 5 6 7 8 9 at indexes 2 7 4 8 1 9 6 10 5: median 5 (index 1), 90th 8 (index 10), largest 9 (index 5)
  assert.deepEqual(probeIndexes([0, 5, 1, 0, 3, 9, 7, 2, 4, 6, 8]), [1, 10, 5])
  assert.deepEqual(probeIndexes([0, 0]), [])
  assert.deepEqual(probeIndexes([0, 4]), [1])
})

test('bestBuild: the SPD room (a turn order) caps the flat SPD an end build may gain', () => {
  const inv = new Inventory(wearer({ spdRoom: 3 }))
  inv.add('Head', { set: 'A', vec: { 'CRIT DMG': 10, SPD: 4 }, ref: 0 }) // +4 SPD: over the room, refused despite +0.8 bars
  inv.add('Hands', { set: 'A', vec: { 'CRIT DMG': 20, SPD: 2 }, ref: 1 }) // +2 SPD: fits
  const b = bestBuild(inv)
  assert.deepEqual(Object.keys(b.pick), ['Hands'])
  near(b.gain, 0.1 * (10 + 2 * 2))
  const free = bestBuild(Object.assign(new Inventory(wearer()), {}))
  near(free.gain, 0)
  const inv2 = new Inventory(wearer())
  inv2.add('Head', { set: 'A', vec: { 'CRIT DMG': 10, SPD: 4 }, ref: 0 })
  inv2.add('Hands', { set: 'A', vec: { 'CRIT DMG': 20, SPD: 2 }, ref: 1 })
  near(bestBuild(inv2).gain, 0.1 * (8 + 14)) // no room given: both
})

test('splitPlans: cavern for cw weeks + planar for the rest; values add, standard errors in quadrature; only checkpoint weeks', () => {
  const v: Record<string, Record<number, number>> = { C: { 4: 1, 8: 3, 12: 4 }, P: { 4: 2, 8: 2.5, 12: 2.6 } }
  const at = (id: string, w: number) => ({ mean: v[id][w], se: 0.1 })
  const rows = splitPlans(['C'], ['P'], [4, 8, 12], 12, at)
  assert.deepEqual(
    rows.map(r => `${r.cw}+${r.pw}`),
    ['8+4', '12+0', '4+8', '0+12'],
  )
  near(rows[0].mean, 5)
  near(rows[0].se, Math.hypot(0.1, 0.1))
  near(rows[1].mean, 4)
  near(rows[1].se, 0.1) // a single-domain plan: the empty part has no error
  assert.equal(splitPlans(['C'], ['P'], [4, 8], 12, at).length, 2) // 4+8 and 8+4; 0+12 / 12+0 need a 12-week checkpoint
})
