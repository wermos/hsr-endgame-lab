// node --test farm-plan.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addShare, domainEstimate, farmVerdict, NOTHING, runValue, seedOf, stratumStats, topShares, unwornSet, valuationClass } from './farm-plan.ts'
import { loadDomains } from '../relics/drops.ts'

const near = (a: number, b: number, eps = 1e-12) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`)

test('valuationClass / unwornSet: worn sets keep their own class, unworn ones share one per kind', () => {
  const worn = new Set(['121', '122', '322'])
  assert.equal(valuationClass('121', 'cavern', worn), '121')
  assert.equal(valuationClass('101', 'cavern', worn), 'unworn-cavern')
  assert.equal(valuationClass('134', 'cavern', worn), 'unworn-cavern')
  assert.equal(valuationClass('301', 'planar', worn), 'unworn-planar')
  const domains = loadDomains()
  assert.deepEqual(unwornSet(domains, 'cavern', worn), { id: '101', name: 'Passerby of Wandering Cloud' })
  assert.deepEqual(unwornSet(domains, 'cavern', new Set(['101', '102'])), { id: '103', name: 'Knight of Purity Palace' })
  assert.deepEqual(unwornSet(domains, 'planar', worn), { id: '301', name: 'Space Sealing Station' })
  const allCavern = new Set(domains.filter(d => d.kind === 'cavern').flatMap(d => d.sets.map(x => x.id)))
  assert.throws(() => unwornSet(domains, 'cavern', allCavern), /every cavern set is worn/)
})

test('stratumStats: mean and sample variance', () => {
  const s = stratumStats([0, 0, 2, 2])
  near(s.mean, 1); near(s.variance, 4 / 3); assert.equal(s.n, 4)
  near(stratumStats([3]).variance, 0)
  assert.throws(() => stratumStats([]))
})

test('domainEstimate: stratified mean and standard error; strata not simulated count 0; mass must be 1', () => {
  const e = domainEstimate([{ p: 0.5, values: [0, 2] }, { p: 0.25, values: [1, 1, 1] }, { p: 0.25 }])
  near(e.mean, 0.5 * 1 + 0.25 * 1)
  near(e.se, Math.sqrt(0.25 * 2 / 2 + 0.0625 * 0 / 3))
  near(e.massSimulated, 0.75); near(e.massScreened, 0.25)
  near(e.pHelps, 0.5 * 0.5 + 0.25)
  assert.throws(() => domainEstimate([{ p: 0.5, values: [1] }]), /sum to/)
  // A stratified estimate agrees with the plain mean of a proportional sample.
  const vals = [[0, 0, 0, 1], [2, 2, 0, 2]]
  const st = domainEstimate([{ p: 0.5, values: vals[0] }, { p: 0.5, values: vals[1] }])
  near(st.mean, [...vals[0], ...vals[1]].reduce((t, x) => t + x, 0) / 8)
})

test('runValue: per run = five stars x per drop, per 40 TP scales with the cost', () => {
  const v = runValue({ mean: 0.1, se: 0.02 }, 2.1, 40)
  near(v.perRun, 0.21); near(v.perRunSe, 0.042); near(v.per40, 0.21); near(v.per40Se, 0.042)
  const w = runValue({ mean: 0.1, se: 0.02 }, 2, 80)
  near(w.per40, 0.1); near(w.per40Se, 0.02)
  assert.throws(() => runValue({ mean: 0, se: 0 }, 2, 0))
})

test('addShare / topShares: sorted, shares of the total, non-positive left out', () => {
  const m = new Map<string, number>()
  addShare(m, 'Archer Body', 0.3); addShare(m, 'Rin Feet', 0.1); addShare(m, 'Archer Body', 0.2); addShare(m, 'none', 0)
  const t = topShares(m, 5)
  assert.deepEqual(t.map(x => x.key), ['Archer Body', 'Rin Feet'])
  near(t[0].value, 0.5); near(t[0].share, 0.5 / 0.6); near(t[1].share, 0.1 / 0.6)
  assert.equal(topShares(m, 1).length, 1)
  assert.deepEqual(topShares(new Map(), 3), [])
})

test('farmVerdict: a winner beyond k SE, a tie within, neither when both are ~0, one kind only', () => {
  const c = { kind: 'cavern' as const, name: 'Path of Elixir Seekers', per40: 0.30, per40Se: 0.03 }
  const p = { kind: 'planar' as const, name: 'Amphoreus', per40: 0.10, per40Se: 0.04 }
  assert.match(farmVerdict([c, p, { ...p, name: 'worse', per40: 0.01 }]), /^Cavern today: Path of Elixir Seekers .* beats the best planar, Amphoreus/)
  assert.match(farmVerdict([{ ...c, per40: 0.01, per40Se: 0.01 }, { ...p, per40Se: 0.02 }]), /^Planar today: Amphoreus/)
  assert.match(farmVerdict([{ ...c, per40: 0.18 }, p]), /^Too close to call/) // 0.08 < 2 x 0.05
  assert.match(farmVerdict([{ ...c, per40: NOTHING / 2 }, { ...p, per40: 0 }]), /^Neither/)
  assert.match(farmVerdict([c]), /^Only caverns/)
  assert.equal(farmVerdict([]), 'No domain was valued.')
})

test('seedOf: deterministic 32-bit, differs between strata', () => {
  assert.equal(seedOf('Body|CRIT DMG'), seedOf('Body|CRIT DMG'))
  assert.notEqual(seedOf('Body|CRIT DMG'), seedOf('Body|CRIT Rate'))
  const x = seedOf('x'); assert.ok(Number.isInteger(x) && x >= 0 && x < 2 ** 32)
})
