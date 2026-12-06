/**
 * Relic Recon (4.7 event): who gets the most out of N boxes?
 *
 * A box = one random 5-star +15 relic (4 initial lines + 5 upgrades) from the sets chosen for the target character.
 * The event keeps at most one relic per slot, and you keep a new one only if it beats the stored one. Model:
 *  - slot: uniform over the 6 slots (ASSUMED: the notice does not give slot odds)
 *  - set: the character's current 4-piece cavern set for Head/Hands/Body/Feet, current planar set for Sphere/Rope
 *  - main stat, initial lines, roll tiers, upgrades: the drop model in drops.ts (`randomRelic`, 4 initial lines;
 *    Fribbels' estTbp odds, each with its source there)
 *  - NOT modelled: the Guarantee Box (recommended main stat, >= 2 useful lines) — it only makes the event better.
 * Each candidate is compared against what the character wears now (and the box relic stored for that slot).
 * Metrics: 'damage' = Fribbels combo damage (oracle.ts); 'spd' = in-combat SPD from the kernel.
 *
 *   node dist/recon.js [--chars "Phainon,The Herta"] [--boxes 40] [--trials 200] [--metric damage|spd|both]
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { makeOracle, type ExportFile, type ExportRelic } from './oracle'
import { SLOTS, randomRelic, rng } from './drops.ts'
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

// The drop odds and the random relic live in drops.ts (one place for the drop model); re-exported for existing importers.
export { randomRelic }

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
