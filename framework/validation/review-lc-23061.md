# Independent review: Flickering Stars (23061), Rin Tohsaka's signature light cone

Reviewer: fresh agent (kit-review skill), 2026-12-08. Read-only review of NouSR commit `8d2981d` (branch `lc-archer-rin`).
I formed the reading from the game text and data first and did not read the author's ledger rows, assumptions entries,
kit-status notes or commit messages for this cone. Ledger row for this review: `#?`.

Files reviewed: `tools/nousr/src/equipment/flickeringStars.ts`, `src/equipment/flickeringStars.test.ts`, the Flickering Stars part of
`src/kernel/fribbels/archerRinCones.integration.test.ts`, the registration in `src/equipment/index.ts` (lines 43, 122, 126).
Context read: `src/engine/modifiers.ts` (duration ticking), `src/engine/timeline.ts` (`removeUnit`), `src/battle/battle.ts`
(`spendSkillPoints` / `consumeSkillPointOffset`), `src/battle/party.ts` (downed units), `src/kits/rinTohsaka.ts` (Enhanced Skill),
`src/kits/archer.ts` (Skill / Circuit Connection), `src/kernel/fribbels/fribbelsKernel.ts` (`unitForm`).

## Sources used
- Text: `node tools/gamedata/lc-text.mjs 23061 <main checkout>/tools/nousr/.gamedata-merged` (path Mage = Erudition, 5 star).
  Archer's Skill text: `kit-text.mjs 1015` ("After using Skill in the "Circuit Connection" state, the current turn does not end").
- Table: `.gamedata-merged/EquipmentSkillConfig.json`, SkillID 23061, Levels 1-5.
- Ability config: `.gamedata-full/Config/ConfigAbility/Equip/Equip44.json`, ability `Ability23061`, modifiers `MEquip_23061_Main`,
  `MEquip_23061_Sub`, `MEquip_23061_Sub_Team`. For the timing of Rin's Skill Point consumption:
  `.gamedata-full/Config/ConfigAbility/Avatar/Avatar_TohsakaRin_00_Ability.json`, `Avatar_TohsakaRin_00_Skill21_Phase02`.
- Fribbels (pin `07459b8`): `vendor/hsr-optimizer/src/lib/conditionals/lightcone/5star/FlickeringStars.ts`;
  `src/data/game_data.json` `lightCones["23061"]`.

Numbers from the table (`ParamList`, 0-based index as the ability's `ReadInfo.Index` uses it; `AbilityProperty`):

| S | [0] CRIT Rate (`CriticalChanceBase`) | [1] Skill DMG (`MDF_PropertyValue`) | [2] SP threshold | [3] LifeTime | [4] DEF ignore (`MDF_TeamDefenceIgnoreRatio`) |
|---|---|---|---|---|---|
| 1 | 0.18 | 0.72 | 4 | 3 | 0.20 |
| 5 | 0.30 | 1.20 | 4 | 3 | 0.36 |

(S2-S4: 0.21/0.84/0.24, 0.24/0.96/0.28, 0.27/1.08/0.32.) Fribbels: `sValuesSkillDmg` and `sValuesDefPen` equal these, CRIT Rate comes
from its `game_data.json` superimpositions (`CriticalChanceBase` 0.18-0.30). Base stats there: HP 846.72, ATK 635.04, DEF 529.2.

My reading of the config, before the code:
- `MEquip_23061_Main` (on the wearer from battle start). `OnListenBpChange`: if the change is negative (`ByCompareParamValue` Less 0),
  the entity is an ally (`TeamLight`) `Avatar` and that entity is `CurrentTurnOwnerEntity`, then `MDF_BPSpendCount += -change`
  (opcodes: negate, add); if count >= param[2] (`GreaterEqual`) and `MDF_BPTriggered` < 1: `AddModifier MEquip_23061_Sub` on the
  wearer with `LifeTime` param[3], then flag = 1. `OnListenTurnEnd` (any unit's turn) clears count and flag. So: gross consumption
  (recoveries never subtract), by the turn's owner only, summed over the turn, at most one trigger per turn; a later trigger
  replaces the Sub (`Stacking` ReplaceByCaster), i.e. refreshes it to 3.
- `MEquip_23061_Sub` (the crown, on the wearer; no `LifeStepImmediately`, so the wearer's turns): `OnBeforeHitAll` with `ByAttackType`
  BPSkill: `Attacker_AllDamageTypeAddedRatio` + param[1] (a DMG% bonus on the wearer's own Skill hits). Its sub-modifier halo
  `MEquip_23061_Sub_Team` (`AllLightTeamWithAllLightTeamUnselectable`, `IsHaloStatus`) gives every ally, the wearer included,
  `Defender_DefenceAddedRatio` = 0 - param[4] on every hit (DEF ignore); the halo is removed `OnDestroy` of the Sub; `Stacking` Replace
  (one halo, "effects of the same type cannot stack").
- Rin's Enhanced Skill (`Skill21_Phase02`, the non-Shadow-Gem branch): `ConditionLoopExecuteTaskList` `ByCompareBP` Greater [floor] ->
  `ModifyTeamBoostPoint` -1, i.e. it consumes one point at a time, each a separate `OnListenBpChange`, and this loop comes before the
  first `DamageByAttackProperty`. The Shadow Gem branch has no Skill Point change. So from 6 Skill Points the 4th point is consumed
  before any hit of that Enhanced Skill, and the crown is up for all of its hits.

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | Superimposition values | Table above (EquipmentSkillConfig 23061 L1-L5). | `flickeringStars.ts:45-48` (constants only feed the range guard at `:61-63`); the damage numbers come from Fribbels' `sValuesSkillDmg` / `sValuesDefPen`, which equal the table. `archerRinCones.integration.test.ts:138-155` pins the S1 and S5 DEF multiplier to 20% / 36% and the S5/S1 Skill boost ratio to 1.20/0.72. | right | Info | - |
| 2 | CRIT Rate +18% (S5 30%), always on | `AbilityProperty` `CriticalChanceBase` 0.18. | Not in the module; Fribbels adds it from `game_data.json` superimpositions (header `:12`). Probe F1: CR identical with the crown on and off (no double count). | right | Info | - |
| 3 | Trigger: who and what counts | `OnListenBpChange`, change < 0, `TeamLight` + `Avatar`, entity = `CurrentTurnOwnerEntity`; only negative changes add, so recoveries in the same turn do not offset. | `:71-75`: `delta < 0`, `by === activeTurn.unit`, `by` a battle member; `:81` adds `-delta` (gross). Tests `flickeringStars.test.ts:119-153` (2+2 by the owner, 3 alone, credited to a non-owner, the wearer's own). | right | Info | - |
| 4 | Tally per turn, once per turn, threshold >= 4 | `OnListenTurnEnd` (any turn) clears count and flag; `GreaterEqual` param[2]. | `:76-80` resets when a new `activeTurn.serial` is seen (equivalent to a reset at every turn end, since only the owner's spending in a turn counts); `:82` `consumed < 4 - 1e-9` (exactly 4 triggers, F15). Tests `:119`, `:131`. | right | Info | - |
| 5 | Refresh by a later trigger | `Stacking` ReplaceByCaster: a new crown replaces the old (3 turns again). | `:84` `modifiers.apply` replaces the entry with `turnsLeft` 3. Computed (probe P2b): m triggers every turn, crown never drops, `turnsLeft` 2 at the end (3 after m's refresh, minus w's turn end). No repo test covers a refresh. | right; untested | Low | - |
| 6 | Crown timing within the triggering action (FS1) | The Sub is added synchronously in `OnListenBpChange`; `OnBeforeHitAll` is checked per hit. Rin's Enhanced Skill consumes its points one by one before its first `DamageByAttackProperty` (`Skill21_Phase02`), so the crown (Skill DMG and DEF ignore) applies to that same Enhanced Skill. Archer's Skill cost is paid at Skill use, so his 2nd Skill in Circuit Connection is already crowned. | `:84` applies at the change; the engine changes Skill Points before the hit (`rinTohsaka.ts:222-233`, `archer.ts:248-252`). Computed (probe P3, real Rin kit, fake kernel): Enhanced Skill from 6 SP (consumes 4) is priced with `radiantCrown: true`, from 5 SP (consumes 3) with false. Integration test `:188` (crown from Archer's Skill 2). | right (supported by the config) | Info | Proposed as a confirmation (high impact if wrong, since Rin's Enhanced Skill is the cone's main beneficiary): Rin's Enhanced Skill consuming 4 SP vs one consuming 3 SP, same other buffs: is the first AoE hit (the 90% part) about x1.46 x the 20% DEF factor of the other? Or simply: does the crown icon appear before the damage numbers of that Enhanced Skill? |
| 7 | Duration: 3 of the wearer's turns (FS2) | `LifeTime` param[3] on the wearer, no `LifeStepImmediately`: counts the wearer's turn ends; a crown added during the wearer's own turn does not lose a turn at that turn's end (the game's usual rule for modifiers without `LifeStepImmediately`; inferred). | `:84` `{ turns: 3, tick: 'turnEnd' }`; the engine skips the application turn (`modifiers.ts:192-194`, `countApplicationTurn` false). Computed (probe P1): gained in the wearer's own turn, present at the ends of that turn and the next 3, gone at the 4th. Gained in another unit's turn: the next 3 wearer turns (test `:157-166`). The own-turn case, the one Rin's Enhanced Skill produces, has no repo test (mutation M8 survived). | right (inferred); own-turn case untested | Low | FS2 as written, specified for Rin: crown gained by her own Enhanced Skill; count her following turns until the icon is gone (expected: still there during her 3rd following turn, gone after it ends). |
| 8 | Skill DMG +72% on the wearer's Skill hits | `Attacker_AllDamageTypeAddedRatio` (additive DMG% bucket) under `ByAttackType` BPSkill, on the wearer only. | `attackerState` `:88` -> Fribbels `BOOST` on `DamageTag.SKILL` (same bucket). Rin's Skill and Enhanced Skill are her SKILL hit. Computed (probe F1, real kernel, 1-5 enemies): Rin's Enhanced Skill per-unit ratio crown on/off 1.633720 (DEF part 1.119792 x her boost share), Basic ATK 1.119792 (DEF only). Integration test `:147-155`. | right | Info | - |
| 9 | DEF ignore 20% for every ally, wearer included | Halo `MEquip_23061_Sub_Team` on all allies, `Defender_DefenceAddedRatio` -param[4]. | `teammateState` `:89` -> Fribbels `precomputeMutualEffectsContainer` `DEF_PEN` `FullTeam`, which the kernel also applies to the wearer's own hits. Computed (probe F1): teammate Archer's Skill ratio 1.119791667 = 100/((L+20)x0.8+100) / (100/((L+20)+100)) exactly at 1, 2, 3, 4 and 5 enemies (no Fribbels override, F1). Integration test `:138-145`. | right | Info | - |
| 10 | Wearer downed | A dead wearer's modifiers go, and the halo with the Sub (`OnDestroy`). | `holds()` `:65` checks `downed`; the trigger `:82` ignores a downed wearer. The engine also drops every modifier of a downed unit (`removeDownedFromTimeline` -> `timeline.removeUnit` -> `modifiers.removeAllOn`), so the `downed` test in `holds()` is redundant (mutation M7 equivalent). Tests `:170-186`. | right | Info | - |
| 11 | Memosprites / summons | `EntityTypeMask` Avatar: a servant's consumption never counts. | `:75` requires `by` to be a battle member (memosprites are not members). No test. | right; untested | Info | - |
| 12 | Rin's Joint ATK (an Insert) inside Archer's Circuit Connection turn | Not settled by the data read: whether an Insert ability fires `OnListenTurnEnd` (clearing the tally) or changes `CurrentTurnOwnerEntity` while it runs. Recoveries never count, so it matters only through a reset. | The module keeps Archer's tally across the Joint (same `activeTurn.serial`). Case that differs: Archer from 5 SP, Skill 1 (5 -> 3, the Joint triggers, +4 -> 7), Skill 2 (-> 5): the module crowns at Skill 2 (2 + 2); with a reset at the Insert the crown would come at Skill 3. When the crown is already up from an earlier turn there is no difference. | unverified | Low | Archer with 5 SP, Rin holding no crown: Skill 1, Joint ATK, Skill 2. Does the Radiant Crown icon appear on Rin after Skill 2 (module) or only after Skill 3? |
| 13 | Ultimates and other actions outside a turn | Requires the consumer to be `CurrentTurnOwnerEntity`; what the game uses as turn owner during an Ultimate between turns is not in the data. | `:74` drops a consumption with no `activeTurn` or by a non-owner. No Skill-Point-consuming Ultimate in the current kits, so no effect today. | unverified (moot today) | Info | - |
| 14 | Sparxie's Thrill offset counts (FS3) | Sparxie's text says consuming Thrill "is considered as consuming Skill Points"; whether that fires `OnListenBpChange` for this cone is not in the cone's data. | `battle.ts:689-694` emits `skillPointsChanged` with `delta -n`, so the module counts it (header `:38-39`). Not relevant to the Archer / Rin team. | unverified | Low | FS3 as written (Sparxie + a Flickering Stars wearer, a turn paying 4 from Thrill). |
| 15 | "Effects of the same type cannot stack" | `MEquip_23061_Sub_Team` `Stacking` Replace: one halo across wearers. | NOT MODELLED for two wearers (header `:41-42`): each wearer's switch is given on its own, so two crowned wearers would give 2 x DEF ignore. Needs two copies of the cone in one team. | right (declared gap) | Info | - |
| 16 | Superimposition guard and registration | S1-S5 only (`MaxRank` 5). | `:61-63` throws outside 1-5 (test `:185`); registered in `EQUIPMENT` and exported (`index.ts:43, 122, 126`). | right | Info | - |
| 17 | Test coverage of the main use | The cone's main path is Rin's own Enhanced Skill consuming >= 4 (7-SP cap from her trace). | The unit tests use a synthetic kit; the integration test covers Archer's Circuit turn, not Rin's Enhanced Skill trigger. Probe P3 shows the module handles it; a repo test (6 SP -> crown on that Enhanced Skill, 5 SP -> none) would pin it. | right; untested | Low | - |

Header check: the header's citations (config file, ability and modifier names, param indices, listener conditions, Fribbels switch and
containers) agree with what I read; its IN-GAME CHECK list (FS1-FS3) and NOT MODELLED item are the readings the text leaves open, plus
item 12 above, which the header does not mention.

## Probes (Computed; scratch folder outside the repo, not committed)
- P1-P3: a vitest file run with a scratch config (`npx vitest run --root <scratch> --config <scratch>/vitest.config.mjs`), importing
  the repo's `Battle`, `FlickeringStars` and `RinTohsaka` with the fake kernel.
  - P1 (wearer triggers in its own turn once): crown at the wearer's turn ends `[true, true, true, true, false, false]`.
  - P2a (triggered once in m's turn): `[true, true, true, false, ...]`; P2b (m triggers every turn): always true, `turnsLeft` 2.
  - P3 (Rin alone, 20 Gem at start, Enhanced Skill): from 6 SP `enhancedSkillSpConsumed: 4`, `radiantCrown: true`; from 5 SP 3,
    false.
- F1: the real kernel (`FribbelsKernel`) at 1-5 enemies: Archer's Skill with Rin's crown as teammate, ratio 1.119791667 = the 20% DEF
  formula exactly at every count; Rin's Enhanced Skill ratio 1.633720 and Basic ATK 1.119791667 at every count; CR unchanged by
  the switch.

## Mutations (`npx vitest run src/equipment/flickeringStars.test.ts --maxWorkers=2`, file restored with `git checkout` after each; `git -C tools/nousr status` clean at the end)

| # | Mutation (`flickeringStars.ts`) | Result |
|---|---|---|
| M1 | `THRESHOLD = 5` | caught (4 failed) |
| M2 | drop the turn-owner check (`change.by !== active.unit`) | caught (1 failed) |
| M3 | `TURNS = 2` | caught (1 failed) |
| M4 | no per-turn reset of the tally (`consumed = 0` removed) | caught (1 failed) |
| M5 | `teammateState` always `radiantCrown: false` | caught (2 failed) |
| M6 | count gains too (`delta === 0` filter instead of `delta < 0`) | caught (4 failed) |
| M7 | `holds()` ignores `downed` | survived: equivalent (the engine removes a downed unit's modifiers, item 10) |
| M8 | `countApplicationTurn: true` on the crown | survived: no test triggers the crown in the wearer's own turn and counts its duration (item 7) |

Mutations caught: **6/8** (6/7 excluding the equivalent M7).

Suggested test additions: the crown gained in the wearer's own turn lasts that turn plus 3 (kills M8); a refresh by a second trigger
resets the count to 3; Rin's Enhanced Skill from 6 SP crowned, from 5 SP not (real kit, fake kernel is enough).

## Summary
- Counts: High 0, Medium 0, Low 5 (items 5, 7, 12, 14, 17), Info 12. No wrong item: every value and rule I read from the table and the
  config is what the module does, and the parity with Fribbels is exact at 1-5 enemies.
- The Low items are three test gaps (refresh, own-turn duration, Rin's own trigger) and two unverified readings (Rin's Joint ATK inside
  Archer's turn resetting the tally, Thrill counting).
- In-game checks proposed for the test plan:
  1. (item 6, confirms FS1) Rin's Enhanced Skill consuming 4 SP vs 3 SP with the same other buffs: the first AoE hit should be about
     x1.46 x the 20% DEF factor higher with 4 (or: the crown icon is up before that Enhanced Skill's damage numbers).
  2. (item 7, FS2) Crown gained by Rin's own Enhanced Skill: it should still show during her 3rd following turn and be gone after it.
  3. (item 12, new) Archer from 5 SP, Rin without the crown: Skill 1, Joint ATK, Skill 2: does the crown appear after Skill 2 or only
     after Skill 3?

## Resolution (author, 2026-12-08, after this review was written)

| # | Action | Test |
|---|---|---|
| 5 | **Test added**: a later turn reaching 4 refreshes it to 3 turns. | catches "no refresh while up" (N5) |
| 7 | **Test added**: gained in the wearer's own turn, it lasts to the end of its 3rd turn after. | catches the review's M8 (N4) |
| 12 | Recorded as assumption **FS4** (a Joint ATK inside Archer's turn does not end the turn, so the tally runs on), with the review's proposed check. | - |
| 14 | Kept as FS3 (no account team pairs Sparxie with the cone). | - |
| 17 | **Real-kernel test added**: Rin's own Enhanced Skill from 6 Skill Points (4 consumed) has Radiant Crown on every hit; from 5 (3) it has none. | catches threshold 4 -> 5 and 4 -> 3 (N6, N7) |
| 6 | FS1 kept; the review's proposed Enhanced Skill check added to its row. | - |

Mutations on the new tests 4/4 (N4-N7).
