// Docs and records check (maintenance plan 2.9, user 2026-12-26; review `docs-process` 3.3): keeps the 2026-12-26 cut cut.
// Fast, no engine. Fails on hard rules, warns on soft ones; exit 1 on any failure.
//   node framework/validation/docs-check.mjs
// Fail:
//   - a home path or drive path in a tracked text file (AGENTS.md Gi5; failure class F9), and `git diff --check` on the work tree;
//   - a "ledger N" cited in CLAUDE.md, AGENTS.md, playbook.md, the decisions file or the README beyond the ledger's last row;
//   - a backticked repo path in CLAUDE.md, AGENTS.md, playbook.md, framework/README.md or the reset runbook that does not exist;
//   - CLAUDE.md "Pins" that disagree with the staged NouSR gitlink, the datamine's SOURCE.txt or the vendored Fribbels HEAD.
// Warn:
//   - CLAUDE.md over 12 KB (the lean shape, target ~120 lines);
//   - untracked files under framework/ older than 3 days (records are committed: AGENTS.md K5 / W7).
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const git = (args, cwd = root) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 << 20 })
const fails = []
const warns = []
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8')

// 1. Home and drive paths in tracked text files. The patterns are generic (no user name in this file).
{
  const pattern = '([A-Za-z]:[\\\\/]+Users[\\\\/]|/c/Users/|/home/[a-z]|/Users/[A-Za-z])'
  let out = ''
  try {
    out = git([
      'grep',
      '-n',
      '-I',
      '-E',
      pattern,
      '--',
      '.',
      ':!**/package-lock.json',
      ':!tools/nousr',
      ':!framework/validation/docs-check.mjs',
    ])
  } catch (e) {
    if (e.status !== 1) throw e // 1 = no match
  }
  // A placeholder user (`<name>`, `someone`, `<user>`) in a test or a review is not a leak.
  const placeholder = /Users[\\/]+(<name>|<user>|someone|USER)[\\/]/
  for (const line of out.split('\n').filter(Boolean)) if (!placeholder.test(line)) fails.push(`home / drive path: ${line.slice(0, 160)}`)
}
try {
  git(['diff', '--check'])
} catch (e) {
  fails.push(`git diff --check:\n${String(e.stdout).trim().slice(0, 600)}`)
}

// 2. Ledger citations.
const ledger = read('framework/validation/ledger.md')
const lastRow = Math.max(...[...ledger.matchAll(/^\| (\d+) \| 20\d\d-/gm)].map(m => Number(m[1])))
const DOCS = [
  'CLAUDE.md',
  'AGENTS.md',
  'playbook.md',
  'framework/README.md',
  'framework/endgame/new-reset.md',
  'framework/validation/decisions.md',
]
for (const doc of DOCS) {
  const text = read(doc)
  // Row numbers have 1-3 digits ("ledger 2026-12-..." is a date, not a row).
  for (const m of text.matchAll(/\bledgers? (\d{1,3}(?:\s*(?:\/|,|-|and)\s*\d{1,3})*)(?![\d-])/g)) {
    for (const n of m[1].match(/\d+/g).map(Number))
      if (n > lastRow) fails.push(`${doc}: "ledger ${n}" but the ledger ends at row ${lastRow}`)
  }
}

// 3. Backticked repo paths that must exist (relative to the repo root, the document's folder, framework/ or framework/optimizer/).
const PATH_DOCS = ['CLAUDE.md', 'AGENTS.md', 'playbook.md', 'framework/README.md', 'framework/endgame/new-reset.md']
const looksLikePath = s =>
  /^[\w.@-]+(\/[\w.@-]+)+\/?$/.test(s) && /\.(md|ts|mjs|cjs|js|json|txt)$|\/$/.test(s) && !s.startsWith('.work/') && !/^\.\.?\//.test(s)
for (const doc of PATH_DOCS) {
  const text = read(doc)
  const bases = [
    root,
    path.join(root, path.dirname(doc)),
    path.join(root, 'framework'),
    path.join(root, 'framework', 'optimizer'),
    path.join(root, 'tools', 'nousr'),
    path.join(root, 'tools', 'nousr', 'tools', 'gamedata'),
  ]
  for (const m of text.matchAll(/`([^`\s]+)`/g)) {
    const p = m[1]
    if (!looksLikePath(p) || /<|>|\*|\{|\}/.test(p)) continue
    if (!bases.some(b => fs.existsSync(path.join(b, p)))) fails.push(`${doc}: \`${p}\` does not exist`)
  }
}

// 4. Pins.
{
  const claude = read('CLAUDE.md')
  const pin = (re, what) => {
    const m = claude.match(re)
    if (!m) fails.push(`CLAUDE.md "Pins": no ${what}`)
    return m?.[1]
  }
  const nousrPin = pin(/NouSR ([0-9a-f]{7,40}) \(the `tools\/nousr` gitlink\)/, 'NouSR pin')
  // The staged gitlink (the index): what the next commit records, so a bump and its pin pass the gate together once staged.
  const gitlink = git(['ls-files', '-s', 'tools/nousr']).split(/\s+/)[1]
  if (nousrPin && !gitlink.startsWith(nousrPin))
    fails.push(`CLAUDE.md pins NouSR ${nousrPin}, the staged gitlink is ${gitlink.slice(0, 7)} (git add tools/nousr after a bump)`)
  const dmPin = pin(/Datamine ([0-9a-f]{7,40})/, 'datamine pin')
  const source = path.join(root, 'tools/nousr/.gamedata/SOURCE.txt')
  if (dmPin && fs.existsSync(source) && !fs.readFileSync(source, 'utf8').startsWith(dmPin))
    fails.push(`CLAUDE.md pins datamine ${dmPin}, tools/nousr/.gamedata/SOURCE.txt says otherwise`)
  const fbPin = pin(/Fribbels' kernel ([0-9a-f]{7,40})/, 'Fribbels pin')
  const vendor = path.join(root, 'tools/nousr/vendor/hsr-optimizer')
  if (fbPin && fs.existsSync(vendor)) {
    const head = git(['rev-parse', 'HEAD'], vendor).trim()
    if (!head.startsWith(fbPin)) fails.push(`CLAUDE.md pins Fribbels ${fbPin}, the vendor HEAD is ${head.slice(0, 7)}`)
  }
}

// 5. Soft rules.
{
  const size = fs.statSync(path.join(root, 'CLAUDE.md')).size
  if (size > 12 * 1024)
    warns.push(
      `CLAUDE.md is ${(size / 1024).toFixed(1)} KB (target <= 12 KB: move history to framework/archive/, decisions to decisions.md)`,
    )
  const untracked = git(['ls-files', '--others', '--exclude-standard', 'framework']).split('\n').filter(Boolean)
  const old = untracked.filter(f => Date.now() - fs.statSync(path.join(root, f)).mtimeMs > 3 * 86400e3)
  if (old.length)
    warns.push(
      `${old.length} untracked file(s) under framework/ older than 3 days: ${old.slice(0, 5).join(', ')}${old.length > 5 ? ', ...' : ''}`,
    )
}

for (const f of fails) console.log(`FAIL ${f}`)
for (const w of warns) console.log(`WARN ${w}`)
console.log(`docs: ${fails.length} failure(s), ${warns.length} warning(s) (ledger ends at row ${lastRow})`)
process.exit(fails.length ? 1 : 0)
