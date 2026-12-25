#!/usr/bin/env node
// In-game anchors as executable checks (standards S3; README.md here). Runs each anchor's scenario with NouSR
// (tools/nousr/dist/cli.js, as framework/nousr/run.cjs does: cwd tools/nousr, scenario path relative to it, result to a temp
// folder), reads the anchor's quantity and compares it with the game's observed value:
//
//   PASS     declared pass, within the tolerance
//   GAP      declared gap, outside the tolerance but inside its gap bound (documented, fine)
//   PROMOTE  declared gap, now within the tolerance: move it into the gate (status "pass")
//   FAIL     declared pass now outside the tolerance, or a gap outside its bound, or no value (the sim did not clear)
//   KNOWN-FAIL  a FAIL the user decided to keep as a failure (`known_failure`): printed, counted, does not stop the gate
//   FIXED    an anchor with `known_failure` no longer fails: remove the field (with a ledger row); stops the gate until then
//   SKIP     the scenario's export is not on this machine (anchors run locally only)
//
//   node framework/validation/anchors/run.mjs [id-regex]
//
// Exit code 1 only on a FAIL or a FIXED (or a broken anchor file). Each scenario runs once however many anchors read it, `--jobs`
// (default 3) at a time; the lines print in anchor order.
// Writes nothing in the repository. The summary line also says when the stored spread file (below) is stale (a warning only).
//
// Spread mode (opt-in, not part of the gate; user decision 2026-12-09 (a), ledger 140 / 143):
//
//   node framework/validation/anchors/run.mjs --spread [n] [--seed s] [--jobs j] [--write] [id-regex]
//
// runs each scenario as NouSR's Monte Carlo over random enemy targets (`cli.js run --random n --random-seed s`; n = 200 and
// s = 1 by default; each scenario's seeds in parts of 25 seeds, one NouSR process per part, `--jobs` (default 3) parts at a time,
// merged back in seed order (perf-2026-12.md: every seed is its own battle, so the parts give the same seeds) and prints, per anchor (all kinds but `stat`), the EV value (the gate's
// number), the game's, the seeds' mean and 5-95% range and where the game value falls among the seeds. `--write` stores the
// result as spread/spread-<date>.json (provenance, every seed's value) and spread/spread-<date>.txt; objective.ts's error bars are set
// from the newest stored file (objective.test.ts checks them against it). Exit code 1 only on a broken anchor or a failed run.

import { execFile } from 'node:child_process'
import fs from 'node:fs'
import os, { availableParallelism } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { gitCommit } from '../../optimizer/provenance.ts'
import { classify, line, loadAnchors, readQuantity, seedResults, SPREAD_KINDS, spreadLine, spreadOf, spreadStaleness } from './anchors.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..', '..', '..')
const nousr = path.join(root, 'tools', 'nousr')
const cli = path.join(nousr, 'dist', 'cli.js')
/** Stored spread files (a subfolder: every *.json here is an anchor). */
const spreadDir = path.join(here, 'spread')

const argv = process.argv.slice(2)
const flagAt = name => argv.indexOf(name)
const spreadMode = flagAt('--spread') >= 0
/** Flags and the values they take (a value is not the id filter). */
const takesValue = new Set(['--seed', '--jobs'])
const isCount = i => i > 0 && argv[i - 1] === '--spread' && /^\d+$/.test(argv[i])
const positional = argv.filter((a, i) => !a.startsWith('--') && !takesValue.has(argv[i - 1]) && !isCount(i))
const numFlag = (name, dflt) => {
  const i = flagAt(name)
  if (i < 0) return dflt
  const v = Number(argv[i + 1])
  if (!Number.isInteger(v)) {
    console.log(`${name} needs a whole number`)
    process.exit(2)
  }
  return v
}
const seeds = spreadMode && isCount(flagAt('--spread') + 1) ? Number(argv[flagAt('--spread') + 1]) : 200
const baseSeed = numFlag('--seed', 1)
// CPU is shared (common rules): 3 processes by default; a larger --jobs when the machine is free (at most one per core).
const jobs = Math.min(availableParallelism(), Math.max(1, numFlag('--jobs', 3)))
/** Seeds per NouSR process in spread mode (a scenario's seeds run as parts on several processes, merged in seed order). */
const SEED_PART = 25
if (spreadMode && !(seeds >= 1)) {
  console.log('--spread needs at least 1 seed')
  process.exit(2)
}

const filter = new RegExp(positional[0] ?? '')
let anchors
try {
  anchors = loadAnchors(here).filter(a => filter.test(a.id))
} catch (e) {
  console.log(String(e.message))
  process.exit(1)
}
if (!fs.existsSync(cli)) {
  console.log(`no ${path.relative(root, cli)}: build NouSR first (npm run build in tools/nousr)`)
  process.exit(1)
}

/**
 * Why a scenario cannot run: { skip } when its export is not on this machine, { error } when the account is a wildcard (it
 * follows the newest export, so the anchor would silently move to other builds); null when it can run.
 */
function accountProblem(scenarioFile, scenario) {
  if (typeof scenario.account !== 'string') return null // inline account (showcases) or none
  if (scenario.account.includes('*')) return { error: `account "${scenario.account}" follows the newest export: an anchor must be pinned` }
  const at = path.resolve(path.dirname(scenarioFile), scenario.account)
  return fs.existsSync(at) ? null : { skip: `export ${path.basename(at)} not on this machine` }
}

/** The scenario file and its export's name ('inline' for a showcase's inline account), or a skip / error. */
function prepare(rel) {
  const file = path.join(root, rel)
  if (!fs.existsSync(file)) return { error: `scenario ${rel} not found` }
  const scenario = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, '')) // some scenario files start with a BOM
  const problem = accountProblem(file, scenario)
  if (problem) return problem
  return { file, export: typeof scenario.account === 'string' ? path.basename(scenario.account) : 'inline' }
}

/** The newest stored spread file (spread/spread-<date>.json), or null. */
function newestSpreadFile() {
  if (!fs.existsSync(spreadDir)) return null
  const fs_ = fs
    .readdirSync(spreadDir)
    .filter(f => /^spread-\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort()
  return fs_.length ? fs_[fs_.length - 1] : null
}

/** A warning when the stored spread file no longer matches today's engine (never fails the gate). */
function spreadNote() {
  const f = newestSpreadFile()
  if (!f) return '; no stored spread file (run.mjs --spread --write)'
  const w = spreadStaleness(JSON.parse(fs.readFileSync(path.join(spreadDir, f), 'utf8')), gitCommit(nousr).commit, loadAnchors(here))
  return w.length
    ? `; WARNING ${f} is stale (${w.join('; ')}): rerun run.mjs --spread --write and review objective.ts's bars`
    : `; ${f} current`
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anchors-'))
try {
  if (spreadMode) await spread()
  else await gate()
} finally {
  fs.rmSync(tmp, { recursive: true, force: true })
}

/** `todo` (async functions) with at most `jobs` running at a time; resolves when all are done. */
async function inParallel(todo) {
  const queue = [...todo]
  await Promise.all(
    Array.from({ length: Math.min(jobs, queue.length) }, async () => {
      for (let f; (f = queue.shift()) !== undefined;) await f()
    }),
  )
}

async function gate() {
  const results = new Map() // scenario path -> { result } | { skip } | { error }
  const counts = { PASS: 0, GAP: 0, PROMOTE: 0, FAIL: 0, 'KNOWN-FAIL': 0, FIXED: 0, SKIP: 0 }
  // Every scenario first (`--jobs` at a time), then the anchors in order.
  const scenarios = [...new Set(anchors.map(a => a.scenario))]
  await inParallel(
    scenarios.map((s, n) => async () => {
      let entry = prepare(s)
      if (entry.file) {
        const out = path.join(tmp, `${n}.result.json`)
        // --enemy-log: the stage enemies' actions for `enemy_action_av` anchors (ally-only results are unchanged by it).
        const err = await new Promise(resolve =>
          execFile(
            process.execPath,
            [cli, 'run', path.relative(nousr, entry.file), '-o', out, '--no-color', '--enemy-log'],
            { cwd: nousr, maxBuffer: 1 << 28 },
            (e, _stdout, stderr) => resolve(e ? String(stderr) : undefined),
          ),
        )
        // The CLI exits non-zero on run warnings too; a written result counts as a run (run.cjs does the same).
        if (!fs.existsSync(out)) entry = { error: `run failed: ${String(err).slice(0, 300)}` }
        else entry = { result: JSON.parse(fs.readFileSync(out, 'utf8')) }
      }
      results.set(s, entry)
    }),
  )
  for (const a of anchors) {
    const r = results.get(a.scenario)
    if (r.skip) {
      counts.SKIP++
      console.log(`${'SKIP'.padEnd(8)} ${a.id.padEnd(40)} ${r.skip}`)
      continue
    }
    if (r.error) {
      counts.FAIL++
      console.log(`${'FAIL'.padEnd(8)} ${a.id.padEnd(40)} ${r.error}`)
      continue
    }
    let q
    try {
      q = readQuantity(a, r.result)
    } catch (e) {
      counts.FAIL++
      console.log(`${'FAIL'.padEnd(8)} ${a.id.padEnd(40)} ${e.message}`)
      continue
    }
    const v = classify(a, q.value)
    counts[v.status]++
    console.log(line(a, q.value, q.note, v))
  }

  console.log(
    `${anchors.length} anchors: ${counts.PASS} pass, ${counts.GAP} gap, ${counts.PROMOTE} promote, ${counts.FAIL} fail, ${counts['KNOWN-FAIL']} known fail, ${counts.FIXED} fixed, ${counts.SKIP} skip${spreadNote()}`,
  )
  if (counts.PROMOTE)
    console.log(
      'PROMOTE: a declared gap now matches the game; set its status to "pass" (and drop gap_reason / gap_bound) with a ledger row.',
    )
  if (counts.FIXED)
    console.log('FIXED: an anchor marked known_failure no longer fails; remove known_failure (and settle its status) with a ledger row.')
  process.exitCode = counts.FAIL || counts.FIXED ? 1 : 0
}

/** Runs `cli.js run` with the Monte Carlo over `n` seeds from `from`; resolves to { result } or { error }. */
function runRandom(file, out, n = seeds, from = baseSeed) {
  return new Promise(resolve => {
    execFile(
      process.execPath,
      [cli, 'run', path.relative(nousr, file), '-o', out, '--no-color', '--random', String(n), '--random-seed', String(from)],
      { cwd: nousr, maxBuffer: 1 << 28 },
      (err, _stdout, stderr) => {
        // As in the gate: the CLI exits non-zero on run warnings too; a written result counts as a run.
        if (!fs.existsSync(out)) return resolve({ error: `run failed: ${String(err?.message ?? stderr).slice(0, 300)}` })
        resolve({ result: JSON.parse(fs.readFileSync(out, 'utf8')) })
      },
    )
  })
}

/**
 * The parts of one scenario's Monte Carlo as one result: the first part's, with each run's `monte_carlo.per_seed` the parts' seeds in
 * order (the only Monte Carlo field read here: `seedResults`; the parts' own aggregates are dropped). Every part's expected-value
 * runs must be the same (fail fast: the EV battle does not depend on the seeds).
 */
function mergeParts(results) {
  const bad = results.find(r => r.error)
  if (bad) return bad
  const [first, ...rest] = results.map(r => r.result)
  const evOf = res => JSON.stringify(res.runs.map(({ monte_carlo: _, ...run }) => run))
  for (const r of rest) if (evOf(r) !== evOf(first)) return { error: 'the expected-value runs differ between the seed parts' }
  return {
    result: {
      ...first,
      runs: first.runs.map((run, i) => ({
        ...run,
        ...(run.monte_carlo && { monte_carlo: { per_seed: [run, ...rest.map(r => r.runs[i])].flatMap(x => x.monte_carlo.per_seed) } }),
      })),
    },
  }
}

async function spread() {
  const list = anchors.filter(a => SPREAD_KINDS.includes(a.quantity.kind))
  const scenarios = [...new Set(list.map(a => a.scenario))]
  const entries = new Map(scenarios.map(s => [s, prepare(s)]))
  const t0 = Date.now()
  console.log(
    `spread: ${list.length} anchors over ${scenarios.length} scenarios, ${seeds} seeds from ${baseSeed}, ${jobs} at a time (minutes)`,
  )
  // Each scenario's seeds in parts of SEED_PART (sizes differ by at most one, the larger first), `jobs` parts at a time.
  const parts = new Map()
  const todo = []
  for (const s of scenarios.filter(x => entries.get(x).file)) {
    const n = Math.ceil(seeds / SEED_PART),
      size = Math.floor(seeds / n),
      extra = seeds % n
    const mine = { started: 0, results: new Array(n), left: n }
    parts.set(s, mine)
    let from = baseSeed
    for (let p = 0; p < n; p++) {
      const count = size + (p < extra ? 1 : 0),
        start = from
      from += count
      todo.push(async () => {
        if (!mine.started) mine.started = Date.now()
        mine.results[p] = await runRandom(entries.get(s).file, path.join(tmp, `${scenarios.indexOf(s)}-${p}.result.json`), count, start)
        if (--mine.left === 0) {
          const r = mergeParts(mine.results)
          entries.set(s, { ...entries.get(s), ...r })
          console.log(`  ${s}: ${r.error ? 'FAILED' : 'done'} (${((Date.now() - mine.started) / 1000).toFixed(0)} s)`)
        }
      })
    }
  }
  await inParallel(todo)
  const rows = []
  let errors = 0,
    skips = 0
  for (const a of list) {
    const r = entries.get(a.scenario)
    if (r.skip) {
      skips++
      console.log(`${'SKIP'.padEnd(8)} ${a.id.padEnd(40)} ${r.skip}`)
      continue
    }
    if (r.error) {
      errors++
      console.log(`${'ERROR'.padEnd(8)} ${a.id.padEnd(40)} ${r.error}`)
      continue
    }
    try {
      const ev = readQuantity(a, r.result).value
      const perSeed = seedResults(a, r.result)
      const values = perSeed.map(x => readQuantity(a, x.result).value)
      const s = spreadOf(a, ev, values)
      console.log(spreadLine(a, s))
      rows.push({
        id: a.id,
        scenario: a.scenario,
        team: a.team,
        export: r.export,
        quantity: a.quantity,
        unit: a.unit,
        observed: a.observed,
        spread: s,
        seeds: perSeed.map((x, i) => ({ seed: x.seed, value: values[i] })),
      })
    } catch (e) {
      errors++
      console.log(`${'ERROR'.padEnd(8)} ${a.id.padEnd(40)} ${e.message}`)
    }
  }
  const secs = (Date.now() - t0) / 1000
  console.log(
    `${rows.length} anchors with a spread (${seeds} seeds from ${baseSeed}, ${secs.toFixed(0)} s), ${skips} skip, ${errors} error`,
  )
  if (argv.includes('--write')) {
    if (errors || skips || positional.length)
      console.log('not written: a stored spread file covers every anchor (no id filter), with no skip or error')
    else write(rows, secs)
  }
  process.exitCode = errors ? 1 : 0
}

/** spread/spread-<date>.json (every seed's value, provenance) and spread/spread-<date>.txt (the printed lines). */
function write(rows, secs) {
  const made = new Date()
  const date = `${made.getFullYear()}-${String(made.getMonth() + 1).padStart(2, '0')}-${String(made.getDate()).padStart(2, '0')}`
  const nousrCommit = gitCommit(nousr)
  const doc = {
    made: made.toISOString(),
    command: `node framework/validation/anchors/run.mjs --spread ${seeds} --seed ${baseSeed} --write`,
    nousr: nousrCommit,
    framework: gitCommit(root),
    node: process.version,
    seeds,
    base_seed: baseSeed,
    wall_seconds: Math.round(secs),
    note: "EV = the expected-value run (the gate's and the optimizer's number); seeds = NouSR --random (DESIGN.md \"Random targets on crowds\"): bounce targets, kits' random-target groups, Concordant Truce and Let There Be Laughter drawn; procs, kit-side random choices, debuffs, crits and enemy targeting stay expected value. A seed value null = none (not cleared). Percentiles by linear interpolation; a seed without a value counts as later than every value.",
    anchors: rows,
  }
  fs.mkdirSync(spreadDir, { recursive: true })
  const base = path.join(spreadDir, `spread-${date}`)
  fs.writeFileSync(`${base}.json`, `${JSON.stringify(doc, null, 1)}\n`)
  const head = [
    `Anchor spread over random enemy targets (${doc.command})`,
    `made ${doc.made}; NouSR ${nousrCommit.commit.slice(0, 7)}${nousrCommit.dirty ? ' (dirty)' : ''}; framework ${doc.framework.commit.slice(0, 7)}${doc.framework.dirty ? ' (dirty)' : ''}; ${seeds} seeds from ${baseSeed}; node ${process.version}`,
    'Exports: ' + [...new Set(rows.map(r => r.export))].join(', '),
    "Per anchor: EV (the gate's number) | the seeds' mean and 5-95% range (and against the EV in the anchor's unit) | where each game value falls.",
    '',
  ]
  fs.writeFileSync(`${base}.txt`, `${[...head, ...rows.map(r => spreadLine(r, r.spread))].join('\n')}\n`)
  console.log(`wrote ${path.relative(root, base)}.json and .txt`)
}
