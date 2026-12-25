// node --test drops.test.ts   (from framework/relics)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import {
  FOUR_LINE_CHANCE,
  MAIN_ODDS,
  SLOTS,
  SUB_WEIGHT,
  domainOfSet,
  drawDomainDrop,
  drawSetDrop,
  drawStratumDrop,
  dropStrata,
  loadDomains,
  withFeetSpd,
  randomRelic,
  rng,
  seedOf,
  setShares,
} from './drops.ts'

test('seedOf: deterministic 32-bit, differs between strata', () => {
  assert.equal(seedOf('Body|CRIT DMG'), seedOf('Body|CRIT DMG'))
  assert.notEqual(seedOf('Body|CRIT DMG'), seedOf('Body|CRIT Rate'))
  const x = seedOf('x')
  assert.ok(Number.isInteger(x) && x >= 0 && x < 2 ** 32)
})

const HSR = resolve(import.meta.dirname, '../..')
const domains = loadDomains()
const byId = (id: string) => domains.find(d => d.id === id)!

// ---- Relic Recon draws are unchanged by the move into drops.ts ----
// The hash below was computed from framework/relics/recon.ts `randomRelic` as committed BEFORE drops.ts existed (git
// HEAD 2026-12-06, built bundle dist/recon.js): 100 seeds (1000003 * s, the seed scheme of recon.ts), one relic per slot
// each, set '122' for cavern slots / '322' for planar, uid `g<s>:<slot>`, JSON.stringify of the 600 relics.
// Re-pinned 2026-12-06 when Feet odds moved to the community count (SPD 0.124, FD5); only Feet draws changed (the pick
// consumes the same random numbers). Before: c9e2dcf648ddecf66d5626b852790219a3a06505e8a2bae3bbfc1fcefad15620.
const RECON_GOLDEN_SHA256 = '5d13aa0df5d6f68afe331dab56dca789bc1540d5d60ec610681b1bc3a9b07c07'
test('recon draws pinned: a seeded draw gives the same relics (golden hash)', () => {
  const out = []
  for (let s = 1; s <= 100; s++) {
    const r = rng(1000003 * s)
    for (const slot of SLOTS)
      out.push(randomRelic(r, slot, slot === 'Planar Sphere' || slot === 'Link Rope' ? '322' : '122', 'X', `g${s}:${slot}`))
  }
  // The first relic in full (from the old bundle's output), so a failure shows what moved.
  assert.deepEqual(out[0], {
    set_id: '122',
    name: 'X',
    slot: 'Head',
    rarity: 5,
    level: 15,
    mainstat: 'HP',
    substats: [
      { key: 'CRIT DMG_', count: 4, step: 5, value: 23.976 },
      { key: 'Break Effect_', count: 1, step: 2, value: 6.48 },
      { key: 'Effect RES_', count: 2, step: 2, value: 7.776 },
      { key: 'Effect Hit Rate_', count: 2, step: 1, value: 7.344 },
    ],
    location: '',
    lock: false,
    discard: false,
    _uid: 'g1:Head',
  })
  assert.equal(createHash('sha256').update(JSON.stringify(out)).digest('hex'), RECON_GOLDEN_SHA256)
})

// ---- domain table (domains.json from the datamine) ----
test('domains: 17 caverns of 4 slots and 15 planar extractions of 2 slots, 40 TP each, every set in one domain', () => {
  // Datamine 957e082: CocoonConfig FarmType RELIC ids 1201-1217, RogueTournCocoonConfig ids 1001-1015, StaminaCost 40.
  assert.equal(domains.filter(d => d.kind === 'cavern').length, 17)
  assert.equal(domains.filter(d => d.kind === 'planar').length, 15)
  for (const d of domains) {
    assert.equal(d.tpCost, 40, d.id)
    assert.equal(d.sets.length, 2, d.id)
    assert.deepEqual(d.slots, d.kind === 'cavern' ? ['Head', 'Hands', 'Body', 'Feet'] : ['Planar Sphere', 'Link Rope'], d.id)
    for (const k of ['name', 'tpCost', 'sets', 'slots']) assert.ok(d.source[k], `${d.id}: no source for ${k}`)
  }
  const ids = domains.flatMap(d => d.sets.map(s => s.id))
  assert.equal(new Set(ids).size, ids.length, 'a set appears in two domains')
})

test('every set in the account export appears in at most one domain (and every 5-star set in exactly one)', t => {
  const file = readdirSync(HSR)
    .filter(f => /^archive_output-.*\.json$/.test(f))
    .sort()
    .at(-1)
  if (!file) {
    t.skip('no archive_output-*.json export in the repo root (personal data, not committed)')
    return
  }
  const relics: Array<{ set_id: string; name: string; rarity: number }> = JSON.parse(readFileSync(join(HSR, file), 'utf-8')).relics
  const sets = new Map(relics.map(r => [r.set_id, r.name]))
  assert.ok(sets.size > 40, `export has only ${sets.size} sets`)
  for (const [id, name] of sets) {
    const hits = domains.filter(d => d.sets.some(s => s.id === id))
    assert.ok(hits.length <= 1, `${id} ${name}: in ${hits.map(d => d.id).join(', ')}`)
    assert.equal(hits.length, 1, `${id} ${name}: in no domain`)
    assert.equal(hits[0].sets.find(s => s.id === id)!.name, name, `${id}: name differs from the export`)
  }
})

test('Genius of Brilliant Stars drops in Path of Providence with Guard of Wuthering Snow', () => {
  // MappingInfo 1204 WorldLevel 6 DisplayItemList: RelicSetShowOnly items for sets 106 and 108 (ItemConfig CustomDataList).
  const d = domainOfSet(domains, 'Genius of Brilliant Stars')
  assert.equal(d.id, 'cavern-1204')
  assert.equal(d.name, 'Cavern of Corrosion: Path of Providence')
  assert.deepEqual(d.sets, [
    { id: '106', name: 'Guard of Wuthering Snow' },
    { id: '108', name: 'Genius of Brilliant Stars' },
  ])
  assert.equal(domainOfSet(domains, '108'), d)
  assert.throws(() => domainOfSet(domains, 'No Such Set'))
})

test('domains.json is what domains.mjs generates from the datamine (byte-identical)', t => {
  if (!existsSync(join(HSR, 'tools/nousr/.gamedata-stages/ExcelOutput/CocoonConfig.json'))) {
    t.skip('datamine tables not fetched (see domains.mjs header)')
    return
  }
  execFileSync(process.execPath, [join(import.meta.dirname, 'domains.mjs'), '--check'], { stdio: 'pipe' })
})

// ---- the model's options match the datamine's ----
test('main-stat and substat options per slot match RelicMainAffixConfig / RelicSubAffixConfig (5-star groups)', t => {
  const dir = join(HSR, 'tools/nousr/.gamedata-stages/ExcelOutput')
  if (!existsSync(join(dir, 'RelicMainAffixConfig.json'))) {
    t.skip('datamine tables not fetched')
    return
  }
  const main = JSON.parse(readFileSync(join(dir, 'RelicMainAffixConfig.json'), 'utf-8')) as Array<{ GroupID: number; Property: string }>
  const sub = JSON.parse(readFileSync(join(dir, 'RelicSubAffixConfig.json'), 'utf-8')) as Array<{ GroupID: number; Property: string }>
  const PROP: Record<string, string> = {
    HPDelta: 'HP',
    AttackDelta: 'ATK',
    HPAddedRatio: 'HP',
    AttackAddedRatio: 'ATK',
    DefenceAddedRatio: 'DEF',
    CriticalChanceBase: 'CRIT Rate',
    CriticalDamageBase: 'CRIT DMG',
    HealRatioBase: 'Outgoing Healing Boost',
    StatusProbabilityBase: 'Effect Hit Rate',
    SpeedDelta: 'SPD',
    PhysicalAddedRatio: 'Physical DMG Boost',
    FireAddedRatio: 'Fire DMG Boost',
    IceAddedRatio: 'Ice DMG Boost',
    ThunderAddedRatio: 'Lightning DMG Boost',
    WindAddedRatio: 'Wind DMG Boost',
    QuantumAddedRatio: 'Quantum DMG Boost',
    ImaginaryAddedRatio: 'Imaginary DMG Boost',
    BreakDamageAddedRatioBase: 'Break Effect',
    SPRatioBase: 'Energy Regeneration Rate',
  }
  // RelicConfig 5-star BASIC rows: MainAffixGroup 51..56 for HEAD, HAND, BODY, FOOT, NECK, OBJECT; SubAffixGroup 5.
  SLOTS.forEach((slot, i) => {
    const data = main
      .filter(m => m.GroupID === 51 + i)
      .map(m => PROP[m.Property] ?? m.Property)
      .sort()
    assert.deepEqual(MAIN_ODDS[slot].map(([k]) => k).sort(), data, slot)
    assert.ok(Math.abs(MAIN_ODDS[slot].reduce((a, [, p]) => a + p, 0) - 1) < 1e-12, `${slot} odds sum`)
  })
  const SUBPROP: Record<string, string> = {
    HPDelta: 'HP',
    AttackDelta: 'ATK',
    DefenceDelta: 'DEF',
    HPAddedRatio: 'HP_',
    AttackAddedRatio: 'ATK_',
    DefenceAddedRatio: 'DEF_',
    SpeedDelta: 'SPD',
    CriticalChanceBase: 'CRIT Rate_',
    CriticalDamageBase: 'CRIT DMG_',
    StatusProbabilityBase: 'Effect Hit Rate_',
    StatusResistanceBase: 'Effect RES_',
    BreakDamageAddedRatioBase: 'Break Effect_',
  }
  assert.deepEqual(
    Object.keys(SUB_WEIGHT).sort(),
    sub
      .filter(s => s.GroupID === 5)
      .map(s => SUBPROP[s.Property] ?? s.Property)
      .sort(),
  )
})

// ---- the draw matches its odds over a large seeded sample ----
const N = 120000
/** The line a main stat rules out, written out here (not drops.ts blockedSub): Head flat HP, Hands flat ATK, else the same stat. */
const asLine = (slot: string, main: string) =>
  slot === 'Head'
    ? 'HP'
    : slot === 'Hands'
      ? 'ATK'
      : (
          {
            HP: 'HP_',
            ATK: 'ATK_',
            DEF: 'DEF_',
            SPD: 'SPD',
            'CRIT Rate': 'CRIT Rate_',
            'CRIT DMG': 'CRIT DMG_',
            'Effect Hit Rate': 'Effect Hit Rate_',
            'Break Effect': 'Break Effect_',
          } as Record<string, string>
        )[main]
/** |observed - p| within 5 standard errors of a binomial share over n draws. */
function near(count: number, n: number, p: number, what: string) {
  const se = Math.sqrt((p * (1 - p)) / n)
  assert.ok(
    Math.abs(count / n - p) <= 5 * se + 1e-12,
    `${what}: ${(count / n).toFixed(4)} vs ${p.toFixed(4)} (5 se = ${(5 * se).toFixed(4)})`,
  )
}
function sample(domainId: string) {
  const d = byId(domainId)
  const r = rng(424242)
  const sets = new Map<string, number>(),
    slots = new Map<string, number>(),
    mains = new Map<string, number>()
  let four = 0,
    rollsOk = 0,
    mainAsLine = 0
  for (let i = 0; i < N; i++) {
    const x = drawDomainDrop(r, d, `t${i}`)
    const rel = x.relic as unknown as { set_id: string; slot: string; mainstat: string; substats: Array<{ key: string; count: number }> }
    assert.equal(rel.set_id, x.set.id)
    assert.equal(rel.slot, x.slot)
    sets.set(x.set.id, (sets.get(x.set.id) ?? 0) + 1)
    slots.set(x.slot, (slots.get(x.slot) ?? 0) + 1)
    mains.set(`${x.slot}|${rel.mainstat}`, (mains.get(`${x.slot}|${rel.mainstat}`) ?? 0) + 1)
    if (x.initialLines === 4) four++
    // +15: a 4-liner has 4 + 5 = 9 rolls, a 3-liner 4 + 4 = 8 (the 4th line takes the first upgrade).
    if (rel.substats.length === 4 && rel.substats.reduce((a, s) => a + s.count, 0) === (x.initialLines === 4 ? 9 : 8)) rollsOk++
    if (rel.substats.some(s => s.key === asLine(x.slot, rel.mainstat))) mainAsLine++
  }
  return { d, sets, slots, mains, four, rollsOk, mainAsLine }
}

for (const id of ['cavern-1204', 'planar-1012']) {
  test(`${id}: set, slot, main-stat and 4-line frequencies match the odds over ${N} seeded drops`, () => {
    const s = sample(id)
    // Set split 1/2 each (Fribbels probabilityOfCorrectSet; drops.ts SOURCES.SET_SHARE).
    for (const { id: set, share } of setShares(s.d)) {
      assert.equal(share, 0.5)
      near(s.sets.get(set) ?? 0, N, 0.5, `set ${set}`)
    }
    // Slot uniform: 1/4 per cavern slot, 1/2 per planar slot (Fribbels probabilityOfCorrectSlot).
    assert.equal(s.slots.size, s.d.slots.length)
    for (const slot of s.d.slots) near(s.slots.get(slot) ?? 0, N, 1 / s.d.slots.length, slot)
    // Main stat per slot: Fribbels probabilityOfCorrectStat, e.g. Body CRIT Rate 0.1, Feet SPD 0.124 (community count, FD5), Sphere element 0.64 / 7, Rope ERR 0.05.
    const want: Record<string, Record<string, number>> = {
      Head: { HP: 1 },
      Hands: { ATK: 1 },
      Feet: { HP: 0.292, ATK: 0.292, DEF: 0.292, SPD: 0.124 },
      Body: { HP: 0.2, ATK: 0.2, DEF: 0.2, 'CRIT Rate': 0.1, 'CRIT DMG': 0.1, 'Effect Hit Rate': 0.1, 'Outgoing Healing Boost': 0.1 },
      'Planar Sphere': {
        HP: 0.12,
        ATK: 0.12,
        DEF: 0.12,
        'Physical DMG Boost': 0.64 / 7,
        'Fire DMG Boost': 0.64 / 7,
        'Ice DMG Boost': 0.64 / 7,
        'Lightning DMG Boost': 0.64 / 7,
        'Wind DMG Boost': 0.64 / 7,
        'Quantum DMG Boost': 0.64 / 7,
        'Imaginary DMG Boost': 0.64 / 7,
      },
      'Link Rope': { HP: 0.8 / 3, ATK: 0.8 / 3, DEF: 0.8 / 3, 'Break Effect': 0.15, 'Energy Regeneration Rate': 0.05 },
    }
    for (const slot of s.d.slots) {
      const n = s.slots.get(slot)!
      for (const [m, p] of Object.entries(want[slot])) near(s.mains.get(`${slot}|${m}`) ?? 0, n, p, `${slot} ${m}`)
      const seen = [...s.mains.keys()].filter(k => k.startsWith(`${slot}|`)).map(k => k.split('|')[1])
      assert.deepEqual(seen.sort(), Object.keys(want[slot]).sort(), `${slot}: unexpected main stats`)
    }
    // 4 initial lines with 0.2 (Fribbels scoreTbp "80% vs 20%").
    assert.equal(FOUR_LINE_CHANCE, 0.2)
    near(s.four, N, 0.2, '4-liners')
    assert.equal(s.rollsOk, N, 'roll counts at +15')
    assert.equal(s.mainAsLine, 0, 'a relic had its main stat as a line')
  })
}

test("drawSetDrop keeps the requested set and the domain's slots; an unknown set index throws", () => {
  const d = byId('cavern-1204'),
    r = rng(9)
  for (let i = 0; i < 2000; i++) {
    const x = drawSetDrop(r, d, 1, `s${i}`)
    assert.equal(x.set.id, '108')
    assert.ok(d.slots.includes(x.slot))
  }
  assert.throws(() => drawSetDrop(r, d, 2, 'bad'))
})

// ---- strata (the farm check conditions on set x slot x main stat) ----
test("dropStrata: every domain's strata sum to 1 and equal set share x slot share x main odds", () => {
  for (const d of domains) {
    const st = dropStrata(d)
    assert.ok(Math.abs(st.reduce((a, x) => a + x.p, 0) - 1) < 1e-12, d.id)
    // one stratum per set x slot x main option, no duplicates
    assert.equal(st.length, 2 * d.slots.reduce((a, slot) => a + MAIN_ODDS[slot].length, 0), d.id)
    assert.equal(new Set(st.map(x => `${x.setIndex}|${x.slot}|${x.main}`)).size, st.length, d.id)
  }
  const body = dropStrata(byId('cavern-1204')).find(x => x.set.id === '108' && x.slot === 'Body' && x.main === 'CRIT DMG')!
  assert.ok(Math.abs(body.p - 0.5 * 0.25 * 0.1) < 1e-15)
  const err = dropStrata(byId('planar-1012')).find(
    x => x.slot === 'Link Rope' && x.main === 'Energy Regeneration Rate' && x.setIndex === 0,
  )!
  assert.ok(Math.abs(err.p - 0.5 * 0.5 * 0.05) < 1e-15)
})

test('withFeetSpd: Feet SPD at q, the rest equal; dropStrata with other odds still sums to 1 (FD5 sensitivity)', () => {
  const o = withFeetSpd(0.1)
  assert.deepEqual(
    o.Feet.map(([k]) => k),
    MAIN_ODDS.Feet.map(([k]) => k),
  )
  assert.ok(Math.abs(o.Feet.find(([k]) => k === 'SPD')![1] - 0.1) < 1e-15)
  assert.ok(Math.abs(o.Feet.find(([k]) => k === 'HP')![1] - 0.3) < 1e-15)
  assert.equal(o.Body, MAIN_ODDS.Body) // other slots untouched
  assert.ok(Math.abs(MAIN_ODDS.Feet.find(([k]) => k === 'SPD')![1] - 0.124) < 1e-15) // MAIN_ODDS itself unchanged
  const st = dropStrata(byId('cavern-1204'), withFeetSpd(0.14))
  assert.ok(Math.abs(st.reduce((a, x) => a + x.p, 0) - 1) < 1e-12)
  assert.ok(Math.abs(st.find(x => x.slot === 'Feet' && x.main === 'SPD' && x.setIndex === 0)!.p - 0.5 * 0.25 * 0.14) < 1e-15)
  assert.throws(() => withFeetSpd(1), /must be in/)
})

test('dropStrata agree with drawDomainDrop: stratum frequencies over seeded drops match their p', () => {
  const d = byId('cavern-1204'),
    r = rng(31),
    n = 60000
  const c = new Map<string, number>()
  for (let i = 0; i < n; i++) {
    const x = drawDomainDrop(r, d, `f${i}`)
    const k = `${x.setIndex}|${x.slot}|${x.relic.mainstat}`
    c.set(k, (c.get(k) ?? 0) + 1)
  }
  for (const x of dropStrata(d)) {
    const got = (c.get(`${x.setIndex}|${x.slot}|${x.main}`) ?? 0) / n
    assert.ok(Math.abs(got - x.p) < 5 * Math.sqrt((x.p * (1 - x.p)) / n), `${x.slot} ${x.main}: ${got} vs ${x.p}`)
  }
})

test('drawStratumDrop keeps set, slot and main stat; lines, roll counts and 4-line odds as an unconditioned drop', () => {
  const d = byId('cavern-1204'),
    r = rng(77),
    n = 20000
  let four = 0
  for (let i = 0; i < n; i++) {
    const x = drawStratumDrop(r, d, 1, 'Feet', 'SPD', `z${i}`)
    assert.equal(x.set.id, '108')
    assert.equal(x.relic.set_id, '108')
    assert.equal(x.slot, 'Feet')
    assert.equal(x.relic.mainstat, 'SPD')
    assert.equal(x.relic.substats.length, 4)
    assert.ok(!x.relic.substats.some(s => s.key === 'SPD'), 'SPD main stat cannot be a line')
    assert.equal(
      x.relic.substats.reduce((a, s) => a + s.count, 0),
      x.initialLines === 4 ? 9 : 8,
    )
    if (x.initialLines === 4) four++
  }
  assert.ok(Math.abs(four / n - FOUR_LINE_CHANCE) < 5 * Math.sqrt(0.16 / n))
  assert.throws(() => drawStratumDrop(r, d, 0, 'Feet', 'CRIT DMG', 'bad'), /no main stat/)
  assert.throws(() => drawStratumDrop(r, d, 0, 'Planar Sphere', 'HP', 'bad'), /does not drop/)
  assert.throws(() => drawStratumDrop(r, d, 2, 'Feet', 'SPD', 'bad'), /no set index/)
})
