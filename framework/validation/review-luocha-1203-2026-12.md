# Independent review: Luocha (1203) kit, Quid Pro Quo (21021), Perfect Timing (21014), Passerby of Wandering Cloud (101)

Reviewer: fresh agent, 2026-12-11. Read-only review of NouSR branch `kit-luocha`, commit `9179206` (its worktree in `.work/`).
I formed the reading from the game text and data first (written down before opening the kit) and did not read the author's ledger,
assumptions, status file, `docs/in-game-checks.md` / DESIGN.md additions or commit messages. The kit's own header (with its
`IN-GAME CHECK` notes) was read as part of the code.

Context given (not the author's notes): ability levels come in as true in-game levels (the SCAN-BASE fix is central, in
`levelsFromScan`); a separate branch adds an engine event for ability uses and debuffs outside ally actions (`AbilityUse` /
`techniqueEntry`).

Sources used:
- Text: `node tools/gamedata/kit-text.mjs 1203 .gamedata-merged`; `lc-text.mjs 21021`, `lc-text.mjs 21014`, `lc-text.mjs --set 101`.
- Tables: `.gamedata/AvatarConfig.json` (1203), `AvatarPromotionConfig.json` (promotion 6), `AvatarRankConfig.json` (120301-120306),
  `AvatarSkillTreeConfig.json` (1203101-1203103), `EquipmentSkillConfig.json` (21014), `RelicSetSkillConfig.json` (101),
  `.gamedata-full/ExcelOutput/RelicSubAffixConfig.json` (Effect RES property). Level rows: `tools/gamedata/level-tables.mjs 1203`
  regenerated into a scratch folder.
- Ability configs (`.gamedata-full/Config/ConfigAbility/`): `Avatar/Avatar_Luocha_00_Ability.json` (all 12 abilities and 8 global
  modifiers), `Equip/EquipmemtAbility.json` (`Ability21021`, `Ability21014`), `Equip/RelicAbility.json` (`Ability51011`); also the older
  root copies `EquipmemtAbility.json` / `RelicAbility.json` (finding 22).
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1200/Luocha.ts`, `lightcone/4star/PerfectTiming.ts`,
  `lightcone/4star/QuidProQuo.ts` (empty), `sets/relics/PasserbyOfWanderingCloud.ts`.

Numbers from the tables (max traces; E0 levels and the eidolon level bumps):
- Base at L80 / promotion 6: ATK 350.064 + 5.148 x 79, HP 592.416 + 8.712 x 79, DEF 168.3 + 2.475 x 79, SPD 101, aggro 100, Priest
  (Abundance), Imaginary, energy 100. Minor traces: ATK +28%, HP +18%, DEF +12.5%.
- Basic 120301 Lv6 = 1.00 (Lv7 1.10), 3 hits split 0.3 / 0.3 / 0.4, toughness 30, energy 20, +1 SP.
- Skill 120302 Lv10 = [0.60, 800, 0.5, 2] (Lv12 [0.64, 890, ...]): heal share, flat, auto threshold, auto cooldown. Energy 30, -1 SP.
- Ultimate 120303 Lv10 = [2.00, 1] (Lv12 2.16): multiple, buffs dispelled. Toughness 60 on all, energy +5, cost 100.
- Talent 120304 Lv10 = [2, 0.18, 2, 240] (Lv12 [2, 0.192, 2, 267]): flowers, heal share, Zone turns, flat.
- Traces: B1 Cleansing Revival [1] (debuffs dispelled), B2 Sanctified [0.07, 93], B3 Through the Valley [0.7] (`STAT_CTRL` resistance).
- Eidolons: E1 [0.2]; E2 [0.3, 0.18, 240, 2]; E3 Skill +2 / Basic +1; E4 [0.12]; E5 Ult +2 / Talent +2; E6 [1, 0.2, 2].
- Quid Pro Quo: [0.5 ratio, 8/10/12/14/16 energy]. Perfect Timing: Effect RES 0.16-0.32 (`AbilityProperty StatusResistanceBase`), share
  0.33-0.45, cap 0.15-0.27. Passerby: 2 pc `HealRatioBase` 0.1; 4 pc `Ability51011`.

My reading of the data before the code (the points that decide behaviour):
- `Skill02_Phase02` (shared by the manual and the automatic Skill): B1 dispel (LastAdded) -> E2 `ByCompareHPRatio Less 0.5` on the target
  BEFORE the heal (Luocha gets `Skill02_AddHealRatio`, removed by its own `OnBeforeDealHeal`, else the target gets a 2-turn Shield) ->
  `HealHP` -> `ModifySPNew AddRatio 1` -> one `Passive01Modifier` layer only if he does not hold `Passive01_HealHPArea` (the Zone).
- Automatic Skill: `Passive01_QuickHealthHP` `OnListenHPChange` with a negative change of any non-battle-event entity, no `HealHPCD`,
  Luocha not `STAT_CTRL` / `DisableAction` -> lowest `HPRatio` among `AllTeammate` + Caster with HP > 0, if `LessEqual` 0.5 -> insert
  (`AvatarHealOthers`) -> at run time the same pick again; if still <= 0.5: `HealHPCD` (LifeTime 2, `LifeStepMoment ModifierPhase1End`,
  on Luocha) then `Skill02_Phase02` on that ally.
- Ultimate (`Skill03_Phase02`): E6 RES -20% (2 turns) -> dispel 1 buff on all enemies -> flower if no Zone -> the AoE hit.
- Talent: `Passive01Modifier` MaxLayer 2; at 2 layers `Passive01_InsertMark` -> insert (`AvatarBuffSelf`, aborted while CC'd and
  re-armed by `DisableActionInsertMark` when the CC is removed) -> `Passive01_HealHPArea` on Luocha, LifeTime 2 (no `LifeStepMoment`),
  flowers removed. Sub-modifiers: `HealHP` halo on `AllTeammateWithUnselectable` and `HealHPSelf` on him, each `OnAfterAttack`: heal the
  attacker (talent share + flat), with `PointB2` also `ModifierOwnerEntityAllTeammate` (everyone but the attacker) 7% + 93; E1 ATK +20%
  halo on the whole team; E4 `Fatigue` 12% halo on all enemies. `OnBeforeDying` of the Zone clears it.
- Technique: `SkillMazeInLevel` `OnEnterBattle`, wave 1 only, 2 flower layers at once -> Zone insert at battle entry.

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | Basic ATK: 100% (110% E3), toughness 30, +20 energy, +1 SP | 120301 Lv6/Lv7; `Skill01_Phase02` 3 hits 0.3/0.3/0.4, one stance value | `luocha.ts:326-335`; one Fribbels `BASIC` hit 0 (the split does not change EV). Parity test 1/3/5 enemies | right | - | - |
| 2 | Skill heal 60% ATK + 800 (64% + 890 at E3), +30 energy, -1 SP | 120302 Lv10 / Lv12 | `luocha.ts:113-122, 190-205, 336-346`; heal = (share x ATK + flat) x kernel multiplier, Fribbels `SKILL_HEAL` | right | - | - |
| 3 | Skill order and the flower | `Skill02_Phase02`: E2 branch, `HealHP`, `ModifySPNew`, then `ByIsContainModifier HealHPArea` Failed -> flower | `luocha.ts:190-205` same order; `if (!zoneUp()) addFlower()` | right | - | - |
| 4 | B1 Cleansing Revival (Skill dispels 1 debuff, LastAdded, from its target; also on the automatic Skill) | `PointB1` `DispelStatus` on the target | NOT MODELLED (header `luocha.ts:77-78`). Under `--random-draw ally-cc` an Imprisoned ally healed by his Skill would be freed in game when the Imprisonment is its newest debuff | missing (declared) | Low | - |
| 5 | Automatic Skill: trigger, pick, re-check at run time, no SP, cooldown on Luocha | as in the reading above | `luocha.ts:243-281`: any ally `hpLost` or enemy HP decrease -> `autoDue` (not downed / Imprisoned, no cooldown, lowest ratio incl. himself and memosprites, `<= 0.5 + eps`) -> queued insert after the outermost action / enemy attack / turn end -> picks again, cooldown first, then `skillEffect`. Matches the data step for step | right | - | LU-2 (enemy HP loss also checks) is a fair reading: the listener excludes only battle-event entities |
| 6 | Automatic Skill cooldown "can be triggered again after 2 turns" | `HealHPCD` LifeTime 2, `LifeStepMoment ModifierPhase1End` (Phase1 = turn start: QPQ's `OnPhase1` is the text's "start of the wearer's turn") | `tick: 'turnStart'` on him (`luocha.ts:261`); ready again at the start of his 2nd turn after the trigger (test `luocha.test.ts:385`) | right | - | LU-3 second half |
| 7 | Automatic Skill gives 30 energy x ERR and a flower | Same `Skill02_Phase02`, `ModifySPNew AddRatio 1`; which `SPBase` the ratio reads inside the inserted ability is not in the data | Both given (`skillEffect`) | unverified (reading agrees with the data) | Info | LU-1 as written |
| 8 | Automatic Skill counted as a Skill action | An inserted ability (`TurnInsertAbility`, `AvatarHealOthers`), not a turn action; whether "uses Skill" reactions of other units see it is not in Luocha's data | `battle.performAction(me, 'auto_skill', 'skill', ...)` (`luocha.ts:262`): emits `actionStarted` / `actionUsed` of kind `skill` with Luocha as actor, so `acted_this_turn`, `actionLog` and every `actionUsed` listener that keys on `kind === 'skill'` or "an ally acted" (e.g. Cyrene's `turnAction`, `cyrene.ts:376`) count it. This is the case the new engine event (`AbilityUse`) is for: an ability use outside an ally action. Recommended: move the automatic Skill (and the Zone insert, item 13) onto that event and keep "counts as a Skill" behind LU-6 | unverified | Low | LU-6 as written; add: "does Hanya's Burden / a 'when an ally uses a Skill' effect count Luocha's automatic heal?" |
| 9 | Ultimate: 200% AoE (216% E5), toughness 60 on each, cost 100, +5 energy; flower before the hit | 120303; `Skill03_Phase02` order E6, dispel, flower, damage | `luocha.ts:348-359`: flower, attack, +5; Zone insert after the action (test `luocha.test.ts:234`) | right | - | - |
| 10 | Ultimate "Removes 1 buff from all enemies" | `DispelStatus BuffType Buff`, 1, LastAdded, all enemies | NOT MODELLED (header: stage buffs are not dispellable objects). Matters only on stages whose enemies hold dispellable buffs | missing (declared) | Low | - |
| 11 | Talent: 2 flowers -> Zone by an inserted ability; flowers capped at 2; none gained while the Zone is up | `Passive01Modifier` MaxLayer 2 -> `InsertMark` -> `Passive01_InsertAbility` removes the flowers | `addFlower` / `queue('zone')` / `deployZone` (`luocha.ts:213-221, 253-276`); the Zone comes after the action (and after an automatic Skill queued in the same resolve) | right | - | - |
| 12 | Zone duration: 2 of his turns | `HealHPArea` LifeTime 2 on Luocha, default step (owner's turn end; a modifier added in the owner's turn not counted) | `tick: 'turnEnd'`, `countApplicationTurn` false (`luocha.ts:220`, `modifiers.ts:193-194`); a Zone deployed in his turn covers his next 2 turns; outside his turn, also his next 2 | right (engine convention) | Info | LU-3 first half |
| 13 | Zone insert while he is Imprisoned | Insert aborted; `DisableActionInsertMark` re-queues it when the CC modifier is removed | `zonePending` kept and deployed at the next `resolve` (next `actionUsed` / `enemyAttackDone` / `turnEnd`) after the Imprisonment ends | right (timing approximate) | Info | - |
| 14 | Zone heal: attacker 18% ATK + 240 (19.2% + 267 E5) once per attack; B2 7% + 93 to every other ally; healer is Luocha | `HealHP` / `HealHPSelf` `OnAfterAttack`; `ModifierOwnerEntityAllTeammate` | `actionUsed` of an ally with `expectedEnemiesHit > 0` and the attacker alive -> `zoneHeal` (`luocha.ts:224-230, 286-288`); Sanctified priced with the `TALENT_HEAL` multiplier; gated by `lv.major(2)` | right | - | LU-4 as written |
| 15 | Zone heal for attackers outside the party (summons such as Lightning-Lord, Numby) | The halo goes to `AllTeammateWithUnselectable`; whether a summon carries it (and so whether Sanctified fires on its attacks) is not settled by Luocha's data | `battle.isAlly` covers characters and memosprites only (`battle.ts:1041-1043`), and `alive(action.actor)` needs a party unit, so a summon's attack gives neither heal nor Sanctified. A fractional hit chance (`expectedEnemiesHit` 0.2) gives the full heal | unverified | Info | Optional: with Jing Yuan, does Lightning-Lord's attack inside the Zone heal the other allies (Sanctified)? |
| 16 | Zone dispelled on knockdown; flowers lost | `HealHPArea` `OnBeforeDying` | `unitDowned` removes the Zone, clears flowers and queued inserts (`luocha.ts:300-307`) | right | - | - |
| 17 | Technique: Zone at battle entry, wave 1 only | `SkillMazeInLevel` `OnEnterBattle`, `ByCompareWaveCount 1`, 2 layers | `onBattleStart` -> `insertAtBattleStart(deployZone)` when the member's Technique is on (`luocha.ts:376-383`). With the new `techniqueEntry` event, this belongs there too (so effects that react to Technique use / battle-entry inserts see it) | right | Info | - |
| 18 | B3 Through the Valley: +70% chance to resist Crowd Control | `M_Luocha_SkillTree03` `StackStatusResistance` `STAT_CTRL` 0.7 | NOT MODELLED. The Monte Carlo's Imprisonment roll reads Effect RES only (`battle.ts:1495-1500`: min(1, chance x (1 + EHR) x (1 - Effect RES))), so Luocha's chance to be Imprisoned is ~3.3x the game's (x 0.3 missing). While Imprisoned his automatic Skill and Zone are off (`disabled()`), so Luocha teams' `--random-draw ally-cc` chances on Decaying Shadow stages are understated. EV path unaffected | missing (declared) | Medium | - (data is clear; build it: a per-unit CC resistance factor in the Imprisonment roll) |
| 19 | E1: team ATK +20% while the Zone is up (incl. Luocha, memosprites) | `Rank01_ATKUp` halo, `AllTeamMemberWithUnselectable` | Fribbels `fieldActive` = live Zone state as attacker and teammate. Probe P2: his own Skill heal with the Zone up equals Fribbels' `SKILL_HEAL` with `fieldActive` on (3,896.19 vs 3,691.47 off) | right (Computed) | - | - |
| 20 | E2: under 50% (strict, before the heal) +30% Outgoing Healing on that heal; at 50% or more a Shield 18% ATK + 240 for 2 of the ally's turns | `ByCompareHPRatio Less 0.5`; `Skill02_AddHealRatio` (`Healer_HealRatio`), `Skill02_Shield` `ShieldByCasterAttack`, `Stacking Replace` | `luocha.ts:193-201`: `m x (1 + OHB + 0.3) / (1 + OHB)`; Shield on the target, `turnEnd` of the target. Probe P1 (E2, Perfect Timing S5, real kernel): heal 5,138.7324 = (0.6 x ATK + 800) x (1 + OHB + 0.3) with the kernel's OHB 0.7124 (= `combatStats` OHB) | right (Computed) | - | - |
| 21 | E2 threshold test | strict `Less` | mutation M6 (`<` -> `<=`) survived: no test at exactly 50% | right, untested | Low | - |
| 22 | E3 levels; E4+ refused; E5 numbers unreachable | E3 Skill +2 / Basic +1; E4 Weaken 12% (enemy DMG dealt); E6 RES -20% (Fribbels has `e6ResReduction`) | `luochaScalings` (E5 coded); `create` throws at E4+ (`luocha.ts:140-145`) | right (design limit) | Info | - |
| 23 | Ability levels below the maximum | Level rows above; true in-game levels assumed | `lv.ratio` with the right parameter indexes: Skill 120302 [0] share / [1] flat, Talent 120304 [1] share / [3] flat, Basic / Ult [0] (`luocha.ts:150-155`); max level per eidolon from the table | right | - | - |
| 24 | `data/levels/1203.json` | `level-tables.mjs 1203` | byte-identical to a fresh regeneration (Computed) | right | - | - |
| 25 | Ties for the lowest HP ratio | `ByRandom` among the minima | first by position (declared) | right as documented | Info | - |
| 26 | Order of his inserts against other inserts | Automatic Skill `AvatarHealOthers`, Zone `AvatarBuffSelf`, follow-ups their own priorities | Both after the outermost action, after every default-priority reaction (follow-ups included); automatic Skill before the Zone | unverified | Info | - |
| 27 | Quid Pro Quo: turn start, one random ally other than the wearer under 50% energy, +8..16 energy | Live data (`Equip/EquipmemtAbility.json`): `OnPhase1` -> `Retarget AllTeammate`, `ByCompareSPRatio Less 0.5`, `ByRandom`, `MaxNumber 1`, `ModifySPNew AddValue` | `quidProQuo.ts`: equal expected share 16/n to the n eligible characters, ERR-scaled (engine convention for `AddValue`), wearer excluded; eligibility read on expected energy (K22) | right | Info | QPQ-1 (ERR) and QPQ-2 (memosprites) as written |
| 28 | Datamine trap: two copies of the equipment abilities | Root `Config/ConfigAbility/EquipmemtAbility.json` (older format: bare-string names, `AQAK` opcodes, `Values` blocks) has QPQ's `Retarget AllLightTeam.RemoveServant` (wearer included); `Config/ConfigAbility/Equip/EquipmemtAbility.json` (newer format, same as Luocha's own file, 116 vs 114 cones) has `AllTeammate`. Same for `RelicAbility.json` | The module cites the Equip/ copy (the live one). A reader or tool that greps the root copy gets a different target set | right (kit) | Info | - (note for `framework/README.md` "Game data": prefer `Config/ConfigAbility/Equip/`) |
| 29 | Perfect Timing: Effect RES +16..32%; Outgoing Healing + min(cap, share x Effect RES) | `MEquip_21014_Main` reads `StatusResistanceBase` (live, `OnAbilityPropertyChange`); relic Effect RES is also `StatusResistanceBase` (`RelicSubAffixConfig`), so only in-combat RES buffs differ | Fribbels' `resToHealingBoost` sent on; Fribbels converts total in-combat RES | right with PT-1 | Info | PT-1 as written |
| 30 | Passerby: 2 pc +10% Outgoing Healing; 4 pc +1 SP on wave 1 entry only | `HealRatioBase` 0.1; `Ability51011` `ByCompareWaveCount Equal 1`, `ModifyTeamBoostPoint Add 1` | Fribbels' `p2c`; `battleStart` +1 SP unless the wearer is down | right | - | - |

## Failure classes re-checked
- F1 (Fribbels overrides at 1-5 enemies): Basic / Ult parity at 1, 3, 5 enemies passes; Fribbels' Luocha finalizer only boosts Ashblazing on
  the Ult (no Follow-Up), no override of kit state.
- F5 (before / after): E2's HP check before the heal, the Ult's flower before the hit, the Zone after the action: all as the data.
- F8 (ties after advances): he advances nobody; not applicable.
- F11 (scaled vs unscaled): Skill / Basic / Ult energy ERR-scaled; QPQ `AddValue` ERR-scaled by the engine's convention (QPQ-1); the
  heals scale with his live ATK and the kernel's OHB.
- F15 (thresholds): `<= 0.5 + eps` for the automatic Skill, `< 0.5 - eps` for E2, both match `LessEqual` / `Less`; only the first is
  tested at the boundary (finding 21).
- F4-adjacent: the stale root copy of the equipment abilities (finding 28).

## Mutations and probes
Mutations, run on a scratch copy of the worktree's `src` (the worktree was not edited): **8/9 caught** by `luocha.test.ts` +
`luochaGear.test.ts`.
- caught: flower gained while the Zone is up; automatic threshold strict; Zone counted at turn start; Sanctified 8%; cooldown counted
  at turn end; automatic Skill energy dropped (2 tests); QPQ gives the wearer energy; Zone heal ignoring the hit check.
- survived: E2's strict `< 50%` turned into `<= 50%` (finding 21).

Probes (Computed, scratch tests against the real Fribbels kernel, not committed):
- P1: E2 + Perfect Timing S5: Skill heal on an ally under 50% = 5,138.7324 vs (0.6 x 2,922.62 + 800) x (1 + 0.71237 + 0.3) = 5,138.7324;
  `battle.combatStats` OHB equals the kernel's OHB (Perfect Timing's conversion included).
- P2: E1 with the Zone up: his Skill heal 3,896.19 = Fribbels `SKILL_HEAL` with `fieldActive` on (off: 3,691.47).
- Level table regenerated: identical bytes. The kit's 55 tests (kit, gear, parity) pass on 9179206.
Read from code: findings 8, 15, 18, 26 (engine paths named in the table).

## Summary
30 items: High 0, Medium 1 (18, B3 missing in the Imprisonment roll: Monte Carlo only), Low 4 (4, 8, 10, 21), Info 11 (7, 12, 13,
15, 17, 22, 25, 26, 27, 28, 29), 14 right with no severity.
No wrong numbers or wrong timings found in the kit; the transcription of the automatic Skill, the Zone and E2 follows the ability
config step for step.

Engine-event note (the `AbilityUse` / `techniqueEntry` branch): the automatic Skill (8) and the Zone deployment (11 / 13) are ability uses
outside an ally action and should go through `AbilityUse` rather than `performAction` (or no event at all, for the Zone); the Technique's
battle-entry Zone (17) fits `techniqueEntry`.

In-game checks: the kit's LU-1 to LU-6, QPQ-1 / QPQ-2 and PT-1 cover the open readings. Proposed additions to the test plan:
- LU-6b: with Luocha's automatic heal firing during an enemy turn, does an effect that counts "an ally used a Skill" (e.g. Hanya's
  Burden, or a light cone with a Skill trigger on another ally) react to it?
- LU-7 (optional): with Jing Yuan in the team and the Zone up, does Lightning-Lord's attack heal the other allies (Sanctified)?
