/**
 * Relic Recon valued by the Starward mode objectives (stage-sim-spec.md "Relic Recon"; ends 2026-12-23 03:59 UTC+8), on the
 * shared relic-value engine (value.ts).
 *
 *   node dist/optimize.js --recon runs/starward-moc-1036-12.json,runs/starward-pf-2028-4.json,runs/starward-as-3023-4.json
 *        [--samples 12] [--boxes 120] [--placements 1] [--workers N] [--scales ...] [--pf-score uncapped] [--json runs/recon-2026-12.json]
 *
 * Targets: every character of the fielded rosters (value.ts: per mode the recommended roster, else the current one). A box
 * for a target = a random +15 relic (framework/relics/drops.ts `randomRelic`: slot uniform, the target's current 4-piece cavern
 * / planar set (as worn in its first mode's build), MAIN STAT BY FRIBBELS' DROP ODDS, lines by Fribbels' weights, assumptions
 * A1-A3). Boxes depend only on (set, slot), so targets sharing a set share samples.
 * Each sampled box is valued by value.ts on the whole account: placed on the member(s) where it fits best (proxy screen, top
 * `--placements` per mode), simulated at every enemy-HP scale, mean gain per mode, best placement floored at 0, error-bar units
 * summed over modes. No SPD / ERR refusal and no main-stat refusal (fixed 2026-12-06: the old pricing scored 1,498 of ~3,450
 * candidates 0 unsimulated, and every box whose main stat differed from the worn one). Hard rules only (one relic per slot;
 * Archer slower than Sparkle). PF points uncapped and MoC plain AV by default (objective.ts `pfPoints`, `MocScore`); placements
 * that lower a member's SPD are left out (CLAUDE.md OP2) unless `--allow-spd-lowering`.
 * Then per target and slot: E[best of the boxes landing in the slot] = framework/relics/orderstats.ts `expectedSlotGain`
 * (Binomial(n, 1/6)), with a bootstrap standard error over the samples. Allocation: the event stores one relic per slot type
 * (6 in total); each slot type goes to one target, boxes split over up to 3 targets (steps of 10).
 * Cost: distinct (set, slot) pairs x samples x placements per mode x modes x HP scales sims (printed before the run).
 */
import { writeFileSync } from 'node:fs'
import { arg, num } from './cli'
import { mocScoreOf, pfScoreOf } from './objective'
import { SLOTS } from './search'
import { runProvenance, setMocScore, setPfScore } from './sim'
import { loadEngine, SLOT_SET } from './value'
import { randomRelic } from '../relics/drops'
import { expectedSlotGain } from '../relics/orderstats'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

const CHECKPOINTS = [10, 20, 40, 60, 80, 120]

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** The sampled boxes of one (set, slot): their values (error-bar units, >= 0) and where they would go. */
interface BoxSample {
  set: string
  slot: string
  units: number[]
  worth: number
  posShare: number[]
  mains: string[]
  where: Map<string, number>
}

export async function recon(entryUrl: URL, files: string[]): Promise<void> {
  const t0 = performance.now()
  setPfScore(pfScoreOf(arg('pf-score'), 'uncapped'))
  setMocScore(mocScoreOf(arg('moc-score'), 'av'))
  const S = num('samples', 12)
  const boxes = num('boxes', 120)
  const P = num('placements', 1)
  console.log(
    `Relic Recon on the value engine — PF points ${arg('pf-score') ?? 'uncapped'}; MoC counted ${arg('moc-score') ?? 'av'}; noise rule mean > ${num('noise-k', 2)} x SE (a box's gain counts only when significant); inputs ${files.join(', ')}`,
  )
  const eng = await loadEngine(entryUrl, files)
  const { ctx, modes } = eng

  // Targets and their sets.
  const targets = new Map<string, { character: string; cavern: string; planar: string }>()
  for (const m of modes)
    for (const k of m.keys) {
      const cid = ctx.memberOf.get(k)!.m.character
      if (targets.has(cid)) continue
      const most = (planar: boolean) => {
        const c = new Map<string, number>()
        for (const s of SLOTS.filter(x => (SLOT_SET(x) === 'planar') === planar)) {
          const u = eng.build[k][s]
          if (!u) continue
          const n = ctx.relicByUid.get(u)!.name!
          c.set(n, (c.get(n) ?? 0) + 1)
        }
        return [...c].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '(none: empty slots)'
      }
      targets.set(cid, { character: ctx.charName(cid), cavern: most(false), planar: most(true) })
    }
  const setIdByName = new Map(ctx.exp.relics.map(x => [x.name, x.set_id]))
  const pairs = new Map<string, BoxSample>()
  for (const t of targets.values())
    for (const slot of SLOTS) {
      const set = SLOT_SET(slot) === 'planar' ? t.planar : t.cavern
      const key = `${set}|${slot}`
      if (!pairs.has(key)) pairs.set(key, { set, slot, units: [], worth: 0, posShare: [], mains: [], where: new Map() })
    }
  console.log(
    `\n${targets.size} targets, ${pairs.size} distinct (set, slot) box kinds x ${S} samples; at most ${pairs.size * S * P * modes.length * eng.scales.length} sims`,
  )

  const r = rng(20261206)
  const items: Array<{ relic: ScanRelic; pair: BoxSample }> = []
  for (const pair of pairs.values()) {
    for (let i = 0; i < S; i++) {
      const relic = randomRelic(
        r,
        pair.slot,
        setIdByName.get(pair.set)!,
        pair.set,
        `recon:${pair.set}:${pair.slot}:${i}`,
      ) as unknown as ScanRelic
      items.push({ relic, pair })
    }
  }
  const tV = performance.now()
  const vals = await eng.value(items.map(it => ({ relic: it.relic, placements: eng.screen(it.relic, P) })))
  vals.forEach((v, n) => {
    const p = items[n].pair
    p.units.push(v.units)
    p.mains.push(items[n].relic.mainstat)
    if (v.worth) p.worth++
    const b = v.best.filter(x => x && x.units > 0).sort((a, c) => c!.units - a!.units)[0]
    p.posShare.push(b?.posShare ?? 0)
    if (b)
      p.where.set(
        `${eng.who(b)}${b.chance ? ' [chance-priced node]' : ''}`,
        (p.where.get(`${eng.who(b)}${b.chance ? ' [chance-priced node]' : ''}`) ?? 0) + 1,
      )
  })
  console.log(`  ${items.length} boxes valued in ${((performance.now() - tV) / 1000).toFixed(0)} s (${eng.judge.pool.sims} sims so far)`)

  // Per (set, slot): E[best of the boxes in the slot] at the checkpoints, with a bootstrap s.e.
  const rb = rng(99)
  const exp = new Map<string, { e: number[]; se: number[] }>()
  for (const [key, p] of pairs) {
    const sorted = [...p.units].sort((a, b) => a - b)
    const e = CHECKPOINTS.map(N => expectedSlotGain(sorted, N, 1 / 6, 1))
    const se = CHECKPOINTS.map(N => {
      const reps = Array.from({ length: 100 }, () =>
        expectedSlotGain(
          sorted.map(() => sorted[Math.floor(rb() * sorted.length)]).sort((a, b) => a - b),
          N,
          1 / 6,
          1,
        ),
      )
      const mean = reps.reduce((t, x) => t + x, 0) / reps.length
      return Math.sqrt(reps.reduce((t, x) => t + (x - mean) ** 2, 0) / (reps.length - 1))
    })
    exp.set(key, { e, se })
  }
  console.log(
    '\nBox kinds that help (value = sum over modes of the best placement, error-bar units; posShare = share of HP scales with a gain, best placement; on a chance-priced node the share of seeds it newly clears):',
  )
  for (const [key, p] of [...pairs].sort((a, b) => exp.get(b[0])!.e[1] - exp.get(a[0])!.e[1])) {
    const helps = p.units.filter(u => u > 0).length
    if (!helps) continue
    const where = [...p.where]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([w, c]) => `${w} x${c}`)
      .join('; ')
    console.log(
      `  ${p.slot.padEnd(13)} ${p.set.slice(0, 34).padEnd(34)} helps ${helps}/${p.units.length}, worth ${p.worth}/${p.units.length}, mean posShare ${(p.posShare.reduce((t, x) => t + x, 0) / p.posShare.length).toFixed(2)}, E[best | 20 boxes] ${exp.get(key)!.e[1].toFixed(3)} +- ${exp.get(key)!.se[1].toFixed(3)}, 120: ${exp.get(key)!.e[5].toFixed(3)}   -> ${where}`,
    )
  }

  const interp = (ys0: number[], n: number) => {
    const xs = [0, ...CHECKPOINTS],
      ys = [0, ...ys0]
    for (let i = 1; i < xs.length; i++) if (n <= xs[i]) return ys[i - 1] + ((ys[i] - ys[i - 1]) * (n - xs[i - 1])) / (xs[i] - xs[i - 1])
    return ys.at(-1)!
  }
  const pairOf = (cid: string, slot: string) => {
    const t = targets.get(cid)!
    return `${SLOT_SET(slot) === 'planar' ? t.planar : t.cavern}|${slot}`
  }
  const valueAt = (cid: string, slot: string, n: number) => interp(exp.get(pairOf(cid, slot))!.e, n)
  const seAt = (cid: string, slot: string, n: number) => interp(exp.get(pairOf(cid, slot))!.se, n)
  const chars = [...targets.keys()]
  const ranked = chars
    .map(c => ({ c, v: SLOTS.reduce((t, s) => t + valueAt(c, s, boxes), 0), se: Math.hypot(...SLOTS.map(s => seAt(c, s, boxes))) }))
    .sort((a, b) => b.v - a.v)
  const top = ranked.slice(0, 6).map(x => x.c)
  let best = { v: -1, se: 0, alloc: [] as Array<{ char: string; boxes: number; slots: string[]; value: number }> }
  const splits = (n: number, parts: number): number[][] =>
    parts === 1
      ? [[n]]
      : Array.from({ length: n / 10 + 1 }, (_, i) => i * 10)
          .filter(a => a > 0 && a < n)
          .flatMap(a => splits(n - a, parts - 1).map(rest => [a, ...rest]))
  const combos = (xs: string[], k: number, from = 0, acc: string[] = []): string[][] =>
    acc.length === k ? [acc] : xs.slice(from).flatMap((x, i) => combos(xs, k, from + i + 1, [...acc, x]))
  for (let t = 1; t <= 3; t++)
    for (const set of combos(top, t))
      for (const sp of splits(boxes, t)) {
        let v = 0,
          var2 = 0
        const slotsOf: string[][] = set.map(() => [])
        const vals2 = set.map(() => 0)
        for (const s of SLOTS) {
          let bi = 0,
            bv = -1
          set.forEach((c, i) => {
            const x = valueAt(c, s, sp[i])
            if (x > bv) {
              bv = x
              bi = i
            }
          })
          v += bv
          var2 += seAt(set[bi], s, sp[bi]) ** 2
          slotsOf[bi].push(s)
          vals2[bi] += bv
        }
        if (v > best.v + 1e-12)
          best = {
            v,
            se: Math.sqrt(var2),
            alloc: set.map((c, i) => ({ char: targets.get(c)!.character, boxes: sp[i], slots: slotsOf[i], value: vals2[i] })),
          }
      }
  console.log(
    `\nPer target, all ${boxes} boxes on it: expected gain to the account (best placement anywhere, summed over modes), error-bar units, +- bootstrap s.e.:`,
  )
  for (const { c, v, se } of ranked) {
    const x = targets.get(c)!
    console.log(
      `  ${x.character.padEnd(30)} ${v.toFixed(3)} +- ${se.toFixed(3)}   ${SLOTS.map(s => `${s.split(' ').at(-1)} ${valueAt(c, s, boxes).toFixed(3)}`).join(', ')}   [${x.cavern} / ${x.planar}]`,
    )
  }
  console.log(
    `\nBest allocation of ${boxes} boxes (one stored relic per slot type; up to 3 targets, boxes in steps of 10): ${best.v.toFixed(3)} +- ${best.se.toFixed(3)} error bars`,
  )
  for (const a of best.alloc)
    console.log(
      `  ${a.char.padEnd(30)} ${String(a.boxes).padStart(4)} boxes -> keep its ${a.slots.join(', ') || '(no slot)'} (${a.value.toFixed(3)})`,
    )
  await eng.close()
  const wall = (performance.now() - t0) / 1000
  const out = {
    provenance: runProvenance(
      ctx.exportPath,
      modes.map(m => m.prefix),
      { pfScore: arg('pf-score') ?? 'uncapped', mocScore: eng.mocScore, inputs: files.join(',') },
    ),
    boxes,
    samples: S,
    placements: P,
    checkpoints: CHECKPOINTS,
    pfScore: arg('pf-score') ?? 'uncapped',
    mocScore: eng.mocScore,
    allowSpdLowering: eng.allowSpd,
    noiseK: eng.noiseK,
    standardScales: eng.std,
    noise: eng.noiseRows,
    scales: eng.scales,
    modes: modes.map(m => ({ mode: m.mode, prefix: m.prefix, file: m.file, teams: m.teams, settings: m.settings, build: m.build })),
    ranked: ranked.map(x => ({
      character: targets.get(x.c)!.character,
      units: x.v,
      se: x.se,
      perSlot: Object.fromEntries(SLOTS.map(s => [s, valueAt(x.c, s, boxes)])),
      sets: targets.get(x.c),
    })),
    allocation: best,
    boxKinds: [...pairs].map(([key, p]) => ({
      set: p.set,
      slot: p.slot,
      units: p.units,
      mains: p.mains,
      worth: p.worth,
      posShare: p.posShare,
      where: Object.fromEntries(p.where),
      expected: exp.get(key)!.e,
      se: exp.get(key)!.se,
    })),
    notValued: [...eng.downedNodes.values()],
    chancePriced: eng.chanceLines,
    chance: {
      seeds: eng.chanceTask.seeds,
      baseSeed: eng.chanceTask.baseSeed,
      attempts: eng.attempts,
      runs: eng.chanceStats.runs,
      seconds: eng.chanceStats.ms / 1000,
    },
  }
  console.log(`\n${eng.judge.pool.sims} sims, ${wall.toFixed(0)} s`)
  const file = arg('json')
  if (file) {
    writeFileSync(file, JSON.stringify(out))
    console.log(`wrote ${file}`)
  }
}
