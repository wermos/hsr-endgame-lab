// node --test policy-variants.test.ts   (from framework/optimizer)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  ALL_TEAMS,
  applyPolicyEdits,
  findRule,
  loadPolicyVariants,
  parsePolicyVariants,
  policyOverride,
  type PolicyEdit,
  type Rule,
  variantsFor,
  withSurvival,
} from './policy-variants.ts'

const HERE = import.meta.dirname
const read = (p: string) => JSON.parse(readFileSync(resolve(HERE, p), 'utf8').replace(/^﻿/, ''))
const policyOf = (file: string, team: string): Rule[] => read(file).teams.find((t: { id: string }) => t.id === team).policy
/** A variant's own edits, without the file's `default` ones (survival-aware play, appended to every variant). */
const own = (v: { edits: PolicyEdit[] }): PolicyEdit[] => v.edits.filter(e => e.op !== 'survival')

const P: Rule[] = [
  { unit: 'a', use: 'ultimate' },
  { unit: 'a', use: 'skill', when: [{ what: 'team.skill_points', min: 1 }] },
  { unit: 'a', use: 'basic' },
  { unit: 'b', use: 'skill', target: 'a', when: [{ what: 'b.free', is: true }] },
  { unit: 'b', use: 'skill', target: 'a', when: [{ what: 'team.skill_points', min: 3 }] },
  { unit: 'b', use: 'basic' },
]

test('findRule: exactly one match by every given field, or the nth', () => {
  assert.equal(findRule(P, { unit: 'a', use: 'skill' }), 1)
  assert.throws(() => findRule(P, { unit: 'b', use: 'skill' }), /addresses 2 rules/)
  assert.equal(findRule(P, { unit: 'b', use: 'skill', nth: 1 }), 4)
  assert.equal(findRule(P, { unit: 'b', use: 'skill', when: [{ what: 'b.free', is: true }] }), 3)
  assert.throws(() => findRule(P, { unit: 'c', use: 'skill' }), /addresses 0 rules/)
  // Key order inside a condition does not matter (review PV-9).
  assert.equal(findRule(P, { unit: 'b', use: 'skill', when: [{ is: true, what: 'b.free' }] }), 3)
  assert.throws(() => findRule(P, { unit: 'b', use: 'skill', nth: 2 }), /nth 2/)
  assert.throws(() => findRule(P, { unit: 'a' } as never), /unit and use/)
})

test('applyPolicyEdits: each op, in order, on a copy', () => {
  const before = JSON.stringify(P)
  const ins = applyPolicyEdits(P, [
    { op: 'insert', before: { unit: 'a', use: 'skill' }, rule: { unit: 'a', use: 'skill', enemy_target: 'highest-hp' } },
  ])
  assert.deepEqual(
    ins.map(r => `${r.unit}.${r.use}${r.enemy_target ? '*' : ''}`),
    ['a.ultimate', 'a.skill*', 'a.skill', 'a.basic', 'b.skill', 'b.skill', 'b.basic'],
  )
  const after = applyPolicyEdits(P, [{ op: 'insert', after: { unit: 'b', use: 'basic' }, rule: { unit: 'z', use: 'basic' } }])
  assert.equal(after.at(-1)!.unit, 'z')
  assert.equal(applyPolicyEdits(P, [{ op: 'insert', rule: { unit: 'z', use: 'basic' } }]).length, 7)
  // Edits see the previous edits: after the insert, "a skill" is ambiguous.
  assert.throws(
    () =>
      applyPolicyEdits(P, [
        { op: 'insert', before: { unit: 'a', use: 'skill' }, rule: { unit: 'a', use: 'skill', enemy_target: 'x' } },
        { op: 'remove', match: { unit: 'a', use: 'skill' } },
      ]),
    /addresses 2 rules/,
  )
  assert.deepEqual(
    applyPolicyEdits(P, [{ op: 'remove', match: { unit: 'a', use: 'basic' } }]).map(r => r.use),
    ['ultimate', 'skill', 'skill', 'skill', 'basic'],
  )
  assert.deepEqual(applyPolicyEdits(P, [{ op: 'replace', match: { unit: 'a', use: 'basic' }, rule: { unit: 'a', use: 'skill' } }])[2], {
    unit: 'a',
    use: 'skill',
  })
  assert.deepEqual(applyPolicyEdits(P, [{ op: 'when', match: { unit: 'a', use: 'skill' }, when: [{ what: 'x', is: false }] }])[1].when, [
    { what: 'x', is: false },
  ])
  assert.equal('when' in applyPolicyEdits(P, [{ op: 'when', match: { unit: 'a', use: 'skill' }, when: [] }])[1], false)
  // condition set: replaces the same `what`, else appends; drop removes it (and the empty list).
  assert.deepEqual(
    applyPolicyEdits(P, [{ op: 'condition', match: { unit: 'a', use: 'skill' }, set: { what: 'team.skill_points', min: 2 } }])[1].when,
    [{ what: 'team.skill_points', min: 2 }],
  )
  assert.deepEqual(applyPolicyEdits(P, [{ op: 'condition', match: { unit: 'a', use: 'basic' }, set: { what: 'y', min: 2 } }])[2].when, [
    { what: 'y', min: 2 },
  ])
  assert.deepEqual(
    applyPolicyEdits(P, [{ op: 'condition', match: { unit: 'b', use: 'skill', nth: 1 }, set: { what: 'z', is: true } }])[4].when,
    [
      { what: 'team.skill_points', min: 3 },
      { what: 'z', is: true },
    ],
  )
  assert.equal(
    'when' in applyPolicyEdits(P, [{ op: 'condition', match: { unit: 'a', use: 'skill' }, drop: 'team.skill_points' }])[1],
    false,
  )
  assert.throws(() => applyPolicyEdits(P, [{ op: 'condition', match: { unit: 'a', use: 'skill' }, drop: 'nope' }]), /no condition "nope"/)
  assert.throws(() => applyPolicyEdits(P, [{ op: 'condition', match: { unit: 'a', use: 'skill' } }]), /exactly one/)
  assert.throws(
    () =>
      applyPolicyEdits(P, [
        { op: 'insert', before: { unit: 'a', use: 'skill' }, after: { unit: 'a', use: 'basic' }, rule: { unit: 'a', use: 'basic' } },
      ]),
    /not both/,
  )
  assert.throws(() => applyPolicyEdits(P, [{ op: 'nope' } as never]), /unknown op/)
  assert.equal(JSON.stringify(P), before) // the input is never changed
  // The inserted rule is a copy: changing the output does not change the edit.
  const edit = { op: 'insert' as const, rule: { unit: 'z', use: 'basic', when: [{ what: 'q', min: 1 }] } }
  applyPolicyEdits(P, [edit]).at(-1)!.when![0].min = 9
  assert.equal(edit.rule.when[0].min, 1)
})

test('parsePolicyVariants: base first, listed order, names checked', () => {
  const m = parsePolicyVariants({
    variants: {
      v1: { edits: [{ op: 'remove', match: { unit: 'a', use: 'basic' } }], source: 'ledger 1' },
      v2: { edits: [{ op: 'insert', rule: { unit: 'a', use: 'basic' } }] },
    },
    teams: { t: ['v2', 'v1'] },
  })
  assert.deepEqual(
    m.get('t')!.map(v => v.name),
    ['base', 'v2', 'v1'],
  )
  assert.equal(m.get('t')![0].edits.length, 0)
  assert.equal(m.get('t')![2].source, 'ledger 1')
  const e = [{ op: 'remove', match: { unit: 'a', use: 'basic' } }]
  assert.throws(() => parsePolicyVariants({ variants: { base: { edits: e } }, teams: {} }), /cannot be defined/)
  assert.throws(() => parsePolicyVariants({ variants: { 'a b': { edits: e } }, teams: {} }), /letters/)
  assert.throws(() => parsePolicyVariants({ variants: { 'a=b': { edits: e } }, teams: {} }), /letters/)
  assert.throws(() => parsePolicyVariants({ variants: { v: { edits: [] } }, teams: {} }), /non-empty/)
  assert.throws(() => parsePolicyVariants({ variants: { v: { edits: e } }, teams: { t: ['w'] } }), /not defined/)
  assert.throws(() => parsePolicyVariants({ variants: { v: { edits: e } }, teams: { t: ['base'] } }), /always searched/)
  assert.throws(() => parsePolicyVariants({ variants: { v: { edits: e } }, teams: { t: ['v', 'v'] } }), /twice/)
  assert.throws(() => parsePolicyVariants({ teams: {} }), /needs/)
  assert.equal(policyOverride('t', m.get('t')![0]), undefined) // base: no override, the cache key of the plain scenario
  assert.deepEqual(policyOverride('t', m.get('t')![2]), { team: 't', variant: 'v1', edits: e })
  assert.equal(loadPolicyVariants('none').size, 0)
  assert.equal(loadPolicyVariants(undefined).size, 0)
})

// Review PV-4: the probes' exact policies are committed (fixtures/policy-probes.json, copied from the probe scenarios); the variants'
// edits on today's scenarios must give exactly those rules.
test('seeded variants give the committed probe policies exactly (fixtures/policy-probes.json: J1 P2, J3 j3_sp)', () => {
  const v = loadPolicyVariants(resolve(HERE, 'policy-variants.json'))
  const fx = read('fixtures/policy-probes.json')
  assert.deepEqual(
    applyPolicyEdits(
      policyOf('../nousr/archer-team.scenario.json', 'archer_robin'),
      own(v.get('archer_robin')!.find(x => x.name === 'j1')!),
    ),
    fx.j1_P2.policy,
  )
  assert.deepEqual(
    applyPolicyEdits(
      policyOf('teams/herta-dhpt.scenario.json', 'herta_dhpt'),
      own(v.get('herta_dhpt')!.find(x => x.name === 'sp_reserve')!),
    ),
    fx.j3_sp.policy,
  )
  // The J3 anchor scenario plays the DEFAULT policy (review PV-3: the carry-over fit used it).
  assert.deepEqual(
    policyOf('../nousr/herta-dhpt-moc12-node3.scenario.json', 'herta_dhpt'),
    policyOf('teams/herta-dhpt.scenario.json', 'herta_dhpt'),
  )
})

test('seeded variants reproduce the ledger probes exactly (ledger 80 J1 rule set; ledger 82 J3 SP reserve)', () => {
  const v = loadPolicyVariants(resolve(HERE, 'policy-variants.json'))
  const j1 = v.get('archer_robin')!.find(x => x.name === 'j1')!
  // The probe's best rule set (ledger 80, probe P2 = fixtures/policy-probes.json j1_P2): Robin's Ultimate outside the circuit at
  // SP >= 8, Archer re-targets in Concerto once he has used a circuit Skill, Rin's Basic when Robin's Ultimate is ready outside the circuit.
  const expectJ1: Rule[] = [
    { unit: 'archer', use: 'ultimate' },
    { unit: 'rin', use: 'ultimate' },
    { unit: 'sparkle', use: 'ultimate' },
    {
      unit: 'robin',
      use: 'ultimate',
      when: [
        { what: 'archer.circuit', is: false },
        { what: 'team.skill_points', min: 8 },
      ],
    },
    {
      unit: 'archer',
      use: 'skill',
      enemy_target: 'highest-hp',
      when: [
        { what: 'robin.concerto', is: true },
        { what: 'archer.circuit_skills', min: 1 },
      ],
    },
    { unit: 'archer', use: 'skill' },
    { unit: 'archer', use: 'basic' },
    {
      unit: 'rin',
      use: 'basic',
      when: [
        { what: 'robin.ultimate_ready', is: true },
        { what: 'archer.circuit', is: false },
      ],
    },
    { unit: 'rin', use: 'skill' },
    { unit: 'rin', use: 'basic' },
    { unit: 'sparkle', use: 'skill', target: 'archer', when: [{ what: 'sparkle.free_skill', is: true }] },
    { unit: 'sparkle', use: 'skill', target: 'archer', when: [{ what: 'team.skill_points', min: 3 }] },
    { unit: 'sparkle', use: 'basic' },
    {
      unit: 'robin',
      use: 'skill',
      when: [
        { what: 'robin.skill_turns', max: 0 },
        { what: 'team.skill_points', min: 3 },
      ],
    },
    { unit: 'robin', use: 'basic' },
  ]
  assert.deepEqual(applyPolicyEdits(policyOf('../nousr/archer-team.scenario.json', 'archer_robin'), own(j1)), expectJ1)
  const sp = v.get('herta_dhpt')!.find(x => x.name === 'sp_reserve')!
  const dhpt = applyPolicyEdits(policyOf('teams/herta-dhpt.scenario.json', 'herta_dhpt'), own(sp))
  assert.deepEqual(dhpt.find(r => r.unit === 'anaxa' && r.use === 'skill')!.when, [{ what: 'team.skill_points', min: 2 }])
  assert.deepEqual(dhpt.find(r => r.unit === 'tribbie' && r.use === 'skill')!.when, [{ what: 'team.skill_points', min: 3 }])
  // Only those two rules change (the J3 probe's j3_sp policy).
  const orig = policyOf('teams/herta-dhpt.scenario.json', 'herta_dhpt')
  assert.deepEqual(dhpt.map((r, i) => (JSON.stringify(r) === JSON.stringify(orig[i]) ? '' : `${r.unit}.${r.use}`)).filter(Boolean), [
    'anaxa.skill',
    'tribbie.skill',
  ])
  // herta_anaxa has the same two rules.
  const ha = applyPolicyEdits(
    policyOf('../nousr/herta-anaxa.scenario.json', 'herta_anaxa'),
    own(v.get('herta_anaxa')!.find(x => x.name === 'sp_reserve')!),
  )
  assert.deepEqual(
    ha.filter(r => r.use === 'skill' && (r.unit === 'anaxa' || r.unit === 'tribbie')).map(r => r.when),
    [[{ what: 'team.skill_points', min: 2 }], [{ what: 'team.skill_points', min: 3 }]],
  )
})

test('anaxa_sp2 holds back only Anaxa (ledger 242), on both Herta teams', () => {
  const v = loadPolicyVariants(resolve(HERE, 'policy-variants.json'))
  for (const [team, file] of [
    ['herta_dhpt', 'teams/herta-dhpt.scenario.json'],
    ['herta_anaxa', '../nousr/herta-anaxa.scenario.json'],
  ] as const) {
    const orig = policyOf(file, team)
    const out = applyPolicyEdits(orig, own(v.get(team)!.find(x => x.name === 'anaxa_sp2')!))
    assert.deepEqual(out.find(r => r.unit === 'anaxa' && r.use === 'skill')!.when, [{ what: 'team.skill_points', min: 2 }])
    assert.deepEqual(out.map((r, i) => (JSON.stringify(r) === JSON.stringify(orig[i]) ? '' : `${r.unit}.${r.use}`)).filter(Boolean), [
      'anaxa.skill',
    ])
  }
})

// Survival-aware play (job as-n2-calib round 2): generated from the policy; every rule needs an ally below 0 HP.
test('survival op: heal, aim to break and keep a Skill Point for the healer, inserted where the job built them', () => {
  const below = { what: 'team.allies_below_zero', min: 1 }
  const sp = (min?: number, max?: number) => ({
    what: 'team.skill_points',
    ...(min !== undefined && { min }),
    ...(max !== undefined && { max }),
  })
  const H: Rule[] = [...P, { unit: 'h', use: 'skill', when: [{ what: 'h.x', is: true }] }, { unit: 'h', use: 'basic' }]
  const aim = 'lowest-toughness-first'
  assert.deepEqual(applyPolicyEdits(H, [{ op: 'survival', healers: ['h', 'nobody'] }]), [
    { unit: 'a', use: 'ultimate' },
    { unit: 'h', use: 'skill', when: [below, sp(1)] },
    { unit: 'a', use: 'skill', enemy_target: aim, when: [below, sp(2)] },
    { unit: 'a', use: 'basic', enemy_target: aim, when: [below, sp(undefined, 1)] },
    ...H.slice(1, 3),
    // b's first Skill rule has no SP condition: 2 (one kept for h); its ally target is kept, its other conditions are not.
    { unit: 'b', use: 'skill', target: 'a', enemy_target: aim, when: [below, sp(2)] },
    { unit: 'b', use: 'basic', enemy_target: aim, when: [below, sp(undefined, 1)] },
    ...H.slice(3),
  ])
  // No healer: aim only, at the Skill rule's own SP minimum (at least 1), Basic whatever the SP.
  const noHeal = withSurvival(P, ['h'])
  assert.deepEqual(noHeal.slice(1, 3), [
    { unit: 'a', use: 'skill', enemy_target: aim, when: [below, sp(1)] },
    { unit: 'a', use: 'basic', enemy_target: aim, when: [below] },
  ])
  assert.equal(noHeal.length, P.length + 4)
  // A unit without a Basic ATK rule (a memosprite) gets nothing; the input is not changed.
  const M: Rule[] = [{ unit: 'mem', use: 'skill' }, ...P]
  assert.equal(withSurvival(M, []).filter(r => r.unit === 'mem').length, 1)
  assert.equal(P.length, 6)
  assert.throws(() => applyPolicyEdits(P, [{ op: 'survival', healers: 'h' } as never]), /healers/)
})

test('"default" variants are part of base (and come last in every variant); "*" variants are searched by every team', () => {
  const e1 = [{ op: 'remove' as const, match: { unit: 'a', use: 'basic' } }]
  const e2 = [{ op: 'survival' as const, healers: ['h'] }]
  const m = parsePolicyVariants({
    variants: { v1: { edits: e1 }, surv: { edits: e2, note: 'n' } },
    teams: { t: ['v1'] },
    default: ['surv'],
  })
  assert.deepEqual(
    m.get('t')!.map(v => [v.name, v.edits]),
    [
      ['base', e2],
      ['v1', [...e1, ...e2]],
    ],
  )
  assert.equal(m.get('t')![0].note, 'default play: surv')
  // A team the file does not list plays base with the default edits.
  assert.deepEqual(
    variantsFor(m, 'other')!.map(v => v.name),
    ['base'],
  )
  assert.deepEqual(policyOverride('other', variantsFor(m, 'other')![0]), { team: 'other', variant: 'base', edits: e2 })
  assert.throws(() => parsePolicyVariants({ variants: { surv: { edits: e2 } }, teams: { t: ['surv'] }, default: ['surv'] }), /in "default"/)
  assert.throws(() => parsePolicyVariants({ variants: {}, teams: {}, default: ['nope'] }), /not defined/)
  assert.throws(() => parsePolicyVariants({ variants: { surv: { edits: e2 } }, teams: {}, default: ['surv', 'surv'] }), /each once/)
  // Searched everywhere instead: base stays the scenario's own policy.
  const s = parsePolicyVariants({ variants: { v1: { edits: e1 }, surv: { edits: e2 } }, teams: { t: ['v1'], [ALL_TEAMS]: ['surv'] } })
  assert.deepEqual(
    s.get('t')!.map(v => v.name),
    ['base', 'v1', 'surv'],
  )
  assert.deepEqual(
    variantsFor(s, 'other')!.map(v => [v.name, v.edits.length]),
    [
      ['base', 0],
      ['surv', 1],
    ],
  )
  // Neither: unlisted teams have no variants (base = the scenario as is).
  assert.equal(variantsFor(parsePolicyVariants({ variants: { v1: { edits: e1 } }, teams: { t: ['v1'] } }), 'other'), undefined)
})
test("the committed file: every team's variants, the default survival play included, apply to its scenario's policy", () => {
  const v = loadPolicyVariants(resolve(HERE, 'policy-variants.json'))
  const files: Record<string, string> = {
    archer_robin: '../nousr/archer-team.scenario.json',
    archer_rmc: '../nousr/archer-team.scenario.json',
    archer_hyacine: '../nousr/archer-team.scenario.json',
    herta_dhpt: 'teams/herta-dhpt.scenario.json',
    herta_anaxa: '../nousr/herta-anaxa.scenario.json',
  }
  for (const [team, file] of Object.entries(files)) {
    for (const x of variantsFor(v, team)!) {
      const p = applyPolicyEdits(policyOf(file, team), x.edits)
      assert.ok(
        p.some(r => r.when?.some(c => c.what === 'team.allies_below_zero')),
        `${team} ${x.name}: survival rules`,
      )
    }
  }
  // herta_anaxa's base: Hyacine heals first in Death Rattle.
  const ha = applyPolicyEdits(policyOf('../nousr/herta-anaxa.scenario.json', 'herta_anaxa'), variantsFor(v, 'herta_anaxa')![0].edits)
  assert.deepEqual(
    ha.find(r => r.use !== 'ultimate'),
    {
      unit: 'hyacine',
      use: 'skill',
      when: [
        { what: 'team.allies_below_zero', min: 1 },
        { what: 'team.skill_points', min: 1 },
      ],
    },
  )
})
