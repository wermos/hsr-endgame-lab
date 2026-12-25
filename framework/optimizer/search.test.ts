// node --test search.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  assign,
  buildKey,
  fillEmpty,
  pruneNoOps,
  search,
  SLOTS,
  type Build,
  type Evaluation,
  type Item,
  type SearchInput,
} from './search.ts'
import { poolReason, relicPool, rosterConflicts, type PoolRelic } from './pool.ts'

/**
 * A synthetic inventory. Each relic has a value per member; the team score is the sum over members of their relics'
 * values, times 1.2 for a member wearing 4 pieces of set "Quad", plus 2 for a 2-piece planar "Duo".
 * Member "b" gets nothing from relics whose `onlyA` flag is set, and `bonusB` extra from others.
 */
interface Synth extends Item {
  value: number
  onlyA?: boolean
  bonusB?: number
}

function inventory(): Synth[] {
  const out: Synth[] = []
  let n = 100
  for (const slot of SLOTS) {
    // Two worn pieces (one per member), several spares of the same set, and decoys of other sets.
    for (let k = 0; k < 6; k++)
      out.push({ uid: String(n++), slot, set: slot.startsWith('P') || slot.startsWith('L') ? 'Plain' : 'Old', value: 1 + k * 0.1 })
    out.push({ uid: String(n++), slot, set: 'Quad', value: 1.1 })
    out.push({ uid: String(n++), slot, set: 'Duo', value: 0.9 })
  }
  return out
}

function scoreOf(b: Build, items: Map<string, Synth>): number {
  let total = 0
  for (const [member, slots] of Object.entries(b)) {
    const rs = Object.values(slots).map(u => items.get(u)!)
    let v = rs.reduce((t, r) => t + (member === 'b' ? (r.onlyA ? 0 : r.value + (r.bonusB ?? 0)) : r.value), 0)
    if (rs.filter(r => r.set === 'Quad' && ['Head', 'Hands', 'Body', 'Feet'].includes(r.slot)).length >= 4) v *= 1.2
    if (rs.filter(r => r.set === 'Duo' && (r.slot === 'Planar Sphere' || r.slot === 'Link Rope')).length >= 2) v += 2
    total += v
  }
  return total
}

function setup(inv: Synth[], extra: Partial<SearchInput> = {}): { input: SearchInput; calls: Build[][] } {
  const items = new Map(inv.map(i => [i.uid, i]))
  // Start: member a wears the k=0 piece of each slot, member b the k=1 piece.
  const start: Build = { a: {}, b: {} }
  for (const slot of SLOTS) {
    const old = inv.filter(i => i.slot === slot && (i.set === 'Old' || i.set === 'Plain'))
    start.a[slot] = old[0].uid
    start.b[slot] = old[1].uid
  }
  const calls: Build[][] = []
  const input: SearchInput = {
    members: ['a', 'b'],
    start,
    items: inv,
    proxy: (_m, uid) => items.get(uid)!.value,
    perSlot: { sameSet: 2, otherSet: 2 },
    evaluate: async builds => {
      calls.push(builds)
      return builds.map((b): Evaluation => {
        const s = scoreOf(b, items)
        return { score: s, parts: [s], downed: 0 }
      })
    },
    maxEvaluations: 10_000,
    ...extra,
  }
  return { input, calls }
}

test('finds the planted best relic', async () => {
  const inv = inventory()
  inv.push({ uid: '999', slot: 'Body', set: 'Old', value: 50 })
  const { input } = setup(inv)
  const r = await search(input)
  assert.equal(holderOf(r.best, '999'), 'a', 'the planted relic goes to the first member visited')
  assert.ok(r.final.score > r.start.score)
  assert.equal(r.stoppedBy, 'converged')
  // Every slot ends on the best plain pieces: a and b hold the two highest-value Old/Plain pieces, or a set bonus beat them.
  assert.ok(r.moves.every(m => m.gain > 0))
})

test('the judge decides, not the proxy: a relic the proxy ranks first but the sim prices at 0 for b is not given to b', async () => {
  const inv = inventory()
  inv.push({ uid: '998', slot: 'Head', set: 'Old', value: 30, onlyA: true })
  const { input } = setup(inv, { members: ['b'] })
  const r = await search(input)
  assert.notEqual(holderOf(r.best, '998'), 'b')
})

test('set moves: a 4-piece swap no single-slot move can reach', async () => {
  const inv = inventory()
  // Quad pieces are only slightly better than Old ones one by one (1.1 vs up to 1.5), but 4 of them give x1.2.
  for (const i of inv) if (i.set === 'Quad') i.value = 1.45
  const { input } = setup(inv, { setPlans: { a: [{ kind: 'relic4', sets: ['Quad'] }], b: [] }, perSlot: { sameSet: 2, otherSet: 0 } })
  const r = await search(input)
  const aSets = ['Head', 'Hands', 'Body', 'Feet'].map(s => inv.find(i => i.uid === r.best.a[s])!.set)
  assert.deepEqual(aSets, ['Quad', 'Quad', 'Quad', 'Quad'])
  assert.ok(r.moves.some(m => m.kind === 'set'))
})

test('set moves also try pieces nobody else wears, when the best ones are worn by a teammate', async () => {
  const inv = inventory()
  for (const i of inv) if (i.set === 'Quad') i.value = 1.45
  // b wears the best Quad Head (b values it +10). A spare Quad Head is slightly worse by proxy.
  inv.push({ uid: '990', slot: 'Head', set: 'Quad', value: 1.5, bonusB: 10 })
  const { input } = setup(inv, {
    setPlans: { a: [{ kind: 'relic4', sets: ['Quad'] }], b: [] },
    perSlot: { sameSet: 2, otherSet: 0 },
    members: ['a', 'b'],
  })
  input.start.b.Head = '990'
  const r = await search(input)
  assert.equal(holderOf(r.best, '990'), 'b')
  const aSets = ['Head', 'Hands', 'Body', 'Feet'].map(s => inv.find(i => i.uid === r.best.a[s])!.set)
  assert.deepEqual(aSets, ['Quad', 'Quad', 'Quad', 'Quad'])
})

test('planar 2-piece move', async () => {
  const inv = inventory()
  const { input } = setup(inv, { setPlans: { a: [{ kind: 'planar', sets: ['Duo'] }], b: [] } })
  const r = await search(input)
  assert.equal(inv.find(i => i.uid === r.best.a['Planar Sphere'])!.set, 'Duo')
  assert.equal(inv.find(i => i.uid === r.best.a['Link Rope'])!.set, 'Duo')
})

test('members not optimized keep their relics, and their relics are not taken', async () => {
  const inv = inventory()
  inv.push({ uid: '999', slot: 'Body', set: 'Old', value: 50, bonusB: 20 })
  const { input } = setup(inv, { members: ['b'] })
  // a wears the planted relic (b would gain from taking it, +20): b may not take it.
  input.start.a.Body = '999'
  const r = await search(input)
  assert.deepEqual(r.best.a, input.start.a)
  assert.equal(holderOf(r.best, '999'), 'a')
})

test('swapping with a teammate keeps every relic on one character', async () => {
  const start: Build = { a: { Head: '1' }, b: { Head: '2' } }
  const { build, changes } = assign(start, 'a', 'Head', '2')
  assert.deepEqual(build, { a: { Head: '2' }, b: { Head: '1' } })
  assert.equal(changes.length, 2)
  assert.deepEqual(start, { a: { Head: '1' }, b: { Head: '2' } }, 'input untouched')
})

test('a move that downs an ally is refused, and errors are skipped', async () => {
  const inv = inventory()
  inv.push({ uid: '999', slot: 'Body', set: 'Old', value: 50 })
  inv.push({ uid: '997', slot: 'Hands', set: 'Old', value: 40 })
  const { input } = setup(inv)
  const inner = input.evaluate
  input.evaluate = async builds =>
    (await inner(builds)).map((e, i) => {
      const k = buildKey(builds[i])
      if (k.includes('999')) return { ...e, downed: 1 }
      if (k.includes('997')) return { ...e, error: 'no module' }
      return e
    })
  const r = await search(input)
  assert.equal(holderOf(r.best, '999'), undefined)
  assert.equal(holderOf(r.best, '997'), undefined)
})

test('deterministic: same result twice and with the inventory shuffled', async () => {
  const inv = inventory()
  inv.push({ uid: '999', slot: 'Body', set: 'Old', value: 50 })
  // Ties in the proxy (equal values) are broken by uid.
  inv.push({ uid: '501', slot: 'Feet', set: 'Old', value: 3 }, { uid: '500', slot: 'Feet', set: 'Old', value: 3 })
  const run = async (items: Synth[]) => {
    const { input } = setup(items, {
      setPlans: {
        a: [
          { kind: 'relic4', sets: ['Quad'] },
          { kind: 'planar', sets: ['Duo'] },
        ],
        b: [{ kind: 'planar', sets: ['Duo'] }],
      },
    })
    const r = await search(input)
    return { best: buildKey(r.best), moves: r.moves.map(m => m.description), evals: r.evaluations }
  }
  const a = await run(inv)
  const b = await run(inv)
  const shuffled = [...inv].reverse()
  // The start build must be the same, so keep the worn pieces first per slot.
  const c = await run([...inv.filter(i => Number(i.uid) < 200), ...shuffled.filter(i => Number(i.uid) >= 200)])
  assert.deepEqual(a, b)
  assert.deepEqual(a, c)
})

test('budget: stops and reports it', async () => {
  const inv = inventory()
  const { input } = setup(inv, { maxEvaluations: 5 })
  const r = await search(input)
  assert.equal(r.stoppedBy, 'budget')
  assert.ok(r.evaluations <= 5)
})

test('an empty slot starts from a baseline: the best free piece by proxy, evaluated in the start build (user 2026-12-25)', async () => {
  const inv = inventory()
  const { input, calls } = setup(inv, { members: ['b'] })
  delete input.start.b['Link Rope']
  const r = await search(input)
  const best = inv
    .filter(i => i.slot === 'Link Rope' && i.uid !== input.start.a['Link Rope'])
    .sort((x, y) => y.value - x.value || (x.uid < y.uid ? -1 : 1))[0]
  assert.deepEqual(r.filled, [{ member: 'b', slot: 'Link Rope', from: '', to: best.uid }])
  assert.equal(calls[0][0].b['Link Rope'], best.uid, 'the start evaluation has the baseline on')
  assert.ok(
    calls.flat().every(b => b.b['Link Rope'] !== undefined),
    'no build with the slot empty is evaluated',
  )
})

test('the baseline is searched like any other piece: a better one of another set replaces it', async () => {
  const inv = inventory()
  inv.push({ uid: '997', slot: 'Link Rope', set: 'Duo', value: 40 })
  const items = new Map(inv.map(i => [i.uid, i]))
  // The proxy ranks 997 below the baseline but inside the --other-set places; without the proxy filter (with it, only a piece
  // the proxy ranks above the baseline is tried, and the baseline is the proxy's best).
  const { input } = setup(inv, {
    members: ['b'],
    requireProxyGain: false,
    proxy: (_m, uid) => (uid === '997' ? 1.05 : items.get(uid)!.value),
  })
  delete input.start.b['Link Rope']
  const r = await search(input)
  assert.notEqual(r.filled[0].to, '997')
  assert.equal(holderOf(r.best, '997'), 'b')
})

test("the baseline never takes a teammate's piece, nor one the constraint rejects", async () => {
  const inv = inventory()
  inv.push({ uid: '996', slot: 'Head', set: 'Old', value: 30 })
  const { input } = setup(inv, { members: ['b', 'a'], accept: b => b.b.Head !== '996' })
  delete input.start.b.Head
  input.start.a.Head = inv.filter(i => i.slot === 'Head').sort((x, y) => y.value - x.value)[1].uid
  const r = await search(input)
  assert.notEqual(r.filled[0].to, input.start.a.Head)
  assert.notEqual(r.filled[0].to, '996')
})

test('minGain: moves below the threshold are not taken', async () => {
  const inv = inventory()
  const { input } = setup(inv, { minGain: 0.5 })
  const r = await search(input)
  assert.equal(r.moves.length, 0)
})

// ---------------------------------------------------------------- pool and roster

test('pool: every relic on the account (loadouts); the roster own relics always; unequippedOnly narrows it', () => {
  const relics: PoolRelic[] = [
    { _uid: 'u', slot: 'Head', rarity: 5, level: 15, location: '' },
    { _uid: 'own', slot: 'Head', rarity: 5, level: 3, location: '1' },
    { _uid: 'other', slot: 'Head', rarity: 5, level: 15, location: '3' },
    { _uid: 'four', slot: 'Head', rarity: 4, level: 15, location: '' },
    { _uid: 'low', slot: 'Head', rarity: 5, level: 0, location: '' },
  ]
  const o = { rosterChars: new Set(['1', '2']) }
  const ids = (x: PoolRelic[]) => x.map(r => r._uid)
  assert.deepEqual(ids(relicPool(relics, o)), ['u', 'own', 'other', 'low'])
  assert.deepEqual(ids(relicPool(relics, { ...o, minLevel: 15 })), ['u', 'own', 'other'], 'own relics stay whatever their level')
  assert.deepEqual(ids(relicPool(relics, { ...o, unequippedOnly: true })), ['u', 'own', 'low'])
  assert.equal(poolReason(relics[2], o), 'loadout')
  assert.equal(poolReason(relics[1], o), 'roster')
})

test('roster: a character in two teams, or a light cone used beyond the copies owned, is reported', () => {
  const lcs = new Map([
    ['L1', 1],
    ['L2', 2],
  ])
  const ok = rosterConflicts(
    [
      { team: 'a', key: 'x', character: '1', lightCone: 'L1' },
      { team: 'b', key: 'y', character: '2', lightCone: 'L2' },
      { team: 'b', key: 'z', character: '3', lightCone: 'L2' },
    ],
    lcs,
  )
  assert.deepEqual(ok, [])
  const bad = rosterConflicts(
    [
      { team: 'archer', key: 'sparkle', character: '1306', lightCone: 'L1' },
      { team: 'phainon', key: 'sparkle', character: '1306', lightCone: 'L1' },
    ],
    lcs,
    () => 'Sparkle',
  )
  assert.equal(bad.length, 2)
  assert.match(bad[0], /Sparkle is in 2 teams/)
  assert.match(bad[1], /light cone L1 is used by 2 members .* has 1/)
})

test('exclusivity: a relic another member wears moves by a swap, never onto two members', async () => {
  const inv = inventory()
  // Member a takes 999 first (visited first); b values it more, so b takes it over and a gets b's old Body back.
  inv.push({ uid: '999', slot: 'Body', set: 'Old', value: 50, bonusB: 20 })
  const { input } = setup(inv)
  const r = await search(input)
  const worn = Object.values(r.best).flatMap(s => Object.values(s))
  assert.equal(new Set(worn).size, worn.length, 'no relic on two members')
  assert.equal(holderOf(r.best, '999'), 'b')
  assert.ok(
    r.moves.some(m => m.changes.length === 2),
    'a swap move was taken',
  )
  for (const m of ['a', 'b']) assert.equal(Object.keys(r.best[m]).length, 6, 'every slot still filled')
  // a got b's old Body back in pass 1; pass 2 must upgrade it to the best spare Body (value 1.5).
  assert.equal(inv.find(i => i.uid === r.best.a.Body)!.value, 1.5)
  assert.ok(r.passes >= 2)
})

test('accept (the SPD floor): a rejected piece is never evaluated and the next accepted one takes its candidate place', async () => {
  const inv = inventory()
  // 999 is by far the best Body but "lowers SPD"; 998 is second best and allowed. perSlot sameSet 1: without the
  // constraint-aware candidate list, 999 would use up the only same-set place and 998 would never be tried.
  inv.push({ uid: '999', slot: 'Body', set: 'Old', value: 50 }, { uid: '998', slot: 'Body', set: 'Old', value: 40 })
  const { input, calls } = setup(inv, {
    members: ['a'],
    perSlot: { sameSet: 1, otherSet: 0 },
    accept: b => !Object.values(b.a).includes('999'),
  })
  const r = await search(input)
  assert.equal(holderOf(r.best, '999'), undefined)
  assert.equal(holderOf(r.best, '998'), 'a')
  assert.ok(
    calls.flat().every(b => !Object.values(b).some(s => Object.values(s).includes('999'))),
    '999 never simulated',
  )
  // Without the constraint the search takes 999.
  const free = await search(setup(inv, { members: ['a'], perSlot: { sameSet: 1, otherSet: 0 } }).input)
  assert.equal(holderOf(free.best, '999'), 'a')
})

test('candidate places: a full same-set list does not stop other-set candidates further down the proxy ranking', async () => {
  const inv = inventory()
  const quadHead = inv.find(i => i.slot === 'Head' && i.set === 'Quad')!.uid // proxy 1.1, below the Old spares 1.2..1.5
  const { input, calls } = setup(inv, { members: ['a'], perSlot: { sameSet: 1, otherSet: 1 } })
  await search(input)
  assert.ok(
    calls.flat().some(b => b.a.Head === quadHead),
    'the best other-set Head was tried',
  )
})

test('pruneNoOps: changes within the tolerance go back to the original piece; real gains, taken pieces and rejected builds stay', async () => {
  // Value per run = sum of piece values, rounded down to whole units (a step function); `tol` 0.
  const val: Record<string, number> = { o1: 1, o2: 1, o3: 1, n1: 1.4, n2: 3, n3: 1.2, x: 0 }
  const evaluate = async (bs: Build[]) =>
    bs.map((b): Evaluation => {
      const s = Math.floor(Object.values(b.a).reduce((t, u) => t + val[u], 0) + 1e-9)
      return { score: s, parts: [s], downed: Object.values(b.a).includes('x') ? 1 : 0 }
    })
  const original: Build = { a: { Head: 'o1', Hands: 'o2', Body: 'o3' }, b: { Head: 'o9' } }
  // n1 (+0.4) and n3 (+0.2) change nothing after flooring; n2 (+2) is real.
  const best: Build = { a: { Head: 'n1', Hands: 'n2', Body: 'n3' }, b: { Head: 'o9' } }
  const within = (tol: number) => (e: Evaluation, ref: Evaluation) => e.parts.every((p, i) => p >= ref.parts[i] - tol - 1e-9)
  const r = await pruneNoOps({ keys: ['a'], build: best, original, evaluate, keep: within(0) })
  assert.deepEqual(r.build.a, { Head: 'o1', Hands: 'n2', Body: 'o3' })
  assert.deepEqual(
    r.reverted.map(x => x.slot),
    ['Head', 'Body'],
  )
  // The original piece is worn by a member outside `keys`: not taken back.
  const r2 = await pruneNoOps({
    keys: ['a'],
    build: { a: { Head: 'n1', Hands: 'n2', Body: 'o3' }, b: { Head: 'o1' } },
    original,
    evaluate,
    keep: within(0),
  })
  assert.equal(r2.build.a.Head, 'n1')
  // ... but swapped back when that member is in `keys` (b gets n1, then b's own o9 back on the next try).
  const r2b = await pruneNoOps({
    keys: ['a', 'b'],
    build: { a: { Head: 'n1', Hands: 'n2', Body: 'o3' }, b: { Head: 'o1' } },
    original,
    evaluate,
    keep: within(0),
  })
  assert.deepEqual(r2b.build, { a: { Head: 'o1', Hands: 'n2', Body: 'o3' }, b: { Head: 'o9' } })
  // accept vetoes a revert.
  const r3 = await pruneNoOps({ keys: ['a'], build: best, original, evaluate, keep: within(0), accept: b => b.a.Body !== 'o3' })
  assert.deepEqual(r3.build.a, { Head: 'o1', Hands: 'n2', Body: 'n3' })
  // No drift: each revert is checked against the search's result, not the last step. Unrounded values, tol 0.5:
  // 5.6 -> revert Head 5.2 (-0.4, ok) -> revert Body 5.0 (-0.2 from 5.2 but -0.6 from 5.6: refused).
  const exact = async (bs: Build[]) =>
    bs.map((b): Evaluation => {
      const s = Object.values(b.a).reduce((t, u) => t + val[u], 0)
      return { score: s, parts: [s], downed: 0 }
    })
  const r4 = await pruneNoOps({ keys: ['a'], build: best, original, evaluate: exact, keep: within(0.5) })
  assert.deepEqual(r4.build.a, { Head: 'o1', Hands: 'n2', Body: 'n3' })
  // Passes repeat: Head o1 next to Body n3 costs 1, so Head goes back only after Body did (second pass).
  const clash = async (bs: Build[]) =>
    (await evaluate(bs)).map((e, i) => {
      const s = e.parts[0] - (bs[i].a.Head === 'o1' && bs[i].a.Body === 'n3' ? 1 : 0)
      return { ...e, score: s, parts: [s] }
    })
  const r6 = await pruneNoOps({ keys: ['a'], build: best, original, evaluate: clash, keep: within(0) })
  assert.deepEqual(r6.build.a, { Head: 'o1', Hands: 'n2', Body: 'o3' })
  assert.deepEqual(
    r6.reverted.map(x => x.slot),
    ['Body', 'Head'],
  )
  // A revert that downs an ally is refused even when the value holds.
  const downing = async (bs: Build[]) => (await exact(bs)).map((e, i) => ({ ...e, downed: bs[i].a.Head === 'o1' ? 1 : 0 }))
  const r5 = await pruneNoOps({ keys: ['a'], build: best, original, evaluate: downing, keep: within(0.5) })
  assert.equal(r5.build.a.Head, 'n1')
})

test('accept also filters set moves', async () => {
  const inv = inventory()
  for (const i of inv) if (i.set === 'Quad') i.value = 1.45
  const { input } = setup(inv, {
    members: ['a'],
    setPlans: { a: [{ kind: 'relic4', sets: ['Quad'] }] },
    perSlot: { sameSet: 2, otherSet: 0 },
    accept: b => Object.values(b.a).filter(u => inv.find(i => i.uid === u)!.set === 'Quad').length < 4,
  })
  const r = await search(input)
  assert.ok(!r.moves.some(m => m.kind === 'set'))
})

function holderOf(b: Build, uid: string): string | undefined {
  for (const [m, s] of Object.entries(b)) if (Object.values(s).includes(uid)) return m
  return undefined
}

test('fillEmpty puts the best piece by proxy nobody wears in each empty slot, ties by uid (maintenance plan 2.3)', () => {
  const items: Item[] = [
    { uid: 'r1', slot: 'Link Rope', set: 'A' },
    { uid: 'r2', slot: 'Link Rope', set: 'A' },
    { uid: 'r3', slot: 'Link Rope', set: 'B' },
    { uid: 'b1', slot: 'Body', set: 'A' },
  ]
  const v: Record<string, number> = { r1: 1, r2: 5, r3: 5, b1: 2 }
  const at: Build = { x: { Body: 'b1' }, y: {}, z: { 'Link Rope': 'r2' } }
  const { build, filled } = fillEmpty(items, at, ['x', 'y'], (_k, u) => v[u])
  // x: r2 is z's, so r3 (5, the only other 5); y: Body b1 is x's -> stays empty; rope: r1 left
  assert.deepEqual(filled, [
    { key: 'x', slot: 'Link Rope', uid: 'r3' },
    { key: 'y', slot: 'Link Rope', uid: 'r1' },
  ])
  assert.equal(build.x['Link Rope'], 'r3')
  assert.equal(at.x['Link Rope'], undefined) // the input is not changed
  assert.equal(fillEmpty(items, { x: {} }, ['x'], () => 0).build.x['Link Rope'], 'r1') // a tie goes to the lower uid
})
