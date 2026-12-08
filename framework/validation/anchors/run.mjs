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
// Exit code 1 only on a FAIL or a FIXED (or a broken anchor file). Each scenario runs once, one at a time, however many anchors read it.
// Writes nothing in the repository.

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { classify, line, loadAnchors, readQuantity } from './anchors.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..', '..', '..')
const nousr = path.join(root, 'tools', 'nousr')
const cli = path.join(nousr, 'dist', 'cli.js')

const filter = new RegExp(process.argv.slice(2).find(a => !a.startsWith('--')) ?? '')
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

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anchors-'))
const results = new Map() // scenario path -> { result } | { skip } | { error }
const counts = { PASS: 0, GAP: 0, PROMOTE: 0, FAIL: 0, 'KNOWN-FAIL': 0, FIXED: 0, SKIP: 0 }
try {
  for (const a of anchors) {
    const file = path.join(root, a.scenario)
    if (!results.has(a.scenario)) {
      let entry
      if (!fs.existsSync(file)) entry = { error: `scenario ${a.scenario} not found` }
      else {
        const scenario = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) // some scenario files start with a BOM
        entry = accountProblem(file, scenario)
        if (!entry) {
          const out = path.join(tmp, `${results.size}.result.json`)
          try {
            execFileSync(process.execPath, [cli, 'run', path.relative(nousr, file), '-o', out, '--no-color'], { stdio: 'pipe', cwd: nousr })
          } catch (e) {
            // The CLI exits non-zero on run warnings too; a written result counts as a run (run.cjs does the same).
            if (!fs.existsSync(out)) entry = { error: `run failed: ${String(e.stderr).slice(0, 300)}` }
          }
          entry ??= { result: JSON.parse(fs.readFileSync(out, 'utf8')) }
        }
      }
      results.set(a.scenario, entry)
    }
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
} finally {
  fs.rmSync(tmp, { recursive: true, force: true })
}

console.log(`${anchors.length} anchors: ${counts.PASS} pass, ${counts.GAP} gap, ${counts.PROMOTE} promote, ${counts.FAIL} fail, ${counts['KNOWN-FAIL']} known fail, ${counts.FIXED} fixed, ${counts.SKIP} skip`)
if (counts.PROMOTE) console.log('PROMOTE: a declared gap now matches the game; set its status to "pass" (and drop gap_reason / gap_bound) with a ledger row.')
if (counts.FIXED) console.log('FIXED: an anchor marked known_failure no longer fails; remove known_failure (and settle its status) with a ledger row.')
process.exitCode = counts.FAIL || counts.FIXED ? 1 : 0
