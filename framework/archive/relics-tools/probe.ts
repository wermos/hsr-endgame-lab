import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { makeOracle, type ExportFile } from './oracle'

const HSR = resolve(process.cwd(), '../..')
const f = readdirSync(HSR).filter(x => /^archive_output-.*\.json$/.test(x)).sort().at(-1)!
const exp: ExportFile = JSON.parse(readFileSync(join(HSR, f), 'utf-8'))
const o = makeOracle(exp, 'The Herta', ['Anaxa', 'Tribbie', 'Hyacine'])
console.log('weights', o.weights)
let t = performance.now()
const base = o.evaluate(o.equipped)
console.log('first call ms', (performance.now() - t).toFixed(1), 'damage', base.damage.toFixed(0), 'CR', base.stats.CR, 'CD', base.stats.CD, 'ATK', base.stats.ATK)
t = performance.now()
for (let i = 0; i < 200; i++) o.evaluate(o.equipped.map(r => ({ ...r })))
console.log('ms per call', ((performance.now() - t) / 200).toFixed(2))
