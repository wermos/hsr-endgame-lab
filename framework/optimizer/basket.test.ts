import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { readBasket, runFiles, splitWear } from './basket.ts'

const dir = resolve('/opt')
const b = { live: ['runs/a.json'], recent: ['runs/b.json', 'runs/c.json'] }

test('basket: live plus recent (worn now); current: live only; a list stays as given', () => {
  assert.deepEqual(runFiles('basket', dir, b), ['runs/a.json', 'runs/b.json@now', 'runs/c.json@now'])
  assert.deepEqual(runFiles('current', dir, b), ['runs/a.json'])
  assert.deepEqual(runFiles('runs/x.json, runs/y.json@now', dir, b), ['runs/x.json', 'runs/y.json@now'])
  assert.deepEqual(splitWear('runs/y.json@now'), { file: 'runs/y.json', wearNow: true })
  assert.deepEqual(splitWear('runs/y.json'), { file: 'runs/y.json', wearNow: false })
})

test('basket: a run listed twice or an empty list is refused', () => {
  assert.throws(() => runFiles('runs/x.json,runs/x.json@now', dir, b), /twice/)
  assert.throws(() => runFiles('current', dir, { live: [], recent: [] }), /no Starward runs/)
})

test('basket.json: every run exists, no Pure Fiction run', async () => {
  const { existsSync } = await import('node:fs')
  const here = import.meta.dirname
  const real = readBasket(here)
  for (const f of runFiles('basket', here, real).map(x => resolve(here, splitWear(x).file))) {
    assert.ok(existsSync(f), `${f} missing`)
    assert.ok(!/starward-pf-/.test(f), `${f}: Pure Fiction is sunset in 5.0 (user 2026-12-25)`)
  }
})
