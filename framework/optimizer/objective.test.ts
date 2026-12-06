// node --test objective.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  barWidth, bestPerRoster, cycleEndAV, cycleGap, cycleOfAV, errorBar, gameCycles, keepScore, keepWithin, mergeBuilds, OVER_TARGET, PENALTY, rankAssignments,
  rankBy, remainingShare, plainAvCost, mocScoreOf, uncappedPoints, expectedPoints, pfPoints, pfScoreOf, rosterRange, rosterTotals, scoreSteps, scoreTotals, stageCost, STARWARD, verdict, type NodeResult, type StageOutcome,
} from './objective.ts'

const cleared = (at: number, extra: Partial<StageOutcome> = {}): StageOutcome => ({
  cleared: true, clearedAt: at, cycle: at <= 150 ? 1 : Math.ceil((at - 150) / 100) + 1, withinLimit: true, overkill: 0,
  waves: 2, wavesCleared: 2, waveHp: [{ left: 0, max: 1000 }, { left: 0, max: 1000 }], downed: 0, ...extra,
})
const notCleared = (wavesCleared: number, leftInWave: number, extra: Partial<StageOutcome> = {}): StageOutcome => ({
  cleared: false, withinLimit: false, overkill: 0, waves: 2, wavesCleared,
  waveHp: wavesCleared === 0 ? [{ left: leftInWave, max: 1000 }, { left: 0, max: 0 }] : [{ left: 0, max: 1000 }, { left: leftInWave, max: 1000 }],
  downed: 0, ...extra,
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
  const plain = stageCost(cleared(300), CAP), over = stageCost(cleared(300, { overkill: 500 }), CAP)
  assert.ok(over < plain, 'more overkill at the same clear AV is (slightly) better')
  assert.ok(plain - over <= PENALTY.TIE_BREAK_AV + 1e-12)
  assert.ok(stageCost(cleared(300, { overkill: 1e9 }), CAP) > stageCost(cleared(299.85), CAP), 'tie-break never beats a clear 0.15 AV earlier')
})

test('stageCost: any clear beats any non-clear; among non-clears more progress is better', () => {
  assert.ok(stageCost(cleared(CAP), CAP) < stageCost(notCleared(1, 1), CAP))
  assert.ok(stageCost(notCleared(1, 100), CAP) < stageCost(notCleared(1, 900), CAP))
  assert.ok(stageCost(notCleared(1, 999), CAP) < stageCost(notCleared(0, 1), CAP))
  assert.equal(remainingShare(notCleared(1, 500)), 0.25)
  assert.equal(remainingShare(notCleared(0, 1000)), 1, 'an unreached wave counts as all left')
  // A cleared wave counts 0 whatever HP its report shows (e.g. a summon left behind when the wave ended).
  assert.equal(remainingShare({ ...notCleared(1, 500), waveHp: [{ left: 300, max: 1000 }, { left: 500, max: 1000 }] }), 0.25)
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
  const ns = [{ clearedAt: 302, cycle: 3 }, { clearedAt: 369, cycle: 4 }, { clearedAt: 195, cycle: 2 }]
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
  const a = rosterTotals([node(351), node(549), node(749)]), b = rosterTotals([node(380), node(380), node(760)])
  assert.equal(a.cycles, 13); assert.equal(b.cycles, 13)
  assert.equal(a.gap, 1); assert.equal(b.gap, 10)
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
  assert.deepEqual(rankAssignments(['A', 'B', 'C', 'D'], 3, result, conflicts, { only: ['B', 'A', 'C'] }).ranked.map(a => [...a.teams].sort().join('')),
    Array(6).fill('ABC'))
})

test('rankAssignments: the cycle target beats a lower AV sum', () => {
  // P: 351 + 450 + 550 = 1351 AV but 13 cycles; Q: 1050 + 150 + 150 = 1350... make Q 12 cycles with far more AV.
  const av: Record<string, number[]> = { P: [351, 351, 351], Q: [1050, 1050, 1050], R: [450, 150, 150], S: [550, 550, 550] }
  const { ranked } = rankAssignments(['P', 'Q', 'R', 'S'], 3, (t, n) => node(av[t][n]), () => [], { only: ['P', 'R', 'S'] })
  // P(4) + R + S(5) in NouSR cycles: R on node 1 or 2 gives cycle 1 -> game 3 + 0 + 4 = 7.
  assert.equal(ranked[0].totals.cycles, 7)
  assert.notEqual(ranked[0].teams[0], 'R')
  const withQ = rankAssignments(['P', 'Q', 'R', 'S'], 3, (t, n) => node(av[t][n]), () => [], { only: ['Q', 'R', 'S'] }).ranked[0]
  assert.equal(withQ.totals.cycles, 9 + 0 + 4)
  assert.ok(withQ.totals.cost - ranked[0].totals.cost > OVER_TARGET)
})

test('cycleOfAV: boundaries at 150, 250, 350', () => {
  assert.deepEqual([1, 150, 150.01, 250, 250.01, 350].map(x => cycleOfAV(x)), [1, 1, 2, 2, 3, 3])
})

test('keepWithin: relative tolerance per run, no later cycle, and the roster gap may not grow', () => {
  assert.ok(keepWithin([300.5], [300], 0.005), '0.5 AV of 300 is within 0.5%')
  assert.ok(!keepWithin([302], [300], 0.005), '2 AV is not')
  assert.ok(keepWithin([300.08], [300], 0), 'the tie-break is always tolerated')
  assert.ok(!keepWithin([250.5], [249.5], 0.01), 'a later cycle is refused even within the tolerance')
  // Roster game 3 + 4 + 6 = 13 > 12: node 1 at 351 is 1 AV from cycle 3. Losing 0.5 AV there grows the gap: refused with a
  // target, allowed without; losing it on node 3 (not the nearest) is fine.
  assert.ok(!keepWithin([351.5, 549, 749], [351, 549, 749], 0.005, 12))
  assert.ok(keepWithin([351.5, 549, 749], [351, 549, 749], 0.005))
  assert.ok(keepWithin([351, 549, 749.5], [351, 549, 749], 0.005, 12))
  // Under the target (game 3 + 3 + 4 = 10) the gap does not matter.
  assert.ok(keepWithin([351.5, 449, 549], [351, 449, 549], 0.005, 12))
})

test('mergeBuilds: priority keeps its picks, others fall back to their original, then to a free piece', () => {
  const optimized = { a: { Head: 'h1', Hands: 'g1' }, b: { Head: 'h1', Hands: 'g2' }, c: { Head: 'h2', Hands: 'g1' } }
  const original = { a: { Head: 'h0', Hands: 'g0' }, b: { Head: 'h2', Hands: 'g3' }, c: { Head: 'h3', Hands: 'g4' } }
  const { build, lost } = mergeBuilds(['a', 'b', 'c'], optimized, original, (_m, slot, taken) => [slot === 'Head' ? 'hx' : 'gx', 'hy', 'gy'].find(u => !taken.has(u)))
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
  const pf = scoreTotals([{ points: 30000, downed: 0 }, { points: 30000, downed: 0 }, { points: 29999, downed: 0 }], 'pf')
  assert.equal(pf.points, 89999)
  assert.equal(pf.stars, 2, '1 point short of 90,000')
  assert.equal(pf.prismatic, false)
  assert.deepEqual(pf.margins, [29999, 14999, -1, -9001])
  assert.match(pf.tier, /2 stars, 1 short of 90,000/)
  assert.equal(pf.cost, -89999)
  const pf3 = scoreTotals([{ points: 33000, downed: 0 }, { points: 33000, downed: 0 }, { points: 33000, downed: 0 }], 'pf')
  assert.equal(pf3.stars, 3); assert.equal(pf3.prismatic, true, '99,000 reaches the Prismatic Star')
  assert.ok(pf3.cost < pf.cost, 'more points = lower cost')
  const as = scoreTotals([{ points: 3400, downed: 0 }, { points: 3400, downed: 1 }, { points: 3400, downed: 0 }], 'as')
  assert.equal(as.points, 10200); assert.equal(as.stars, 3); assert.equal(as.prismatic, true)
  assert.match(as.tier, /1 downed/)
  assert.equal(scoreTotals([{ points: 3299, downed: 0 }, { points: 3300, downed: 0 }, { points: 3300, downed: 0 }], 'as').stars, 2, '9,899 < 9,900')
  const failed = scoreTotals([{ points: NaN, downed: 0 }, { points: 5000, downed: 0 }, { points: 5000, downed: 0 }], 'as')
  assert.equal(failed.cost, Infinity)
  assert.equal(scoreSteps(7800, 'as'), 2); assert.equal(scoreSteps(5999, 'as'), 0)
})

test('rankBy with scoreTotals: best assignment maximises summed points, conflicts excluded', () => {
  // Team X scores best on node 0, Y on node 1, Z on node 2; W conflicts with X.
  const pts: Record<string, number[]> = { X: [9, 1, 1], Y: [1, 9, 1], Z: [1, 1, 9], W: [5, 5, 5] }
  const { ranked, unfieldable } = rankBy(['X', 'Y', 'Z', 'W'], 3, (t, n) => ({ points: pts[t][n], downed: 0 }),
    ts => (ts.includes('X') && ts.includes('W') ? ['X and W share a character'] : []), ns => scoreTotals(ns, 'pf'))
  assert.equal(unfieldable.length, 2)
  assert.deepEqual(ranked[0].teams, ['X', 'Y', 'Z'])
  assert.equal(ranked[0].totals.points, 27)
  assert.ok(ranked.every((a, i) => i === 0 || a.totals.cost >= ranked[i - 1].totals.cost), 'sorted by cost')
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

test('error bars: the agreed values (CLAUDE.md "Error bars") and the recommendation rule', () => {
  assert.deepEqual([errorBar('moc', 'phainon_dhpt_sunday_sparkle').lo, errorBar('moc', 'phainon_dhpt_sunday_sparkle').hi], [1, 2])
  assert.deepEqual([errorBar('moc', 'elation').lo, errorBar('moc', 'elation').hi], [-1, 0])
  assert.equal(errorBar('moc', 'archer_fuxuan').validated, false)
  assert.equal(barWidth(errorBar('as', 'elation', 1)), 0.05, 'AS node 1: +-5%')
  assert.equal(barWidth(errorBar('as', 'elation', 2)), 0.10, 'AS node 2: +-10% (anchor -9.8%)')
  assert.equal(errorBar('as', 'elation', 3).validated, false, 'AS node 3 unanchored')
  assert.equal(barWidth(errorBar('as', 'elation')), 0.10, 'AS without a node: the widest node bar')
  assert.equal(verdict('as', 0.07, [{ team: 'herta_anaxa', node: 1 }]).recommend, true, 'node 1: 7% beats 5%')
  assert.equal(verdict('as', 0.07, [{ team: 'herta_anaxa', node: 2 }]).recommend, false, 'node 2: 7% does not beat 10%')
  assert.equal(errorBar('pf', 'elation').validated, false, 'PF is unvalidated')
  assert.equal(verdict('moc', 2, ['phainon_dhpt_sunday_sparkle']).recommend, false, 'Phainon needs more than 2 cycles')
  assert.equal(verdict('moc', 3, ['phainon_dhpt_sunday_sparkle']).recommend, true)
  assert.equal(verdict('moc', 1, ['elation']).recommend, false, 'exactly the bar is not more than it')
  assert.equal(verdict('moc', 2, ['elation', 'phainon_dhpt_sunday_sparkle']).recommend, false, 'the widest bar among the changed teams decides')
  assert.equal(verdict('as', 0.049, [{ team: 'elation', node: 1 }]).recommend, false)
  assert.equal(verdict('as', 0.051, [{ team: 'elation', node: 1 }]).recommend, true)
  assert.match(verdict('pf', 0.08, ['elation']).text, /unvalidated/)
  assert.equal(verdict('pf', 0.08, []).recommend, false, 'no team changed, nothing to recommend')
  // Ranges: Phainon at sim game-cycles 5 -> game 6..7; Elation at 1 -> 0..1; AS points per node.
  assert.deepEqual(rosterRange('moc', ['phainon', 'elation'], [5, 1]), [6, 8])
  assert.deepEqual(rosterRange('moc', ['elation'], [0]), [0, 0], 'no negative cycles')
  const [lo, hi] = rosterRange('as', ['a', 'b'], [3000, 4000])
  // node 1 +-5% (2,850..3,150), node 2 +-10% (3,600..4,400)
  assert.ok(Math.abs(lo - 6450) < 1e-6 && Math.abs(hi - 7550) < 1e-6)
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
    return ((u * ((e - -b) + (e * e - b * b) / 2)) + M * (b - e)) / (2 * b)
  }
  for (const u of [20000, 38000, 39500, 40000, 41000, 42000, 60000]) {
    assert.ok(Math.abs(expectedPoints(u, 40000, 0.05) - closed(u, 40000, 0.05)) < 1e-3, `u=${u}: ${expectedPoints(u, 40000, 0.05)} vs ${closed(u, 40000, 0.05)}`)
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
