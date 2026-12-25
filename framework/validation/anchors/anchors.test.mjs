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
import {
  anchorProblems,
  classify,
  line,
  loadAnchors,
  missInterval,
  quantile,
  readQuantity,
  seedResults,
  SPREAD_KINDS,
  spreadLine,
  spreadOf,
  spreadStaleness,
} from './anchors.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..', '..', '..')

const asN1 = {
  id: 'as-n1',
  ledger: 'ledger 35',
  source: 'screenshot',
  scenario: 'framework/nousr/x.scenario.json',
  team: 'elation',
  quantity: { kind: 'points' },
  observed: 3747,
  unit: 'rel',
  tolerance: [-0.01, 0.01],
  status: 'pass',
}
const asN2 = {
  ...asN1,
  id: 'as-n2',
  team: 'archer_hyacine',
  observed: 3293,
  status: 'gap',
  gap_reason: 'targeting',
  gap_bound: [-0.1, 0.1],
  gap_bound_source: 'AS_NODE_BARS[2]',
}
const phainon = {
  ...asN1,
  id: 'ph',
  quantity: { kind: 'clear_cycle' },
  observed: [11, 10],
  unit: 'abs',
  tolerance: [0, 0],
  status: 'gap',
  gap_reason: 'Judge phase 2',
  gap_bound: [-2, -1],
  gap_bound_source: 'MOC_ANCHORS',
}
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
  teams: [
    {
      id: 'elation',
      members: [
        { key: 'sw', stats: { spd: 196.03, hp: 4026.99, def: 1897.58, err: 0, effect_res: 0.07776 } },
        { key: 'yaoguang', stats: { spd: 184.87, hp: 4170.91, def: 1277.2, err: 0.244394, effect_res: 0.31104 } },
      ],
    },
  ],
  runs: [
    {
      team: 'elation',
      downed: [],
      stage: {
        cleared: true,
        clear_cycle: 2,
        cleared_at: 234.8,
        waves: [
          { wave: 1, cleared_at: 134.5, cycle: 1 },
          { wave: 2, cleared_at: 234.8, cycle: 2 },
        ],
        score: { points: 3766, max: 4000 },
      },
    },
    {
      team: 'wiped',
      downed: [{ member: 'a' }, { member: 'b' }],
      stage: { cleared: false, waves: [{ wave: 1, cleared_at: 133.4, cycle: 1 }, { wave: 2 }] },
    },
  ],
}
const q = (quantity, team = 'elation') => readQuantity({ id: 't', team, quantity }, result).value

test("readQuantity: clear cycle / AV, points, a wave's AV from the wave start (EN2) and its cycle", () => {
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

const logged = {
  runs: [
    {
      team: 't4',
      stage: { cleared: true },
      actions: [
        { at: 0, cycle: 1, actor: 'dhpt', action: 'skill', kind: 'skill' },
        { at: 14.4, cycle: 1, actor: 'dhpt', action: 'ultimate', kind: 'ultimate' },
        { at: 19.8, cycle: 1, actor: 'sparkle', action: 'skill', kind: 'skill' },
        { at: 23.4, cycle: 1, actor: 'dhpt', action: 'basic', kind: 'basic' },
        { at: 55.9, cycle: 1, actor: 'phainon', action: 'stardeath_verdict', kind: 'skill' },
      ],
      enemy_actions: [
        { at: 14.4, enemy: 'enemy1', name: 'knight', attack: 'skill11' },
        { at: 14.4, enemy: 'enemy1', name: 'knight', attack: 'skill14' },
        { at: 33.4, enemy: 'enemy2', name: 'speartip', attack: 'skill01' },
        { at: 191.7, enemy: 'enemy1', name: 'knight', attack: 'skill11' },
      ],
    },
    { team: 'nolog', stage: { cleared: true } },
  ],
}
const qa = (quantity, team = 't4') => readQuantity({ id: 't', team, quantity }, logged)

test('readQuantity: action_av = the AV of the nth matching ally action (kind / name / from an AV); none -> null', () => {
  assert.equal(qa({ kind: 'action_av', member: 'dhpt', nth: 1 }).value, 0)
  assert.equal(qa({ kind: 'action_av', member: 'dhpt', nth: 3 }).value, 23.4)
  assert.equal(qa({ kind: 'action_av', member: 'dhpt', action_kind: ['basic', 'skill'], nth: 2 }).value, 23.4)
  assert.equal(qa({ kind: 'action_av', member: 'dhpt', action_kind: ['basic', 'skill'], min_av: 1, nth: 1 }).value, 23.4)
  assert.equal(qa({ kind: 'action_av', member: 'dhpt', action_kind: 'ultimate', nth: 1 }).value, 14.4)
  assert.equal(qa({ kind: 'action_av', member: 'phainon', action: 'stardeath_verdict', nth: 1 }).value, 55.9)
  assert.equal(qa({ kind: 'action_av', member: 'phainon', action_kind: 'basic', nth: 1 }).value, null)
  assert.throws(() => qa({ kind: 'action_av', member: 'dhpt', nth: 1 }, 'nolog'), /no actions/)
})

test('readQuantity: enemy_action_av = the AV of the nth action of that attack by that stage enemy; a chain part counts', () => {
  assert.equal(qa({ kind: 'enemy_action_av', enemy: 'knight', attack: 'skill11', nth: 2 }).value, 191.7)
  const r = qa({ kind: 'enemy_action_av', enemy: 'knight', attack: 'skill14', nth: 1 })
  assert.equal(r.value, 14.4)
  assert.match(r.note, /with skill11/)
  assert.equal(qa({ kind: 'enemy_action_av', enemy: 'knight', attack: 'skill14', nth: 2 }).value, null)
  assert.equal(qa({ kind: 'enemy_action_av', enemy: 'speartip', attack: 'skill11', nth: 1 }).value, null)
  assert.throws(() => qa({ kind: 'enemy_action_av', enemy: 'knight', attack: 'skill11', nth: 1 }, 'nolog'), /run with --enemy-log/)
})

test('anchorProblems: action timings need their fields; they have no random-target spread', () => {
  const base = { ...asN1, unit: 'abs', observed: 15, tolerance: [-2, 2] }
  assert.deepEqual(anchorProblems({ ...base, quantity: { kind: 'enemy_action_av', enemy: 'knight', attack: 'skill11', nth: 1 } }), [])
  assert.deepEqual(
    anchorProblems({ ...base, quantity: { kind: 'action_av', member: 'dhpt', action_kind: ['basic', 'skill'], min_av: 1, nth: 1 } }),
    [],
  )
  assert.match(anchorProblems({ ...base, quantity: { kind: 'enemy_action_av', enemy: 'knight', nth: 1 } }).join(), /quantity\.attack/)
  assert.match(anchorProblems({ ...base, quantity: { kind: 'action_av', member: 'dhpt', nth: 0 } }).join(), /quantity\.nth/)
  assert.match(
    anchorProblems({ ...base, quantity: { kind: 'action_av', member: 'dhpt', nth: 1, action_kind: 'turn' } }).join(),
    /quantity\.action_kind/,
  )
  assert.ok(!SPREAD_KINDS.includes('action_av') && !SPREAD_KINDS.includes('enemy_action_av'))
  const v = classify({ ...base, quantity: { kind: 'enemy_action_av', enemy: 'knight', attack: 'skill11', nth: 1 }, status: 'pass' }, 14.4)
  assert.equal(v.status, 'PASS')
  assert.match(
    line({ ...base, quantity: { kind: 'enemy_action_av', enemy: 'knight', attack: 'skill11', nth: 1 }, status: 'pass' }, 14.4, 'n', v),
    /skill11 #1 AV: sim 14\.4 vs game 15\.0 \(miss -0\.6/,
  )
})

test('every committed anchor file is valid, has a unique id and names a scenario that exists', () => {
  const anchors = loadAnchors(here)
  assert.ok(anchors.length >= 15)
  for (const a of anchors) assert.ok(fs.existsSync(path.join(root, a.scenario)), `${a.id}: ${a.scenario} missing`)
})

// ------------------------------------------------------------------------------------------------ random-target spread
// Spread mode (run.mjs --spread, user decision 2026-12-09 (a)): worked values below are counted by hand from the listed seeds.

test('quantile: linear interpolation between order statistics (NouSR src/run/monteCarlo.ts spread)', () => {
  const xs = [10, 11, 12, 13] // p5: x = 0.05 x 3 = 0.15 -> 10.15; p95: x = 2.85 -> 12.85; p50: 11.5
  assert.ok(Math.abs(quantile(xs, 0.05) - 10.15) < 1e-12)
  assert.ok(Math.abs(quantile(xs, 0.95) - 12.85) < 1e-12)
  assert.equal(quantile(xs, 0.5), 11.5)
  assert.equal(quantile([1, Infinity, Infinity], 0.95), Infinity, 'two seeds without a value at the top: not reached')
})

// A Monte Carlo block in the shape `cli.js run --random` writes (runs[].monte_carlo.per_seed, snake_case).
const mcResult = {
  runs: [
    {
      team: 'herta',
      stage: {
        cleared: true,
        clear_cycle: 11,
        cleared_at: 1192.6,
        waves: [
          { wave: 1, cleared_at: 295.4, cycle: 3 },
          { wave: 2, cleared_at: 1192.6, cycle: 11 },
        ],
      },
      monte_carlo: {
        seeds: 3,
        per_seed: [
          {
            seed: 1,
            cleared: true,
            cleared_at: 1166.5,
            clear_cycle: 10,
            waves: [
              { wave: 1, cleared_at: 330.1, cycle: 3 },
              { wave: 2, cleared_at: 1166.5, cycle: 10 },
            ],
          },
          {
            seed: 2,
            cleared: true,
            cleared_at: 1257.5,
            clear_cycle: 12,
            waves: [
              { wave: 1, cleared_at: 295.4, cycle: 3 },
              { wave: 2, cleared_at: 1257.5, cycle: 12 },
            ],
            points: 3740,
          },
          { seed: 3, cleared: false, waves: [{ wave: 1, cleared_at: 379.3, cycle: 4 }, { wave: 2 }] },
        ],
      },
    },
  ],
}

test('seedResults: each seed reads like the EV run (clear cycle, waves, points); a run without --random throws', () => {
  const a = { id: 'h', team: 'herta', quantity: { kind: 'clear_cycle' } }
  const seeds = seedResults(a, mcResult)
  assert.deepEqual(
    seeds.map(s => s.seed),
    [1, 2, 3],
  )
  assert.deepEqual(
    seeds.map(s => readQuantity(a, s.result).value),
    [10, 12, null],
  )
  assert.deepEqual(
    seeds.map(s => readQuantity({ ...a, quantity: { kind: 'wave_cycle', wave: 1 } }, s.result).value),
    [3, 3, 4],
  )
  assert.ok(Math.abs(readQuantity({ ...a, quantity: { kind: 'wave_av', wave: 2 } }, seeds[0].result).value - 836.4) < 1e-9) // 1166.5 - 330.1
  assert.equal(readQuantity({ ...a, quantity: { kind: 'points' } }, seeds[1].result).value, 3740)
  assert.throws(() => seedResults(a, { runs: [{ team: 'herta', stage: {} }] }), /no monte_carlo\.per_seed/)
  assert.throws(() => seedResults({ ...a, team: 'x' }, mcResult), /team x not in the result/)
})

test('spreadOf: mean / sd over the seeds with a value, percentiles over all (none = later than any), the game among the seeds', () => {
  // The Herta + DHPT on MoC n3 (abs, game 11, EV 11), ten seeds: 10 x2, 11 x4, 12 x3, 13 x1 (the report's 18 / 44 / 31.5 / 6.5%
  // shape). Sorted index x = 0.05 x 9 = 0.45 -> p5 = 10; x = 8.55 -> p95 = 12 + 0.55 x (13 - 12) = 12.55.
  const herta = { id: 'h', quantity: { kind: 'clear_cycle' }, observed: 11, unit: 'abs' }
  const s = spreadOf(herta, 11, [10, 10, 11, 11, 11, 11, 12, 12, 12, 13])
  assert.equal(s.mean, 11.3) // 113 / 10
  assert.deepEqual([s.p5, s.p50, s.none], [10, 11, 0])
  assert.ok(Math.abs(s.p95 - 12.55) < 1e-12)
  assert.ok(Math.abs(s.rel_to_ev.p95 - 1.55) < 1e-12)
  assert.equal(s.rel_to_ev.p5, -1)
  // The game equals the EV: "beyond" = the seeds equal to it (4 of 10); at or below 6, at or above 8.
  assert.deepEqual(s.game, [{ value: 11, at_or_below: 0.6, at_or_above: 0.8, beyond: 0.4 }])
  // Phainon (game 11 and 10, EV 10): game 11 is above the EV -> beyond = at or above; game 10 = the EV -> the seeds equal to 10.
  const ph = spreadOf({ ...herta, observed: [11, 10] }, 10, [8, 8, 9, 10, 10, 10, 10, 11])
  assert.deepEqual(
    ph.game.map(g => g.beyond),
    [1 / 8, 4 / 8],
  )
  // Game below the EV (Elation n2: game 2, EV 3): beyond = at or below; none of three seeds.
  assert.equal(spreadOf({ ...herta, observed: 2 }, 3, [3, 3, 3]).game[0].beyond, 0)
  // Relative unit (AS points): p5 / EV - 1. Seeds 3,740 x1 and 3,766 x3: p5 at x = 0.15 -> 3,740 + 0.15 x 26 = 3,743.9.
  const as = spreadOf({ id: 'a', quantity: { kind: 'points' }, observed: 3747, unit: 'rel' }, 3766, [3766, 3740, 3766, 3766])
  assert.ok(Math.abs(as.rel_to_ev.p5 - (3743.9 / 3766 - 1)) < 1e-12)
  assert.equal(as.rel_to_ev.p95, 0)
})

test('spreadOf: seeds that did not clear sit above every value; with no EV value the game counts as below it', () => {
  // Showcase Archer 6-cost: EV did not clear, 1 of 4 seeds clears in cycle 1 (game 1).
  const sc = spreadOf({ id: 's', quantity: { kind: 'clear_cycle' }, observed: 1, unit: 'abs' }, null, [1, null, null, null])
  assert.deepEqual([sc.ev, sc.none, sc.mean, sc.p5, sc.p95, sc.rel_to_ev.p5], [null, 3, 1, null, null, null])
  assert.equal(sc.game[0].beyond, 0.25) // at or below the game's 1
  assert.throws(() => spreadOf({ id: 'x', quantity: { kind: 'stat' }, observed: 1, unit: 'abs' }, 1, [1]), /no random-target spread/)
  assert.match(
    spreadLine({ id: 's', quantity: { kind: 'clear_cycle' }, unit: 'abs' }, sc),
    /EV none .* 3\/4 without a value .* game 1: 25\.0% of seeds at or beyond it/,
  )
})

test('spreadStaleness: another NouSR commit, a dirty tree or an anchor without a spread is a warning', () => {
  const anchors = [
    { id: 'a', quantity: { kind: 'clear_cycle' } },
    { id: 'b', quantity: { kind: 'stat' } },
  ]
  const stored = { nousr: { commit: 'd6f7f13f', dirty: false }, anchors: [{ id: 'a' }] }
  assert.deepEqual(spreadStaleness(stored, 'd6f7f13f', anchors), [], 'stat anchors have no spread')
  assert.match(spreadStaleness(stored, 'abcdef12', anchors).join(), /made on NouSR d6f7f13, tools\/nousr is at abcdef1/)
  assert.match(spreadStaleness({ ...stored, nousr: { commit: 'd6f7f13f', dirty: true } }, 'd6f7f13f', anchors).join(), /uncommitted/)
  assert.match(spreadStaleness({ ...stored, anchors: [] }, 'd6f7f13f', anchors).join(), /no spread for a/)
})
