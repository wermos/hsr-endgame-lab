// node --test downrisk.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_DOWN_TRIALS,
  DOWN_SEED,
  downRiskOptions,
  nodeCell,
  nodeDetail,
  nodeDown,
  pct,
  rosterDown,
  rosterLine,
  type RunDownRisk,
} from './downrisk.ts'

/** A replay result: `clean` of `trials` trials without a downed character, with an interval around it. */
const run = (clean: number, trials = 2000, over: Partial<RunDownRisk> = {}): RunDownRisk => ({
  trials,
  seed: 1,
  bounce: 'aggro',
  clean,
  cleanLow: Math.max(0, clean / trials - 0.02),
  cleanHigh: Math.min(1, clean / trials + 0.02),
  negativeHp: false,
  units: [{ unit: 'archer', kind: 'character', pDowned: (trials - clean) / trials }],
  top: [],
  notes: [],
  ...over,
})

test("nodeDown: P(down) = downed trials / trials; the interval flips the clean share's", () => {
  // 1,038 clean of 2,000 -> 962 downed: 48.1% (the gap-measure report's PF n2 archer_robin).
  const d = nodeDown(run(1038, 2000, { cleanLow: 0.497, cleanHigh: 0.541 }), 0)
  assert.equal(d.kind, 'measured')
  if (d.kind !== 'measured') return
  assert.equal(d.k, 962)
  assert.equal(d.n, 2000)
  assert.equal(d.p, 0.481)
  assert.ok(Math.abs(d.low - 0.459) < 1e-12 && Math.abs(d.high - 0.503) < 1e-12)
})

test('nodeDown: a negative-HP run is not measured (n/a), not 0%', () => {
  const d = nodeDown(run(2000, 2000, { negativeHp: true }), 3)
  assert.equal(d.kind, 'na')
  assert.equal(nodeCell(d), 'n/a (EV 3 down)')
})

test('nodeDown: a failed run is an error, not a share', () => {
  assert.equal(nodeDown(undefined, 0, 'boom').kind, 'error')
  assert.equal(nodeDown(undefined, 0).kind, 'error')
})

test('nodeDown fails fast on invalid replay numbers', () => {
  assert.throws(() => nodeDown(run(2001, 2000), 0), /clean trials/)
  assert.throws(() => nodeDown(run(10.5, 2000), 0), /clean trials/)
  assert.throws(() => nodeDown(run(5, 0), 0), /trials must be/)
  assert.throws(() => nodeDown(run(1000, 2000, { cleanLow: NaN }), 0), /interval/)
  // The interval must hold the share: 0.5 is not inside [0.6, 0.7].
  assert.throws(() => nodeDown(run(1000, 2000, { cleanLow: 0.6, cleanHigh: 0.7 }), 0), /interval/)
  assert.throws(() => nodeDown(run(1000, 2000, { units: [{ unit: 'x', kind: 'character', pDowned: 1.5 }] }), 0), /share downed/)
  assert.throws(() => nodeDown(run(1000), -1), /EV downed/)
})

test('rosterDown: P(no down) is the product over nodes (independent); n/a nodes are left out and named', () => {
  // 0% x 48.1% x 0%: P(no down) = 1 x 0.519 x 1 = 51.9%.
  const nodes = [nodeDown(run(2000), 0), nodeDown(run(1038, 2000, { cleanLow: 0.497, cleanHigh: 0.541 }), 0), nodeDown(run(2000), 0)]
  const r = rosterDown(nodes)
  assert.ok(Math.abs(r.p - 0.519) < 1e-12)
  assert.deepEqual(r.left, [])
  // Two measured nodes at 10% and 20% downed: 0.9 x 0.8 = 0.72; band from the interval ends (clean 0.88-0.92 and 0.78-0.82).
  const two = rosterDown([nodeDown(run(1800), 0), nodeDown(run(2000, 2000, { negativeHp: true }), 0), nodeDown(run(1600), 0)])
  assert.ok(Math.abs(two.p - 0.72) < 1e-12)
  assert.ok(Math.abs(two.low - 0.88 * 0.78) < 1e-12 && Math.abs(two.high - 0.92 * 0.82) < 1e-12)
  assert.deepEqual(two.left, [{ node: 2, why: 'not measured (negative HP)' }])
})

test('rosterDown: an error node or no measured node gives no roster number', () => {
  assert.ok(Number.isNaN(rosterDown([nodeDown(run(2000), 0), nodeDown(undefined, 0, 'boom')]).p))
  assert.ok(Number.isNaN(rosterDown([nodeDown(run(2000, 2000, { negativeHp: true }), 0)]).p))
})

test('formatting: cells, the roster line and the node detail', () => {
  assert.equal(pct(0), '0%')
  assert.equal(pct(1), '100%')
  assert.equal(pct(0.4813), '48.1%')
  assert.equal(pct(NaN), '?')
  const top = [{ unit: 'archer', enemyName: 'Boss', attack: 'Slam', cycle: 4, wave: 2, p: 0.312 }]
  const d = nodeDown(run(1038, 2000, { cleanLow: 0.497, cleanHigh: 0.541, top }), 2)
  assert.equal(nodeCell(d), '48.1% (EV 2 down)')
  assert.equal(
    nodeDetail(d, 2),
    'n2 48.1% (962/2000, 95% 45.9%-50.3%); top cause archer: Boss Slam (cycle 4, wave 2: 31.2% of replays); the EV run itself ends with 2 downed',
  )
  // A memosprite's down is not a cause of a character down: no top cause on a 0% node whose only downs are a memosprite's.
  const memo = nodeDown(
    run(2000, 2000, {
      units: [
        { unit: 'archer', kind: 'character', pDowned: 0 },
        { unit: 'hyacine.little_ica', kind: 'memosprite', pDowned: 0.03 },
      ],
      top: [{ unit: 'hyacine.little_ica', enemyName: 'Boss', attack: 'Slam', cycle: 3, wave: 2, p: 0.028 }],
    }),
    0,
  )
  assert.equal(nodeDetail(memo, 1), 'n1 0% (0/2000, 95% 0%-2.0%)')
  // n1 clean 0.98-1, n3 clean 0.88-0.92: band 0.98 x 0.88 = 86.2% to 1 x 0.92 = 92.0%.
  const line = rosterLine([nodeDown(run(2000), 0), nodeDown(run(2000, 2000, { negativeHp: true }), 0), nodeDown(run(1800), 0)])
  assert.equal(line, 'P(down) n1 0% | n2 n/a | n3 10.0% -> P(no down) 90.0% (86.2%-92.0%); n2 not measured (negative HP)')
})

test('downRiskOptions: default 2,000 replays at the fixed seed; --down-risk n; --no-down-risk off; bad values fail', () => {
  const cl = (argv: string[]) => ({
    flag: (n: string) => argv.includes(`--${n}`),
    arg: (n: string) => {
      const i = argv.indexOf(`--${n}`)
      return i >= 0 ? argv[i + 1] : undefined
    },
  })
  assert.deepEqual(downRiskOptions(cl([])), { trials: DEFAULT_DOWN_TRIALS, seed: DOWN_SEED, bounce: 'aggro' })
  assert.equal(DEFAULT_DOWN_TRIALS, 2000)
  assert.equal(DOWN_SEED, 1)
  assert.equal(downRiskOptions(cl(['--down-risk', '500']))!.trials, 500)
  assert.equal(downRiskOptions(cl(['--no-down-risk'])), undefined)
  for (const bad of [
    ['--down-risk', '0'],
    ['--down-risk', '1.5'],
    ['--down-risk', 'x'],
    ['--down-risk', '2000000'],
    ['--down-risk', '5', '--no-down-risk'],
  ]) {
    assert.throws(() => downRiskOptions(cl(bad)), /down-risk/, bad.join(' '))
  }
})
