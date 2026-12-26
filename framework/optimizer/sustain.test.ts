// node --test sustain.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lowersSustain, sustainOf, sustainStatOf } from './sustain.ts'

const HERE = dirname(fileURLToPath(import.meta.url))
const dhpt = { stat: 'ATK' as const, base: 1164 } // 582 character + 582 light cone, for round numbers

test('sustainOf counts STAT% and flat STAT against the base', () => {
  assert.equal(sustainOf(dhpt, { 'ATK%': 43.2 }), 43.2)
  assert.equal(sustainOf(dhpt, { ATK: 11.64 }), 1)
  assert.equal(sustainOf(dhpt, { 'ATK%': 4, ATK: 23.28, SPD: 6 }), 6)
  assert.equal(sustainOf(dhpt, {}), 0)
  assert.throws(() => sustainOf({ stat: 'HP', base: 0 }, {}), /must be positive/)
})

test('lowersSustain: an ATK% Body replaced by a CRIT Rate Body is lowered; more SPD does not make up for it', () => {
  const worn = { 'ATK%': 43.2, DEF: 19, SPD: 2.3 }
  assert.equal(lowersSustain(dhpt, { 'CRIT Rate': 32.4, 'ATK%': 3.8, SPD: 6.9 }, worn), true)
  assert.equal(lowersSustain(dhpt, { 'ATK%': 43.2, ATK: 19, SPD: 2.3 }, worn), false)
  assert.equal(lowersSustain(dhpt, { 'ATK%': 43.2, DEF: 19, SPD: 2.3 }, worn), false) // equal is allowed
  assert.equal(lowersSustain(undefined, {}, worn), false) // no floor for other characters
  assert.equal(lowersSustain(dhpt, { 'ATK%': 3.4 }, {}), false) // an empty slot carries 0
})

test('sustain-stats.json: every entry names a stat and a source', () => {
  const t = JSON.parse(readFileSync(resolve(HERE, 'sustain-stats.json'), 'utf8')) as Record<string, unknown>
  const ids = Object.keys(t).filter(k => k !== '_doc')
  assert.ok(ids.includes('1414'))
  for (const id of ids) {
    assert.ok(sustainStatOf(t, id))
    assert.ok((t[id] as { source?: string }).source)
  }
  assert.equal(sustainStatOf(t, '1414'), 'ATK')
  assert.equal(sustainStatOf(t, '9999'), undefined)
})
