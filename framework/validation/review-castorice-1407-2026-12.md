# Independent review: Castorice (1407) kit and Make Farewells More Beautiful (23040)

Reviewer: fresh agent, 2026-12-10. Read-only review of NouSR commit `a835bf7` (`tools/nousr`, branch `hsr-framework`).
I formed the reading from the game text and data first (text dumps, tables, ability configs, Fribbels), wrote it down, and only
then opened the kit, its tests and the light cone module. I did not read the author's ledger rows, assumptions entries or review
replies for this kit. The account-wide global passive ("Sanctuary of Mooncocoon", `Avatar_GlobalSkill_Castorice_00_Ability.json`)
is out of scope (another agent builds it as an engine primitive); row 26 only notes where the kit's backup meets it.

Files reviewed: `src/kits/castorice.ts`, `src/kits/castorice.test.ts`, `src/kernel/fribbels/castorice.integration.test.ts`,
`src/equipment/makeFarewellsMoreBeautiful.ts`, `src/equipment/makeFarewellsMoreBeautiful.test.ts`.

## Sources

- Text: `node tools/gamedata/kit-text.mjs 1407 .gamedata-merged`, `node tools/gamedata/lc-text.mjs 23040`.
- Tables (`.gamedata/`): `AvatarSkillConfig.json` (1407xx), `AvatarServantSkillConfig.json` (11407xx), `AvatarServantConfig.json`
  (11407), `AvatarRankConfig.json` (140701-140706), `AvatarSkillTreeConfig.json` (1407101-1407210), `EquipmentSkillConfig.json`
  (23040).
- Ability configs (`.gamedata-full/Config/ConfigAbility/`): `Avatar/Avatar_Castorice_00_Ability.json`,
  `Servant/Servant_CastoriceServant_00_Ability.json`, `Equip/Equip32.json` (`Ability23040`); the AI
  `ConfigAI/ComplexSkillAIGlobalGroup/Servant/Servant_CastoriceServant_00_ComplexSkillAI.json`.
- Parameter mapping: the `DynamicValues.Floats` `ReadInfo` tables of `ConfigCharacter/Avatar/Avatar_Castorice_00_Config.json` and
  `ConfigCharacter/Servant/Servant_CastoriceServant_00_Config.json`; dynamic-value names recovered with the game's string hash
  (`gameHash` in `tools/gamedata/stages/interactions.mjs`), e.g. 778854283 = `Castorice_Passive_MaxCount`, 1678575543 =
  `_ExtraSpecialSP`, 1385610876 = `MDF_Castorice_AttackFlag`.
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1400/Castorice.ts`,
  `.../lightcone/5star/MakeFarewellsMoreBeautiful.ts`.

Numbers from the tables (max traces; E0 levels Basic 6, Skill / Ultimate / Talent 10, memosprite skills / talents 6):

| Item | Value (game data) |
|---|---|
| Basic 140701 Lv6 | 50% Max HP, BPAdd +1 SP, stance 30 |
| Skill 140702 Lv10 | [0.3 HP cost, 0.5, 0.3], BPNeed -1 (no SP), stance [60, 0, 30] |
| Boneclaw 140709 Lv10 | [0.4 HP cost, 0.3 hers, 0.5 Netherwing's], stance [0, 60, 0], AttackType BPSkill (both parts) |
| Ultimate 140703 Lv10 | [165 SPD, 3 turns, 1 = 100% advance, 0.2 RES, 0] |
| Talent 140704 Lv10 | [0, 0.2 DMG, 3 layers, 3 turns] |
| Technique 140707 | [0.4 HP cost, 0.5 Netherwing HP, 20 s, 0.3 Newbud] |
| Claw 1140701 Lv6 | 40% |
| Breath 1140702 Lv6 | [0.25 cost, 0.24, 0.28, 0.34, 0.25 threshold]; 1140710 / 1140711 cost 0.25; each Breath is 10 hits (`CastoriceBPLoopMax` 10, `HitSplitRatio` 1/10) |
| Mooncocoon 1140703 | [5] (500%) |
| Roar 1140705 | [0.1, 3 turns] |
| Wings Sweep 1140706 / 1140712 Lv6 | [0.4, 6 bounces, 0.06, 800], stance 15 per bounce |
| Traces | B1 Contained Dark Tide [1, 0.12]; B2 Inverted Torch [0.5, 0.4, 1]; B3 West Wind [0.3, 6]; minor CR +20.7%, CD +13.3%, Quantum +14.4% |
| Eidolons | E1 [0.8, 0.5, 1.2, 1.4]; E2 [2, 2, 0.3]; E3 Ult +2 / Basic +1 / memosprite talents +1; E4 [0.2]; E5 Skill +2 / Talent +2 / memosprite skills +1; E6 [0.2, 3] |
| Newbud maximum | `Castorice_RefreshMaxSpecialSP`: world level >= 5: 5.3125 x 80^2 = 34,000; below 5: 5.3125 x L^2 with L the highest ally level; floor 2,000 |
| Netherwing | SPD 165 (param #1 of 140703), Max HP = `Castorice_Passive_MaxCount` with HP% / flat HP forced to 0 (`ReinitProperty`), `StackCustomUnselectable` (untargetable) |
| 23040 S1 | HP +30%; DEF ignore 30% (index 1), lifetime 2 (index 2), advance 12% (index 3) |

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | Newbud maximum | `Castorice_RefreshMaxSpecialSP` (Avatar ability, passive modifier): world level >= 5 gives 5.3125 x 80 x 80 = 34,000 whatever the team's levels; below world level 5 it is 5.3125 x (highest ally level)^2; never below 2,000. Fribbels' `memoBaseHpFlat` is 34,000. | `NEWBUD_MAX = 34000` (`castorice.ts:107`), used for Netherwing's Max HP too. | right | Info | The header's IN-GAME CHECK "34,000 whatever the levels" is settled by the data for Equilibrium 5 and up; no check needed. |
| 2 | **Wings Sweep's heal gives Newbud** | Wings Sweep heals inside `Servant_CastoriceServant_Skill23_Phase02` / `PassiveInsertAbility_Phase02` while Netherwing is still alive and carries `MServant_CastoriceServant_GoDie` (added at the start of the ability); the Territory (`Skill03_Field`) is removed and Netherwing killed only after `HealHP`. Contained Dark Tide's listener (`MAvatar_Castorice_00_PointB1_HealTaxesListen`, `OnAfterBeingHeal`): if Netherwing has `MServant_CastoriceServant_Passive`, the heal goes to Netherwing's HP unless it has `GoDie` (then nothing); the Newbud branch (`Avatar_Castorice_AddSpecialSP`) runs only when Netherwing is absent. So the Wings Sweep heal converts to nothing. | `wingsSweep` calls `endField()` (sets `present = false`) before the heal (`castorice.ts:326-330`), so the `healed` handler (`:269-279`) converts every ally's heal (overheal included) to Newbud, up to 12% of max each. The unit test asserts this (`castorice.test.ts:357-370`) and the header lists it as a reading ("NOT MODELLED" item 3). Probe P1 (Computed): Newbud 0 when Netherwing is removed, 5,018 after the 1-cycle run, of which 4,200 = 3 x (6% x 10,000 + 800) is the Wings Sweep heal on 3 full-HP allies. With 4 allies and her real HP the gift is about 12-15% of max Newbud per Netherwing, so the next Ultimate comes early. | wrong | Medium | IG-1: Netherwing finishes (Wings Sweep) with every ally at full HP and no other HP change before the next action; read the Newbud bar right after the heal numbers. Data: 0%. Kit: about 12-15%. |
| 3 | **A wave cleared during the Breath loop** | `Servant_CastoriceServant_BP_OneMore_SkillChange` (after every Breath): if no enemy can be damaged (`ByCheckTargetHPCanBeDamage AllDarkTeam.RemoveUnselectable`, inverse) and it is not the final turn (`TiggerKiller` absent), the turn ends: no further Breath, Netherwing gets SPD +100% for 1 turn (B2 param 3, `MServant_Castorice_SpeedRatio` lifetime 1), keeps its HP, its Breath step, the Territory and the backup, and acts on in the next wave. Only with enemies left does it offer the next Breath (`UseSkillOneMore ControlSkill02`). | The loop (`castorice.ts:423-442`) never checks for enemies: it launches until the finisher. On a stage enemies die and waves follow (`battle.ts:44-49`, settled after the top-level action), so Breaths after the last kill, the finisher and Wings Sweep resolve on an empty field (`resolveAttack` returns 0, `battle.ts:1527-1531`) and Netherwing is gone before the next wave. Probe P2 (Computed, 2-wave stage, wave 1 dies to the first Breath): 5 Netherwing attacks (3 Breaths, the finisher, Wings Sweep) resolved with no enemy on the field; Netherwing absent at wave 2. The header's NOT MODELLED reason for Inverted Torch's second part ("enemies never die here, S6") no longer holds on stages. | wrong (missing) | High | IG-3: MoC, a Netherwing turn whose first Breath kills the last enemy of a wave: does the turn end at once, Netherwing stay into the next wave with its remaining HP, and act sooner (SPD +100%)? |
| 4 | E2: when Castorice is advanced | `Avatar_Castorice_00_Skill03_Phase02` (Ultimate) and `Avatar_Castorice_00_SkillMazeInLevel` (Technique), `ByRankActivated` E2: `ReduceActionDelay` 100% on Castorice, then `SetActionDelayNearTarget` puts Netherwing right AFTER her. The Breath's E2 branch (`Servant_CastoriceServant_Skill02/21/22_Phase02`) only spends `Castorice_Rank02_Count` instead of the HP cost; no advance there. So at E2 she acts first after summoning (Boneclaw), then Netherwing. | The advance is given per Ardent Will spent, inside Netherwing's Breath turn (`castorice.ts:436-438`); the summon advances only Netherwing (`:392`). Probe P3 (Computed, E2): first turns after the Ultimate are Netherwing, then Castorice; data gives Castorice, then Netherwing. Her Boneclaw (40% HP from every ally, given to Netherwing as HP, plus E2's +30% Newbud) comes after the Breaths instead of before. | wrong | Medium (E2 only; the account is E0) | None possible on the account (E0). Settled by the data. |
| 5 | Newbud at battle start without the Technique | Passive `MAvatar_Castorice_00_Passive`, `OnEnterBattle` (priority -80): if `Castorice_SkillMaze_Flag` <= 0 (set only by the Technique's summon) and the wave count is 1, `Avatar_Castorice_AddSpecialSP` with max x SkillMaze param 3 (0.3). The text puts it under the Technique ("If Netherwing is not summoned after entering battle, Castorice gains Newbud by 30% of max"), but the data gives it whenever the Technique did not summon, including no Technique at all. | `onBattleStart` (`castorice.ts:560-566`) gives nothing when `techniques` is false; the header says the branch is never taken. Probe P4 (Computed): Newbud 0 at start; data: 10,200. | wrong (missing) | Medium (every scenario run with `techniques: false`; the first Ultimate comes about 30% of a bar sooner in game) | IG-2: enter a fight without using her Technique; read the Newbud bar before anyone acts. Data: 30%. |
| 6 | Ardent Will with Netherwing at 25% HP or less | The Breath checks `MServant_CastoriceServant_BPCost_3` (HP <= 25%) AND `Castorice_Rank02_Count` <= 0 before it becomes the finisher (`BP_Explode`); with an Ardent Will left, the Breath spends it and is a normal Breath. | `atFloor` is tested before `ardent` (`castorice.ts:427-439`): at 25% or less the finisher fires and the remaining Ardent Will are dropped (`endField`, `:339`). Equal in every path from a summon (Ardent Will are spent at full HP first); differs only when a turn starts at 25% or less with Ardent Will left (hold mode, backup drain). | wrong (edge) | Low | - |
| 7 | Hold mode: how a held turn ends | Claw (`Servant_CastoriceServant_Skill01_Phase02`) starts with `Servant_CastoriceServant_BP_OneMore_Clean`, which clears the Breath chain's state; Claw is disabled (`MServant_CastoriceServant_Disable`) only on the final turn or once the finisher is armed. So after a Breath on a non-final turn the "one more" action appears to allow Claw, ending the turn with a 40% AoE. | A held turn just stops after its last Breath above 25% (`castorice.ts:429`); probe P5: actions `breath`, `breath`, no Claw. Hold is not the default (`finishOnTurn` 1). | unverified | Low | IG-4: on Netherwing's first turn, after one Breath, can Claw Splits the Veil be chosen (and does it end the turn)? |
| 8 | Finisher order | The finishing Breath's `LoseHP` (to 1 HP) runs before its damage loop. | `launchBreath()` then `consumeHp` (`castorice.ts:431-432`): the Talent stack and Death Flower from that HP loss come after its hit. Stacks are normally already 3 and the Flower already up. | wrong (order) | Low | - |
| 9 | Talent stacks: holders and clocks | `Passive02_OnListenHPChange` (halo on every light-team unit including Netherwing; `MDF_Castorice_AttackFlag` is never set, so every HP loss counts) adds one layer to Castorice AND one to Netherwing, each its own modifier (lifetime 3, max 3); the Ultimate infects her current modifier onto Netherwing (`InfectModifier Override`). | One modifier on her, counted on her turns, read for Netherwing's hits too (`castorice.ts:257-263`, `:543`). Netherwing's layers would tick on Netherwing's turns. Refreshed by almost every action, so rarely visible. | right (approximation) | Low | - |
| 10 | Backup coverage | `MServant_CastoriceServant_HitDamageSplit` is a halo on `AllLightTeamWithAllLightTeamUnselectable.RemoveBattleEvent.RemoveServant`: characters only, no memosprite. | `covers: (id) => id !== nw` (`castorice.ts:393`) also covers other memosprites (e.g. Robin Summeretto's or Hyacine's). | wrong (edge) | Low | - |
| 11 | Boneclaw toughness and E6 | Both parts carry `StanceValue` 0.5 x `_PairStance` (60 per enemy in all, 30 each); E6's `ForceStanceDamage` is added only to Netherwing for its part (`Servant_CastoriceServant_Together_Phase01`). | 60 on her part, none on Netherwing's, and at E6 her whole 60 ignores weakness (`castorice.ts:503-508`). Same total; at E6 against a non-Quantum-weak enemy the game breaks with 30, the kit with 60. | wrong (E6 only) | Low | - |
| 12 | Breath hit count | Each Breath is 10 hits (`LoopExecuteTaskListWithInterval`, `CastoriceBPLoopMax` 10, `HitSplitRatio` 1/10). | One part per enemy (`castorice.ts:305`): crits drawn by the opt-in Monte Carlo (`--random`) get 1 draw per Breath instead of 10, overstating the spread. EV unchanged. | right in EV | Low | - |
| 13 | Wings Sweep heal size | `HealHP` `HealByBaseValue` from Netherwing: `CastoriceServant_SummonMaxHP` x 0.06 + 800, to `AllTeamMember - Caster` (Castorice included). E4 is `HealTakenRatio` +20% on every ally (all heals). | (6% x her combat HP + 800) x (1 + HER Outgoing Healing Boost + 20% at E4) (`castorice.ts:328-330`). Whether her OHB applies to a heal Netherwing casts is not in the data. | unverified | Low | - |
| 14 | Newbud above the maximum | `Avatar_Castorice_AddSpecialSP` stores what overflows in `CurExtraSpecialSP` (`_ExtraSpecialSP` = max(0, current + add - max)); the Ultimate's `Avatar_Castorice_ExtraSpecialSPReturn` adds back `CurExtraSpecialSP` x a dynamic value (hash -2103128191, `ReadInfo` None: set at run time, presumably by Cyrene; 0 otherwise). | Overflow clipped at the cap (`castorice.ts:218-220`), none returned. Matches the data if that multiplier is 0 without Cyrene. | unverified | Info | - |
| 15 | Death Flower trigger | `MEquip_23040_Main` `OnListenHPChange`: the HP loser is the wearer OR its memosprite, AND the current turn owner is the wearer OR its memosprite, AND the per-turn CD is 0 (reset at `OnListenTurnPhase1Begin` of either). | The HP loser must itself be the active unit (`makeFarewellsMoreBeautiful.ts:44-48`). Differs when she loses HP in Netherwing's turn or Netherwing loses HP in hers (rare: Boneclaw spares Netherwing). | wrong (edge) | Low | - |
| 16 | 23040 advance | `OnListenCharacterDie` of a Servant whose summoner is the wearer, `Ability23040_HealFlag` < 1: advance 12%, flag 1; flag reset `OnBeforeSkillUse` Ultra. | `makeFarewellsMoreBeautiful.ts:50-59`. | right | - | - |
| 17 | Ultimate | Needs and spends max Newbud (`SPNeed` set to `Castorice_Passive_MaxCount`); `Skill03_Field` adds `AttachSkillTypeDisable Ultra` while Netherwing is up; Netherwing at 100% of max Newbud, advanced 100%; Territory -20% All-Type RES as a halo on every enemy. | `castorice.ts:514-523`, `:374-406`; RES through Fribbels' `memospriteActive` RES PEN for the whole team (numerically the same as a RES reduction). | right | - | - |
| 18 | Breath multiples, West Wind | Level 1 / 2 / 3 = 24 / 28 / 34%, the level never reset before Netherwing goes (Claw's clean-up keeps it); West Wind layer added before the damage, max 6, removed `OnPhase2`. | `castorice.ts:301-306`, `:411`, `:444`. | right | - | - |
| 19 | Netherwing lifetime | `MServant_CastoriceServant_LifeTime` count 3, minus 1 at each Netherwing turn start; at 0 (its 3rd turn) Claw is disabled and Breath repeats until the finisher. At 0 HP, `Deathrattle` inserts Wings Sweep. | Disappears after its 3rd action; finishes on turn 1 by default (the AI weights Breath over Claw, so burn matches auto-battle); 0 HP via `memospriteRemoved` (`castorice.ts:360-370`, `:443`). | right | - | - |
| 20 | E1 | `Avatar_Castorice_SetDamageRatio` / `Servant_CastoriceServant_SetDamageRatio`: target HP > 80% x1, <= 80% x1.2, <= 50% x1.4; on Boneclaw (both parts), Claw, Breath, Wings Sweep. | `e1Scale` divides out Fribbels' own Netherwing factor (`castorice.ts:242-249`); Claw gets it (`:418`). | right | - | - |
| 21 | Skill and Basic | Skill: no SP (BPNeed -1), 30% of every ally's current HP (floor 1) before the damage, 50% / 30% blast, stance 60 / 30. Basic: +1 SP, 50%, stance 30. Boneclaw: 40% of every ally's HP but Netherwing's. | `castorice.ts:457-513`, `consumeShare` `:448-453`. | right | - | - |
| 22 | Technique summon | `SkillMazeInLevel`: Netherwing at 50% of max Newbud, advanced 100%; `StageAbility_Maze_Castorice_00_Modifier` (wave 1) takes 40% of every non-Netherwing ally's current HP, which the Talent turns into Netherwing HP; Roar at wave 1. | `castorice.ts:560-566`. | right | - | - |
| 23 | Inverted Torch (first part) | `MServant_Castorice_PointB2_OnListen` on her: HP >= 50% gives SPD +40%, removed below. | `castorice.ts:224-231`. | right | - | - |
| 24 | Contained Dark Tide | Heal x 1.0 to Newbud (Netherwing HP while it is up), at most 12% of max per ally, tally reset `OnListenAfterSkillUse` / `OnListenInsertAbilityFinish`; the healed value is `SetDynamicValueByHealDataProperty` (whether that includes overheal is not readable from the data). | `castorice.ts:269-281` (overheal included, a reading the header says was checked in game). | right | - | - |
| 25 | Talent Newbud / Netherwing HP | `OnListenHPChange`: a light-team unit other than Netherwing loses HP: Newbud (no Territory) or Netherwing HP (Territory up, Netherwing alive). | `castorice.ts:253-267`. | right | - | - |
| 26 | Interaction with the global passive (out of scope) | The global passive puts a downed ally in Limbo awaiting a heal (`OnLimboWaitHeal`, `MAvatar_GlobalSkill_Castorice_Listen` on characters). The backup locks an ally at 1 HP first (`OnBeforeMortallyWonded`) and moves 500% of the overflow to Netherwing, so while Netherwing is up no ally reaches 0 HP from one hit; even the hit that empties Netherwing leaves the ally at 1. | The kit's backup (`Party.addBackup`) must stay ahead of the new primitive's downing hook; the HP an ally loses before entering Limbo should still feed Newbud / Netherwing (row 25). | - | Info | - |
| 27 | Fribbels tags | Game: Boneclaw's two parts are both `AttackType BPSkill`; Netherwing's Breath / Claw / Wings Sweep `Servant`. Fribbels tags Netherwing's Boneclaw part SKILL and MEMO. | Prices with Fribbels' hits (K3). A buff on "memosprite DMG" would reach the Boneclaw part in the kit and perhaps not in game. | unverified | Info | - |

## Failure classes re-checked

- F1 (Fribbels overrides): Fribbels' Cyrene bonus uses a fixed 30% overflow and x3 at fewer than 3 enemies; the kit sets its own
  multiple and keeps `cyreneSpecialEffect` only as a switch (per-100% price unchanged). E1 divided out per enemy. No override found.
- F5 (before / after): HP costs before damage for Skill and Boneclaw (right); the finisher's cost after its hit (row 8); Contained Dark
  Tide's tally reset after any skill use (right); Wings Sweep's heal before the Territory ends (row 2, the kit has it after).
- F8 (ties after advances): E2's "Netherwing right after her" order (row 4).
- F11 (scaled vs unscaled): Netherwing's Max HP is the fixed Newbud maximum, not scaled by HP% (`ReinitProperty`): kit right.
- F15 (thresholds): >= 50% (Inverted Torch), <= 25% (finisher), <= 80% / <= 50% (E1), all with the same comparison as the data and an
  epsilon; boundary tests are missing (mutants M6, M7 below).

## Probes (scratch folder outside the repo; the checkout was only read)

A Node loader that transpiles the checkout's TypeScript in memory; the kit's unit-test kernel (1,000 / 1,500 / 2,000 / 3,000 per 100%),
Castorice HP 10,000, two allies at 5,000. All Computed.

| Probe | Result |
|---|---|
| P1 Wings Sweep heal, allies at full HP | Newbud 0 at Netherwing's removal, 5,018 at the end of the cycle (4,200 = 3 x 1,400 from the heal) |
| P2 2-wave stage, wave 1 (3 x 100 HP) dies to the first Breath | 5 Netherwing attacks resolved on an empty field; Netherwing absent when wave 2 starts |
| P3 E2 summon | turn order after the Ultimate: Netherwing, Castorice (data: Castorice, Netherwing) |
| P4 no Technique | Newbud 0 at start (data: 10,200) |
| P5 hold, `finishOnTurn: 2` | Netherwing actions `breath`, `breath` (no Claw ending the held turn) |

## Mutations: 5 / 10 caught

Run on `castorice.test.ts` and `makeFarewellsMoreBeautiful.test.ts` with each mutant served in memory by a Vite plugin (checkout
unchanged, `git status` clean before and after; baseline 46 / 46 green).

| Mutant | Result |
|---|---|
| M1 Breath cost 25% -> 20% | caught (5 tests) |
| M2 Territory up: HP loss to Newbud instead of Netherwing (flipped) | caught (36) |
| M3 Netherwing lifetime 3 -> 2 turns | **survived**: the hold test counts 3 Netherwing actions but not their names, and the early Wings Sweep is a 3rd action |
| M4 Contained Dark Tide tally not reset after an action (dropped handler) | caught (2) |
| M5 West Wind stack added after the Breath's hit (swapped order) | **survived**: the test takes the maximum over all requests, and Wings Sweep's request carries the 4th stack |
| M6 E1 threshold 80% -> 70% | **survived**: the test's middle point is 70% HP; nothing between 70% and 80% |
| M7 Inverted Torch >= 50% -> > 60% | **survived**: tested at 100% and 40% only |
| M8 Death Flower from HP lost in any unit's turn | caught (3) |
| M9 Talent stack cap 3 -> 4 | **survived**: the test's Skill hits exactly 3 allies; no 4th HP loss |
| M10 Wings Sweep flat heal 800 -> 0 | caught (1) |

Tests that would catch the survivors: Netherwing's action names in hold mode with `finishOnTurn: 3` (M3); the West Wind stacks of
MEMO_SKILL requests only, equal to [1, 2, 3, 4] (M5); E1 at exactly 80% and 50% enemy HP (M6); SPD at exactly 50% and just under
(M7); a fourth HP loss in one action leaving 3 stacks (M9).

## Summary

27 rows: 1 High, 3 Medium, 9 Low, 4 Info, 10 right with no severity.

- High: row 3, a wave cleared during the Breath loop. The kit keeps launching into an empty field and loses Netherwing, the
  finisher and Wings Sweep; the game ends the turn, keeps Netherwing with its HP and gives it SPD +100%.
- Medium: row 2 (Wings Sweep's heal gives Newbud in the kit, none in the data), row 4 (E2 advances her at the summon, before
  Netherwing, not per Ardent Will), row 5 (+30% Newbud at the start of any fight where the Technique did not summon).

Proposed in-game checks (for `framework/validation/test-plan.md`):
- IG-1 (row 2): let Netherwing finish with every ally at full HP; right after Wings Sweep's heal numbers, before anyone else acts,
  read Castorice's Newbud bar. Data: 0%. Kit: about 12-15%.
- IG-2 (row 5): start a fight without using Castorice's Technique; read the Newbud bar before the first action. Data: 30%. Kit: 0%.
- IG-3 (row 3): in a multi-wave MoC stage, use a Netherwing turn whose first Breath kills the last enemy of a wave. Record whether
  the turn ends at once, Netherwing's HP stays, it is still out in the next wave, and its next turn comes sooner (SPD +100%).
- IG-4 (row 7, hold mode only): on Netherwing's first turn, after one Breath, is Claw Splits the Veil selectable, and does using it
  end the turn?
- Row 4 (E2) can't be checked on the E0 account; the data settles it.
