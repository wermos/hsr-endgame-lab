# Independent review: Cerydra (1412), The Forever Victual (22005), AttackerState.extraHits, Battle.waiveSkillPointCost

Reviewer: fresh agent, 2026-12-11. Read-only review of NouSR commit `e598e99` (branch `kit-cerydra`, worktree
`.work/wt-nousr-kit-cerydra`). I formed the reading from the game text and data first (tables, then
`Avatar_Cerydra_00_Ability.json`, then `MCommon_Windfury`), and wrote it down before opening the kit. I did not read the
author's ledger rows, assumptions entries, `STATUS-kit-cerydra.md`, `DESIGN.md` or `docs/in-game-checks.md` entries. Disclosure:
`git show e598e99 -- <files>` also printed the commit message. That happened after my reading was written down and while I was
listing the diff.

Sources used:
- Text: `node tools/gamedata/kit-text.mjs 1412 .gamedata-merged`, `lc-text.mjs 22005`, `kit-text.mjs 1408` (Phainon, for the interplay).
- Tables (`.gamedata-merged`): `AvatarSkillConfig` 141201-141207, `AvatarRankConfig` 141201-141206, `AvatarSkillTreeConfig` 1412001-1412210,
  `AvatarPromotionConfig` 1412, `EquipmentSkillConfig` 22005.
- Ability config (`.gamedata-full/Config`): `ConfigAbility/Avatar/Avatar_Cerydra_00_Ability.json` (every ability, global modifier and
  template), `ConfigCharacter/Avatar/Avatar_Cerydra_00_Config.json` (the DynamicValues hash to parameter map, the skill list),
  `ConfigGlobalModifier/GlobalModifier_Common_Specific.json` `MCommon_Windfury` (Coup de Main), `ConfigCharacter/Avatar/Avatar_Phainon_00_Config.json`
  (skill types and targets), `ConfigAbility/Equip/Equip35.json` `Ability22005`.
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1400/Cerydra.ts`, `lightcone/4star/TheForeverVictual.ts`.
- Code read: `src/kits/cerydra.ts`, `src/equipment/theForeverVictual.ts`, the diff to `src/battle/battle.ts` and `src/kits/kit.ts`, `src/levels/levels.ts`,
  `src/levels/resolve.ts` (and `f573e3a` on `acct-integration`, SCAN-BASE), the relevant parts of `src/kits/phainon.ts`, `src/engine/modifiers.ts` `tick`,
  the tests `cerydra.test.ts`, `cerydra.integration.test.ts`, `theForeverVictual.test.ts`.

Numbers from the tables and the config's hash map:
- Basic 141201: Lv6 1.0 / Lv7 1.1 (E3), SPBase 20, BP +1, stance [30,0,0].
- Skill 141202 (BPSkill, SPBase 30, BP -1). Params [Peerage Skill CRIT DMG, Charge per Skill, cap, Peerage threshold, Peerage RES PEN]:
  Lv10 [0.72, 1, 8, 6, 0.10], Lv12 [0.792, 1, 8, 6, 0.104].
- Ultimate 141203 (Ultra, SPNeed 130, SPBase 5, stance [0,60,0]): Lv10 [2.4, 2], Lv12 [2.592, 2]. Damage multiple = param 0 + Rank04 (additive opcode).
- Talent 141204: [Charge per holder Basic/Skill, ATK share, Additional DMG multiple, trigger count]: Lv10 [1, 0.24, 0.6, 20], Lv12 [1, 0.252, 0.66, 20].
- B1 1412101 [2000, 100, 0.18, 3.6]. B2 1412102 [CRIT Rate 1, Charge 1]. B3 1412103 [energy 5, SPD 20, turns 3].
- E1 [0.16, 0.20, energy 2]. E2 [0.4 holder, 1.6 self]. E3 Basic +1 / Skill +2. E4 [2.4]. E5 Ultimate +2 / Talent +2. E6 [RES PEN 0.2, Additional +3].
- Promotion 6: ATK 287.232 + 4.224/level, SPD 99, CRIT 5% / 50%. Energy 130.
- The Forever Victual: `AbilityProperty AttackAddedRatio` 0.16-0.32; per stack 0.08-0.16, MaxLayer 3, no LifeTime.

My reading of the mechanics from the data (before the code):
- Merit is `MAvatar_Cerydra_00_Skill02_Target` (`RetainGlobalLatest`: one holder); its `OnDestroy` sets her Charge to 0, so a new target
  starts at 0 + 1. Merit's `OnBeforeSkillUse` gives +1 Charge for the holder's Basic ATK or Skill only while `MDF_Windfury_Flag_Sum` is
  0 (the Coup de Main flag).
- At 6 Charge: from her Skill, `Template_ReachPromotionRank01` runs inside the Skill. From any other Charge (holder's action, Vidi,
  her Ultimate), the passive's `OnDynamicValueChange` queues `TurnInsertAbility Skill02_InsertRank01` (priority AvatarBuffOthers),
  so Peerage comes after the action that reached 6.
- Peerage (`..._Target_Lv2`): `OnBeforeHitAll` with `ByAttackType BPSkill` raises `Attacker_CriticalDamage` AND
  `Attacker_AllDamageTypePenetrate`. Both are Skill-DMG only, while the text reads the RES PEN as general. It adds `MCommon_Windfury`
  (`_ReplaySkill` 1) and dispels STAT_CTRL. When Windfury is removed: Charge = Charge - 6 (+ a DV with no readable default), back to Merit.
- `MCommon_Windfury`: `OnBeforeSkillCost` marks an enemy-aimed Skill (`ByTargetListIntersects` skill targets vs `ModifierOwnerAllEnemy`)
  and sets `Windfury_Flag` 1. `OnAfterSkillUse` queues `TurnInsertAction` (priority Windfury) of the same skill index on
  `ModifierOwnerSkillTargetEntityList`, with `MCommon_Windfury_SkillNoNeed` (no SP). `OnInsertActionFinish` clears the flag.
- Additional DMG: `MAvatar_Cerydra_00_Pursued` on the holder, `OnAfterAttack` (any attack of the holder), if
  `DV_PursuedDamage_LimitCount` >= 1: one hit on a random target of `AttackTargetList`, multiple `26893279` (+ `445641586` at E6,
  additive: 0.6 + 3.0), `AttackType Pursued`, count - 1. The count is set to 20 only in `Skill03_Phase02`.
- Ultimate: sets the count to 20, then `Retarget`: an existing holder (limbo included), else `LightTeamLeftWithoutServant`
  (leftmost slot, no caster filter), else a random living ally gets Merit. Then +2 Charge, then the damage.
- Talent ATK: `PromotionRank_CleanAttack` = her `Attack` - `AttackConvert` (>= 0) x 0.24, stacked as `AttackConvert` on the holder,
  recomputed on her `AttackAddedRatio` / `AttackDelta` change.
- B1: floor((Attack - AttackConvert - 2000) / 100) x 0.18, cap 3.6, as `CriticalDamageConvert`. B2: `CriticalChanceBase` +1. B2's
  Charge: `MAvatar_Cerydra_00_PointB2` on the holder, `OnBeforeSkillUse` Ultra, Charge < 8: +1, then `DV_Rank02_Effcet` 0 (once per battle).
- B3: on her Skill, `SpeedDelta` +20 on `Caster | AbilityTargetEntity`, LifeTime 3, Stacking Refresh, no `LifeStepImmediately`.
  On the holder's Basic/Skill (`OnBeforeSkillUse`, no Windfury test): `ModifySPNew AddValue` 5 to her (ERR-scaled).
- E1: `Defender_DefenceAddedRatio` -0.16 on every holder hit, a further -0.20 on BPSkill hits in Peerage. Her Skill gives the target
  `FixedAddValue` 2 energy. E2 / E6 self parts need a holder other than herself.
- Technique: `OnEnterBattle` `TurnInsertAction ControlSkill02` on the team leader (`MarkTeamLeader`), `BPNeed` x0. It is a full Skill:
  30 energy (AddRatio 1), Merit, Charge, B3, E1.
- Phainon: Skill02 EnemySelect (Coup de Main copies it), Skill11 Ferry (Normal: Charge, B3 energy), Skill21 Soulscorch Edict (Skill,
  target Caster: no Coup de Main, Charge), Skill22 Stardeath Verdict (Skill, target AllEnemy: Coup de Main copies it), Skill03 Ultra
  (Vidi). Khaslana's Counter and final hit are attacks (`OnAfterAttack`), so the Additional DMG follows them.

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | Basic ATK | 141201 Lv6 1.0 / Lv7 1.1 (E3), +20 energy, +1 SP, stance 30. | `cerydra.ts:321-329`, `cerydraScalings` `:115`. | right | Info | - |
| 2 | Skill: Merit, Charge, cap, immediate Peerage | `Skill02_Others_Phase02`: Merit if new (old Merit's `OnDestroy` sets Charge to 0), `MaxPointHandle` +1 capped at 8, `ReachPromotionRank01` at once when Charge >= 6 - 1 before the add. +30 energy (AddRatio 1). | `useSkill` `:197-212`, `giveMerit` / `dropMerit` `:168-180`. | right | Info | - |
| 3 | Peerage numbers and scope | Lv2 `OnBeforeHitAll` `ByAttackType BPSkill`: CRIT DMG 147328743 (0.72 / 0.792) and RES PEN -663175929 (0.10 / 0.104), both for Skill DMG only. | Fribbels `peerage` (Skill tag for both) `:388`, level deltas `:306-309`. | right (the data settles the text's ambiguity on RES PEN) | Info | - |
| 4 | Ultimate | 2.4 / 2.592 + Rank04 2.4 (additive), +2 Charge, +5 energy (SPBase 5), stance 60 each (Fribbels 20), count reset to 20. | `:338-349`, `:140`. | right | Info | - |
| 5 | Ultimate with no holder: when Merit arrives | `Skill03_Phase02` runs `Retarget` / `AddModifier` Merit BEFORE `DamageByAttackProperty`. So the Ultimate's own hit already has "Cerydra's DMG +160% while a teammate has Merit" (E2) and E6's +20% RES PEN. | Merit is given in her `actionUsed` listener after the Ultimate resolved (`:264-269`). Probe P1 (Computed): the Ultimate's request carries `e2DmgBoost: false`, and the next request (after Merit) `true`. | wrong | Low (E2+ or E6 only, and only when nobody holds Merit: the holder was downed, or no Skill or Technique came first) | Part of CE-IG5 (needs E2): with no holder, does her Ultimate's damage already include E2? |
| 6 | Ultimate with no holder: which member | `LightTeamLeftWithoutServant`, `MaxNumber` 1, no caster filter: the leftmost slot, herself included when she is first. Text: "the first character in the current team". | `firstOther` excludes her (`:195`). Probe P2 (Computed): with Cerydra first, Merit goes to the second member. | wrong when Cerydra is in slot 1, right otherwise (and modelling self-Merit is NOT MODELLED anyway) | Low | CE-IG5 as written ("which member gets it when she is first"). |
| 7 | Peerage timing from the holder's own action, Vidi, her Ultimate | Data: queued `TurnInsertAbility Skill02_InsertRank01` after the action (no turn, energy or SP). | Charge is added after the action resolves and Peerage is set at the end of the listener (`:279-292`), or after the Ultimate (`:269`). The action that reached 6 does not trigger Coup de Main. | right | Info | - |
| 8 | Charge on the Skill that triggers Coup de Main | Merit gives Charge at `OnBeforeSkillUse` only while `Windfury_Flag` is 0. `MCommon_Windfury` sets the flag at `OnBeforeSkillCost` of the original Skill and clears it at `OnInsertActionFinish` of the copy. If Cost precedes Use, the original gives no Charge; if Use precedes Cost, it gives +1 and only the copy is blocked. The data does not order the two events. | No Charge for the original or the copy (`:281`). Probe P4 (Computed): Coup de Main from 6 Charge leaves 0, from 8 leaves 2. | unverified | Medium (if the original gains 1, every Peerage cycle starts one Charge ahead: about 1 Coup de Main per 5 holder actions instead of 6) | New: holder at exactly 6 Charge (Peerage) uses a Skill on enemies and nothing else adds Charge. After Coup de Main, is Cerydra's Charge 0 or 1? |
| 9 | Coup de Main: trigger, copy, SP | Trigger: skill type Skill aimed at enemies (`_IsAimEnemySkill`). Copy: `TurnInsertAction`, priority Windfury, same skill index, same targets, SP waived (`SkillNoNeed`). Peerage ends when Windfury is removed after the copy. | `coup` = kind 'skill' && `enemiesHit` non-empty (`:278`). The copy runs at once inside her `actionUsed` listener (`:237-254`) under `waiveSkillPointCost(1)`. Same outcome for Phainon's Skill02 / Skill21 / Skill22. The copy comes before inserted actions that the original queued, and before later `actionUsed` listeners of the original (the header's approximation). | right (approximation documented) | Info | CE-IG1 as written. |
| 10 | Coup de Main copy of Stardeath Verdict with no Scourge left | The copy is a forced auto-cast by skill index. No usability test is visible in Windfury, and it is still an attack: Additional DMG, Khaslana's heal, Vici +5. | Skipped when Phainon's `canUse` is false (`scourge >= 1`, `:247`; `phainon.ts:724`). The original usually spends all Scourge, so the copy is usually skipped. | unverified | Low (the copy deals 0 from Scourge; the missing parts are one 66% ATK Additional DMG, a heal and 5 energy) | New: in Peerage, Khaslana uses Stardeath Verdict with exactly 4 Scourge. Is it cast a second time (animation, a second Additional DMG number)? |
| 11 | Additional DMG | `Pursued` `OnAfterAttack` of the holder (follow-ups, Counter and final hit included), random target in `AttackTargetList`, 0.6 / 0.66 (+3.0 at E6, additive), on her stats (her E2, CRIT, B1, E6 apply), count 20, reset by the Ultimate. | `additional` `:215-234`, `additionalScaling` `:141`, `extraHits` `:374`. Triggers on every holder action with `enemiesHit` (Phainon's Counter is a `followUp` action, his final hit an `ultimate` action). | right | Info | CE-IG4 as written. |
| 12 | Additional DMG count before her first Ultimate | The count (`33837155`) is set only in the Ultimate. Its default sits in an unreadable "None" DynamicValue, like `DV_Rank02_Effcet`, which must start at 1 for Vidi to work at all. So a default of 20 is the coherent reading. | Starts at 20 (`:153`). | unverified | Info | CE-IG3 as written. |
| 13 | Talent ATK share | Her `Attack` - `AttackConvert`, x 0.24 (0.252), as `AttackConvert` on the holder, recomputed live. | `combatStats(me).ATK`, refreshed at every turn start, on her actions and on the holder's actions (`:164-166`, `:298`). Injected `UNCONVERTIBLE_ATK` plus the level delta (`:304-305`). | right in practice (she has no converted ATK of her own in any modelled team; refreshes can lag a mid-turn change by one action) | Info | - |
| 14 | B1 Veni | floor((ATK - AttackConvert - 2000) / 100) x 18%, cap 360%. | Fribbels `atkToCd` (same floor, convertible ATK) `:369`. | right | Info | - |
| 15 | B2 Vidi | Holder's skill use of type Ultra, Charge < 8, once per battle. | Any holder action of kind 'ultimate' (`:283-286`): Khaslana's final hit counts if Vidi did not fire at the transformation (e.g. Charge was 8 then). Whether the final hit (an inserted `Skill31` ability) is an Ultra skill use is not in the data. | unverified (edge case) | Low | - |
| 16 | B3 Vici | SPD +20 on her and the target for 3 turns, Refresh. The turn it is applied in does not count (no `LifeStepImmediately`; engine `modifiers.ts:193`). Energy +5 (ERR-scaled `AddValue`) on each holder Basic/Skill, the copy included. | `:205-209`, `:280`. Probe P3 (Computed): 5 x 1.194 = 5.97 with 19.4% ERR. | right | Info | - |
| 17 | Vici energy's ERR scaling is untested | - | Every test member has `energyRegen: 0`. Mutation M6 (`{ fixed: true }`) survived. | test gap | Low | - |
| 18 | E1 | DEF -16% on every holder hit, a further -20% on Skill hits in Peerage, +2 `FixedAddValue` energy to the Skill's target. | Fribbels `e1DefPen` with `peerage`; `gainEnergy(ally, 2, { fixed: true })` `:210`. | right | Info | - |
| 19 | E2 / E6 | Holder +40% DMG; her +160% and +20% RES PEN while a teammate (not herself) holds Merit. E6 holder +20% RES PEN on all damage. | `:370-372`, `:392-393`. | right | Info | - |
| 20 | Technique | A free full Skill on the overworld leader at battle entry (an insert, not a turn). | `insertAtBattleStart` + `waiveSkillPointCost(1)` on the first other member (`:398-405`). | right (the leader is a scenario setting NouSR lacks) | Info | CE-IG6 as written. |
| 21 | Ability levels and SCAN-BASE | Bonuses from `AvatarRankConfig`: 141203 Basic +1 / Skill +2, 141205 Ultimate +2 / Talent +2. `data/levels/1412.json` `eidolon_levels` matches, and its rows match `AvatarSkillConfig`. | Ratios for Basic, Ultimate and Additional, with E4 +2.4 and E6 +3.0 left unscaled (correct: they add to the scaled param). Deltas for the Peerage CRIT DMG / RES PEN and the ATK share. Eidolon thresholds in `cerydraScalings` match (E3 Basic/Skill, E5 Ult/Talent). The kit reads `LevelView` totals only. At `e598e99` itself `levelsFromScan` still reads scan levels as totals; `f573e3a` on `acct-integration` adds `maxAbilityLevel - tree_max` from this table, which is right for 1412. | right, consistent with SCAN-BASE | Info | - |
| 22 | Phainon interplay | Her Skill targets him (+1 Coreflame). E1's 2 energy is "Energy Regeneration from a teammate's ability" (Bide, +1 Coreflame). His Skill copied in Peerage (+2 Coreflame each, one SP). Khaslana keeps Merit: Ferry gives Charge and Vici energy, Edict (target Caster) is not copied, Verdict (AllEnemy) is. Additional DMG follows the Counter and the final hit. Vidi on his transformation. | `targetAlly` `:199`; Phainon's `watchAllyAbilities` handles the Coreflame; the copy path calls his kit's action `:238-248`; tests `cerydra.test.ts:567-620`. | right | Info | CE-IG2, CE-IG4 as written. |
| 23 | The Forever Victual | Base ATK% from `AbilityProperty`. +8% (S1) per Skill `OnAfterSkillUse`, max 3, no LifeTime. The Technique's Skill is a Skill-type insert, so it counts. | `theForeverVictual.ts:30-41`: `atkStacks` from the wearer's 'skill' actions, cap 3. | right | Info | TFV-1 as written. |
| 24 | `Battle.waiveSkillPointCost` | - | `battle.ts:715-730` (diff): a nested call sets the waived amount rather than adding to it. While the body runs, `skillPoints` reads +1. A point the copy does not spend (Khaslana's Verdict costs no SP) stays visible to anything inside the copy that reads `skillPoints`. No kit in the current teams does that. | right for its use | Info | - |
| 25 | `AttackerState.extraHits` | - | Merged first into the attacker's own request, `extraHitIndex` / `collectExtraHits` include it, ids checked unique (`battle.ts` diff). | right | Info | - |
| 26 | Not modelled | Self-Merit (her Skill may target herself, `FriendSelect`), Peerage's CC dispel, Cyrene's effect for her. | All stop the run or are documented in the header (`:78-81`). | right as documented | Info | - |

## Mutations and probes

Mutation spot-check, 7/8 caught. Run on a scratch copy (src copied, `node_modules` / `vendor` linked); the worktree was not edited. Tests:
`cerydra.test.ts`, `theForeverVictual.test.ts`, `cerydra.integration.test.ts` (40 pass unmutated).
- M1 E6 Additional +300% to +240%: caught. M2 the Peerage original Skill gains Charge: caught. M3 Vici 3 turns to 2: caught.
- M4 the Ultimate's Merit may go to herself: caught. M5 the Ultimate does not reset the Additional count: caught.
- M6 Vici energy not ERR-scaled (`fixed: true`): **survived** (finding 17). M7 the Coup de Main copy costs a Skill Point: caught.
- M8 The Forever Victual uncapped: caught.

Probes (scratch test on the kit's own fake-kernel harness; Computed, re-runnable):
- P1: E2, no holder, her Ultimate. Its request has `e2DmgBoost: false`, and Merit is on 'dps' after it (finding 5).
- P2: Cerydra first in the party, no holder, her Ultimate. Merit goes to the second member (finding 6).
- P3: 19.4% ERR. Vici gives 5.97 energy (finding 16).
- P4: Coup de Main from 6 Charge leaves 0, from 8 leaves 2 (finding 8).

Read from code (not probed): findings 9, 10, 13, 15, 21 to 25.

## Summary

Counts: High 0, Medium 1, Low 5, Info 20 (26 findings).
- Medium: 8 (does the Skill that triggers Coup de Main give Charge; the data leaves the order of `OnBeforeSkillCost` and `OnBeforeSkillUse` open).
- Low: 5 (her Ultimate's own hit misses E2 / E6 when it grants Merit), 6 (the Ultimate's Merit goes to the leftmost slot, herself included),
  10 (a Coup de Main copy of a Scourge-less Stardeath Verdict is skipped), 15 (Vidi on Khaslana's final hit), 17 (Vici's ERR scaling untested).
- The kit follows the data closely on everything that drives the Phainon team: Charge, promotion timing, Coup de Main targeting by aim,
  Skill-only Peerage RES PEN, the additive E4 / E6 terms, the ERR rules, the B3 duration and the level handling (consistent with SCAN-BASE).

Proposed in-game checks for the test plan:
- CE-R1 (finding 8): give a holder exactly 6 Charge (Peerage) and have it use a Skill on enemies, with nothing else adding Charge.
  Read Cerydra's Charge after Coup de Main: 0 (kit) or 1.
- CE-R2 (finding 10): in Peerage, Khaslana uses Stardeath Verdict with exactly 4 Scourge. Is it cast a second time (a second
  animation, a second Additional DMG number)?
- Extend CE-IG5 (findings 5, 6): with nobody holding Merit, does her Ultimate's damage already carry E2's +160% (needs E2)? With
  Cerydra in slot 1, does she take Merit herself?
