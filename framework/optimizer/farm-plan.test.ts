// node --test farm-plan.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addShare, domainEstimate, falsePositiveRate, farmOutcome, farmVerdict, neymanAllocation, NOTHING, pairedStratum, robustnessText, runValue, seedOf, stratumStats, topShares, tTail, unwornSet, valuationClass, zeroFloorVariance } from './farm-plan.ts'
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

// Review FA-1: the sets of a domain are drawn on the same lines; their values must be combined per draw, not added as independent.
test('pairedStratum: two sets on the same draws give the SE of one stratum of their joint mass (FA-1)', () => {
  const v = [0, 0, 0, 0, 0, 0, 0, 2]
  const paired = domainEstimate([pairedStratum(1, [{ share: 0.5, values: v }, { share: 0.5, values: v }])])
  near(paired.se, Math.sqrt(stratumStats(v).variance / 8)) // 0.25
  near(paired.se, 0.25)
  near(paired.mean, 0.25)
  // The old (independent) treatment gave 0.177: understated by sqrt(2).
  near(domainEstimate([{ p: 0.5, values: v }, { p: 0.5, values: v }]).se, 0.25 / Math.SQRT2)
  // Correlated but different sets: w_i = 0.5 a_i + 0.5 b_i; P(helps) from each set.
  const s = pairedStratum(0.25, [{ share: 0.5, values: [0, 2, 0, 0] }, { share: 0.5, values: [0, 4, 2, 0] }])
  assert.deepEqual(s.values, [0, 3, 1, 0])
  near(s.helps!, 0.5 * 0.25 + 0.5 * 0.5)
  assert.throws(() => pairedStratum(1, [{ share: 0.5, values: [1, 2] }, { share: 0.5, values: [1] }]), /same draws/)
  assert.throws(() => pairedStratum(1, [{ share: 0.5, values: [1] }]), /sum to/)
})

test('domainEstimate: all-zero strata get the Laplace variance floor and the rule-of-three bound (FA-2)', () => {
  near(zeroFloorVariance(8, 2), 0.1 * 0.9 * 4)
  const e = domainEstimate([{ p: 0.02, values: Array(8).fill(0), unseen: 2 }, { p: 0.98, values: [1, 1, 1, 1, 1, 1, 1, 1] }])
  near(e.mean, 0.98)
  near(e.seRaw, 0)
  near(e.se, Math.sqrt(0.02 ** 2 * zeroFloorVariance(8, 2) / 8))
  assert.equal(e.zeroStrata, 1); near(e.zeroMass, 0.02); near(e.unseenBound, 0.02 * (3 / 8) * 2)
  // No floor without a known hit size, nor for a stratum with any non-zero draw.
  const f = domainEstimate([{ p: 0.5, values: [0, 0, 0] }, { p: 0.5, values: [0, 0, 3], unseen: 9 }])
  near(f.se, f.seRaw); assert.equal(f.zeroStrata, 1); near(f.unseenBound, 0)
})

test('neymanAllocation: extra draws in proportion to p x sd, largest remainders, none to zero weights', () => {
  assert.deepEqual(neymanAllocation([1, 1, 2], 8), [2, 2, 4])
  assert.deepEqual(neymanAllocation([1, 1, 1], 4), [2, 1, 1]) // ties: the earliest
  assert.deepEqual(neymanAllocation([0, 3, 0], 5), [0, 5, 0])
  assert.deepEqual(neymanAllocation([0, 0], 5), [0, 0])
  assert.equal(neymanAllocation([0.3, 0.7, 0.11, 0.05], 17).reduce((t, x) => t + x, 0), 17)
  assert.throws(() => neymanAllocation([1], -1))
})

test('farmOutcome / robustnessText: the outcome kind and winner; robust or depends (FA-5)', () => {
  const c = { kind: 'cavern' as const, name: 'A', per40: 0.30, per40Se: 0.03 }
  const p = { kind: 'planar' as const, name: 'B', per40: 0.10, per40Se: 0.04 }
  const base = farmOutcome([c, p])
  assert.equal(base.kind, 'cavern'); near(base.s!, 0.05)
  assert.equal(farmOutcome([{ ...c, per40: 0.18 }, p]).kind, 'tie')
  assert.equal(farmOutcome([c]).kind, 'one')
  assert.equal(farmOutcome([]).kind, 'none')
  assert.match(robustnessText(base, [{ label: 'planar 2.2', outcome: farmOutcome([c, { ...p, per40: 0.11 }]) }]), /^robust to FD1 \/ FD5 \(same outcome at planar 2.2\)/)
  const t = robustnessText(base, [{ label: 'planar 2.2', outcome: farmOutcome([c, { ...p, per40: 0.25 }]) }, { label: 'Feet SPD 10%', outcome: base }])
  assert.match(t, /^DEPENDS on the drop model .*planar 2.2 -> too close.*same at Feet SPD 10%/)
  // Another winning domain of the same kind also counts as a change.
  assert.match(robustnessText(base, [{ label: 'x', outcome: farmOutcome([{ ...c, name: 'C' }, p]) }]), /x -> cavern \(C\)/)
  assert.equal(robustnessText(base, []), '')
})

test('tTail / falsePositiveRate: Student t tails (the noise rule passes a no-effect placement 5.8% at 5 scales, 4.0% at 9; FA-4)', () => {
  near(tTail(0, 4), 0.5, 1e-9)
  near(tTail(2, 4), 0.0580583, 1e-6)
  near(tTail(2, 8), 0.0402581, 1e-6)
  near(tTail(1, 1), 0.25, 1e-6) // Cauchy
  near(tTail(2, 1e6), 0.0227501, 1e-6) // normal
  near(falsePositiveRate(5, 2), tTail(2, 4))
  assert.throws(() => tTail(-1, 4))
})
