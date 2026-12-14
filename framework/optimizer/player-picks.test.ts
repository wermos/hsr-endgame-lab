import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pickLabel, teamMembers, withDefaultPicks, withPickSettings, type PickSetting } from './player-picks.ts'
import { parseSettingLabel } from './value-rules.ts'

const HERE = import.meta.dirname
const MEMBERS = ['phainon', 'dhpt', 'sunday', 'bronya']

test('a stage that asks for no pick (MoC 1037 n2 / n3, every PF / AS node): the settings unchanged, nothing extra searched', () => {
  const base: PickSetting[] = [{ label: '', isDefault: true }, { label: 'dhpt.technique_bondmate=sunday', isDefault: false }]
  const out = withPickSettings(base, [], MEMBERS)
  assert.equal(out, base)
  assert.equal(withPickSettings(base, [], []), base)
})

test('the Nemesis pick: one setting per member and per earlier setting, labels "<earlier> + nemesis=<member>", only the first member of the default is the default', () => {
  const base: PickSetting[] = [{ label: '', isDefault: true }, { label: 'dhpt.technique_bondmate=sunday', isDefault: false }]
  const out = withPickSettings(base, ['nemesis'], MEMBERS)
  assert.deepEqual(out.map(s => s.label), [
    'nemesis=phainon', 'nemesis=dhpt', 'nemesis=sunday', 'nemesis=bronya',
    'dhpt.technique_bondmate=sunday + nemesis=phainon', 'dhpt.technique_bondmate=sunday + nemesis=dhpt', 'dhpt.technique_bondmate=sunday + nemesis=sunday', 'dhpt.technique_bondmate=sunday + nemesis=bronya',
  ])
  assert.deepEqual(out.map(s => s.isDefault), [true, false, false, false, false, false, false, false])
  assert.deepEqual(out[2]!.picks, { nemesis: 'sunday' })
  // Today's rule (the first standing character = the first slot at the first Gene Duplication) is the default.
  assert.deepEqual(out.find(s => s.isDefault)!.picks, { nemesis: MEMBERS[0] })
})

test('label round trip: every pick setting parses back to the same picks (and kit options / policy beside it)', () => {
  const base: PickSetting[] = [{ label: 'dhpt.technique_bondmate=sunday + policy=j1', isDefault: false }]
  for (const s of withPickSettings(base, ['nemesis'], MEMBERS)) {
    const p = parseSettingLabel(s.label)
    assert.deepEqual(p.picks, s.picks)
    assert.deepEqual(p.kitOptions, { dhpt: { technique_bondmate: 'sunday' } })
    assert.equal(p.policy, 'j1')
    assert.equal(p.stageBuff, undefined)
  }
  assert.deepEqual(parseSettingLabel(pickLabel('nemesis', 'the_herta')), { picks: { nemesis: 'the_herta' } })
  assert.throws(() => parseSettingLabel('nemesis=sunday + nemesis=bronya'), /two picks/)
})

test('a --banked setting written without the pick means the default pick; one naming it, or a stage with no pick, is kept as is', () => {
  const members = ['archer', 'rin', 'sparkle', 'rmc']
  assert.equal(withDefaultPicks('policy=n1_video', ['nemesis'], members), 'policy=n1_video + nemesis=archer')
  assert.equal(withDefaultPicks('', ['nemesis'], members), 'nemesis=archer')
  assert.equal(withDefaultPicks('policy=n1_video + nemesis=rin', ['nemesis'], members), 'policy=n1_video + nemesis=rin')
  assert.equal(withDefaultPicks('policy=n1_video', [], members), 'policy=n1_video')
  // The default it writes is the setting withPickSettings marks as the default.
  const def = withPickSettings([{ label: 'policy=n1_video', isDefault: true }], ['nemesis'], members).find(s => s.isDefault)!
  assert.equal(withDefaultPicks('policy=n1_video', ['nemesis'], members), def.label)
})

test('a team without members cannot be given a pick axis', () => {
  assert.throws(() => withPickSettings([{ label: '', isDefault: true }], ['nemesis'], []), /no members/)
})

test('teamMembers: party order of the named team (empty = the first team)', () => {
  const path = resolve(HERE, '../nousr/phainon-supports.scenario.json')
  assert.deepEqual(teamMembers(path, 'phainon_dhpt_sunday_bronya'), MEMBERS)
  const first = (JSON.parse(readFileSync(path, 'utf8')) as { teams: Array<{ members: Array<{ key: string }> }> }).teams[0]!.members.map(m => m.key)
  assert.deepEqual(teamMembers(path, ''), first)
  assert.throws(() => teamMembers(path, 'nobody'), /no team "nobody"/)
})

test('the stage data: MoC 1037 node 1 declares the pick "nemesis" (the Harbinger), nodes 2 / 3 none (NouSR stagePicks reads the same field)', () => {
  // An interaction's own `pick` (top level; ally-dots' per-attack `pick: 'one-of' | 'each'` is something else).
  const picks = (id: string) => {
    const s = JSON.parse(readFileSync(resolve(HERE, `../../tools/nousr/data/stages/${id}.json`), 'utf8')) as { enemies: Record<string, { interactions?: Array<{ pick?: unknown }> }> }
    return Object.values(s.enemies).flatMap(e => (e.interactions ?? []).flatMap(x => (typeof x.pick === 'string' ? [x.pick] : [])))
  }
  assert.deepEqual(picks('moc-1037-12-node1'), ['nemesis'])
  for (const id of ['moc-1037-12-node2', 'moc-1037-12-node3', 'pf-2028-4-node1', 'pf-2028-4-node2', 'pf-2028-4-node3', 'as-3023-4-node1', 'as-3023-4-node2', 'as-3023-4-node3']) {
    assert.deepEqual(picks(id), [], id)
  }
})
