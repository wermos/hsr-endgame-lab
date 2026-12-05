/**
 * Relic Recon, fast model: per-slot value distributions + order statistics.
 *
 * For each character and slot: draw K random box relics for that slot (same generator as recon.ts), price each one in
 * the character's current build, and keep gain = max(0, value / current - 1) (damage) or max(0, SPD - current SPD).
 * With N boxes on one target, the count landing in a slot is Binomial(N, 1/6), and the best of k draws has
 * E[max_k] = integral over x >= 0 of (1 - F(x)^k) dx, F = the empirical CDF of the K samples. Slots are treated as
 * independent (small interactions such as the CRIT Rate cap are checked afterwards by recon.ts, which runs boxes for real).
 *
 *   node dist/recon2.js --char "Phainon" [--samples 1000] [--metric damage|spd] [--planar "Sprightly Vonwacq"]
 * Writes framework/relics/recon2/<char>.<metric>.json
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { makeOracle, type ExportFile, type ExportRelic } from './oracle'
import { randomRelic } from './recon'
import { expectedSlotGain } from './orderstats'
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
const SLOTS = ['Head', 'Hands', 'Body', 'Feet', 'Planar Sphere', 'Link Rope']

function rng(seed: number) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}

export const CHECKPOINTS = [5, 10, 20, 40, 60, 80, 120]

function main(): void {
  const expFile = readdirSync(HSR).filter(x => /^archive_output-.*\.json$/.test(x)).sort().at(-1)!
  const exp: ExportFile = JSON.parse(readFileSync(arg('export') ?? join(HSR, expFile), 'utf-8'))
  // --equip uid,uid: put these inventory relics on the character first (frees what they replace)
  for (const uid of (arg('equip') ?? '').split(',').filter(Boolean)) {
    const r = exp.relics.find(x => x._uid === uid)
    const c = exp.characters.find(x => x.name.replace(/<[^>]*>/g, '') === arg('char'))
    if (!r || !c) throw new Error(`--equip ${uid}: relic or character not found`)
    for (const o of exp.relics) if (o.location === c.id && o.slot === r.slot) o.location = ''
    r.location = c.id
  }
  const teams: Array<{ members: string[], flex?: string[] }> = JSON.parse(readFileSync(join(HSR, 'framework/teams.json'), 'utf-8')).teams
  const name = arg('char')!
  const metric = (arg('metric', 'damage')) as 'damage' | 'spd'
  const K = Number(arg('samples', '1000'))
  const team = teams.find(t => t.members.includes(name)) ?? teams.find(t => t.flex?.includes(name))
  const mates = (team ? [...team.members, ...(team.flex ?? [])] : []).filter(m => m !== name).slice(0, 3)
  const oracle = makeOracle(exp, name, mates)
  if (metric === 'damage' && Object.keys(oracle.weights).length === 0) { console.log(`${name}: no damage combo (support) — use --metric spd`); return }
  const eq = new Map(oracle.equipped.map(r => [r.slot, r] as [string, ExportRelic]))
  const mostCommon = (slots: string[]) => {
    const c = new Map<string, number>()
    for (const s of slots) { const r = eq.get(s); if (r?.name) c.set(r.name, (c.get(r.name) ?? 0) + 1) }
    return [...c.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
  }
  const cavern = arg('cavern') ?? mostCommon(['Head', 'Hands', 'Body', 'Feet'])!
  const planar = arg('planar') ?? mostCommon(['Planar Sphere', 'Link Rope'])!
  const setIdByName = new Map(exp.relics.map(r => [r.name, r.set_id]))
  // Damage is only counted at equal-or-better SPD and with the current ERR rope kept (Fribbels-benchmark style proxy for
  // what a timeline sim would value): a candidate that lowers SPD or drops an ERR rope scores 0.
  const constrain = arg('constrain', 'on') === 'on'
  const baseSpd = oracle.evaluate(oracle.equipped).stats.SPD
  const ropeIsErr = eq.get('Link Rope')?.mainstat === 'Energy Regeneration Rate'
  const value = (relics: ScannedRelic[]) => {
    const v = oracle.evaluate(relics)
    if (metric === 'spd') return v.stats.SPD
    if (constrain) {
      if (v.stats.SPD < baseSpd - 1e-6) return -Infinity
      const rope = relics.find(x => x.slot === 'Link Rope')
      if (ropeIsErr && rope?.mainstat !== 'Energy Regeneration Rate') return -Infinity
    }
    return v.damage
  }
  const base = value(oracle.equipped)
  const t0 = performance.now()
  const r = rng(424242 + name.length)
  const slots: Record<string, number[]> = {}
  for (const slot of SLOTS) {
    if (!eq.has(slot)) { console.log(`${name}: no ${slot} equipped, skipping slot`); continue }
    const setName = slot === 'Planar Sphere' || slot === 'Link Rope' ? planar : cavern
    const gains: number[] = []
    for (let i = 0; i < K; i++) {
      const cand = randomRelic(r, slot, setIdByName.get(setName)!, setName, `s${i}`)
      const v = value(oracle.equipped.map(e => e.slot === slot ? cand : e as ScannedRelic))
      gains.push(Math.max(0, metric === 'damage' ? v / base - 1 : v - base))
    }
    slots[slot] = gains.sort((a, b) => a - b)
  }
  const summary = Object.fromEntries(CHECKPOINTS.map(N => [N, {
    total: Object.values(slots).reduce((a, s) => a + expectedSlotGain(s, N), 0),
    bySlot: Object.fromEntries(Object.entries(slots).map(([s, g]) => [s, expectedSlotGain(g, N)])),
  }]))
  const fmt = (x: number) => metric === 'damage' ? `${(100 * x).toFixed(2)}%` : `+${x.toFixed(2)}`
  console.log(`${name.padEnd(28)} ${metric.padEnd(6)} ` + CHECKPOINTS.map(N => `${N}: ${fmt(summary[N].total)}`).join('  ') +
    `   [${cavern} / ${planar}; P(one box helps) ${Object.entries(slots).map(([s, g]) => `${s.split(' ').at(-1)} ${(100 * g.filter(x => x > 0).length / g.length).toFixed(0)}%`).join(', ')}; ${((performance.now() - t0) / 1000).toFixed(0)}s]`)
  const dir = join(HSR, 'framework/relics/recon2')
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, `${name.replace(/[^A-Za-z0-9]+/g, '_')}.${metric}.json`),
    JSON.stringify({ character: name, team: mates, metric, cavern, planar, base, samples: K, summary, slots }, null, 1))
}

main()
