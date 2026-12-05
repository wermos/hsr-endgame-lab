/**
 * Relic Recon (4.7 event): who gets the most out of N boxes?
 *
 * A box = one random 5-star +15 relic (4 initial lines + 5 upgrades) from the sets chosen for the target character.
 * The event keeps at most one relic per slot, and you keep a new one only if it beats the stored one. Model:
 *  - slot: uniform over the 6 slots (ASSUMED: the notice does not give slot odds)
 *  - set: the character's current 4-piece cavern set for Head/Hands/Body/Feet, current planar set for Sphere/Rope
 *  - main stat: Fribbels' drop odds (estTbp.probabilityOfCorrectStat)
 *  - initial lines: weighted draw without replacement, weights from Fribbels' estTbp.substatLineWeight
 *    (HP/ATK/DEF flat and %: 10, SPD 4, CR/CD 6, EHR/RES/BE 8), main stat excluded
 *  - roll tiers uniform low/mid/high; 5 upgrades uniform over the 4 lines (verified on the account's relics)
 *  - NOT modelled: the Guarantee Box (recommended main stat, >= 2 useful lines) — it only makes the event better.
 * Each candidate is compared against what the character wears now (and the box relic stored for that slot).
 * Metrics: 'damage' = Fribbels combo damage (oracle.ts); 'spd' = in-combat SPD from the kernel.
 *
 *   node dist/recon.js [--chars "Phainon,The Herta"] [--boxes 40] [--trials 200] [--metric damage|spd|both]
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { makeOracle, type ExportFile, type ExportRelic } from './oracle'
import { subValue } from './outcomes'
import type { ScannedRelic } from '../../tools/nousr/src/kernel/types'

const HSR = (() => {
  let d = import.meta.dirname
  for (let i = 0; i < 6; i++) {
    if (readdirSync(d).some(x => /^archive_output-.*\.json$/.test(x))) return d
    d = resolve(d, '..')
  }
  throw new Error('export not found')
})()
const arg = (n: string, def?: string) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : def }

// ---- drop odds (Fribbels estTbp, 31644d9) ----
const ELEMS = ['Physical', 'Fire', 'Ice', 'Lightning', 'Wind', 'Quantum', 'Imaginary']
const MAIN_ODDS: Record<string, Array<[string, number]>> = {
  Head: [['HP', 1]],
  Hands: [['ATK', 1]],
  Body: [['HP', 0.2], ['ATK', 0.2], ['DEF', 0.2], ['CRIT Rate', 0.1], ['CRIT DMG', 0.1], ['Effect Hit Rate', 0.1], ['Outgoing Healing Boost', 0.1]],
  Feet: [['HP', 0.3], ['ATK', 0.3], ['DEF', 0.3], ['SPD', 0.1]],
  'Planar Sphere': [['HP', 0.12], ['ATK', 0.12], ['DEF', 0.12], ...ELEMS.map(e => [`${e} DMG Boost`, 0.64 / 7] as [string, number])],
  'Link Rope': [['HP', 0.8 / 3], ['ATK', 0.8 / 3], ['DEF', 0.8 / 3], ['Break Effect', 0.15], ['Energy Regeneration Rate', 0.05]],
}
const SUB_WEIGHT: Record<string, number> = {
  HP: 10, ATK: 10, DEF: 10, HP_: 10, ATK_: 10, DEF_: 10, SPD: 4,
  'CRIT Rate_': 6, 'CRIT DMG_': 6, 'Effect Hit Rate_': 8, 'Effect RES_': 8, 'Break Effect_': 8,
}
/** The substat a main stat blocks (a relic never has its main stat as a line). */
function blockedSub(slot: string, main: string): string | undefined {
  if (slot === 'Head') return 'HP'
  if (slot === 'Hands') return 'ATK'
  const m: Record<string, string> = { HP: 'HP_', ATK: 'ATK_', DEF: 'DEF_', SPD: 'SPD', 'CRIT Rate': 'CRIT Rate_', 'CRIT DMG': 'CRIT DMG_',
    'Effect Hit Rate': 'Effect Hit Rate_', 'Break Effect': 'Break Effect_' }
  return m[main]
}
const SLOTS = ['Head', 'Hands', 'Body', 'Feet', 'Planar Sphere', 'Link Rope']

function rng(seed: number) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}
function pick<T>(r: () => number, items: Array<[T, number]>): T {
  const tot = items.reduce((a, [, w]) => a + w, 0)
  let x = r() * tot
  for (const [it, w] of items) { if ((x -= w) < 0) return it }
  return items[items.length - 1][0]
}

export function randomRelic(r: () => number, slot: string, setId: string, setName: string, uid: string): ScannedRelic {
  const main = pick(r, MAIN_ODDS[slot])
  const blocked = blockedSub(slot, main)
  const pool = Object.entries(SUB_WEIGHT).filter(([k]) => k !== blocked)
  const lines: Array<{ key: string, count: number, step: number }> = []
  for (let i = 0; i < 4; i++) {
    const k = pick(r, pool.filter(([p]) => !lines.some(l => l.key === p)))
    lines.push({ key: k, count: 1, step: Math.floor(r() * 3) })
  }
  for (let u = 0; u < 5; u++) { const l = lines[Math.floor(r() * 4)]; l.count++; l.step += Math.floor(r() * 3) }
  return { set_id: setId, name: setName, slot, rarity: 5, level: 15, mainstat: main,
    substats: lines.map(l => ({ ...l, value: subValue(l.key, l.count, l.step) })), location: '', lock: false, discard: false, _uid: uid } as unknown as ScannedRelic
}

function main(): void {
  const expFile = readdirSync(HSR).filter(x => /^archive_output-.*\.json$/.test(x)).sort().at(-1)!
  const exp: ExportFile = JSON.parse(readFileSync(join(HSR, expFile), 'utf-8'))
  const teams: Array<{ members: string[], flex?: string[] }> = JSON.parse(readFileSync(join(HSR, 'framework/teams.json'), 'utf-8')).teams
  const chars = (arg('chars') ?? [...new Set(teams.flatMap(t => [...t.members, ...(t.flex ?? [])]))].join(',')).split(',').map(s => s.trim()).filter(Boolean)
  const boxes = Number(arg('boxes', '40'))
  const trials = Number(arg('trials', '200'))
  const metrics = (arg('metric', 'both') === 'both' ? ['damage', 'spd'] : [arg('metric')!]) as Array<'damage' | 'spd'>
  const checkpoints = [1, 5, 10, 20, 40, 80].filter(n => n <= boxes)
  const setIdByName = new Map(exp.relics.map(r => [r.name, r.set_id]))
  const results: unknown[] = []

  for (const name of chars) {
    const team = teams.find(t => t.members.includes(name)) ?? teams.find(t => t.flex?.includes(name))
    const mates = (team ? [...team.members, ...(team.flex ?? [])] : []).filter(m => m !== name).slice(0, 3)
    let oracle
    try { oracle = makeOracle(exp, name, mates) } catch (e) { console.log(`${name}: skipped (${(e as Error).message})`); continue }
    const eq = new Map(oracle.equipped.map(r => [r.slot, r] as [string, ExportRelic]))
    const count = (slots: string[]) => {
      const c = new Map<string, number>()
      for (const s of slots) { const r = eq.get(s); if (r?.name) c.set(r.name, (c.get(r.name) ?? 0) + 1) }
      return [...c.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
    }
    const cavern = arg('cavern') ?? count(['Head', 'Hands', 'Body', 'Feet'])
    const planar = arg('planar') ?? count(['Planar Sphere', 'Link Rope'])
    if (!cavern || !planar) { console.log(`${name}: skipped (no current sets to target)`); continue }
    const value = (relics: ScannedRelic[], m: 'damage' | 'spd') => { const v = oracle!.evaluate(relics); return m === 'damage' ? v.damage : v.stats.SPD }

    for (const metric of metrics) {
      if (metric === 'damage' && Object.keys(oracle.weights).length === 0) { console.log(`${name.padEnd(28)} damage (no damage combo in Fribbels: support)`); continue }
      const base = value(oracle.equipped, metric)
      const gains: number[][] = checkpoints.map(() => [])
      const t0 = performance.now()
      for (let t = 0; t < trials; t++) {
        const r = rng(1000003 * (t + 1))
        const build = new Map<string, ScannedRelic>(oracle.equipped.map(x => [x.slot, x as ScannedRelic]))
        let cur = base
        for (let b = 1; b <= boxes; b++) {
          const slot = SLOTS[Math.floor(r() * 6)]
          const isPlanar = slot === 'Planar Sphere' || slot === 'Link Rope'
          const setName = isPlanar ? planar : cavern
          const cand = randomRelic(r, slot, setIdByName.get(setName)!, setName, `box${b}`)
          const trial = new Map(build); trial.set(slot, cand)
          const v = value([...trial.values()], metric)
          if (v > cur) { build.set(slot, cand); cur = v }
          const ci = checkpoints.indexOf(b)
          if (ci >= 0) gains[ci].push(metric === 'damage' ? cur / base - 1 : cur - base)
        }
      }
      const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length
      const row = { character: name, team: mates, cavern, planar, metric, base,
        byBoxes: Object.fromEntries(checkpoints.map((n, i) => [n, { mean: mean(gains[i]), pAny: gains[i].filter(g => g > 1e-9).length / trials }])) }
      results.push(row)
      const fmt = (x: number) => metric === 'damage' ? `${(100 * x).toFixed(2)}%` : `+${x.toFixed(2)}`
      console.log(`${name.padEnd(28)} ${metric.padEnd(6)} ` + checkpoints.map((n, i) => `${n}: ${fmt(mean(gains[i])).padStart(7)} (${Math.round(100 * row.byBoxes[n].pAny)}%)`).join('  ') +
        `   [${cavern} / ${planar}, ${((performance.now() - t0) / 1000).toFixed(0)}s]`)
    }
  }
  const out = arg('json', join(HSR, 'framework/relics/recon.results.json'))!
  writeFileSync(out, JSON.stringify({ boxes, trials, checkpoints, results }, null, 2))
  console.log(`wrote ${out}`)
}

if (process.argv[1] && /recon\.(js|ts)$/.test(process.argv[1])) main()
