# Independent re-review: Phainon (1408), not buffed

Reviewer: fresh agent, 2026-12-08. Read-only review of NouSR `44664b2` (`tools/nousr`), datamine `957e082` (game 4.7.0).
I formed the reading from the game text and data first (notes kept outside the repo) and only then opened the kit; I did not read
the ledger, the assumptions register, the kit status table, the test plan, `docs/in-game-checks.md`, the design notes or any
commit message before the findings table was written. The kit's own header was read as part of the code (skill step 2): it cites
recordings, which are marked below as "cited, not re-checked".

Scope: the whole kit (`src/kits/phainon.ts`, `src/kits/phainon.test.ts`, `src/kernel/fribbels/phainon.integration.test.ts`), with
extra care on the code changed in 0be75d8, 8d536c4 and a8b0162 (read as `git diff <c>^ <c>`): the countdown's timing (k/7, first
turn at once), the live E1 kill speed-up (`SummonSpec.baseSpdFn`, `Timeline.spd`), the battle-event holder (`SummonSpec.holder`,
`Battle.summonsHeldBy`, Dan Heng PT's `ensureDragon`), the Ultimate window, `Battle.insertAtBattleStart`.

## Sources used
- Text: `node tools/gamedata/kit-text.mjs 1408 .gamedata-merged`; `kit-text.mjs 1414` (Souldragon); `lc-text.mjs 23044`.
- Tables: `AvatarSkillConfig` (1408xx: `ParamList`, `ShowStanceList`), `AvatarRankConfig` (140801-140806), `AvatarSkillTreeConfig`
  (1408101-1408103), `AvatarPromotionConfig` (SpeedBase 94), `EquipmentSkillConfig` 23044, `.gamedata-full/ExcelOutput/BattleEventConfig`
  (11408, 11414).
- Ability configs (`.gamedata-full/Config/ConfigAbility/Avatar/`): `Avatar_Phainon_00_Ability.json` (all abilities, modifiers,
  templates, `GlobalTargetAlias`), `Avatar_DanHengPT_00_Ability.json` (Souldragon), `Avatar_Asta_00_Ability.json` (bounce-toughness
  calibration). Dynamic-value hashes decoded with the game's 32-bit string hash and the character config's `DynamicValues`
  (`Avatar_Phainon_00_Config.json`); postfix opcodes: 01 xx push dynamic, 00 xx push fixed, 02 add, 03 sub, 04 mul, 05 div,
  16 nn call a function of nn arguments whose name hash was pushed first (#696029444 = max, #339799074 = min, by their use in
  Castorice's overflow and Phainon's Foundation), 17 return.
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1400/Phainon.ts`, `conditionalUtils.ts` (`teamHasSustain`).
- Engine read for the changed behaviour: `src/engine/timeline.ts` (spd, suspend, advance, runTurn), `src/battle/battle.ts`
  (addSummon / holder / summonsHeldBy / toughnessByEnemy), `src/battle/enemies.ts` (defeat / killer), `src/battle/party.ts`
  (gainEnergy), `src/equipment/eagleOfTwilightLine.ts`, `src/kits/danHengPT.ts` (ensureDragon).

Numbers from the tables (max traces; the account is E1, so Basic Lv6, Skill / Talent / Khaslana skills Lv10, Ultimate Lv10;
E3 raises 140801 / 140803 / 140808, E5 raises 140802 / 140804 / 140805 / 140809 / 140811):
Basic 1.00 (E3 1.10), toughness [30,0,0]. Skill [3.00, 1.20, +2 Coreflame] (E5 3.30 / 1.32), [60,0,30]. Ultimate [9.6 final hit,
12 Coreflame, 0.6 SPD ratio, 8 events] (E3 10.56), [0,60,0]. Talent SkillP01 [0.30 CD, 3 turns, 3 overflow, 12] (E5 0.33).
Khaslana Talent SkillP02 [4 Scourge, 0.25 HP on killing blow, 0.125 per event left, ATK 0.80, HP 2.70, SPD 0.15, heal 0.2]
(E5 0.88 / 2.97). Ferry Skill11 [2.50, 0.75, +2 Scourge] (E3 2.75 / 0.825), [90,0,60]. Calamity Skill21 [0.40 AoE, DR 0.75,
4 hits, 0.30 per hit, 0.2 per stack] (E5 0.44 / 0.33), [30,15,0]. Foundation Skill22 [AoE 4.50, 0.45 per hit, 4 hits per Scourge,
4 max, 11.70] (E5 4.95 / 0.495), [10,60,0]. Technique [2.00 ATK, 2 Scourge, 25 energy, 1 SP]. Traces: B1 [3 at end, 1 at start],
B2 [0.45, 4 turns, 1 Coreflame], B3 [0.50 ATK, 2 layers]. E1 [0.015 per kill, CD 0.50, 3 turns, 0.84, 0.66], E2 [4, 0.20 RES PEN],
E4 [4], E6 [0.36, 6]. Base SPD 94; Thus Burns the Dawn S1 adds `AbilityProperty BaseSpeed` +12.

The reading of the countdown from the data: the Ultimate (`Skill03_Phase02`) creates 8 battle events 11408 at once with
`BE_Speed = CDF_SpeedConvertRatio x Phainon_BaseSpeed`; `Skill03_BattleEvent` `OnAdd` sets each one's
`SetActionDelay NormalizedValue = BE_Index / max(1, BE_Count - 1)` = k/7; events 0-6 give Phainon a `TurnInsertAction` and die,
event 7 (`FinalBE_Hint`) inserts only the final hit. So: extra turns at 0, T/7, ..., 6T/7, final hit at T = 10,000 / BE speed.

> Lead note (2026-12-08): ids renumbered at merge to avoid a clash: the base-SPD check is **PH-H**; the toughness check
> merges into the existing **PH-F** (assumptions.md, final-hit toughness).

## Findings

Labels: **C** = Computed (probe or mutation named in the cell), **R** = read from code / data.

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | Countdown shape (changed in 0be75d8) | 8 events, event k at k/7 of one gauge (`NormalizedValue = BE_Index / max(1, BE_Count - 1)`), 0-6 = `TurnInsertAction` for Phainon, 7 = final hit only (`Skill03_BattleEvent` `OnPhase1`). | One summon at 7 x ratio x SPD, advanced 100% on creation (`phainon.ts:494-498`); ticks 1-7 grant extra turns, the 8th fires the final hit (`phainon.ts:536-551`). Times 0, T/7 ... T pinned (`phainon.test.ts:339-358`). | right (R; mutations M1, M2 caught) | - | Existing PH-A is the right check. |
| 2 | **Countdown base SPD: 94, or 106 with Thus Burns the Dawn?** | `BE_Speed = CDF_SpeedConvertRatio x Phainon_BaseSpeed`; `Phainon_BaseSpeed` = `SetDynamicValueByProperty Value=BaseSpeed` (`PassiveSkill01` `OnStart`), and `OnAbilityPropertyChange Property=BaseSpeed` re-writes it and every live event's speed. The light cone's +12 is `EquipmentSkillConfig` 23044 `AbilityProperty: BaseSpeed 12`, i.e. it raises that very property. Data reading: 0.66 x 106 = 69.96 SPD, T = 142.9 AV at E1 (157.2 AV at E0), not 161.2. The account's Phainon wears Thus Burns the Dawn S1. | `PHAINON_BASE_SPD = 94` constant (`phainon.ts:139`, used at `:496`); the header cites a recording "~161 AV at E1 is 10,000 / (0.66 x 94)" and says explicitly "not the light cone's +12". | **conflict** (data vs the cited observation; T1 makes the observation win if it really timed the countdown with the light cone on) | **High** (18 AV per transformation, ~11%: moves Phainon's cycle counts and the anchor) | PH-H (new): Phainon E1 with Thus Burns the Dawn, Ultimate at a known action value; read the action-bar value of the final-hit entry right after the Ultimate (or time from the Ultimate to the final hit against an enemy of known SPD). 161 AV = base 94 (kit); 143 AV = base 106 (data). Re-read the existing recording first: if it already shows ~161 with the light cone on, record that the `BaseSpeed` property excludes equipment `AbilityProperty` and close this. |
| 3 | E1 kill speed-up during the transformation (a8b0162) | `M_Phainon_00_Rank01` `OnListenCharacterDie`: `CDF = Rank01[4] + kills x Rank01[0]` = 0.66 + 0.015 k, written into every live event's `BaseSpeed` modifier; gauges keep their distance. | `baseSpdFn` (`phainon.ts:496-497`), read live by `Timeline.spd` (`timeline.ts:197-203`); `drain` uses the speed of the moment, so a kill rescales the time left at once and later gaps become (10,000/7)/v'. Test `phainon.test.ts:666-677`. | right (R; M8 caught) | - | - |
| 4 | E1: what counts as a kill | Dying entity on TeamDark, killer (`ParamEntity2`) valid and not TeamDark; counter on the modifier, battle-long (never reset); any ally, summon or battle event may be the killer. | `enemyDefeated` with `killer` only (`phainon.ts:244-247`); `enemies.ts:1429-1432` omits `killer` on forced defeats (summoner leaving). Ratio at the Ultimate uses kills so far. | right (R; M3 caught) | - | PH-E fine. |
| 5 | E1: 84% cap | Text: "up to a max of 84%". The config's formula has no clamp; `Rank01[3]` = 0.84 only reaches `MDF_MaxSpeedRatio` on `MAvatar_Phainon_00_Rank01_AddSpeedRatio` (`MReference_Empty`, nothing reads it). | `Math.min(0.84, ...)` (`phainon.ts:202-203`). | unverified (follows the text; PH-C) | Low (MoC rarely passes 12 kills; Pure Fiction does, where an uncapped ratio would shorten the countdown a lot) | PH-C as written; best checked in Pure Fiction after 15+ kills. |
| 6 | Who departs; Souldragon with Phainon as Bondmate (a8b0162) | `MAvatar_Phainon_00_Ultra_TeamStealth` on `(AllTeammateWithUnselectable - Phainon_ActionableTeammember).WithBattleEvent`: teammates and THEIR battle events; Phainon's own battle events stay. Souldragon (11414) is `CreateBattleEvent SpecifyCaster=@AbilityTargetEntity` and moved with `ChangeBattleEventOwner` = the Bondmate, so with Phainon as Bondmate it is his and keeps acting. No modelled kit has `STAT_ForceActionable` (only Phainon's own file mentions it). | `summonsHeldBy` (`phainon.ts:466-487`; `battle.ts` `SummonSpec.holder`, `summonsHeldBy`); Dan Heng PT sets the holder to each Bondmate (`danHengPT.ts` `ensureDragon`). Souldragon's actions allowed only in its own turn (`phainon.ts:339-353`). Tests `phainon.test.ts:696-748`. | right (R; M4 caught) | - | PH-D fine. |
| 7 | Phainon's own action bar | `Ultra_ActionBarManager` `OnStack`: `SetEntityActionState Phainon_Ultra false`; `LockActionDelayChange` on him (self, reason 46 only); `ResetActionDelay` if he is the turn owner before his action phase ends. | `timeline.suspend(me)` (`phainon.ts:487`), gauge frozen; own turn: the timeline already refilled it at turn start (`timeline.ts:415-418`), so the reset is matched. Resumed with that gauge (`:517`). | right (R); the frozen gauge for an Ultimate outside his turn is a reading | Low | Header's "resumes with the gauge he had" check covers it. |
| 8 | **Advances on Phainon while transformed** | `Skill03_Phase02`: `RedirectActionDelayChange From=Caster To=Phainon_UltraBE.SortByActionOrder.Select1` (after an event dies, `Select2`; cancelled when none is left): an advance on Phainon moves the next countdown event, and right after the Ultimate that is event 0, already at 0, so the advance is lost. | Not modelled: `timeline.advance` on a suspended unit changes its frozen gauge (`timeline.ts:216-218, 249-270`). Eagle of Twilight Line advances its wearer 25% after the wearer's Ultimate (`eagleOfTwilightLine.ts:33-35`), so a Phainon wearing it comes back from every transformation 25% advanced (in game: nothing). | **missing** (R) | **Medium** (only for gear that advances Phainon during the transformation, but the team-sim optimizer would credit Eagle on Phainon with a free 25% per transformation) | - (data is explicit). Fix: while transformed, route advances on Phainon to the countdown (or drop them right after the Ultimate); needs an engine hook (e.g. a redirect on `Timeline.advance`). Not clear-cut in form, clear in direction. |
| 9 | **Toughness of the transformed attacks** | Final hit: `StanceValue = Stance_All` (60) with `HitSplitRatio = 1/ADF_TargetCount`: 60/n per enemy, 60 in total. Stardeath's split part: same, 60/n. Counter bounces: `StanceValue = Stance_One` with no split = 30 per bounce (`ShowStanceList` [30,15,0]; Asta's bounces show the designers scale explicitly when they want less: `Stance_One x 0.5`). HitSplitRatio splitting stance is the reading this kit already uses for Bloodthorn Ferry (two hits of 90 at 0.3/0.7 = 90). | Final hit 60 to every enemy (`phainon.ts:444`), split part 60 to every enemy (`:635`, `TOUGHNESS_SPLIT` `:175`), Counter bounces 30 in total = 7.5 each (`:173`, `:427`). Probe (3 / 5 enemies, per enemy): final hit 60 / 60 (data 20 / 12); Stardeath with 4 Scourge 113.3 / 92 (data 73.3 / 44); Counter with 1 stack 25 / 21 (data 55 / 39); 1 enemy: 60 / 220 / 45 (data 60 / 220 / 135). | **wrong** (C: probe P1) | **Medium** (Khaslana implants Physical Weakness on every enemy, so this drives when they break; e.g. 3 enemies: +40 per enemy per final hit, +40 per Stardeath, -30 per Counter) | PH-F (new): 3 enemies with visible toughness bars, Khaslana's final hit (or a 4-Scourge Stardeath): does each bar lose the same as against 1 enemy (60 = a third of a 180 bar), or a third of that? And a Counter on 1 enemy: 45 (kit) or 135 (data). Fix: 60/n for both split parts, 30 per Counter bounce; add a toughness test (mutation M5 survived). |
| 10 | Technique energy | `SkillMaze_Phainon_Modifier_Charge`: `ModifySPNew FixedAddValue = 25` to `AllTeammateOnlyAddSPOnceForServant` (fixed: the repo reads `FixedAddValue` as not ERR-scaled, `tribbie.ts:364`). | `party.gainEnergy(member.key, 25)` without `{ fixed: true }` (`phainon.ts:685`): ERR-scaled. Probe: 29.85 for a teammate with 19.4% ERR, 25 at 0%. | **wrong** (C: probe P1b) | Low (can move a teammate's first Ultimate by a turn) | - Fix: `{ fixed: true }`; clear-cut. |
| 11 | **Bide in Flames reaches the price only with a Fribbels "sustain"** (F1) | B2: any teammate's heal (`OnAfterBeingHeal`, healer in `AllTeammate.WithBattleEvent`) or Shield (`OnListenInitShield`) gives DMG +45% for 4 turns. | The kit sets Fribbels' `sustainDmgBuff` (`phainon.ts:310-318, 665`), but Fribbels adds the 0.45 only if `teamHasSustain(context)` (Hyacine, Abundance or Preservation teammate: `Phainon.ts:371`, `conditionalUtils.ts:184-188`). Probe through the real kernel (transformed Basic, switch on / off): no teammate 1.000, Sunday 1.000, Castorice 1.000, Pearl 1.000, Fu Xuan 1.1845. Castorice and Pearl heal him in their kits, so with them (and no Preservation / Abundance / Hyacine) the buff the kit holds is silently dropped. | **wrong** (C: probe P2) | **Medium** (team-dependent; never reported) | - Fix: inject DMG +0.45 (K15a) when `modifiers.has(me, BIDE_MODIFIER)` and the team has no Fribbels sustain, or always inject it and send the switch off; add an integration test with a non-sustain healer. Clear-cut. |
| 12 | Scourge | +4 on transforming (`Ultra_VisualManager` `OnStack`), +2 Ferry, + alive enemies on the Edict (`ADF_EnemyCount` AliveOnly), cap 7 (`Skill22_Energy_Max`), Technique +2 (wave 1), never cleared at the end. | `phainon.ts:459, 604, 614, 684`; `SCOURGE_MAX` 7. | right (R) | - | - |
| 13 | Stardeath Verdict, E2 | `Count = min(Scourge, 4)`; 4 x Count bounces of 45%; the split 450% only on the `v2` path (Scourge >= 4); `DispelStatus` self. E2: `TurnInsertAction` when 4 consumed (an extra turn, not a countdown event); Physical RES PEN +20% while transformed (`Rank02_Property`, a sub-modifier of the transformation). | `phainon.ts:624-645`; `e2ResPen: e >= 2` and Fribbels applies it in the transformed branch only. | right (R) | - | - |
| 14 | Soulscorch Edict and the Counter | Enemies `SetActionDelay 0`; Soulscorch 1 (+4 at E4); DR 0.75; +1 per enemy attack on him (`OnAfterBeingAttacked`, so an action with two attacks gives 2) or per enemy action that does not attack him; Counter after the marked enemies have acted, and at the start of a COUNTDOWN event's turn (`OnListenTurnBegin` of a `Phainon_UltraBE`) if still up; multiple x (1 + 0.2 x stacks); `AttackType Insert` regarded as `BPSkill`. | `phainon.ts:389-404, 413-437, 609-623`: +1 per enemy turn taken; Counter also at the start of an E2 bonus turn (`:375-382`), which the data does not do. | right in the main path (R; M6 caught); the two notes are edge cases | Low | - |
| 15 | Counter's DMG type | "considered as Skill DMG": `AddRegardAsAttackType Insert -> BPSkill`. | Priced on Fribbels' FUA hit, tagged SKILL and FUA (so FUA DMG bonuses also apply). | unverified | Info | Only matters with a FUA-DMG source on Phainon. |
| 16 | Final hit, killing blow | `Skill03[0] x (1 - SkillP02[2] x live events) / alive enemies`, Ultimate type; killing blow (`OnLimboWaitHeal`): HP to 25% and the final hit with the events left; HP +20% after each attack (`OnAfterAttack`). | `phainon.ts:439-448, 553-565`; factor `1 - 0.125 x (8 - ticks)` = live events. Final hit only after an enemy turn ends (`:399`). | right (R) | Low (a killing blow outside an enemy turn waits for the next enemy turn end) | - |
| 17 | Coreflame | Cap 12 + 3 overflow (E6 none); Skill +2; battle start +1 (E6 +6 more, wave 1); +1 when targeted by another unit's ability, CRIT DMG +30% 3 turns if a teammate; B2 +1 on a teammate's energy (once per ability); none while transformed (`PassiveSkill01` checks no `MAvatar_Phainon_00_Ultra`); at the end the overflow back and B1's +3. Enemy abilities: +1 per ability that has him in its target lists. | `phainon.ts:278-309, 530-533`; enemies: `min(1, expected hits)` per attack (`:307-309`). | right (R); the enemy part is an expected-value approximation (a random bounce gives P(at least one hit), not min(1, expected hits)) | Low | - |
| 18 | Ultimate in a team member's turn | `Ultra` `OnStack`: if the current turn owner is in `AllTeamMemberWithUnselectable` (Phainon included), its buffs with `LifeTime > 0` get +1; the turn ends (departure). | `phainon.ts:453-457` (`isCharacter`, non-debuffs with a duration); the turn's own end then ticks, as in game. The Ultimate is held until the turn's unit has acted (`:322-337`, NOT MODELLED item). | right (R) | Info | - |
| 19 | Khaslana's extra turns do not tick durations | Not in the data read; cited recording (E1's 3 turns unchanged). | `keepDurations` (`phainon.ts:357-385`). | right per the cited observation (R; M7 caught) | - | - |
| 20 | End of the transformation | `Ultra` `OnDestroy`: B1 +3, B3 ATK +50% layer (max 2), team SPD +15% 1 turn (`ActionBarManager` `OnDestroy`, `AllTeamMemberWithUnselectable`), teammates back in their old order. | `phainon.ts:502-534`. | right (R) | - | - |
| 21 | Bide's "once per turn" | `M_Phainon_00_Tree02_CD` with `MReference_Mark_RemoveOnTurnEnd` on Phainon; whose turn end removes it is in a common file not held. | Per any unit's turn (`phainon.ts:310-316`). | unverified | Low | - |
| 22 | Souldragon's Shield and Bide (Phainon as Bondmate) | The Souldragon's Shield is cast through `DanHengPT_00_BattleEventCaster` (Dan Heng PT himself), a teammate, so it triggers Bide even during the transformation; it gives no Coreflame (cited recording). | `bide` keys on the source's owner (Dan Heng PT); `watchAllyAbilities` skips summon actions (`phainon.ts:295-303`). | right (R) | - | - |
| 23 | Levels and Fribbels parity | Lv10 / Lv12 lines as above; E3 / E5 split as Fribbels' `ULT_BASIC_3_SKILL_TALENT_5`. | `phainonScalings` (`phainon.ts:206-223`); parity at 1 / 3 / 5 enemies (`phainon.integration.test.ts:142-195`, F1 counts covered). | right (R) | - | - |
| 24 | E6 True DMG | 36% of the Verdict's total to the highest-HP enemy. | Fribbels' `trueDmgModifier` spreads it over the hit enemies (same total, documented). | right as documented | Low | - |

## Tests: would they catch a wrong kit?

Mutations (`npx vitest --no-watch --maxWorkers=2 src/kits/phainon.test.ts`, file restored byte for byte, SHA-1 checked):
- M1 countdown at 8x instead of 7x: caught. M2 no 100% advance of the countdown (first turn at 1/7): caught (6 failures).
- M3 forced defeats count for E1: caught. M4 Souldragon departs with Phainon as Bondmate (`summonsOf`): caught.
- M5 split-part toughness 60 -> 20: **survived** (no toughness assertion anywhere; finding 9).
- M6 Soulscorch per stack 0.2 -> 0.25: caught. M7 durations tick on Khaslana's turns: caught. M8 kill speed-up not live (no `baseSpdFn`): caught.

**7/8 caught.** Baseline: `phainon.test.ts` + `phainon.integration.test.ts` 49/49 pass.

Probes (disposable, in the review worktree, deleted afterwards):
- P1 (`src/kits/`): per-enemy toughness lost to Stardeath (4 Scourge), a 1-stack Counter and the final hit, at 1 / 3 / 5 enemies (numbers in finding 9);
  P1b: the Technique's energy to a teammate with 19.4% ERR = 29.85 (finding 10).
- P2 (`src/kernel/fribbels/`, real kernel): `sustainDmgBuff` on / off with no teammate, Sunday, Castorice, Pearl, Fu Xuan (finding 11).

## Summary

High 1, Medium 3, Low 8, Info 2 (the rest right).
- High: 2 (countdown base SPD 94 vs the data's 106 with Thus Burns the Dawn; resolve from the recording or a new check).
- Medium: 8 (advances on Phainon while transformed are not redirected; Eagle of Twilight Line gets a free 25% per transformation),
  9 (split toughness 60 each instead of 60/n; Counter bounces 7.5 instead of 30), 11 (Bide's 45% dropped by Fribbels without a
  Fribbels "sustain" teammate).
- Clear-cut fixes: 10 (`{ fixed: true }`), 11 (inject the 0.45). Needs a decision or a check first: 2, 8 (engine hook), 9.

Proposed IN-GAME CHECK text for the test plan:
- **PH-H (countdown base SPD with the light cone).** Phainon E1 wearing Thus Burns the Dawn: after the Ultimate, read the action
  value shown on the final-hit entry of the action bar (or time the final hit against an enemy of known SPD). Expect 161 AV if the
  countdown uses base SPD 94 (kit), 143 AV if it uses 106 (data: the light cone raises `BaseSpeed`). If the 2026-12-04 recording
  already shows this with the light cone on, cite it and close.
- **PH-F (toughness of the split hits).** Three enemies with Physical Weakness during the transformation: record each toughness
  bar before and after the final hit (or a 4-Scourge Stardeath Verdict). Kit: each loses 60; data: each loses 20. One enemy and a
  1-stack Counter: kit 45, data 135.

## New vs earlier review

Read after the table: `review-finitehsr-2026-12.md` section 3 (Phainon items). Per finding:
- 1 (countdown shape): the earlier review left the hash 696029444 ("X") open (1/7 vs 1/8) and flagged the 1/8 offset; the kit has
  since adopted k/7 with the first turn at once. This review resolves X independently the same way (a function name pushed before
  opcode 16 with an argument count: the same pattern is `max` in Castorice's overflow and `min` in Phainon's own Foundation
  `Count`), so the change in 0be75d8 is confirmed.
- 2 (base SPD): **new / disagrees.** The earlier review read `Phainon_BaseSpeed` as 94 ("no relic or buff SPD") without looking
  at the light cone; Thus Burns the Dawn's +12 is an `AbilityProperty` on `BaseSpeed` itself.
- 3, 4, 5 (E1): the earlier review had the ratio and cap as "ours right" (cap from the text); the live speed-up during a running
  countdown and the killer check are new code since then, both confirmed here; the cap stays unverified (the data has none).
- 6 (who departs, Souldragon): not covered earlier (it only noted that teammates depart and their gauges, PH-B).
- 8 (advance redirect): new.
- 9 (toughness): the earlier review compared FiniteHSR's 90 with our 60 for the final hit and kept 60 "from the kit text"; the
  `HitSplitRatio` split (60/n) and the Counter's per-bounce 30 are new.
- 10, 11 (Technique energy, Bide gate): new.
- 12-24: the earlier review agreed on the Verdict cap, A6 stacks, Soulscorch's forced turns, no Coreflame while transformed,
  buffs kept and frozen, the ally-turn extension and the killing blow; nothing it found is contradicted here.
