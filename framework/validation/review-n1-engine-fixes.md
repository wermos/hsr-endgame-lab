# Independent review: NouSR branch `n1-engine-fixes` (battle.wave, E1 battle-event SPD, E2 Archer wave exit, E3 Dance! Dance! Dance!, E4 Technique hits, E6 revert)

Reviewed 2026-12-08: NouSR branch `n1-engine-fixes` at 9b5bcc2, worktree `HSR-wt/nousr-n1fix`, read-only. Diff `ff31fd2..n1-engine-fixes`:
`tools/gamedata/stages/{interactions,summon-events}.mjs`, `data/stages/moc-1036-12-node1.json`, `src/battle/battle.ts`, `src/engine/events.ts`,
`src/kits/{archer,trailblazerRemembrance}.ts`, `src/equipment/danceDanceDance.ts`, their tests, `docs/in-game-checks.md`, `DESIGN.md`, the schema.

Sources:
- Datamine `.gamedata-full/` (957e082): `ExcelOutput/BattleEventConfig.json`, `HardLevelGroup.json`, `StageConfig.json`, `AvatarSkillConfig.json`;
  `Config/ConfigAbility/Avatar/Avatar_Archer_00_Ability.json` (`MAvatar_Archer_00_BonusTrigger`, `_AttackListner`, `_SkillMazeInLevel`),
  `Avatar_PlayerBoy_30_Ability.json` (`Avatar_PlayerBoy_30_SkillMazeInLevel`), `Equip/EquipmemtAbility.json` and `EquipmemtAbility.json`
  (`Ability21018`), `Avatar_Robin_00_Ability.json`, `Avatar_Bailu_00_Ability.json`, `Avatar_Hyacine_00_Ability.json`; a census of every
  `TargetAlias` in `Config/ConfigAbility`.
- Game text: `framework/kit-text-1015.txt` (Archer), `kit-text-1508.txt` (Rin).
- Evidence: `policy-study-moc1036-n1.md`, `showcases/archer-{3cost,5cost,6cost}-hoolay-*.md`, `showcases/elation-yabuli-*.md`, ledger 74.
- Runs (all in the session scratchpad `n1fix-review/`, nothing in the worktree):
  - the stage generator at ff31fd2 and at 9b5bcc2 (`gen-*/`, junctions to the datamine);
  - a scratch build of 9b5bcc2 (`hsr/`) with the 41 framework scenarios, `run.cjs --check` against the stored results (89c0e25);
  - four ablation builds (each change taken out alone: `noE1` stage file of ff31fd2, `noE2`, `noE3`, `noE4`) and two E1 splits;
  - the full suite and typecheck, and 11 mutations of the new code.

## Verdict

Every change follows the data, and the evidence supports each one. The diff is small and well placed: one generator helper, one engine
hook (`Battle.techniqueAttack`), and kit-local listeners. The suite is green (196 files / 3,216 tests), the typecheck is clean, every
claimed effect reproduces exactly, and all 11 mutations are caught. The E6 revert is clean.

No finding changes a result. Two points should be fixed before they are built on:
- **N1F-R1.** The note "Robin's `AllTeammate` = characters only" is not what the data says.
- **N1F-R3.** The herta-anaxa C12 -> C13 move needs the Moon Rage countdown change too, and no recording supports that change.

Counts: High 0, Medium 0, Low 5, Info 3.

## Effects (reproduced)

`run.cjs --check` on the scratch build: **41 scenarios, 6 differ** (the claim). For each change, the column shows the result with only that change taken out.

| Scenario / team | Stored (89c0e25) | Branch | Without E1 | Without E2 | Without E3 | Without E4 | Cause |
|---|---|---|---|---|---|---|---|
| `archer-team-moc12-node2` archer_hyacine | C11 (w2 1,179.5 AV) | **C12** (1,297.0) | C12 | **C11** | C12 | C12 | E2 |
| `archer-team-moc12-node2` archer_robin | 30.36M, wipe | 32.52M, wipe | same | **30.36M** | same | same | E2 (not in the claims) |
| `archer-team-pf-node1` archer_fuxuan | 26,800 | **26,400** | same | **26,800** | same | same | E2 (wave 3 boss 2,800 -> 2,400) |
| `archer-team-pf-node2` archer_fuxuan | 25,400 | **24,040** | same | **25,400** | same | same | E2 (wave 3 boss 1,400 -> 40; 6 fewer Archer Skills) |
| `archer-team` archer_rmc 1 / 3 / 5 | 39.74 / 34.33 / 32.24M | 39.56 / 31.28 / 30.54M | same | same | 39.34 / 31.28 / 30.67M | **39.74 / 34.33 / 32.11M** | E4, plus a little E3 |
| `herta-anaxa-moc12-node1` | C12 (w2 1,221.0) | **C13** (1,392.5) | **C12** | C13 | C13 | C13 | E1 (needs both events, N1F-R3) |
| `phainon-team-moc12-node1` | C6, w2 697.0 | C6, w2 **677.4** | **697.0** | 677.4 | 677.4 | 677.4 | E1 (the Pack timer alone) |

Every other scenario is byte-identical, including every anchor: AS n1 / n2 user runs, Elation, Phainon n3, Herta + DHPT n3.

## Findings

### N1F-R1 (Low): "Robin's `AllTeammate` = characters only" is contradicted by the data

- **Evidence.**
  - The branch's `danceDanceDance.ts` note contrasts `AllLightTeam` (Dance! Dance! Dance!) with "Robin's `AllTeammate`". The brief says the
    other "all allies" advances were checked and that `AllTeammate` means characters only.
  - The config census says otherwise. Designers write `AllTeammate.RemoveServant` when they want characters only:
    - Bailu's revive-ready `MAvatar_Bailu_Revive_Ready` uses it;
    - so does a Hyacine Ultimate effect;
    - so do `AllTeammateWithUnselectable.RemoveServant` (5 forms) and `AllTeammateOnlyAddSPOnceForServant`.
  - `RemoveServant` would be pointless if `AllTeammate` held no memosprites ("Servant" is the config's memosprite).
  - The same holds for `AllLightTeam` (`.RemoveServant` 208 uses, `.GetServant` 44, `AllLightTeamIgnoreServant` 380). That part is what
    E3 relies on, and it is right.
  - Robin's Ultimate is `AddModifier MAvatar_Robin_00_Skill03_BonusAction` (OnStack `SetActionDelay 0`) on plain `AllTeammate`.
- **Effect.** None today: no stored scenario fields Robin with a memosprite owner. A future Robin + Trailblazer (Remembrance), Hyacine,
  Aglaea or Castorice team would leave the memosprite behind in the sim. `robin.ts` already lists this as an IN-GAME CHECK, so the error
  is only in the note and the brief, which say it is settled.
- **Fix.**
  - Reword the `danceDanceDance.ts` note: both aliases include memosprites.
  - In `robin.ts`, add to the IN-GAME CHECK that the data leans toward memosprites being advanced (the `RemoveServant` forms).
  - Do not record "checked" in the ledger.
  - Optionally, extend the E3 loop to Robin behind the same evidence once a recording exists. Check: Robin's Ultimate with Mem out, read
    Mem's place on the action bar.

### N1F-R2 (Low): the size of the Technique hit is unchecked, and the creator numbers do not fit a Basic-ATK-type price

- **Evidence.**
  - The config is right (`MAvatar_PlayerBoy_30_Maze_Damage`, OnEnterBattle priority -60 behind `ByIsMazeSkillAffectCurrentWave`):
    - `DamageByAttackProperty` on AllEnemy, Ice, AttackType `Maze`, no `StanceDamage`;
    - AvatarSkillConfig 800807 `ParamList` [10, 0.5, 1]: the 50% delay and 100% ATK.
  - The creator reads:
    - 6-cost: 1,428 on Hoolay with screen ATK 1,778, a ratio of 0.80;
    - 3-cost: 1,779 with ATK 1,947, a ratio of 0.91.
  - The usual formula against Hoolay (Lv 95, DEF 1,150, not weak to Ice, unbroken) gives ATK x 0.465 (DEF) x 0.9 x 0.8 = **0.335 x ATK**
    before DMG% and CRIT. That is about 595 for the 6-cost build.
  - So the reads are about 2.4x the plain formula. Either the reads include large buffs, or Maze hits skip DEF and/or the unbroken
    multiplier. The 6-cost read sits at almost exactly ATK x RES (1,778 x 0.8 = 1,422).
  - The branch prices the hit on her Basic ATK request (DEF, x0.9, expected CRIT, Basic-request bonuses). On the generic profile it books
    1,869 per enemy (`unattributed` in `archer-team` archer_rmc).
- **Effect.**
  - Negligible for clears: the hit is about 0.02-0.03% of Hoolay's HP.
  - What matters is Archer's follow-up it triggers (+1 SP, ~50-94k damage). That part is right: `MAvatar_Archer_00_AttackListner`
    OnBeforeHit / OnAfterAttack has no AttackType filter, and Rin's and Sparkle's Techniques deal no damage. So the trigger can only be
    the Trailblazer's hit, which matches the one follow-up (SP 6 -> 7) in all three videos.
- **Fix.** Keep the pricing. Turn the docs' "Check: 1,428" into a falsifiable prediction for the user's own build:
  - the sim's number for the account's Trailblazer on Hoolay at the wave-2 start;
  - the competing "ATK x 0.8" number.

  Record whichever matches. If Maze hits skip DEF, that also matters later for Acheron's and Archer's Technique hits (NOT MODELLED / E6).

### N1F-R3 (Low): herta-anaxa C12 -> C13 needs the Moon Rage countdown change, which no recording supports

- **Evidence.** The E1 rule changes two events: 20008 (Summon the Pack) and 20009 (the Moon Rage countdown). Both are `Speed` 105 with
  `HardLevel` true, in the same table. Split runs:
  - **Pack timer at 105, countdown at 138.6:** herta_anaxa **C12** (wave 2 at 1,300.9 AV); Phainon wave 2 at 677.4.
  - **Pack timer at 138.6, countdown at 105:** herta_anaxa **C12** (1,303.7); Phainon 697.0.
  - **Both at 105 (the branch):** herta_anaxa **C13** (1,392.5).

  The three videos time only the Pack (96 / ~97 / ~99 AV). None reached Moon Rage. The user's J1 run (ledger 74) did, but no countdown
  timing was read.
- **Effect.** Phainon's change is fully supported. The herta-anaxa cycle move rests on applying the same table rule to 20009. That is a
  principled step, since the rule is about the field, not the event, but it is unobserved.
- **Fix.**
  - The ledger entry for the merge should say the C13 comes from both events together.
  - Add the countdown to ST3: if a run enters Moon Rage, read the countdown entry when it appears. It should show ~96 AV, not ~73.
  - The docs already flag 20009 as "not seen in a recording". Keep that wording.

### N1F-R4 (Low): the effect list is incomplete and one direction needs explaining

- **Evidence.**
  - **archer_robin MoC n2 also moves:** 30.36M -> 32.52M total, still a wipe, from E2. It is not in the claims.
  - **archer_rmc loses damage despite a free hit and follow-up:** -8.9% with 3 enemies. The Trailblazer's battle-entry follow-up spends a
    Charge at 0 AV. The rest of the run shifts, and the team wipes earlier (Archer and Rin downed at 333.0 AV instead of 348.0).
  - E3 also contributes a little to archer_rmc (1 enemy 39.34 -> 39.56M).
- **Effect.** None on correctness. A reader of the ledger would otherwise read "E4 lowers damage" as a bug.
- **Fix.** List archer_robin n2 in the merge entry. Note that the archer_rmc profile drop is sequencing and an earlier wipe, not lost damage.

### N1F-R5 (Low): E2 in Pure Fiction assumes OnWaveMonster fires only at stage waves, not at reinforcements

- **Evidence.**
  - The sim emits `waveStarted` only from `Enemies.spawnWave` (stage waves). Pure Fiction reinforcements (`Enemies.reinforce`) emit none,
    so a chain survives a reinforcement and ends at a PF wave change.
  - The kit text ("after all enemy targets have been defeated in each wave") and the config (`OnWaveMonster`) do not say what a PF
    reinforcement is.
  - The PF losses (-400 / -1,360) come only from the two stage-wave changes. In n2, wave 3's boss score goes 1,400 -> 40.
- **Effect.** If the game also fires OnWaveMonster when PF reinforcements enter, Archer's PF chains end more often than modelled and PF
  costs more. If it does not, the branch is right.
- **Fix.** Add an IN-GAME CHECK for Archer in PF wave 1: kill the last enemy on the field with a Skill while reinforcements are queued, and
  see whether the chain continues. The cost at stage-wave changes stands; see "E2" below.

### N1F-R6 (Info): the `battleEventSpd` comment overstates what 61015 / 61016 show

- 61015 / 61016 (`ChallengerEvent`, `BattleEventAbility_SummonMonsterInfinite`) are used only by StarFightActivity stages at levels
  22-88. Their HardLevelGroup 1 SpeedRatio there is 1.0 (levels 22-62), 1.1 (75) and 1.32 (88), so the "SPD 100 at the level-95
  ratio 1.32" happens only at level 88.
- The override shows that `BaseSpeed` is scaled, and that the designers wanted SPD 100 at the top level. It says nothing about the
  `Speed` field. If anything, an override would be unnecessary if `Speed` 100 were already unscaled. The evidence for the field is the
  videos alone, and it is strong (below).
- No stage uses a row with both fields (only 60014, 61015, 61016 have both), so the precedence order changes nothing today.
- Reword the comment: "the BaseSpeed override is scaled (61015: 100 / 1.32, used at levels 22-88); the Speed field's non-scaling rests
  on the three videos."

### N1F-R7 (Info): "one helper" is not quite one

`resolveInteractions` still has a second reader, `battleEventProperty` (the Alloy Pommy's `BaseSpeed` / `BaseHP`, 20058), with its own
`HardLevel` scaling. It agrees with `battleEventSpd` for `BaseSpeed`. Fold it into the helper, or a shared `battleEventStat(ev, prop,
ratios)`, at the next generator touch. That keeps the rule in one place.

### N1F-R8 (Info): framework records still to write at merge

There are no ledger / assumptions entries yet for E1 (ST3, with N1F-R3), E2, E3 (K6), E4 (the hit-size prediction, N1F-R2) or
`battle.wave`. `test-plan.md` already carries ST3. Add them with the merge commit, as the house rules require.

## Checked and found right

- **`battle.wave`** (`Battle.quantity`): it is `Enemies.wave` = `waveIndex + 1`, so 1 for a profile and the stage wave on a stage
  (reinforcements do not change it). The schema description and DESIGN agree. The tests cover the switch at the wave change and the
  profile case. Mutation (0-based) caught.
- **E1, the rule.** BattleEventConfig 20008 and 20009 are `Speed` 105, `HardLevel` true, with `BaseHP` / `BaseAttack` overrides only.
  - Scaled, the Pack's turns would be 72.2 AV apart; unscaled, 95.2. The three creator clears read 96 (5-cost: countdown 39 at Hoolay's
    57) / ~97 / ~99. This also settles the ST3 prediction "~39 at Hoolay's first turn": the 5-cost video already reads 39.
  - A consistent data point: Yabuli's barrier timer (BattleEvent 20062, no SPD field, SPD from a raw skill parameter 66, unscaled) was
    seen at 152 AV (10,000 / 66 = 151.5).
  - `BaseSpeed` stays scaled: Lysisgenesis 20041 is 132, the Alloy Pommy is 145.2.
- **E1, no other stage moves.** The generator run at ff31fd2 and at 9b5bcc2 reproduces both commits' stage files exactly (line endings
  aside). Between them only `moc-1036-12-node1.json` changes: the Pack timer, the rage countdown, and their two `source` strings.
  `build-stages.mjs --check` passes at 9b5bcc2.
  - Of the 278 HardLevel rows with `Speed` only, no other one is referenced by a stage.
  - The precedence change in `summon-events.mjs` (it used to prefer `Speed` over `BaseSpeed`) affects only 60014 / 61015 / 61016, none
    of them in a stage.
- **E2.**
  - Kit text 101502: "After all enemy targets have been defeated in each wave, exits the Circuit Connection state".
  - Config `MAvatar_Archer_00_BonusTrigger`: `OnWaveMonster` -> `RemoveSelfModifier`. Its `OnDestroy` removes
    `Avatar_Archer_00_BonusSkill02Ready` and `MAvatar_Archer_00_BPSkill_AddDamagePercentage` (the Skill DMG stacks), and sets
    `MDF_Skill02UseCountInCaps` and `MDF_InBonus` to 0.
  - Videos: 3-cost 1:38 (the killing Skill at 7 -> 5 SP, no further Skill) and 5-cost 2:04 (7 -> 5, none).
  - **Is the cost right?** The chain and its stacks end at the wave change. Skill Points are the team's and carry over: 3-cost wave 1
    ends at 5 SP and wave 2 starts at 5. The sim does both (test: `skillPointsAfter` [5, 3], the next turn's first Skill priced at
    0 stacks, 3,600). The old sim's free Skills on the next wave at its AV 0 were the error. The losses in the table are what removing
    them costs, given the stored policies.
  - Engine order: `waveStarted` comes after the killing action and before Archer's `turnEnd`, so `continuesTurn` is false when the turn is
    asked to continue. Mutation caught.
- **E3.** `Ability21018` / `MEquip_21018_Main`: OnAfterSkillUse, `ByCurrentSkillType Ultra`, `ModifyActionDelay` on `AllLightTeam`, which
  includes servants (N1F-R1).
  - The memosprite advance is by gauge, consistent with the reads: Mem 72 -> 55, 60 -> 41, 77 -> 59 are 17-19 AV at Mem's ~130 SPD.
  - Downed owners are skipped; a memosprite off the timeline is skipped.
  - Whether `AllLightTeam` reaches battle events (Lightning-Lord, countdowns) stays open, as the docs say. The alias census is mixed:
    `.RemoveBattleEvent` forms exist, and so does `AllLightTeam+BattleEventEntityList`. Mutation caught.
- **E4.**
  - The hit is 100% ATK Ice to all enemies, AttackType `Maze`, with no Toughness. It comes at battle entry, after every `onBattleStart`,
    so Archer's Technique Charge is set first, and again at each later MoC wave behind `techniqueAffectsWave`.
  - It is dealt outside any action: it counts toward the member's totals and `unattributed`, not toward an action.
  - Archer's listener excludes his own hits and his summons' hits, needs a Charge, and needs him on the field.
  - The wave-2 order fits the 6-cost video: the hit lands on Hoolay only, before Summon the Pack acts.
  - Mutations caught: no hit at wave 1, no hit at later waves, Toughness 30, 200%, Archer ignoring it, no Charge check, his own hit.
- **E6 revert.** `git diff 61ecfb5 9b5bcc2` on the files 0dfebec touched leaves only the new NOT MODELLED comment in `archer.ts`; the test
  file is back as it was. DESIGN.md differs only by the `hsr-framework` merge text.
  - The comment's "no Toughness" matches the config (no `StanceDamage` in `MAvatar_Archer_00_Maze`). The kit text's "toughness 60" is
    the AvatarSkillConfig display for the overworld opener.
  - The AS n2 reason (Corrosive Retaliation ordering) is a hypothesis to settle before re-enabling the hit, as the comment says.
- **Suite, typecheck, mutations.** Full suite in the scratch build: 196 files / 3,216 tests green. `tsc --noEmit` clean. 11 of 11
  mutations caught (E1 `Speed` scaled, E2 listener removed, E3 memosprites dropped, E4 seven variants, `battle.wave` 0-based).
- **Engine safety.**
  - `techniqueAttack` throws inside an action. Its call sites, an `insertAtBattleStart` body and a `waveStarted` listener in the settle
    pass, are outside actions.
  - No other `techniqueAttack` listener exists.
  - The `stage.test.ts` import of the `.mjs` helper uses `@ts-expect-error` and typechecks.
  - Small timing quirk, no effect: at a MoC wave change inside Archer's turn, the wave-2 Technique follow-up runs before his `turnEnd`.
    In game his turn is already over. Nothing in the kits reads that order.
