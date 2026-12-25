// node --test provenance.test.ts   (from framework/optimizer)
// Review F-14 / V5: every run JSON records what produced it, with no absolute (personal) path.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { datamineOf, findRepo, portableArg, portableOptions, provenance, REPO, stageFilesOf } from './provenance.ts'

test('portableArg: repo paths become repo-relative, outside paths lose their folder, plain values stay', () => {
  assert.equal(portableArg(join(REPO, 'framework', 'optimizer', 'runs', 'x.json')), 'framework/optimizer/runs/x.json')
  assert.equal(portableArg('C:\\Users\\someone\\Downloads\\archive_output-1.json', 'D:\\repo'), 'archive_output-1.json')
  assert.equal(portableArg('runs/x.json'), 'runs/x.json')
  assert.equal(portableArg('expected'), 'expected')
  assert.deepEqual(portableOptions({ json: join(REPO, 'a.json'), workers: 4, list: `${join(REPO, 'a')},b` }), {
    json: 'a.json',
    workers: 4,
    list: 'a,b',
  })
})

test('datamineOf: the commit named in each stage file, distinct; a file without one is flagged', () => {
  const dir = mkdtempSync(join(tmpdir(), 'prov-'))
  try {
    writeFileSync(join(dir, 'p-node1.json'), JSON.stringify({ source: 'DimbreathBot/TurnBasedGameData @ 957e082: StageConfig 1' }))
    writeFileSync(join(dir, 'p-node2.json'), JSON.stringify({ source: 'DimbreathBot/TurnBasedGameData @ 957e082: StageConfig 2' }))
    writeFileSync(join(dir, 'p-node3.json'), JSON.stringify({}))
    assert.deepEqual(datamineOf(stageFilesOf(dir, 'p')), ['957e082', 'unknown p-node3.json'])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('provenance: commits, kernel, datamine, export file name, args and options, with no absolute path', () => {
  const stages = stageFilesOf(join(REPO, 'tools', 'nousr', 'data', 'stages'), 'moc-1036-12')
  const p = provenance({
    exportPath: join(REPO, 'archive_output-2026-12-06T18-01-55.json'),
    stageFiles: stages,
    options: { pfScore: 'expected', json: join(REPO, 'framework', 'optimizer', 'runs', 'r.json') },
    argv: ['--starward', 'moc-1036-12', '--json', join(REPO, 'framework', 'optimizer', 'runs', 'r.json')],
  })
  for (const c of [p.framework, p.nousr, p.kernel]) assert.match(c.commit, /^[0-9a-f]{40}$/)
  assert.equal(p.export, 'archive_output-2026-12-06T18-01-55.json')
  assert.deepEqual(p.datamine, [JSON.parse(readFileSync(stages[0], 'utf8')).source.match(/@\s*([0-9a-f]+)/)[1]])
  assert.deepEqual(p.args, ['--starward', 'moc-1036-12', '--json', 'framework/optimizer/runs/r.json'])
  assert.equal(p.options.pfScore, 'expected')
  const text = JSON.stringify(p)
  assert.ok(!text.includes(REPO.replaceAll('\\', '\\\\')) && !text.includes(REPO), 'no absolute repo path in the provenance')
  assert.equal(findRepo(join(REPO, 'framework', 'optimizer', 'dist')), REPO, 'the dist/ bundle finds the same root')
})

// Every writer of a run JSON puts the provenance in it (a static check: the writers need NouSR and the export to run).
test('every run JSON writer records the provenance', () => {
  for (const f of ['starward.ts', 'recon.ts', 'upgrade.ts']) {
    const src = readFileSync(join(import.meta.dirname, f), 'utf8')
    assert.match(src, /provenance: runProvenance\(/, `${f} writes a run JSON without its provenance`)
  }
  // The value engine's commands take theirs from the engine (value.ts `loadEngine`).
  for (const f of ['farmplans.ts', 'setceiling.ts'])
    assert.match(readFileSync(join(import.meta.dirname, f), 'utf8'), /provenance: prov,/, `${f} writes a run JSON without its provenance`)
})
