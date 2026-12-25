/**
 * Damage oracle: Fribbels' damage kernel (through NouSR's adapter) priced on a character's actual relics.
 *
 * damage(relics) = sum over Fribbels' default combo for the character (`scoring.simulation.comboTurnAbilities`,
 * e.g. The Herta: Skill, Ult, Skill, Skill) of one use of each ability, expected value over crits, against the
 * primary target, with the character's real light cone/eidolon and the real teammates' buffs at Fribbels' defaults.
 *
 * It is a static snapshot: no turn order, so SPD only counts where a kit or set reads it. Used to compare one relic
 * choice against another for the same character, team and enemy, never across characters.
 */
import { FribbelsKernel } from '../../tools/nousr/src/kernel/fribbels/fribbelsKernel'
import type { KernelTeammate, KernelUnit, ScannedRelic } from '../../tools/nousr/src/kernel/types'
import { getCharacterConfig } from '../../tools/nousr/vendor/hsr-optimizer/src/lib/conditionals/resolver/characterConfigRegistry'
import { getAbilityKind } from '../../tools/nousr/vendor/hsr-optimizer/src/lib/optimization/rotation/turnAbilityConfig'

export interface ExportChar {
  id: string
  name: string
  path: string
  eidolon: number
  ability_version?: number
}
export interface ExportLc {
  id: string
  superimposition: number
  location: string
}
export interface ExportRelic extends ScannedRelic {
  level: number
  rarity: number
  location: string
  _uid: string
  preview_substats?: Array<{ key: string; value: number; count: number; step: number }>
}
export interface ExportFile {
  source: string
  characters: ExportChar[]
  light_cones: ExportLc[]
  relics: ExportRelic[]
}

const kernel = new FribbelsKernel()

const norm = (s: string) =>
  s
    .replace(/<[^>]*>/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

export function findChar(exp: ExportFile, name: string): ExportChar {
  const hits = exp.characters.filter(c => norm(c.name) === norm(name) || c.id === name)
  if (hits.length !== 1) throw new Error(`"${name}": ${hits.length ? 'ambiguous, use the character id' : 'not in export'}`)
  return hits[0]
}

function unitOf(exp: ExportFile, c: ExportChar): KernelUnit {
  const lc = exp.light_cones.find(l => l.location === c.id)
  if (!lc) throw new Error(`${c.name} has no light cone equipped`)
  return {
    characterId: kernel.characterId(c.id, c.ability_version || undefined),
    eidolon: c.eidolon,
    lightConeId: lc.id,
    superimposition: lc.superimposition,
  }
}

export function equippedRelics(exp: ExportFile, c: ExportChar): ExportRelic[] {
  return exp.relics.filter(r => r.location === c.id)
}

/** Ability kind -> uses in Fribbels' default combo for this character. */
export function comboWeights(characterId: string): Record<string, number> {
  const cfg = getCharacterConfig(characterId as never)
  const combo = (cfg?.scoring as { simulation?: { comboTurnAbilities?: string[] } } | undefined)?.simulation?.comboTurnAbilities
  const w: Record<string, number> = {}
  if (!combo) return w // supports: no damage combo; only stat metrics apply
  for (const name of combo) {
    if (name === 'NULL') continue
    const kind = getAbilityKind(name as never) as string
    w[kind] = (w[kind] ?? 0) + 1
  }
  return w
}

export interface Oracle {
  character: ExportChar
  weights: Record<string, number>
  equipped: ExportRelic[]
  /** Combo damage and in-combat stats with these six (or fewer) relics. */
  evaluate(relics: ScannedRelic[]): { damage: number; stats: Record<string, number> }
  /** Out-of-combat stats (what the in-game character screen shows) with these relics. */
  panel(relics: ScannedRelic[]): Record<string, number>
}

export function makeOracle(exp: ExportFile, charName: string, teamNames: string[], enemyCount = 1): Oracle {
  const c = findChar(exp, charName)
  const attacker = unitOf(exp, c)
  const teammates: KernelTeammate[] = teamNames.map(n => unitOf(exp, findChar(exp, n)))
  const weights = comboWeights(attacker.characterId)
  return {
    character: c,
    weights,
    equipped: equippedRelics(exp, c),
    evaluate(relics) {
      const res = kernel.actionDamage({
        attacker,
        teammates,
        build: { source: exp.source, relics },
        enemy: { count: enemyCount },
      })
      let damage = 0
      for (const [kind, n] of Object.entries(weights)) damage += n * (res.damage[kind] ?? 0)
      return { damage, stats: res.stats as unknown as Record<string, number> }
    },
    panel(relics) {
      return kernel.basicStats(attacker, { source: exp.source, relics }) as unknown as Record<string, number>
    },
  }
}
