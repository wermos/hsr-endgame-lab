// node --test objective.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  AS_NODE_BARS,
  AS_SPREADS,
  asNodeBar,
  hull,
  PF_ANCHORS,
  PF_PRICE_BAR,
  roundOut,
  spreadInBarUnits,
  barWidth,
  bestPerRoster,
  cycleEndAV,
  cycleGap,
  cycleSegments,
  errorBar,
  gameCycles,
  keepScore,
  keepWithin,
  mergeBuilds,
  MOC_ANCHORS,
  nodeChanges,
  pruneRuns,
  waveClearsOf,
  OVER_TARGET,
  PENALTY,
  rankAssignments,
  rankBy,
  remainingShare,
  plainAvCost,
  mocScoreOf,
  uncappedPoints,
  expectedPoints,
  pfPoints,
  pfScoreOf,
  rosterRange,
  rosterTotals,
  SCORE_STARWARD,
  scoreSteps,
  scoreTotals,
  stageCost,
  STARWARD,
  verdict,
  type NodeChange,
  type NodeResult,
  type StageOutcome,
} from './objective.ts'

const cleared = (at: number, extra: Partial<StageOutcome> = {}): StageOutcome => ({
  cleared: true,
  clearedAt: at,
  cycle: at <= 150 ? 1 : Math.ceil((at - 150) / 100) + 1,
  withinLimit: true,
  overkill: 0,
  waves: 2,
  wavesCleared: 2,
  waveHp: [
    { left: 0, max: 1000 },
    { left: 0, max: 1000 },
  ],
  downed: 0,
  ...extra,
})
const notCleared = (wavesCleared: number, leftInWave: number, extra: Partial<StageOutcome> = {}): StageOutcome => ({
  cleared: false,
  withinLimit: false,
  overkill: 0,
  waves: 2,
  wavesCleared,
  waveHp:
    wavesCleared === 0
      ? [
          { left: leftInWave, max: 1000 },
          { left: 0, max: 0 },
        ]
      : [
          { left: 0, max: 1000 },
          { left: leftInWave, max: 1000 },
        ],
  downed: 0,
  ...extra,
})
const CAP = cycleEndAV(30)

test('cycleEndAV: 150 then 100 per cycle', () => {
  assert.equal(cycleEndAV(0), 0)
  assert.equal(cycleEndAV(1), 150)
  assert.equal(cycleEndAV(3), 350)
  assert.equal(CAP, 3050)
})

test('stageCost: earlier clear is cheaper; the overkill tie-break is below 0.1 AV and only breaks ties', () => {
  assert.ok(stageCost(cleared(300), CAP) < stageCost(cleared(301), CAP))
  const plain = stageCost(cleared(300), CAP),
    over = stageCost(cleared(300, { overkill: 500 }), CAP)
  assert.ok(over < plain, 'more overkill at the same clear AV is (slightly) better')
  assert.ok(plain - over <= PENALTY.TIE_BREAK_AV + 1e-12)
  assert.ok(
    stageCost(cleared(300, { overkill: 1e9 }), CAP) > stageCost(cleared(299.85), CAP),
    'tie-break never beats a clear 0.15 AV earlier',
  )
})

test('stageCost: any clear beats any non-clear; among non-clears more progress is better', () => {
  assert.ok(stageCost(cleared(CAP), CAP) < stageCost(notCleared(1, 1), CAP))
  assert.ok(stageCost(notCleared(1, 100), CAP) < stageCost(notCleared(1, 900), CAP))
  assert.ok(stageCost(notCleared(1, 999), CAP) < stageCost(notCleared(0, 1), CAP))
  assert.equal(remainingShare(notCleared(1, 500)), 0.25)
  assert.equal(remainingShare(notCleared(0, 1000)), 1, 'an unreached wave counts as all left')
  // A cleared wave counts 0 whatever HP its report shows (e.g. a summon left behind when the wave ended).
  assert.equal(
    remainingShare({
      ...notCleared(1, 500),
      waveHp: [
        { left: 300, max: 1000 },
        { left: 500, max: 1000 },
      ],
    }),
    0.25,
  )
})

test('stageCost: downed allies and an over-limit clear are penalised', () => {
  assert.equal(stageCost(cleared(300, { downed: 2 }), CAP) - stageCost(cleared(300), CAP), 2 * PENALTY.PER_DOWNED)
  assert.equal(stageCost(cleared(300, { withinLimit: false }), CAP) - stageCost(cleared(300), CAP), PENALTY.OVER_LIMIT)
})

const node = (at: number, extra: Partial<NodeResult> = {}): NodeResult => {
  const o = cleared(at)
  return { cost: stageCost(o, CAP), cleared: true, clearedAt: at, cycle: o.cycle, downed: 0, ...extra }
}

test('cycleGap: least AV to cut to drop cycles, exact over nodes', () => {
  // Cycles 3 (AV 302: 52 AV to cycle 2), 4 (AV 369: 19 AV to cycle 3), 2 (AV 195: 45 to cycle 1).
  const ns = [
    { clearedAt: 302, cycle: 3 },
    { clearedAt: 369, cycle: 4 },
    { clearedAt: 195, cycle: 2 },
  ]
  assert.equal(cycleGap(ns, 0), 0)
  assert.equal(cycleGap(ns, 1), 19)
  assert.equal(cycleGap(ns, 2), 19 + 45)
  assert.equal(cycleGap(ns, 3), 19 + 45 + 52)
  // 4 cycles: node 2 drops two (369 - 250 = 119) + node 1 one (52) + node 3 one (45).
  assert.equal(cycleGap(ns, 4), 119 + 52 + 45)
  assert.equal(cycleGap([{ clearedAt: 100, cycle: 1 }], 1), Infinity, 'a cycle-1 clear cannot drop')
})

test('rosterTotals: cycles are counted as the game shows them (NouSR cycle - 1, ledger 42 / EN4)', () => {
  assert.equal(gameCycles(2), 1, 'a clear in NouSR cycle 2 shows "Cycles Used: Cycle 1"')
  assert.equal(rosterTotals([node(250), node(250), node(250)]).cycles, 3)
  assert.equal(rosterTotals([node(100), node(100), node(100)]).cycles, 0, 'cycle-1 clears use no cycle')
})

test('rosterTotals: the 12-cycle target comes first, then the gap, then AV', () => {
  assert.equal(STARWARD.target, 12)
  const at12 = rosterTotals([node(1050), node(350), node(250)]) // NouSR 10 + 3 + 2 -> game 9 + 2 + 1 = 12
  assert.equal(at12.cycles, 12)
  assert.match(at12.tier, /full stars/)
  assert.equal(at12.gap, 0)
  const eleven = rosterTotals([node(350), node(350), node(850)]) // game 2 + 2 + 7
  assert.equal(eleven.cycles, 11)
  assert.ok(eleven.cost < at12.cost, 'at or under the target: plain AV decides')
  const thirteen = rosterTotals([node(351), node(550), node(750)]) // game 3 + 4 + 6
  assert.equal(thirteen.cycles, 13)
  assert.equal(thirteen.gap, 1, '351 is 1 AV past the end of cycle 3')
  assert.match(thirteen.tier, /1 cycle\(s\) over 12/)
  assert.ok(thirteen.cost > at12.cost, 'any roster over the target costs more than one at it, whatever the AV')
  // Same cycles over the target: the smaller gap wins even with a larger AV sum.
  const a = rosterTotals([node(351), node(549), node(749)]),
    b = rosterTotals([node(380), node(380), node(760)])
  assert.equal(a.cycles, 13)
  assert.equal(b.cycles, 13)
  assert.equal(a.gap, 1)
  assert.equal(b.gap, 10)
  assert.ok(a.cost < b.cost, 'nearer the target wins although its AV sum is 129 higher')
  // Two cycles over always costs more than one over.
  assert.ok(rosterTotals([node(351), node(550), node(850)]).cost > rosterTotals([node(449), node(549), node(749)]).cost)
})

test('rosterTotals: a node not cleared fails the roster; over the pool fails', () => {
  const t = rosterTotals([node(300), { cost: 99999, cleared: false, downed: 0 }, node(300)])
  assert.equal(t.cycles, Infinity)
  assert.equal(t.tier, 'failed')
  assert.ok(t.cost > rosterTotals([node(1750), node(1750), node(1750)]).cost, 'not clearing is worse than clearing over the pool')
  assert.ok(rosterTotals([node(1750), node(1750), node(1750)]).cost > rosterTotals([node(1550), node(1550), node(1550)]).cost)
  const big = rosterTotals([node(1750), node(1750), node(1750)]) // game 16 * 3 = 48 > 45
  assert.equal(big.withinPool, false)
  assert.equal(big.tier, 'failed')
  assert.equal(rosterTotals([node(1650), node(1650), node(1650)]).withinPool, true, 'game 15 * 3 = 45 is within the pool')
})
test('rankAssignments: best permutation per roster, conflicts excluded, every assignment listed', () => {
  // AV of team t on node n. Team C is best on node 0, A on node 1, B on node 2.
  const av: Record<string, number[]> = { A: [500, 200, 500], B: [500, 500, 200], C: [200, 500, 500], D: [100, 100, 100] }
  const result = (t: string, n: number) => node(av[t][n])
  // D conflicts with A (shared character).
  const conflicts = (ts: string[]) => (ts.includes('A') && ts.includes('D') ? ['A and D share a character'] : [])
  const { ranked, unfieldable } = rankAssignments(['A', 'B', 'C', 'D'], 3, result, conflicts)
  assert.equal(unfieldable.length, 2, 'ABD and ACD')
  assert.equal(ranked.length, 2 * 6, 'ABC and BCD, 6 assignments each')
  const best = bestPerRoster(ranked)
  assert.equal(best.length, 2)
  const abc = best.find(a => [...a.teams].sort().join('') === 'ABC')!
  assert.deepEqual(abc.teams, ['C', 'A', 'B'])
  const bcd = best.find(a => [...a.teams].sort().join('') === 'BCD')!
  assert.deepEqual(bcd.teams, ['C', 'D', 'B'])
  assert.ok(bcd.totals.cost < abc.totals.cost)
  assert.deepEqual(
    rankAssignments(['A', 'B', 'C', 'D'], 3, result, conflicts, { only: ['B', 'A', 'C'] }).ranked.map(a => [...a.teams].sort().join('')),
    Array(6).fill('ABC'),
  )
})

test('rankAssignments: the cycle target beats a lower AV sum', () => {
  // P: 351 + 450 + 550 = 1351 AV but 13 cycles; Q: 1050 + 150 + 150 = 1350... make Q 12 cycles with far more AV.
  const av: Record<string, number[]> = { P: [351, 351, 351], Q: [1050, 1050, 1050], R: [450, 150, 150], S: [550, 550, 550] }
  const { ranked } = rankAssignments(
    ['P', 'Q', 'R', 'S'],
    3,
    (t, n) => node(av[t][n]),
    () => [],
    { only: ['P', 'R', 'S'] },
  )
  // P(4) + R + S(5) in NouSR cycles: R on node 1 or 2 gives cycle 1 -> game 3 + 0 + 4 = 7.
  assert.equal(ranked[0].totals.cycles, 7)
  assert.notEqual(ranked[0].teams[0], 'R')
  const withQ = rankAssignments(
    ['P', 'Q', 'R', 'S'],
    3,
    (t, n) => node(av[t][n]),
    () => [],
    { only: ['Q', 'R', 'S'] },
  ).ranked[0]
  assert.equal(withQ.totals.cycles, 9 + 0 + 4)
  assert.ok(withQ.totals.cost - ranked[0].totals.cost > OVER_TARGET)
})

/** A one-wave run as NouSR would report it (one grid: 150 AV, then 100 per cycle; a turn on a boundary counts in the ending cycle). */
const oneGrid = (at: number) => ({ cost: at, cleared: true, clearedAt: at, cycle: at <= 150 ? 1 : Math.ceil((at - 150) / 100 - 1e-9) + 1 })

test('keepWithin: relative tolerance per run, no later cycle, and the roster gap may not grow', () => {
  const k = (cand: number[], ref: number[], tol: number, target?: number) => keepWithin(cand.map(oneGrid), ref.map(oneGrid), tol, target)
  assert.ok(k([300.5], [300], 0.005), '0.5 AV of 300 is within 0.5%')
  assert.ok(!k([302], [300], 0.005), '2 AV is not')
  assert.ok(k([300.08], [300], 0), 'the tie-break is always tolerated')
  assert.ok(!k([250.5], [249.5], 0.01), 'a later cycle is refused even within the tolerance')
  // Roster game 3 + 4 + 6 = 13 > 12: node 1 at 351 is 1 AV from cycle 3. Losing 0.5 AV there grows the gap: refused with a
  // target, allowed without; losing it on node 3 (not the nearest) is fine.
  assert.ok(!k([351.5, 549, 749], [351, 549, 749], 0.005, 12))
  assert.ok(k([351.5, 549, 749], [351, 549, 749], 0.005))
  assert.ok(k([351, 549, 749.5], [351, 549, 749], 0.005, 12))
  // Under the target (game 3 + 3 + 4 = 10) the gap does not matter.
  assert.ok(k([351.5, 449, 549], [351, 449, 549], 0.005, 12))
  // A run that stops clearing is refused whatever its cost says.
  assert.ok(!keepWithin([{ cost: 300, cleared: false }], [oneGrid(300)], 0.005))
})

// Review F-03: a MoC wave change restarts the cycle as a fresh 150 AV (NouSR restartCycle; ledger 41 / 48 / 68), so the
// cycle of a clear and the distance to a boundary cannot be read off the elapsed AV on one 150/100 grid.
test('cycleSegments: one grid per wave, cycles from NouSR, AV from each wave start (F-03)', () => {
  // Wave 1 cleared at 100 AV in cycle 1 -> cycle 1 now ends at 250; the clear at 260 is in NouSR's cycle 2 (one grid: 3).
  assert.deepEqual(
    cycleSegments({
      clearedAt: 260,
      cycle: 2,
      waveClears: [
        { at: 100, cycle: 1 },
        { at: 260, cycle: 2 },
      ],
    }),
    [
      { clearedAt: 100, cycle: 1 },
      { clearedAt: 160, cycle: 2 },
    ],
  )
  assert.deepEqual(cycleSegments({ clearedAt: 260, cycle: 3 }), [{ clearedAt: 260, cycle: 3 }], 'no waves given: one grid')
  assert.throws(
    () =>
      cycleSegments({
        clearedAt: 260,
        cycle: 3,
        waveClears: [
          { at: 100, cycle: 1 },
          { at: 260, cycle: 2 },
        ],
      }),
    /not the clear/,
  )
  // The stored elation-team-moc12-node2 run: wave 1 at 66.9 AV (cycle 1), clear exactly 350 AV later, which NouSR put in cycle 4
  // (the kill came at the boundary, after cycle 3 ended). Its wave-2 grid spans 4 cycles and drops one for any cut.
  const e = {
    clearedAt: 416.914,
    cycle: 4,
    waveClears: [
      { at: 66.914, cycle: 1 },
      { at: 416.914, cycle: 4 },
    ],
  }
  assert.ok(Math.abs(cycleGap(cycleSegments(e), 1)) < 1e-9)
  // Float noise in the wave subtraction (a hair under the boundary) still costs 0, never a negative AV.
  assert.equal(cycleGap([{ clearedAt: 350 - 1e-10, cycle: 4 }], 1), 0)
})

test('rosterTotals / cycleGap: the gap is measured from the wave change, not on the elapsed-AV grid (F-03)', () => {
  const twoWave: NodeResult = {
    cost: 260,
    cleared: true,
    clearedAt: 260,
    cycle: 2,
    waveClears: [
      { at: 100, cycle: 1 },
      { at: 260, cycle: 2 },
    ],
    downed: 0,
  }
  const t = rosterTotals([twoWave], { target: 0 })
  assert.equal(t.cycles, 1, 'game cycles = NouSR cycle - 1, as reported')
  // Wave 2 lasts 160 AV: 10 AV short of its own 150 (one grid would say 260 - 150 = 110).
  assert.ok(Math.abs(t.gap - 10) < 1e-9, `gap ${t.gap}`)
})

test('keepWithin: NouSR cycle decides "a later cycle", with a wave change shifting the boundaries (F-03)', () => {
  // Wave 1 at 920 AV (cycle 9, which ends at 950 on one grid) restarts the cycle: boundaries now at 1070, 1170, ...
  // 1168 AV is NouSR's cycle 10 and 1172 AV its cycle 11; one grid puts both in cycle 12 and would keep the put-back.
  const ref = {
    cost: 1168,
    cleared: true,
    clearedAt: 1168,
    cycle: 10,
    waveClears: [
      { at: 920, cycle: 9 },
      { at: 1168, cycle: 10 },
    ],
  }
  const cand = {
    cost: 1172,
    cleared: true,
    clearedAt: 1172,
    cycle: 11,
    waveClears: [
      { at: 920, cycle: 9 },
      { at: 1172, cycle: 11 },
    ],
  }
  assert.ok(!keepWithin([cand], [ref], 0.005), '4 AV is within 0.5% of 1168, but the clear moved to a later cycle')
  // Roster gap: node A's wave 2 (from 140 AV) ends 1 AV past its own boundary (291 vs 290), node B (one wave, 360 AV) is 10 AV
  // past 350. Losing 0.5 AV on A grows the true gap 1 -> 1.5: refused. (One grid read A as 41 AV short, B's 10 the nearest: kept.)
  const a = (at: number) => ({
    cost: at,
    cleared: true,
    clearedAt: at,
    cycle: 2,
    waveClears: [
      { at: 140, cycle: 1 },
      { at, cycle: 2 },
    ],
  })
  assert.ok(!keepWithin([a(291.5), oneGrid(360)], [a(291), oneGrid(360)], 0.005, 0))
  assert.ok(keepWithin([a(291), oneGrid(360.5)], [a(291), oneGrid(360)], 0.005, 0), 'losing on the farther node is fine')
})

test('waveClearsOf: NouSR waves of a plain MoC stage, none for a mode (PF / AS keep the cycle) or one wave (F-03)', () => {
  // NouSR StageResult of archer-team-moc12-node2 (framework/nousr): wave 1 at 184.6 AV in cycle 2, the clear at 1158.2 in cycle 11.
  const waves = [
    { wave: 1, clearedAt: 184.56, cycle: 2 },
    { wave: 2, clearedAt: 1158.2, cycle: 11 },
  ]
  assert.deepEqual(waveClearsOf({ waves }), {
    waveClears: [
      { at: 184.56, cycle: 2 },
      { at: 1158.2, cycle: 11 },
    ],
  })
  assert.deepEqual(waveClearsOf({ waves, score: { points: 1 } }), {}, 'a mode module: no restart')
  assert.deepEqual(waveClearsOf({ waves: [waves[0]] }), {})
  assert.deepEqual(waveClearsOf({ waves: [waves[0], {}] }), { waveClears: [{ at: 184.56, cycle: 2 }] }, 'only cleared waves')
  // Segment cycles add up to NouSR's clear: 2 + 10 - 1 = 11 (one grid would say 12).
  assert.deepEqual(
    cycleSegments({ clearedAt: 1158.2, cycle: 11, ...waveClearsOf({ waves }) }).map(x => x.cycle),
    [2, 10],
  )
})

test('pruneRuns: cost = minus the part, the clear from the matching stage', () => {
  const rs = pruneRuns({ parts: [-300, -1200], stages: [{ cleared: true, clearedAt: 300, cycle: 3 }, undefined] })
  assert.deepEqual(rs, [{ cost: 300, cleared: true, clearedAt: 300, cycle: 3 }, { cost: 1200 }])
})

test('mergeBuilds: priority keeps its picks, others fall back to their original, then to a free piece', () => {
  const optimized = { a: { Head: 'h1', Hands: 'g1' }, b: { Head: 'h1', Hands: 'g2' }, c: { Head: 'h2', Hands: 'g1' } }
  const original = { a: { Head: 'h0', Hands: 'g0' }, b: { Head: 'h2', Hands: 'g3' }, c: { Head: 'h3', Hands: 'g4' } }
  const { build, lost } = mergeBuilds(['a', 'b', 'c'], optimized, original, (_m, slot, taken) =>
    [slot === 'Head' ? 'hx' : 'gx', 'hy', 'gy'].find(u => !taken.has(u)),
  )
  assert.deepEqual(build.a, { Head: 'h1', Hands: 'g1' })
  // b wanted h1 (a has it); its original h2 is c's pick, taken first -> fallback hx.
  assert.deepEqual(build.b, { Head: 'hx', Hands: 'g2' })
  // c wanted g1 (a has it) -> its original g4.
  assert.deepEqual(build.c, { Head: 'h2', Hands: 'g4' })
  assert.deepEqual(lost.map(l => `${l.member}.${l.slot}`).sort(), ['b.Head', 'c.Hands'])
  const all = Object.values(build).flatMap(s => Object.values(s))
  assert.equal(new Set(all).size, all.length, 'no relic twice')
})

// ------------------------------------------------------------------------- Pure Fiction / Apocalyptic Shadow, error bars

test('scoreTotals: points summed over the nodes against the Starward lines (PF 60k/75k/90k + 99k, AS 6k/7.8k/9.9k + 10.2k)', () => {
  const pf = scoreTotals(
    [
      { points: 30000, downed: 0 },
      { points: 30000, downed: 0 },
      { points: 29999, downed: 0 },
    ],
    'pf',
  )
  assert.equal(pf.points, 89999)
  assert.equal(pf.stars, 2, '1 point short of 90,000')
  assert.equal(pf.prismatic, false)
  assert.deepEqual(pf.margins, [29999, 14999, -1, -9001])
  assert.match(pf.tier, /2 stars, 1 short of 90,000/)
  assert.equal(pf.cost, -89999)
  const pf3 = scoreTotals(
    [
      { points: 33000, downed: 0 },
      { points: 33000, downed: 0 },
      { points: 33000, downed: 0 },
    ],
    'pf',
  )
  assert.equal(pf3.stars, 3)
  assert.equal(pf3.prismatic, true, '99,000 reaches the Prismatic Star')
  assert.ok(pf3.cost < pf.cost, 'more points = lower cost')
  const as = scoreTotals(
    [
      { points: 3400, downed: 0 },
      { points: 3400, downed: 1 },
      { points: 3400, downed: 0 },
    ],
    'as',
  )
  assert.equal(as.points, 10200)
  assert.equal(as.stars, 3)
  assert.equal(as.prismatic, true)
  assert.match(as.tier, /1 downed/)
  assert.equal(
    scoreTotals(
      [
        { points: 3299, downed: 0 },
        { points: 3300, downed: 0 },
        { points: 3300, downed: 0 },
      ],
      'as',
    ).stars,
    2,
    '9,899 < 9,900',
  )
  const failed = scoreTotals(
    [
      { points: NaN, downed: 0 },
      { points: 5000, downed: 0 },
      { points: 5000, downed: 0 },
    ],
    'as',
  )
  assert.equal(failed.cost, Infinity)
  assert.equal(scoreSteps(7800, 'as'), 2)
  assert.equal(scoreSteps(5999, 'as'), 0)
})

test('rankBy with scoreTotals: best assignment maximises summed points, conflicts excluded', () => {
  // Team X scores best on node 0, Y on node 1, Z on node 2; W conflicts with X.
  const pts: Record<string, number[]> = { X: [9, 1, 1], Y: [1, 9, 1], Z: [1, 1, 9], W: [5, 5, 5] }
  const { ranked, unfieldable } = rankBy(
    ['X', 'Y', 'Z', 'W'],
    3,
    (t, n) => ({ points: pts[t][n], downed: 0 }),
    ts => (ts.includes('X') && ts.includes('W') ? ['X and W share a character'] : []),
    ns => scoreTotals(ns, 'pf'),
  )
  assert.equal(unfieldable.length, 2)
  assert.deepEqual(ranked[0].teams, ['X', 'Y', 'Z'])
  assert.equal(ranked[0].totals.points, 27)
  assert.ok(
    ranked.every((a, i) => i === 0 || a.totals.cost >= ranked[i - 1].totals.cost),
    'sorted by cost',
  )
})

test('keepScore: per-node tolerance, and the roster may not lose a Starward step', () => {
  assert.ok(keepScore([29900, 30000], [30000, 30000], 0.005), '100 of 30,000 is within 0.5%')
  assert.ok(!keepScore([29800, 30000], [30000, 30000], 0.005), '200 is not')
  assert.ok(keepScore([3999.5], [4000], 0), 'one point is always tolerated')
  // 30,000 x 3 = 90,000 (3 stars); losing 50 points on one node drops to 2 stars: refused with the mode, allowed without.
  assert.ok(!keepScore([29950, 30000, 30000], [30000, 30000, 30000], 0.005, 'pf'))
  assert.ok(keepScore([29950, 30000, 30000], [30000, 30000, 30000], 0.005))
  assert.ok(keepScore([29950, 30100, 30000], [30000, 30100, 30000], 0.005, 'pf'), 'still above 90,000')
})

const loHi = (b: { lo: number; hi: number }) => [b.lo, b.hi]

test('error bars: the agreed values (CLAUDE.md "Error bars") and the recommendation rule', () => {
  // Bars = hull(misses, random-target 5-95% vs EV), rounded outwards (user 2026-12-09 (c), ledger 143): Phainon n3 misses [0, +1]
  // (sim 10, game 11 / 10) and seeds 8..11 around 10 -> [-2, +1]; Elation n2 misses [-2, 0], every seed 3 = EV -> [-2, 0];
  // The Herta + DHPT n3 (no longer held, user 2026-12-14, ledger 199): the one-recording [-1, +1] and seeds 10..13 around the EV 12
  // (spread-2026-12-14) -> [-2, +1]; on NouSR b258a82 (job as-n3-followups) sim 13: miss -2, seeds 10..14 around the EV 13 -> [-3, +1].
  assert.deepEqual(loHi(errorBar('moc', 'phainon_dhpt_sunday_sparkle', 3)), [-2, 1])
  assert.deepEqual(loHi(errorBar('moc', 'elation', 2)), [-2, 0])
  assert.deepEqual(loHi(errorBar('moc', 'herta_dhpt', 3)), [-3, 1])
  assert.equal(errorBar('moc', 'archer_fuxuan').validated, false)
  // A team without an anchor keeps its own bar on every node (user 2026-12-09): nominal [-1, +1]. The agent's alternative rule
  // (opt-in `nodeSpread: true`, comparisons only) hulls it with the node's anchored spreads (Phainon -2..+1, The Herta + DHPT
  // -3..+1 since spread-2026-12-18) -> [-3, +1] on node 3; node 2's only spread (Elation, 0..0) leaves the nominal bar.
  assert.deepEqual(loHi(errorBar('moc', 'herta_anaxa', 3)), [-1, 1])
  assert.deepEqual(loHi(errorBar('moc', 'herta_anaxa', 1)), [-1, 1])
  assert.deepEqual(loHi(errorBar('moc', 'herta_anaxa', 2, { nodeSpread: true })), [-1, 1])
  assert.deepEqual(
    loHi(errorBar('moc', 'herta_anaxa', 3, { nodeSpread: true })),
    [-3, 1],
    'the opt-in alternative widens by the node spreads',
  )
  // An anchored team off its node: its own bar (Elation [-2, 0] on node 3), unvalidated.
  assert.deepEqual([...loHi(errorBar('moc', 'elation', 3)), errorBar('moc', 'elation', 3).validated], [-2, 0, false])
  assert.match(
    errorBar('moc', 'herta_anaxa', 3, { nodeSpread: true }).note,
    /widened to -3\.\.\+1 by the random-target spread of phainon_dhpt_sunday_sparkle \/ herta_dhpt on node 3/,
  )
  assert.equal(barWidth(errorBar('as', 'elation', 1)), 0.05, 'AS node 1: +-5%')
  assert.equal(barWidth(errorBar('as', 'elation', 2)), 0.1, 'AS node 2: +-10% (anchor -7.6%, ledger 106)')
  // AS node 3 (rec-0023, ledger 211): +-5% validated on the anchor team (miss -0.8%, statue order B -1.8%; spread -0.8%..+1.2%).
  assert.equal(barWidth(errorBar('as', 'phainon_dhpt_sunday_sparkle', 3)), 0.05, 'AS node 3: +-5%')
  assert.equal(
    errorBar('as', 'phainon_dhpt_sunday_sparkle', 3).validated,
    true,
    'AS node 3: Phainon / DHPT / Sunday / Sparkle is the anchor team',
  )
  assert.equal(errorBar('as', 'elation', 3).validated, false, 'AS node 3 on another team: borrowed, not validated')
  assert.match(errorBar('as', 'elation', 3).note, /applied to elation \(anchor team phainon_dhpt_sunday_sparkle\)/)
  assert.equal(barWidth(errorBar('as', 'elation')), 0.1, 'AS without a node: the widest node bar')
  // Review-harsh F-05: the width is the boss's, "validated" only for the team the anchor recorded.
  assert.equal(errorBar('as', 'elation', 1).validated, true, 'AS node 1: Elation is the anchor team')
  assert.equal(errorBar('as', 'herta_anaxa', 1).validated, false, 'AS node 1 on another team: borrowed, not validated')
  assert.equal(barWidth(errorBar('as', 'herta_anaxa', 1)), 0.05, 'AS node 1 on another team: same width')
  assert.match(errorBar('as', 'herta_anaxa', 1).note, /applied to herta_anaxa \(anchor team elation\)/)
  assert.equal(errorBar('as', 'archer_hyacine', 2).validated, true, 'AS node 2: re-anchored on the recording targeting (ledger 106)')
  assert.equal(errorBar('as', 'herta_anaxa', 2).validated, false, 'AS node 2 on another team: borrowed, not validated')
  // PF (user 2026-12-09 (c)): the I1 anchor (PF 2028 n1, Elation): sim 342.16 AV vs game ~290-300 -> points misses +14.1% / +18.0%
  // (342.16 / 300 - 1, 342.16 / 290 - 1), with the nominal +-5% -> [-5%, +18%]; seeds 311.4-386.2 AV -> -11.4%..+9.9% -> [-11.5%, +18%] (ledger 145).
  // On NouSR fdd43c5 (SW LV.999's Technique at every wave entry, ledger 148 / 150): EV 290.13 AV (misses 0.0% / -3.3%, inside
  // [-5%, +18%], bars only widen) but seeds 309.4-386.2 AV -> -24.9%..-6.2% -> [-25%, +18%].
  // On NouSR 07e96c2 (the Grit fix, ledger 153: the 290.13 was an EV artifact): EV 370.43 AV -> misses +23.5% / +27.7% -> [-5%, +28%];
  // seeds 318.3-386.2 AV -> -4.1%..+16.4%, inside -> [-5%, +28%] (the -25% edge came from the artifact's spread, gone with it).
  // On NouSR d726e8d (Punchline / Certified Banger uncapped, ledger 160): EV 319.58 AV, cycle 3 = game -> misses +6.5% / +10.2%,
  // inside [-5%, +28%] (bars only widen); seeds 318.7-386.2 AV -> -17.2%..+0.3% -> [-17.5%, +28%].
  // On merged NouSR 8d566a2 (ledger 198): EV 342.16 AV, cycle 3 -> misses +14.1% / +18.0%, inside [-5%, +28%]; seeds 319.4-386.2 AV
  // -> -11.4%..+7.1% -> [-11.5%, +28%] (the -17.5% edge came from the d726e8d spread and goes with it, as on 07e96c2).
  // On NouSR 3fabff3 (the Concordant Truce at the stage level 85, ledger 224; spread-2026-12-20): EV 325.84 AV -> misses +8.6% / +12.4%,
  // inside; seeds 308.7-386.2 AV -> -15.6%..+5.6% -> [-16%, +28%] (ledger 225).
  assert.deepEqual(loHi(errorBar('pf', 'elation', 1)), [-0.16, 0.28])
  assert.equal(errorBar('pf', 'elation', 1).validated, true, 'PF node 1: Elation is the anchor team')
  assert.equal(errorBar('pf', 'elation').validated, false, 'PF without a node: not validated')
  assert.equal(errorBar('pf', 'elation', 3).validated, false, 'off its node')
  assert.deepEqual(loHi(errorBar('pf', 'herta_dhpt', 1)), [-0.05, 0.05], 'another team on PF node 1: its own nominal bar (user 2026-12-09)')
  assert.deepEqual(
    [...loHi(errorBar('pf', 'herta_dhpt', 2)), errorBar('pf', 'herta_dhpt', 2).validated],
    [-0.05, 0.05, false],
    'PF node 2: nominal',
  )
  assert.equal(PF_PRICE_BAR, 0.05, "the optimizer's PF price keeps the nominal width (user decision 2026-12-09 (a))")
})

test("roundOut / hull / spreadInBarUnits: the spread rule's arithmetic", () => {
  assert.deepEqual(roundOut([-1.2, 1.55], 'cycles'), [-2, 2])
  assert.deepEqual(roundOut([-1, 2], 'cycles'), [-1, 2], 'whole cycles stay')
  assert.deepEqual(roundOut([-0.0763, 0.1793], 'relative'), [-0.08, 0.18])
  assert.deepEqual(roundOut([-0.05, 0.18 + 1e-12], 'relative'), [-0.05, 0.18], 'a float hair past a step adds none')
  assert.deepEqual(hull([0, 1], [-2, 1], [-1, 0]), [-2, 1])
  // Cycles: seed - EV. Seeds 10 x2, 11 x4, 12 x3, 13 x1 around EV 11: p5 at x = 0.45 -> 10 - 11 = -1; p95 at x = 8.55 -> 12.55 - 11.
  const c = spreadInBarUnits('cycles', 11, [10, 10, 11, 11, 11, 11, 12, 12, 12, 13])
  assert.equal(c[0], -1)
  assert.ok(Math.abs(c[1] - 1.55) < 1e-12)
  // PF clear AV as uncapped points: EV / seed - 1. Seeds 300 and 400 around EV 360: 360 / 400 - 1 = -10%, 360 / 300 - 1 = +20%;
  // p5 = -0.1 + 0.05 x 0.3 = -8.5%, p95 = -0.1 + 0.95 x 0.3 = +18.5%.
  const p = spreadInBarUnits('pf-clear-av', 360, [300, 400])
  assert.ok(Math.abs(p[0] - -0.085) < 1e-12 && Math.abs(p[1] - 0.185) < 1e-12)
  const r = spreadInBarUnits('relative', 3766, [3740, 3766]) // p5 = 3,741.3 / 3,766 - 1
  assert.ok(Math.abs(r[0] - (3741.3 / 3766 - 1)) < 1e-12 && Math.abs(r[1] - (3764.7 / 3766 - 1)) < 1e-12)
  assert.throws(() => spreadInBarUnits('cycles', 11, [10, null]), /not cleared/)
  assert.throws(() => spreadInBarUnits('cycles', NaN, [10]), /no value/)
})

/** A node of a roster change (objective.ts NodeChange). */
const nc = (
  node: number,
  fromTeam: string,
  toTeam: string,
  from: number,
  to: number,
  o: { swapped?: boolean; relics?: boolean } = {},
): NodeChange => ({ node, fromTeam, toTeam, from, to, swapped: o.swapped ?? fromTeam !== toTeam, relics: o.relics ?? false })

test('verdict: one swapped node must beat its own bar (MoC cycles; PF / AS relative to that node)', () => {
  // AS node 1 (5%): a swap carries both teams' bars, sqrt((5% x 3,240)^2 + (5% x 3,000)^2) / 3,000 = 7.36%: +8% passes; on node 2
  // (10% each: 14.7%) it does not.
  assert.equal(verdict('as', [nc(1, 'archer_fuxuan', 'herta_anaxa', 3000, 3240)]).recommend, true)
  assert.ok(Math.abs(verdict('as', [nc(1, 'archer_fuxuan', 'herta_anaxa', 3000, 3240)]).bar - Math.hypot(162, 150) / 3000) < 1e-12)
  assert.equal(verdict('as', [nc(2, 'archer_fuxuan', 'herta_anaxa', 3000, 3240)]).recommend, false)
  // MoC: the outgoing and incoming bars in quadrature. Node 3: herta_anaxa (no anchor: nominal 1) and Phainon [-2, +1] (misses
  // [0, +1], seeds 8..11 around 10; half-width 2): sqrt(1 + 4) = 2.24; 2 cycles saved do not pass (they did with the bars before the
  // spread rule, sqrt(1 + 1) = 1.41), 3 do. Elation on its node 2 (no spread there): sqrt(1 + 4) = 2.24.
  assert.ok(Math.abs(verdict('moc', [nc(3, 'herta_anaxa', 'phainon_dhpt_sunday_sparkle', 9, 8)]).bar - Math.sqrt(5)) < 1e-12)
  assert.equal(verdict('moc', [nc(3, 'herta_anaxa', 'phainon_dhpt_sunday_sparkle', 9, 7)]).recommend, false)
  assert.equal(verdict('moc', [nc(3, 'herta_anaxa', 'phainon_dhpt_sunday_sparkle', 9, 6)]).recommend, true)
  assert.equal(verdict('moc', [nc(2, 'herta_anaxa', 'elation', 4, 2)]).recommend, false)
  assert.equal(verdict('moc', [nc(2, 'herta_anaxa', 'elation', 4, 1)]).recommend, true)
  assert.match(verdict('pf', [nc(1, 'a', 'elation', 30000, 34000)]).text, /unvalidated/)
  // PF node 1: Elation's anchored bar [-17.5%, +28%] (28%; ledger 153, 160) in, the unanchored team's nominal 5% out: sqrt((0.28 x 34,000)^2 +
  // (0.05 x 30,000)^2) / 30,000 = 32.1%: +13.3% does not pass (with the nominal 5% each: 7.6%, it did); on node 2 (no PF anchor) a
  // swap between two unanchored teams keeps 5% each: 7.6%.
  assert.ok(Math.abs(verdict('pf', [nc(1, 'a', 'elation', 30000, 34000)]).bar - Math.hypot(0.28 * 34000, 0.05 * 30000) / 30000) < 1e-12)
  assert.equal(verdict('pf', [nc(1, 'a', 'elation', 30000, 34000)]).recommend, false)
  assert.ok(Math.abs(verdict('pf', [nc(2, 'a', 'b', 30000, 34000)]).bar - (0.05 * Math.hypot(34000, 30000)) / 30000) < 1e-12)
  assert.equal(verdict('pf', [nc(2, 'a', 'b', 30000, 34000)]).recommend, true)
  assert.equal(verdict('pf', [nc(1, 'elation', 'elation', 30000, 30000)]).rule, 'none', 'nothing changed')
  // A setting change on the same team is a swap (it carries the bar), not a relic move.
  assert.equal(verdict('as', [nc(1, 'elation', 'elation', 3000, 3100, { swapped: true })]).rule, 'bar')
  assert.ok(
    Math.abs(verdict('as', [nc(1, 'elation', 'elation', 3000, 3100, { swapped: true })]).bar - (0.05 * 3100) / 3000) < 1e-12,
    'one team: its bar once',
  )
})

// User decision 2026-12-06 (F-06): the bars of several changed nodes combine in quadrature.
test('verdict: two and three swapped nodes combine their bars in quadrature (F-06)', () => {
  // MoC, three swapped unanchored nodes: six nominal bars of 1 cycle (outgoing + incoming per node; teams without an anchor keep
  // their own bar, user 2026-12-09): sqrt(6) = 2.45: 3 cycles saved pass, 2 do not (incoming bars alone, sqrt(3) = 1.73, would
  // pass 2; a summed bar, 6, would refuse 3).
  const three = verdict('moc', [nc(1, 'a', 'b', 4, 3), nc(2, 'c', 'd', 4, 3), nc(3, 'e', 'f', 4, 3)])
  assert.ok(Math.abs(three.bar - Math.sqrt(6)) < 1e-12)
  assert.deepEqual([three.gain, three.recommend], [3, true])
  assert.equal(verdict('moc', [nc(1, 'a', 'b', 4, 3), nc(2, 'c', 'd', 4, 3), nc(3, 'e', 'f', 4, 4)]).recommend, false)
  // MoC, two nodes: nominal -> Elation n2 (1, 2) and nominal -> Phainon n3 (1, 2): sqrt(1 + 4 + 1 + 4) = 3.16; 4 saved pass,
  // 3 do not.
  assert.ok(
    Math.abs(verdict('moc', [nc(2, 'a', 'elation', 4, 2), nc(3, 'b', 'phainon_dhpt_sunday_sparkle', 9, 8)]).bar - Math.sqrt(10)) < 1e-12,
  )
  assert.equal(verdict('moc', [nc(2, 'a', 'elation', 4, 2), nc(3, 'b', 'phainon_dhpt_sunday_sparkle', 9, 7)]).recommend, true)
  assert.equal(verdict('moc', [nc(2, 'a', 'elation', 4, 2), nc(3, 'b', 'phainon_dhpt_sunday_sparkle', 9, 8)]).recommend, false)
  // AS, two swapped nodes (5% and 10%), each 3,000 -> 3,300: gain 10% of the changed nodes; bar
  // sqrt(165^2 + 150^2 + 330^2 + 300^2) / 6,000 = 8.31%: passes. At 3,210 each (+7%, bar 8.19%) it does not (the widest single
  // term, 5.35%, would pass it).
  const as2 = verdict('as', [nc(1, 'a', 'b', 3000, 3300), nc(2, 'c', 'd', 3000, 3300), nc(3, 'e', 'e', 5000, 5000)])
  assert.ok(Math.abs(as2.gain - 0.1) < 1e-12)
  assert.ok(Math.abs(as2.bar - Math.hypot(165, 150, 330, 300) / 6000) < 1e-12)
  assert.equal(as2.recommend, true)
  assert.equal(verdict('as', [nc(1, 'a', 'b', 3000, 3210), nc(2, 'c', 'd', 3000, 3210), nc(3, 'e', 'e', 5000, 5000)]).recommend, false)
})

// User decision 2026-12-06 (F-07): PF / AS gains relative to the changed nodes; relic moves in unchanged teams by the noise rule.
test('verdict: node-relative gains; relic moves inside unchanged teams are judged by the noise rule, not the bar (F-07)', () => {
  // PF: a swap on node 2 only (no PF anchor there), +800 on 10,000: 8% of that node beats its bar (both teams at 5%:
  // sqrt(540^2 + 500^2) / 10,000 = 7.36%); relative to the 60,000 roster total the gain would read 1.3%.
  const one = verdict('pf', [nc(1, 'c', 'c', 20000, 20000), nc(2, 'a', 'b', 10000, 10800), nc(3, 'd', 'd', 30000, 30000)])
  assert.ok(Math.abs(one.gain - 0.08) < 1e-12)
  assert.equal(one.recommend, true)
  // Relic moves only (same teams, same settings): no level bar; the benefit check's noise rule already kept only real gains.
  const relics = verdict('moc', [nc(2, 'elation', 'elation', 3, 2, { relics: true })])
  assert.deepEqual([relics.rule, relics.bar, relics.recommend], ['noise', 0, true])
  assert.match(relics.text, /noise rule/)
  assert.equal(
    verdict('as', [nc(1, 'elation', 'elation', 3000, 3010, { relics: true })]).recommend,
    true,
    '+0.3% kept by the noise rule counts',
  )
  assert.equal(verdict('moc', [nc(1, 'archer_robin', 'archer_robin', 2, 2, { relics: true })]).recommend, false, 'no cycle saved')
  // Mixed: the bar comes from the swapped node only; the relic node's gain counts in the gain.
  const mixed = verdict('moc', [nc(1, 'archer_robin', 'archer_robin', 3, 1, { relics: true }), nc(2, 'herta_anaxa', 'elation', 4, 3)])
  assert.deepEqual([mixed.rule, mixed.gain, mixed.recommend], ['bar', 3, true])
  assert.ok(Math.abs(mixed.bar - Math.sqrt(5)) < 1e-12, 'herta_anaxa (1) out, Elation (2) in')
})

test('rosterRange: node bars centred and combined in quadrature (F-06), MoC rounded outwards and never below 0', () => {
  // Three unanchored MoC teams at 5 game cycles, nominal bars (half-width 1): 15 +- sqrt(3) = 15 +- 1.73 -> 13..17 (summed bars:
  // 12..18).
  assert.deepEqual(rosterRange('moc', ['a', 'b', 'c'], [5, 5, 5]), [13, 17])
  assert.deepEqual(rosterRange('moc', ['a', 'b'], [5, 5]), [8, 12], 'nodes 1 and 2 only: 10 +- sqrt(2) = 8.59..11.41, rounded outwards')
  // Phainon n1 [-2, +1] (its bar off its node; no spread on node 1) at 5 and Elation n2 [-2, 0] at 1: centre 5 - 0.5 + 1 - 1 = 4.5,
  // half-widths 1.5 and 1 -> 4.5 +- 1.80 = 2.70..6.30; the floor max(0, 5 - 2) + max(0, 1 - 2) = 3 -> 3..7.
  assert.deepEqual(rosterRange('moc', ['phainon_dhpt_sunday_sparkle', 'elation'], [5, 1]), [3, 7])
  assert.deepEqual(rosterRange('moc', ['elation', 'elation'], [0, 0]), [0, 0], 'no negative cycles')
  // AS node 1 +-5% of 3,000 (150), node 2 +-10% of 4,000 (400): 7,000 +- 427.2 (summed: 6,450..7,550).
  const [lo, hi] = rosterRange('as', ['a', 'b'], [3000, 4000])
  assert.ok(Math.abs(lo - (7000 - Math.hypot(150, 400))) < 1e-6 && Math.abs(hi - (7000 + Math.hypot(150, 400))) < 1e-6)
})
test('PF uncapped points: max x limitAV / clearedAt when cleared, the points otherwise, continuous at the limit (user 2026-12-06)', () => {
  const limitAV = cycleEndAV(4) // 450: PF's 4 cycles (read from the stage in sim.ts)
  assert.equal(limitAV, 450)
  assert.equal(uncappedPoints({ points: 40000, max: 40000, cleared: true, clearedAt: 450, limitAV }), 40000)
  assert.equal(uncappedPoints({ points: 40000, max: 40000, cleared: true, clearedAt: 225, limitAV }), 80000)
  assert.ok(Math.abs(uncappedPoints({ points: 40000, max: 40000, cleared: true, clearedAt: 449.999, limitAV }) - 40000) < 0.1)
  assert.equal(uncappedPoints({ points: 31200, max: 40000, cleared: false, limitAV }), 31200)
  // AS-like data without a limit or max: unchanged
  assert.equal(uncappedPoints({ points: 3400, cleared: true, clearedAt: 300 }), 3400)
})

test('PF expected points under the error bar: E over U[-b, b] of min(max, uncapped x (1 + e))', () => {
  const closed = (u: number, M: number, b: number) => {
    if (u * (1 + b) <= M) return u
    if (u * (1 - b) >= M) return M
    const e = M / u - 1
    return (u * (e - -b + (e * e - b * b) / 2) + M * (b - e)) / (2 * b)
  }
  for (const u of [20000, 38000, 39500, 40000, 41000, 42000, 60000]) {
    assert.ok(
      Math.abs(expectedPoints(u, 40000, 0.05) - closed(u, 40000, 0.05)) < 1e-3,
      `u=${u}: ${expectedPoints(u, 40000, 0.05)} vs ${closed(u, 40000, 0.05)}`,
    )
  }
  assert.ok(Math.abs(expectedPoints(30000, 40000, 0.05) - 30000) < 1e-6) // far below the cap: the points
  assert.ok(expectedPoints(40000, 40000, 0.05) < 40000 - 400) // at the cap: short half the time
  assert.ok(Math.abs(expectedPoints(40000, 40000, 0.05) - 39500) < 1e-3) // exactly 40,000 x (1 - b/4)
  assert.equal(expectedPoints(42200, 40000, 0.05), 40000) // margin above the cap: back to the max
  assert.ok(expectedPoints(41000, 40000, 0.05) > expectedPoints(40000, 40000, 0.05)) // monotone in headroom
})

test('pfPoints switch and --pf-score parsing', () => {
  const o = { points: 40000, max: 40000, cleared: true, clearedAt: 300, limitAV: 450 }
  assert.equal(pfPoints(o, 'capped', 0.05), 40000)
  assert.equal(pfPoints(o, 'uncapped', 0.05), 60000)
  assert.equal(pfPoints(o, 'expected', 0.05), 40000)
  assert.ok(Math.abs(pfPoints({ ...o, clearedAt: 450 }, 'expected', 0.05) - 39500) < 1e-3)
  assert.equal(pfScoreOf(undefined, 'expected'), 'expected')
  assert.equal(pfScoreOf('uncapped', 'expected'), 'uncapped')
  assert.throws(() => pfScoreOf('raw', 'expected'))
})

test('MoC plain AV to clear (--moc-score av): no over-limit, downed or cycle penalties; a non-clear keeps its penalty', () => {
  // Cleared at 1,234.5 AV over the stage limit with 2 allies down: stageCost adds 5,000 + 2 x 2,000; plain AV does not.
  const o = cleared(1234.5, { withinLimit: false, downed: 2 })
  assert.equal(stageCost(o, CAP), 1234.5 + PENALTY.OVER_LIMIT + 2 * PENALTY.PER_DOWNED)
  assert.equal(plainAvCost(o, CAP), 1234.5)
  // Continuous across a cycle boundary: 249.9 vs 250.1 AV differ by 0.2 (the cycles roster cost would jump by OVER_TARGET).
  assert.ok(Math.abs(plainAvCost(cleared(250.1), CAP) - plainAvCost(cleared(249.9), CAP) - 0.2) < 1e-9)
  // Not cleared: cap + 1,000 + 10,000 x share left (half of wave 2 left = 25% of the stage), downed still not added.
  const nc = notCleared(1, 500, { downed: 1 })
  assert.equal(plainAvCost(nc, CAP), CAP + PENALTY.NOT_CLEARED + PENALTY.NOT_CLEARED_PER_HP * 0.25)
  assert.ok(plainAvCost(nc, CAP) > plainAvCost(cleared(CAP), CAP))
  assert.equal(mocScoreOf(undefined, 'av'), 'av')
  assert.equal(mocScoreOf('cycles', 'av'), 'cycles')
  assert.throws(() => mocScoreOf('penalised', 'av'))
})

// Review F-04 / F-05 / F-33: a MoC bar must contain its own anchor's miss, read from the stored anchor result (run.cjs output).
test('MoC error bars contain every anchor miss; the stored anchor results still give the sim cycle the bar was set from', () => {
  for (const a of MOC_ANCHORS) {
    const r = JSON.parse(readFileSync(join(import.meta.dirname, '../nousr', `${a.scenario}.result.json`), 'utf8').replace(/^﻿/, '')) as {
      runs: Array<{ team: string; stage: { clear_cycle?: number } }>
    }
    const run = r.runs.find(x => x.team === a.team)
    assert.ok(run, `${a.scenario}: no run of team ${a.team}`)
    assert.equal(run.stage.clear_cycle, a.sim, `${a.scenario}: the stored sim cycle moved; review the ${a.team} bar`)
    if (a.frozen) {
      // A held bar: the anchor must be a declared known failure (anchors/run.mjs), and the bar is not checked against the miss.
      const f = JSON.parse(readFileSync(join(import.meta.dirname, '../validation/anchors', `${a.anchor}.json`), 'utf8')) as {
        known_failure?: unknown
      }
      assert.ok(f.known_failure, `${a.anchor}: MOC_ANCHORS ${a.team} is frozen but the anchor has no known_failure`)
      continue
    }
    const b = errorBar('moc', a.team, a.node)
    assert.ok(b.validated, `${a.team} is validated on its anchored node`)
    for (const g of a.game) assert.ok(b.lo <= g - a.sim && g - a.sim <= b.hi, `${a.team}: miss ${g - a.sim} outside [${b.lo}, ${b.hi}]`)
    for (const g of a.game)
      assert.ok(a.fromMisses[0] <= g - a.sim && g - a.sim <= a.fromMisses[1], `${a.team}: miss ${g - a.sim} outside fromMisses`)
    // Off its node (node 1: no anchor, no spread there) the same numbers, flagged unvalidated (one node's anchor does not
    // validate another boss).
    const other = errorBar('moc', a.team, a.node === 1 ? 2 : 1)
    assert.deepEqual([other.lo, other.hi, other.validated], [b.lo, b.hi, false])
  }
  // Exact team ids, not a pattern: a future Elation variant does not inherit the anchored bar.
  assert.equal(errorBar('moc', 'elation_gepard', 2).validated, false)
  assert.deepEqual([errorBar('moc', 'elation_gepard', 2).lo, errorBar('moc', 'elation_gepard', 2).hi], [-1, 1])
})

// User decision 2026-12-09 (c), ledger 143: every bar contains its anchor's random-target 5-95% range, and the `spread` literals
// are the newest stored spread file's (framework/validation/anchors/spread/spread-<date>.json, run.mjs --spread --write). On a
// mismatch the message gives the literal to paste (the file is the source; review the bar and add a ledger row).
interface StoredSpread {
  nousr: { commit: string }
  anchors: Array<{ id: string; observed: number | number[]; spread: { ev: number | null }; seeds: Array<{ value: number | null }> }>
}
function newestSpread(): { file: string; doc: StoredSpread } {
  const dir = join(import.meta.dirname, '../validation/anchors/spread')
  const files = readdirSync(dir)
    .filter(f => /^spread-\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort()
  assert.ok(files.length, 'no stored spread file: run node framework/validation/anchors/run.mjs --spread --write')
  const file = files[files.length - 1]
  return { file, doc: JSON.parse(readFileSync(join(dir, file), 'utf8')) as StoredSpread }
}

test('bars from the stored random-target spread: literals match the newest spread file; each bar holds its misses and its spread', () => {
  const { file, doc } = newestSpread()
  const entry = (id: string) => {
    const e = doc.anchors.find(x => x.id === id)
    assert.ok(e, `${file} has no anchor ${id}`)
    assert.ok(e.spread.ev !== null, `${id}: no EV value in ${file}`)
    return { ev: e.spread.ev, seeds: e.seeds.map(s => s.value), observed: [e.observed].flat() }
  }
  const same = (got: readonly number[], want: readonly number[], what: string) =>
    assert.ok(
      Math.abs(got[0] - want[0]) < 1e-12 && Math.abs(got[1] - want[1]) < 1e-12,
      `${what}: literal [${want.join(', ')}] but ${file} gives spread: [${got.join(', ')}]`,
    )
  const holds = (bar: { lo: number; hi: number }, x: readonly number[], what: string) =>
    assert.ok(bar.lo <= x[0] + 1e-12 && x[1] <= bar.hi + 1e-12, `${what}: [${x.join(', ')}] outside the bar [${bar.lo}, ${bar.hi}]`)
  for (const a of MOC_ANCHORS) {
    const e = entry(a.anchor)
    assert.equal(e.ev, a.sim, `${a.anchor}: the spread's EV cycle is not MOC_ANCHORS sim ${a.sim} (rerun run.mjs --spread --write)`)
    if (a.frozen) continue // bar held by the user: its literals are the last values it was set from (MOC_ANCHORS `frozen`)
    same(spreadInBarUnits('cycles', e.ev, e.seeds), a.spread, `MOC_ANCHORS ${a.team}`)
    const b = errorBar('moc', a.team, a.node)
    assert.deepEqual(loHi(b), roundOut(hull(a.fromMisses, a.spread), 'cycles'), `${a.team}: bar = hull(misses, spread) rounded out`)
    holds(b, a.spread, `${a.team} spread`)
    holds(b, a.fromMisses, `${a.team} misses`)
  }
  for (const [node, s] of Object.entries(AS_SPREADS)) {
    const e = entry(s.anchor)
    same(spreadInBarUnits('relative', e.ev, e.seeds), s.spread, `AS_SPREADS[${node}]`)
    const b = asNodeBar(Number(node))
    holds(b, s.spread, `AS node ${node} spread`)
    holds(b, [AS_NODE_BARS[Number(node)].lo, AS_NODE_BARS[Number(node)].hi], `AS node ${node}: only widens`)
    // The miss in the bar's convention (game = sim x (1 + e)): node 1 3,747 / 3,766 - 1 = -0.5%; node 2 3,293 / 3,042 - 1 = +8.3%.
    for (const o of e.observed) holds(b, [o / e.ev - 1, o / e.ev - 1], `AS node ${node} miss`)
  }
  for (const a of PF_ANCHORS) {
    const e = entry(a.anchor)
    assert.ok(Math.abs(e.ev - a.sim) < 1e-9, `${a.anchor}: the spread's EV ${a.quantity} ${e.ev} is not PF_ANCHORS sim ${a.sim}`)
    assert.deepEqual(e.observed, [...a.game], `${a.anchor}: game values`)
    same(spreadInBarUnits(a.quantity === 'points' ? 'relative' : 'pf-clear-av', e.ev, e.seeds), a.spread, `PF_ANCHORS ${a.team}`)
    const b = errorBar('pf', a.team, a.node)
    assert.deepEqual(loHi(b), roundOut(hull(a.fromMisses, a.spread), 'relative'))
    // Misses on uncapped points (game = sim x (1 + e)): a clear AV gives sim AV / game AV - 1 (342.16 / 300 - 1 = +14.1%,
    // 342.16 / 290 - 1 = +18.0%); a points anchor game / sim - 1 (25,800 / 25,680 - 1 = +0.47%); inside fromMisses.
    for (const g of a.game) {
      const miss = a.quantity === 'points' ? g / a.sim - 1 : a.sim / g - 1
      holds({ lo: a.fromMisses[0], hi: a.fromMisses[1] }, [miss, miss], `${a.team} PF miss vs ${g}`)
    }
    holds(b, a.spread, `${a.team} PF spread`)
  }
})

// AGENTS.md V4: a bar contains the gap_bound of every anchor it cites. The MoC anchors' bounds are sim - game; the bar is game - sim.
test('MoC bars contain the gap_bound of the anchor files they cite (V4)', () => {
  for (const a of MOC_ANCHORS) {
    const f = JSON.parse(readFileSync(join(import.meta.dirname, '../validation/anchors', `${a.anchor}.json`), 'utf8')) as {
      status: string
      gap_bound?: [number, number] | null
    }
    if (f.status !== 'gap' || !f.gap_bound) continue
    const b = errorBar('moc', a.team, a.node)
    assert.ok(
      b.lo <= -f.gap_bound[1] && -f.gap_bound[0] <= b.hi,
      `${a.anchor}: gap_bound (sim - game) [${f.gap_bound.join(', ')}] not inside the bar [${b.lo}, ${b.hi}] (game - sim)`,
    )
  }
})

// Review PV-2: a setting switched after the baseline was ranked (step 2) is a change that carries the bar, not a relic-only move.
test('nodeChanges: settings compared with the step-1 settings of the baseline; a same-team setting switch is a swap', () => {
  const ch = nodeChanges({
    fromTeams: ['archer_robin', 'elation', 'herta_dhpt'],
    toTeams: ['archer_robin', 'elation', 'herta_dhpt'],
    fromSettings: ['policy=base', 'pearl.technique_target=sw', 'policy=base'],
    toSettings: ['policy=j1', 'pearl.technique_target=sw', 'policy=base'],
    from: [4, 2, 11],
    to: [3, 2, 11],
    relics: [false, true, false],
  })
  assert.deepEqual(
    ch.map(c => c.swapped),
    [true, false, false],
  )
  assert.deepEqual(
    ch.map(c => c.node),
    [1, 2, 3],
  )
  // The setting switch is judged by the bar (rule 'bar'), the relic-only node by the noise rule.
  const v = verdict('moc', ch)
  assert.equal(v.rule, 'bar')
  assert.ok(v.bar > 0)
  // Without the switch only relics moved: the noise rule, no bar.
  const same = nodeChanges({
    fromTeams: ['a', 'b', 'c'],
    toTeams: ['a', 'b', 'c'],
    fromSettings: ['', '', ''],
    toSettings: ['', '', ''],
    from: [4, 2, 11],
    to: [3, 2, 11],
    relics: [true, false, false],
  })
  assert.equal(verdict('moc', same).rule, 'noise')
  // A team change is a swap whatever the settings.
  assert.equal(
    nodeChanges({ fromTeams: ['a'], toTeams: ['b'], fromSettings: ['x'], toSettings: ['x'], from: [1], to: [1], relics: [false] })[0]
      .swapped,
    true,
  )
})

// Review-harsh F-30: the Starward lines are copied here, in NouSR's mode.ts STARWARD and in the node-3 stage files; NouSR's
// starward.test.ts pins STARWARD to the files, this pins SCORE_STARWARD to them, so a new period's lines cannot drift in silence.
test('SCORE_STARWARD equals the node-3 stage files of NouSR (score_targets, score_targets_special)', () => {
  const dir = join(import.meta.dirname, '../../tools/nousr/data/stages')
  const files = readdirSync(dir).filter(f => /^(pf|as)-.*-node3\.json$/.test(f))
  assert.ok(files.some(f => f.startsWith('pf-')) && files.some(f => f.startsWith('as-')), 'node-3 files of both modes')
  for (const f of files) {
    const mode = f.slice(0, 2) as 'pf' | 'as'
    const block = JSON.parse(readFileSync(join(dir, f), 'utf8').replace(/^﻿/, ''))[mode] as {
      score_targets: { value: number }[]
      score_targets_special: { value: number }[]
    }
    assert.deepEqual(
      block.score_targets.map(t => t.value),
      [...SCORE_STARWARD[mode].lines],
      `${f}: lines`,
    )
    assert.deepEqual(
      block.score_targets_special.map(t => t.value),
      [SCORE_STARWARD[mode].prismatic],
      `${f}: Prismatic`,
    )
  }
})
