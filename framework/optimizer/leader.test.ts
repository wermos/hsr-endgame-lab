// node --test leader.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BONDMATE_OPTION, leaderOf } from './leader.ts'

test('a technique_bondmate override names the leader; other options and no overrides leave the scenario\'s own', () => {
  assert.equal(BONDMATE_OPTION, 'technique_bondmate')
  assert.equal(leaderOf({ dhpt: { technique_bondmate: 'anaxa' } }), 'anaxa')
  assert.equal(leaderOf({ dhpt: { technique_bondmate: 'tribbie' }, the_herta: { aim: 'boss' } }), 'tribbie')
  assert.equal(leaderOf({ the_herta: { aim: 'boss' }, pearl: { technique_target: 'sw' } }), undefined)
  assert.equal(leaderOf({}), undefined)
  assert.equal(leaderOf(undefined), undefined)
})

test('two different Bondmates, or one that is not a member key, stop the run', () => {
  assert.throws(() => leaderOf({ dhpt: { technique_bondmate: 'anaxa' }, dhpt2: { technique_bondmate: 'tribbie' } }), /one member/)
  assert.equal(leaderOf({ dhpt: { technique_bondmate: 'anaxa' }, dhpt2: { technique_bondmate: 'anaxa' } }), 'anaxa')
  assert.throws(() => leaderOf({ dhpt: { technique_bondmate: 3 } }), /must be a member key/)
  assert.throws(() => leaderOf({ dhpt: { technique_bondmate: '' } }), /must be a member key/)
})
