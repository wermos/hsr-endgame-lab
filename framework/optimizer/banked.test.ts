import { test } from 'node:test'
import assert from 'node:assert/strict'
import { excludedFor, parseBanked, parseBankedSettings, relicsOf } from './banked.ts'
import { rankBy } from './objective.ts'

const TEAMS = ['elation', 'herta_anaxa', 'archer_rmc']

test('parseBanked: team@node per node, n prefix allowed, open nodes undefined', () => {
  assert.deepEqual(parseBanked(undefined, TEAMS, 3), [undefined, undefined, undefined])
  assert.deepEqual(parseBanked('', TEAMS, 3), [undefined, undefined, undefined])
  assert.deepEqual(parseBanked('elation@2, herta_anaxa@n3', TEAMS, 3), [undefined, 'elation', 'herta_anaxa'])
})

test('parseBanked: rejects bad items, unknown teams, nodes out of range, a node or a team twice', () => {
  assert.throws(() => parseBanked('elation', TEAMS, 3), /not team@node/)
  assert.throws(() => parseBanked('nobody@1', TEAMS, 3), /no candidate team "nobody"/)
  assert.throws(() => parseBanked('elation@0', TEAMS, 3), /node 0 is not 1-3/)
  assert.throws(() => parseBanked('elation@4', TEAMS, 3), /node 4 is not 1-3/)
  assert.throws(() => parseBanked('elation@2,herta_anaxa@2', TEAMS, 3), /node 2 given twice/)
  assert.throws(() => parseBanked('elation@2,elation@3', TEAMS, 3), /banked on two nodes/)
})

test('parseBanked / parseBankedSettings: team@node:setting keeps the played setting; none given = default (undefined)', () => {
  const spec = 'archer_rmc@1:policy=n1_video, elation@2, herta_anaxa@n3:the_herta.aim=boss'
  assert.deepEqual(parseBanked(spec, TEAMS, 3), ['archer_rmc', 'elation', 'herta_anaxa'])
  assert.deepEqual(parseBankedSettings(spec, TEAMS, 3), ['policy=n1_video', undefined, 'the_herta.aim=boss'])
  assert.deepEqual(parseBankedSettings(undefined, TEAMS, 3), [undefined, undefined, undefined])
  assert.throws(() => parseBankedSettings('archer_rmc@1:', TEAMS, 3), /empty setting/)
  assert.throws(() => parseBanked('archer_rmc:x@1', TEAMS, 3), /not team@node/)
  assert.throws(() => parseBankedSettings('archer_rmc@1:policy=a,archer_rmc@2:policy=b', TEAMS, 3), /banked on two nodes/)
})

test("relicsOf / excludedFor: locked relics minus the searched team's own pieces", () => {
  const original = {
    'b:anaxa': { Head: 'a1', Hands: 'a2' },
    'b:tribbie': { Head: 't1' },
    'x:rin': { Head: 'r1' },
    'x:anaxa': { Head: 'a1', Hands: 'a2' }, // the same character in the searched team wears the same pieces
  }
  const locked = relicsOf(original, ['b:anaxa', 'b:tribbie'])
  assert.deepEqual([...locked].sort(), ['a1', 'a2', 't1'])
  assert.deepEqual([...excludedFor(locked, original, ['x:rin'])].sort(), ['a1', 'a2', 't1'])
  assert.deepEqual([...excludedFor(locked, original, ['x:rin', 'x:anaxa'])].sort(), ['t1'])
  assert.deepEqual([...relicsOf(original, ['missing'])], [])
})

test('rankBy pinned: only assignments with the banked team on its node', () => {
  const r = rankBy(
    ['X', 'Y', 'Z', 'W'],
    3,
    (t, n) => ({ cost: t.charCodeAt(0) + n }),
    () => [],
    ns => ({ cost: ns.reduce((s, x) => s + x.cost, 0) }),
    undefined,
    [undefined, 'Y', 'Z'],
  )
  assert.ok(r.ranked.length > 0)
  for (const a of r.ranked) {
    assert.equal(a.teams[1], 'Y')
    assert.equal(a.teams[2], 'Z')
  }
  assert.deepEqual(r.ranked.map(a => a.teams[0]).sort(), ['W', 'X'])
  const free = rankBy(
    ['X', 'Y', 'Z'],
    3,
    () => ({ cost: 1 }),
    () => [],
    () => ({ cost: 1 }),
  )
  assert.equal(free.ranked.length, 6)
})

test('rankBy pinned: a roster without the banked team is not listed as unfieldable either', () => {
  // X and W share a character; with Y pinned, X + Z + W (no Y) is not a roster at all, so it is not reported.
  const conflicts = (ts: string[]) => (ts.includes('X') && ts.includes('W') ? ['X and W share a character'] : [])
  const r = rankBy(
    ['X', 'Y', 'Z', 'W'],
    3,
    () => ({ cost: 1 }),
    conflicts,
    () => ({ cost: 1 }),
    undefined,
    [undefined, 'Y', undefined],
  )
  assert.deepEqual(
    r.unfieldable.map(u => u.teams.join('+')),
    ['X+Y+W'],
  )
  assert.ok(r.ranked.every(a => a.teams[1] === 'Y'))
})
