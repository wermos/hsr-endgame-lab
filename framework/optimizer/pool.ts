/**
 * Which relics the optimizer may use, and roster checks (stage-sim-spec.md, "Relic pool", user 2026-12-04).
 *
 * The game has loadouts, so any character may use any relic on the account. The only constraint is inside one endgame
 * mode's roster (the up to 12 characters fielded together): no relic and no light cone may be used by two of them.
 * So the pool is every relic on the account (5-star, at or above `minLevel`); exclusivity inside the roster is the
 * search's job (search.ts `assign` swaps instead of duplicating). `wornOnly` limits the pool to unequipped relics and
 * the roster's own, for a conservative run.
 * Plain data in, plain data out (no NouSR imports), so `node --test` runs it directly.
 */

export interface PoolRelic {
  _uid: string
  slot: string
  rarity: number
  level: number
  /** Character id wearing it, '' when unequipped. */
  location: string
}

export const normName = (s: string): string =>
  s
    .replace(/<[^>]*>/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

export interface PoolOptions {
  /** Character ids of the roster (every member of every team optimized together, optimized or not). */
  rosterChars: Set<string>
  /** Only relics of this rarity or better (default 5). */
  minRarity?: number
  /** Only relics at this level or above (default 0). Relics on roster members are always kept. */
  minLevel?: number
  /** Leave out relics worn by characters outside the roster (default false: loadouts make them usable). */
  unequippedOnly?: boolean
}

/** 'roster': worn by a roster member; 'unequipped'; 'loadout': worn by a character outside the roster (usable via loadouts). */
export type PoolReason = 'roster' | 'unequipped' | 'loadout'

/** Why a relic is in the pool, or undefined when it is not. */
export function poolReason(r: PoolRelic, o: PoolOptions): PoolReason | undefined {
  if (o.rosterChars.has(r.location)) return 'roster'
  if (r.rarity < (o.minRarity ?? 5) || r.level < (o.minLevel ?? 0)) return undefined
  if (r.location === '') return 'unequipped'
  return o.unequippedOnly ? undefined : 'loadout'
}

export function relicPool<T extends PoolRelic>(relics: T[], o: PoolOptions): T[] {
  return relics.filter(r => poolReason(r, o) !== undefined)
}

export interface RosterMember {
  team: string
  key: string
  character: string
  lightCone: string
}

/**
 * What stops a roster from being fielded together: a character in two teams, or one light cone needed by more members
 * than the account has copies of. `lightConeCopies` = copies of each light cone id the account owns.
 */
export function rosterConflicts(
  members: RosterMember[],
  lightConeCopies: Map<string, number>,
  nameOf: (id: string) => string = id => id,
): string[] {
  const out: string[] = []
  const byChar = new Map<string, string[]>()
  const byLc = new Map<string, string[]>()
  for (const m of members) {
    byChar.set(m.character, [...(byChar.get(m.character) ?? []), m.team])
    byLc.set(m.lightCone, [...(byLc.get(m.lightCone) ?? []), `${m.team}/${m.key}`])
  }
  for (const [c, ts] of byChar)
    if (ts.length > 1) out.push(`${nameOf(c)} is in ${ts.length} teams of the roster (${ts.join(', ')}): a character can be fielded once`)
  for (const [lc, users] of byLc) {
    const have = lightConeCopies.get(lc) ?? 0
    if (users.length > have)
      out.push(`light cone ${lc} is used by ${users.length} members (${users.join(', ')}) but the account has ${have}`)
  }
  return out
}
