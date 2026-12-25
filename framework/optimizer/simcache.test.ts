// node --test simcache.test.ts
import { test } from 'node:test'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { decode, encode, recheck, relicContent, SimCache, SimCacheMismatch, taskKey, teamKeys } from './simcache.ts'

const relic = (over: Record<string, unknown> = {}) =>
  ({
    set_id: '101',
    name: 'Passerby',
    slot: 'Head',
    rarity: 5,
    level: 15,
    mainstat: 'HP',
    substats: [{ key: 'CRIT Rate_', value: 3.24, count: 1, step: 2 }],
    location: '1306',
    lock: true,
    discard: false,
    _uid: '77',
    ...over,
  }) as never

type Out = { id: number; total: number; error?: string; stage?: { cost: number } }

test('relicContent / taskKey: uid, location, lock and discard do not count; every simulated field does', () => {
  assert.equal(relicContent(relic({ _uid: 'copy:1', location: '', lock: false, discard: true })), relicContent(relic()))
  assert.notEqual(relicContent(relic({ level: 12 })), relicContent(relic()))
  assert.notEqual(relicContent(relic({ substats: [{ key: 'CRIT Rate_', value: 3.24, count: 1, step: 1 }] })), relicContent(relic()))
  const k = taskKey('team', { relics: { sparkle: [relic()] }, count: 1 })
  assert.equal(taskKey('team', { relics: { sparkle: [relic({ _uid: '9' })] }, count: 1 }), k)
  assert.notEqual(taskKey('team', { relics: { sparkle: [relic()] }, count: 3 }), k) // enemy count
  assert.notEqual(taskKey('other team', { relics: { sparkle: [relic()] }, count: 1 }), k) // pool team (scenario, overrides)
  assert.notEqual(taskKey('team', { relics: { robin: [relic()] }, count: 1 }), k) // which member wears it
})

test("taskKey: the death-risk replay's options are in the key when asked for; a task without them keeps its old key", () => {
  const plain = { relics: { sparkle: [relic()] }, count: 1 }
  // The key a task without a replay always had: sha256 of [teamKey, count, members] (no fourth element).
  const old = createHash('sha256')
    .update(JSON.stringify(['team', 1, [['sparkle', [relicContent(relic())]]]]))
    .digest('hex')
  assert.equal(taskKey('team', plain), old)
  const dr = taskKey('team', { ...plain, deathRisk: { trials: 2000, seed: 1, bounce: 'aggro' } })
  assert.notEqual(dr, old) // a replay result never answers a plain task, nor the reverse
  assert.equal(taskKey('team', { ...plain, deathRisk: { bounce: 'aggro', seed: 1, trials: 2000 } }), dr) // key order does not count
  assert.notEqual(taskKey('team', { ...plain, deathRisk: { trials: 500, seed: 1, bounce: 'aggro' } }), dr)
  assert.notEqual(taskKey('team', { ...plain, deathRisk: { trials: 2000, seed: 2, bounce: 'aggro' } }), dr)
  assert.notEqual(taskKey('team', { ...plain, deathRisk: { trials: 2000, seed: 1, bounce: 'uniform' } }), dr)
})

test('taskKey: the Monte Carlo option is in the key (seeds, base seed, what is drawn); without it the old keys hold', () => {
  const plain = { relics: { sparkle: [relic()] }, count: 1 }
  const drOpts = { trials: 2000, seed: 1, bounce: 'aggro' }
  const mcOpts = { seeds: 200, baseSeed: 1, crits: true, allyTargets: true }
  const mc = taskKey('team', { ...plain, monteCarlo: mcOpts })
  assert.notEqual(mc, taskKey('team', plain))
  assert.equal(taskKey('team', { ...plain, monteCarlo: { allyTargets: true, crits: true, baseSeed: 1, seeds: 200 } }), mc)
  for (const change of [{ seeds: 100 }, { baseSeed: 2 }, { crits: false }, { allyTargets: false }, { allyCc: true }]) {
    assert.notEqual(taskKey('team', { ...plain, monteCarlo: { ...mcOpts, ...change } }), mc)
  }
  // With a death-risk replay too: differs from either alone; the replay-only key is unchanged by the new code.
  const both = taskKey('team', { ...plain, deathRisk: drOpts, monteCarlo: mcOpts })
  assert.notEqual(both, mc)
  const drOld = createHash('sha256')
    .update(
      JSON.stringify([
        'team',
        1,
        [['sparkle', [relicContent(relic())]]],
        [
          ['bounce', 'aggro'],
          ['seed', 1],
          ['trials', 2000],
        ],
      ]),
    )
    .digest('hex')
  assert.equal(taskKey('team', { ...plain, deathRisk: drOpts }), drOld)
  assert.notEqual(both, drOld)
})

test('encode / decode keep every number exactly, -0 and non-finite ones included', () => {
  const v = { a: -0, b: Infinity, c: -Infinity, d: Number.NaN, e: 0.1 + 0.2, f: [1e-300, -5] }
  const back = decode<typeof v>(encode(v))
  assert.ok(Object.is(back.a, -0))
  assert.equal(back.b, Infinity)
  assert.equal(back.c, -Infinity)
  assert.ok(Number.isNaN(back.d))
  assert.equal(back.e, 0.1 + 0.2)
  assert.deepEqual(back.f, [1e-300, -5])
})

test('teamKeys: the scenario text, the account it names, the team and the overrides count; the path does not', () => {
  const dir = mkdtempSync(join(tmpdir(), 'simcache-'))
  const sc = (name: string, text: string) => {
    const p = join(dir, name)
    writeFileSync(p, text)
    return p
  }
  const acc = join(dir, 'acc.json')
  writeFileSync(acc, '{"relics":[]}')
  const a = sc('a.json', '{"account":"acc.json","x":1}'),
    b = sc('b.json', '{"account":"acc.json","x":1}'),
    c = sc('c.json', '{"account":"acc.json","x":2}')
  const accountOf = () => acc
  const [ka, kb, kc, kd, ke] = teamKeys(
    [
      { scenarioPath: a, teamId: 't', overrides: { hpScale: 1 } },
      { scenarioPath: b, teamId: 't', overrides: { hpScale: 1 } },
      { scenarioPath: c, teamId: 't', overrides: { hpScale: 1 } },
      { scenarioPath: a, teamId: 't', overrides: { hpScale: 0.96 } },
      { scenarioPath: a, teamId: 'u', overrides: { hpScale: 1 } },
    ],
    accountOf,
  )
  assert.equal(kb, ka) // same text elsewhere
  assert.notEqual(kc, ka) // other text
  assert.notEqual(kd, ka) // other HP scale
  assert.notEqual(ke, ka) // other team
})

test('SimCache: misses are simulated and stored, hits come back equal (fresh copies) in this process and the next', async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'simcache-')), 'v.jsonl')
  let simulated = 0
  const sim = async (ts: Array<{ id: number; count: number }>): Promise<Out[]> =>
    ts.map(t => {
      simulated++
      return { id: t.id, total: t.count * 10, stage: { cost: -0 } }
    })
  const tasks = [1, 3].map((count, id) => ({ id, team: 0, relics: { m: [relic()] }, count }))
  const c1 = new SimCache<Out>({ file, teamKeys: ['T'] })
  assert.deepEqual(await c1.run(tasks, sim), [
    { id: 0, total: 10, stage: { cost: -0 } },
    { id: 1, total: 30, stage: { cost: -0 } },
  ])
  assert.equal(simulated, 2)
  const again = await c1.run(
    tasks.map(t => ({ ...t, id: t.id + 5 })),
    sim,
  )
  assert.equal(simulated, 2)
  assert.deepEqual(
    again.map(o => [o.id, o.total]),
    [
      [5, 10],
      [6, 30],
    ],
  )
  assert.ok(Object.is(again[0].stage!.cost, -0))
  again[0].stage!.cost = 99 // a caller changing its copy
  assert.ok(Object.is((await c1.run(tasks, sim))[0].stage!.cost, -0))
  const c2 = new SimCache<Out>({ file, teamKeys: ['T'] })
  assert.equal(c2.size, 2)
  const next = await c2.run(tasks, sim)
  assert.equal(simulated, 2)
  assert.ok(Object.is(next[0].stage!.cost, -0))
  assert.equal(c2.hits, 2)
})

test('SimCache: errors are not stored; a torn line is skipped; a re-checked hit that differs stops the run', async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'simcache-')), 'v.jsonl')
  const task = { id: 0, team: 0, relics: {}, count: 1 }
  const c = new SimCache<Out>({ file, teamKeys: ['T'] })
  await c.run([task], async ts => ts.map(t => ({ id: t.id, total: 0, error: 'boom' })))
  assert.equal(c.size, 0)
  appendFileSync(file, '["half a line\n')
  appendFileSync(file, '["a key without a value"]\n') // parses, but is no entry
  const k = taskKey('T', task)
  appendFileSync(file, encode([k, { total: 1 }]) + '\n')
  assert.equal(new SimCache<Out>({ file, teamKeys: ['T'] }).size, 1)
  // Re-check every hit: the stored total 1 against a fresh 2.
  const strict = new SimCache<Out>({ file, teamKeys: ['T'], recheckEvery: 1 })
  await assert.rejects(
    strict.run([task], async ts => ts.map(t => ({ id: t.id, total: 2 }))),
    SimCacheMismatch,
  )
  // A matching re-check passes.
  assert.deepEqual(await strict.run([task], async ts => ts.map(t => ({ id: t.id, total: 1 }))), [{ id: 0, total: 1 }])
  assert.equal(strict.rechecked, 2)
  assert.ok(readFileSync(file, 'utf8').length > 0)
})

test('recheck picks about 1 in 100 keys, the same ones every time', () => {
  const keys = Array.from({ length: 20000 }, (_, i) => taskKey(String(i), { relics: {}, count: 1 }))
  const n = keys.filter(k => recheck(k)).length
  assert.ok(n > 120 && n < 280, `${n} of 20000`)
  assert.deepEqual(
    keys.filter(k => recheck(k)),
    keys.filter(k => recheck(k)),
  )
})
