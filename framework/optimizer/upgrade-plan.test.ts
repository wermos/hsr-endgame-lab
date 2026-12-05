// node --test upgrade-plan.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compositions, condProb, decisionTree, describeTree, fillNearest, finalLines, multinomial, pickCompositions, planOf, showSub, type PlanRelic } from './upgrade-plan.ts'
import { outcomes, subValue } from '../relics/outcomes.ts'

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const binom = (n: number, k: number) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c }
const pBin = (n: number, atLeast: number) => sum(Array.from({ length: n + 1 }, (_, k) => (k >= atLeast ? binom(n, k) * 0.25 ** k * 0.75 ** (n - k) : 0)))
const fresh4: PlanRelic = { rarity: 5, level: 0, substats: [
  { key: 'CRIT Rate_', count: 1, step: 0 }, { key: 'CRIT DMG_', count: 1, step: 2 }, { key: 'ATK_', count: 1, step: 1 }, { key: 'SPD', count: 1, step: 0 }] }
const fresh3: PlanRelic = { rarity: 5, level: 0,
  substats: [{ key: 'HP', count: 1, step: 0 }, { key: 'DEF_', count: 1, step: 1 }, { key: 'ATK', count: 1, step: 2 }],
  preview_substats: [{ key: 'CRIT Rate_', count: 1, step: 2 }] }

test('compositions: probabilities sum to 1, C(n+3, 3) of them, each line Binomial(n, 1/4)', () => {
  for (let n = 0; n <= 5; n++) {
    const cs = compositions(n)
    assert.equal(cs.length, binom(n + 3, 3))
    assert.ok(Math.abs(sum(cs.map(c => c.p)) - 1) < 1e-12, `n=${n}`)
    assert.ok(cs.every(c => sum(c.add) === n))
    for (let k = 0; k <= n; k++) {
      const p = sum(cs.filter(c => c.add[2] === k).map(c => c.p))
      assert.ok(Math.abs(p - binom(n, k) * 0.25 ** k * 0.75 ** (n - k)) < 1e-12)
    }
  }
  assert.ok(Math.abs(multinomial([2, 1, 0, 0]) - 3 / 64) < 1e-15)
})

test('compositions agree with outcomes.ts (exact enumeration with tiers) on the line counts', () => {
  for (const r of [fresh4, { ...fresh4, level: 9 }, fresh3]) {
    const plan = planOf(r)
    const exact = new Map<string, number>()
    for (const o of outcomes(r)) { const k = o.lines.map(l => l.count).join(','); exact.set(k, (exact.get(k) ?? 0) + o.p) }
    const mine = new Map(compositions(plan.n).map(c => [plan.lines.map((l, i) => l.count + c.add[i]).join(','), c.p]))
    assert.equal(mine.size, exact.size)
    for (const [k, p] of exact) assert.ok(Math.abs((mine.get(k) ?? -1) - p) < 1e-12, k)
  }
})

test('the 3-line rule: the first upgrade adds the known 4th line, then the rest roll', () => {
  const p = planOf(fresh3)
  assert.equal(p.previewFirst, true)
  assert.equal(p.n, 4)
  assert.deepEqual(p.levels, [3, 6, 9, 12, 15])
  assert.deepEqual(p.lines.map(l => l.key), ['HP', 'DEF_', 'ATK', 'CRIT Rate_'])
  assert.deepEqual(p.lines[3], { key: 'CRIT Rate_', count: 1, step: 2 })
  const p4 = planOf(fresh4)
  assert.equal(p4.previewFirst, false)
  assert.equal(p4.n, 5)
  assert.deepEqual(p4.levels, [3, 6, 9, 12, 15])
  // A relic at +2 still gets its +3 upgrade (5 left); +12 has one left.
  assert.equal(planOf({ ...fresh4, level: 2 }).n, 5)
  assert.deepEqual(planOf({ ...fresh4, level: 12 }).levels, [15])
  // A 3-liner at +12 gets the preview line only.
  const late = planOf({ ...fresh3, level: 12 })
  assert.equal(late.n, 0)
  assert.equal(late.previewFirst, true)
  assert.throws(() => planOf({ ...fresh3, preview_substats: [] }))
})

test('final lines price future rolls at the mid tier', () => {
  const p = planOf(fresh4)
  const f = finalLines(p, [2, 0, 3, 0])
  assert.deepEqual(f.map(l => [l.count, l.step]), [[3, 2], [1, 2], [4, 4], [1, 0]])
  assert.ok(Math.abs(f[0].value - subValue('CRIT Rate_', 3, 2)) < 1e-12)
})

test('decision tree on a synthetic value: worth iff line 0 gets >= 2 of 4 rolls', () => {
  const cs = compositions(4)
  const worth = cs.map(c => (c.add[0] >= 2 ? 1 : 0))
  const value = cs.map(c => c.add[0])
  const t = decisionTree(4, cs, worth, value, 0.2, 3, [6, 9, 12, 15])
  assert.ok(Math.abs(t.pWorth - pBin(4, 2)) < 1e-12) // 26.2%
  assert.ok(Math.abs(t.eValue - 1) < 1e-12) // E[Bin(4, 1/4)]
  assert.equal(t.decision, 'continue')
  assert.equal(t.children![0].level, 6)
  assert.ok(Math.abs(t.children![0].pWorth - pBin(3, 1)) < 1e-12) // 57.8% -> continue
  assert.equal(t.children![0].decision, 'continue')
  assert.ok(Math.abs(t.children![1].pWorth - pBin(3, 2)) < 1e-12) // 15.6% < 20% -> stop
  assert.equal(t.children![1].decision, 'stop')
  const gg = t.children![0].children![0]
  assert.equal(gg.pWorth, 1)
  assert.equal(gg.children![2].children![2].decision, 'done')
  assert.ok(Math.abs(t.children![0].children![1].pWorth - pBin(2, 1)) < 1e-12)
  const text = describeTree(t, ['CR', 'HP', 'DEF%', 'ATK'])
  assert.match(text[0], /level to \+6; continue if the roll goes into CR 58%; stop if into HP 16%, DEF% 16%, ATK 16%/)
  assert.match(text[1], /^  after CR: level to \+9, then continue whatever the roll \(CR 100%, HP 44%, DEF% 44%, ATK 44%\)$/)
  // Branches played the same way are grouped, their probabilities shown as ranges over the group.
  assert.ok(text.some(l => /^    after CR, then CR or HP or DEF% or ATK: level to \+12, then continue whatever the roll \(CR 100%, HP 25-100%/.test(l)), text.join(' | '))
})

test('decision tree: stops when no remaining outcome can win, and at the root when P is below the threshold', () => {
  const cs = compositions(4)
  const worth = cs.map(c => (c.add[0] >= 3 ? 1 : 0))
  const t = decisionTree(4, cs, worth, worth, 0.0, 0, [3, 6, 9, 12])
  const bb = t.children![1].children![1]
  assert.equal(bb.pWorth, 0)
  assert.equal(bb.decision, 'stop') // pStop 0, but nothing left can win
  const t2 = decisionTree(4, cs, worth, worth, 0.2, 0, [3, 6, 9, 12])
  assert.equal(t2.decision, 'stop') // P = 5.1% < 20%
  assert.deepEqual(describeTree(t2, ['a', 'b', 'c', 'd']), [])
})

test('conditional probabilities: reachable states only, sum to 1', () => {
  const cs = compositions(5)
  assert.equal(condProb([1, 0, 0, 0], [0, 2, 2, 1]), 0)
  assert.ok(Math.abs(sum(cs.map(c => condProb([1, 1, 0, 0], c.add))) - 1) < 1e-12)
})

test('composition sampling: all when few; extremes always kept; nearest fill', () => {
  let s = 1
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const cs = compositions(5)
  assert.equal(pickCompositions(cs, 60, rnd).length, 56)
  const k = pickCompositions(cs, 20, rnd)
  assert.equal(k.length, 20)
  assert.equal(new Set(k).size, 20)
  for (let line = 0; line < 4; line++) assert.ok(k.some(i => cs[i].add[line] === 5), `extreme ${line}`)
  const filled = fillNearest(cs, new Map(k.map(i => [i, cs[i].add[0]])))
  for (const i of k) assert.equal(filled[i], cs[i].add[0])
  assert.ok(filled.every((v, i) => Math.abs(v - cs[i].add[0]) <= 2))
})

test('display rule as show.mjs: percent truncated, flat floored', () => {
  assert.equal(showSub('CRIT DMG_', 21.5999999), 'CRIT DMG 21.6%')
  assert.equal(showSub('CRIT DMG_', 21.69), 'CRIT DMG 21.6%')
  assert.equal(showSub('SPD', 6.9), 'SPD 6')
})
