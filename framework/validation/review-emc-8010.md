# Independent review: Trailblazer (Elation) "EMC" (8010), Elation Brimming With Blessings (24006), `useElationSkillNow` / `targetAlly`

Reviewed 2026-12-07: NouSR branch `emc-kit` (5e1fb16, 74ae907 on `hsr-framework` @ da64313), worktree `HSR-wt/nousr-emc`, read-only.
Files: `src/kits/trailblazerElation.ts` (+ unit test), `src/kernel/fribbels/trailblazerElation.integration.test.ts`,
`src/equipment/elationBrimmingWithBlessings.ts`, `schema/kit-options/8010.schema.json`, `Elation.useElationSkillNow` / `hasElationSkill`
(`src/battle/elation.ts`, + `elation.test.ts`), `Battle.targetAlly` + event `allyTargeted` (`src/battle/battle.ts`, `src/engine/events.ts`),
DESIGN.md, `docs/elation.md`, `docs/in-game-checks.md`.

Sources:
- `kit-text.mjs 8010`, `lc-text.mjs 24006`.
- `.gamedata-merged` rows: AvatarSkillConfig 801001-801029, AvatarRankConfig 801001-801006, AvatarSkillTreeConfig PointB1-B3.
- `.gamedata-full/ExcelOutput/ElationSkill.json`.
- The decoded configs in `.gamedata-full/Config`:
  - `ConfigAbility/Avatar/Avatar_PlayerGirl_40_Ability.json`, and `Avatar_PlayerBoy_40_Ability.json` (identical apart from names, plus the
    global modifiers `MAvatar_Player_40_Rank01_InsertActionSave` / `...SaveMark` / `MAvatar_Player_40_InsertElationSkillShow`);
  - `ConfigCharacter/Avatar/Avatar_PlayerGirl_40_Config.json` (dynamic-value names);
  - `ConfigAbility/BattleEvent/StageAbility_Elation.json` (the Aha Instant, "ElationTime");
  - `ConfigAbility/Equip/Equip41.json` `Ability24006`;
  - `ConfigAdventureAbility/LocalPlayer/LocalPlayer_PlayerGirl_40_Ability.json` (the technique roll);
  - for comparison, the other users of the same insert task (`Avatar_Evanescia_00_Ability.json`, `Avatar_AventurineW_00_Ability.json`).
- Fribbels: `conditionals/character/8000/TrailblazerElation.ts`, `lightcone/5star/ElationBrimmingWithBlessings.ts`, and `game_data.json`
  24006 (ATK +20% to +40%).
- The showcase `framework/validation/showcases/elation-yabuli-eqjwj4MGFIU.md`.
- The other agent's run `scratchpad/runs/b-emc-ult-sw.log` (EMC replaces Sparxie, Ultimate on SW LV.999, MoC 1036 node 2).

Config expressions were read with the PostfixExpr opcodes as in review-rmc-8008.md. The rendered configs are in
`scratchpad/emc-review/{girl,boy,stage_elation,equip41,maze}.txt` (renderer `render.py`).

## Verdict

The kit is faithful to the config. The review found **no blocker and no major finding**.

**The points the brief asked about all hold:**
- the Ultimate's inserted Elation Skill;
- the Hidden MMR it gives SW LV.999;
- the Talent;
- the Skill's order;
- E1 / E2 / E4 / E6;
- the light cone's trigger and duration;
- the toughness;
- the technique values.

**The Ultimate's inserted Elation Skill now has config evidence**, not only a reading. This is the biggest open question in the kit's IN-GAME
CHECK list.
- The insert is not an Aha Instant: the shared modifier `MAvatar_Player_40_InsertElationSkillShow` checks `ByIsInElationTime Inverse=True`
  around the inserted skill.
- The only Certified Banger grant for "the Punchline taken into account" is in `StageAbility_Elation` `OnListenElationTimeEnd`, so an insert
  gets none.
- The showcase agrees: pool 63 → 73 across "Ultimate + insert" (+5 Ultimate, +5 period). Nothing was consumed or refilled.

**The run log matches the showcase's readings:**
- SW LV.999's Hidden MMR goes 193.7 → 203.7 → 223.7 across "Ultimate, then insert". That is +5 Punchline from the Ultimate and +5 from the
  period, then +20 True Ending at 20 Punchline. The showcase reads +10 and +20.
- The participant order is Pearl 104, Yao Guang 116, EMC 120, SW 999 (`ElationSkill.json` 801020 `PriorityValue` 120). This is the
  showcase's order.

Findings are below. Most are documentation or edge cases.

## Findings

### EMC-R1 (minor): Elation Brimming With Blessings only fires for EMC's Ultimate; Pearl's Ultimate on one ally does not declare its target
- **Evidence:**
  - `Equip41.json` `MEquip_24006_Main` `OnAfterSkillUse` fires on any Skill or Ultra whose `SkillTargetEntityList` has exactly 1 living
    unit and none on `TeamDark`.
  - The text is generic: "After the wearer uses Skill or Ultimate on one ally character".
  - Pearl (1503, Elation path, so the light cone works on her) has an Ultimate "on one designated ally character other than this unit"
    (`src/kits/pearl.ts` ~line 500).
- **Code:** the module reacts only to `allyTargeted`, which only `trailblazerElation.ts` emits (`Battle.targetAlly`). Both the module header
  and `events.ts` say so.
- **Effect:**
  - On the user's account the light cone sits on 8010, so today's results are unaffected.
  - A scenario or optimizer run that moves 24006 to Pearl would silently lose its +12% to +24% Elation on the Ultimate target. Only the
    flat ATK would remain.
  - Loadouts make light cones movable between modes (CLAUDE.md game rule), so the optimizer can try this.
- **Fix:**
  - Call `battle.targetAlly(me, target)` inside Pearl's Ultimate action.
  - Have the module warn once (a kit warning) when its wearer uses a Skill or Ultimate during the battle and never declares a target.
    That catches the next ally-targeting Elation kit.

### EMC-R2 (nit): the "saved insert" is dropped, and the drop is silent
- **Evidence:** `Avatar_PlayerGirl_40_Skill03_Phase02`:
  - When `ByHaveEnemyAlive` fails, or the insert is aborted (`HMOBDKGBECE` STAT_CTRL / DisableAction, its `OMFLDIGGPHC` callback), the
    config adds `MAvatar_Player_40_Rank01_InsertActionSaveMark` to the target and `MAvatar_Player_40_Rank01_InsertActionSave` to the
    caster.
  - The modifiers are defined in `Avatar_PlayerBoy_40_Ability.json` GlobalModifiers.
  - That modifier re-issues the insert (fixed `Skill03[4]` = 20) on `OnWaveMonster` / `OnEnterBattle` / `OnCustomEvent`. This is the
    text's "launched on a newly entering enemy target".
- **Code:**
  - `ultimate.use` calls `useElationSkillNow` only if `battle.enemies.ids.length > 0`, and ignores its `false` return.
  - The header lists the drop as NOT MODELLED.
- **Effect:** none found in practice.
  - `Battle.performAction` settles enemies at the end of every outer action, and the next wave spawns there. So an Ultimate window never
    sees an empty field, except after the stage is cleared.
  - Allies are never controlled.
  - Ultimates are never used inside an Aha Instant (`Battle.takeTurn` opens the window only around Aha's turn), so the in-Instant refusal
    cannot happen either.
- **Fix:** record a kit warning when the insert is refused (enemies gone, or `useElationSkillNow` returned false), so a future engine change
  cannot drop it unseen. Cite the InsertActionSave modifier in the NOT MODELLED note.

### EMC-R3 (nit): the technique's chance has a floor reading only, and the roll is visible before battle
- **Evidence:** `LocalPlayer_PlayerGirl_40_Ability.json` `LocalPlayer_PlayerGirl_40_MazeSkill`:
  - The roll: `_random` = `SetDynamicValueByRandom IsInt Min=0 Max=100`. Success is `_random >= (0.6 / _sum_probability) x 100` with
    `_sum_probability` = 1, so 60. Success sets `IsBigReward` and maze buff 800901, i.e. Hearty, +30% (`SkillMaze[0]`).
  - The pity: when `_no_ssr_times >= K - 1`, `_random` is forced to 100. `_no_ssr_times` counts misses and is reset by a hit.
  - K is the hash -272318413. It is declared nowhere in the ability or its character config. The same expression appears in
    `LocalPlayer_Aventurine_00_Ability.json`.
- **Code:** `TECHNIQUE_HEARTY_CHANCE = 0.4`, so `technique_roll: 'expected'` = 24%. The header says "pity not decoded".
- **Effect:**
  - If Max is inclusive, the base chance is 41/101 = 40.6%. Any pity raises the long-run rate: with a guarantee on the 3rd try it would be
    about 51%.
  - So 24% is a floor; the long-run value is about 24 to 25% Elation for all allies for 3 turns. That is negligible for clear times.
  - The maze buff is shown in the overworld before the fight starts. So the user knows the roll and can recast to change it. For a
    recorded run, 'expected' is the wrong choice.
- **Fix:**
  - Keep 'expected' for planning.
  - Say in the schema description and in in-game-checks #5 that the roll is visible before the fight, and that a recorded run should set
    `hearty` or `irrepressible`.
  - Call 40% a floor (inclusive max, undecoded pity).

### EMC-R4 (nit): the Elation Skill's final split counts the enemies before the bounces
- **Evidence:** `Avatar_PlayerGirl_40_ElationSkill_Phase02`:
  - First the 8 `Bounce_SelectTarget` hits.
  - Then `ByHaveEnemyAlive`, then `DamageByAttackProperty TargetType=@AllEnemy.GetAliveOnly EqualSplitInTargets=True`. The split is over
    the enemies left alive after the bounces.
- **Code:**
  - `n = battle.enemies.ids.length` is read before the attack, and the aoe part's scaling is `s.elationFinal / n`.
  - On a stage, the engine shares bounces among the enemies still standing (`shareBounces`). If a bounce kills an enemy, the survivors
    still take 66%/n each.
  - The dead enemy's share is lost instead of moving to the survivors.
- **Effect:** small.
  - It only happens when a 22% bounce finishes an enemy.
  - It is at most (k/n) x 66% Elation of one cast. It undercounts damage on summon-heavy waves (Eagles, Germs).
  - SW LV.999's kit has the same pattern.
- **Fix:** acceptable as a known approximation; add it to the header's approximations. To fix it: deal the final hit as a second
  `battle.attack` inside the same action, with `n` read after the bounces. Check first that Pearl's per-attack procs and the enemy
  attack tally are not counted twice.

### EMC-R5 (nit): the IN-GAME CHECK list can be shortened with evidence already in hand
- **in-game-checks #1 (the insert gives no Certified Banger for its 20, does not consume or refill the pool, and is not an Aha Instant
  ending):**
  - The config now supports it: `MAvatar_Player_40_InsertElationSkillShow` `ByIsInElationTime Inverse=True`, and the Certified Banger
    grant exists only in `StageAbility_Elation` `OnListenElationTimeEnd`. The other inserts of this task type (`BIKKDNAMGMG`, also used by
    Evanescia and AventurineW) are likewise outside ElationTime.
  - The showcase confirms the pool part: 63 → 73 = +5 +5 only.
  - Keep only "the target's Certified Banger after the insert" (portrait) as the remaining check.
- **in-game-checks #2 (the Talent after her Elation Skill):**
  - The Punchline half was observed in the showcase: the pool rose by +3 at the Trailblazer's turn in every Instant (21 → 24, 79 → 82,
    and so on).
  - The 10 energy sits in the same callback (`MAvatar_PlayerGirl_40_Passive` `OnAfterAttack`: `ModifySPNew FixedAddValue=SkillP01[0]`,
    then the Punchline), so it follows.
  - Record this in the ledger and close #2, or keep the energy half only.
- **Effect:** none on results; it saves the user recording time.
- **Fix:** update `docs/in-game-checks.md` #1 / #2 and the kit header. Add the ledger row and the assumptions entries (none exist yet for
  8010 in `framework/validation/ledger.md` / `assumptions.md`; house rule).

### EMC-R6 (nit): two small test gaps
- The toughness of the Skill's Talent hit (0, Skill02 `ShowStanceList[0]`) is not pinned. The Skill test that checks toughness has no
  Certified Banger, so there is no Talent hit. A Talent part given toughness would pass.
  - Fix: in "holding Certified Banger", assert toughness = max - 60.
- The Ultimate's 50% advance is tested only at a full gauge, where "halve the remaining AV" and "minus 50% of a full gauge" agree.
  `Timeline.advance` is right (a fraction of `ACTION_GAUGE`), but the test would not catch a kit that halved the AV itself.
  - Fix: advance the target partway first.

### EMC-R7 (nit, open question, no change asked): an Ultimate chained right after EMC's may cut in before the insert
- The config queues the target's Elation Skill as an inserted action (`BIKKDNAMGMG`); its priority is not decoded.
- In the game, Ultimates queued during an Ultimate usually resolve before pending inserted actions (compare the showcase at 0:42-1:02:
  SW / Pearl / YG Ultimates, and only then the extra turns).
- The engine runs the insert inside EMC's `ultimate.use`, before the window reads the next rule.
- This only matters if a teammate's Ultimate buffs the target before its inserted skill (no such case in the user's teams). Note it as an
  assumption. The showcase never chained a second Ultimate right after EMC's, so this cannot be checked from it.

## Checked and found right

**Numbers** (AvatarSkillConfig at Lv7 / Lv12, AvatarRankConfig, AvatarSkillTreeConfig):
- Basic 110%, 20 energy, +1 Skill Point, toughness 30 (two hits, `HitSplitRatio` 0.5, `Stance[0]`).
- Skill 66%, 30 energy, -1 Skill Point, 20 Certified Banger (`Skill02[1]`), toughness 60 on all (`Stance[1]`).
- Talent 33% (`SkillP01[2]`), a fixed 10 energy (`FixedAddValue`), 3 Punchline.
- Ultimate: CRIT DMG 54% (`Skill03[0]`) for 3 turns (`[1]`), 50% advance (`[2]`), 10 Certified Banger (`[3]`), fixed 20 (`[4]`),
  5 Punchline (`[5]`), +5 energy, cost 160.
- Elation Skill: 8 x 22% (`Skill04[0..1]`), 66% split (`[2]`), +5 energy.
- Technique 30% / 20% (`SkillMaze[0]` / `[2]`) for 3 turns (`[4]`) on all allies at battle entry.
- B1 [1000, 200, 0.1, 0.6], with ATK minus converted ATK (`_CurrentAttack - _CurrentAttackConvert`).
- B2 CRIT Rate 15% (always) + 1 Skill Point (`ModifyTeamBoostPoint`, `OnAfterSkillUse` Skill03).
- B3 2.
- E1 [2, 3], E2 [0.12, 2], E4 [0.1, 2], E6 [1, 3].
- Rank trigger hashes checked against the ability branches: E4 1686351920 (all enemies, AllDamageTypeTakenRatio); E6 -1445815962 (caster,
  CRIT DMG).

**Skill order** (`Skill02_Phase02`): E1 stack, then B3's 2 (consuming the mark), then the AoE, then the Talent hit if
`ByContainBehaviorFlag ElationEchoPoint`, then +20.
- The Talent hit is priced with the team's highest `ElationEchoPoint` (`OnBeforeHitAll` → `ModifyDamageData AttackData_ElationPointNum`).
- The Skill's own 20 can never enable its own hit.

**Ultimate order:**
- Dispel, then 5 Punchline, then CRIT DMG on the target, then E2 on the target.
- If the target has an Elation Skill (`ByHasSkillTag` 8/1): Certified Banger 10 + 2 x stacks; E1 stacks cleared only on this branch; then
  the insert at fixed 20.
- Otherwise: 50% advance.
- Then energy, then B2's Skill Point after the skill.
- Self-target is allowed: the config has an empty branch for "target is caster".

**E1 stacks:** layer x `Rank01[0]` through the count modifier's `ValueBindList`, max layer 3, kept on an Ultimate at an ally without an
Elation Skill.

**Talent and B3:**
- `OnAfterAttack` (once per attack) after Basic, Skill and Elation Skill, not the Ultimate. Her own inserted Elation Skill counts.
- B3 (`OnListenAfterSkillUse`, SkillType Elation, `TeamLight`) counts her own and inserted Elation Skills. Aha is a TeamNeutral battle
  event, as the kit's `isCharacter` gate assumes. It is one mark (`Stacking Replace`).

**Elation Skill:**
- E6 (caster) and E4 (all enemies) come before the damage.
- Bounces carry toughness `Stance[0]` = 0 and the final hit `Stance[1]` = 60. Splitting the toughness stays an open IN-GAME CHECK, the
  same reading as SW LV.999.
- Its Participant ID is 120.

**The light cone:**
- The trigger is Skill / Ultra on exactly one living non-enemy target, the wearer herself included.
- 12% to 24% (`SkillEquip` index 1) for 2 turns (index 2), `ReplaceByCaster`.
- ATK +20% to +40% comes from Fribbels' light cone data.
- It is applied when the Ultimate's action has resolved, so before the inserted Elation Skill. The showcase shows the "Elation Boost" on SW
  at the insert.

**Pricing:**
- Fribbels' keys and targets match: `ultCdBuff` / `e2UltElation` single-target mutual, `e4Vulnerability` team, `e6CritDmg` self,
  `atkToElation`, `certifiedBangerStacks` for SKILL hit 1, and the Elation Skill as (8 x 22% + 66%) / enemies.
- The B2 CRIT Rate is removed when the trace is locked.
- The technique's Elation is injected for the members that hold the modifier.

**Engine primitives:**
- `useElationSkillNow` shares nothing with the Aha Instant: no `ahaInstantStarted` / `Ended`, no Certified Banger, pool untouched, Aha's
  visibility handled after it.
- `punchlineTakenIntoAccount()` gives the fixed 20 during the insert.
- Invariants for the other Elation kits:
  - Sparxie: its pool-vs-taken Frenzy / E1 correction stays right, and E1 / E2 do not fire on an insert, as in the game.
  - Yao Guang: `myInstant` tests `source === me`, so its E4 x1.5 and Fribbels' 20 / 40 override stay off.
  - Pearl: the Ultimate's 10 Certified Banger is folded into her capped indefinite state through `certifiedBangerGained`.
  - SW LV.999: the insert's `taken` = 20 gives True Ending +20. Her Talent's MMR comes from the Ultimate's +5 Punchline.
  - Pure Fiction's Concordant Truce (on `ahaInstantStarted`) is not triggered, which is right: the insert is not ElationTime.
  - Stage effects `own-elation-skill` see `instant.current`.
  - The enemy mechanics' attack tally runs once per action.
- `targetAlly` throws outside an action and on a non-ally.
- The policy layer already skips rules whose `target` is downed (K36).

**Kit option, registry and documents:**
- `technique_roll` has a finite enum and a default. The kit-options test and the run test list are updated.
- DESIGN.md and `docs/elation.md` describe the two primitives.

**Tests:** they would catch a wrong multiplier or duration for almost everything (EMC-R6 lists the two gaps).
- Fake-kernel totals pin 1.1, 0.66, 0.33, (8 x 0.22 + 0.66) on 3 enemies, E1's 16, B3's 2, 50%, the energies (including fixed versus ERR)
  and the turns.
- The integration test pins Fribbels' scalings and the switches against the text's numbers (0.54, 0.12, 0.24, 0.10, 1.00, 0.30) on 1, 3
  and 5 enemies.

**Account check:** the newest export holds 8010 (Stelle) at E6 with 24006 S5 equipped, so registering only 8010 is enough.
