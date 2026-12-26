#!/usr/bin/env node
// The whole gate in one command (standards S1, AGENTS.md §13): NouSR typecheck / tests / build, the framework bundles, every
// framework `node --test` file, the two generator `--check`s, `run.cjs --check` and the in-game anchors (standards S3,
// framework/validation/anchors/run.mjs: fails only when a sim number left its declared tolerance or gap bound). Prints one summary line per step and a final
// line to paste into a commit message. Exit code 1 if any step failed.
//
//   node framework/check.mjs              everything (minutes: the suite + every scenario)
//   node framework/check.mjs --fast       typecheck + NouSR tests + framework tests (no builds, no scenarios)
//   node framework/check.mjs --no-build   everything except the two build steps (checks run on the dist/ already there)
//   node framework/check.mjs --only nousr-test,framework-test   chosen steps (ids from --list)
//   node framework/check.mjs --only anchors-spread   the opt-in anchor spread (Monte Carlo over random targets, minutes; in no
//                                         default run: user decision 2026-12-09 (a)); --list shows its group as "optin"
//   node framework/check.mjs --list       list the steps
//   --workers N                           vitest workers (default 8: leaves CPU for other work)
//
// Do not run the build steps while a detached optimizer run is going: each of its steps loads framework/optimizer/dist and
// tools/nousr/dist afresh, so a rebuild changes the code under it. Use --no-build (or --fast) then.

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const nousr = path.join(root, 'tools', 'nousr')
const node = process.execPath

const argv = process.argv.slice(2)
const flag = name => argv.includes(name)
const value = (name, dflt) => {
  const i = argv.indexOf(name)
  return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : dflt
}
const workers = Number(value('--workers', '8'))
if (!(workers >= 1)) {
  console.error('--workers must be a positive number')
  process.exit(2)
}

/** Framework test files, found rather than listed so a new test file joins the gate by existing (archive/ left out). */
function frameworkTests() {
  const out = new Map()
  const walk = dir => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === 'archive' || e.name === 'node_modules' || e.name.startsWith('dist') || e.name.startsWith('.')) continue
      const p = path.join(dir, e.name)
      if (e.isDirectory()) walk(p)
      else if (/\.test\.(ts|mjs|cjs)$/.test(e.name)) {
        if (!out.has(dir)) out.set(dir, [])
        out.get(dir).push(e.name)
      }
    }
  }
  walk(here)
  return [...out].map(([dir, files]) => ({ dir, files: files.sort() }))
}

const vite = path.join(nousr, 'node_modules', 'vite', 'bin', 'vite.js')
const STEPS = [
  {
    // Docs and records (user 2026-12-26, maintenance plan 2.9): home paths, `git diff --check`, ledger citations, backticked paths,
    // CLAUDE.md pins; warns on CLAUDE.md size and old untracked files. validation/docs-check.mjs.
    id: 'docs',
    group: 'fast',
    title: 'docs and records',
    cwd: root,
    cmd: [node, path.join(here, 'validation', 'docs-check.mjs')],
    summary: /(docs: [^\n]*)/,
  },
  {
    // The formatter (user 2026-12-26, maintenance plan 2.8): framework code as prettier prints it (.prettierrc.json; data and docs
    // left out by .prettierignore). Fix with: node framework/node_modules/prettier/bin/prettier.cjs --write framework
    id: 'format',
    group: 'fast',
    title: 'format (prettier --check)',
    cwd: here,
    cmd: [node, path.join(here, 'node_modules', 'prettier', 'bin', 'prettier.cjs'), '--check', '.'],
  },
  {
    id: 'nousr-typecheck',
    group: 'fast',
    title: 'typecheck (NouSR, optimizer)',
    cwd: nousr,
    cmd: [node, path.join(nousr, 'node_modules', 'typescript', 'bin', 'tsc'), '--noEmit', '-p', 'tsconfig.json'],
    then: [
      [node, path.join(nousr, 'node_modules', 'typescript', 'bin', 'tsc'), '--noEmit', '-p', 'tsconfig.fribbels.json'],
      // The optimizer (2026-12-25): vite strips its types without checking them.
      [node, path.join(nousr, 'node_modules', 'typescript', 'bin', 'tsc'), '--noEmit', '-p', path.join(here, 'optimizer', 'tsconfig.json')],
    ],
  },
  {
    id: 'nousr-test',
    group: 'fast',
    title: 'NouSR tests',
    cwd: nousr,
    cmd: [node, path.join(nousr, 'node_modules', 'vitest', 'vitest.mjs'), 'run', `--maxWorkers=${workers}`],
    summary: /Tests\s+(\d+ passed[^\n]*)/,
  },
  {
    id: 'framework-test',
    group: 'fast',
    title: 'framework node --test',
    multi: () => frameworkTests().map(({ dir, files }) => ({ cwd: dir, cmd: [node, '--test', ...files], label: path.relative(here, dir) })),
    summary: /ℹ pass (\d+)/,
  },
  { id: 'nousr-build', group: 'build', title: 'NouSR build', cwd: nousr, cmd: [node, vite, 'build', '--config', 'vite.config.cli.ts'] },
  {
    id: 'bundles',
    group: 'build',
    title: 'framework bundles',
    cwd: nousr,
    multi: () =>
      ['relics', 'optimizer'].map(b => ({
        cwd: nousr,
        cmd: [node, vite, 'build', '--config', `../../framework/${b}/vite.config.ts`],
        label: b,
      })),
  },
  {
    id: 'stages-check',
    group: 'check',
    title: 'build-stages --check',
    cwd: nousr,
    cmd: [node, 'tools/gamedata/stages/build-stages.mjs', '--check'],
  },
  {
    id: 'stage-buffs-check',
    group: 'check',
    title: 'stage-buffs --check',
    cwd: nousr,
    cmd: [node, 'tools/gamedata/stage-buffs.mjs', '--check'],
  },
  {
    id: 'scenarios-check',
    group: 'check',
    title: 'run.cjs --check',
    cwd: path.join(here, 'nousr'),
    cmd: [node, 'run.cjs', '--check'],
    summary: /(\d+ scenarios, \d+ differ[^\n]*)/,
  },
  {
    id: 'anchors',
    group: 'check',
    title: 'in-game anchors',
    cwd: root,
    cmd: [node, path.join(here, 'validation', 'anchors', 'run.mjs')],
    summary: /(\d+ anchors: [^\n]*)/,
  },
  // Opt-in only (--only anchors-spread): prints the anchors' random-target spread and writes nothing (storing it is
  // `run.mjs --spread --write`). Never in the default run (user decision 2026-12-09 (a): minutes of Monte Carlo).
  {
    id: 'anchors-spread',
    group: 'optin',
    title: 'anchor spread (MC)',
    cwd: root,
    cmd: [node, path.join(here, 'validation', 'anchors', 'run.mjs'), '--spread'],
    summary: /(\d+ anchors with a spread[^\n]*)/,
  },
]

if (flag('--list')) {
  for (const s of STEPS) console.log(`${s.id.padEnd(18)} ${s.group.padEnd(6)} ${s.title}`)
  process.exit(0)
}

let chosen = STEPS.filter(s => s.group !== 'optin')
const only = value('--only', null)
if (only !== null) {
  const ids = only.split(',')
  const unknown = ids.filter(id => !STEPS.some(s => s.id === id))
  if (unknown.length) {
    console.error(`unknown step(s): ${unknown.join(', ')} (see --list)`)
    process.exit(2)
  }
  chosen = STEPS.filter(s => ids.includes(s.id))
} else if (flag('--fast')) chosen = STEPS.filter(s => s.group === 'fast')
else if (flag('--no-build')) chosen = chosen.filter(s => s.group !== 'build')

/** Runs one command; returns { ok, out, ms }. Output is kept and shown only on failure. */
function exec(cmd, cwd) {
  const t = Date.now()
  const r = spawnSync(cmd[0], cmd.slice(1), {
    cwd,
    encoding: 'utf8',
    maxBuffer: 1 << 28,
    env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' },
  })
  return { ok: r.status === 0, out: `${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? String(r.error) : ''}`, ms: Date.now() - t }
}

const results = []
for (const s of chosen) {
  const runs = s.multi
    ? s.multi()
    : [{ cwd: s.cwd, cmd: s.cmd, label: '' }, ...(s.then ?? []).map(c => ({ cwd: s.cwd, cmd: c, label: '' }))]
  let ok = true
  let ms = 0
  const notes = []
  for (const r of runs) {
    const x = exec(r.cmd, r.cwd)
    ms += x.ms
    const m = s.summary ? x.out.match(s.summary) : null
    if (m) notes.push(`${r.label ? `${r.label} ` : ''}${m[1].trim()}`)
    if (!x.ok) {
      ok = false
      const tail = x.out.trim().split('\n').slice(-40).join('\n')
      console.log(`\n--- ${s.title}${r.label ? ` (${r.label})` : ''} FAILED; last lines:\n${tail}\n---`)
    }
  }
  results.push({ s, ok, ms, notes })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${s.title.padEnd(22)} ${(ms / 1000).toFixed(1).padStart(6)} s  ${notes.join('; ')}`)
}

const failed = results.filter(r => !r.ok)
const skipped = STEPS.filter(s => !chosen.includes(s) && s.group !== 'optin').map(s => s.id)
const line =
  `Gate (framework/check.mjs${argv.length ? ` ${argv.join(' ')}` : ''}): ${failed.length ? `FAILED ${failed.map(r => r.s.id).join(', ')}` : 'all passed'}` +
  ` (${results.map(r => `${r.s.id}${r.notes.length ? ` ${r.notes.join(', ')}` : ''}`).join('; ')})${skipped.length ? `; not run: ${skipped.join(', ')}` : ''}`
console.log(`\n${line}`)
process.exitCode = failed.length ? 1 : 0
