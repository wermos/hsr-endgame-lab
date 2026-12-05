// Runs every *-pf-node*.scenario.json and *-as-node*.scenario.json here and prints each node's score.
// From framework/nousr: node run-pf-as.cjs   (needs tools/nousr/dist/cli.js: npm run build there)
const { execFileSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const cli = path.join(__dirname, '../../tools/nousr/dist/cli.js')
const files = fs.readdirSync(__dirname).filter((f) => /-(pf|as)-node\d\.scenario\.json$/.test(f)).sort()
const rows = []
for (const f of files) {
  const out = f.replace('.scenario.json', '.result.json')
  try {
    execFileSync(process.execPath, [cli, 'run', path.join(__dirname, f), '-o', path.join(__dirname, out), '--no-color'], { stdio: 'pipe' })
  } catch (e) {
    if (!fs.existsSync(path.join(__dirname, out))) { console.log(f, 'FAILED', String(e.stderr).slice(0, 400)); continue }
  }
  const r = JSON.parse(fs.readFileSync(path.join(__dirname, out), 'utf8'))
  for (const run of r.runs) {
    const s = run.stage.score
    const parts = s.parts.map((p) => `${p.label} ${Math.round(p.points)}${p.detail ? ` (${p.detail})` : ''}`).join('; ')
    rows.push({ file: f.replace('.scenario.json', ''), team: run.team, points: s.points, stars: s.stars, downed: run.downed.length, parts, stats: s.stats })
    console.log(`${f.replace('.scenario.json', '').padEnd(24)} ${run.team.padEnd(14)} ${String(s.points).padStart(6)} / ${s.max}  ${'*'.repeat(s.stars).padEnd(3)}  downed ${run.downed.length}  ${parts}  ${JSON.stringify(s.stats)}`)
  }
}
fs.writeFileSync(path.join(__dirname, 'pf-as-scores.json'), JSON.stringify(rows, null, 2) + '\n')
