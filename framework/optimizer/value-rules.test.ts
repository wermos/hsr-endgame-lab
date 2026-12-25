// node --test value-rules.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { attemptMatches, AV_PER_CYCLE, chanceChange, chanceDeltas, chanceFallback, chancePairing, expectedBankedCycles, gainPaired, gainPasses, parseBankedResult } from './value-rules.ts'
import { cannotReach, interimVerdict, LOOK_Z, looksOf } from './value-rules.ts'
import { adoptSetting, beatsDefault, bestPerMode, chancePreferred, chanceScore, chanceSearchApplies, newcombe, chanceToBeat, clearByCycle, clearShare, expectedBanked, median, wilson, withAttempts, bestSettingIndex, checkScales, countedUnits, evenScales, levellingGain, minDetectable, nodeJitter, parseSettingLabel, passes, pricedBonus, relabelSet, relicUnits, runOverrides, sampleStats, setCounts, settingPreference, setTier, significantGain, tierLabel, tiersLost, tiersLostMany, topSettings, type ScoredPlacement } from './value-rules.ts'

// MoC roster of ~1,930 AV (runs/upgrade-2026-12-06.json rosterBase, scale 1): 1% = 19.3 AV.
const BASE = [1930, 1860, 1945, 2064, 2028]

test('noise rule (user 2026-12-06): paired scales, mean > k x SE, and a mean of >= 1% of the roster', () => {
  // [30 x 5]: sd 0, a deterministic change: significant; 30 / ~1965 = 1.5% >= 1%.
  assert.equal(passes([30, 30, 30, 30, 30], BASE, 0.01), true)
  assert.equal(passes([10, 10, 10, 10, 10], BASE, 0.01), false) // significant, but 0.5% < 1%
  // One scale against: mean 71.8, sd 40.6, SE 18.2, 2 x SE = 36.3 < 71.8 -> passes (the old "every scale" rule failed it).
  assert.equal(passes([90, 90, 90, 90, -1], BASE, 0.01), true)
  // MoC 1036 n3 step noise (Anaxa's Eagle 4-piece, negated): mean 72.9, sd 87.6, SE 39.2, 2 x SE = 78.3 > 72.9 -> not a gain.
  assert.equal(passes([-21.8, -16.2, 162.6, 137.5, 102.2], BASE, 0.01), false)
  assert.equal(passes([-21.8, -16.2, 162.6, 137.5, 102.2], BASE, 0.01, 1), true) // with k = 1 (--noise-k 1) it would count
  assert.equal(passes([], BASE, 0.01), false)
  // Scales a placement did not run are NaN and left out: [40, 40, 40] over 3 of 5 scales.
  assert.equal(passes([40, NaN, 40, NaN, 40], BASE, 0.01), true)
  assert.equal(passes([40, -Infinity, 40, 40, 40], BASE, 0.01), false) // a failed run is kept and fails it
})

test('sample statistics and the significance test', () => {
  const st = sampleStats([1, 2, 3, 4, 5])
  assert.equal(st.n, 5)
  assert.equal(st.mean, 3)
  assert.ok(Math.abs(st.sd - Math.sqrt(2.5)) < 1e-12)
  assert.ok(Math.abs(st.se - Math.sqrt(2.5) / Math.sqrt(5)) < 1e-12)
  assert.equal(sampleStats([7, NaN]).n, 1)
  assert.equal(significantGain([3, 3]), true) // sd 0
  assert.equal(significantGain([5]), true) // one scale: no test possible, mean > 0
  assert.equal(significantGain([-1, -1]), false)
  assert.equal(significantGain([0, 0, 0]), false)
  // mean 3, SE 0.707: 2 x SE = 1.41 < 3 -> significant; with k = 5 (3.54) it is not.
  assert.equal(significantGain([1, 2, 3, 4, 5]), true)
  assert.equal(significantGain([1, 2, 3, 4, 5], 5), false)
})

test('counted units: an insignificant gain counts as 0 in the relic value; a loss keeps its value', () => {
  const noisy: ScoredPlacement = { m: 0, deltas: [], units: 0.9, significant: false }
  const real: ScoredPlacement = { m: 0, deltas: [], units: 0.4, significant: true }
  assert.equal(countedUnits(noisy), 0)
  assert.equal(countedUnits({ m: 0, deltas: [], units: -0.3, significant: false }), -0.3)
  assert.equal(bestPerMode([noisy, real], 1, false)[0], real) // the significant 0.4 beats the noisy 0.9
  assert.equal(relicUnits([noisy]), 0)
  assert.ok(Math.abs(relicUnits([real, { m: 1, deltas: [], units: 0.2 }]) - 0.6) < 1e-12) // `significant` unset: counted
})

test('adaptive scales: node jitter from the residual of a straight-line fit, detectable gain, the 9 even scales', () => {
  // A smooth node (exactly linear in the HP scale) has no jitter.
  assert.ok(nodeJitter([0.96, 0.98, 1, 1.02, 1.04], [960, 980, 1000, 1020, 1040]) < 1e-9)
  // MoC 1036 n3 baseline (2026-12-06 self-test): AV 1285.9 / 1274.0 / 1316.2 / 1416.9 / 1381.6 at scales 1 / 0.96 / 0.98 / 1.02 / 1.04.
  const j = nodeJitter([1, 0.96, 0.98, 1.02, 1.04], [1285.9, 1274.0, 1316.2, 1416.9, 1381.6])
  // Least-squares slope 1,579.5 AV per unit scale; residual sd with n - 2 = 3 degrees of freedom: 42.368 AV (checked by hand in Python).
  assert.ok(Math.abs(j - 42.36786) < 1e-4, `jitter ${j}`)
  assert.ok(Number.isNaN(nodeJitter([1, 0.96], [1, 2])))
  assert.ok(Math.abs(minDetectable(10, 5) - 2 * Math.SQRT2 * 10 / Math.sqrt(5)) < 1e-12)
  assert.ok(minDetectable(10, 9) < minDetectable(10, 5)) // more scales: smaller detectable gain
  assert.deepEqual(evenScales(0.96, 1.04, 9), [0.96, 0.97, 0.98, 0.99, 1, 1.01, 1.02, 1.03, 1.04])
  assert.deepEqual(evenScales(0.96, 1.04, 5), [0.96, 0.98, 1, 1.02, 1.04])
})

test('levelling gain: a relic that already gains the same at +0 is not worth levelling (Dan Heng PT ATK boots, 2026-12-06)', () => {
  // The +15 boots and the +0 boots both save ~100 AV on node 3 (the gain comes from losing the SPD-main boots, not from rolls).
  const now: ScoredPlacement[] = [{ m: 0, deltas: [100, 95, 105, 98, 102], units: 1.0, worth: true }]
  const at15: ScoredPlacement[] = [{ m: 0, deltas: [101, 96, 104, 99, 103], units: 1.006, worth: true }]
  // The old rule judged the +15 relic alone: it passes.
  assert.equal(passes(at15[0].deltas, BASE, 0.01), true)
  const g = levellingGain(bestPerMode(at15, 1, false), bestPerMode(now, 1, false), [BASE], 0.01)
  assert.equal(g.worth, false) // the difference is +1 / +1 / -1 / +1 / +1 AV: not positive everywhere, far below 1%
  assert.ok(Math.abs(g.units - 0.006) < 1e-12)
  assert.deepEqual(g.perMode[0], [1, 1, -1, 1, 1])
})

test('levelling gain: worth it when levelling adds a robust >= 1% over the relic as it is', () => {
  const now: ScoredPlacement[] = [{ m: 0, deltas: [25, 22, 24, 23, 21], units: 0.23, worth: true }]
  const at15: ScoredPlacement[] = [{ m: 0, deltas: [60, 55, 58, 62, 57], units: 0.58, worth: true }]
  const g = levellingGain(at15, now, [BASE], 0.01)
  assert.equal(g.worth, true) // +35 / +33 / +34 / +39 / +36 AV, ~1.8% of the roster
  assert.deepEqual(g.perMode[0], [35, 33, 34, 39, 36])
  assert.ok(Math.abs(g.units - 0.35) < 1e-12)
  // The as-is relic that fails the benefit check (a sign flip) would not be equipped by the optimizer: it counts as no change.
  const noisy = levellingGain(at15, [{ m: 0, deltas: [5, -3, 4, 2, 1], units: 0.02, worth: false }], [BASE], 0.01)
  assert.deepEqual(noisy.perMode[0], at15[0].deltas)
  assert.equal(noisy.worth, true)
  // A relic not worth equipping now (units <= 0) counts as not equipped: the whole +15 gain is the levelling gain.
  const g2 = levellingGain(at15, [{ m: 0, deltas: [-5, -5, -5, -5, -5], units: -0.05 }], [BASE], 0.01)
  assert.deepEqual(g2.perMode[0], at15[0].deltas)
  assert.ok(Math.abs(g2.units - 0.58) < 1e-12)
})

test('levelling gain counts each mode separately and is worth it if any mode passes', () => {
  const now: ScoredPlacement[] = [{ m: 0, deltas: [50, 50, 50, 50, 50], units: 0.5 }, { m: 1, deltas: [0, 0, 0, 0, 0], units: 0 }]
  const at15: ScoredPlacement[] = [{ m: 0, deltas: [50, 50, 50, 50, 50], units: 0.5 }, { m: 1, deltas: [3000, 3000, 3000, 3000, 3000], units: 0.6 }]
  const pf = [100000, 100000, 100000, 100000, 100000]
  const g = levellingGain(bestPerMode(at15, 2, false), bestPerMode(now, 2, false), [BASE, pf], 0.01)
  assert.equal(g.worth, true) // PF: +3% at every scale
  assert.deepEqual(g.perMode[0], [0, 0, 0, 0, 0])
})

test('SPD-lowering placements are left out of the best unless allowed (CLAUDE.md OP2)', () => {
  const all: ScoredPlacement[] = [
    { m: 0, deltas: [300, 300, 300, 300, 300], units: 3, spdLowering: true },
    { m: 0, deltas: [20, 20, 20, 20, 20], units: 0.2 },
    { m: 0, deltas: [900, 900, 900, 900, 900], units: 9, infeasible: 'Archer would not stay slower than Sparkle' },
  ]
  assert.equal(bestPerMode(all, 1, false)[0]!.units, 0.2)
  assert.equal(bestPerMode(all, 1, true)[0]!.units, 3)
  assert.equal(relicUnits(bestPerMode(all, 1, false)), 0.2)
  assert.equal(bestPerMode([all[0]], 2, false).every(x => x === undefined), true)
})

test('set tiers: 4-piece -> 2-piece and 2-piece -> none when one piece leaves; planar 2 -> 0; 3 of a set loses nothing', () => {
  const sac = "Sacerdos' Relived Ordeal"
  assert.deepEqual(tiersLost([sac, sac, sac, sac], 2, 'Other', false), [{ set: sac, from: 2, to: 1 }])
  assert.equal(tierLabel({ from: 2, to: 1 }, false), '4->2')
  assert.deepEqual(tiersLost(['A', 'A', 'B', 'B'], 0, 'C', false), [{ set: 'A', from: 1, to: 0 }])
  assert.equal(tierLabel({ from: 1, to: 0 }, false), '2->0')
  assert.deepEqual(tiersLost(['A', 'A', 'A', 'B'], 0, 'C', false), []) // 3 -> 2: still the 2-piece
  assert.deepEqual(tiersLost(['A', 'B', 'C', 'D'], 0, 'E', false), [])
  assert.deepEqual(tiersLost(['A', 'A', 'B', 'B'], 0, 'A', false), []) // same set: nothing lost
  assert.deepEqual(tiersLost(['Lushaka', 'Lushaka'], 1, 'Giant Tree', true), [{ set: 'Lushaka', from: 1, to: 0 }])
  assert.equal(tierLabel({ from: 1, to: 0 }, true), '2->0')
  // Several pieces at once (a set relabel, setceiling.ts): the whole 4-piece moved to another set loses it; 4 -> 2+2 keeps a 2-piece.
  assert.deepEqual(tiersLostMany([sac, sac, sac, sac], new Map([[0, 'X'], [1, 'X'], [2, 'X'], [3, 'X']]), false), [{ set: sac, from: 2, to: 0 }])
  assert.deepEqual(tiersLostMany([sac, sac, sac, sac], new Map([[2, 'X'], [3, 'X']]), false), [{ set: sac, from: 2, to: 1 }])
  assert.deepEqual(tiersLostMany(['A', 'A', 'B', 'B'], new Map([[0, 'B'], [1, 'B']]), false), [{ set: 'A', from: 1, to: 0 }])
  assert.deepEqual(tiersLostMany(['P', 'Q'], new Map([[0, 'R'], [1, 'R']]), true), [])
  assert.deepEqual(tiersLostMany(['P', 'P'], new Map([[0, 'R']]), true), tiersLost(['P', 'P'], 0, 'R', true))
  assert.equal(setTier(4, false), 2)
  assert.equal(setTier(2, true), 1)
  assert.equal(setTier(1, true), 0)
})

test('the measuring clone: relabelling one piece changes only its set (stats identical) and drops the member\'s tier', () => {
  const piece = { set_id: '119', name: "Sacerdos' Relived Ordeal", slot: 'Head', rarity: 5, level: 15, mainstat: 'HP', _uid: '13450',
    substats: [{ key: 'ATK_', value: 8.2, count: 2, step: 1 }, { key: 'CRIT Rate_', value: 5.8, count: 2, step: 0 }] }
  const clone = relabelSet(piece, '101', 'Passerby of Wandering Cloud', 'setx:0:0/sparkle:Sacerdos')
  const { set_id: _a, name: _b, _uid: _c, ...stats } = piece
  const { set_id: a2, name: b2, _uid: c2, ...stats2 } = clone
  assert.deepEqual(stats2, stats) // main stat, substats, level, slot unchanged
  assert.deepEqual([a2, b2, c2], ['101', 'Passerby of Wandering Cloud', 'setx:0:0/sparkle:Sacerdos'])
  assert.equal(piece.set_id, '119') // the original is not mutated
  const sets = [piece.name, piece.name, piece.name, piece.name]
  assert.equal(setTier(setCounts(sets).get(piece.name)!, false), 2)
  assert.equal(setTier(setCounts([clone.name, ...sets.slice(1)]).get(piece.name)!, false), 1) // 4-piece -> 2-piece only
  assert.equal(setTier(setCounts([clone.name, ...sets.slice(1)]).get(clone.name)!, false), 0) // one piece of the new set: no bonus
})

test('set-bonus pricing: a loss from breaking is always charged, a gain from breaking only when it passes the noise rule', () => {
  // Anaxa's Eagle 4-piece, MoC 1036 n3 (2026-12-06 self-test): worn minus relabelled AV saved per scale, +21.8 / +16.2 / -162.6 /
  // -137.5 / -102.2 (mean -72.9 = -0.729 bars): breaking it "gains" 72.9 but 2 x SE = 78.3, so it is step noise: priced 0.
  assert.equal(pricedBonus([21.8, 16.2, -162.6, -137.5, -102.2], -0.729), 0)
  assert.equal(pricedBonus([21.8, 16.2, -162.6, -137.5, -102.2], -0.729, 1), -0.729) // k = 1 would credit it
  // Robin's Sprightly Vonwacq 2-piece, MoC n1: 54 AV lost at every scale -> charged at its value.
  assert.equal(pricedBonus([54, 54, 54, 54, 54], 0.54), 0.54)
  // A noisy but positive bonus (The Herta's Scholar 4-piece kind) is still charged: never reward a break from noise.
  assert.equal(pricedBonus([-20, 160, 130, 110, 125], 1.01), 1.01)
  assert.equal(pricedBonus([-3, 0, -2, -5, -4], -0.03), -0.03) // a bonus that consistently hurts (mean -2.8, 2 x SE 1.7): credited
  assert.equal(pricedBonus([0, 0, 0, 0, 0], 0), 0)
  assert.equal(pricedBonus([], 0.5), 0)
  assert.equal(pricedBonus([], -0.5), 0)
})

test('node settings (ledger 66): labels parse, the run\'s setting is kept first, the best by mean wins', () => {
  assert.deepEqual(parseSettingLabel('Euphoria + pearl.technique_target=sw'), { stageBuff: 'Euphoria', kitOptions: { pearl: { technique_target: 'sw' } } })
  assert.deepEqual(parseSettingLabel("Demon City's Collapse"), { stageBuff: "Demon City's Collapse" })
  assert.deepEqual(parseSettingLabel('the_herta.aim=boss + dhpt.technique_bondmate=anaxa'), { kitOptions: { the_herta: { aim: 'boss' }, dhpt: { technique_bondmate: 'anaxa' } } })
  assert.deepEqual(parseSettingLabel(''), {})
  assert.throws(() => parseSettingLabel('Euphoria + Delirium'))
  // Policy variants (policy-variants.ts): the label part policy=<name>, in any position; base is a name like any other.
  assert.deepEqual(parseSettingLabel('policy=j1'), { policy: 'j1' })
  assert.deepEqual(parseSettingLabel('Euphoria + the_herta.aim=boss + policy=sp_reserve'), { stageBuff: 'Euphoria', kitOptions: { the_herta: { aim: 'boss' } }, policy: 'sp_reserve' })
  assert.deepEqual(parseSettingLabel('policy=base + dhpt.technique_bondmate=anaxa'), { kitOptions: { dhpt: { technique_bondmate: 'anaxa' } }, policy: 'base' })
  assert.throws(() => parseSettingLabel('policy=j1 + policy=base'), /two policy/)
  // Player picks (player-picks.ts, job nemesis-pick): `<pick id>=<member key>`.
  assert.deepEqual(parseSettingLabel('dhpt.technique_bondmate=sunday + nemesis=bronya'), { kitOptions: { dhpt: { technique_bondmate: 'sunday' } }, picks: { nemesis: 'bronya' } })
  assert.deepEqual(parseSettingLabel('policy=base + nemesis=phainon'), { policy: 'base', picks: { nemesis: 'phainon' } })
  // PF 2028 node 1, current builds, uncapped points at enemy HP x1 (ledger 66): Euphoria + YG is the best, not the run's Euphoria + SW.
  const rows = [{ label: 'E+sw', score: 44902 }, { label: 'E+yg', score: 47469 }, { label: 'D+sw', score: 46379 }, { label: 'R+sp', score: 40287 }, { label: 'x', score: NaN }]
  assert.deepEqual(topSettings(rows, 'E+sw', 3), ['E+sw', 'E+yg', 'D+sw'])
  assert.deepEqual(topSettings(rows, 'E+sw', 1), ['E+sw'])
  assert.deepEqual(topSettings([], '', 3), [''])
  assert.equal(bestSettingIndex([[1, 2], [3, 0], [2, 2]]), 2) // means 1.5 / 1.5 / 2
  assert.equal(bestSettingIndex([[1, 1], [1, 1]]), 0) // a tie keeps the run's own
  assert.equal(bestSettingIndex([[1, 1], [9, NaN]]), 0) // a candidate missing a scale cannot win
  assert.equal(bestSettingIndex([[-400.9], [-379.2]]), 1) // MoC-style values (minus AV): less AV wins
})

// Review F-08: a setting picked at HP x1 is a preference only when it beats the runner-up under the noise rule over the scales.
test('settingPreference: a one-scale edge is no preference; a steady edge is', () => {
  // P37's shape: Demon City's Collapse 3,808 vs Magic Time 3,805 at x1, the order flipping at other scales.
  const lucky = settingPreference([3700, 3760, 3808, 3850, 3890], [3710, 3765, 3805, 3852, 3895], 0.01)
  assert.equal(lucky.preferred, false)
  // A steady +3% at every scale passes (mean > 2 SE, >= 1%).
  const steady = settingPreference([1030, 1031, 1029, 1030, 1032], [1000, 1000, 1000, 1000, 1000], 0.01)
  assert.equal(steady.preferred, true)
  assert.ok(Math.abs(steady.meanRel - 0.0304) < 1e-9)
  // Steady but below 1%: not a preference.
  assert.equal(settingPreference([1005, 1005, 1005, 1005, 1005], [1000, 1000, 1000, 1000, 1000], 0.01).preferred, false)
  // MoC values are minus the cost: a lower cost is the gain.
  assert.equal(settingPreference([-300, -301, -299, -300, -300], [-340, -342, -339, -341, -340], 0.01).preferred, true)
  assert.deepEqual(settingPreference([2, 4], [1, 1], 0.01).deltas, [1, 3])
})

// Review PV-1 / PV-7: a non-default setting replaces the default only when it passes the setting check against the default, on scales
// that leave out the one the pick was made on.
test('checkScales / adoptSetting: the x1 scale left out; the default kept unless the pick passes against it', () => {
  assert.deepEqual(checkScales([0.96, 0.98, 1, 1.02, 1.04]), [0.96, 0.98, 1.02, 1.04])
  assert.throws(() => checkScales([1, 1.02, 1.04], [1, 1.02]), /1 scale/)
  assert.throws(() => checkScales([1, 1.02]), /needs >= 2/)
  assert.deepEqual(adoptSetting({ pick: 3, def: 3 }), { chosen: 3, why: 'default' })
  assert.deepEqual(adoptSetting({ pick: 4, def: 3, preferred: true }), { chosen: 4, why: 'passed' })
  assert.deepEqual(adoptSetting({ pick: 4, def: 3, preferred: false }), { chosen: 3, why: 'kept default' })
  assert.deepEqual(adoptSetting({ pick: 4, def: 3 }), { chosen: 4, why: 'not checked' })
  assert.deepEqual(adoptSetting({ pick: 4, def: 3, preferred: false, defFails: true }), { chosen: 4, why: 'default fails' })
  assert.deepEqual(adoptSetting({ pick: 4, def: 3, preferred: false, defFails: true, pickFails: true }), { chosen: 3, why: 'kept default' })
  // A lucky x1 edge: the pick wins at x1 only; at the other scales it ties or loses -> the default stays.
  const pick = [3700, 3760, 3808, 3850, 3890], def = [3710, 3765, 3770, 3852, 3895]
  const at = [0, 1, 3, 4] // checkScales of the default gate scales
  const r = settingPreference(at.map(i => pick[i]), at.map(i => def[i]), 0.01)
  assert.equal(adoptSetting({ pick: 1, def: 0, preferred: r.preferred }).chosen, 0)
})

// Review PV-6: --upgrade / --recon / --farm re-read a run's scenario options (Robin at E2 in a robinE2 run).
test('runOverrides: stage cycles, targeting and eidolons from provenance.options; unhonoured options refused', () => {
  assert.deepEqual(runOverrides({ 'stage-cycles': 30, eidolon: 'robin=2', targeting: null, 'hp-scale': null, candidates: null }, 30), { cycles: 30, eidolons: { robin: 2 } })
  assert.deepEqual(runOverrides({ 'stage-cycles': 12, targeting: 'lowest-hp', eidolon: 'robin=2, sparkle=1' }, 30), { cycles: 12, targeting: 'lowest-hp', eidolons: { robin: 2, sparkle: 1 } })
  assert.deepEqual(runOverrides(undefined, 5), { cycles: 5 }) // an old run without provenance: the mode's default
  assert.deepEqual(runOverrides({ 'hp-scale': 1 }, 21), { cycles: 21 })
  assert.throws(() => runOverrides({ 'hp-scale': 1.02 }, 30), /hp-scale/)
  assert.deepEqual(runOverrides({ candidates: 'a.json:t, b.json:u' }, 30), { cycles: 30, candidates: ['a.json:t', 'b.json:u'] })
  assert.throws(() => runOverrides({ candidates: ' , ' }, 30), /names no team/)
  assert.throws(() => runOverrides({ eidolon: 'robin=7' }, 30), /eidolon/)
  assert.throws(() => runOverrides({ eidolon: 'robin' }, 30), /eidolon/)
})

// Setting choice by chance (user 2026-12-10; setting-choice-design-2026-12.md, V2).
const seedsOf = (cycles: Array<number | undefined>) => cycles.map(c => (c === undefined ? { cleared: false, downed: 0 } : { cleared: true, cycle: c, downed: 0 }))

test('wilson: the 95% interval of the Node 1 measurement (17 of 200 = 8.5%: 5.4-13.2%) and the edges', () => {
  const w = wilson(17, 200)
  assert.ok(Math.abs(w.low - 0.0538) < 5e-4, String(w.low))
  assert.ok(Math.abs(w.high - 0.1320) < 5e-4, String(w.high))
  // 0 of 10: [0, 27.8%]; 10 of 10: [72.2%, 1].
  assert.equal(wilson(0, 10).low, 0)
  assert.ok(Math.abs(wilson(0, 10).high - 0.2775) < 5e-4)
  assert.ok(Math.abs(wilson(10, 10).low - 0.7225) < 5e-4)
  assert.equal(wilson(10, 10).high, 1)
  assert.throws(() => wilson(3, 2), /0 <= k <= n/)
  assert.throws(() => wilson(0, 0), /0 <= k <= n/)
  assert.throws(() => wilson(1.5, 4), /0 <= k <= n/)
})

test("beatsDefault: MoC fewer cycles than the default's EV clear (any clear when it does not clear); PF / AS >= gate-min more points", () => {
  const moc = { mode: 'moc' as const, cycle: 2 }
  assert.equal(beatsDefault({ cleared: true, cycle: 1, downed: 0 }, moc, 0.01), true)
  assert.equal(beatsDefault({ cleared: true, cycle: 2, downed: 0 }, moc, 0.01), false) // the same cycle is no gain
  assert.equal(beatsDefault({ cleared: false, downed: 0 }, moc, 0.01), false)
  assert.equal(beatsDefault({ cleared: true, cycle: 1, downed: 0, error: 'x' }, moc, 0.01), false)
  assert.equal(beatsDefault({ cleared: true, cycle: 9, downed: 0 }, { mode: 'moc' }, 0.01), true)
  const pf = { mode: 'pf' as const, points: 30000 }
  assert.equal(beatsDefault({ cleared: true, points: 30300, downed: 0 }, pf, 0.01), true)
  assert.equal(beatsDefault({ cleared: true, points: 30299, downed: 0 }, pf, 0.01), false)
  assert.equal(beatsDefault({ cleared: false, points: 31000, downed: 0 }, { mode: 'as', points: NaN }, 0.01), true)
  assert.equal(beatsDefault({ cleared: false, downed: 0 }, pf, 0.01), false)
})

test('chanceToBeat and chancePreferred: P46-like 17 / 200 fails p_min 0.2, 160 / 200 passes; errors counted, never a win', () => {
  const ref = { mode: 'moc' as const, cycle: 2 }
  const none = { k: 0, n: 200 }
  const low = chanceToBeat(seedsOf([...Array(17).fill(1), ...Array(183).fill(undefined)]), ref, 0.01)
  assert.deepEqual([low.k, low.n, low.p], [17, 200, 0.085])
  assert.equal(chancePreferred(low, none, 0.2).preferred, false)
  assert.equal(chancePreferred(low, none, 0.05).preferred, true)
  const high = chanceToBeat(seedsOf([...Array(160).fill(1), ...Array(40).fill(2)]), ref, 0.01)
  assert.equal(high.k, 160)
  assert.equal(chancePreferred(high, none, 0.2).preferred, true)
  const err = chanceToBeat([{ cleared: true, cycle: 1, downed: 0, error: 'boom' }, { cleared: true, cycle: 1, downed: 0 }], ref, 0.01)
  assert.deepEqual([err.k, err.errors], [1, 1])
  assert.throws(() => chanceToBeat([], ref, 0.01), /no seeds/)
})

test('withAttempts and expectedBanked: P_3 at p = 0.8 is 99.2%; 0 cycles won, 1 cycle fallback', () => {
  assert.ok(Math.abs(withAttempts(0.8, 3) - 0.992) < 1e-12)
  assert.equal(withAttempts(0, 3), 0)
  assert.throws(() => withAttempts(1.2, 3), /p in \[0, 1\]/)
  assert.throws(() => withAttempts(0.5, 0), /attempts/)
  // 160 of 200 clear in NouSR cycle 1 (0 Cycles Used), the rest in cycle 2; default 1 Cycle Used: 0.992 x 0 + 0.008 x 1.
  const seeds = seedsOf([...Array(160).fill(1), ...Array(40).fill(2)])
  assert.ok(Math.abs(expectedBanked(seeds, { mode: 'moc', cycle: 2 }, 0.01, 3, 1) - 0.008) < 1e-12)
  // Nothing beats the default: the default's.
  assert.equal(expectedBanked(seedsOf([2, 3]), { mode: 'moc', cycle: 2 }, 0.01, 3, 1), 1)
  // PF: wins average 33,000 points, p = 0.5, R = 1: 0.5 x 33,000 + 0.5 x 30,000.
  const pfSeeds = [32000, 34000, 29000, 30000].map(points => ({ cleared: true, points, downed: 0 }))
  assert.equal(expectedBanked(pfSeeds, { mode: 'pf', points: 30000 }, 0.01, 1, 30000), 31500)
})

test('clearByCycle: cumulative per game cycle; median of finite values', () => {
  // NouSR cycles 1, 1, 2, none: game 0, 0, 1 -> P(<= 0) = 2/4, P(<= 1) = 3/4.
  assert.deepEqual(clearByCycle(seedsOf([1, 1, 2, undefined])), [{ cycles: 0, p: 0.5 }, { cycles: 1, p: 0.75 }])
  assert.deepEqual(clearByCycle(seedsOf([undefined])), [])
  assert.equal(median([3, 1, 2]), 2)
  assert.equal(median([4, 1, NaN, 2, 3]), 2.5)
  assert.ok(Number.isNaN(median([NaN])))
})

test('clearShare: cleared seeds of those that ran, with the Wilson interval; failed seeds left out; none ran -> undefined', () => {
  // AS node 2 style: 3 clears, 1 wipe, 1 seed that failed to run -> 3 / 4.
  const seeds = [...seedsOf([5, 6, 7, undefined]), { cleared: false, downed: 0, error: 'boom' }]
  const c = clearShare(seeds)!
  assert.equal(c.k, 3)
  assert.equal(c.n, 4)
  assert.equal(c.p, 0.75)
  assert.deepEqual({ low: c.low, high: c.high }, wilson(3, 4))
  assert.equal(clearShare([{ cleared: true, downed: 0, error: 'x' }]), undefined)
  assert.equal(clearShare([]), undefined)
})

test('the fair verdict: the pick must beat the default on the same event (Elation n1 0b: 63 / 200 vs the default 65 / 200 -> kept)', () => {
  const pick = { k: 63, n: 200, ...wilson(63, 200) }
  // The default itself beats its own EV result by luck as often: no preference although the pick alone passes p_min.
  assert.equal(pick.low >= 0.2, true)
  assert.equal(chancePreferred(pick, { k: 65, n: 200 }, 0.2).preferred, false)
  // Archer n1 on its own relics: 63 / 200 vs the default's 3 / 200 -> passes.
  const r = chancePreferred(pick, { k: 3, n: 200 }, 0.2)
  assert.equal(r.preferred, true)
  assert.ok(Math.abs(r.diff.diff - 0.3) < 1e-12)
  // Ahead on the point estimate only: 70 / 200 vs 60 / 200 is +5%, 95% about -4% to +14%: not significant, kept.
  const ahead = chancePreferred({ k: 70, n: 200, ...wilson(70, 200) }, { k: 60, n: 200 }, 0.2)
  assert.ok(ahead.diff.diff > 0 && ahead.diff.low < 0)
  assert.equal(ahead.preferred, false)
  // Better than the default but below p_min: kept (both conditions).
  const small = { k: 30, n: 200, ...wilson(30, 200) }
  assert.equal(chancePreferred(small, { k: 0, n: 200 }, 0.2).preferred, false)
})

test('newcombe: worked values (Newcombe 1998, example: 56/70 vs 48/80 -> 0.2000, 95% 0.0524 to 0.3339)', () => {
  const r = newcombe(56, 70, 48, 80)
  assert.ok(Math.abs(r.diff - 0.2) < 1e-12)
  assert.ok(Math.abs(r.low - 0.0524) < 5e-4, String(r.low))
  assert.ok(Math.abs(r.high - 0.3339) < 5e-4, String(r.high))
  // Equal counts: the interval straddles 0 symmetrically.
  const e = newcombe(10, 50, 10, 50)
  assert.equal(e.diff, 0)
  assert.ok(Math.abs(e.low + e.high) < 1e-12 && e.low < 0)
})

test('chance search (user 2026-12-10): MoC only, where the pick EV-clears in fewer cycles than the default or the default does not clear', () => {
  assert.equal(chanceSearchApplies('moc', { cleared: true, cycle: 1 }, { cleared: true, cycle: 2 }), true) // Node 1: 0 vs 1 Cycles Used
  assert.equal(chanceSearchApplies('moc', { cleared: true, cycle: 1 }, { cleared: false }), true) // the default does not clear
  assert.equal(chanceSearchApplies('moc', { cleared: true, cycle: 1 }, undefined), true)
  assert.equal(chanceSearchApplies('moc', { cleared: true, cycle: 2 }, { cleared: true, cycle: 2 }), false) // EV ties: no gap to protect
  assert.equal(chanceSearchApplies('moc', { cleared: true, cycle: 3 }, { cleared: true, cycle: 2 }), false)
  assert.equal(chanceSearchApplies('moc', { cleared: false, cycle: 1 }, { cleared: false }), false) // the pick does not clear
  assert.equal(chanceSearchApplies('moc', { cleared: true }, { cleared: true, cycle: 2 }), false) // no cycle: nothing to keep
  assert.equal(chanceSearchApplies('moc', { cleared: true }, { cleared: false }), false)
  assert.equal(chanceSearchApplies('moc', undefined, { cleared: true, cycle: 2 }), false)
  assert.equal(chanceSearchApplies('pf', { cleared: true, cycle: 1 }, { cleared: true, cycle: 2 }), false)
  assert.equal(chanceSearchApplies('as', { cleared: true, cycle: 1 }, { cleared: false }), false)
})

test('chance score: seeds + 1 while the EV clear holds, 0 once it is lost', () => {
  const start = { cleared: true, cycle: 1 }
  assert.equal(chanceScore(29, { cleared: true, cycle: 1 }, start), 30)
  assert.equal(chanceScore(0, { cleared: true, cycle: 1 }, start), 1) // k 0 still beats a lost clear
  assert.equal(chanceScore(40, { cleared: true, cycle: 0 }, start), 41) // a faster EV clear counts too
  assert.equal(chanceScore(40, { cleared: true, cycle: 2 }, start), 0) // one cycle more: lost
  assert.equal(chanceScore(40, { cleared: false, cycle: 1 }, start), 0)
  assert.equal(chanceScore(40, { cleared: true }, start), 0)
  assert.equal(chanceScore(40, undefined, start), 0)
  assert.equal(chanceScore(40, { cleared: true, cycle: 1 }, { cleared: false, cycle: 1 }), 0)
  assert.equal(chanceScore(40, { cleared: true, cycle: 1 }, { cleared: true }), 0)
})

// ---- chance-priced banked MoC nodes (user 2026-12-12; chance-banked-design-2026-12.md)

test('--banked-result: node=game Cycles Used, comma-separated; anything else refused', () => {
  assert.deepEqual([...parseBankedResult('1=0')], [[1, 0]])
  assert.deepEqual([...parseBankedResult('1=0, 3=10')], [[1, 0], [3, 10]])
  assert.equal(parseBankedResult(undefined).size, 0)
  assert.equal(parseBankedResult('').size, 0)
  for (const bad of ['1', '0=1', '1=-1', '1=a', '1=0,1=2', '1=0.5']) assert.throws(() => parseBankedResult(bad), /--banked-result/, bad)
})

test('one attempt matches the banked result: clears in <= the banked game Cycles Used (NouSR cycle - 1); errors fail fast', () => {
  // Node 1 banked at 0 Cycles Used = a clear in NouSR cycle 1.
  assert.equal(attemptMatches({ cleared: true, cycle: 1, downed: 0 }, 0), true)
  assert.equal(attemptMatches({ cleared: true, cycle: 2, downed: 0 }, 0), false) // 1 Cycle Used
  assert.equal(attemptMatches({ cleared: true, cycle: 2, downed: 3 }, 1), true) // downs do not matter, the clear does
  assert.equal(attemptMatches({ cleared: false, downed: 4 }, 0), false)
  assert.equal(attemptMatches({ cleared: true, cycle: 9, downed: 0 }, undefined), true) // no banked result: any clear
  assert.equal(attemptMatches({ cleared: false, downed: 0 }, undefined), false)
  assert.throws(() => attemptMatches({ cleared: false, downed: 0, error: 'boom' }, 0), /seeded run failed: boom/)
  assert.throws(() => attemptMatches({ cleared: true, downed: 0 }, 0), /valid cycle count/)
  assert.throws(() => attemptMatches({ cleared: true, cycle: 0, downed: 0 }, 0), /valid cycle count/)
})

test('fallback: default banked + 1; a given fallback must be above the banked result; none without a banked result', () => {
  assert.deepEqual(chanceFallback(0, undefined), { gap: 1, fallback: 1 })
  assert.deepEqual(chanceFallback(0, 3), { gap: 3, fallback: 3 })
  assert.deepEqual(chanceFallback(10, undefined), { gap: 1, fallback: 11 })
  assert.deepEqual(chanceFallback(undefined, undefined), { gap: 1 })
  assert.throws(() => chanceFallback(undefined, 2), /needs --banked-result/)
  assert.throws(() => chanceFallback(2, 2), /more cycles than the banked result/)
  assert.throws(() => chanceFallback(2, 1), /more cycles/)
  assert.throws(() => chanceFallback(2, NaN), /more cycles/)
})

test('expected banked cycles after R attempts: P_R x banked + (1 - P_R) x fallback', () => {
  // p 31%, R 3: P_3 = 1 - 0.69^3 = 1 - 0.328509 = 0.671491; banked 0, fallback 1 -> E = 0.328509 cycles.
  assert.ok(Math.abs(expectedBankedCycles(0.31, 3, 0, 1) - 0.328509) < 1e-12)
  // banked 10, fallback 12, p 0.5, R 1: 0.5 x 10 + 0.5 x 12 = 11.
  assert.ok(Math.abs(expectedBankedCycles(0.5, 1, 10, 12) - 11) < 1e-12)
  assert.equal(expectedBankedCycles(1, 3, 0, 1), 0)
  assert.equal(expectedBankedCycles(0, 3, 0, 1), 1)
  assert.throws(() => expectedBankedCycles(1.2, 3, 0, 1))
})

// 10 seeds: the baseline matches on seed 0 only (p 0.1); the placement also on seeds 1 and 2 (p 0.3).
const X0 = [true, false, false, false, false, false, false, false, false, false]
const X1 = [true, true, true, false, false, false, false, false, false, false]

test('paired chance change over the same seeds: p0 -> p1, the SE from the per-seed differences', () => {
  const c = chanceChange(X0, X1)
  assert.equal(c.n, 10)
  assert.equal(c.p0, 0.1)
  assert.equal(c.p1, 0.3)
  assert.ok(Math.abs(c.diff - 0.2) < 1e-12)
  // d = two 1s, eight 0s: sample variance (2 x 0.8^2 + 8 x 0.2^2) / 9 = 1.6 / 9; SE = sqrt(1.6 / 9 / 10) = 0.133333.
  assert.ok(Math.abs(c.se - Math.sqrt(1.6 / 90)) < 1e-12)
  assert.equal(c.better, 2)
  assert.equal(c.worse, 0)
  assert.throws(() => chanceChange(X0, X1.slice(1)), /same seeds/)
  assert.throws(() => chanceChange([], []), /same seeds/)
})

test('chance price samples: their mean is 100 AV x gap x the change in P_R, exactly', () => {
  // P_3(0.1) = 1 - 0.9^3 = 0.271, P_3(0.3) = 1 - 0.7^3 = 0.657: +0.386 -> 38.6 AV (0.386 cycles) with gap 1.
  // Secant slope 0.386 / 0.2 = 1.93: each newly matching seed is worth 193 AV.
  const d = chanceDeltas(X0, X1, 3, 1)
  assert.deepEqual(d.map(x => Math.round(x * 1e9) / 1e9), [0, 193, 193, 0, 0, 0, 0, 0, 0, 0])
  assert.ok(Math.abs(d.reduce((t, x) => t + x, 0) / d.length - AV_PER_CYCLE * 0.386) < 1e-9)
  // Gap 3 cycles (fallback banked + 3): three times the price.
  assert.ok(Math.abs(chanceDeltas(X0, X1, 3, 3)[1] - 579) < 1e-9)
  // R = 1: P_1 = p, slope 1: each newly matching seed is worth 100 AV (mean 20 AV = 0.2 cycles: the chance rose by 0.2).
  assert.deepEqual(chanceDeltas(X0, X1, 1, 1).map(x => Math.round(x * 1e9) / 1e9), [0, 100, 100, 0, 0, 0, 0, 0, 0, 0])
  // Same p (one seed gained, one lost): the derivative 3 x 0.9^2 = 2.43 -> +-243 AV, mean 0.
  const swap = [false, true, false, false, false, false, false, false, false, false]
  assert.deepEqual(chanceDeltas(X0, swap, 3, 1).map(x => Math.round(x * 1e9) / 1e9), [-243, 243, 0, 0, 0, 0, 0, 0, 0, 0])
  assert.deepEqual(chanceDeltas(X0, X0, 3, 1), Array(10).fill(0))
  assert.throws(() => chanceDeltas(X0, X1, 3, 0), /positive/)
})

test('gains compare paired per HP scale, paired per seed on one chance node, unpaired across the two', () => {
  const SC = [500, 500, 500, 500, 500]
  const ch = chancePairing(0, 1, 4)
  assert.equal(ch, 'chance:0:1:4')
  // Same chance node: per-seed difference, relative to the chance placement's own base.
  const a = { deltas: [100, 0, 100, 0], pairing: ch, base: [1000, 1000, 1000, 1000] }
  const b = { deltas: [100, 0, 0, 0], pairing: ch, base: [1000, 1000, 1000, 1000] }
  assert.deepEqual(gainPaired(a, b, SC), { d: [0, 0, 100, 0], base: a.base })
  // No change on the other side: the samples themselves.
  assert.deepEqual(gainPaired(a, undefined, SC).d, [100, 0, 100, 0])
  assert.deepEqual(gainPaired(undefined, b, SC).d, [-100, 0, 0, 0])
  // Per HP scale (no pairing): as before, base = the mode's roster value.
  assert.deepEqual(gainPaired({ deltas: [6, 6, 6, 6, 6] }, { deltas: [1, 2, 3, 4, 5] }, SC), { d: [5, 4, 3, 2, 1], base: SC })
  assert.deepEqual(gainPaired(undefined, undefined, SC).d, [0, 0, 0, 0, 0])
  // Unpaired: chance [30 x 4] (mean 30, SE 0, rel 3%) vs scales [5 x 5] (mean 5, SE 0, rel 1%): +25, SE 0, rel +2% -> passes.
  const c30 = { deltas: [30, 30, 30, 30], pairing: ch, base: [1000, 1000, 1000, 1000] }
  const g = gainPaired(c30, { deltas: [5, 5, 5, 5, 5] }, SC)
  assert.equal(g.unpaired!.mean, 25)
  assert.equal(g.unpaired!.se, 0)
  assert.ok(Math.abs(g.unpaired!.rel - 0.02) < 1e-12)
  assert.equal(gainPasses(c30, { deltas: [5, 5, 5, 5, 5] }, SC, 0.01), true)
  assert.equal(gainPasses(c30, { deltas: [5, 5, 5, 5, 5] }, SC, 0.03), false) // +2% < 3%
  // Unpaired noise: [0, 100, 0, 100] has mean 50, SE 28.87; vs a zero scale vector: 2 x SE = 57.7 > 50 -> not a gain.
  assert.equal(gainPasses({ deltas: [0, 100, 0, 100], pairing: ch, base: [1000, 1000, 1000, 1000] }, { deltas: [0, 0, 0, 0, 0] }, SC, 0.01), false)
  // The other side's noise counts too: chance [150 x 4] (SE 0) vs scales [0, 200, 0, 200, 100] (mean 100, sd 100, SE 44.7) on a
  // 5,000 roster: +50, SE 44.7 (quadrature), 2 x SE = 89.4 > 50 -> not a gain (its rel +13% would pass).
  const big = [5000, 5000, 5000, 5000, 5000]
  assert.equal(gainPasses({ deltas: [150, 150, 150, 150], pairing: ch, base: [1000, 1000, 1000, 1000] }, { deltas: [0, 200, 0, 200, 100] }, big, 0.01), false)
  assert.equal(gainPasses({ deltas: [150, 150, 150, 150], pairing: ch, base: [1000, 1000, 1000, 1000] }, { deltas: [0, 200, 0, 200, 100] }, big, 0.01, 1), true) // k = 1: 44.7 < 50
  // Paired per seed against no change: [100 x 4] is a gain of 10% (SE 0).
  assert.equal(gainPasses({ deltas: [100, 100, 100, 100], pairing: ch, base: [1000, 1000, 1000, 1000] }, undefined, SC, 0.01), true)
  // Same pairing on both sides cancels exactly (CRN): a placement equal to the reference gains nothing.
  assert.equal(gainPasses(a, a, SC, 0), false)
})

test('levelling gain with a chance-priced best placement: per seed against the as-is relic on the same node, unpaired against another node', () => {
  const ch = chancePairing(0, 1, 4), base = [1000, 1000, 1000, 1000]
  const at15: ScoredPlacement[] = [{ m: 0, deltas: [200, 200, 200, 200], units: 1, worth: true, pairing: ch, base }]
  const nowSame: ScoredPlacement[] = [{ m: 0, deltas: [200, 200, 0, 200], units: 0.75, worth: true, pairing: ch, base }]
  const g = levellingGain(at15, nowSame, [BASE], 0.01)
  assert.deepEqual(g.perMode[0], [0, 0, 200, 0]) // one seed more: mean 50, SE 50 -> fails 2 x SE
  assert.equal(g.worth, false)
  assert.ok(Math.abs(g.units - 0.25) < 1e-12)
  // The as-is relic's best is on an EV node (per HP scale): unpaired, mean 200 - 30 = 170, SE 0, rel 20% - ~1.5% -> worth it.
  const nowOther: ScoredPlacement[] = [{ m: 0, deltas: [30, 30, 30, 30, 30], units: 0.3, worth: true }]
  const g2 = levellingGain(at15, nowOther, [BASE], 0.01)
  assert.deepEqual(g2.perMode[0], [170])
  assert.equal(g2.worth, true)
})

test('early stopping (user 2026-12-14): four looks, z = 3.0 at the interim ones, the last look is today\'s rule', () => {
  assert.equal(LOOK_Z, 3)
  assert.deepEqual(looksOf(200), [50, 100, 150, 200])
  assert.deepEqual(looksOf(100), [25, 50, 75, 100])
  assert.deepEqual(looksOf(6), [2, 3, 5, 6])
  assert.deepEqual(looksOf(3), [1, 2, 3])
  assert.deepEqual(looksOf(1), [1])
  assert.throws(() => looksOf(0))
  // newcombe at another z: wider at 3 than at 1.96 (45/50 vs 22/50: low 0.1796 at z = 3).
  assert.ok(Math.abs(newcombe(45, 50, 22, 50, 3).low - 0.1796) < 1e-4)
  assert.ok(newcombe(45, 50, 22, 50, 3).low < newcombe(45, 50, 22, 50).low)
  // A clear pass at 50 seeds: 90% vs 44% (Wilson low 0.707 at z = 3, difference low 0.180 > 0).
  assert.equal(interimVerdict({ k: 45, n: 50 }, { k: 22, n: 50 }, 0.2), 'pass')
  assert.equal(interimVerdict({ k: 35, n: 100 }, { k: 8, n: 100 }, 0.2), 'pass')
  // Not yet clear: 4% vs 6% (Wilson high 0.214 >= 0.2 at z = 3), 34% vs 10% (Wilson low 0.178 < 0.2), 30% vs 4% (low 0.149).
  assert.equal(interimVerdict({ k: 2, n: 50 }, { k: 3, n: 50 }, 0.2), undefined)
  assert.equal(interimVerdict({ k: 17, n: 50 }, { k: 5, n: 50 }, 0.2), undefined)
  assert.equal(interimVerdict({ k: 15, n: 50 }, { k: 2, n: 50 }, 0.2), undefined)
  // A clear fail: the pick's upper bound under the bar (1/100: high 0.0835), or the difference's upper bound <= 0 (5/100 vs 60/100).
  assert.equal(interimVerdict({ k: 1, n: 100 }, { k: 3, n: 100 }, 0.2), 'fail')
  assert.equal(interimVerdict({ k: 40, n: 100 }, { k: 90, n: 100 }, 0.2), 'fail')
  assert.equal(interimVerdict({ k: 40, n: 100 }, { k: 90, n: 100 }, 0.2, 1.96), 'fail')
  // The bar exactly at the Wilson bound passes (>=), as chancePreferred does; without the default's seeds only the first bound counts.
  assert.equal(interimVerdict({ k: 30, n: 50 }, undefined, 0.2), 'pass')
  assert.equal(interimVerdict({ k: 30, n: 50 }, undefined, wilson(30, 50, 3).low), 'pass') // exactly at the bar
  assert.equal(interimVerdict({ k: 12, n: 50 }, undefined, 0.2), undefined)
  assert.equal(interimVerdict({ k: 1, n: 100 }, undefined, 0.2), 'fail')
  // At z = 1.96 the interim rule is chancePreferred's own (stricter z: never a pass chancePreferred would not give).
  for (const [k, n, kd, nd] of [[45, 50, 22, 50], [17, 50, 5, 50], [35, 100, 8, 100], [70, 200, 16, 200], [58, 200, 47, 200]]) {
    const w = wilson(k, n)
    assert.equal(interimVerdict({ k, n }, { k: kd, n: nd }, 0.2, 1.96) === 'pass', chancePreferred({ k, n, low: w.low }, { k: kd, n: nd }, 0.2).preferred)
    if (interimVerdict({ k, n }, { k: kd, n: nd }, 0.2) === 'pass') assert.ok(chancePreferred({ k, n, low: w.low }, { k: kd, n: nd }, 0.2).preferred)
  }
})

test('chance search early stop: a build is dropped only when even its upper-bound chance cannot reach the bar', () => {
  // 0 of 75 beat, bar 2.5: 0 + 25 x 0.1071 + 1 = 3.68 > 2.5 -> look again; bar 4 -> dropped (3.68 <= 4).
  assert.equal(cannotReach(0, 75, 100, 2.5), false)
  assert.equal(cannotReach(0, 75, 100, 4), true)
  // The score is k + 1: 0 + 2.68 alone is under a bar of 3, but the score 3.68 is not, so it plays on.
  assert.equal(cannotReach(0, 75, 100, 3), false)
  // 1 of 25 vs a bar of 11 (projected 25.99): look again; 1 of 25 vs a bar of 27: dropped.
  assert.equal(cannotReach(1, 25, 100, 11), false)
  assert.equal(cannotReach(1, 25, 100, 27), true)
  // The last look never drops (n = total: today's full score decides).
  assert.equal(cannotReach(0, 100, 100, 50), false)
  // A dropped build's score so far (k + 1) is at most the bar, so the search (score > bar) never takes it.
  for (const [k, n, bar] of [[0, 75, 4], [1, 25, 27], [3, 50, 60]]) if (cannotReach(k, n, 100, bar)) assert.ok(k + 1 <= bar)
})
