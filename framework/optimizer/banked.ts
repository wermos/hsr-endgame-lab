/**
 * Banked Memory of Chaos nodes (user, 2026-12-10): relics worn by the characters of an already-cleared node cannot be used on
 * another node; moving them resets that node. Starward's `--banked team@node[:setting]` pins the team to its node in every roster
 * (replayed under the setting it cleared with, when given) and locks
 * its members' relics (as the account wears them) out of every other team's pool: in the per-team search (step 2, whose builds
 * the setting check reads) and in the joint search (the banked members are held, so the search never takes their pieces).
 * Pure helpers here; starward.ts wires them.
 */

import type { Build } from './search'

/**
 * One `--banked` item: `team@node`, or `team@node:setting` where `setting` is the setting label the node was cleared with, as
 * Starward prints it (e.g. `archer_rmc@1:policy=n1_video`). Without it the banked team replays its default setting.
 */
const ITEM = /^([^@\s:]+)@n?(\d+)(?::(.*))?$/

/** `team@node[:setting]` items -> the banked team per node (undefined = open). Throws on a bad item, an unknown team or a node twice. */
export function parseBanked(spec: string | undefined, teams: string[], nodes: number): Array<string | undefined> {
  return parseBankedItems(spec, teams, nodes).map(x => x?.team)
}

/**
 * The setting each banked node was played with (user 2026-12-12): a cleared node is replayed as it was cleared, not under its
 * default setting, so the value engine (recon / upgrade / farm / set ceiling) prices its members on the play that cleared.
 * undefined = open node, or banked with no setting given (the default is replayed).
 */
export function parseBankedSettings(spec: string | undefined, teams: string[], nodes: number): Array<string | undefined> {
  return parseBankedItems(spec, teams, nodes).map(x => x?.setting)
}

function parseBankedItems(spec: string | undefined, teams: string[], nodes: number): Array<{ team: string, setting?: string } | undefined> {
  const out: Array<{ team: string, setting?: string } | undefined> = Array.from({ length: nodes }, () => undefined)
  if (spec === undefined || spec.trim() === '') return out
  for (const raw of spec.split(',')) {
    const item = raw.trim()
    const m = ITEM.exec(item)
    if (!m) throw new Error(`--banked: "${item}" is not team@node[:setting] (e.g. herta_anaxa@3, archer_rmc@1:policy=n1_video)`)
    const [, team, nodeText, settingText] = m
    const setting = settingText?.trim()
    if (settingText !== undefined && !setting) throw new Error(`--banked: "${item}" has an empty setting after ':'`)
    const node = Number(nodeText)
    if (!teams.includes(team)) throw new Error(`--banked: no candidate team "${team}" (${teams.join(', ')})`)
    if (node < 1 || node > nodes) throw new Error(`--banked: node ${node} is not 1-${nodes}`)
    if (out[node - 1] !== undefined) throw new Error(`--banked: node ${node} given twice (${out[node - 1]!.team}, ${team})`)
    if (out.some(x => x?.team === team)) throw new Error(`--banked: team "${team}" banked on two nodes`)
    out[node - 1] = { team, ...(setting && { setting }) }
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
