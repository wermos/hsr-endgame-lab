# Independent review: Jiaoqiu (1218) kit, Solitary Healing (24003), Battle.dealDot / DoT primitives

Reviewer: fresh agent, 2026-12-11. Read-only review of NouSR commit `d8a5472` (branch `kit-jiaoqiu`, worktree
`.work/wt-nousr-kit-jiaoqiu`). I formed the reading from the game text and data first (sections "Numbers" and "Reading" below were
written before opening the kit) and did not read the author's ledger, assumptions, `STATUS-kit-jiaoqiu.md`, `docs/in-game-checks.md`
or the DESIGN.md section. One exception to note: `git show d8a5472 -- <files>` printed the commit message along with the diff; it lists
what was built and the test counts, not readings, and I had my reading of the ability file written down by then.

Sources used:
- Text: `node tools/gamedata/kit-text.mjs 1218 .gamedata-merged`; `node tools/gamedata/lc-text.mjs 24003`.
- Tables (`.gamedata/`): `AvatarSkillConfig.json` (121801-121807, all levels), `AvatarRankConfig.json` (121801-121806),
  `AvatarSkillTreeConfig.json` (1218101-1218210), `AvatarConfig.json` (1218), `EquipmentSkillConfig.json` (24003),
  `.gamedata-full/ExcelOutput/AvatarStatusConfig.json` (status types of the Jiaoqiu modifiers).
- Ability configs: `.gamedata-full/Config/ConfigAbility/Avatar/Avatar_Jiaoqiu_00_Ability.json` (all 9 abilities, 14 global
  modifiers), `.gamedata-full/Config/ConfigAbility/Equip/EquipmemtAbility.json` (`Ability24003`). Dynamic-value names decoded with
  the game's string hash (`tools/gamedata/stages/interactions.mjs` `gameHash`) where the name is guessable; postfix opcodes decoded by
  hand (01 xx = dynamic, 00 xx = fixed, 02 add, 03 sub, 04 mul, 05 div, 10 01 = function (floor), 11 return).
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1200/Jiaoqiu.ts`, `lightcone/5star/SolitaryHealing.ts`,
  `lib/optimization/engine/damage/damageCalculator.ts` (`DotDamageFunction`, `calculateEhrMultiFromHit`).
- Survey of `ModifySPNew` fields over every avatar ability file (for the energy-scaling question).

## Numbers from the tables

| Ability | Row | Values |
|---|---|---|
| Basic 121801 | Lv6 / Lv7 (E3) | 1.00 / 1.10 ATK; SPBase 20; stance 10 (x3 = 30) |
| Skill 121802 | Lv10 / Lv12 (E3) | [1.50, 0.90, 1] / [1.65, 0.99, 1] (main, adjacent, own Ashen Roast chance); SPBase 30; stance 20 / 10 |
| Ultimate 121803 | Lv10 / Lv12 (E5) | [1.00, 0.60, 0.15, 3, 6] / [1.08, 0.62, 0.162, 3, 6] (dmg, Zone chance, Ult vuln, Zone turns, triggers); SPNeed 100, SPBase 5; stance 20 |
| Talent 121804 | Lv10 / Lv12 (E5) | [1, 0.15, 0.05, 5, 2, 1.80] / [1, 0.165, 0.055, 5, 2, 1.98] (chance, vuln at 1, per stack, cap, turns, DoT) |
| Technique 121807 | Lv1 | [1, 15, 1] (dmg, dimension seconds, Ashen Roast chance) |
| Traces | B1 / B2 / B3 | [15] energy / [0.8, 0.15, 0.6, 2.4] / [1] (min stacks); minors EHR +28%, Fire +14.4%, SPD +5 |
| Eidolons | E1..E6 | E1 [0.4, 1]; E2 [3]; E3 Basic +1, Skill +2; E4 [0.15]; E5 Ult +2, Talent +2; E6 [1, 9, 0.03] |
| Solitary Healing | S1..S5 | [BE, DoT boost, turns, energy] = [0.2, 0.24, 2, 4] ... [0.4, 0.48, 2, 6] |

The level table `data/levels/1218.json` rows equal these AvatarSkillConfig rows (checked at Lv6/10/12).

## Reading of the ability data (formed before the code)

- Basic (`Skill01_Phase02`) and Skill (`Skill02_Phase02`): the Talent's `AddModifier MAvatar_Jiaoqiu_00_Debuff_Flavor` (Chance = Talent
  P1, `LayerAddWhenStack` = `Rank01_Stack_Layer` = 1, or 1 + 1 at E1) comes BEFORE `DamageByAttackProperty`; Skill targets
  `AbilityTargetAndAdjoinEntity`. After the Skill's `DamagePerformFinish` a second AddModifier on the primary (Chance = Skill P3,
  `LayerAddWhenStack` 1: no E1 bonus).
- Ultimate (`Skill03_Phase02`): `_Layer_Total` = highest layer over enemies holding Ashen Roast (`IncludeLimbo: true`); if >= 1,
  every on-field enemy below it gets the difference (AddModifier with NO Chance field). Then the Aura on Jiaoqiu (LifeTime = Ult P4 = 3,
  `LifeStepMoment ModifierPhase1End`), then the Talent stack on every enemy (with E1 bonus), then the AoE damage.
- Ashen Roast (`Debuff_Flavor`): StatusType Debuff, flags `STAT_DOT`, `KeepOnDeathrattle` (no `RemoveWhenCasterDead`),
  `UseSnapshotEntity: true`, `LifeStepMoment ModifierPhase1End`, `Stacking ReplaceByCaster`. `OnPhase1`: Fire DoT
  (`AttackType DOT`, DamagePercentage = `DOT_Ratio`). `OnStack`: adds `STAT_DOT_Burn`; `AllDamageTypeTakenRatio` = PV + (layer - 1) x PV2;
  writes the layer into the caster's `_Layer_Total` if higher; E2 `DOT_Ratio += 3` (additive: 480% / 498%); E6 adds
  `SkillRank06_ResistDown` (layer x 3%, its own Debuff status, removed with Ashen Roast).
- Zone halo `Debuff_Ultra` (Aura sub-modifier on every enemy, StatusType Debuff): `OnBeforeBeingHitAll` with `AttackTypes [Ultra]` ->
  `Defender_AllDamageTypeTakenRatio` (any attacker); `OnBeforeSkillUse` and `OnInsertAbilityStart` of the enemy: if its `DV_TurnCD` = 0
  and `_Max_Count_Left` > 0, AddModifier Ashen Roast (own Chance, 0.6 / 0.62 by the text; `LayerAddWhenStack` 1), CD = 1, count - 1;
  `OnListenTurnEnd` of the enemy's own turn clears CD. Aura `OnStack` resets the count to 6. E4 `Rank04_AttackDown` (Debuff) is another
  halo, with `DependencyOnRemove` on `Debuff_Flavor`.
- Seared Scent: Aura `OnListenCharacterCreate` (TeamDark, PointB3): stacks = max(`_Layer_Total`, or 1 if it is 0; the current highest),
  no Chance.
- Technique: maze modifier `OnEnterBattle` (Priority -60), affected waves: 100% ATK Fire AoE (no StanceValue: 0 toughness),
  `DamagePerformFinish`, THEN Ashen Roast on all (`LayerAddWhenStack` 1: no E1 bonus).
- B1: `OnEnterBattle`, wave 1 only, `ModifySPNew AddValue` 15. B2: on any `StatusProbability` change, ATK% =
  min(2.4, floor((EHR - 0.8) / 0.15) x 0.6), removed at <= 0. E1: `Rank01_ListenDamage` halo on every ally (StatusType **Buff**):
  `OnBeforeHitAll` vs an enemy with Ashen Roast: attacker DMG +40%. E6: `OnListenCharacterDie` (dead enemy with Ashen Roast, killer not
  an enemy): its layers go to a random enemy WITHOUT Ashen Roast, else to the one with fewest (strict compare in random order).
- Solitary Healing: `OnBeforeSkillUse` SkillType Ultra -> `DotDamageAddedRatio` (LifeTime 2, default step); `OnListenCharacterDie`:
  enemy, killer valid and not an enemy, carries a `STAT_DOT` modifier whose caster is the wearer -> `ModifySPNew AddValue` 4.
- Energy scaling: `ModifySPNew` has two forms in the avatar files, `AddValue` (125 uses) and `FixedAddValue` (84 uses). B1 and the light
  cone use `AddValue`, so both are scaled by Energy Regeneration Rate (the fixed form exists and is not used here).

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | Basic ATK | 100% (Lv6) / 110% (Lv7, E3), +20 energy, +1 SP, toughness 30; Talent stack before the damage (`Skill01_Phase02` task order). | `jiaoqiu.ts:252-262`, multiples `:90-100`, `:127`. | right | - | - |
| 2 | Skill | 150 / 90% (165 / 99% E3), +30, -1 SP, 60 / 30 toughness; Talent stack on primary and adjacent before damage, own +1 on primary after `DamagePerformFinish` (no E1 bonus). | `:264-279`. | right | - | - |
| 3 | Ultimate | Raise to the highest (no Chance), Aura, Talent stack on all, 100% / 108% AoE, 60 toughness, energy 0 then +5. The highest is taken over enemies holding Ashen Roast **including limbo** (`IncludeLimbo`). | `:281-298`; highest over on-field enemies only (`:288-289`). Header `:35` reads `IncludeLimbo` as "enemies with none included", which is not what the flag means (the "none" part comes from the raise loop reading layer 0). | right (limbo: Info) | Info | - |
| 4 | Talent numbers | Vuln 15% + 5%/stack (16.5 / 5.5 at Lv12), cap 5 (E6 9), 2 turns, DoT 180% / 198%, E2 +300% additive (`AQABAQIR`). | `:90-100`, `:131`, `:223-224`; Fribbels supplies vuln at the eidolon's max level, `levelBuffs` `:231-237` corrects below it. | right | - | - |
| 5 | Ashen Roast lifetime and tick | `ModifierPhase1End`: DoT at the enemy's turn start, then the count drops; 2 ticks; gone before the enemy's 2nd action. | `:154` (`turnStart` tick), `:175-178`; engine listeners before countdown (`timeline.ts` ~442-443). Probe P2: stacks seen at the enemy's actions 2, 0, 0; 2 DoT ticks. | right | - | - |
| 6 | DoT attacker stats: snapshot or live | `Debuff_Flavor` has `UseSnapshotEntity: true` and its own callbacks address the real Jiaoqiu as `SnapshotEntityActualOwner`, i.e. the modifier's caster is a snapshot entity taken when it was (re)applied. Defender-side terms are read at the tick. | `:177` prices every tick live (`Battle.dealDot` -> `abilityHits` at the tick, `battle.ts` ~1891-1902). Header lists it as an IN-GAME CHECK. Differences: team buffs present at his action but gone at the enemy's turn (or the reverse), Solitary Healing's buff (applied in the Ult before the Talent stacks, so a snapshot would include it for Ult-applied stacks). | unverified (data leans snapshot) | Medium | Keep the author's check, with the data note: "Enemy has Ashen Roast applied while a teammate's ATK buff is up; the buff ends before the enemy's turn. Does the tick number match the buffed ATK (snapshot) or the unbuffed one (live)?" |
| 7 | DoT landing factor | The debuff either landed or not; once present, its DoT ticks in full. | The tick keeps Fribbels' `calculateEhrMultiFromHit` = min(1, 1.0 x (1 + EHR) x (1 - Effect RES)) (header `:51-52`) while the engine already treats Ashen Roast as landed (always-land policy). Below EHR = RES / (1 - RES) (e.g. 43% vs 30% RES) the tick is reduced although the stack is counted as present: a double count. | wrong (inconsistent) | Low | - (Jiaoqiu builds sit far above the threshold; fix by forcing the factor to 1 for a modelled DoT or document as deliberate) |
| 8 | Zone trigger | Enemy's `OnBeforeSkillUse` / `OnInsertAbilityStart`, before it resolves; per-enemy CD cleared at that enemy's own turn end; 6 per Ultimate; +1 stack, no E1 bonus; caster Jiaoqiu. | `:186-194` on `enemyAction` (emitted per act, before resolution, `enemies.ts` ~1798), `triggered` cleared on `turnEnd`, `triggersLeft = 6` at Ult `:293`. Probe P3: 1 -> 2 -> 3 -> 4 -> 5 over 4 enemy turns, 2 triggers left. An enemy insert that the engine does not route through `enemyAction` (a counter outside `act`) would be missed. | right | Info (inserts) | - |
| 9 | Zone trigger chance | Own Chance (0.6 / 0.62 base): lands with 0.6 x (1 + EHR) x (1 - RES), e.g. EHR 100%: 0.84 at 30% RES, 0.72 at 40% RES. | Always lands (`:190`; header IN-GAME CHECK). A stack-count debuff cannot be carried as a presence probability (a miss keeps the old count), so always-land is the practical choice. | unverified (policy) | Low | Keep the author's check; record the enemy's Effect RES with it. |
| 10 | Zone duration and knockdown | Aura LifeTime 3, `ModifierPhase1End` on him: removed at the start of his 3rd turn after the cast; removed with him when downed. | `:292` (`turns 3, tick 'turnStart'`), `:197-199`, `:180-183` halos cleared. | right | - | - |
| 11 | Zone Ultimate vulnerability | `Defender_AllDamageTypeTakenRatio` on `AttackTypes [Ultra]` from any attacker; halo is on before the Ult's own damage. | `ultFieldActive` per enemy `:238-243`, halo put before the attack `:294-296`; level delta with `damageType 'ULT'` `:235`. | right | - | - |
| 12 | Debuff statuses | `AvatarStatusConfig`: `Debuff_Flavor`, `Debuff_Ultra`, `Rank04_AttackDown`, `SkillRank06_ResistDown` are Debuff; `PassiveSkill_Debuff` (marker on every enemy) is not in the table (not a status). | Ashen Roast, halo, E4, E6 each a debuff modifier (`:154-156`, `:163-164`); no marker. | right | - | - |
| 13 | E4 debuff placement | `Rank04_AttackDown` is an Aura halo on every enemy but has `AdditionConfig.DependencyOnRemove: Debuff_Flavor`; it may exist only on enemies that hold Ashen Roast. | On every enemy while the Zone exists `:164`. Damage effect not modelled (header NOT MODELLED). | unverified | Info | Optional (E4 only): "With the Zone up, does an enemy WITHOUT Ashen Roast show the ATK-down icon?" |
| 14 | Seared Scent | Enemy created while the Zone exists: max(running `_Layer_Total` or 1, current highest), guaranteed. | `:201-205`; `layerTotal` raised by every `setRoast` `:155` and reset at Ult `:290`, so it is never below the field's highest. | right | - | - |
| 15 | Technique | `OnEnterBattle`, each affected wave: 100% ATK AoE, 0 toughness, then 1 stack (no E1). | `:245-248`, `:321-329`. Priced on his Basic ATK request (`ability: 'BASIC'`): Basic-only bonuses from teammates or gear would wrongly apply (none on today's roster); the data's AttackType is Maze. | right | Info | - (data shows no StanceValue, so the author's toughness check is settled by data) |
| 16 | B1 Pyre Cleanse energy | Wave 1 only; `ModifySPNew AddValue` (the data's fixed form is `FixedAddValue`, not used): ERR-scaled. | `:322` `party.gainEnergy` (ERR-scaled). | right | Info | The author's ERR check can be closed from data (the `AddValue` / `FixedAddValue` split). Same for the light cone's kill energy. |
| 17 | B2 Hearth Kindle | min(240%, floor((EHR - 80%) / 15%) x 60%) ATK, live on EHR change. | `ehrToAtkBoost: lv.major(2)` `:315` -> Fribbels' `floorSafe` conversion. | right | - | - |
| 18 | E1 | +40% DMG for allies vs Ashen Roast enemies; +1 stack only on Talent applications (Basic, Skill, Ult; not the Skill's own, the Zone, the Technique, Seared Scent, E6). The E1 listener is a halo with StatusType **Buff** on every ally. | `talentStacks` `:97`, `:159`; Fribbels `e1DmgBoost` per enemy. The ally Buff status is not modelled (matters only to an effect that counts buffs on allies). | right (buff: Info) | Info | - |
| 19 | E6 | Transfer on a death by a non-enemy: to a random enemy without Ashen Roast, else the fewest (random tie); cap 9; RES -3%/stack as its own debuff. | `:211-220`: fewest including 0 (so "without" first), first in order on a tie (header check). | right (tie: Info) | Info | - |
| 20 | Levels | LevelView gives true levels (brief). | `ratio` / `delta` against the eidolon's max (`levels.ts` ~180-189); multiples x ratio = the table value at his level; E2 added after the ratio. | right | - | - |
| 21 | Solitary Healing | BE +20% (Fribbels); DoT +24% from `OnBeforeSkillUse` Ultra, LifeTime 2 at his turn ends (not counted on the application turn, no `LifeStepImmediately`); kill energy 4 for an enemy with his `STAT_DOT` modifier killed by a non-enemy, `AddValue` (ERR-scaled). | `solitaryHealing.ts:38-49`. Probe P1: a DoT tick that kills at the enemy's turn start gives the LC's +4 (plus the engine's kill energy) and the enemy does not act. | right | - | - |
| 22 | Solitary Healing vs break Burn | His Fire Weakness Break inflicts Burn (`STAT_DOT`, caster him): kill energy and Prisoner counts should see it. | The engine models no break DoT at all (`battle.ts` ~1942), so the LC never sees it. | missing (engine-wide gap) | Low | - |
| 23 | `Battle.dealDot` | DoT: no toughness, no crit, not a hit for hit-reactive effects. | `battle.ts` ~1891-1902: `kind 'DOT'`, no `attackResolved`, defeated -> 0, invalid -> throws. It throws when the priced world has no stack (Fribbels' DOT multiple 0): safe today because Ashen Roast is always certain, but a future DoT applied with a presence below 1 would stop the run instead of mixing worlds. | right (edge: Low) | Low | - |
| 24 | Kernel `hitScaling` for Dot | `DotDamageFunction` = multipliers x (ATK x atk + HP x hp + DEF x def) x landing x tick: linear in the multiple. | `fribbelsKernel.ts` ~271-275 sets `tick = tickCoefficient`. | right | - | - |
| 25 | `ModifierSpec.dot` vs friend-gear's `flags` | The game has one mechanism, `BehaviorFlagList` (`STAT_DOT`, `STAT_DOT_Burn`, `STAT_DefenceDown`, ...). | This branch adds `dot: boolean` (`modifiers.ts`), read by Solitary Healing; friend-gear adds `flags: BehaviorFlag[]` with `'STAT_DOT'`, read by Prisoner in Deep Confinement and set on Trend of the Universal Market's Burn. Two fields for one game flag: a DoT that sets only one of them is invisible to the readers of the other (e.g. Trend's Burn has `flags` but not `dot`). | wrong (duplicate representation) | Low | - Make them one: drop `dot`, give Ashen Roast `flags: ['STAT_DOT', 'STAT_DOT_Burn']`, Solitary Healing reads `m.flags.includes('STAT_DOT')` (a `Battle` helper `hasFlag` keeps it short). `STAT_DOT_Burn` also covers "considered as Burned" (header NOT MODELLED) for later Burn readers. |
| 26 | Tests: two untested branches | - | Mutations M5 (Technique stack given the E1 bonus) and M6 (Seared Scent minimum of 1 removed) survive: the Technique test runs at E0 only, and no Seared Scent test enters a wave with `layerTotal` 0 while the Zone exists. | missing tests | Low | - |

### Acheron interplay (brief): who applies each Ashen Roast stack, and when

| Source | Entity (modifier caster) | Phase in the data | Code |
|---|---|---|---|
| Basic / Skill / Ult Talent stack | Jiaoqiu | His ability, before its damage | same (`:260`, `:272`, `:295`) |
| Skill's own stack | Jiaoqiu | His Skill, after `DamagePerformFinish` | same (`:278`) |
| Ult raise | Jiaoqiu | His Ult, before the Aura and the damage (no Chance) | same (`:291`) |
| Zone trigger | Jiaoqiu (halo cast by him) | The ENEMY's ability use (`OnBeforeSkillUse` / `OnInsertAbilityStart`), before it resolves | `enemyAction` (`:186`); `applyDebuff` records a landing only inside an ally action (`battle.ts` `recordDebuffLanding` needs `this.current`), so counting it for Acheron must come from the acheron-debuff-trigger side, as that branch does |
| Technique | Jiaoqiu | Battle entry (`OnEnterBattle`), after the Technique damage, outside any ability | `insertAtBattleStart` / `waveStarted` (`:324-328`); the other branch wraps it in `battle.techniqueEntry` |
| Seared Scent | Jiaoqiu | An enemy's creation (wave entry or a summon; inside the summoner's ability if a summon) | `unitAdded` (`:201`) |
| E6 transfer | Jiaoqiu | At an enemy's death (inside the killer's action) | `enemyDefeated` (`:212`) |

The kit's side agrees with the data in every row.

## Mutations and probes

Mutations (scratch Vite plugin that serves a mutated copy of the file; the worktree was not edited), run against
`src/kits/jiaoqiu.test.ts` and `src/kernel/fribbels/jiaoqiu.integration.test.ts`: **10 / 12 caught**.

| Mutation | Result |
|---|---|
| M1 E2 +300% dropped | caught (3) |
| M2 Skill's own stack dropped | caught (8) |
| M3 Basic Talent stack moved after the hit | caught (6) |
| M4 Zone once-per-turn dropped | caught (1) |
| M5 Technique stack given the E1 bonus | **survived** |
| M6 Seared Scent minimum 1 removed | **survived** |
| M7 LC energy ignores the DoT condition | caught (1) |
| M8 Ashen Roast lasts 3 turns | caught (3) |
| M9 Ultimate raise dropped | caught (6) |
| M10 Zone ULT vulnerability level delta sign flipped | caught (1) |
| M11 `dealDot` drops `kind: 'DOT'` | caught (8) |
| M12 LC buff counted at turn start | caught (1) |

Probes (scratch test using the kit test's harness, fake kernel; Computed):
- P1: an enemy at 1,000 HP with Ashen Roast, its turn starts: the tick kills it, `enemyDefeated` carries killer `jq`, no `enemyAction`,
  Jiaoqiu's energy 20 -> 34 (+4 Solitary Healing, +10 the engine's kill energy).
- P2: Skill on a lone enemy: stacks at its 1st / 2nd / 3rd action 2 / 0 / 0; 2 DoT ticks.
- P3: Ultimate on a lone enemy, Zone up, 4 enemy turns: stacks 2, 3, 4, 5; triggers left 2.

Read from code (not computed): findings 3, 6, 7, 9-20, 22-25. Findings 1, 2, 4 are covered by the kit's own passing tests (30 + 10).

## Summary

Counts: High 0, Medium 1 (#6), Low 6 (#7, #9, #22, #23, #25, #26), Info 7 (#3, #8, #13, #15, #16, #18, #19); the remaining rows are right.
The kit follows the decoded ability data closely, including the before / after order of every stack, the Zone's per-enemy flag, the
raise, Seared Scent and the Technique; no finding changes a recommendation today.

What to act on:
- #25: unify `ModifierSpec.dot` with friend-gear's `flags` (one field, the game's behavior flags) before both land together.
- #26: add an E1 Technique test (1 stack each, not 2) and a Seared Scent test with no prior stack (1 stack).
- #7: decide whether a modelled DoT keeps Fribbels' landing factor; if not, force it to 1.

In-game checks (test plan text):
- JQ-snapshot (#6): "Put Ashen Roast on an enemy while a teammate's ATK buff is up and let the buff expire before the enemy's turn
  (or apply it unbuffed and buff before the tick). Read the DoT number: does it follow the ATK at application (snapshot) or at the tick
  (live)?" The data (`UseSnapshotEntity`) leans snapshot.
- Zone chance (#9): keep the author's check, noting the enemy's Effect RES.
- Optional E4 (#13): with the Zone up, does an enemy without Ashen Roast show the ATK-down icon?
- Closable from data: Pyre Cleanse's and the light cone's energy are ERR-scaled (`ModifySPNew AddValue`, not `FixedAddValue`);
  the Technique removes no toughness (no StanceValue in its AttackData).
