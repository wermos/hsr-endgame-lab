# Independent review: Saber (1014) kit, A Thankless Coronation (23045), `energyOverflow`, Wavestrider Captain timing

Reviewer: fresh agent, 2026-12-11. Read-only review of NouSR branch `kit-saber`, tip `6f3e9b5` (kit commit `05c9010`), in the worktree
`.work/wt-nousr-kit-saber`. I formed the reading from the game text and data first. I did not read the author's ledger rows,
assumptions entries, DESIGN.md additions, `docs/in-game-checks.md` entries or commit messages for this kit. Level code judged assuming
`LevelView` gives true in-game levels (SCAN-BASE is fixed centrally).

## Sources used
- Text: `node tools/gamedata/kit-text.mjs 1014 .gamedata-merged`; `lc-text.mjs 23045 .gamedata-merged`; `lc-text.mjs --set 126 .gamedata-merged`.
- Tables (`.gamedata-merged`): `AvatarConfig` (1014: SPNeed 360), `AvatarSkillConfig` (101401-101408), `AvatarSkillTreeConfig`
  (1014001-1014210), `AvatarRankConfig` (101401-101406).
- Ability config: `.gamedata-full/Config/ConfigAbility/Avatar/Avatar_Saber_00_Ability.json` (all abilities, modifiers and the template
  `TAvatar_Saber_00_SurgeCheck`); dynamic-value names from `ConfigCharacter/Avatar/Avatar_Saber_00_Config.json` `DynamicValues`
  (SkillParam / SkillTreeParam / SkillRank indexes) and the game string hash (`gameHash`, `tools/gamedata/stages/interactions.mjs`);
  PostfixExpr opcodes decoded (00 fixed, 01 dynamic, 02 +, 03 -, 04 *, 05 /, 10 call, 11 end). Light cone `Equip/Equip34.json`
  `Ability23045`; Wavestrider `Equip/Equip33.json` `Ability51261`.
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1000/Saber.ts`, `lightcone/5star/AThanklessCoronation.ts`.
- Renderer and decoded dumps kept in the session scratch folder (not in the repo).

Numbers from the tables (max traces; E3 / E5 values in brackets):
- Basic 101401 Lv6 [Lv7] = 1.0 [1.1], SPBase 20, stance [30,0,0]. Enhanced Basic 101408 Lv6 [Lv7] = [1.5, 2, 1.5, 2.2] ([1.65, 2, 1.65, 2.42]),
  SPBase 30, stance [0,60,0]. Skill 101402 Lv10 [Lv12] = [1.5, 0.75, 3, 0.14] ([1.65, 0.825, 3, 0.154]), SPBase 30, stance [60,0,30].
  Ultimate 101403 Lv10 [Lv12] = [2.8, 1.1, 10] ([3.08, 1.21, 10]), SPBase 5, cost 360, stance [60,120,0]. Talent 101404 Lv10 [Lv12] =
  [3, 25, 0.6, 2, 8, 0.1, 99, 1] (0.66, 0.11); index 5 is not referenced by the ability file. Technique 101407 = [0.35, 2, 2].
- Traces: B1 [0.2, 0.4, 0.2], B2 [120, 0.6, 0.6], B3 [0.5, 2, 0.04, 8].
- Eidolons: E1 [0.6, 1]; E2 [0.07, 0.01, 15]; E3 Basic +1, Enhanced Basic 101408 +1, Ultimate +2; E4 [0.08, 0.04, 3]; E5 Skill +2,
  Talent +2; E6 [0.2, 3, 300, 200].
- Light cone 23045 S1 params [0.36, 0.4, 300, 2, 0.1, 0.4]. Wavestrider 126_4: [2 layers, 0.48, 1 turn].

My reading of the config, item by item (before opening the kit):
- "Can be fully regenerated" = `DV_SurgePoint > 0 AND MaxSP <= CurrentSP + SkillP01[4] x CR + 30 x SPRatio` (template and
  `Skill02_Phase02`). SPRatio = 1 + ERR.
- Skill: at Phase02 start, if the test fails (or CR <= 0): CR += 3 (+3 B3 / E2 layers), capped 99. Else `DV_ExtraDmgRatio = CR x
  (Skill02[3] + E2 0.07)`, added to BOTH `Skill02[0]` (main) and `Skill02[1]` (adjacent) in every hit (hit split 0.1/0.1/0.1/0.7).
  After the hits: CR consumed, `ModifySPNew FixedAddValue = 8 x consumed` (fixed).
- B3's +50% CRIT DMG: `OnBeforeSkillUse` of a Skill, LifeTime 2 (applies to that Skill). Per-CR CRIT DMG: 4% per layer, MaxLayer 8,
  layers added at each CR gain by the gain's size (not capped by the 99 CR cap).
- Ultimate: AoE `Skill03[0]` with stance index 1 (120); then `Skill03[2]` = 10 hits of `Skill03[1]` on random alive enemies, each
  stance `index 0 (60) x 1/10` = 6. Then `Wind_Skill03_buff` (Basic -> Skill11, Skill disabled) until the end of Skill11.
- Enhanced Basic (Skill11): Mana Burst (`Skill03_CD`) re-added at start if B1, then CR += 2; alive enemies counted at start;
  `Skill11[0]` in two 0.5 halves (stance 60 total); between them, to all: `Skill11[2]` if count == 2, `Skill11[3]` if count <= 1, none
  if > 2; no stance on the extra.
- Talent: `OnListenBeforeSkillUse` of any light-team unit (unselectable included, battle events excluded) with an `Ultra` skill:
  DMG +60% LifeTime 2 on Saber, CR += 3. Entry +1 CR at `OnEnterBattle`, wave 1 only. Technique: wave 1 only, ATK +35% LifeTime 2, CR += 2.
- B1 Mana Burst: added at passive start (once per battle) and at each Skill11 start. The template runs on every CR change, every
  energy change (`OnSPChange`) and after each of her skills; when Mana Burst is held and the test holds: +1 Skill Point, if she is
  the turn owner the current skill's delay cost is set to 0, `SetActionDelay 0`, Mana Burst removed.
- B2: `OnSPChange`: when the raw (after-ERR) gain exceeds what was applied, stock += excess, capped 120 (E6 200). Ultimate
  `OnAfterSkillUse`: stock returned as `FixedAddValue`, cleared. Wave-1 entry: SPRatio-of-max below 0.6 -> set to 60%.
- E1 `OnAfterSkillUse` of Skill or the default skill type (Basic and Enhanced Basic): CR += 1. E4: 8% Wind PEN, +4% per Ultimate
  `OnAfterSkillUse`, max 3. E6: Ultimate PEN 20%; counter starts 1: Ult with value > 1 -> `Add` (no value given), else set 3 and +300 fixed.
- Light cone: `OnBeforeSkillUse` of an `Ultra` skill: ATK buff (LifeTime 2), and if MaxSP >= 300: `FixedAddMaxSPRatio` 0.1 and a
  second ATK buff (LifeTime 2).
- Wavestrider 4-pc: `MRelic_126_Sub` `OnBeforeSkillUse` of an `Ultra` skill with 2 layers: adds `MRelic_126_Sub2` (ATK +48%,
  LifeTime 1) BEFORE the Ultimate, then removes the stacks. Help is gained at an ally's `OnListenBeforeSkillUse` when the wearer is
  in that skill's target or sub-target list.
- No `LifeStepImmediately` anywhere in these modifiers (the engine's "a buff gained in her own turn counts from her next turn" fits).

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | **Wavestrider Captain 4-pc ATK +48%: timing** | Text "when the wearer uses their Ultimate". `Ability51261` `MRelic_126_Sub`: `OnBeforeSkillUse`, `ByCurrentSkillType Ultra`, `_Layer == 2` -> `AddModifier MRelic_126_Sub2` (ATK +48%, LifeTime 1) before the Ultimate resolves. | `wavestriderCaptain.ts:45-49` applies it at `actionUsed` (after the Ultimate); header lines 13-14 say so. Computed (probe P1): Saber's ULT request has `'Wavestrider Captain': false`, the following Enhanced Basic has `true`. Computed (P4, real kernel, Saber S1 cone, Talent on): the Ult's price is x1.144 with the switch on. | wrong | High | Not needed (the data is explicit); optional: cast an Ultimate with 2 Help and compare the hit with a 0-Help cast. Fix: apply at `actionStarted` of the wearer's Ultimate (lifetime unchanged). Shared module: Phainon wears 4-pc Wavestrider on the main account, so re-run the Phainon anchors after the fix. |
| 2 | Help detection (Wavestrider) | Help when the wearer is in an ally's skill target / sub-target list, at the ally's `OnListenBeforeSkillUse`. | `watchAllyAbilities` infers targets from buffs / Shields / heals / energy given during the body (`wavestriderCaptain.ts:40-44`). An ally ability that gives the wearer energy without targeting her counts; one that targets her with no effect does not. | unverified | Low | Only if a teammate's energy gift is not a targeted ability. |
| 3 | Charged-Skill test | Template / `Skill02_Phase02`: CR > 0 and 360 <= energy + 8 x CR + 30 x SPRatio; equality counts (`Greater` fails at equality). | `saber.ts:205` `canFill` with `(1 + energyRegen)` and a 1e-9 tolerance; evaluated at the Skill's start after the Skill Point (`:271`). | right | - | - |
| 4 | Charged-Skill multiples | `DV_ExtraDmgRatio = used x (Skill02[3] + Rank02[0])` added to both `Skill02[0]` and `Skill02[1]`. | `:274-285` adds `used x m.skillPerCr` (incl. E2 0.07, `:178`) to main and adjacent. | right | - | - |
| 5 | Charged-Skill energy / uncharged CR | Consumed after the hits for `8 x consumed` fixed; uncharged: +3 CR at Phase02 start (with B3 / E2 layers). | `:273` +3 before the hits; `:287-291` consume after, fixed, then the Skill's 30 (ERR). | right | - | - |
| 6 | Skill toughness, energy, B3 CRIT DMG | Stance 60 / 30; SPBase 30; B3 `OnBeforeSkillUse` LifeTime 2. | `:270` B3 before the hits, `:283-284`, `:291`. | right | - | - |
| 7 | Ultimate multiples and toughness | 280% AoE, stance 120; 10 x 110% random alive, stance 6 each. | `:300-307` (aoe 120 + bounce 10 x 6). | right | - | - |
| 8 | Ultimate cost order vs "when using Ultimate" energy | Data does not say when the 360 are paid relative to `OnBeforeSkillUse`. | `:297` pays before `performAction`; the cone's 36 land on an empty bar. Same result as the other order unless the store is near its cap or B2 is locked. | unverified | Low | Kit's SB-2 (keep). |
| 9 | Ultimate's own +5 energy placement | SPBase 5 (normally credited at the end of the ability). | `:299` before the hits. No observable effect in this kit (store returned afterwards either way). | right (no effect) | Info | - |
| 10 | Enhanced Basic | Skill11: Mana Burst then +2 CR at start; alive count at start; 150% in two halves (stance 60); extra 150% at 2 enemies, 220% at 1, none at 3+, no stance; SPBase 30; +1 SP. | `:251-265`: same order; one 150% part plus one extra part (`:256-259`). Fribbels leaves out the 2-enemy extra; the kit adds it. | right | - | - |
| 11 | Enhanced Basic hit split | Extra lands between the two halves. | One part + extra part. Matters only for kills mid-action or per-hit effects. | right (approximation) | Info | - |
| 12 | Skill disabled after the Ultimate | `Wind_Skill03_buff` from the Ult's end to Skill11's end: `AttachSkillTypeDisable Skill`, Basic -> Skill11. | `:308`, `:343-351`. | right | - | - |
| 13 | Talent | Any light-team unit's Ultimate, before it (her own included): DMG +60% (E5 66%) LifeTime 2, +3 CR. | `:230-234` at `actionStarted`, `isAlly`, alive check; Fribbels `talentDmgBuff`; level delta `:182`, `:331`. | right | - | Kit's SB-3 (own Ultimate counts; data agrees). |
| 14 | Talent entry CR, Technique | Wave 1 only: +1 CR; Technique ATK +35% LifeTime 2 and +2 CR. | `onBattleStart` `:395-403` (once per battle; the stage test pins it). | right | - | - |
| 15 | B1 Mana Burst | Held from battle start and from each Skill11 start; check on every CR change, energy change and after her skills; +1 SP; act at once. | `:191`, `:207-218`, `:226-237`, `:253`; advance 100% (test "next turn comes before anyone else's" pins the own-turn case). Computed (P3, E6): after the 1st Ult energy 305, CR 4; the Enhanced Basic fires Mana Burst (SP 4 -> 5, AV 0). | right | - | - |
| 16 | Mana Burst ties | `SetActionDelay 0`; order vs other units at 0 not in the data. | Engine tie rule (advance). | unverified | Low | Kit's SB-5 (keep). |
| 17 | B2 overflow store | Raw gain after ERR minus applied, any source (fixed included), cap 120 / E6 200; returned fixed after the Ult; wave-1 60% floor. | `:222-225`, `:311-315`, `:397`. | right | - | - |
| 18 | Engine `energyOverflow` (`party.ts:497-507`) | As in 17. | Emits `scaled - added` (after ERR, or the fixed amount) when > 1e-9, after `energyGained`; none for a downed unit, a unit without energy or a zero gain. Only Saber reads it. | right | - | - |
| 19 | B3 per-CR CRIT DMG | 4% per CR gained, MaxLayer 8, layers by the gain's size even at the 99 cap. | `:213-216`, `:329`; Fribbels `coreResonanceCdBuff` false. | right | - | - |
| 20 | E1 | Ult DMG +60% (`OnBeforeHitAll` Ultra); +1 CR after Skill and default-type skills (Basic and Enhanced Basic). | `:239-241` in all three; `e1DmgBuff`. | right | - | - |
| 21 | E2 | 1% DEF ignore per CR gained, max 15; +7% per CR on a charged Skill. | `:216`, `:333` (Fribbels' 15 minus missing layers), `:178`. | right | - | - |
| 22 | E4 | 8% Wind PEN; +4% after each Ult (`OnAfterSkillUse`), max 3. | `:316`, `:334`. | right | - | - |
| 23 | E6 | Ult PEN 20%; store 200; +300 fixed after Ults 1, 4, 7, ... (counter 1 -> 3 -> 2 -> 1). | `:317-323`. The config's `Add` has no explicit value; -1 is the only reading that matches the text. | right | Low | Kit's SB-E6 (keep; only E6). |
| 24 | Levels | Enhanced Basic 101408 levels with Basic (tree point 1014001, E3 +1); Talent index 2; Skill index 3. | `:171-182` ratio / delta against `data/levels/1014.json` (table matches the merged `AvatarSkillConfig`); `levelsModelled` all four abilities and B1-B3. | right | - | - |
| 25 | Fribbels F1 (1-5 enemies) | - | Computed (P2, real kernel): per-100% ULT / BASIC / SKILL prices identical for 1-5 enemies (no Ashblazing in her kit's path). Switches `enhancedBasic` / `enhancedSkill` false, `coreResonanceStacks` 0. | right | - | - |
| 26 | A Thankless Coronation | CRIT DMG stat; `OnBeforeSkillUse` Ultra: ATK +40% LifeTime 2, and with MaxSP >= 300: 10% of Max Energy fixed and ATK +40% LifeTime 2. | `aThanklessCoronation.ts:42-50` at `actionStarted` (before the hits), both durations 2 own turns, fixed energy, `>= 300`. | right | - | - |
| 27 | Thresholds on expected energy | Game energy from enemy hits is discrete. | Charged and Mana Burst tests on EV energy (documented approximation). | right (approximation) | Info | - |
| 28 | Talent SPBase 10 | Not used by any ability in the file. | Not modelled. | right | Info | - |

Severity counts: High 1 (#1), Medium 0, Low 4 (#2, #8, #16, #23; #23's verdict is right, kept Low for the unstated `Add`),
Info 4 (#9, #11, #27, #28). The other 19 rows are right with no severity.

## Mutations (kit tests: `src/kits/saber.test.ts`, 32 tests)
Run without touching the worktree: the kit was copied to the scratch folder, mutated, and swapped in through a vitest alias of
`./saber` (unmutated copy: 32/32 pass, so the swap was in effect).
- M1 charged bonus on the main target only: caught (1 failed).
- M2 Talent CR 3 -> 2: caught (7).
- M3 charged test without ERR on the Skill's 30: caught (1).
- M4 E6 +300 on every Ultimate: caught (1).
- M5 no 2-enemy Enhanced Basic extra: caught (2).
- M6 B3 cap 8 -> 9: caught (1).
- M7 store not returned after the Ultimate: caught (2).
7/7 caught. Gap: no test pins Wavestrider's ATK on the Ultimate that consumes Help (the module's own timing is the bug in #1).

## Probes (scratch, Computed)
- P1: Saber + 4-pc Wavestrider, an ally whose Basic gives her 1 energy twice (2 Help), then her Ultimate: ULT request
  `'Wavestrider Captain': false`; next Enhanced Basic `true`.
- P2: real kernel, Saber E0, 1-5 enemies: per-100% ULT = BASIC = SKILL = 9056.428 at every count.
- P3: E6: 305 energy and 4 CR after the 1st Ultimate; the Enhanced Basic fires Mana Burst (SP +1, AV 0).
- P4: real kernel, Ultimate price with the Wavestrider switch on / off: 1.1437.

## Summary
The Saber kit, the light cone and the `energyOverflow` event match the game data item by item; the decoded config agrees with the
kit's own header on every mechanic I checked (charged test incl. the Skill's 30 at ERR, the per-CR bonus on both blast targets, Mana
Burst triggers and the own-turn delay cost, the overflow store, the 2-enemy Enhanced Basic extra Fribbels omits, E6's 1-in-3).
One real error, outside the kit: Wavestrider Captain's 4-pc ATK +48% is applied after the Ultimate instead of before it
(`OnBeforeSkillUse`), so the Ultimate that consumes Help misses it (Saber's Ultimate x1.144). It is a shared module: the main
account's Phainon wears 4-pc Wavestrider, so the fix needs a re-run of his anchors.

Proposed test-plan text: none required for #1 (data explicit; per "faithful to the game by default"). Keep SB-2, SB-3, SB-5, SB-E6
as the kit lists them; optional for #1: "Phainon (4-pc Wavestrider): get 2 Help, cast the Ultimate, and check that the ATK +48% icon
is present during the Ultimate's hits (or compare a 2-Help and a 0-Help Ultimate)."
