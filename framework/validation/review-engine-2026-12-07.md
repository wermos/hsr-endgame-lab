# Independent review: the 2026-12-07 engine changes (NouSR `hsr-framework`, 0ca0263..a6f7030)

Reviewer: a fresh agent, read-only, judging the code against the game data (the datamine at 957e082 in `tools/nousr/.gamedata-stages/`)
and the recordings as the ledger states them. Ledger rows 74-84 were read only after the findings below were drafted. Afterwards
they were compared (section "Against the ledger").

Scope: enemy extra actions (`OneMorePerTurn` holders, `one_more_per_turn`, stops / restarts, tally-state entry / exit), summon timers,
`rage-state` (Moon Rage), `stack-counter` (Torque Counter), AI branch steps and `walk_check`, summon first-turn delays, `dmg-taken-reduction`
(Fleeting Veil), out-of-turn action blocks (Anaxa), Anaxa's Sublimation change, Pearl's proc, Silver Wolf LV.999's `LootBoxDraw`, the timeline
front-stamp, toughness layers with carry-over, the death-risk module, perf-2. Generators: `extra-actions.mjs`, `summon-events.mjs`,
`damage-reduce.mjs`, `build-stages.mjs`, `ai-rotation.mjs`, `summons.mjs`, `interactions.mjs`, `rotations.mjs`. Also the regenerated `data/stages`.

Sources read:
- Code: `git -C tools/nousr diff 0ca0263..HEAD -- src tools/gamedata` (48 files), the current `src/battle/{enemies,enemyMechanics,battle,deathRisk}.ts`,
  `src/engine/timeline.ts`, `src/stage/{stage,interactions}.ts`, `src/kits/{pearl,anaxa,silverWolfLv999}.ts`, and the new tests.
- Data: `GlobalModifier_Common_Specific.json` (`OneMore`, `OneMorePerTurn`); `Monster_W4_Serpent_01_Ability.json` (`Skill03_Phase02`, the Judge's
  Glower); `Monster_W2_Lycan_00_Ability.json` (`MMonster_W2_Lycan_RageControllerV2`, `BattleEventAbility_Monster_Lycan_RageStart`);
  `Avatar_SilverWolf999_00_Ability.json` (`SilverWolf999_00_RollItemIndex`); `Avatar_Anaxa_00_Ability.json` (`MAvatar_Anaxa_00_UltraDebuff`);
  the stage files' `one_more_per_turn` / `extra_turns` / `toughness_layers` / new interactions.
- Runs: full suite **188 files / 3,062 tests green**. `build-stages.mjs --check`: all ok. Two throwaway probes, kept in the scratchpad and never in
  the repo: the Judge of Oblivion's action sequence on `moc-1036-12-node3` through its phase change, and the timeline order after one
  multi-target advance.

Counts: **0 blocker, 2 major, 8 minor, 6 nit.**

---

## Findings

### EA-1 (major): Moon Rage starts while Hoolay is Weakness Broken, controlled or action-blocked; in the data the count resets and no rage comes
- Code: `src/battle/enemyMechanics.ts` `rageEnemyAttack` sets `pendingEnter` at the `triggerAttacks`-th enemy attack whatever Hoolay's state.
  Then `ragePending` -> `enterRage` always sets `raging = true`: the countdown event, the summons' extra action and the summon-timer
  push. Only the owner's own part (`ownerRaging`) checks `isBroken`.
- Game evidence: `Monster_W2_Lycan_00_Ability.json`, global modifier `MMonster_W2_Lycan_RageControllerV2`, `OnListenAfterAttack`. When
  `Wolf_AttackCount` equals the max, `SetDynamicValue Wolf_AttackCount 0`, then
  `Retarget AllDarkTeam` with `ByCompareMonsterRank Equal 4` and NOT `STAT_CTRL`, NOT `Break`, NOT (owner) `DisableAction`, then
  `TurnInsertAbility ...Skill07...` (the rage start, `BattleEventAbility_Monster_Lycan_RageStart`: `RageMarkV2` on every unit, `CreateBattleEvent 20009`).
  If Hoolay is broken or controlled at that moment, nothing is inserted: no `RageStatus`, no countdown, no wolftrooper `OneMorePerTurn`,
  and the count starts again from 0. The generator's own `source` string says so ("the rank-4 Moon Rage unit not broken inserts").
- Why it matters: MoC 1036 node 1 (the Archer + Robin node-1 plan, J1). A rage doubles every wolftrooper's actions and pushes the summon
  timer, and it adds the countdown. The engine starts a rage whenever the 6th attack lands while Hoolay is broken. Its summons get two
  actions per turn for a full countdown gauge. This over-states incoming damage and the death-risk downs exactly for the teams that break
  Hoolay. No test covers a rage trigger during a break (`rageState.test.ts` only breaks it inside a rage).
- Fix: at the trigger in `rageEnemyAttack` (the count reaches `triggerAttacks`), if the owner is broken, frozen or
  `!enemies.canActOutOfTurn(owner)`, set `count = 0` and do not set `pendingEnter`. Then `enterRage` can drop its broken branch
  (`raging` without `ownerRaging`). Add a test: break Hoolay, land the 6th attack, expect no rage, count 0, no summon extra actions.
  The trigger point is per attack (the insert runs right after it), so it should be checked there, not after the turn (see EA-5).

### TL-1 (major): carry-over was chosen to fit the two anchors, and then the Phainon MoC anchor's error bar was narrowed on that fit
- Code: `src/battle/enemies.ts` `TOUGHNESS_LAYER_CARRY_OVER = true`. The header says it was "chosen on the recordings: both anchored
  Judge fights match it exactly". Downstream: `framework/optimizer/objective.ts` `MOC_ANCHORS`.
- Game evidence: none either way. The countdown is engine code (`DamageStance` / `TriggerCountDown`; the configs only show
  `TriggerStanceCountDown_Monster` -> `StanceCountDown_<element>` after it). The J3 frames are inconclusive by the code's own header.
  The data supports the layers themselves (`StanceCount 4`, per-layer Break DMG, J3 "Break 4449" = 4,449).
- Why it matters: the binary rule was selected because it makes J3 (cycle 11) and Phainon MoC 12 n3 (cycle 10) match. Those two runs
  then can't also test it. The project rule (CLAUDE.md, AS/MoC error bars) is that a bar narrows only with new recordings, but the
  Phainon bar moved from [+1, +3] to [0, +1] on this fit. Other changes the same day also moved both anchors: Sublimation (J3 10 -> 11),
  enemy gaps (J3 -> 10), Fleeting Veil. So what is left to attribute to carry-over is confounded by those changes. With carry-over off,
  both fights are 2 cycles slow (12 vs 11, 12 vs 10). That sensitivity (2 cycles of a 12-cycle Starward budget) bears directly on the
  MoC n3 recommendations.
- Fix: keep `true` if you like (it is the better fit), but (1) restore the Phainon bar to cover both readings (for example [0, +3]) until
  TL1 is recorded; (2) report the carry-over-off result next to every MoC n3 Starward number (a `--toughness-carry` switch or a
  one-line sensitivity in the run log); (3) mark J3 and Phainon n3 as calibration, not validation, in the ledger. The next independent
  check is the 1037 Judge-free nodes or a TL1 recording (a big Toughness hit with little left on a layer: the next bar's fill shows it).

### TL-2 (minor): three places still say "no carry-over", one of them in every run's output
- `src/stage/stage.ts` `parseStageEnemy` assumption line: "...Toughness reduction past a layer's rest is lost (IN-GAME CHECK TL1)". This
  `stage-mechanic-reading` info goes into every MoC 1036 n3 run result, and it says the opposite of the engine.
- `DESIGN.md` "Stages", Toughness layers bullet: "(no carry-over, `TOUGHNESS_LAYER_CARRY_OVER`, IN-GAME CHECK TL1)".
- `docs/in-game-checks.md` TL1 item 1: "Toughness reduction past what a layer has left is lost; the next layer starts full".
- Fix: reword all three to the current reading (excess carries into the next layer; one big hit can empty several, each with its Break
  DMG). Keep "the other reading" as the check.

### EA-2 (minor): a holder's skill count is decoded only for its "holds OneMore" branch and applied wherever the skill falls in the turn
- Code: `tools/gamedata/stages/extra-actions.mjs` `skillCount(abilities, perTurnHolder)` always picks the `ByIsContainModifier OneMore`
  success branch for holders. `src/battle/enemies.ts` `takeTurn` applies `extraTurns[attack.id]` to any action of the turn. The engine's
  "holds OneMore" is `n === 0 && holder`, so it ignores a `OneMore` that a skill adds to itself.
- Game evidence: `Monster_W4_Serpent_01_Skill03_Phase02` (Hemotort Glower). In the success branch (holds OneMore) it adds `OneMore` with
  `LifeTime 2` and sets `OneMorePerTurn.OneMoreCount` to **2**. In the failed branch it adds `OneMore` (lifetime 1) and sets the count to **1**.
  The engine's `extra_turns.skill03 = 2` applies even when Glower is not the turn's first action. Glower's `LifeTime 2` `OneMore` also
  makes the next actions "hold OneMore", which a `first?a:b` step after it would see as `then`.
- Why it matters: latent today. The probe on `moc-1036-12-node3` shows Glower always opening a turn in both phases. But a not-modelled
  AIFlag reset (a break during Name the Culprit: rotations.mjs note), a stopped holder, or a future boss with branch-dependent counts gives
  one extra action too many, and no warning says so. The generator's header claims a general reading that the data contradicts for
  non-first use.
- Fix: decode both branches (`extra_turns: { skill03: { first: 2, other: 1 } }`, a plain number when they agree) and pick by
  `holdsOneMore` in `takeTurn`. Track "holds OneMore" as a small counter: the turn's first action, plus `LifeTime` actions after a skill
  that adds `OneMore` with a lifetime. `decide` then uses that counter. Test with a holder whose branch skill is the second action.

### TL-3 (minor): one advance on several units already at 0 reverses their order (Robin's Ultimate, Dance! Dance! Dance!, Pearl, Cyrene E6)
- Code: `src/engine/timeline.ts` `advance`. `before === 0 && fraction > 0` gives `advancedStamp = --this.frontStamp` per call, so the
  last unit advanced goes first. Kits advance teams in a loop (`robin.ts:265`, `danceDanceDance.ts:33`, `pearl.ts:513`, `cyrene.ts:485/564`,
  `sunday.ts:228`).
- Probe: a, b ready in that order (a reached 0 first); one "advance every other ally 100%" in team order gives **b, a**.
- Game evidence: the J1 frames (ledger 80) show a single-target advance (Sparkle's Skill on Archer) moving that unit in front. EN1 (ledger
  20/23) is that allies made ready by ONE ability keep their previous bar order. Nothing shows that one team-wide advance shuffles units
  that are already ready.
- Why it matters: the turn order after Robin's Ultimate decides who acts first in her Concerto (Archer vs Rin in the J1 line-up). The
  outcome now depends on the order a kit iterates, which is an artefact.
- Fix: give every unit front-stamped in one advance group the same front stamp (one decrement per `advanceGroup`, not per call). Keep
  their previous relative order as the tiebreak (store the order index they had before the group). Add a test with two ready units and one
  multi-target advance. Keep the IN-GAME CHECK "two such units, newest or oldest first" for separate abilities.

### EA-3 (minor): a Lupine Chase blocked by an action block still resets Irate to 0
- Code: `src/battle/enemyMechanics.ts` `ragePending`: `run.using = true; enemies.useAttack(owner, c.attack); run.using = false; run.irate = 0`.
  `useAttack` silently does nothing when `canActOutOfTurn` is false (Anaxa's Sublimation on Hoolay, Control RES 0 in `moc-1036-12-node1`).
- Game evidence: in the data, Skill05 itself sets the count to 0 (`BloodRage`: "TurnInsertAbility Skill05 ..., which sets the count 0").
  An insert that does not run sets nothing. Whether the insert waits or is dropped under `DisableAction` is open (AN-C6). Either way, Irate
  should not go to 0 without the attack.
- Why it matters: Herta + Anaxa on MoC n1. The engine drops both the 500% hit and the Irate. The likely game outcome is either the hit
  after Sublimation ends, or Irate held at max (and the at-zero Toughness loss can't happen from max).
- Fix: have `useAttack` return whether it acted. Reset Irate only when it did; otherwise keep `pendingAttack` for the next settle (or
  drop it with an IN-GAME CHECK). The same return value would let charge-state `enterAttack` callers know.

### EA-4 (minor): the out-of-turn block also drops inserted skills that change state, not only counters
- Code: `Enemies.useAttack` returns early under `addActionBlock` for every caller: `ChargeState.enterAttack`, `stack-counter` counters,
  the rage counter. The state change around it still happens (the charge state is entered, the tally state too).
- Why it matters: inserted abilities (`TurnInsertAbility`) usually queue in the game. With `DisableAction` they probably wait until the
  unit can act, rather than vanish. The kit header rightly flags it (AN-C6), but the engine treats "blocked" as "never". Only Anaxa
  registers a block today.
- Fix: none needed before the recording. Make AN-C6's check name the inserted-skill case (the Serpent's charge entry or Hoolay's rage start
  under Sublimation), not only counters.

### EA-5 (minor): the rage starts after the whole enemy turn, not after the triggering attack
- Code: `rageEnemyAttack` runs on `enemyAttackDone`; `ragePending` runs from `Enemies.onSettle`. For an enemy turn that is the settle after
  `Battle.takeTurn` (all of a holder's actions).
- Game evidence: the trigger is `TurnInsertAbility` with `InsertAbilityPriority MonsterChangeState` right after the counted attack. If the 6th
  attack is Hoolay's first action, the rage (SPD +40%, the rage pattern from AIFlag 5) is on before its extra action. In the engine the
  extra action uses the old pattern and the SPD comes later.
- Fix: run the rage entry check at `enemyAttackDone` (after the attack, inside the turn). `enemies.setRotation` then applies to the next
  action of the same turn. Or document it as an approximation with an IN-GAME CHECK (J1: which attack follows the 6th).

### PE-1 (minor): Pearl's proc from a non-Elation ally is priced with 0 Punchline; the evidence covers an Elation attacker only
- Code: `src/kits/pearl.ts`: `punchline: elation.certifiedBanger(actor)`. For a character without Certified Banger that is 0, and the test pins
  it ("a non-Elation ally holds none": 0.1 x 15,000).
- Evidence: ledger 75 matched 46,921 vs 46,859 with Yao Guang's 133 Certified Banger. That is an Elation character. `ByElationDamage` is
  engine code, so the data does not say what a non-Elation attacker's Punchline is. Before this change such procs used the team's
  Punchline taken into account (10-60 in an Instant). They now use 0.
- Why it matters: any team with Pearl and a non-Elation damage dealer. The proc on every target the attack hit is now a meaningful hit, so
  the number matters.
- Fix: add an IN-GAME CHECK (a non-Elation ally's attack after Pearl's Elation Skill, the proc's number on a known enemy). Until then, mention it
  in the kit's IN-GAME CHECK list rather than the header's "config" claim.

### SU-1 (minor): `summons.mjs` treats any "fewer than N units" guard with N <= 5 as the engine's field cap
- Code: `tools/gamedata/stages/summons.mjs` `guardName`: `ByCompareCharacterNumber AllTeamMember Less N` with `N <= FIELD_CAP` (5) becomes the
  known guard `'field-cap'`.
- Why it matters: only N >= 5 is implied by the engine's cap (`summonOne` stops at 5). A guard `Less 3` or `Less 4` would summon in the engine
  with 3 or 4 units standing, where the game would not. Today's stages may only have N = 5, so this is latent, but it is a silent
  wrong decoding for the next reset.
- Fix: `N >= FIELD_CAP` is the cap; for N < 5 emit a `field_below` on the `skill-summons` interaction (as the summon timer does) or leave it
  `modelled: false`.

### DR-1 (minor): death risk downs an ally at 0 HP on a stage with `negative-hp` (AS 3023 node 2)
- Code: `src/battle/deathRisk.ts` `Trial.setHp`: `hp <= EPSILON` means downed. `as-3023-4-node2.json` has the `negative-hp` interaction
  (allies go to -100% Max HP and fall at the start of their third turn below 0).
- Why it matters: death-risk numbers for that node are pessimistic and the "downs" table names attacks that do not down anyone. AS stars do not
  ask for "no downed", so the effect is limited to reports and to the AS feasibility reading.
- Fix: add a trace note when the stage has `negative-hp` ("downs at 0 HP; the stage lets allies go below 0: not replayed"), or replay the
  floor (-Max HP) and leave the third-turn fall to the expected-value run.

### EA-6 (nit): a branch step inside an OneMore chain parses but acts as a no-op
- `src/stage/stage.ts` `resolve` accepts "a+first?b:c" (each part through `resolve`). `Enemies.act`'s chain path calls `swapped` only, so the
  branch pseudo-attack (`target: 'none'`, `kind: 'branch'`) runs and emits `enemyAction` with the branch id. Reject branches inside chains
  in the parser, or `decide` each part.

### EA-7 (nit): `scaleHits` skips the Elation exemption for an ability that has a total but no hit list
- `src/battle/battle.ts` `scaleHits`: `damage[kind] * factorOf(kind)` with no hit, so `exceptElation` never applies there. Harmless while every
  Elation total comes with its hits. Pass the kind's own Elation flag, or assert that such totals do not occur.

### EA-8 (nit): Fleeting Veil reduces hits of kinds no AttackType names (memosprite skills, UNIQUE)
- `src/stage/interactions.ts` `DMG_TAKEN_ATTACK_TYPES`: the kernel kinds outside the map are always reduced (documented as IN-GAME CHECK
  DR-T1). Silver Wolf LV.999's loot boxes (UNIQUE) on the Decaying Shadow are the case that matters on this account. Say so in DR-T1.

### SC-1 (nit): Torque Counter triggers by party members only, at a 50% hit chance
- `noteCounter`: `battle.party.has(attacker)` and `chance >= 0.5`. The data marks the attacker by `AvatarMark` or (summons) `ServantMark`, so
  memosprites trigger it. Check that memosprite attacks reach here with their own key in `party`. The 50% threshold is a documented
  expected-value cut. Ledger 81's 15 sim counters vs 13 in game are within it.

### EA-9 (nit): a holder broken during its own multi-action turn keeps acting
- `takeTurn` loops while `this.has(enemy)`. A Weakness Break by an out-of-turn ally action between the holder's actions (an ally counter, an
  Aha Instant: ledger 77 "ally Ultimates can come between an enemy's two actions") does not stop the remaining `OneMore` actions. Unknown in
  game. Add it to the "Extra actions" IN-GAME CHECKs.

### EA-10 (nit): leftovers
- `Enemies.nextAttack(enemy, first = true)` is used only by tests now. Its default `first = true` also predicts a branch step wrongly for a
  non-first action.
- `SkipReason 'sublimation'` (`src/engine/events.ts`) has no emitter left after the Anaxa change.

---

## Checked and found faithful (no finding)
- **OneMorePerTurn holders**: `GlobalModifier_Common_Specific` `OneMorePerTurn` (OnPhase1 adds `OneMore`, `OneMoreCount` set / decremented /
  reset at turn end); "extra 1 every turn, a skill count SETS it" matches Glower's 3 actions. The probe gives turns of 3 / 2 / 2 in phase 1
  and 2 / 3 / 2 / 2 in phase 2, as the rotation notes and recording timestamps say. Stops / restarts via insert abilities (tally state
  `enteredBy` / `exitedBy`) are generic.
- **Branch steps and `walk_check`**: `ai-rotation.mjs` makes a step only for a two-branch decision on exactly `ByIsContainModifier OneMore`
  or `ByCompareCharacterNumber AllTeamMember Less N`. `build-stages.mjs` throws when a hand rotation drifts from its walk. Good guard.
- **Toughness layers (structure)**: refill on recovery, phase change (`ResetStance` + `SetStanceCount`), Voracity revive and respawn.
  `breakNow` empties all layers, `shieldToughness` floors on the current layer. One Break DMG per emptied layer, and the last layer is
  the Weakness Break. Carry-over that empties the last layer gives (layers-1) layer breaks plus the Weakness Break. Correct counting in
  `Battle.attack`.
- **Anaxa**: `MAvatar_Anaxa_00_UltraDebuff` `OnPhase1` -> `RemoveSelfModifier` (after 0.3 s at Control RES 0, at once otherwise). The
  turn is not skipped, as the kit now says.
- **Silver Wolf LV.999 `LootBoxDraw`**: `SilverWolf999_00_RollItemIndex`. Kaboom x10 at CurBP <= 1, x0.0009999999 at >= MaxBP, x0.1 at >= 4.
  Bean x10 / x0.0009999999 / x0.1 on CurScore. `RandomConfig` OddsList Item1/2/3. After the roll the drawn item is x0.01 and the others
  become 1. The exact weight distribution with chance p is right. Sword `/ p` is safe (p > 1e-15 guard).
- **Pearl's targets**: `AttackTargetList.GetAliveOnly` at each enemy's hit chance; tests pin single, AoE and bounce (5/9).
- **Summon timers / summon delays**: `summon-events.mjs` reads `CreateBattleEvent` -> the event's OnAdd / OnPhase1 insert -> `SummonMonster` /
  `RandomConfig` per phase, `field_below` from `AllDarkTeam Less N`. The odds-share alternation is a documented expected-value pick.
- **Fleeting Veil**: `Monster_XP_Elite02_01_DamageReduce` `ByAttackType [BPSkill, Insert, Maze, Normal, Pursued, Ultra]` -> x0.9 as a separate
  multiplier. It is not on DoT / Break / Super Break / Elation, and not on `plainHit`.
- **Death risk**: the recorder only listens (`bus.listened` gates the planned payload). Sweeps take the enemy's left from the team's last
  slot (DR2). Shields, redirects and consumes follow `Party`. Wilson interval and seeding are fine.
- **perf-2**: the kernel-cache key = attacker key + the state-dependent parts + the enemy JSON. That is one-to-one with the old full-request
  key, because members, `kernel.unit` and `kernel.build` are fixed per battle and teammates are keyed in member order (`teamRelicSet` is a
  string, so `0` cannot collide). `mergeField` / `joinBuffs` are the same as `mergeConditionals` / `flatMap`, including the error. The
  `of` cache is keyed by the spec's interactions array, which nothing mutates. The `kernelWorlds` loop order is unchanged.

## Against the ledger (rows 74-84, read after the above)
- Ledger 74 (Moon Rage) reads the trigger as "after the 6th attack" and does not mention the not-broken condition. EA-1 is new.
- Ledger 75 matched Pearl's proc with an Elation attacker only, which supports PE-1. It already leaves the Archetype's pricing open.
- Ledger 79/81: AN-C6 is listed as an open check. EA-3 / EA-4 add the rage counter reset and the inserted-skill case.
- Ledger 80 is a single-target advance. TL-3 (team-wide advance on ready units) is not covered by it.
- Ledger 84 states "carry-over chosen on the anchors" and the re-derived Phainon bar [0, +1] explicitly. TL-1 is a disagreement with that
  step, not a discovery. The stale texts in TL-2 are not mentioned there.
- Ledger 82/84 and the probe agree that Glower opens its turns today, so EA-2 stays latent.
