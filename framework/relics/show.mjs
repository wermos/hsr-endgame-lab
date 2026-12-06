// Shows relics exactly as the game displays them: percentages TRUNCATED to one decimal, flat stats (incl. SPD) as whole
// numbers (floored). Use this for every relic number shown to the user — never round by hand (ledger row 8).
//   node framework/relics/show.mjs 12236 12430          # by uid
//   node framework/relics/show.mjs --char Phainon       # everything a character wears
// Reads the newest archive_output-*.json in the project folder. No build needed.
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const exportFile = readdirSync(root).filter((f) => /^archive_output-.*\.json$/.test(f)).sort().at(-1)
if (!exportFile) throw new Error(`no archive_output-*.json in ${root}`)
const exp = JSON.parse(readFileSync(join(root, exportFile), 'utf8'))

const NAMES = { HP_: 'HP%', ATK_: 'ATK%', DEF_: 'DEF%', 'CRIT Rate_': 'CRIT Rate', 'CRIT DMG_': 'CRIT DMG',
  'Break Effect_': 'Break Effect', 'Effect RES_': 'Effect RES', 'Effect Hit Rate_': 'Effect Hit Rate' }
/** The game's display rule: percent values truncated to 0.1, flat values floored. Nudge for float noise (21.6 stored as 21.5999…). */
export const showPct = (v) => `${(Math.floor(v * 10 + 1e-6) / 10).toFixed(1)}%`
export const showFlat = (v) => String(Math.floor(v + 1e-6))
const showSub = (key, v) => (key.endsWith('_') ? `${NAMES[key] ?? key} ${showPct(v)}` : `${key} ${showFlat(v)}`)

/** Main stat as the game names it: HP / ATK / DEF are flat only on Head / Hands, a percentage on every other slot. */
const mainOf = (r) => (['HP', 'ATK', 'DEF'].includes(r.mainstat) && !['Head', 'Hands'].includes(r.slot) ? `${r.mainstat}%` : r.mainstat)
function line(r) {
  const owner = exp.characters.find((c) => c.id === r.location)?.name ?? (r.location ? r.location : 'unequipped')
  const subs = r.substats.map((s) => showSub(s.key, +s.value)).join(', ')
  return `${r._uid.padStart(6)}  ${r.slot.padEnd(13)} +${String(r.level).padEnd(2)} ${String(r.set_name ?? r.name ?? r.set_id).padEnd(34)} main ${mainOf(r)}  |  ${subs}  |  ${owner}`
}

const args = process.argv.slice(2)
const ci = args.indexOf('--char')
let relics
if (ci >= 0) {
  const name = args[ci + 1]
  const c = exp.characters.find((x) => x.name === name || x.id === name)
  if (!c) throw new Error(`no character "${name}" in ${exportFile}`)
  relics = exp.relics.filter((r) => r.location === c.id)
} else {
  relics = args.map((uid) => exp.relics.find((r) => r._uid === uid) ?? (() => { throw new Error(`no relic uid ${uid}`) })())
}
console.log(`(${exportFile}; values as the game shows them: % truncated, flat floored)`)
for (const r of relics) console.log(line(r))
