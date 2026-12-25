import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  leadCandidates,
  LEAD_PICK,
  lushakaWearers,
  pickLabel,
  teamMembers,
  withDefaultPicks,
  withLead,
  withPickSettings,
  type PickSetting,
} from './player-picks.ts'
import { parseSettingLabel } from './value-rules.ts'

const HERE = import.meta.dirname
const MEMBERS = ['phainon', 'dhpt', 'sunday', 'bronya']

test('a stage that asks for no pick (MoC 1037 n2 / n3, every PF / AS node): the settings unchanged, nothing extra searched', () => {
  const base: PickSetting[] = [
    { label: '', isDefault: true },
    { label: 'dhpt.technique_bondmate=sunday', isDefault: false },
  ]
  const out = withPickSettings(base, [], MEMBERS)
  assert.equal(out, base)
  assert.equal(withPickSettings(base, [], []), base)
})

test('the Nemesis pick: one setting per member and per earlier setting, labels "<earlier> + nemesis=<member>", only the first member of the default is the default', () => {
  const base: PickSetting[] = [
    { label: '', isDefault: true },
    { label: 'dhpt.technique_bondmate=sunday', isDefault: false },
  ]
  const out = withPickSettings(base, ['nemesis'], MEMBERS)
  assert.deepEqual(
    out.map(s => s.label),
    [
      'nemesis=phainon',
      'nemesis=dhpt',
      'nemesis=sunday',
      'nemesis=bronya',
      'dhpt.technique_bondmate=sunday + nemesis=phainon',
      'dhpt.technique_bondmate=sunday + nemesis=dhpt',
      'dhpt.technique_bondmate=sunday + nemesis=sunday',
      'dhpt.technique_bondmate=sunday + nemesis=bronya',
    ],
  )
  assert.deepEqual(
    out.map(s => s.isDefault),
    [true, false, false, false, false, false, false, false],
  )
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
  const first = (JSON.parse(readFileSync(path, 'utf8')) as { teams: Array<{ members: Array<{ key: string }> }> }).teams[0]!.members.map(
    m => m.key,
  )
  assert.deepEqual(teamMembers(path, ''), first)
  assert.throws(() => teamMembers(path, 'nobody'), /no team "nobody"/)
})

test('the stage data: MoC 1037 node 1 declares the pick "nemesis" (the Harbinger), nodes 2 / 3 none (NouSR stagePicks reads the same field)', () => {
  // An interaction's own `pick` (top level; ally-dots' per-attack `pick: 'one-of' | 'each'` is something else).
  const picks = (id: string) => {
    const s = JSON.parse(readFileSync(resolve(HERE, `../../tools/nousr/data/stages/${id}.json`), 'utf8')) as {
      enemies: Record<string, { interactions?: Array<{ pick?: unknown }> }>
    }
    return Object.values(s.enemies).flatMap(e => (e.interactions ?? []).flatMap(x => (typeof x.pick === 'string' ? [x.pick] : [])))
  }
  assert.deepEqual(picks('moc-1037-12-node1'), ['nemesis'])
  for (const id of [
    'moc-1037-12-node2',
    'moc-1037-12-node3',
    'pf-2028-4-node1',
    'pf-2028-4-node2',
    'pf-2028-4-node3',
    'as-3023-4-node1',
    'as-3023-4-node2',
    'as-3023-4-node3',
  ]) {
    assert.deepEqual(picks(id), [], id)
  }
})

test('line-up order (F12): lead candidates = the first member + every non-wearer; none without a Lushaka wearer or with one candidate', () => {
  const m = ['the_herta', 'anaxa', 'tribbie', 'dhpt']
  assert.deepEqual(leadCandidates(m, ['dhpt']), ['the_herta', 'anaxa', 'tribbie'])
  assert.deepEqual(leadCandidates(m, []), [])
  assert.deepEqual(leadCandidates(['phainon', 'dhpt', 'sunday', 'ruan_mei'], ['dhpt', 'sunday', 'ruan_mei']), [])
  // A wearer listed first stays the default (today's order), the non-wearers are the alternatives.
  assert.deepEqual(leadCandidates(['dhpt', 'anaxa', 'the_herta'], ['dhpt']), ['dhpt', 'anaxa', 'the_herta'])
  const out = withPickSettings([{ label: '', isDefault: true }], [LEAD_PICK], leadCandidates(m, ['dhpt']))
  assert.deepEqual(
    out.map(s => s.label),
    ['lead=the_herta', 'lead=anaxa', 'lead=tribbie'],
  )
  assert.deepEqual(
    out.map(s => s.isDefault),
    [true, false, false],
  )
  assert.deepEqual(parseSettingLabel('lead=anaxa'), { picks: { lead: 'anaxa' } })
})

test('withLead moves the member to the front and keeps the others in order; an unknown key stops', () => {
  const ms = [{ key: 'a' }, { key: 'b' }, { key: 'c' }, { key: 'd' }]
  assert.deepEqual(
    withLead(ms, 'c').map(x => x.key),
    ['c', 'a', 'b', 'd'],
  )
  assert.deepEqual(
    withLead(ms, 'a').map(x => x.key),
    ['a', 'b', 'c', 'd'],
  )
  assert.throws(() => withLead(ms, 'z'), /no such member/)
})

test('lushakaWearers: 2 pieces of set 317 worn (equipped in the newest matching export, or a relic list); 1 piece is not a wearer', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lead-'))
  try {
    const r = (uid: string, set: string, slot: string, location = '') => ({ _uid: uid, set_id: set, slot, location })
    writeFileSync(join(dir, 'archive_output-1.json'), JSON.stringify({ relics: [] }))
    writeFileSync(
      join(dir, 'archive_output-2.json'),
      JSON.stringify({
        relics: [
          r('s1', '317', 'Planar Sphere', '1414'),
          r('l1', '317', 'Link Rope', '1414'),
          r('s2', '317', 'Planar Sphere', '1401'),
          r('l2', '308', 'Link Rope', '1401'),
          r('s3', '317', 'Planar Sphere'),
          r('l3', '317', 'Link Rope'),
        ],
      }),
    )
    const sc = join(dir, 'x.scenario.json')
    writeFileSync(
      sc,
      JSON.stringify({
        account: './archive_output-*.json',
        teams: [
          {
            id: 't',
            members: [
              { key: 'the_herta', character: '1401' },
              { key: 'dhpt', character: '1414' },
              { key: 'tribbie', character: '1403', relics: ['s3', 'l3'] },
            ],
          },
        ],
      }),
    )
    assert.deepEqual(lushakaWearers(sc, 't'), ['dhpt', 'tribbie'])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
