/**
 * Falsifiable predictions: what the in-game character screen should show, now and after equipping given relics.
 * The numbers come from the same pipeline every tool uses (export import -> Fribbels' stat code), so a mismatch on the
 * character screen means something upstream is wrong.
 *
 *   node dist/predict.js --char "Rin Tohsaka" [--equip 16557,12236]
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { makeOracle, type ExportFile, type ExportRelic } from './oracle'

const HSR = (() => {
  let d = import.meta.dirname
  for (let i = 0; i < 6; i++) {
    if (readdirSync(d).some(x => /^archive_output-.*\.json$/.test(x))) return d
    d = resolve(d, '..')
  }
  throw new Error('export not found')
})()
const arg = (n: string) => {
  const i = process.argv.indexOf(`--${n}`)
  return i >= 0 ? process.argv[i + 1] : undefined
}

const exp: ExportFile = JSON.parse(
  readFileSync(
    join(
      HSR,
      readdirSync(HSR)
        .filter(x => /^archive_output-.*\.json$/.test(x))
        .sort()
        .at(-1)!,
    ),
    'utf-8',
  ),
)
const o = makeOracle(exp, arg('char')!, [])
const now = o.panel(o.equipped)
let after = now
const swaps = (arg('equip') ?? '').split(',').filter(Boolean)
if (swaps.length) {
  const build = new Map(o.equipped.map(r => [r.slot, r as ExportRelic]))
  for (const uid of swaps) {
    const r = exp.relics.find(x => x._uid === uid)
    if (!r) throw new Error(`no relic uid ${uid}`)
    build.set(r.slot, r)
  }
  after = o.panel([...build.values()])
}
// The game shows ATK/HP/DEF and SPD as whole numbers (SPD truncated), percentages truncated to one decimal
// (ledger P1–P4, 2026-12-04: every rounded prediction was 0.1 high exactly where truncation differs).
// Fribbels keeps stats in 32-bit floats (relative error ~6e-8), so nudge before truncating: 21.6 stored as 21.5999…
// must show 21.6. A 1e-6 nudge was too small at 48% (Sparxie/SW LV.999 Elation 47.99997 showed 47.9; game 48.0,
// ledger row 15); 1e-3 of a tenth-percent is far above float noise and far below any real 0.1 step.
const pct = (v: number) => `${(Math.floor(1000 * v + 1e-3) / 10).toFixed(1)}%  (exact ${(100 * v).toFixed(3)})`
const rows: Array<[string, string, (v: number) => string]> = [
  ['HP', 'HP', v => String(Math.floor(v))],
  ['ATK', 'ATK', v => String(Math.floor(v))],
  ['DEF', 'DEF', v => String(Math.floor(v))],
  ['SPD', 'SPD', v => `${Math.floor(v)}  (exact ${v.toFixed(2)})`],
  ['CR', 'CRIT Rate', v => pct(v)],
  ['CD', 'CRIT DMG', v => pct(v)],
  ['BE', 'Break Effect', v => pct(v)],
  ['EHR', 'Effect Hit Rate', v => pct(v)],
  ['RES', 'Effect RES', v => pct(v)],
  ['ERR', 'Energy Regen', v => pct(v)],
  ['OHB', 'Outgoing Healing', v => pct(v)],
  ['elation', 'Elation', v => pct(v ?? 0)],
]
console.log(`${o.character.name} — predicted character-screen stats${swaps.length ? ` (now → after equipping ${swaps.join(', ')})` : ''}`)
for (const [k, label, f] of rows) {
  const a = f(now[k]),
    b = f(after[k])
  console.log(`  ${label.padEnd(18)} ${a.padStart(20)}${swaps.length ? `  →  ${b}${a === b ? '' : '   (changes)'}` : ''}`)
}
console.log(
  '  (Out of combat, as the character screen shows: set 2-pc stats and unconditional light cone stats included, conditional buffs not. ±1 on flat stats is rounding.)',
)
