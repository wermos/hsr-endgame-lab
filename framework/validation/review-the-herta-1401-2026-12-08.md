# Independent re-review: The Herta (1401) kit

Reviewer: fresh agent, 2026-12-08. Read-only review of NouSR commit `44664b2` (the whole kit, with extra care on the code changed by
`0be75d8`, `2342571`, `2811922`), datamine commit `957e082` (game 4.7.0). Account: E2 (so E1 and E2 active), max traces: Basic Lv6,
Skill / Talent / Ultimate Lv10. I formed the reading from the game text and data first (written down before opening the kit), then
read the code. The earlier reviews were read only after the findings table was written.

## Sources used
- Text: `node tools/gamedata/kit-text.mjs 1401 .gamedata-merged`; `node tools/gamedata/lc-text.mjs 23037`.
- Tables (`.gamedata/`): `AvatarSkillConfig` rows 140101-140109, `AvatarRankConfig` 140101-140106, `AvatarSkillTreeConfig` 1401101-1401210.
- Ability config: `.gamedata-full/Config/ConfigAbility/Avatar/Avatar_TheHerta_00_Ability.json`, decoded with the game's string hash
  (dynamic keys such as `S03_Mark_Count`, `DV_MainTargetFinalDmgRatio`, `_ADJ_TMP_COUNT` resolved; postfix op codes 01 = push dynamic,
  00 = push fixed, 02 = add, 04 = multiply). Abilities read: `Skill02_Phase02`, `Skill21_Phase02`, `Skill03_Phase02`, `PassiveSkill01`,
  template `Avatar_TheHerta_00_SKL02`, modifiers `ExtraMark`, `MagicMark_Caster`, `Passive_MagicMark` (OnStack / OnBeforeDying /
  OnBeforeEscape / OnUnselectableStart), `SkillTree01_Regen`, `SkillTree02`, `PointB2_Ally`, `MageNum`, `Rank04_*`, `Rank06_Buff`,
  `PointB1_42`, `Skill03_Buff`. Light cone: `Config/ConfigAbility/Equip/Equip30.json` (`MEquip_23037_*`).
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1400/TheHerta.ts`, `.../lightcone/5star/IntotheUnreachableVeil.ts`.
- Engine read for the changed behaviour: `src/battle/enemies.ts` (`spawn`, `spawnWave`, `defeat`, `primary`, `choose`),
  `src/engine/timeline.ts` (`addUnit` / `unitAdded`, `advance`), `src/engine/modifiers.ts` (`tick`, application turn),
  `src/battle/battle.ts` (`performAction`, `actionSerialInProgress`, `damagePerUnitScaling`), `src/equipment/intoTheUnreachableVeil.ts`.

Numbers from the tables (E2, max traces): Basic Lv6 100%, 30 toughness, +20 energy, +1 SP. Skill Lv10 70% x3 waves, 15 toughness per
hit, energy 30 (SPHitRatio 0.3 / 0.3 / 0.4 on the primary's hits). Enhanced Skill (140109) Lv10 80% x3 waves + final 40%, Talent Lv10
8% / 4% per stack, cap 42, entry 1, wave 25. Ultimate Lv10 200%, ATK +80% (LifeTime 3, no `LifeStepImmediately`), Inspiration +1, max 4,
cost 220, +5. Traces: B1 Aloofly Honest [3 energy, +50% DMG at 42], B2 Message [CRIT DMG 0.8, min targets 3, 1 stack, +2 for an
Erudition attacker], B3 Starved Landscape [1% per Answer, cap 99]. Eidolons: E1 [0.5, reset 15], E2 [advance 0.35], E4 [SPD 12%],
E6 [1.4 / 2.5 / 4.0, Ice RES PEN 0.2]. Technique: ATK +60% for 2 turns. Light cone 23037 S1: CR 12%, Skill / Ult DMG +60% for 3 turns
(added `OnBeforeSkillUse` of the Ultimate, so the Ultimate itself has it), +1 SP if 140+ energy spent.

My reading of the Enhanced Skill from `Skill21_Phase02` (it matches the kit): N = the aimed enemy's layer; E1: N += 0.5 x the highest layer
among the aimed enemy and its neighbours (`_ADJ_TMP_COUNT`, the aimed enemy included); B1: N >= 42 (after E1, before the doubling) adds
`PointB1_42` (+50% all DMG) for the whole action; 2+ Erudition (`MageNum_2`): N x 2; the aimed enemy's mark is removed and re-added at
1 (E1: 15) before any hit; template SKL02 then adds 1 (Answer +1) and runs three waves of flat `DV_DamageRatio1` (the third wave's
`DV_MainTargetFinalDmgRatio` / `DV_OtherTargetFinalDmgRatio` are both set to `DV_DamageRatio1`: no stack bonus on any wave); the final hit
on every enemy (`AllDarkTeam`, limbo included) is `S03_Mark_Count x 8% + 40%` on the aimed enemy and `S03_Mark_Count x 4% + 40%` on the
others, 15 toughness each, no energy.

## Findings

Labels: **C** = Computed (probe or test run, command below), **R** = read from code / data.

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | **Stacks of a defeated enemy (transfer)** | `MAvatar_TheHerta_00_Passive_MagicMark` `OnBeforeDying`: `_TMP_VAL` = ceil(`MDF_Count` x `MagicMark_Ratio`) (ratio key unresolved, read as 1: the text says the stacks are "transferred"), then a loop of `_TMP_VAL` iterations, each adding **1** layer to the first of the other marked enemies sorted by `CurrentHP` desc then `MonsterRank` desc (rank first, then HP) **among those with layer < 42** (`ByCompareModifierValue Less MagicMark_MaxCount`). So stacks spill to the next enemy when the first is at the cap, and a capped enemy is skipped. Same loop on `OnBeforeEscape` and `OnUnselectableStart`. | `theHerta.ts:302-308`: all `carried` stacks to ONE enemy, sorted rank desc, then **most stacks first**, then standing order, capped at 42; the excess is lost. The tie-break picks the enemy nearest the cap, which maximises the loss. | **wrong** | **Medium** (likely High for Pure Fiction / multi-minion stages: the boss / elite sits at 42 most of the time from Message's "highest below 42" rule, so every dead minion's stacks are lost; with E2 the second Enhanced Skill after an Ultimate aims at the next-highest enemy, whose N is then too low) | C: probe P1 (elite at 42, minion with 21 defeated, third enemy at 1): code leaves [42, 1], the data gives the third enemy 22. Fix (clear-cut on the data): loop one stack at a time to the highest rank, then highest current HP, among enemies below 42; stop when none is below 42. Proposed check TH-T below. |
| 2 | Ultimate Rearrangement, order among equal ranks | `Skill03_Phase02`: counts sorted desc are dealt to marked enemies sorted `CurrentHP` desc then `MonsterRank` desc (rank first, then **current HP**). | `theHerta.ts:296-301`: rank desc, then **stacks** desc, then standing order, so within one rank nothing moves. | **wrong** | Low (N is the same; only which enemy holds it, which matters for overkill / later transfers) | C: probe P2 (two minions 25 / 1 stacks, the 1-stack one with more HP; elite 26): code keeps 25 on the low-HP minion; data moves it to the high-HP one. Fix: replace the stacks tie-break by current HP (clear-cut). Proposed check TH-R. |
| 3 | Talent's 25 stacks at battle start (wave 1) | `MAvatar_TheHerta_00_ExtraMark` `OnEnterBattle` (every wave): `TargetShuffle`, sort `CurrentHP` desc, sort `MonsterRank` desc, first one: +25 (Answer +25). Independent of the player's targeting. | `theHerta.ts:500-502`: 25 on `battle.primary`, which in a stage is the targeting setting's choice (`enemies.ts:734-757`). Right for `highest-hp` (rank, then HP), wrong for `lowest-hp-first` / `middle` / a policy override. | **wrong** (stages, non-default targeting) | Low (Medium with `aim: 'boss'`: the 25 can land on a minion while the boss starts at 1) | C: probe P3 (minion 1e6 HP, minion 2e6, elite): `highest-hp` [1,1,26] (right), `lowest-hp-first` [26,1,1], `middle` [1,26,1]. Fix: in a stage use the same rule as later waves (rank, then current HP); keep the middle enemy for an enemy profile (K2). |
| 4 | Talent's 25 stacks at a later wave | Same modifier: rank, then current HP (then random). | `theHerta.ts:317-321`: rank, then **standing order**. | **wrong** (tie among equal ranks) | Low | C: probe P4 (wave 2 = minion 1e6 HP, minion 9e9 HP): code puts 25 on the first (low HP); data on the second. Fix: tie-break by current (= max) HP, clear-cut. The text's "random" survives only among equal rank and HP. |
| 5 | Enemies that enter mid-battle (waves, PF respawns, summons): 1 stack | `MagicMark_Caster` `OnListenCharacterCreate` (TeamDark): a new selectable enemy without a mark gets 1 (Answer +1); an unselectable one gets `MagicMark_Unselectable`, which gives the 1 when it becomes selectable. | `theHerta.ts:313-316` on `unitAdded` (`timeline.ts:185`; emitted by `Enemies.spawn`, used by waves, `reinforce` and summons, after the state is registered so `known` is true). Opening enemies are spawned before kits exist (`battle.ts:583` vs `:635`), so no double count. | right | - (Info: the unselectable-until-later case gives the stack at once) | R |
| 6 | Enhanced Skill: where the stack bonus applies | See "My reading": bounces flat, bonus only on the final hit, the others' bonus uses the aimed enemy's N, x2 with 2+ Erudition. | `theHertaSkillPlan` `theHerta.ts:194-222`, `runSkill` `:333-361`. | right | - | C: kit tests (ledger 1 / 22 hit by hit) pass; R for the data. |
| 7 | Enhanced Skill: +50% threshold, E1 count, reset, order | Threshold on E1's N before the doubling; reset to 1 / 15 before the hits; +1 after the reset; N read before anything changes. Rearrangement re-adds marks with `LayerAddWhenStack` = the count, the same mechanism as E1's re-add at 15, so a fresh add starts at `LayerAddWhenStack`: this supports the header's inferred reading (d) (an enemy with fewer than 15 goes UP to 15). | `theHerta.ts:323-349`. Kernel: the kit sends `interpretationStacks` 42 / 1 only to switch Fribbels' +50% (Fribbels' E1 threshold 28 also passes at 42). | right | - | C: probe F1 through the real kernel (E0 / E2 / E6, 1-5 enemies): per-100% Skill price x1.158 with the switch, the same at every enemy count (additive DMG pool, as `AllDamageTypeAddedRatio`); no enemy-count dependence (F1 class clean). Info for (d): data supports "starts at 15". |
| 8 | E1 when the aimed enemy has no mark | E1's addition sits inside the "aimed enemy has `MagicMark`" branch: no mark, N = 0. | `countedStacks` `theHerta.ts:324-329` adds 0.5 x the neighbours' most even at 0 own stacks. | wrong in principle | Info (every enemy gets a mark on entry, so unreachable in practice) | R |
| 9 | Aloofly Honest (stacks, Answer, energy) | `SkillTree01_Regen` on every ally: `OnBeforeHit` per enemy (CD per attack): +1 layer (cap 42) and Answer +1 even at the cap; `OnAfterAttack`: 3 x hit count, capped 5, raised to 3 with `MageNum_2`, fixed energy (`ModifySPNew FixedAddValue`). | `theHerta.ts:374-418`, `reachedSetDistribution`. | right | - | C: kit tests. |
| 10 | Aloofly on an enemy the same action kills | The +1 lands on the enemy's first hit (before its death) and its Answer counts; the dying enemy's stacks then transfer (item 1). | The handler runs on `actionUsed`, after the killed enemy left `ids` (limbo, `enemies.ts:34`); `now` / `gain` / `inflicted` use `ids`, so that +1 and its Answer are dropped. | **wrong** (small) | Low | R |
| 11 | Message From Beyond the Veil | `SkillTree02` adds `PointB2_Listen` only when `_Mage_Count >= 2`; `PointB2_Ally` `OnAfterAttack`: loop of 1 (+2 if the holder is Mage), each to the hit marked enemy with the most layers below 42; a failed pick still gives Answer +1. CRIT DMG +80% to all allies. | `theHerta.ts:380-411`; CRIT DMG via Fribbels' team count. | right | - | C: kit tests. |
| 12 | Answer | +1 per stack inflicted (attempted), +25 per wave, never removed (`Skill03_Phase02` reads `SkillTree03_ExtraDamage` and never removes it), cap 99; transfers and the Enhanced reset give none. | `inflict`, `theHerta.ts:272-276`, `:416`. | right | - | R |
| 13 | Ultimate | 200% + 1% x Answer (+E6 by ALIVE enemy count), 60 toughness; Rearrangement first; ATK +80% added before the hit, LifeTime 3 without `LifeStepImmediately`; Inspiration +1 (+1 E2); `SetActionDelay 0`. | `theHerta.ts:442-458`; the engine skips the application turn by default (`modifiers.ts:192-194`), so an Ultimate cast in her own post-action window still gives 3 more turns, as the data says; `advance(1)` = `SetActionDelay 0`. | right | - (test gap: mutation M8, counting the application turn, survives: no test casts the Ultimate inside her own turn) | R; C (mutation). |
| 14 | Inspiration cap 4 | Text "up to 4". In the config the only reader of `Skill21_Layer_Max` (4) is `MAvatar_TheHerta_00_Passive_MagicMark_42`, which no ability adds; the Ultimate's add has no visible max. | `INSPIRATION_CAP` 4. | right (text) | Info (only matters above 4; E2 gets 2 per Ultimate and spends 1 per turn) | R |
| 15 | E2: battle-start Inspiration; advance 35% after the Enhanced Skill | `PassiveSkill01` (+1, once per battle); `ReduceNextActionDelay` 0.35 after `DamagePerformFinish`. | `theHerta.ts:503`, `:360`; `timeline.ts:32-34` (an advance during her own action shortens the next turn). | right | - | C: kit tests. |
| 16 | E4, E6, Technique | E4 `SpeedAddedRatio` 0.12 on Mage allies; E6 `IcePenetrate` 0.2 + 1.4 / 2.5 / 4.0; Technique `AttackAddedRatio` 0.6, LifeTime 2, wave 1. | `theHerta.ts:504-511`, `theHertaUltMultiple` `:174-177` (2 enemies = 2.5, where Fribbels uses 1.4; normalised away by K11). | right | - | R |
| 17 | Kit option `aim` | A play choice; the game lets the player pick the target. `most-stacks` maximises N (with E1, N = own + 0.5 x max(own, neighbours) is largest on the most-stacked enemy). | `theHerta.ts:289-291`, `:334`; `index.ts` `configure`, schema `1401.schema.json`. | right | Low (test gap: mutation M4, aiming the waves and the final bonus at the most-stacked enemy whatever `aim` says, survives: the aim tests read only `interpretation_target`) | C (mutation). |
| 18 | Light cone 23037 | `MEquip_23037_Sub2` added `OnBeforeSkillUse` of the Ultimate, LifeTime 3: the Ultimate itself is buffed. | `intoTheUnreachableVeil.ts`: buff applied at `actionUsed`, the Ultimate priced with it through the energy-drop heuristic (her kit sets energy 0 before the hit). | right | - | R |
| 19 | The Herta downed | `MagicMark` has `RemoveWhenCasterDead`: every enemy's Interpretation disappears when she is downed; `SkillTree01_Regen` / `PointB2_Ally` also go. | Reactions stop (`downed()`), stacks stay (`theHerta.ts:107-109` documents "CRIT DMG / SPD buffs stay" only). | **wrong** (rare) | Low | R |
| 20 | Unused config content | `MAvatar_TheHerta_00_Herta` / `Herta_Listen` (Herta 1013 follow-up link), `MagicMark_42` (Inspiration at 42), `Passive_ReturnSpValue` / `StockSpValue` / `ExceedSpStatus`, `Rank01_Ice`, `Rank06_Mark`: never added in a normal battle (`Herta_Listen` is added only in the GridFight copy). Talent row's `SPBase` 30 is never used. | Not modelled. | right | Info | R |
| 21 | Fribbels parity test | - | `theHerta.integration.test.ts` checks the summed multiple and the Ultimate multiple, but not the +50% switch (`interpretationStacks` 42 vs 1) through the real kernel. | test gap | Low | C: probe F1 shows the switch works. |

## New vs earlier review

Read after the table: `framework/validation/review-finitehsr-2026-12.md` (sections 1-2) and the upstream notes in NouSR's `DESIGN.md`.
- Items 6, 7, 9, 11, 12, 13, 15: the fixes that review asked for (final-hit bonus, per-enemy tail, reset before the hits then +1,
  15 toughness on every hit incl. the final, Message below the cap one at a time, the 2+ Erudition gate) are in `0be75d8` and match
  the config. Confirmed, not new.
- Item 1 (transfer spill-over / capped receiver): **new**. The earlier review rated the transfer "both" (right) on the text only; the
  `OnBeforeDying` loop's per-stack, below-cap selection was not compared.
- Item 2: **new precision**. The earlier review left the Rearrangement's tie-break property "not identified"; it is
  `TargetSortByProperty CurrentHP` (rank first, then current HP), and the earlier "close enough" holds only for the damage of the next
  Enhanced Skill, not for which enemy holds the stacks.
- Items 3, 4 (the 25-stack target): **new**.
- Items 8, 10, 14, 17, 19, 20, 21 and the mutation gaps: **new**.
- Not re-rated here: the earlier review's "Message for a summon / battle event: data leans +1" (kit header IN-GAME CHECK (e)). My reading
  agrees that `PointB2_Ally` sits on the battle-event entity and tests `ByAvatarBaseType Mage` on it, so the kit's +3 for Jing Yuan's
  Lightning-Lord stays the open question it already is (no Jing Yuan in The Herta's current teams).

## Tests: would they catch a wrong kit?

Mutations (`npx vitest --no-watch --maxWorkers=2 src/kits/theHerta.test.ts`; file restored byte for byte, md5 checked, `git status`
shows no tracked change): **2/6 caught**.
- M1 transfer to the LOWEST rank (`theHerta.ts:306`): **survived** (the stage test has one receiver only).
- M2 +50% threshold on the target's own stacks instead of E1's N (`:337`): **caught** (4 failures).
- M4 Enhanced Skill always aims at the most-stacked enemy, ignoring `aim` (`:334`): **survived**.
- M6 Rearrangement tie flipped to the fewest stacks first (`:299`): **survived**.
- M8 Ultimate ATK buff counts its application turn (`:449`): **survived**.
- M9 later-wave 25 to the LOWEST rank (`:319`): **caught** (1 failure).

Probes (disposable, in the reviewer's NouSR worktree, deleted afterwards): P1-P4 (`src/kits/zzprobe-theHerta.test.ts`, fake kernel,
stage enemies without weaknesses) and F1 (`src/kernel/fribbels/zzprobe-theHerta.integration.test.ts`, real kernel, E0 / E2 / E6 x
1-5 enemies). Existing kit tests: 63 / 63 pass (both files).

Suggested test additions: a transfer with two receivers and a capped top enemy (item 1); a Rearrangement with two same-rank enemies of
different HP (item 2); `aim: 'boss'` checked on the damage / toughness of the waves and the final bonus (item 17); the Ultimate cast in
her own post-action window and its buff on her third turn after (item 13); the +50% switch through the real kernel (item 21).

## Summary

High 0, Medium 1 (item 1), Low 8 (items 2, 3, 4, 10, 13 test gap, 17 test gap, 19, 21), Info 4 (5, 8, 14, 20); everything else right.
The code changed since the last review (final-hit-only stack bonus, reset before the hits, Message one at a time below the cap,
2+ Erudition gate, `aim` option, `unitAdded` stacks for later enemies) matches the decoded config. The defects are in the stage-side
stack movement (transfer, Rearrangement, the 25-stack target), which predates the changed commits but is what decides Pure Fiction runs.

Proposed IN-GAME CHECK text for the test plan:
- **TH-T (transfer at the cap):** a fight with an elite / boss and 2+ minions. Bring the elite to 42 Interpretation, note every enemy's
  count, then defeat a minion holding N stacks. Do the N stacks appear on another minion (data: yes, one at a time to the highest rank,
  then highest HP, below 42) or vanish (kit)?
- **TH-R (Rearrangement among minions):** two minions with different current HP, the low-HP one holding more stacks. Use the Ultimate:
  which minion holds the larger count after it (data: the higher-HP one)?
- **TH-W (the 25 at a wave start):** a wave with two same-rank enemies of different max HP (or a minion wave), with the default targeting
  changed: which enemy starts at 26 (data: the highest rank, then the highest HP, whatever the targeting)?
