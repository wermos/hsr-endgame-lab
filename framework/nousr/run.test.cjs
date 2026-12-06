// node --test run.test.cjs   (from framework/nousr)
// run.cjs --check is read-only (review F-20): with --scores it compares the rows with the file instead of writing it.
// A filter that matches no scenario keeps the test fast and needs no NouSR build.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const run = (...args) => {
  try {
    return { code: 0, out: execFileSync(process.execPath, [path.join(__dirname, 'run.cjs'), ...args], { encoding: 'utf8', stdio: 'pipe' }) }
  } catch (e) {
    return { code: e.status, out: String(e.stdout) }
  }
}

test('run.cjs --check --scores writes no scores file and reports it missing (F-20)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'runcjs-test-'))
  try {
    const scores = path.join(dir, 'scores.json')
    const r = run('^no-such-scenario-xyz$', '--check', '--scores', scores)
    assert.equal(fs.existsSync(scores), false, '--check must not write the scores file')
    assert.match(r.out, /MISSING scores file/)
    assert.equal(r.code, 1, 'a missing scores file is a difference')
    // The same rows as the stored file: same, exit 0, file untouched.
    fs.writeFileSync(scores, '[]\n')
    const t0 = fs.statSync(scores).mtimeMs
    const r2 = run('^no-such-scenario-xyz$', '--check', '--scores', scores)
    assert.match(r2.out, /same {4}scores file/)
    assert.equal(r2.code, 0)
    assert.equal(fs.statSync(scores).mtimeMs, t0)
    // Without --check the file is written.
    fs.rmSync(scores)
    run('^no-such-scenario-xyz$', '--scores', scores)
    assert.equal(fs.readFileSync(scores, 'utf8'), '[]\n')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
