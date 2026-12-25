/**
 * The game's relic display rule, in one place (AGENTS.md R1 / B4; ledger row 8): percentages TRUNCATED to one decimal, flat
 * stats (incl. SPD) floored; HP / ATK / DEF main stats are a percentage everywhere but Head / Hands. Used by show.mjs (the CLI)
 * and by the optimizer's reports (upgrade.ts), so every relic shown to the user reads the same and can be found in game.
 * Plain TypeScript (erasable syntax only): Node runs it directly, show.mjs imports it without a build.
 */

export interface DisplayRelic {
  _uid: string
  slot: string
  level: number
  mainstat: string
  set_id?: string
  set_name?: string
  name?: string
  substats: Array<{ key: string; value: number | string }>
}

const NAMES: Record<string, string> = {
  HP_: 'HP%',
  ATK_: 'ATK%',
  DEF_: 'DEF%',
  'CRIT Rate_': 'CRIT Rate',
  'CRIT DMG_': 'CRIT DMG',
  'Break Effect_': 'Break Effect',
  'Effect RES_': 'Effect RES',
  'Effect Hit Rate_': 'Effect Hit Rate',
}
/** Percent values truncated to 0.1 (nudged for float noise: 21.6 stored as 21.5999...). */
export const showPct = (v: number): string => `${(Math.floor(v * 10 + 1e-6) / 10).toFixed(1)}%`
/** Flat values floored. */
export const showFlat = (v: number): string => String(Math.floor(v + 1e-6))
/** A substat line as the game shows it. */
export const showSub = (key: string, v: number): string =>
  key.endsWith('_') ? `${NAMES[key] ?? key} ${showPct(v)}` : `${key} ${showFlat(v)}`
/** A substat key as the game names it. */
export const lineName = (key: string): string => NAMES[key] ?? key
/** Main stat as the game names it: HP / ATK / DEF are flat only on Head / Hands, a percentage on every other slot. */
export const mainOf = (r: { mainstat: string; slot: string }): string =>
  ['HP', 'ATK', 'DEF'].includes(r.mainstat) && !['Head', 'Hands'].includes(r.slot) ? `${r.mainstat}%` : r.mainstat
/** The set's name (the export's `name` is the set name; `set_id` when neither is there). */
export const setOf = (r: DisplayRelic): string => String(r.set_name ?? r.name ?? r.set_id)

/**
 * One relic, identifiable in game: uid, slot, +level, set, main stat, substats now, wearer (show.mjs's line). `pad` aligns the
 * columns for a terminal; without it the fields are joined for a table cell or a sentence (`sep`). `extra` is appended to the
 * substats (e.g. a 3-liner's known 4th line).
 */
export function relicLine(r: DisplayRelic, owner: string, o: { pad?: boolean; extra?: string; sep?: string } = {}): string {
  const subs = r.substats.map(s => showSub(s.key, +s.value)).join(', ') + (o.extra ?? '')
  if (o.pad)
    return `${r._uid.padStart(6)}  ${r.slot.padEnd(13)} +${String(r.level).padEnd(2)} ${setOf(r).padEnd(34)} main ${mainOf(r)}  |  ${subs}  |  ${owner}`
  const sep = o.sep ?? ' | ' // ' · ' in a Markdown table cell, where '|' would split the cell
  return `${r._uid} ${r.slot} +${r.level} ${setOf(r)}, main ${mainOf(r)}${sep}${subs}${sep}${owner}`
}
