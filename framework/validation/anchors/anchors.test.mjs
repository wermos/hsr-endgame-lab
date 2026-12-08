// Tests for the anchor runner's pure logic (anchors.mjs): validation, quantity readers, status classification.
// Worked values come from the ledger rows the anchors cite, not from the code: AS node 1 sim 3,766 vs game 3,747 (+0.51%),
// AS node 2 sim 3,042 vs game 3,293 (-7.62%, bar +-10%, ledger 106), Phainon MoC node 3 game 11 and 10 (ledger 36 / 44),
// the character screen's display rule (flat floored, percentages truncated; ledger 8 / 15).
//   node --test anchors.test.mjs

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { anchorProblems, classify, loadAnchors, missInterval, readQuantity } from './anchors.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..', '..', '..')

const asN1 = { id: 'as-n1', ledger: 'ledger 35', source: 'screenshot', scenario: 'framework/nousr/x.scenario.json', team: 'elation',
  quantity: { kind: 'points' }, observed: 3747, unit: 'rel', tolerance: [-0.01, 0.01], status: 'pass' }
const asN2 = { ...asN1, id: 'as-n2', team: 'archer_hyacine', observed: 3293, status: 'gap', gap_reason: 'targeting', gap_bound: [-0.10, 0.10], gap_bound_source: 'AS_NODE_BARS[2]' }
const phainon = { ...asN1, id: 'ph', quantity: { kind: 'clear_cycle' }, observed: [11, 10], unit: 'abs', tolerance: [0, 0], status: 'gap', gap_reason: 'Judge phase 2', gap_bound: [-2, -1], gap_bound_source: 'MOC_ANCHORS' }
const spd = { ...asN1, id: 'spd', quantity: { kind: 'stat', member: 'sw', stat: 'spd' }, observed: 196, unit: 'abs', tolerance: [0, 1] }

test('anchorProblems: a complete pass and a complete gap are valid; the file name must be <id>.json', () => {
  assert.deepEqual(anchorProblems(asN1, 'as-n1.json'), [])
  assert.deepEqual(anchorProblems(asN2, 'as-n2.json'), [])
  assert.deepEqual(anchorProblems({ ...asN2, gap_bound: null }), [], 'a gap may have no bound (the sim has no value today)')
  assert.match(anchorProblems(asN1, 'other.json').join(), /file name other\.json is not as-n1\.json/)
})

test('anchorProblems: a gap needs a reason, a bound and its source; a pass has no bound; kinds and units are checked', () => {
  assert.match(anchorProblems({ ...asN2, gap_reason: '' }).join(), /gap_reason/)
  assert.match(anchorProblems({ ...asN2, gap_bound: undefined }).join(), /gap_bound/)
  assert.match(anchorProblems({ ...asN2, gap_bound_source: undefined }).join(), /gap_bound_source/)
  assert.match(anchorProblems({ ...asN1, gap_bound: [-1, 1] }).join(), /gap_bound: only for a gap/)
  assert.match(anchorProblems({ ...asN1, quantity: { kind: 'damage' } }).join(), /quantity/)
  assert.match(anchorProblems({ ...asN1, quantity: { kind: 'wave_av' } }).join(), /quantity\.wave/)
  assert.match(anchorProblems({ ...spd, quantity: { kind: 'stat', member: 'sw', stat: 'atk' } }).join(), /quantity\.stat/)
  assert.match(anchorProblems({ ...asN1, tolerance: [0.01, -0.01] }).join(), /tolerance/)
  assert.match(anchorProblems({ ...asN1, unit: 'pct' }).join(), /unit/)
  assert.match(anchorProblems({ ...asN1, scenario: 'C:/x/y.scenario.json' }).join(), /scenario/)
})

test('missInterval: sim - observed (abs) or sim / observed - 1 (rel); several recordings give a range', () => {
  assert.deepEqual(missInterval(9, [11, 10], 'abs'), [-2, -1]) // Phainon: sim 9 vs game 11 / 10
  const [lo, hi] = missInterval(3042, 3293, 'rel') // AS n2: 3,042 / 3,293 - 1 = -7.62%
  assert.ok(Math.abs(lo - -0.07622) < 1e-5 && lo === hi)
})

test('classify a pass: within the tolerance (edges included) = PASS, outside = FAIL', () => {
  assert.equal(classify(asN1, 3766).status, 'PASS') // +0.51%
  assert.equal(classify(asN1, 3784).status, 'PASS') // +0.99%
  assert.equal(classify(asN1, 3800).status, 'FAIL') // +1.41%
  assert.equal(classify(asN1, 3700).status, 'FAIL') // -1.25%
  // SPD: the game shows floor(base) + floor(bonus): equal to or 1 below the floored total (ledger 15)
  assert.equal(classify(spd, 196).status, 'PASS')
  assert.equal(classify(spd, 197).status, 'PASS')
  assert.equal(classify(spd, 198).status, 'FAIL')
  assert.equal(classify(spd, 195).status, 'FAIL')
})

test('classify a gap: inside its bound = GAP, outside = FAIL, back within the tolerance = PROMOTE', () => {
  assert.equal(classify(asN2, 3042).status, 'GAP') // -7.6%, bar +-10%
  assert.equal(classify(asN2, 2900).status, 'FAIL') // -11.9%: the gap widened
  assert.equal(classify(asN2, 3700).status, 'FAIL') // +12.4%
  assert.equal(classify(asN2, 3280).status, 'PROMOTE') // -0.39%
})

test('known_failure: a FAIL is KNOWN-FAIL, anything else is FIXED (the user, 2026-12-08)', () => {
  const k = { ...asN2, known_failure: { since: '2026-12-08', decided: 'user', reason: 'test' } }
  assert.equal(classify(asN2, 2000).status, 'FAIL')
  assert.equal(classify(k, 2000).status, 'KNOWN-FAIL')
  assert.equal(classify(k, 3042).status, 'FIXED') // back inside its bound (GAP)
  assert.equal(classify(k, 3280).status, 'FIXED') // within the tolerance (PROMOTE)
  assert.equal(classify({ ...k, status: 'pass', gap_bound: undefined }, null).status, 'KNOWN-FAIL')
})

test('classify with several recordings: PROMOTE on a match with either, GAP only if every miss is in the bound', () => {
  assert.equal(classify(phainon, 9).status, 'GAP') // misses -2, -1: both in [-2, -1]
  assert.equal(classify(phainon, 10).status, 'PROMOTE') // equals the second run
  assert.equal(classify(phainon, 11).status, 'PROMOTE') // equals the first run
  assert.equal(classify(phainon, 8).status, 'FAIL') // misses -3, -2: -3 is outside
  assert.equal(classify(phainon, 12).status, 'FAIL') // misses +1, +2
})

test('classify no value (the sim did not clear): FAIL, unless a gap declared no bound', () => {
  assert.equal(classify(asN1, null).status, 'FAIL')
  assert.equal(classify(asN2, null).status, 'FAIL')
  const wipe = { ...phainon, observed: 1, gap_bound: null }
  assert.equal(classify(wipe, null).status, 'GAP')
  assert.equal(classify(wipe, 4).status, 'GAP')
  assert.equal(classify(wipe, 1).status, 'PROMOTE')
})

// A result in the shape `cli.js run -o` writes (only the fields the readers use).
const result = {
  teams: [{ id: 'elation', members: [{ key: 'sw', stats: { spd: 196.03, hp: 4026.99, def: 1897.58, err: 0, effect_res: 0.07776 } },
    { key: 'yaoguang', stats: { spd: 184.87, hp: 4170.91, def: 1277.2, err: 0.244394, effect_res: 0.31104 } }] }],
  runs: [
    { team: 'elation', downed: [], stage: { cleared: true, clear_cycle: 2, cleared_at: 234.8, waves: [{ wave: 1, cleared_at: 134.5, cycle: 1 }, { wave: 2, cleared_at: 234.8, cycle: 2 }],
      score: { points: 3766, max: 4000 } } },
    { team: 'wiped', downed: [{ member: 'a' }, { member: 'b' }], stage: { cleared: false, waves: [{ wave: 1, cleared_at: 133.4, cycle: 1 }, { wave: 2 }] } },
  ],
}
const q = (quantity, team = 'elation') => readQuantity({ id: 't', team, quantity }, result).value

test('readQuantity: clear cycle / AV, points, a wave\'s AV from the wave start (EN2) and its cycle', () => {
  assert.equal(q({ kind: 'clear_cycle' }), 2)
  assert.equal(q({ kind: 'clear_av' }), 234.8)
  assert.equal(q({ kind: 'points' }), 3766)
  assert.equal(q({ kind: 'wave_av', wave: 1 }), 134.5)
  assert.ok(Math.abs(q({ kind: 'wave_av', wave: 2 }) - 100.3) < 1e-9) // 234.8 - 134.5 (policy study: wave 2 took 100.3)
  assert.equal(q({ kind: 'wave_cycle', wave: 2 }), 2)
})

test('readQuantity: a team that did not clear has no clear cycle or AV, and no AV for an uncleared wave', () => {
  assert.equal(q({ kind: 'clear_cycle' }, 'wiped'), null)
  assert.equal(q({ kind: 'clear_av' }, 'wiped'), null)
  assert.equal(q({ kind: 'wave_av', wave: 2 }, 'wiped'), null)
  assert.equal(q({ kind: 'wave_av', wave: 1 }, 'wiped'), 133.4)
  assert.match(readQuantity({ id: 't', team: 'wiped', quantity: { kind: 'clear_cycle' } }, result).note, /not cleared, 2 downed/)
})

test('readQuantity: stats as the character screen shows them (flat floored, percentages truncated to 0.1)', () => {
  assert.equal(q({ kind: 'stat', member: 'yaoguang', stat: 'spd' }), 184) // 184.87
  assert.equal(q({ kind: 'stat', member: 'sw', stat: 'hp' }), 4026) // 4026.99
  assert.equal(q({ kind: 'stat', member: 'yaoguang', stat: 'err' }), 24.4) // 24.4394%
  assert.equal(q({ kind: 'stat', member: 'yaoguang', stat: 'effect_res' }), 31.1) // 31.104%
  assert.equal(q({ kind: 'stat', member: 'sw', stat: 'effect_res' }), 7.7) // 7.776%: truncated, not rounded to 7.8
})

test('readQuantity: a team or member not in the result is a broken anchor (throws), not a sim outcome', () => {
  assert.throws(() => q({ kind: 'clear_cycle' }, 'nobody'), /team nobody not in the result/)
  assert.throws(() => q({ kind: 'stat', member: 'pearl', stat: 'spd' }), /member pearl not in team elation/)
})

test('every committed anchor file is valid, has a unique id and names a scenario that exists', () => {
  const anchors = loadAnchors(here)
  assert.ok(anchors.length >= 15)
  for (const a of anchors) assert.ok(fs.existsSync(path.join(root, a.scenario)), `${a.id}: ${a.scenario} missing`)
})
