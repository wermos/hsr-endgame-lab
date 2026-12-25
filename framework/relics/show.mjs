// Shows relics exactly as the game displays them: percentages TRUNCATED to one decimal, flat stats (incl. SPD) as whole
// numbers (floored). Use this for every relic number shown to the user — never round by hand (ledger row 8).
//   node framework/relics/show.mjs 12236 12430          # by uid
//   node framework/relics/show.mjs --char Phainon       # everything a character wears
// Reads the newest archive_output-*.json in the project folder. No build needed. A 3-line relic also shows its decided 4th line.
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { relicLine, showSub } from './display.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const exportFile = readdirSync(root)
  .filter(f => /^archive_output-.*\.json$/.test(f))
  .sort()
  .at(-1)
if (!exportFile) throw new Error(`no archive_output-*.json in ${root}`)
const exp = JSON.parse(readFileSync(join(root, exportFile), 'utf8'))

// The display rule lives in display.ts (shared with the optimizer's reports); re-exported for existing importers.
export { showPct, showFlat } from './display.ts'

function line(r) {
  const owner = exp.characters.find(c => c.id === r.location)?.name ?? (r.location ? r.location : 'unequipped')
  // A 3-line relic's 4th line is already decided (the export's preview_substats): it is added at +3.
  const pv = (r.preview_substats ?? []).map(s => showSub(s.key, +s.value)).join(', ')
  return relicLine(r, owner, { pad: true, ...(pv && { extra: `, 4th at +3: ${pv}` }) })
}

const args = process.argv.slice(2)
const ci = args.indexOf('--char')
let relics
if (ci >= 0) {
  const name = args[ci + 1]
  const c = exp.characters.find(x => x.name === name || x.id === name)
  if (!c) throw new Error(`no character "${name}" in ${exportFile}`)
  relics = exp.relics.filter(r => r.location === c.id)
} else {
  relics = args.map(
    uid =>
      exp.relics.find(r => r._uid === uid) ??
      (() => {
        throw new Error(`no relic uid ${uid}`)
      })(),
  )
}
console.log(`(${exportFile}; values as the game shows them: % truncated, flat floored)`)
for (const r of relics) console.log(line(r))
