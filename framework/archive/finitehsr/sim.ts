/**
 * Run a FiniteHSR battle with your own builds from a Reliquary Archiver export.
 *
 *   npx tsx sim.ts --team "Phainon,Sunday,Tribbie,Dan Heng • Permansor Terrae" [--encounter moc12] [--cycles 5]
 *                  [--seed 1] [--export path.json] [--json out.json]
 *
 * Names are in-game names (or FiniteHSR kit ids). Encounters: mob, boss, moc12, pf, as.
 */
import { readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { runBattle, ENCOUNTER_PRESETS, type TeamSpec } from '../../tools/FiniteHSR/src/core/battle'
import { LIGHT_CONES } from '../../tools/FiniteHSR/src/core/gear'
import { loadExport, teamSpecFor, type ImportWarning } from './importArchiver'

const HSR_DIR = resolve(import.meta.dirname, '../..')

function arg(name: string, def?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? process.argv[i + 1] : def
}

function latestExport(): string {
  const files = readdirSync(HSR_DIR).filter(f => /^archive_output-.*\.json$/.test(f)).sort()
  if (!files.length) throw new Error(`no archive_output-*.json in ${HSR_DIR}`)
  return join(HSR_DIR, files[files.length - 1])
}

export interface SimResult {
  team: string[]; encounter: string; cycles: number; seed: number
  avElapsed: number; endReason?: string; total: number
  members: Array<{ name: string; damage: number; share: number; bySkill: Record<string, number> }>
  warnings: ImportWarning[]
}

export interface SimOptions {
  /** override every enemy's HP (e.g. 1e12 for an unkillable dummy so damage isn't capped by kills) */
  enemyHp?: number
  /** override the enemy count of every group */
  targets?: number
  /** write the engine's battle log lines here */
  logFile?: string
  /** starting energy fraction for every member (NouSR default 0.5) */
  energyStart?: number
  /** every member uses their Technique before the fight */
  techniques?: boolean
}

const ALL_ELEMS = ['Physical', 'Fire', 'Ice', 'Wind', 'Lightning', 'Quantum', 'Imaginary'] as const

/** NouSR's "generic-moc" enemy (data/enemies/generic-moc.json, 4.7 game data), weak to everything,
 *  so the two sims can be compared on identical input. Toughness 480 internal = 160 bar. */
export const GENERIC_MOC = {
  id: 'generic-moc', mode: 'Memory of Chaos (NouSR generic)', cycles: 5,
  waves: [[{ name: 'Generic MoC 12', count: 1, hp: 2_904_993, spd: 158.4, level: 95, toughness: 160, atk: 625.5,
    weaknesses: [...ALL_ELEMS], res: Object.fromEntries(ALL_ELEMS.map(e => [e, 0])), effectRes: 0 }]],
}

export function simulate(team: TeamSpec[], encounter: string, cycles: number, seed: number,
  warnings: ImportWarning[] = [], opts: SimOptions = {}): SimResult {
  const base = encounter === 'generic-moc' ? GENERIC_MOC : ENCOUNTER_PRESETS[encounter]
  if (!base) throw new Error(`unknown encounter "${encounter}" (generic-moc, ${Object.keys(ENCOUNTER_PRESETS).join(', ')})`)
  const enc = { ...base, cycles, waves: base.waves.map(w => w.map(g => ({
    ...g, ...(opts.enemyHp ? { hp: opts.enemyHp } : {}), ...(opts.targets ? { count: opts.targets } : {}) }))) }
  if (opts.energyStart !== undefined) for (const t of team) t.energyStartFrac = opts.energyStart
  const sim = runBattle({ team, encounter: enc as never, enemy: enc.waves[0][0] as never, cycles, seed,
    techniques: opts.techniques ? team.map(t => t.kitId) : undefined })
  if (opts.logFile) writeFileSync(opts.logFile, sim.logLines.join('\n'))
  // `ownerDamage` is keyed by unit id and credits summons/memosprites to their owner;
  // `accounts` is keyed by unit display name (per-skill breakdown).
  const units = sim.units()
  const rows = team.map((t, i) => {
    const unit = units.filter(u => u.kind === 'char')[i]
    const acc = sim.accounts.get(unit?.name ?? '')
    const owned = unit ? sim.ownerDamage.get(unit.id) : undefined
    return { name: t.name ?? t.kitId, damage: owned ?? acc?.total ?? 0, bySkill: acc?.bySkill ?? {} }
  })
  const total = rows.reduce((a, r) => a + r.damage, 0)
  return {
    team: team.map(t => t.name ?? t.kitId), encounter, cycles, seed,
    avElapsed: sim.avElapsed, endReason: sim.endReason, total,
    members: rows.map(r => ({ ...r, share: total ? r.damage / total : 0 })),
    warnings,
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const names = (arg('team') ?? '').split(',').map(s => s.trim()).filter(Boolean)
  if (names.length < 1 || names.length > 4) { console.error('give --team with 1-4 comma-separated names'); process.exit(2) }
  const exp = loadExport(arg('export') ?? latestExport())
  const warnings: ImportWarning[] = []
  const team = names.map(n => teamSpecFor(exp, n, warnings))
  // --lc "The Herta=Today Is Another Peaceful Day:5;Tribbie=Dance! Dance! Dance!:5"
  for (const spec of (arg('lc') ?? '').split(';').map(s => s.trim()).filter(Boolean)) {
    const [who, cone] = spec.split('=')
    const [coneName, si] = cone.split(':')
    const t = team.find(m => m.name === who.trim())
    const c = LIGHT_CONES.find(l => l.name.toLowerCase() === coneName.trim().toLowerCase())
    if (!t || !c) throw new Error(`--lc: unknown member or light cone in "${spec}"`)
    t.gear = { ...t.gear, coneId: c.id, si: Number(si ?? 1), coneLevel: 80 }
  }
  const r = simulate(team, arg('encounter', 'moc12')!, Number(arg('cycles', '5')), Number(arg('seed', '1')), warnings, {
    enemyHp: arg('enemy-hp') ? Number(arg('enemy-hp')) : undefined,
    targets: arg('targets') ? Number(arg('targets')) : undefined,
    logFile: arg('log'),
    energyStart: arg('energy') ? Number(arg('energy')) : undefined,
    techniques: process.argv.includes('--techniques'),
  })
  const fmt = (n: number) => Math.round(n).toLocaleString('en-US')
  console.log(`${r.team.join(' / ')}  ·  ${r.encounter}, ${r.cycles} cycles, seed ${r.seed}`)
  console.log(`AV elapsed ${r.avElapsed.toFixed(1)}  ·  end: ${r.endReason ?? '-'}`)
  for (const m of r.members) console.log(`  ${m.name.padEnd(30)} ${fmt(m.damage).padStart(14)}  ${(m.share * 100).toFixed(1).padStart(5)}%`)
  console.log(`  ${'TOTAL'.padEnd(30)} ${fmt(r.total).padStart(14)}`)
  for (const w of r.warnings) console.log(`  ! ${w.char}: ${w.msg}`)
  const out = arg('json')
  if (out) { writeFileSync(out, JSON.stringify(r, null, 2)); console.log(`wrote ${out}`) }
}
