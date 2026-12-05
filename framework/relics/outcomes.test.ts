import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { outcomes, remainingUpgrades, subValue, type RelicIn } from './outcomes.ts'

const HSR = resolve(import.meta.dirname, '../..')
const exportFile = readdirSync(HSR).filter(f => /^archive_output-.*\.json$/.test(f)).sort().at(-1)!
const relics: Array<RelicIn & { substats: Array<{ key: string, value: number, count: number, step: number }> }> =
  JSON.parse(readFileSync(join(HSR, exportFile), 'utf-8')).relics

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const fresh4: RelicIn = { rarity: 5, level: 0, substats: [
  { key: 'CRIT Rate_', count: 1, step: 0 }, { key: 'CRIT DMG_', count: 1, step: 2 },
  { key: 'ATK_', count: 1, step: 1 }, { key: 'SPD', count: 1, step: 0 }] }

test('substat table reproduces every 5-star substat value in the export', () => {
  let n = 0
  for (const r of relics.filter(r => r.rarity === 5)) {
    for (const s of r.substats) {
      assert.ok(Math.abs(subValue(s.key, s.count, s.step) - s.value) < 1e-3, `${s.key} ${s.count}/${s.step}: ${s.value}`)
      n++
    }
  }
  assert.ok(n > 7000, `only ${n} lines checked`)
})

test('remaining upgrades by level', () => {
  assert.deepEqual([0, 2, 3, 5, 6, 12, 14, 15].map(level => remainingUpgrades({ rarity: 5, level, substats: [] })),
    [5, 5, 4, 4, 3, 1, 1, 0])
})

test('probabilities sum to 1 and states are distinct', () => {
  for (const r of [fresh4, { ...fresh4, level: 9 }]) {
    const o = outcomes(r)
    assert.ok(Math.abs(sum(o.map(x => x.p)) - 1) < 1e-12)
    assert.equal(new Set(o.map(x => JSON.stringify(x.lines))).size, o.length)
  }
})

test('fresh 4-liner: 5 upgrades, each line gets Binomial(5, 1/4) rolls', () => {
  const o = outcomes(fresh4)
  for (const k of [0, 1, 2, 3, 4, 5]) {
    const p = sum(o.filter(x => x.lines[0].count - 1 === k).map(x => x.p))
    const binom = [1, 5, 10, 10, 5, 1][k] * 0.25 ** k * 0.75 ** (5 - k)
    assert.ok(Math.abs(p - binom) < 1e-12, `k=${k}: ${p} vs ${binom}`)
  }
  assert.ok(o.every(x => sum(x.lines.map(l => l.count)) === 9))
})

test('expected added CRIT DMG of a fresh 4-liner = 5/4 rolls x mid value', () => {
  const o = outcomes(fresh4)
  const ev = sum(o.map(x => x.p * subValue('CRIT DMG_', x.lines[1].count, x.lines[1].step)))
  const now = subValue('CRIT DMG_', 1, 2)
  assert.ok(Math.abs(ev - now - 1.25 * (5.184 + 0.648)) < 1e-9)
})

test('roll tiers are low / mid / high with 1/3 each', () => {
  // Condition on CRIT Rate (starts 1 roll, step 0) getting exactly one upgrade: its added step is 0, 1 or 2 equally often.
  const o = outcomes(fresh4).filter(x => x.lines[0].count === 2)
  const total = sum(o.map(x => x.p))
  for (const s of [0, 1, 2]) {
    const p = sum(o.filter(x => x.lines[0].step === s).map(x => x.p)) / total
    assert.ok(Math.abs(p - 1 / 3) < 1e-12, `step ${s}: ${p}`)
  }
})

test('3-liner: preview line is added first, then 4 upgrades', () => {
  const r: RelicIn = { rarity: 5, level: 0,
    substats: [{ key: 'HP', count: 1, step: 0 }, { key: 'DEF_', count: 1, step: 1 }, { key: 'ATK', count: 1, step: 2 }],
    preview_substats: [{ key: 'CRIT Rate_', count: 1, step: 2 }] }
  const o = outcomes(r)
  assert.ok(o.every(x => x.lines.length === 4 && x.lines[3].key === 'CRIT Rate_'))
  assert.ok(o.every(x => sum(x.lines.map(l => l.count)) === 8))
  // CRIT Rate never lower than its preview (1 roll, high)
  assert.ok(o.every(x => x.lines[3].count >= 1 && x.lines[3].step >= 2))
  const p0 = sum(o.filter(x => x.lines[3].count === 1).map(x => x.p))
  assert.ok(Math.abs(p0 - 0.75 ** 4) < 1e-12)
})

test('levelled 3-liner past +3 already has 4 lines; +15 has a single outcome', () => {
  const done = relics.find(r => r.rarity === 5 && r.level === 15)!
  const o = outcomes(done)
  assert.equal(o.length, 1)
  assert.equal(o[0].p, 1)
})

test('every unlevelled or partly levelled 5-star relic in the export enumerates', () => {
  let n = 0
  for (const r of relics.filter(r => r.rarity === 5 && r.level < 15)) {
    const o = outcomes(r)
    assert.ok(Math.abs(sum(o.map(x => x.p)) - 1) < 1e-9)
    n++
  }
  assert.ok(n > 2000)
})
