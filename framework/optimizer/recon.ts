/**
 * Relic Recon valued by the Starward mode objectives (stage-sim-spec.md "Relic Recon"; ends 2026-12-23 03:59 UTC+8).
 *
 *   node dist/optimize.js --recon runs/starward-moc-1036-12.json,runs/starward-pf-2028-4.json,runs/starward-as-3023-4.json
 *        [--samples 16] [--boxes 120] [--workers N] [--json runs/recon-2026-12.json]
 *
 * For each mode run (starward.ts output): the roster we would field (the best roster whose verdict recommends it, else the
 * current roster on current builds), its settings and builds. Then per member and slot:
 *  1. `samples` random Recon box relics WITH THE MAIN STAT THE MEMBER WEARS IN THAT SLOT (framework/relics/recon.ts
 *     `randomRelic`: the member's current 4-piece cavern / planar set, Fribbels' main-stat and line odds, assumptions
 *     A1-A3). A box with another main stat counts as no gain (pHit = the main stat's drop odds) â€” conservative;
 *  2. SPD/ERR rule (CLAUDE.md): a candidate with less SPD than the worn piece, a non-ERR rope replacing an ERR rope, or one
 *     that breaks a turn-order rule (Archer below Sparkle) is worth 0 and is not simulated;
 *  3. every other candidate is equipped and run in the team sim on the member's node (gain = objective change: AV saved on
 *     a MoC node, points on a PF / AS node; negative = 0, you would not equip it);
 *  4. E[best of the boxes landing in the slot] = framework/relics/orderstats.ts `expectedSlotGain` (Binomial(n, 1/6), pHit),
 *     with a bootstrap standard error over the samples.
 * A linear sim-derived proxy (core.ts weights) was tried first and FAILED its sim spot checks (proxy +4,900 PF points,
 * sim -2,500; runs/recon-2026-12-proxy.log), so every candidate is simulated.
 * Across modes, gains are put in error-bar units (MoC: AV/100 = cycles, over the team's bar; PF / AS: relative points over
 * the bar) and summed per character (one relic serves every mode the character plays). Allocation: the event stores one
 * relic per slot type (6 in total); each slot type goes to one target, boxes split over up to 3 targets.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { arg, num, parseRef } from './cli'
import { keysOf, loadCtx, makeSpd, spdOrderPairs } from './core'
import { barWidth, errorBar, type Mode } from './objective'
import { parseRelic, statVec } from './proxy'
import { SLOTS, type Build } from './search'
import { evaluateTeams, SimPool, splitKey, type TeamRef, type WorkerConfig } from './sim'
import { DEFAULT_CANDIDATES_ABS, modeOf } from './starward'
import { randomRelic } from '../relics/recon'
import { expectedSlotGain } from '../relics/orderstats'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

const CYCLES: Record<Mode, number> = { moc: 30, pf: 5, as: 21 }
const CHECKPOINTS = [10, 20, 40, 60, 80, 120]

interface RunJson {
  prefix: string
  mode: Mode
  current: string[]
  joint: Array<{ teams: string[], settings: Array<{ label: string, stageBuff?: number, kitOptions?: Record<string, Record<string, unknown>> }>, best: Record<string, Record<string, string>> }>
  vsCurrent?: { verdicts: Array<{ teams: string[], verdict: { recommend: boolean } }> }
}

interface SlotValue {
  mode: Mode, member: string, character: string, charId: string, slot: string, set: string, main: string
  /** Share of boxes in this slot with the worn main stat. */
  pHit: number
  /** Simulated gains of the hit samples (>= 0, sorted), objective units. */
  gains: number[]
  /** Raw simulated objective changes (may be negative), for the report. */
  raw: number[]
  /** Samples refused by the SPD/ERR rule (not simulated, gain 0). */
  refused: number
  expected: Record<number, number>
  se: Record<number, number>
  /** Objective units -> error-bar units. */
  unitScale: number
  note?: string
}

function rng(seed: number) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}

export async function recon(entryUrl: URL, files: string[]): Promise<void> {
  const t0 = performance.now()
  const S = num('samples', 16)
  const boxes = num('boxes', 120)
  const all: SlotValue[] = []
  const modesOut: unknown[] = []
  for (const file of files) {
    const run = JSON.parse(readFileSync(file, 'utf8')) as RunJson
    const mode = run.mode ?? modeOf(run.prefix)
    const rec = run.vsCurrent?.verdicts.find(v => v.verdict.recommend)
    const j = rec ? run.joint.find(x => x.teams.join('|') === rec.teams.join('|'))! : run.joint.find(x => [...x.teams].sort().join('|') === [...run.current].sort().join('|'))
    if (!j) throw new Error(`${file}: no joint result for the current roster`)
    const useBest = !!rec
    const refs: TeamRef[] = j.teams.map((team, n) => {
      const path = DEFAULT_CANDIDATES_ABS.find(c => parseRef(c, {}).teamId === team)
      if (!path) throw new Error(`no candidate scenario for team ${team}`)
      const s = j.settings[n]
      return parseRef(path, { cycles: CYCLES[mode], stage: `${run.prefix}-node${n + 1}`, ...(s.stageBuff !== undefined && { stageBuff: s.stageBuff }), ...(s.kitOptions && { kitOptions: s.kitOptions }) })
    })
    const ctx = loadCtx(refs)
    const build: Build = {}
    for (const k of ctx.memberOf.keys()) build[k] = { ...(useBest ? j.best[`${ctx.entries[splitKey(k)[0]].team.id}/${splitKey(k)[1]}`] : ctx.original[k]) }
    const objective = mode === 'moc' ? 'av' : 'score'
    const pool = new SimPool(entryUrl, { role: 'sim-worker', teams: refs } as WorkerConfig, arg('workers') === undefined ? undefined : num('workers', 0))
    try {
      const counts = ctx.entries.map(e => e.sc.enemies.counts)
      const relicsOf = (i: number, swap?: { key: string, relic: ScanRelic }) => Object.fromEntries(keysOf(ctx, i).map(k => [splitKey(k)[1], SLOTS.map(s => (swap && swap.key === k && swap.relic.slot === s ? swap.relic : ctx.relicOf(build[k][s])))]))
      const baseList = await evaluateTeams(pool, counts, ctx.entries.map(e => ({ team: e.idx, relics: relicsOf(e.idx) })), objective)
      const rosterPoints = baseList.reduce((t, e) => t + e.sum, 0)
      console.log(`\n${mode.toUpperCase()} ${run.prefix}: roster ${j.teams.map((t, n) => `n${n + 1} ${t}${j.settings[n].label ? ` [${j.settings[n].label}]` : ''}`).join(', ')} on ${useBest ? 'the recommended build' : 'current builds'}; node values ${baseList.map(e => (objective === 'av' ? `${(-e.sum).toFixed(1)} AV` : `${e.sum} pts`)).join(', ')}`)
      const spd = makeSpd(ctx)
      const keys = [...ctx.memberOf.keys()]
      const orderPairs = spdOrderPairs(ctx, keys)
      const r = rng(20261205 + mode.length)
      const setIdByName = new Map(ctx.exp.relics.map(x => [x.name, x.set_id]))
      const tasks: Array<{ team: number, relics: Record<string, ScanRelic[]> }> = []
      const owners: SlotValue[] = []
      const mine: SlotValue[] = []
      for (const k of keys) {
        const i = splitKey(k)[0]
        const m = ctx.memberOf.get(k)!.m
        const worn = SLOTS.map(s => ctx.relicByUid.get(build[k][s])!)
        const most = (slots: string[]) => {
          const c = new Map<string, number>()
          for (const x of worn.filter(x => slots.includes(x.slot!))) c.set(x.name!, (c.get(x.name!) ?? 0) + 1)
          return [...c].sort((a, b) => b[1] - a[1])[0][0]
        }
        const cavern = most(['Head', 'Hands', 'Body', 'Feet']), planar = most(['Planar Sphere', 'Link Rope'])
        const spdNow = spd(k, build[k])
        const bar = barWidth(errorBar(mode, ctx.entries[i].team.id))
        const unitScale = mode === 'moc' ? 1 / (100 * bar) : 1 / (Math.max(1, rosterPoints) * bar)
        for (const slot of SLOTS) {
          const cur = ctx.relicByUid.get(build[k][slot])!
          const curSpd = ctx.vec.get(cur._uid)!.SPD ?? 0
          const set = slot === 'Planar Sphere' || slot === 'Link Rope' ? planar : cavern
          const main = cur.mainstat as string
          // Drop odds of the worn main stat (counted on the generator itself).
          let hit = 0, drawn = 0
          const picked: ScanRelic[] = []
          while (picked.length < S && drawn < 200000) {
            const rel = randomRelic(r, slot, setIdByName.get(set)!, set, `recon-${mode}-${drawn}`) as unknown as ScanRelic & { mainstat: string }
            drawn++
            if (rel.mainstat !== main) continue
            hit++
            picked.push(rel)
          }
          for (let extra = 0; extra < 4000; extra++) { if ((randomRelic(r, slot, setIdByName.get(set)!, set, 'x') as unknown as { mainstat: string }).mainstat === main) hit++; drawn++ }
          const sv: SlotValue = {
            mode, member: `${ctx.entries[i].team.id}/${splitKey(k)[1]}`, character: ctx.charName(m.character), charId: m.character, slot, set, main,
            pHit: hit / drawn, gains: [], raw: [], refused: 0, expected: {}, se: {}, unitScale,
            ...(cur.name !== set && { note: `wears ${cur.name} in this slot; boxes are ${set}` }),
          }
          for (const rel of picked) {
            const dSpd = (statVec(parseRelic(ctx.source, rel)).SPD ?? 0) - curSpd
            const brokenOrder = orderPairs.some(([slow, fast]) => slow === k && spdNow + dSpd >= spd(fast, build[fast]))
            if (dSpd < -1e-9 || brokenOrder) { sv.refused++; sv.gains.push(0); continue }
            tasks.push({ team: i, relics: relicsOf(i, { key: k, relic: rel }) })
            owners.push(sv)
          }
          mine.push(sv)
        }
      }
      const res = await evaluateTeams(pool, counts, tasks, objective)
      res.forEach((e, t) => {
        const d = e.error ? 0 : e.sum - baseList[tasks[t].team].sum
        owners[t].raw.push(d)
        owners[t].gains.push(Math.max(0, d))
      })
      const rb = rng(99)
      for (const sv of mine) {
        sv.gains.sort((a, b) => a - b)
        for (const N of CHECKPOINTS) {
          sv.expected[N] = expectedSlotGain(sv.gains, N, 1 / 6, sv.pHit)
          // Bootstrap standard error over the samples.
          const reps = Array.from({ length: 100 }, () => expectedSlotGain(sv.gains.map(() => sv.gains[Math.floor(rb() * sv.gains.length)]).sort((a, b) => a - b), N, 1 / 6, sv.pHit))
          const mean = reps.reduce((t, x) => t + x, 0) / reps.length
          sv.se[N] = Math.sqrt(reps.reduce((t, x) => t + (x - mean) ** 2, 0) / (reps.length - 1))
        }
        all.push(sv)
      }
      console.log(`  ${tasks.length} candidate builds simulated (${mine.reduce((t, s) => t + s.refused, 0)} refused by the SPD/ERR rule)`)
      const fmt = (x: number) => (objective === 'av' ? `${x.toFixed(1)} AV` : `${x.toFixed(0)} pts`)
      for (const sv of [...mine].sort((a, b) => b.expected[120] - a.expected[120]).slice(0, 8)) {
        console.log(`    ${sv.member.padEnd(32)} ${sv.slot.padEnd(13)} ${sv.main.padEnd(26)} pHit ${(100 * sv.pHit).toFixed(0).padStart(3)}%  helps ${sv.gains.filter(g => g > 0).length}/${sv.gains.length}  E[best | 20 boxes on it] ${fmt(sv.expected[20])} +- ${fmt(sv.se[20])}  | 120: ${fmt(sv.expected[120])}`)
      }
      modesOut.push({ mode, prefix: run.prefix, teams: j.teams, settings: j.settings.map(s => s.label), build: useBest ? 'recommended' : 'current', nodeValues: baseList.map(e => e.sum), sims: tasks.length })
    } finally { await pool.close() }
  }

  // Per character and slot, summed over modes in error-bar units.
  const byChar = new Map<string, { character: string, set: Record<string, string>, perSlot: Record<string, number[]>, se: Record<string, number[]>, modes: Record<string, number> }>()
  for (const sv of all) {
    const c = byChar.get(sv.charId) ?? { character: sv.character, set: {}, perSlot: {}, se: {}, modes: {} }
    c.set[sv.slot] = sv.set
    c.perSlot[sv.slot] = CHECKPOINTS.map((N, q) => (c.perSlot[sv.slot]?.[q] ?? 0) + sv.expected[N] * sv.unitScale)
    c.se[sv.slot] = CHECKPOINTS.map((N, q) => Math.hypot(c.se[sv.slot]?.[q] ?? 0, sv.se[N] * sv.unitScale))
    c.modes[sv.mode] = (c.modes[sv.mode] ?? 0) + (sv.expected[boxes] ?? sv.expected[120]) * sv.unitScale
    byChar.set(sv.charId, c)
  }
  const interp = (ys0: number[] | undefined, n: number) => {
    const xs = [0, ...CHECKPOINTS], ys = [0, ...(ys0 ?? CHECKPOINTS.map(() => 0))]
    for (let i = 1; i < xs.length; i++) if (n <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (n - xs[i - 1]) / (xs[i] - xs[i - 1])
    return ys.at(-1)!
  }
  const valueAt = (cid: string, slot: string, n: number) => interp(byChar.get(cid)!.perSlot[slot], n)
  const seAt = (cid: string, slot: string, n: number) => interp(byChar.get(cid)!.se[slot], n)
  const chars = [...byChar.keys()]
  const ranked = chars.map(c => ({ c, v: SLOTS.reduce((t, s) => t + valueAt(c, s, boxes), 0), se: Math.hypot(...SLOTS.map(s => seAt(c, s, boxes))) })).sort((a, b) => b.v - a.v)
  const top = ranked.slice(0, 6).map(x => x.c)
  let best = { v: -1, se: 0, alloc: [] as Array<{ char: string, boxes: number, slots: string[], value: number }> }
  const splits = (n: number, parts: number): number[][] => (parts === 1 ? [[n]] : Array.from({ length: n / 10 + 1 }, (_, i) => i * 10).filter(a => a > 0 && a < n).flatMap(a => splits(n - a, parts - 1).map(rest => [a, ...rest])))
  const combos = (xs: string[], k: number, from = 0, acc: string[] = []): string[][] => (acc.length === k ? [acc] : xs.slice(from).flatMap((x, i) => combos(xs, k, from + i + 1, [...acc, x])))
  for (let t = 1; t <= 3; t++) for (const set of combos(top, t)) for (const sp of splits(boxes, t)) {
    let v = 0, var2 = 0
    const slotsOf: string[][] = set.map(() => [])
    const vals = set.map(() => 0)
    for (const s of SLOTS) {
      let bi = 0, bv = -1
      set.forEach((c, i) => { const x = valueAt(c, s, sp[i]); if (x > bv) { bv = x; bi = i } })
      v += bv
      var2 += seAt(set[bi], s, sp[bi]) ** 2
      slotsOf[bi].push(s)
      vals[bi] += bv
    }
    if (v > best.v + 1e-12) best = { v, se: Math.sqrt(var2), alloc: set.map((c, i) => ({ char: byChar.get(c)!.character, boxes: sp[i], slots: slotsOf[i], value: vals[i] })) }
  }
  console.log(`\nPer character, all ${boxes} boxes on it: expected gain summed over modes, in error-bar units (1.0 = one error bar; MoC: AV/100 over the team's bar, PF/AS: relative points over the bar), +- bootstrap s.e.:`)
  for (const { c, v, se } of ranked) {
    const x = byChar.get(c)!
    console.log(`  ${x.character.padEnd(30)} ${v.toFixed(3)} +- ${se.toFixed(3)}   ${SLOTS.map(s => `${s.split(' ').at(-1)} ${valueAt(c, s, boxes).toFixed(3)}`).join(', ')}   [${x.set.Head} / ${x.set['Link Rope']}]   by mode: ${Object.entries(x.modes).map(([m, s]) => `${m} ${s.toFixed(3)}`).join(', ')}`)
  }
  console.log(`\nBest allocation of ${boxes} boxes (one stored relic per slot type; up to 3 targets, boxes in steps of 10): ${best.v.toFixed(3)} +- ${best.se.toFixed(3)} error bars`)
  for (const a of best.alloc) console.log(`  ${a.char.padEnd(30)} ${String(a.boxes).padStart(4)} boxes -> keep its ${a.slots.join(', ') || '(no slot)'} (${a.value.toFixed(3)})`)
  const out = {
    boxes, samples: S, checkpoints: CHECKPOINTS, modes: modesOut,
    ranked: ranked.map(x => ({ character: byChar.get(x.c)!.character, units: x.v, se: x.se, perSlot: Object.fromEntries(SLOTS.map(s => [s, valueAt(x.c, s, boxes)])), byMode: byChar.get(x.c)!.modes, sets: byChar.get(x.c)!.set })),
    allocation: best,
    pairs: all.map(sv => ({ mode: sv.mode, member: sv.member, character: sv.character, slot: sv.slot, set: sv.set, main: sv.main, pHit: sv.pHit, refused: sv.refused, raw: sv.raw, expected: sv.expected, se: sv.se, unitScale: sv.unitScale, note: sv.note })),
    seconds: (performance.now() - t0) / 1000,
  }
  console.log(`\n${((performance.now() - t0) / 1000).toFixed(0)} s`)
  const file = arg('json')
  if (file) { writeFileSync(file, JSON.stringify(out, null, 1)); console.log(`wrote ${file}`) }
}
