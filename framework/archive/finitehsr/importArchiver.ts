/**
 * Reliquary Archiver export (format v4) -> FiniteHSR TeamSpec.
 *
 * Every equipped relic becomes an exact RelicPiece: the archiver's per-substat `count` (total rolls)
 * and `step` (sum of roll tiers, 0=low 1=mid 2=high) map 1:1 onto FiniteHSR's `rolls` + `spread`.
 * Run with FiniteHSR's tsx (see run.ps1).
 */
import { readFileSync } from 'node:fs'
import { KITS, KIT_PATH } from '../../tools/FiniteHSR/src/core/kits/index'
import { LIGHT_CONES, RELIC_SETS, PLANAR_SETS, SUBSTAT_TIERS } from '../../tools/FiniteHSR/src/core/gear'
import type { TeamSpec } from '../../tools/FiniteHSR/src/core/battle'
import type { RelicPiece } from '../../tools/FiniteHSR/src/core/entities/Unit'

export interface ArchiverExport {
  characters: Array<{ id: string; name: string; path: string; level: number; eidolon: number
    skills: { basic: number; skill: number; ult: number; talent: number; elation_skill?: number }
    traces: Record<string, boolean> }>
  light_cones: Array<{ id: string; name: string; level: number; superimposition: number; location: string }>
  relics: Array<{ name: string; slot: string; rarity: number; level: number; mainstat: string
    substats: Array<{ key: string; value: number; count: number; step: number }>; location: string }>
}

const norm = (s: string) => s.replace(/<[^>]*>/g, '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '')
const tryKit = (c: { name: string; path: string }) => { try { return kitIdFor(c) } catch { return undefined } }

const SLOT: Record<string, RelicPiece['slot']> = {
  Head: 'head', Hands: 'hands', Body: 'body', Feet: 'feet', 'Planar Sphere': 'sphere', 'Link Rope': 'rope',
}

function mainKey(slot: RelicPiece['slot'], m: string): string {
  if (slot === 'head') return 'hpFlat'
  if (slot === 'hands') return 'atkFlat'
  const dmg = m.match(/^(\w+) DMG Boost$/)
  if (dmg) return `dmg:${dmg[1]}`
  const map: Record<string, string> = {
    HP: 'hpPct', ATK: 'atkPct', DEF: 'defPct', SPD: 'spd', 'CRIT Rate': 'critRate', 'CRIT DMG': 'critDmg',
    'Effect Hit Rate': 'ehr', 'Outgoing Healing Boost': 'outHeal', 'Break Effect': 'be',
    'Energy Regeneration Rate': 'err',
  }
  const k = map[m]
  if (!k) throw new Error(`unknown main stat "${m}" on ${slot}`)
  return k
}

const SUB: Record<string, string> = {
  HP: 'hpFlat', ATK: 'atkFlat', DEF: 'defFlat', HP_: 'hpPct', ATK_: 'atkPct', DEF_: 'defPct', SPD: 'spd',
  'CRIT Rate_': 'critRate', 'CRIT DMG_': 'critDmg', 'Break Effect_': 'be', 'Effect Hit Rate_': 'ehr',
  'Effect RES_': 'effRes',
}

/** split `step` (sum of tiers) across `count` rolls, each tier 0..2 */
function spreadOf(count: number, step: number): number[] {
  const s: number[] = []
  let left = step
  for (let i = 0; i < count; i++) { const t = Math.min(2, left); s.push(t); left -= t }
  if (left > 0) throw new Error(`step ${step} impossible for ${count} rolls`)
  return s
}

const setIdByName = new Map<string, string>([...RELIC_SETS, ...PLANAR_SETS].map(s => [norm(s.name), s.id]))
const coneIdByName = new Map(LIGHT_CONES.map(c => [norm(c.name), c.id]))

export function kitIdFor(c: { name: string; path: string }): string {
  if (c.name === 'Trailblazer') return `trailblazer_${c.path.toLowerCase()}`
  const cands = KITS.filter(k => norm(k.name) === norm(c.name))
  if (cands.length === 1) return cands[0].id
  const byPath = cands.find(k => (KIT_PATH[k.id] ?? '').toLowerCase() === c.path.toLowerCase())
  if (byPath) return byPath.id
  throw new Error(`no FiniteHSR kit for "${c.name}" (${c.path})`)
}

export interface ImportWarning { char: string; msg: string }

export function loadExport(path: string): ArchiverExport {
  return JSON.parse(readFileSync(path, 'utf-8'))
}

/** Build a TeamSpec for one character from the export, using exactly what they have equipped. */
export function teamSpecFor(exp: ArchiverExport, nameOrKit: string, warnings: ImportWarning[] = []): TeamSpec {
  const c = exp.characters.find(ch => tryKit(ch) === nameOrKit) ??
    exp.characters.find(ch => norm(ch.name) === norm(nameOrKit))
  if (!c) throw new Error(`character "${nameOrKit}" not in export`)
  const kitId = kitIdFor(c)
  const warn = (msg: string) => warnings.push({ char: c.name, msg })

  const pieces: RelicPiece[] = []
  for (const r of exp.relics.filter(r => r.location === c.id)) {
    const slot = SLOT[r.slot]
    const setId = setIdByName.get(norm(r.name))
    if (!setId) { warn(`relic set "${r.name}" not in FiniteHSR; piece skipped`); continue }
    if (r.rarity !== 5) warn(`${r.slot} is ${r.rarity}★ — FiniteHSR substat tables are 5★`)
    if (r.level < 15) warn(`${r.slot} is only +${r.level}`)
    pieces.push({
      setId, slot, main: mainKey(slot, r.mainstat), level: r.level, quality: r.rarity as RelicPiece['quality'],
      subs: r.substats.map(s => {
        const stat = SUB[s.key]
        if (!stat || !SUBSTAT_TIERS[stat]) throw new Error(`unknown substat ${s.key}`)
        const spread = spreadOf(s.count, s.step)
        return { stat, tier: spread[0] as 0 | 1 | 2, rolls: s.count, spread }
      }),
    })
  }
  if (pieces.length < 6) warn(`only ${pieces.length}/6 relics equipped`)

  const lc = exp.light_cones.find(l => l.location === c.id)
  let coneId: string | undefined
  if (lc) {
    coneId = coneIdByName.get(norm(lc.name))
    if (!coneId) warn(`light cone "${lc.name}" not in FiniteHSR; running without it`)
  } else warn('no light cone equipped')

  // FiniteHSR: major traces (A2/A4/A6) are always on; `traces` toggles the minor stat nodes,
  // grouped per stat (not per node), so a partially unlocked tree cannot be expressed exactly.
  const t = c.traces
  const majors = ['ability_1', 'ability_2', 'ability_3'].filter(k => k in t && !t[k])
  if (majors.length) warn(`major traces locked (${majors.join(', ')}) but FiniteHSR always applies them`)
  const statNodes = Object.keys(t).filter(k => k.startsWith('stat_'))
  const statOff = statNodes.filter(k => !t[k]).length
  if (statOff) warn(`${statOff}/${statNodes.length} minor stat traces locked; simulated with all unlocked`)
  return {
    kitId,
    name: c.name,
    level: c.level,
    eidolon: c.eidolon,
    levels: { basic: c.skills.basic, skill: c.skills.skill, ult: c.skills.ult, talent: c.skills.talent,
      ...(c.skills.elation_skill != null ? { el_skill: c.skills.elation_skill } : {}) },
    traces: true,
    gear: { coneId, si: lc?.superimposition ?? 1, coneLevel: lc?.level ?? 80, pieces },
  }
}
