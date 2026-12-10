/**
 * Banked Memory of Chaos nodes (user, 2026-12-10): relics worn by the characters of an already-cleared node cannot be used on
 * another node; moving them resets that node. Starward's `--banked team@node` pins the team to its node in every roster and locks
 * its members' relics (as the account wears them) out of every other team's pool: in the per-team search (step 2, whose builds
 * the setting check reads) and in the joint search (the banked members are held, so the search never takes their pieces).
 * Pure helpers here; starward.ts wires them.
 */

import type { Build } from './search'

/** `team@node` items -> the banked team per node (undefined = open). Throws on a bad item, an unknown team or a node twice. */
export function parseBanked(spec: string | undefined, teams: string[], nodes: number): Array<string | undefined> {
  const out: Array<string | undefined> = Array.from({ length: nodes }, () => undefined)
  if (spec === undefined || spec.trim() === '') return out
  for (const raw of spec.split(',')) {
    const item = raw.trim()
    const m = /^([^@\s]+)@n?(\d+)$/.exec(item)
    if (!m) throw new Error(`--banked: "${item}" is not team@node (e.g. herta_anaxa@3)`)
    const [, team, nodeText] = m
    const node = Number(nodeText)
    if (!teams.includes(team)) throw new Error(`--banked: no candidate team "${team}" (${teams.join(', ')})`)
    if (node < 1 || node > nodes) throw new Error(`--banked: node ${node} is not 1-${nodes}`)
    if (out[node - 1] !== undefined) throw new Error(`--banked: node ${node} given twice (${out[node - 1]}, ${team})`)
    if (out.includes(team)) throw new Error(`--banked: team "${team}" banked on two nodes`)
    out[node - 1] = team
  }
  return out
}

/** Every relic worn (in `original`) by the given roster keys. */
export function relicsOf(original: Build, keys: Iterable<string>): Set<string> {
  const out = new Set<string>()
  for (const k of keys) for (const uid of Object.values(original[k] ?? {})) out.add(uid)
  return out
}

/**
 * The relics a search over `ownKeys` may not use: the locked ones, minus any its own members wear in `original` (the same
 * character in a banked team and in this one wears the same pieces; such a team cannot be fielded beside the banked one anyway).
 */
export function excludedFor(locked: Set<string>, original: Build, ownKeys: string[]): Set<string> {
  const own = relicsOf(original, ownKeys)
  return new Set([...locked].filter(uid => !own.has(uid)))
}
