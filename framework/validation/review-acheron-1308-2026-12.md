# Independent review: Acheron (1308) kit and Along the Passing Shore (23024)

Reviewer: fresh agent, 2026-12-10. Read-only review of NouSR commit `a835bf7` (`tools/nousr`, branch `hsr-framework`), brief C1
(`account2/briefs/C-kit-reviews.md`). I formed the reading from the game text and data first, then read the kit; I did not read
the author's ledger rows, assumptions entries or commit messages for this kit. Nothing in the repository was changed: probes and
mutation runs used copies in a scratch folder outside the repo, importing the checkout's `src/` read-only.

Files reviewed: `src/kits/acheron.ts`, `src/kits/acheron.test.ts`, `src/kits/acheronExpected.test.ts`,
`src/kernel/fribbels/acheron.integration.test.ts`, `src/kernel/fribbels/acheronPerCycle.integration.test.ts` (skimmed),
`src/equipment/alongThePassingShore.ts`, and for context `src/equipment/goodNightAndSleepWell.ts`.

## Sources used

- Text: `node tools/gamedata/kit-text.mjs 1308 .gamedata-merged` (incl. the Affinitive Eidolon), `node tools/gamedata/lc-text.mjs 23024`,
  `lc-text.mjs 21001`.
- Tables: `.gamedata-merged/AvatarSkillConfig.json` (130801-130817), `AvatarSkillTreeConfig.json` (1308101-1308103),
  `AvatarRankConfig.json` (130801-130806), `AvatarExRankConfig.json` (130801), `.gamedata-full/ExcelOutput/AvatarStatusConfig.json`
  (10013081-10013087) and `StatusConfig.json` (40230241).
- Ability config: `.gamedata-full/Config/ConfigAbility/Avatar/Avatar_Acheron_00_Ability.json` (all 21 abilities, 25 global modifiers,
  7 templates, 3 target aliases); `ConfigCharacter/Avatar/Avatar_Acheron_00_Config.json` `DynamicValues` (which table index each
  DynamicHash reads); `ConfigAbility/EquipmemtAbility.json` `Ability23024`. DynamicHash names were decoded with the game's string hash
  (`gameHash` in `tools/gamedata/stages/interactions.mjs`), e.g. 703171282 = `Acheron_PointB2_DamageRatio`, 788440180 =
  `TargetEntity_LoopFlagCount`, -545449577 = `MDF_Passive_Count`, -1329990490 = `_ExRank01_UltraDamageRatio`.
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1300/Acheron.ts`, `lightcone/5star/AlongThePassingShore.ts`.

Numbers from the tables (max traces; E3 raises Ultimate / Basic, E5 Skill / Talent):
Basic 130801 Lv6 = 1.00 (Lv7 1.10), stance [30,0,0], SP +1. Skill 130802 Lv10 = [1.60, 0.60, 1] (Lv12 1.76 / 0.66), stance [60,0,30],
the third param is the Skill's own +1 Slashed Dream. Ultimate 130803 Lv10 = [0.24 Rainblade, 0.15 knot, 1.20 Stygian, 9 cost,
0.60 knot cap, 3.72, 3] (Lv12 0.2592 / 0.162 / 1.296). Rainblades 130814-16 stance [15,15,0], Stygian Resurge 130817 [0,15,0].
Talent 130804 = [9 max, 0.20 RES] (Lv12 0.22). Technique 130807 = [2.00, 1], stance [60,0,0].
Traces: PointB1 Red Oni [5, 3]; PointB2 The Abyss [1.15, 1.60]; PointB3 Thunder Core [0.30, 3 layers, 3 turns, 6 hits, 0.25].
Eidolons: E1 [0.18], E4 [0.08], E6 [0.20]. Affinitive Eidolon 130801: [3.00 AoE, 1 Slashed Dream, 1 per turn, 0.80 per bounce], 6
bounces (`LoopExecuteTaskList MaxLoopCount 6`).
Statuses: Crimson Knot (`MAvatar_Acheron_00_PassiveFlag01`) = **Other** (not a debuff); the Ultimate's RES reduction
(`MAvatar_Acheron_00_AllDamageTypeResistance`) = **Debuff**; Thunder Core = Buff; E4 vulnerability = Debuff; Mirage Fizzle
(`MEquip_23024_Sub`, status 40230241) = Debuff.

My reading of the data, in brief (the points the text does not spell out):
- Talent window: `CallBackBefore_OnListenBeforeSkillUse` / `_OnListenInsertAbilityStart` set `MDF_SkillUseFlag` = 1 and clear the
  once-per-ability cooldown `RuondDeBuffCD`; any Debuff stacked on an enemy in that window gives +1 Slashed Dream, unless Acheron holds
  `MAvatar_Acheron_00_Skill03_Special` (her whole Ultimate, from `Skill03_Phase02` to the end of `Skill34_Phase02`). Her own debuffs
  count (no caster check), so Along the Passing Shore's Mirage Fizzle feeds it.
- Knots follow Slashed Dream gains: `MAvatar_Acheron_00_PassiveUltra` `OnAbilityPropertyChange CurrentSpecialSP` (template
  `Acheron_CheckCurrentSpecialSPChange`) turns each actual (clamped) gain into knots: inside an ability they are placed at
  `CallBack_SettleSkillOrInsertAbility` on `AcheronPassiveSkillTarget` (the ability's targets) or `AcheronPassiveModifierTarget` (whole
  field); outside an ability at once. A gain clamped away at 9 gives no knot, only Quadrivalent Ascendance (`Acheron_PointB1_ClampedAdd`).
- Knot target order (target aliases): shuffle, then sort by debuff count, by monster rank (Elite cap), by knots; last sort wins, so
  knots > Elite/Boss rank > debuff count > random.
- Rainblade (`Skill31/32/33_Phase02`): first `Acheron_HitFlower` (Thunder Core stack if the target holds a knot), then the damage,
  then `Acheron_TiggerFlower`: remove min(3, knots), AoE damage = 0.15 x (1 + removed) x Abyss (opcodes `AQABAAEBBAIBAgQR` on
  734867428 / 788440180 / 703171282), stance 15 to all; knots of enemies in limbo are moved to a living one.
- Stygian Resurge (`Skill34_Phase02`): removes every knot, 1.20 AoE (two hits 0.1 / 0.9, stance 15), then 6 x 0.25 bounces
  (Thunder Core, no stance), then removes the RES debuff and `Skill03_Special`.
- The Abyss: `Acheron_PointB2_Count` = (Warlock count incl. herself) - 1, +1 at E2; >= 2 -> 1.60, 1 -> 1.15, else 1; applied as a
  factor on every DamagePercentage of Basic, Skill, Ultimate parts and the Affinitive follow-up.
- Affinitive Eidolon: a halo listener on every enemy, `OnAfterBeingAttacked` by one of Acheron's teammates while that enemy holds a
  knot, count < 1 (reset `OnListenTurnBegin` of Acheron) -> `TurnInsertAbility`; the follow-up is `AttackType Insert` regarded as
  Ultra (`AddRegardAsAttackType`), 3.00 x Abyss AoE with `StanceValue 30`, 6 x 0.80 x Abyss bounces without stance, +1 Slashed Dream.
  No `ForceStanceDamage`, so it follows weaknesses.

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | **Knots of a defeated enemy, and across waves** | Talent: "After an enemy target exits the field or gets defeated ... their Crimson Knot stacks will be transferred to the enemy target with the most Crimson Knot stacks on the whole field." Data: `PassiveFlag01` `OnBeingLimbo` / `OnListenCharacterEscape` add its stacks to `Limbo_Count`; `Acheron_LimboTransfer` re-places them on `AcheronPassiveModifierTarget` at `OnListenAllowAction`, at every ability settle and at `OnWaveMonster` (so a wave's last knots go to the next wave); during the Ultimate `Acheron_TiggerFlower` moves knots off limbo targets at once. | No `enemyDefeated` or `waveStarted` listener in `acheron.ts`; `mostKnotted` / `rankByKnots` (`acheron.ts:112-123`) only look at `battle.enemies.ids`. `Enemies.defeat` (`enemies.ts:1459-1483`) does not move modifiers. A knotted enemy's knots are lost when it dies. Read from code (the generic profile is not mortal, so a probe there cannot kill; P3 confirmed the knots simply stay on the enemy record). | **missing** | **High** (stage runs: in a multi-wave MoC node the first Ultimate of wave 2 starts with no knots, so no detonations and no Thunder Core stacks; the follow-up of the Affinitive Eidolon cannot trigger until a new debuff lands) | Not needed for existence (text). Optional: count the boss's knots at the start of wave 2 after wave 1 ended with N knots. |
| 2 | **The Ultimate's RES reduction is a debuff on every enemy** | Talent: "During the Ultimate ... reduces all enemies' All-Type RES by 20%". `Skill03_Phase02` `AddModifier AllEnemy MAvatar_Acheron_00_AllDamageTypeResistance` (value 0 - 0.2), removed at the end of `Skill34_Phase02`; `AvatarStatusConfig` 10013082 StatusType **Debuff**. So for every Ultimate hit (Rainblades, detonations, Stygian, Thunder Core) each enemy has at least one debuff: her E1 (`Rank01_Listen` `OnBeforeHitAll`, status count of the defender >= 1) is always on, and Good Night and Sleep Well / Pioneer Diver count one more debuff. | The RES part is only Fribbels' `talentResPen` on the ULT action kind; no debuff is put on the enemies (`acheron.ts:222-277`). `e1EnemyDebuffed` is `certain(battle.debuffChance(enemy))` (`acheron.ts:295`) and GNSW reads `battle.debuffCount(enemy)` (`goodNightAndSleepWell.ts:33`), both without it. Computed (probe P5, E1, 3 enemies, no other debuffs): every one of the 18 Ultimate damage events priced with `e1EnemyDebuffed` false (boost 1.00; game 1.18 via the kernel's E1 factor 1.1888 on ULT, probe K2). | **wrong** (missing debuff) | **High** (the account's newest export has her on Good Night and Sleep Well S5: an Ultimate hit on an enemy with d < 3 other debuffs is low by (1 + 0.24(d+1)) / (1 + 0.24 d) - 1 = 24% / 19% / 16% for d = 0 / 1 / 2; plus E1's CRIT Rate from E1) | Not needed: the status type is in the data. |
| 3 | Her own Ultimate's debuffs feed her talent | `OnListenDeBuffAdd` and `PassiveUltra` `OnListenModifierOnStack` both require the caster NOT to hold `MAvatar_Acheron_00_Skill03_Special`, which she holds for the whole Ultimate; `Acheron_CheckCurrentSpecialSPChange` is gated the same way. Text: "Crimson Knot cannot be applied to enemies during the Ultimate". | The talent listener (`acheron.ts:139-152`) takes every `actionUsed` with debuffs, including her own `ultimate`. With Along the Passing Shore the Ultimate's hits put Mirage Fizzle on enemies (`alongThePassingShore.ts:45-48`), so each Ultimate ends with +1 Slashed Dream and +1 knot. Computed (probe P1, 3 enemies, APS): after an Ultimate Slashed Dream 2 and knots [0,2,0] (1 from this bug, 1 from Quadrivalent Ascendance); without APS 0 / [0,0,0]. | **wrong** | **Medium** (about +1 Slashed Dream per 9, so roughly one Ultimate in nine extra, for any APS scenario, e.g. `examples/acheron-welt-vs-tribbie.scenario.json`; the account's current cone is GNSW, which puts no debuff) | - |
| 4 | Quadrivalent Ascendance: all stacks at once | `UltraSkillSpareCount_PointB1`: `OnDestroy` `ModifySpecialSP + MDF_UltraSkillSpareCount` (= its layer count); the modifier removes itself at the settle of her Ultimate (`CallBack_SettleSkillOrInsertAbility`, Ultra, Slashed Dream ratio < 1). So one Ultimate returns every stack (up to 3 Slashed Dream, and the knots that gain makes). Text: per stack "gains 1 point ... and inflicts 1 stack". | One stack per Ultimate (`acheron.ts:272-275`: `quadrivalent -= 1`). Computed (probe P2, 3 stacks): after the Ultimate Slashed Dream 1 and 2 stacks left; game reading 3 and 0. Since stacks cap at 3 (`acheron.ts:129`), the stacks the code keeps also block new overflow, so Slashed Dream is lost over a fight, not only delayed. | **wrong** | **Medium** (Ultimate timing) | IG-1 |
| 5 | Overflow at 9 Slashed Dream gives no knot | A gain clamped away at the cap has `Acheron_ChangeValue` 0, so no knot; only `UltraSkillSpareCount_PointB1` grows (`PassiveUltra` `OnAbilityPropertyChange`, `TriggerClampedChange`). E.g. a Skill at 8 with APS: the Skill's +1 gives 9 and a knot, the Fizzle's +1 gives only a Quadrivalent stack. | `gainStack` / the talent always add the knot (`acheron.ts:132-135`, `145-151`) even when `gainSlashedDream` clamped the point into Quadrivalent Ascendance. Computed (probe P4): knots split 4 / 5, then two more debuffs at 9: knots [6,5,0] = 11 (game 9). After the Ultimate the code adds the Quadrivalent knot again (`gainStack`), so these knots are counted twice. The 9-per-enemy cap (`acheron.ts:108`) hides it when all knots sit on one enemy. | **wrong** | **Medium** (each extra knot is +15% ATK AoE in a detonation; every Skill that overflows) | IG-5 (optional) |
| 6 | Thunder Core stack before the Rainblade's own damage (F5) | `Skill31/32/33_Phase02`: `IncludeTaskListTemplate Acheron_HitFlower` is the first task, before `DamageByAttackProperty`. The Rainblade that earns the stack already has it. | Applied after the Rainblade attack (`acheron.ts:231-244`); the header calls this "Open (DESIGN.md)" and test `acheron.test.ts:175` pins boosts [1, 1.3, 1.3, 1.6, ...] (data: [1.3, 1.3, 1.6, 1.6, 1.9, ...] from 0 stacks). | **wrong** (the data settles the open item) | Low (3 x 0.24 x 0.3 ATK per Ultimate, about 1% of it) | - |
| 7 | Technique at every wave | Text: "At the start of each wave, gains Quadrivalent Ascendance, dealing ... 200% ... to all enemies and reducing Toughness ... irrespective of Weakness Types". `SkillMaze_Acheron_Modifier` `OnEnterBattle`: adds a Quadrivalent stack every time, and at wave > 1 (`ByCompareWaveCount Greater 1`) a 200% AoE with stance (param 1659254037) and `ForceStanceBreakRatio`. | Quadrivalent only once, in `onBattleStart` (`acheron.ts:309`); no `waveStarted` handler. The 200% hit is in the header's NOT MODELLED list, but no run warning names it (AGENTS.md T4). | **missing** (QA per wave: undocumented; hit: documented) | **Medium** (per extra wave: one 200% AoE with toughness to every enemy, plus one Quadrivalent stack) | - |
| 8 | Affinitive Eidolon: does the knot of the same attack count? | Listener `OnAfterBeingAttacked` on the enemy, needs that enemy to hold a knot then; the talent's knot from that attack is placed at `CallBack_SettleSkillOrInsertAbility`. Their order is not in the data. | The talent listener is registered first (`acheron.ts:139` before `163`), so a teammate's debuffing attack on a bare enemy places the knot and then triggers the follow-up. Computed (probe P6): right after an Ultimate (no knots, no QA) one helper debuff attack -> 1 follow-up. | **unverified** | Low (mostly moves the follow-up one teammate action earlier after an Ultimate) | IG-2 |
| 9 | Affinitive Eidolon follow-up: toughness, type, Abyss | `ExRank01_Insert_Phase02`: AoE `StanceValue 30` (fixed), bounces none; `AddRegardAsAttackType Insert -> Ultra`; DamagePercentage x `_ExRank01_UltraDamageRatio` (= the Abyss ratio). Not inside the Ultimate, so no talent RES and no forced toughness. | `acheron.ts:172-182`: AoE 30 per enemy, bounces 0, weakness followed; Fribbels tags FUA as FUA|ULT and applies the Abyss (probe K1: x1.15 / x1.60). | **right**; the header's IN-GAME CHECK on its toughness is answered by the data (30 on the AoE) | Info | - |
| 10 | The Abyss and the Nihility count | `PassiveSkill_1` `OnListenAvatarBaseTypeChange` (see the reading above), E2 = +1 to the count. | Fribbels `nihilityTeammateScaling`, `nihilityTeammatesBuff: true` (`acheron.ts:293`). Computed (probe K1, real kernel, Abyss on/off): E0/E1 with buffed Silver Wolf x1.15, Silver Wolf + Welt (buffed) x1.60, + Robin x1.60; E2 with Silver Wolf x1.60; none / Harmony only x1.00; same on Basic, Skill, Ultimate and follow-up. | **right** | Info | Whether the count drops when a Nihility teammate is downed: the data recounts only on a base-type change. Not proposed (rare). |
| 11 | Ultimate parts and multipliers | Rainblade 24% (2 / 3 / 1 hits), detonation 15% x (1 + removed), up to 3 removed, stance 15 all; Stygian 120% stance 15 all; 6 x 25% bounces, no stance; forced toughness (`Skill03_Special` `ForceStanceDamage`; its `ForceStanceBreakRatio` reads a hash with no table index, so 100% is the reading); Rainblades aim at the enemy with most knots by default (`SetTeamLockTarget` on the highest `MDF_Count`). | `acheron.ts:226-270`, `acheronScalings` (`:75-85`); the expected-value detonation `knot x (min(1, removed) + removed)` is exact for whole knots. Stygian removes the knots after its damage (data: before); no effect on any number. | **right** | Info | - |
| 12 | Basic, Skill, Red Oni, E2, E4, E6, Talent window | Basic 100% stance 30, +1 SP; Skill 160% / 60% stance 60 / 30, +1 Slashed Dream and its knot on the target before the damage; Red Oni +5 at battle start; E2 +1 at her turn start (`OnPhase1`); E6 Basic / Skill regarded as Ultra and forced toughness. | `acheron.ts:188-221`, `:154-159`, `:304-307`, `ignoresWeakness: e >= 6`. One talent trigger per `actionUsed` = once per ability use. Her own Skill with APS gives 2 Slashed Dream (Skill + Fizzle), as in the data. | **right** | Info | - |
| 13 | Knot cap of 9 per enemy | `PassiveFlag01` has no `MaxLayer`; only the Skill's direct knot is skipped when the field already holds 9 or more (`Skill02_FlowerTotalCount < 9`), and then it goes out at the settle instead. | `MAX_KNOTS = 9` per enemy (`acheron.ts:50`, `:108`); test `acheron.test.ts:147-156` pins it. Rarely binds once finding 5 is fixed (knots follow real Slashed Dream gains, at most 9 between Ultimates plus the Quadrivalent ones). | **wrong** (no such cap in the data) | Low | - |
| 14 | Where the talent's knot, Red Oni's 5 and the Quadrivalent knots go | Candidates: the ability's targets (`AcheronPassiveSkillTarget`, not only the debuffed ones) or the whole field (`AcheronPassiveModifierTarget`); order knots > Elite/Boss > debuff count > random. Red Oni / Quadrivalent: whole field. | Debuffed enemies only, most knots then the primary target (`acheron.ts:118-123`, `146-151`); Red Oni and Quadrivalent on `battle.primary` (`:274`, `:307`). The same enemy in the usual case (the primary is the boss or elite). | **partly right** | Low | - |
| 15 | Along the Passing Shore: Mirage Fizzle is on before the hit | `MEquip_23024_Main` `OnBeforeHit`: `AddModifier MEquip_23024_Sub` (once per target per attack via `_Sub02`), then the bonus `OnBeforeHitAll` if the target has it; ult bonus inside the same check (Fribbels gates both on the switch too). | The DMG bonus is always on (settled in game, header), but the debuff itself is applied after `damageDealt` (`alongThePassingShore.ts:45-48`), so on the hit that applies it debuff-count effects (her E1, Pioneer Diver, GNSW of another wearer) do not see it. | **wrong** (order, F5) | Low (not the account's cone) | - |
| 16 | E4 vulnerability on later enemies | `Rank04_Listen_OnCharacterCreate`: every enemy that appears later gets it too (`AllEnemyWithUnSelectable` at entry). | Only enemies present at battle start (`acheron.ts:313-317`). | **missing** | Low (account below E4) | - |
| 17 | Test gap: Thunder Core duration | LifeTime 3 (PointB3 index 2). | No test fails when the duration is 1 turn (mutation M8 survived). | test gap | Low | - |
| 18 | Account inputs | Brief: Acheron E1. | The newest export (`archive_output-2026-12-10T15-43-36.json`) has Acheron E0, `ability_version` 0, wearing Good Night and Sleep Well S5; no Along the Passing Shore in the export. | FYI | Info | Confirm her eidolon before pricing E1 effects. |

## Failure classes re-checked (S7)

- F1 (Fribbels overrides state): her parts are priced through Fribbels' single ULT / FUA hit by scaling; the Ultimate finalizer
  `boostAshblazingAtkContainer` uses `ultHitMultis[crimsonKnotStacks]` with the kit's 0, which only matters with an Ashblazing ATK
  stack source on her (not her sets). FUA bounce split by enemy count: the kit sends its own parts. No issue found at 1 / 3 enemies
  (tests) and the Abyss probe ran 1 enemy only.
- F5 (before / after): findings 6, 8, 15 (and 3: a listener gated on a modifier held for the whole Ultimate).
- F8: not touched. F11: all values read are skill / trace / rank table values (no level scaling beyond the Lv rows).
- F15: the 9-point threshold uses `EPSILON` (`acheron.ts:224`). Fine.

## Probes run (Computed; scratch copies, repo untouched)

Vitest from the checkout's `node_modules`, `--root` a scratch folder, `@nousr` aliased to `tools/nousr/src`.
- Fake kernel (1,000 per 100% ATK, x1.18 when `e1EnemyDebuffed`): P1 (Ultimate with / without APS), P2 (3 Quadrivalent stacks),
  P3 (knots on a killed enemy: generic profile is not mortal, inconclusive), P4 (overflow knots), P5 (E1 flag on Ultimate hits), P6
  (follow-up after an Ultimate). Results quoted in findings 1-5, 8.
- Real kernel (`FribbelsKernel`): K1 the Abyss on / off ratio for teammates none / Robin / buffed Silver Wolf / + buffed Welt / +
  Robin at E0, E1, E2 (finding 10); K2 E1 switch at E1: ULT / FUA / SKILL x1.1888.

## Mutations (scratch copy of `acheron.ts` with `acheron.test.ts` and `acheronExpected.test.ts`; 35 tests green on the copy first)

| Mutation | Caught |
|---|---|
| M1 detonation loses its base 15% (`knot x removed`) | yes (4 failed) |
| M2 Thunder Core cap 3 -> 2 | yes (2) |
| M3 a Rainblade removes up to 2 knots | yes (4) |
| M4 follow-up once-per-turn never resets | yes (2) |
| M5 E2 needs E3 | yes (2) |
| M6 talent gives no Slashed Dream | yes (8) |
| M7 Red Oni puts 4 knots | yes (6) |
| M8 Thunder Core lasts 1 turn | **no** (finding 17) |
| M9 Stygian Resurge follows weakness | yes (1) |
| M10 E1 switch always off | yes (4) |

Mutations caught: 9/10. Every mutation was on the scratch copy; the copy was restored and re-run green (35/35); `git status` in
`tools/nousr` clean.

## Summary

Counts: High 2 (1, 2), Medium 4 (3, 4, 5, 7), Low 7 (6, 8, 13, 14, 15, 16, 17), Info 5 (9, 10, 11, 12, 18).

High / Medium in one line each:
- 1 (High): knots of a defeated enemy are lost instead of moving to the most-knotted enemy, including across waves.
- 2 (High): the Ultimate's RES -20% is a debuff on every enemy, so E1 and debuff-count effects (her GNSW S5) apply to every Ultimate hit; the kit misses it.
- 3 (Medium): her own Ultimate's Mirage Fizzle (APS) feeds her talent: +1 Slashed Dream and knot per Ultimate that the game blocks.
- 4 (Medium): Quadrivalent Ascendance pays out all stacks after one Ultimate; the kit pays one per Ultimate and so loses overflow.
- 5 (Medium): a Slashed Dream gain clamped at 9 adds a knot in the kit; in the game it adds none (only Quadrivalent).
- 7 (Medium): the technique's Quadrivalent stack and 200% AoE come at every wave; the kit gives the stack at wave 1 only, and the hit has no run warning.

Proposed in-game checks (test plan; short recordings):
- IG-1 (finding 4): get Acheron to 3 Quadrivalent Ascendance stacks (reach 9 Slashed Dream, then let 3 more debuffing actions land
  without ulting), then use her Ultimate. Record the Slashed Dream counter right after it: 3 (all stacks, data reading) or 1 (one per
  Ultimate, the kit)?
- IG-2 (finding 8): right after her Ultimate (no knots on the field, no Quadrivalent stacks), have a teammate whose attack debuffs
  (Silver Wolf's Skill) attack an enemy without knots, with the Affinitive Eidolon unlocked. Does her follow-up trigger on that same
  attack, or only on the next teammate attack?
- IG-5 (finding 5, optional): at exactly 9 Slashed Dream with N knots on the boss, let a teammate debuff the boss once. Do the boss's
  knots stay at N (data reading) or become N + 1 (the kit)?
- Finding 1 needs no check for existence (the talent text says it); optionally count the knots on a wave-2 enemy when wave 1 ended
  with N knots on its last enemy.
