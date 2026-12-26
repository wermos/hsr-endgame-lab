/**
 * Candidate pre-ranking: a linear proxy whose weights come from the team sim itself.
 *
 * For each optimized member, the sim is run with small stat bumps on that member alone (a substat line added to a copy
 * of one worn relic; for stats only main stats carry — ERR, Outgoing Healing, the character's element DMG — the worn
 * piece's main stat is swapped). weight[stat] = d(score)/d(stat), in the export's units (percent for % stats). A relic's
 * proxy for a member is sum(weight * value) over its main stat and substats. SPD is two-sided (+/-6) because the sim is
 * a step function of SPD. Flat ATK/HP/DEF weights follow from the % weights through Fribbels' own stat conversion.
 *
 * The proxy only orders candidates; every accepted move is judged by the full sim. Set bonuses are not in the proxy
 * (set moves try them explicitly).
 */
import { ScannerSourceToParser } from '../../tools/nousr/vendor/hsr-optimizer/src/lib/importer/importConfig'
import { getCharacterConfig } from '../../tools/nousr/vendor/hsr-optimizer/src/lib/conditionals/resolver/characterConfigRegistry'
import { getGameMetadata } from '../../tools/nousr/vendor/hsr-optimizer/src/lib/state/gameMetadata'
import { EQUIPMENT } from '../../tools/nousr/src/equipment/index'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'
import type { KernelUnit, ScenarioKernel } from '../../tools/nousr/src/kernel/types'
import type { SetPlan } from './search'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { sustainStatOf, type Sustain } from './sustain'

export type StatVec = Record<string, number>

/** Export substat key -> Fribbels stat name. */
export const SUB_TO_STAT: Record<string, string> = {
  ATK_: 'ATK%',
  HP_: 'HP%',
  DEF_: 'DEF%',
  ATK: 'ATK',
  HP: 'HP',
  DEF: 'DEF',
  SPD: 'SPD',
  'CRIT Rate_': 'CRIT Rate',
  'CRIT DMG_': 'CRIT DMG',
  'Break Effect_': 'Break Effect',
  'Effect Hit Rate_': 'Effect Hit Rate',
  'Effect RES_': 'Effect RES',
}

export interface ParsedRelic {
  set: string
  main: { stat: string; value: number }
  substats: Array<{ stat: string; value: number }>
}

/** The relic as Fribbels' importer reads it (main stat value at the relic's level, substats as in the file). */
export function parseRelic(source: string, r: ScanRelic): ParsedRelic {
  const parser = (ScannerSourceToParser as Record<string, { parseRelic: (x: unknown, y: unknown) => ParsedRelic | null }>)[source]
  const p = parser.parseRelic({ location: '', lock: false, discard: false, name: '', ...r }, {})
  if (!p) throw new Error(`Fribbels cannot read relic ${r._uid} (set_id ${r.set_id})`)
  return p
}

export function statVec(p: ParsedRelic): StatVec {
  const v: StatVec = { [p.main.stat]: p.main.value }
  for (const s of p.substats) v[s.stat] = (v[s.stat] ?? 0) + s.value
  return v
}

export const dot = (w: StatVec, v: StatVec): number => Object.entries(v).reduce((t, [k, x]) => t + (w[k] ?? 0) * x, 0)

const BUMPS: Array<[string, number]> = [
  ['ATK_', 20],
  ['HP_', 20],
  ['DEF_', 25],
  ['CRIT Rate_', 15],
  ['CRIT DMG_', 30],
  ['Break Effect_', 30],
  ['Effect Hit Rate_', 20],
  ['Effect RES_', 20],
  ['SPD', 6],
  ['SPD', -6],
]

let sustainTable: Record<string, unknown> | undefined
/**
 * The sustain floor's entry for a character (sustain.ts; `sustain-stats.json` beside the optimizer sources, read from the bundle in
 * dist/), with its base stat: the character's + the light cone's at level 80 (Fribbels' game data). Undefined: no floor.
 */
export function sustainFor(charId: string, lcId: string | undefined): Sustain | undefined {
  sustainTable ??= JSON.parse(readFileSync(resolve(import.meta.dirname, '../sustain-stats.json'), 'utf8')) as Record<string, unknown>
  const stat = sustainStatOf(sustainTable, charId)
  if (!stat) return undefined
  const md = getGameMetadata() as unknown as {
    characters: Record<string, { stats?: Record<string, number> }>
    lightCones: Record<string, { stats?: Record<string, number> }>
  }
  const c = md.characters[charId]?.stats?.[stat]
  if (c === undefined || !(c > 0)) throw new Error(`sustain floor: no base ${stat} for character ${charId}`)
  const l = lcId ? md.lightCones[lcId]?.stats?.[stat] : 0
  if (l === undefined) throw new Error(`sustain floor: no base ${stat} for light cone ${lcId}`)
  return { stat, base: c + l }
}

export function elementOf(kernelCharId: string): string {
  const c = (getGameMetadata().characters as Record<string, { element?: string }>)[kernelCharId]
  if (!c?.element) throw new Error(`no element for character ${kernelCharId}`)
  return c.element
}

/** A probe: one edited copy of a member's relics, and how its score difference turns into a weight. */
interface Probe {
  member: string
  relics: ScanRelic[]
  solve: (dScore: number, w: StatVec) => void
  order: number
}

/**
 * The probe builds for one member, and a solver turning their evaluations (relative to the unchanged build) into
 * weights. Main-swap probes are solved after the substat probes (they need the ATK% weight).
 */
export function memberProbes(source: string, member: string, worn: ScanRelic[], element: string): Probe[] {
  const probes: Probe[] = []
  const head = worn.find(r => r.slot === 'Head') ?? worn[0]
  const withLine = (key: string, value: number) => worn.map(r => (r === head ? { ...r, substats: [...r.substats, { key, value }] } : r))
  const plus = new Map<string, number>()
  for (const [key, d] of BUMPS) {
    const stat = SUB_TO_STAT[key]
    probes.push({
      member,
      relics: withLine(key, d),
      order: 0,
      solve: (ds, w) => {
        if (key === 'SPD') {
          if (d > 0) plus.set(key, ds)
          else w[stat] = (plus.get(key)! - ds) / (d * -2) // (S(+d) - S(-d)) / 2d
        } else w[stat] = ds / d
      },
    })
  }
  // Main-stat-only stats: swap the worn piece's main stat to the stat (or, when it already is that stat, to ATK%).
  for (const [slot, main] of [
    ['Link Rope', 'Energy Regeneration Rate'],
    ['Body', 'Outgoing Healing Boost'],
    ['Planar Sphere', `${element} DMG Boost`],
  ] as const) {
    const piece = worn.find(r => r.slot === slot)
    if (!piece) continue
    const already = piece.mainstat === main
    const swapped: ScanRelic = { ...piece, mainstat: already ? 'ATK' : main }
    const oldP = parseRelic(source, piece),
      newP = parseRelic(source, swapped)
    const target = parseRelic(source, { ...piece, mainstat: main }).main.stat
    probes.push({
      member,
      relics: worn.map(r => (r === piece ? swapped : r)),
      order: 1,
      solve: (ds, w) => {
        // ds = w[new]*v_new - w[old]*v_old, with the target stat's weight the one unknown.
        if (already) w[target] = ((w[newP.main.stat] ?? 0) * newP.main.value - ds) / oldP.main.value
        else w[target] = (ds + (w[oldP.main.stat] ?? 0) * oldP.main.value) / newP.main.value
      },
    })
  }
  return probes
}

/** Flat ATK/HP/DEF weights from the % weights: Fribbels' panel change per flat point vs per percent. */
export function addFlatWeights(kernel: ScenarioKernel, unit: KernelUnit, source: string, worn: ScanRelic[], w: StatVec): void {
  const head = worn.find(r => r.slot === 'Head') ?? worn[0]
  const panel = (key: string, value: number) =>
    kernel.basicStats(unit, {
      source,
      relics: worn.map(r => (r === head ? { ...r, substats: [...r.substats, { key, value }] } : r)),
    } as never) as unknown as Record<string, number>
  const base = panel('ATK', 0)
  for (const k of ['ATK', 'HP', 'DEF']) {
    const perFlat = (panel(k, 100)[k] - base[k]) / 100
    const perPct = (panel(`${k}_`, 10)[k] - base[k]) / 10
    w[k] = perPct > 0 ? ((w[`${k}%`] ?? 0) * perFlat) / perPct : 0
  }
}

export interface ProbeMember {
  key: string
  member: string
  team: number
  worn: ScanRelic[]
  element: string
  unit: KernelUnit
}

/**
 * Runs every member's probes in one parallel batch and returns weights per member (key), in raw damage of the member's
 * own team per stat unit. `all[team]` = every member's worn relics in that team; `base[team]` = its summed damage.
 */
export async function simWeights(
  members: ProbeMember[],
  all: Array<Record<string, ScanRelic[]>>,
  base: number[],
  source: string,
  kernel: ScenarioKernel,
  evaluate: (builds: Array<{ team: number; relics: Record<string, ScanRelic[]> }>) => Promise<Array<{ sum: number; error?: string }>>,
): Promise<{ weights: Record<string, StatVec>; probes: number }> {
  const probes = members.flatMap(m => memberProbes(source, m.key, m.worn, m.element).map(p => ({ p, m })))
  const evals = await evaluate(probes.map(({ p, m }) => ({ team: m.team, relics: { ...all[m.team], [m.member]: p.relics } })))
  const weights: Record<string, StatVec> = Object.fromEntries(members.map(m => [m.key, {}]))
  for (const order of [0, 1]) {
    probes.forEach(({ p, m }, i) => {
      if (p.order !== order) return
      if (evals[i].error) throw new Error(`gradient probe for ${m.key} failed: ${evals[i].error}`)
      p.solve(evals[i].sum - base[m.team], weights[m.key])
    })
  }
  for (const m of members) addFlatWeights(kernel, m.unit, source, m.worn, weights[m.key])
  return { weights, probes: probes.length }
}

/**
 * Set moves to try for a character: Fribbels' recommended relic sets (4-pc and 2+2) and ornament sets for it
 * (`scoring.simulation`), in its order, keeping only sets NouSR has a module for (others cannot be run).
 */
export function setPlansFor(kernelCharId: string, maxRelic: number, maxPlanar: number): { plans: SetPlan[]; skipped: string[] } {
  const sim = (
    getCharacterConfig(kernelCharId as never)?.scoring as { simulation?: { relicSets?: string[][]; ornamentSets?: string[] } } | undefined
  )?.simulation
  const known = (s: string) => EQUIPMENT.setsByName.has(s)
  const plans: SetPlan[] = []
  const skipped: string[] = []
  const seen = new Set<string>()
  for (const [a, b] of sim?.relicSets ?? []) {
    const key = [a, b].sort().join('+')
    if (seen.has(key)) continue
    seen.add(key)
    if (!known(a) || !known(b)) {
      skipped.push(a === b ? a : `${a} + ${b}`)
      continue
    }
    if (plans.filter(p => p.kind !== 'planar').length < maxRelic)
      plans.push(a === b ? { kind: 'relic4', sets: [a] } : { kind: 'relic22', sets: [a, b] })
  }
  for (const o of sim?.ornamentSets ?? []) {
    if (seen.has(o)) continue
    seen.add(o)
    if (!known(o)) {
      skipped.push(o)
      continue
    }
    if (plans.filter(p => p.kind === 'planar').length < maxPlanar) plans.push({ kind: 'planar', sets: [o] })
  }
  return { plans, skipped }
}
