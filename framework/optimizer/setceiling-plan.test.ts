// node --test setceiling-plan.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  assignments22,
  beats,
  countedIn,
  currentOption,
  expectedDraws,
  expectedTp,
  fillersFor,
  fourPiece,
  modelledSets,
  needProb,
  noBonus,
  ownedChoice,
  perKiloTp,
  planarPair,
  qOf,
  relabelPieces,
  setVerdict,
  topPairs,
  totalUnits,
  twoPiece,
  twoPlusTwo,
  worthAny,
  type Candidate,
  type ModeScore,
  type OwnedPiece,
} from './setceiling-plan.ts'
import { loadDomains, MAIN_ODDS, FIVE_STARS_PER_RUN, rng, type Domain } from '../relics/drops.ts'

const near = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`)
const A = { id: '101', name: 'A' },
  B = { id: '102', name: 'B' },
  C = { id: '103', name: 'C' },
  D = { id: '104', name: 'D' }

test('modelledSets: per kind, game names from the domains, sorted by id; domain sets without a module are unmodelled', () => {
  const domains = loadDomains()
  const mods = [
    { type: 'ornament' as const, setId: '322', name: 'Fribbels name' },
    { type: 'relic' as const, setId: '102', name: 'Musketeer of Wild Wheat' },
    { type: 'relic' as const, setId: '101', name: 'x' },
    { type: 'relic' as const, name: 'no set id' },
    { type: 'relic' as const, setId: '999', name: 'Not in a domain' },
  ]
  const s = modelledSets(mods, domains)
  assert.deepEqual(
    s.relic.map(x => x.id),
    ['101', '102', '999'],
  )
  assert.equal(s.relic[0].name, 'Passerby of Wandering Cloud') // the domain's (game) name wins
  assert.equal(s.relic[2].name, 'Not in a domain') // no domain: the module's name
  assert.deepEqual(
    s.planar.map(x => x.id),
    ['322'],
  )
  assert.notEqual(s.planar[0].name, 'Fribbels name')
  assert.ok(s.unmodelled.some(x => x.id === '103') && !s.unmodelled.some(x => ['101', '102', '322'].includes(x.id)))
})

test('options: 4-piece, planar pair, 2-piece probe, 2+2 and its six layouts', () => {
  assert.deepEqual(Object.keys(fourPiece(A).slots), ['Head', 'Hands', 'Body', 'Feet'])
  assert.ok(Object.values(fourPiece(A).slots).every(x => x.id === '101'))
  assert.deepEqual(Object.keys(planarPair(B).slots), ['Planar Sphere', 'Link Rope'])
  assert.equal(planarPair(B).kind, 'planar')
  const p = twoPiece(A, [B, C])
  assert.deepEqual([p.slots.Head.id, p.slots.Hands.id, p.slots.Body.id, p.slots.Feet.id], ['101', '101', '102', '103'])
  assert.ok(p.probe)
  assert.throws(() => twoPiece(A, [A, B]), /fillers/)
  assert.throws(() => twoPiece(A, [B, B]), /fillers/)
  assert.throws(() => twoPlusTwo(A, A), /4-piece/)
  const ls = assignments22(A, B)
  assert.equal(ls.length, 6)
  assert.deepEqual(ls[0].slots, twoPlusTwo(A, B).slots)
  for (const l of ls) assert.equal(Object.values(l.slots).filter(x => x.id === A.id).length, 2)
  assert.equal(
    new Set(
      ls.map(l =>
        Object.values(l.slots)
          .map(x => x.id)
          .join(),
      ),
    ).size,
    6,
  )
})

test('noBonus: every slot of the kind a different set (no bonus at all)', () => {
  const r = noBonus('relic', [D, C, B, A, A])
  assert.deepEqual(
    Object.values(r.slots).map(x => x.id),
    ['101', '102', '103', '104'],
  )
  assert.ok(r.none && !r.bonus.length && r.kind === 'relic')
  const p = noBonus('planar', [C, B])
  assert.deepEqual(Object.keys(p.slots), ['Planar Sphere', 'Link Rope'])
  assert.deepEqual(
    Object.values(p.slots).map(x => x.id),
    ['102', '103'],
  )
  assert.throws(() => noBonus('relic', [A, B, C, A]), /4 distinct/)
})

test('fillersFor / topPairs', () => {
  assert.deepEqual(
    fillersFor(B, [D, C, B, A]).map(x => x.id),
    ['101', '103'],
  )
  assert.deepEqual(
    fillersFor(A, [D, C, B, A], ['102']).map(x => x.id),
    ['103', '104'],
  )
  assert.throws(() => fillersFor(A, [A, B]), /fewer than two/)
  const xs = [
    { set: A, units: 0.3 },
    { set: B, units: 0 },
    { set: C, units: 0.5 },
    { set: D, units: 0.1 },
  ]
  assert.deepEqual(
    topPairs(xs, 3).map(([a, b]) => `${a.id}-${b.id}`),
    ['103-101', '103-104', '101-104'],
  )
  assert.deepEqual(
    topPairs(xs, 2).map(([a, b]) => `${a.id}-${b.id}`),
    ['103-101'],
  )
  assert.deepEqual(
    topPairs(
      [
        { set: A, units: 0.2 },
        { set: B, units: -1 },
      ],
      3,
    ),
    [],
  )
})

test('relabelPieces: only the set changes; the worn pieces are not mutated', () => {
  const worn = {
    'Planar Sphere': { set_id: '313', name: 'Sprightly Vonwacq', _uid: '23353', mainstat: 'DEF', level: 15 },
    'Link Rope': { set_id: '307', name: 'Broken Keel', _uid: '14634', mainstat: 'Energy Regeneration Rate', level: 15 },
  }
  const rs = relabelPieces(worn, planarPair({ id: '322', name: 'X' }), (slot, s) => `c:${slot}:${s.id}`)
  assert.deepEqual(rs, [
    { set_id: '322', name: 'X', _uid: 'c:Planar Sphere:322', mainstat: 'DEF', level: 15 },
    { set_id: '322', name: 'X', _uid: 'c:Link Rope:322', mainstat: 'Energy Regeneration Rate', level: 15 },
  ])
  assert.equal(worn['Link Rope'].set_id, '307')
  assert.throws(() => relabelPieces({}, planarPair(A), () => 'u'), /no worn piece/)
})

test('currentOption: the bonus the character wears now', () => {
  const w = (ids: string[], slots: string[]) => Object.fromEntries(slots.map((s, i) => [s, { set_id: ids[i], name: `S${ids[i]}` }]))
  const R = ['Head', 'Hands', 'Body', 'Feet'],
    P = ['Planar Sphere', 'Link Rope']
  assert.equal(currentOption('relic', w(['1', '1', '1', '1'], R)).label, 'current: S1 (4)')
  assert.equal(currentOption('relic', w(['1', '1', '1', '2'], R)).label, 'current: S1 (2)')
  assert.equal(currentOption('relic', w(['1', '2', '2', '1'], R)).label, 'current: S1 (2) + S2 (2)')
  assert.equal(currentOption('planar', w(['313', '307'], P)).label, 'current: no bonus')
  assert.deepEqual(currentOption('planar', w(['313', '307'], P)).bonus, [])
  assert.equal(currentOption('planar', w(['5', '5'], P)).label, 'current: S5 (2)')
  assert.equal(currentOption('planar', w(['5', '5'], P)).current, true) // re-derived per build by the caller
  assert.equal(fourPiece(A).current, undefined)
})

test('ownedChoice: worn piece kept when already the set; else the best available owned piece of the set (any main stat)', () => {
  const worn = {
    'Planar Sphere': { uid: 's0', set_id: '313', mainstat: 'DEF' },
    'Link Rope': { uid: 'r0', set_id: '307', mainstat: 'Energy Regeneration Rate' },
  }
  const own: OwnedPiece[] = [
    { uid: '1', set_id: '313', slot: 'Link Rope', mainstat: 'Energy Regeneration Rate', level: 15, proxy: 2 },
    { uid: '2', set_id: '313', slot: 'Link Rope', mainstat: 'Energy Regeneration Rate', level: 15, proxy: 5 }, // best, but worn by a teammate
    { uid: '3', set_id: '313', slot: 'Link Rope', mainstat: 'ATK', level: 15, proxy: 9 }, // another main stat, best proxy: chosen
    { uid: '6', set_id: '313', slot: 'Planar Sphere', mainstat: 'HP', level: 15, proxy: 99 }, // the sphere is already the set: kept
    { uid: '4', set_id: '313', slot: 'Link Rope', mainstat: 'Energy Regeneration Rate', level: 0, proxy: 2 }, // tie, lower level
    { uid: '5', set_id: '307', slot: 'Planar Sphere', mainstat: 'DEF', level: 12, proxy: 1 },
  ]
  const a = ownedChoice(planarPair({ id: '313', name: 'Sprightly Vonwacq' }), worn, own, new Set(['2']))
  assert.deepEqual(a, { pieces: { 'Planar Sphere': 's0', 'Link Rope': '3' }, changed: ['Link Rope'], missing: [] })
  assert.equal(
    ownedChoice(
      planarPair({ id: '313', name: 'S' }),
      worn,
      own.filter(p => p.uid !== '3'),
      new Set(),
    ).pieces['Link Rope'],
    '2',
  )
  assert.equal(
    ownedChoice(
      planarPair({ id: '313', name: 'S' }),
      worn,
      own.filter(p => p.uid !== '3'),
      new Set(['2']),
    ).pieces['Link Rope'],
    '1',
  ) // '4' ties on proxy, lower level
  const b = ownedChoice(planarPair({ id: '307', name: 'Broken Keel' }), worn, own, new Set())
  assert.deepEqual(b, { pieces: { 'Planar Sphere': '5', 'Link Rope': 'r0' }, changed: ['Planar Sphere'], missing: [] })
  // The SPD floor: an owned piece with less flat SPD than the worn one is not taken (the engine does not count SPD-lowering builds).
  const wornS = { ...worn, 'Link Rope': { ...worn['Link Rope'], spd: 6 } }
  const ownS: OwnedPiece[] = [
    { ...own[2], spd: 2 },
    { ...own[0], spd: 6 },
  ]
  assert.equal(ownedChoice(planarPair({ id: '313', name: 'S' }), wornS, ownS, new Set()).pieces['Link Rope'], '1')
  assert.deepEqual(ownedChoice(planarPair({ id: '313', name: 'S' }), wornS, [{ ...own[2], spd: 5.9 }], new Set()).missing, ['Link Rope'])
  const c = ownedChoice(planarPair({ id: '399', name: 'None owned' }), worn, own, new Set())
  assert.deepEqual(c.missing, ['Planar Sphere', 'Link Rope'])
})

test('expectedDraws: coupon collector with unequal probabilities, exact', () => {
  near(expectedDraws([0.25]), 4)
  near(expectedDraws([0.1, 0.1]), 15) // 1/p (1 + 1/2)
  near(expectedDraws([0.1, 0.1, 0.1]), 10 * (1 + 1 / 2 + 1 / 3))
  near(expectedDraws([0.2, 0.05]), 1 / 0.2 + 1 / 0.05 - 1 / 0.25)
  near(expectedDraws([0.5, 0.5]), 3) // two equally likely outcomes that fill every draw
  assert.equal(expectedDraws([]), 0)
  assert.equal(expectedDraws([0.1, 0]), Infinity)
  assert.equal(expectedDraws([0, 0]), Infinity) // not Infinity - Infinity
  assert.throws(() => expectedDraws([0.7, 0.6]), /> 1/)
  // A Monte Carlo cross-check of the formula (drops.ts' seeded generator).
  const r = rng(12345)
  const ps = [0.03, 0.08, 0.15]
  let tot = 0
  const N = 20000
  for (let i = 0; i < N; i++) {
    const got = [false, false, false]
    let n = 0
    while (!got.every(Boolean)) {
      n++
      const x = r()
      let c = 0
      for (let j = 0; j < 3; j++) {
        c += ps[j]
        if (x < c) {
          got[j] = true
          break
        }
      }
    }
    tot += n
  }
  near(tot / N, expectedDraws(ps), 0.02 * expectedDraws(ps))
})

test('needProb / expectedTp: drop odds x q; domains add; TP per five-star drop', () => {
  const domains = loadDomains()
  const planar = domains.find(d => d.kind === 'planar')!,
    cavern = domains.find(d => d.kind === 'cavern')!
  const set = planar.sets[0].id
  near(
    needProb({ domain: planar, setId: set, slot: 'Link Rope', main: 'Energy Regeneration Rate', q: 0.4 }, MAIN_ODDS),
    0.5 * 0.5 * 0.05 * 0.4,
  )
  near(needProb({ domain: cavern, setId: cavern.sets[1].id, slot: 'Head', main: 'HP', q: 1 }, MAIN_ODDS), 0.5 * 0.25)
  near(needProb({ domain: planar, setId: set, slot: 'Link Rope', q: 0.3 }, MAIN_ODDS), 0.5 * 0.5 * 0.3) // q already over main stats
  assert.throws(
    () => needProb({ domain: planar, setId: cavern.sets[0].id, slot: 'Link Rope', main: 'HP', q: 1 }, MAIN_ODDS),
    /does not drop set/,
  )
  assert.throws(
    () => needProb({ domain: cavern, setId: cavern.sets[0].id, slot: 'Link Rope', main: 'HP', q: 1 }, MAIN_ODDS),
    /does not drop Link Rope/,
  )
  assert.throws(() => needProb({ domain: cavern, setId: cavern.sets[0].id, slot: 'Head', main: 'ATK', q: 1 }, MAIN_ODDS), /no main stat/)
  const five = { cavern: 2, planar: 2.5 }
  const e = expectedTp(
    [
      { domain: planar, setId: set, slot: 'Link Rope', main: 'Energy Regeneration Rate', q: 1 },
      { domain: planar, setId: set, slot: 'Planar Sphere', main: 'DEF', q: 1 },
      { domain: cavern, setId: cavern.sets[0].id, slot: 'Head', main: 'HP', q: 1 },
    ],
    MAIN_ODDS,
    five,
  )
  const pR = 0.25 * 0.05,
    pS = 0.25 * 0.12
  const dropsP = 1 / pR + 1 / pS - 1 / (pR + pS)
  near(e.perDomain.find(x => x.domain.kind === 'planar')!.drops, dropsP)
  near(e.tp, (dropsP * planar.tpCost) / 2.5 + (8 * cavern.tpCost) / 2)
  assert.equal(expectedTp([], MAIN_ODDS, FIVE_STARS_PER_RUN).tp, 0)
})

test('qOf / perKiloTp', () => {
  assert.deepEqual(qOf(0, 100), { q: 0, se: 0, used: 0.03, bound: true })
  const q = qOf(25, 100)
  near(q.q, 0.25)
  near(q.used, 0.25)
  near(q.se, Math.sqrt((0.25 * 0.75) / 100))
  assert.equal(q.bound, false)
  assert.throws(() => qOf(5, 3))
  near(perKiloTp(0.5, 2000), 0.25)
  assert.equal(perKiloTp(0.5, 0), 0)
})

// ---- verdict
const base = [1000, 1000, 1000, 1000, 1000]
/** A mode result whose per-scale deltas are `d` (units = mean / 100 for the test). */
const ms = (d: number[], o: Partial<ModeScore> = {}): ModeScore => {
  const mean = d.reduce((t, x) => t + x, 0) / d.length
  const sd = Math.sqrt(d.reduce((t, x) => t + (x - mean) ** 2, 0) / (d.length - 1))
  const se = sd / Math.sqrt(d.length)
  return {
    deltas: d,
    base,
    units: mean / 100,
    se: se / 100,
    worth: mean > 2 * se && mean / 1000 >= 0.01,
    significant: mean > 2 * se,
    spdLowering: false,
    ...o,
  }
}
const BIG = [30, 31, 29, 30, 30] // 3% of the roster, tight: passes
const SMALL = [12, 11, 13, 12, 12] // 1.2%: passes
const NOISY = [40, -35, 30, -30, 5] // mean 2: fails

test('countedIn / totalUnits / worthAny: significant gains only, floored at 0, SPD-lowering and refusals excluded', () => {
  near(countedIn(ms(BIG)), 0.3)
  assert.equal(countedIn(ms(NOISY)), 0)
  assert.equal(countedIn(ms(BIG, { spdLowering: true })), 0)
  near(countedIn(ms(BIG, { spdLowering: true }), true), 0.3)
  assert.equal(countedIn(ms(BIG, { error: 'x' })), 0)
  assert.equal(countedIn(ms(BIG, { infeasible: 'x' })), 0)
  assert.equal(countedIn(ms([-30, -31, -29, -30, -30])), 0)
  assert.equal(countedIn(undefined), 0)
  near(totalUnits([ms(BIG), undefined, ms(SMALL)]), 0.42)
  assert.ok(worthAny([undefined, ms(SMALL)]))
  assert.ok(!worthAny([ms(NOISY), ms(BIG, { spdLowering: true })]))
  const TINY = ms([5, 5.1, 4.9, 5, 5]) // significant, but 0.5% of the roster
  assert.ok(TINY.significant && !TINY.worth && !worthAny([TINY]))
  near(countedIn(TINY), 0.05) // it still counts in the account value
  assert.equal(countedIn(ms(BIG, { units: -0.1 })), 0) // a counted value is never negative
})

test('beats: the paired per-scale difference must pass in some mode', () => {
  assert.ok(beats([ms(BIG)], undefined, 0.01, 2))
  assert.ok(!beats([ms(NOISY)], undefined, 0.01, 2))
  assert.ok(beats([ms(BIG)], [ms(SMALL)], 0.01, 2)) // 18 per scale over 12: passes
  assert.ok(!beats([ms(SMALL)], [ms(BIG)], 0.01, 2))
  assert.ok(!beats([ms([31, 32, 30, 31, 31])], [ms(BIG)], 0.01, 2)) // +1 per scale: under 1%
  assert.ok(beats([ms(BIG)], [ms(BIG, { error: 'refused' })], 0.01, 2)) // b unusable there: 0
  assert.ok(!beats([undefined, ms(SMALL)], [undefined, ms(SMALL)], 0.01, 2))
})

test('beats on a chance-priced node (value-rules.ts gainPasses): per seed on the same node, unpaired against an HP-scale result', () => {
  // Per-seed price samples (AV) on one chance node, relative to a 1,000 AV roster: [0, 0, 100, 100] vs [0, 0, 0, 100].
  const seedBase = [1000, 1000, 1000, 1000]
  const c = (d: number[]) => ms(d, { pairing: 'chance:0:1:4', base: seedBase })
  // Paired: d = [0, 0, 100, 0], mean 25, SE 25: 2 x SE = 50 > 25, not a gain; against no change [100 x 4]: +10%, a gain.
  assert.ok(!beats([c([0, 0, 100, 100])], [c([0, 0, 0, 100])], 0.01, 2))
  assert.ok(beats([c([100, 100, 100, 100])], undefined, 0.01, 2))
  // Unpaired against an HP-scale option: [100 x 4] (10% of 1,000) vs BIG (mean 30, 3% of 1,000; SE 0.32): +70, rel +7% -> beats.
  assert.ok(beats([c([100, 100, 100, 100])], [ms(BIG)], 0.01, 2))
  assert.ok(!beats([ms(BIG)], [c([100, 100, 100, 100])], 0.01, 2))
})

const dom = { id: 'planar-x', name: 'Planar Ornament: X' } as unknown as Domain
void dom
const cand = (label: string, ceiling: Array<ModeScore | undefined>, o: Partial<Candidate> = {}): Candidate => ({
  option: planarPair({ id: label, name: label }),
  ceiling,
  cost: { tp: 1000, domains: [`dom-${label}`], bound: false },
  ...o,
})

test('setVerdict: keep / re-equip / farm, owned alternatives priced in, unfarmable named', () => {
  // Nothing passes: keep.
  assert.equal(setVerdict([cand('N', [ms(NOISY)])], 0.01, 2).kind, 'keep')
  // A ceiling passes and nothing owned: farm it, with TP and gain per 1,000 TP.
  const f = setVerdict([cand('N', [ms(NOISY)]), cand('Y', [ms(BIG)])], 0.01, 2)
  assert.equal(f.kind, 'farm')
  assert.equal(f.farm!.option.label, 'Y')
  assert.match(f.text, /farm Y at dom-Y \(~1,000 TP for \+0\.30 bars, 0\.30 per 1,000 TP\)/)
  // The best ceiling's owned build passes too: re-equip (farming the same set cannot beat it by enough).
  const r = setVerdict([cand('Y', [ms(BIG)], { owned: { complete: true, missing: [], perMode: [ms([29, 30, 30, 29, 30])] } })], 0.01, 2)
  assert.equal(r.kind, 're-equip')
  assert.match(r.text, /re-equip owned Y/)
  // An owned set passes, but an unowned ceiling beats it clearly: farm, and re-equip meanwhile.
  const m = setVerdict(
    [
      cand('X', [ms(SMALL)], { owned: { complete: true, missing: [], perMode: [ms(SMALL)] } }),
      cand('Y', [ms(BIG)], { owned: { complete: false, missing: ['Link Rope'] } }),
    ],
    0.01,
    2,
  )
  assert.equal(m.kind, 'farm')
  assert.equal(m.farm!.option.label, 'Y')
  assert.equal(m.reequip!.option.label, 'X')
  assert.match(m.text, /meanwhile re-equip owned X/)
  // An incomplete owned lens never counts as owned.
  assert.equal(
    setVerdict([cand('X', [ms(SMALL)], { owned: { complete: false, missing: ['Link Rope'], perMode: [ms(SMALL)] } })], 0.01, 2).kind,
    'farm',
  )
  // The best ceiling cannot be farmed: never recommended, but named; the next farmable one is.
  const u = setVerdict(
    [cand('Z', [ms([60, 61, 59, 60, 60])], { cost: { unfarmable: 'no domain drops Z' } }), cand('Y', [ms(BIG)])],
    0.01,
    2,
  )
  assert.equal(u.kind, 'farm')
  assert.equal(u.farm!.option.label, 'Y')
  assert.equal(u.unfarmable!.option.label, 'Z')
  assert.match(u.text, /the best ceiling, Z \+0\.60 bars, no domain drops Z/)
  const u2 = setVerdict([cand('Z', [ms(BIG)], { cost: { unfarmable: 'no domain drops Z' } })], 0.01, 2)
  assert.equal(u2.kind, 'keep')
  assert.match(u2.text, /^keep \(the best ceiling, Z/)
  // A ceiling whose farm can never complete (a slot with no qualifying drop: Infinity TP) is not a farm target.
  assert.equal(setVerdict([cand('Y', [ms(BIG)], { cost: { tp: Infinity, domains: ['d'], bound: false } })], 0.01, 2).kind, 'keep')
  // A ceiling that beats the owned build in one mode but is worth less over the account is not a farm target.
  const o2 = cand('X', [ms(SMALL), ms(BIG)], { owned: { complete: true, missing: [], perMode: [ms(SMALL), ms([80, 81, 79, 80, 80])] } })
  const y2 = cand('Y', [ms(BIG), ms(NOISY)])
  assert.ok(beats(y2.ceiling, o2.owned!.perMode, 0.01, 2))
  assert.equal(setVerdict([o2, y2], 0.01, 2).kind, 're-equip')
  // Over --max-tp: out of reach, named, not recommended.
  const far = setVerdict([cand('Y', [ms(BIG)], { cost: { tp: 100000, domains: ['dY'], bound: false } })], 0.01, 2, false, 87600)
  assert.equal(far.kind, 'keep')
  assert.match(far.text, /out of reach: ~100,000 TP at dY/)
  assert.equal(
    setVerdict([cand('Y', [ms(BIG)], { cost: { tp: 80000, domains: ['dY'], bound: false } })], 0.01, 2, false, 87600).kind,
    'farm',
  )
  // The "no bonus" reference: a ceiling it matches is not a farm target (the gain is from dropping the current set), and is named.
  const none = [ms([28, 30, 29, 31, 30])]
  const nb = setVerdict([cand('Y', [ms(BIG)])], 0.01, 2, false, Infinity, none)
  assert.equal(nb.kind, 'keep')
  assert.match(nb.text, /Y \+0\.30 bars is not counted: "no bonus" does as well/)
  assert.equal(setVerdict([cand('Y', [ms([60, 61, 59, 60, 60])])], 0.01, 2, false, Infinity, none).kind, 'farm') // beats it too
  assert.equal(setVerdict([cand('Y', [ms(BIG)])], 0.01, 2, false, Infinity, [ms([1, 0, 1, 0, 1])]).kind, 'farm') // a reference near 0: the bonus itself is worth it
  assert.equal(setVerdict([cand('Y', [ms(BIG)])], 0.01, 2, false, Infinity, [ms(NOISY)]).kind, 'keep') // paired against a noisy reference: not shown to beat it
  // Ranking: the larger account value wins among passing ceilings.
  assert.equal(setVerdict([cand('S', [ms(SMALL)]), cand('B', [ms(BIG)])], 0.01, 2).farm!.option.label, 'B')
  // SPD-lowering ceilings do not count unless allowed.
  assert.equal(setVerdict([cand('Y', [ms(BIG, { spdLowering: true })])], 0.01, 2).kind, 'keep')
  assert.equal(setVerdict([cand('Y', [ms(BIG, { spdLowering: true })])], 0.01, 2, true).kind, 'farm')
})
