// Runs the scenarios in this folder with NouSR and prints one line per team run (total damage, stage clear cycle, score).
// Needs tools/nousr/dist/cli.js (`npm run build` in tools/nousr).
//
//   node run.cjs [filter]                    run every *.scenario.json whose name matches the regex `filter`; write X.result.json
//   node run.cjs [filter] --check            run into a temp folder (deleted afterwards) and compare with the stored X.result.json
//                                            instead of overwriting it (exit 1 if any run differs: use it to prove a refactor changes
//                                            nothing). Read-only: it writes nothing in the repo (review F-20).
//   node run.cjs [filter] --scores file      also write the per-run summary rows as JSON (e.g. "-(pf|as)-node" --scores out.json; not kept in the repo);
//                                            with --check the rows are compared with that file instead of written
//   --jobs N                                 run N scenarios at a time (default 3: the CPU is shared); lines print in file order
const { execFile } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const args = process.argv.slice(2)
const check = args.includes('--check')
const scoresAt = args.indexOf('--scores')
const scoresFile = scoresAt >= 0 ? args[scoresAt + 1] : undefined
const jobsAt = args.indexOf('--jobs')
const jobs = jobsAt >= 0 ? Number(args[jobsAt + 1]) : 3
if (!(Number.isInteger(jobs) && jobs >= 1)) {
  console.log('--jobs needs a whole number >= 1')
  process.exit(2)
}
const positional = args.filter(
  (a, i) => !a.startsWith('--') && !(scoresAt >= 0 && i === scoresAt + 1) && !(jobsAt >= 0 && i === jobsAt + 1),
)
const filter = new RegExp(positional[0] ?? '')
const cli = path.join(__dirname, '../../tools/nousr/dist/cli.js')
const nousrDir = path.join(__dirname, '../../tools/nousr')
const tmp = check ? fs.mkdtempSync(path.join(os.tmpdir(), 'nousr-check-')) : undefined

const summary = run => {
  const s = run.stage
  const sc = s?.score
  return `${Math.round(run.total).toLocaleString('en-US').padStart(12)}${s ? `  ${s.cleared ? `cleared in cycle ${s.clear_cycle}` : 'not cleared'}` : ''}${sc ? `  ${sc.points} / ${sc.max} ${'*'.repeat(sc.stars)}` : ''}`
}
/** What --check compares: everything a run reports. */
const key = r => JSON.stringify(r.runs)

/** Runs one scenario into `out`; resolves to the CLI's stderr when it exited non-zero, else undefined. */
const runOne = (f, out) =>
  new Promise(resolve => {
    // Relative to the CLI's cwd, so results record a portable path (no user folder in the repo).
    execFile(
      process.execPath,
      [cli, 'run', path.relative(nousrDir, path.join(__dirname, f)), '-o', out, '--no-color'],
      { cwd: nousrDir, maxBuffer: 1 << 28 },
      (e, _stdout, stderr) => resolve(e ? String(stderr) : undefined),
    )
  })

const rows = []
let differ = 0
const files = fs
  .readdirSync(__dirname)
  .filter(f => f.endsWith('.scenario.json') && filter.test(f))
  .sort()
const outOf = f => {
  const stored = path.join(__dirname, f.replace('.scenario.json', '.result.json'))
  return { stored, out: check ? path.join(tmp, path.basename(stored)) : stored }
}

async function main() {
  // Every scenario first, `jobs` at a time (each its own NouSR process), then the lines in file order.
  const errs = new Map()
  const queue = [...files]
  await Promise.all(
    Array.from({ length: Math.min(jobs, queue.length) }, async () => {
      for (let f; (f = queue.shift()) !== undefined;) errs.set(f, await runOne(f, outOf(f).out))
    }),
  )
  for (const f of files) report(f, errs.get(f))
  finish()
}

function report(f, err) {
  const { stored, out } = outOf(f)
  // The CLI exits non-zero on run warnings too; a written result counts as a run.
  if (!fs.existsSync(out)) {
    console.log(`${f}  FAILED  ${String(err).slice(0, 400)}`)
    differ++
    return
  }
  const r = JSON.parse(fs.readFileSync(out, 'utf8'))
  let verdict = ''
  if (check) {
    const same = fs.existsSync(stored) && key(JSON.parse(fs.readFileSync(stored, 'utf8'))) === key(r)
    if (!same) differ++
    verdict = fs.existsSync(stored) ? (same ? 'same   ' : 'DIFFERS') : 'NEW    '
  }
  for (const run of r.runs) {
    console.log(
      `${verdict} ${f.replace('.scenario.json', '').padEnd(36)} ${run.team.padEnd(28)} ${String(run.enemy_count).padStart(2)} enemies ${summary(run)}`,
    )
    const s = run.stage?.score
    if (s)
      rows.push({
        file: f.replace('.scenario.json', ''),
        team: run.team,
        points: s.points,
        stars: s.stars,
        downed: run.downed.length,
        parts: s.parts.map(p => `${p.label} ${Math.round(p.points)}${p.detail ? ` (${p.detail})` : ''}`).join('; '),
        stats: s.stats,
      })
  }
}

function finish() {
  const scoresText = JSON.stringify(rows, null, 2) + '\n'
  if (scoresFile && !check) fs.writeFileSync(path.resolve(__dirname, scoresFile), scoresText)
  if (scoresFile && check) {
    const at = path.resolve(__dirname, scoresFile)
    const same = fs.existsSync(at) && JSON.stringify(JSON.parse(fs.readFileSync(at, 'utf8'))) === JSON.stringify(rows)
    if (!same) differ++
    console.log(`${fs.existsSync(at) ? (same ? 'same   ' : 'DIFFERS') : 'MISSING'} scores file ${scoresFile}`)
  }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true })
  if (check) {
    console.log(`${files.length} scenarios, ${differ} differ from the stored results`)
    process.exitCode = differ > 0 ? 1 : 0
  }
}

main()
