# Independent review: Anaxa (1405), Tribbie (1403), Hyacine (1409), inherited from upstream NouSR

Reviewer: fresh agent, 2026-12-06. Read-only review of `tools/nousr` at the working tree of that date (no fixes made, `dist/`
not rebuilt). I formed each reading from the game text and the decoded ability configs first, then read the code; I did not
take the code's comments on trust.

Account (newest export): all three at E0, max traces and levels (project rule). Light cones: Anaxa The Great Cosmic
Enterprise S5, Tribbie If Time Were a Flower S1, Hyacine Memory's Curtain Never Falls S5. Relics: Anaxa 4-pc Eagle of
Twilight Line + Izumo, Tribbie 4-pc Poet of Mourning Collapse + Bone Collection, Hyacine 4-pc Warrior Goddess + Giant Tree.
No Cyrene on the account, so every Ode finding is a nit for this account. At E0 the eidolon branches were read but matter
less; findings on them are nits.

Sources used:
- Text: `node tools/gamedata/kit-text.mjs 1405|1403|1409 .gamedata-merged`; `lc-text.mjs 22004 / 23038 / 24005 / 23037 / 23042`,
  `--set 110 / 314 / 124 / 319 / 125 / 320`.
- Tables: `.gamedata-merged/AvatarSkillConfig.json` (140502 SPBase 6, StanceDamageDisplay 10, ParamList [0.7, 4, 0.2] at Lv10;
  140302 SPBase 30; 140902 SPBase 30, [0.08, 160, 0.1, 200]).
- Ability configs, fetched for this review with the project helper (datamine 957e082, gitignored `.gamedata-stages/`):
  `node tools/gamedata/fetch.mjs --extra Config/ConfigAbility/Avatar/Avatar_Anaxa_00_Ability.json
  Config/ConfigAbility/Avatar/Avatar_Tribbie_00_Ability.json Config/ConfigAbility/Avatar/Avatar_Hyacine_00_Ability.json
  Config/ConfigAbility/Servant/Servant_HyacineServant_00_Ability.json`.
  PostfixExpr opcodes as used in the repo (`rotations.mjs:216`): `01 i` push dynamic i, `00 i` push fixed i, `02` add, `04`
  multiply, `05` divide, `11` return. `0B` (a comparison) and `0D` (select) are inferred from their one use below.
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1400/{Anaxa,Tribbie,Hyacine}.ts`.

## Summary

| Kit | wrong | missing | unverified | nit | Mutations caught / run |
|---|---|---|---|---|---|
| Anaxa | 3 | 2 | 2 | 3 | 10 / 10 |
| Tribbie | 1 | 0 | 2 | 2 | 8 / 10 |
| Hyacine | 2 | 0 | 1 | 3 | 12 / 13 |

What the data settles in the kits' favour (three open IN-GAME CHECKs can be closed): Anaxa's Skill gives 6 energy per instance
(30 per Skill; docs/in-game-checks.md check 7, the largest open energy question for this team); each added Skill instance removes
half the designated hit's toughness (15 internal); a hit's own weakness implant lands after its damage (OnAfterHit).

What could move endgame results most: AN-1 (extra Skill cast too early on stage enemies), AN-2 (Sublimation strips Wind RES
with no data support), AN-3 (implants and Sublimation never enable breaks). All three are zero under the default scenario
weaknesses `'all'` and bite in real stages (MoC / PF / AS stage runs, so P31, P34 and P35 may lean optimistic for the
The Herta / Anaxa team).

## Anaxa (1405)

Text and data agree with the code on: Basic 100% / +20 energy (+10 Roaming Signifier) / +1 SP / toughness 30; Skill 70% x (1 + 4)
bounce, -1 SP, +20% Skill DMG per attackable enemy (Fribbels `context.enemyCount * 0.20`; the battle passes the live count in a
stage, `battle.ts:2014`); Ultimate 160% AoE, 140 cost, +5, toughness 60; Talent 30% Disclosure at 5+ types, 3-turn implants with
priority to missing types; Roaming Signifier (turn start, no enemy holds `MAvatar_Anaxa_00_Passive_Mark`: `OnPhase1`);
Imperative Hiatus and Qualitative Shift through Fribbels' own switches. Kernel use matches Fribbels' `Anaxa.ts` (per-enemy
`exposedNature`, `enemyWeaknessTypes`, `skillHits`; partial Disclosure injected as DMG% x chance, which is exact because DMG% is
additive).

| ID | Sev. | Where | Game text / data | Code | How much it matters | Suggested fix |
|---|---|---|---|---|---|---|
| AN-1 | **wrong** | `anaxa.ts:426-439` (`afterAction`), header 79-81; test `anaxa.test.ts:312` pins it | Text: "after using Basic ATK or Skill on them, unleashes 1 additional instance of Skill". Data: `MAvatar_Anaxa_00_PassiveSkill` **`OnBeforeSkillUse`**: if the skill is Basic or Skill AND `SkillTargetEntityList` already holds `MAvatar_Anaxa_00_Passive_Mark` (Disclosure) AND not the free Skill -> `TurnInsertAction ControlSkill02` on that target (`IgnoreBPDec`). Disclosure is read **before** the action. | Reads Disclosure **after** the action, so the implants the Basic/Skill itself landed count. | Zero under `'all'`. In stages, every enemy that enters with fewer than 5 types and is pushed to 5 by one Skill (e.g. 3 types: the 5 hits take it to 7) gets an extra Skill the game does not cast: about one full Skill (5 x 70%, +30% Disclosure, +30 energy) per fresh enemy, wave or implant expiry. Medium to high for his share in stage runs. | Read `disclosure(target)` before `performAction` and cast after it at that chance; keep "target defeated -> random enemy". Flip test 312's expectation; add a test "4 types + Basic: no extra Skill this action, one on the next". |
| AN-2 | **wrong** (likely) | `anaxa.ts:510`, header 56-58; test `anaxa.test.ts:461` pins it | Text: Sublimation inflicts the seven Weaknesses. Data `MAvatar_Anaxa_00_UltraDebuff` `OnStack`: `StackWeakness Attach` for each type, the CC flags; **no RES property** anywhere in it. Precedent: Silver Wolf's implant states its RES reduction separately, so a weakness does not lower RES by itself. | Injects `RES_PEN` = the enemy's Wind RES on every Anaxa hit while the enemy is Sublimated and the scenario list lacks Wind. | Up to x1.25 on his Ultimate and on any hit before that enemy's turn, against enemies not weak to Wind (stages only). Medium. | Drop the injection (keep `ignoresWeakness` for toughness). Settle with AN-C2 first. |
| AN-3 | **missing** | NOT MODELLED `anaxa.ts:108-111`; `battle.ts:812-821, 1412` | Text: implants and Sublimation give real Weaknesses; Sublimation "Physical, Fire, Ice, Lightning, Wind, Quantum, and Imaginary". In game every ally can then reduce toughness. | The engine's weakness list ignores implants; only his own Ultimate hit ignores it (`ignoresWeakness`). Teammates (and his Skill/Basic) cannot break an enemy weak only through him. | Stages where the team's types are not native weaknesses: Sublimation is the team's break window (The Herta's multi-hit Skill), lost entirely. Breaks bring delay, the 0.9 -> 1.0 broken multiplier and Break DMG. Medium. Also the kernel's `elementalWeak` (RES 0) for teammates stays off, which is right per AN-2. | Engine hook (design call for the maintainer): a per-enemy "extra weaknesses" source in `Battle.weaknessesOf` (toughness only), fed by Sublimation (certain) and implants (chance-weighted toughness). |
| AN-4 | nit (data settles) | header 64-66 IN-GAME CHECK; `TOUGHNESS_SKILL_INSTANCE` | `Anaxa_00_Skill02_SingleHit`: `StanceValue` = designated `StanceValue` / 2 (`AQAAAAUR`, fixed 2). | 15 internal per added instance. | Correct. | Replace the IN-GAME CHECK with the data citation. |
| AN-5 | wrong (nit: no Cyrene) | `anaxa.ts:381`; test `anaxa.test.ts:764` pins 48 | Designated hit `SPHitRatio` 1; each bounce `SPHitRatio` = `(dyn A ? dyn B) ? 1 : 0` (`AQABAQsAAAABDRE=`, fixed [1, 0]), where A is the bounce counter `_count` and B the term that `ADF_LoopCount = B + (Ode term)` adds to. The base bounces give energy, the Ode's extra 3 give none (the direction of `0B` is inferred: the other way round would give energy only to the Ode's bounces). | 6 per instance including the Ode's: 48 with the Ode. | Settles check 7 for the base Skill at **30** (6 x 5), matching the code. With Cyrene's Ode: 30, not 48. | Count `SKILL_ENERGY * (1 + SKILL_ADDED_INSTANCES)` regardless of the Ode; close check 7 citing the data. |
| AN-6 | nit (data settles) | header 75-78 IN-GAME CHECK | `OnAfterHit` -> `TAvatar_Anaxa_00_AddWeakness`. | Each instance priced before its own implant; the next sees it. | Correct. | Replace the IN-GAME CHECK with the citation. |
| AN-7 | unverified | `anaxa.ts:297` (`lacking`) | `TAvatar_Anaxa_00_AddWeakness` odds per type: 1000 if the enemy lacks it, 0.000999 if it has it but not innately (`AllDefault` false: Sublimation or an earlier implant), unset (0) if innate; then a second step (`AQABAQAAAwABEAIR`, hash 696029444) I could not decode. | During Sublimation a new Type with chance (7 - E[types without Sublimation]) / 7. | If the second step is neutral, the data gives (7 - innate - live implants) / (7 - innate): e.g. 3 innate, none live: 1.0 against the kit's 0.57. Decides whether the enemy keeps 5+ types after Sublimation ends (extra Skill, Roaming Signifier). Low to medium, stages only. | Decode op `0x10`/the 696029444 term, or AN-C5; then make `lacking` the data's ratio. |
| AN-8 | missing | `anaxa.ts:482` | `UltraDebuff` `OnStack`: `DisableAction` only if `MDF_HaveCTRLResistance` = 0 **and** the enemy has none of `Endurance`, `EnduranceLogicOnly`, `EnduranceEnemyOnly`, `EnduranceEnemyLogicOnly`. Monster configs carry `Endurance` (e.g. AS node 1's Daybreak Forcefield, `data/stages/as-3023-4-node1.json:643`). | Checks Control RES only. | An enemy in an Endurance state skips its turn in the sim but acts in game. Low (few such states), but it is a free turn for the team when wrong. | Expose an "endurance" flag from the enemy mechanics and test it with the Control RES rule. |
| AN-9 | unverified | `anaxa.ts:121-123, 445, 456` | Roaming Signifier and the Skill/Basic energy use `ModifySPNew` / `SPHitRatio`; whether `ModifySPNew` scales with ERR is not in the data I hold. | All scaled by ERR. | Low unless he wears an ERR rope (+19.4% on 30 per idle turn). | Leave; AN-C4 covers it. |
| AN-10 | nit | `anaxa.ts:427` | Text: "If the target has been defeated before the additional Skill is used, it will be cast on one random enemy instead." | Uses `battle.primary` after the action. | Only in stage runs when the primary dies to the Basic/Skill. Low. | Verify `battle.primary` retargets to a living enemy; a test with a kill. |

Proposed IN-GAME CHECKs (Anaxa):
- **AN-C1 (AN-1, extra Skill timing).** Overworld or Simulated Universe fight against a lone enemy with exactly 3 Weaknesses, none
  Wind, no Technique, no other implanter in the team. Record: Anaxa's first action = Skill on it. Sim reading: the Skill is followed at
  once by a second Skill (5 more hits). Data reading: no extra Skill now; his next Basic ATK is followed by one (implants still up).
  Count the Skill animations.
- **AN-C2 (AN-2, Sublimation RES).** Same lone enemy (not weak to Wind). Turn 1: Skill (it now has 7 types for 3 turns). Turn 2:
  Basic ATK, note the damage number and whether it crit. Then, when his next turn comes up, cast the Ultimate first and Basic ATK in
  that turn before the enemy acts; note the Basic number. Two non-crit (or two crit) Basics: ratio about 1.25 = the RES is removed
  (sim); about 1.0 = not (data). Repeat once if a crit spoils the pair.
- **AN-C3 (existing check 32, Sublimation turn).** Ultimate on a wave with a normal mob (Control RES 0) and an elite/boss; watch
  whether the mob's next turn is skipped (no attack, its icon passes) and whether the boss acts.
- **AN-C4 (existing check 7, now data-backed).** Energy before/after one Skill on a lone enemy: 30 (x ERR). Cheap confirmation.
- **AN-C5 (AN-7).** Ultimate on a lone enemy with 3 innate types and no live implants; read its weakness icons after its turn
  (Sublimation gone): how many implanted types remain from the Ultimate hit (data reading: the Ult's 1 hit always adds a new type).

## Tribbie (1403)

Text and data agree with the code on: Basic 30% / 15% HP blast, +20, +1 SP, toughness 30/15; Skill +30, Numinosity 3 turns (start of
her turns), RES PEN 24%; Ultimate 30% HP AoE, Zone 2 turns, Vulnerability 30%, toughness 60, cost 120, +5; Zone Additional DMG
12% HP per target hit, all on the hit enemy with the highest current HP (`MAvatar_Tribbie_00_SKL03_Buff_Buff`: per attack,
`SetDynamicValueByAttackTargetCount`, `TargetSortByProperty CurrentHP`); talent follow-up 18% HP AoE once per character until her
Ultimate (`MAvatar_Tribbie_00_CanTriggerInsertTag`, characters only: `RemoveServant`); Lamb 72% x up to 3; Pebble 30 at the
first wave only and 1.5 per target hit by any ally but her (memosprites included: the aura targets the team without
`RemoveServant`). Kernel use matches Fribbels' `Tribbie.ts` (`uniqueTickCoefficient: 1`, Zone hit priced as UNIQUE / hit 1).

| ID | Sev. | Where | Game text / data | Code | How much it matters | Suggested fix |
|---|---|---|---|---|---|---|
| TB-1 | **wrong** | `tribbie.ts:162-166`; test `tribbie.test.ts:658` pins it | Text: "9% of the sum of all ally characters' Max HP". Data `MAvatar_Tribbie_00_SKL03_PointB2` `OnStack` / `_ListenHPChange`: sums over the whole team with `EntityTypeMask: Avatar` (Tribbie included) of `MaxHP - HPConvert`, so her own Max HP counts, minus the converted HP itself (no self-loop). | Sums the other allies only. | Adds 9% of her own Max HP (about 550 at her current ~6,200) to her Max HP while the Zone is up: about +5-7% on all her damage in the Zone. Her share of team damage is moderate: about 1% of team damage. Low to medium. | Sum every character's party Max HP; hers without the Glass Ball part (the party HP does not carry it anyway, NOT MODELLED). Update test 658. |
| TB-2 | unverified | `tribbie.ts:237-245` | `TurnInsertAbility Avatar_Tribbie_00_Insert` has `PreCheck: AbilityOwnerInsertUnusedCount, Count 1`, and the ally's trigger tag is removed before that check. Read: while one talent follow-up is queued and unused, a second ally Ultimate removes its tag but queues none. | One follow-up per ally Ultimate, immediately. | Ultimates chained before her follow-up resolves (battle start with full energy, the user's ult bursts) would give 1 follow-up in game, 2-3 in the sim: 18% HP AoE + 12 energy (If Time Were a Flower) + a Lamb stack each. Low to medium. | AN-like check first (TB-C2); if confirmed, the engine needs "queued insert pending" state. |
| TB-3 | unverified | `tribbie.ts:21-22, 240, 365` | Pebble uses `ModifySPNew`; ERR scaling not settled by the data held. | Scaled by ERR. | Only if she wears ERR. Low. | TB-C3. |
| TB-4 | nit | `battle.ts` `highestHpAmong`; DESIGN K10 | Data: `TargetShuffle` then sort by current HP: ties go to a random tied enemy. | Ties go to the primary, else the first in order (guarded with a warning). | Expected value would split the tie evenly. Low (already guarded). | Split the instance over tied enemies. |
| TB-5 | nit (tests) | `TALENT_ENERGY`, `TOUGHNESS_TALENT` | Talent: energy +5, toughness 0/15/0. | Correct values. | Both mutations survived (no test reads them). | Add assertions to the talent tests. |

Proposed IN-GAME CHECKs (Tribbie):
- **TB-C1 (TB-1).** Team without Hyacine (After Rain changes Max HP), all four characters' Max HP read on the character screen first.
  Tribbie uses her Ultimate, then her Basic ATK on a single enemy; note the non-crit Basic number. Ask
  `framework/relics/predict.ts` / the sim for both readings (her own HP in the 9% sum or not): about 5% apart.
- **TB-C2 (TB-2).** Two allies with full energy: queue both Ultimates back to back (tap the second the moment the first
  animation starts). Count Tribbie's talent follow-ups: 1 (data reading) or 2 (sim).
- **TB-C3 (TB-3, only if she wears ERR).** Energy before/after one ally Basic ATK on one enemy outside her own turn: 1.5 or 1.5 x (1 + ERR).

## Hyacine (1409)

Text and data agree with the code on: Basic 50% HP, +20, +1 SP; Skill +30, -1 SP, heals 8% + 160 (Little Ica 10% + 200 = 1.25x);
Ultimate 140, +5, heals 10% + 200 (Ica 12% + 240 = 1.2x) then After Rain 3 turns (`MServant_HyacineServant_00_MaxHpHalo`,
`LifeStepMoment: ModifierPhase1End`), Max HP +30% + 600; Ica's Max HP 50% of hers; summon energy 15 (+30 first); 30% advance on
Ica leaving; Rainclouds 20% of the tally, clears 50%, toughness 30; Gloomy Grin, Halt as Fribbels does them. Kernel use matches
Fribbels' `Hyacine.ts` (the tally hit priced as `share x tally / reference heal` cancels the reference heal exactly).

| ID | Sev. | Where | Game text / data | Code | How much it matters | Suggested fix |
|---|---|---|---|---|---|---|
| HY-1 | **wrong** | `hyacine.ts:410-432` (`flush`); test `hyacine.test.ts:296` pins it | `MServant_HyacineServant_00_Passive`, `OnListenBeforeTurnPhase1End` and `OnAfterSkillUse` (any skill or insert ability): `Retarget` the flagged allies with **`MaxNumber 1`** -> ONE `LoseHPByRatio` (4% of Ica's Max HP); then heal **every** flagged ally (2% + 20, flags cleared) and, in After Rain, ONE `HealHP` on the whole team. | Per ally that lost HP: one 4% cost, one heal, and in After Rain one more whole-team heal. | An enemy AoE on 4 allies in After Rain: sim 4 team heals + 4 costs (16% of Ica's HP), game 1 + 1 (4%). Inflates the tally (Rainclouds) and drains Ica faster (earlier leave -> 30% advance + resummon energy). Low to medium (Ica's damage share is small). | One cost and one whole-team heal per check; heal each flagged ally once. Flip test 296. |
| HY-2 | **wrong** (likely) | `hyacine.ts:350-366`; test `hyacine.test.ts:158` pins it | Text: "When Hyacine or Little Ica provides healing, increases Little Ica's DMG dealt by 80% for 2 turn(s). Stacks up to 3". Data: Hyacine's `OnBeforeDealHeal` and Ica's `OnBeforeDealHeal` each `AddModifier MAvatar_Hyacine_00_Passive_Effect`, `LayerAddWhenStack 1`, in the same callback pair whose `OnAfterDealHeal` adds ONE heal's value to the tally: a per-heal (per target) event. | One stack per source per action. | Any AoE heal (Skill, Ultimate, an After Rain team heal) gives 3 stacks at once in game, 1 in the sim. Worst case is the first Rainclouds after her Ultimate (the largest tally): +80% against +240%, roughly 0.6x its damage. Partly offset by HY-1. Low to medium. | One stack per `healed` event (capped at 3); flip test 158. HY-C1 settles it cheaply. |
| HY-3 | unverified | `hyacine.ts:352` | `SetDynamicValueByHealDataProperty` with no property named; whether that includes overheal is not in the data. | Tally += restored + overheal. | Large: the Technique heal at battle start is all overheal (allies at full HP), as are most heals on a healthy team. Could halve or double the Rainclouds tally. Low to medium team-wide. | Existing docs check 10 (`docs/in-game-checks.md:128`) asks it; keep. |
| HY-4 | nit | `hyacine.ts:97-98`; `warriorGoddessOfSunAndThunder.ts:19-21` | - | Both headers say Warrior Goddess ignores memosprite heals; the module counts `battle.memospritesOf(me)` (`warriorGoddessOfSunAndThunder.ts:50`). | Stale docs only. | Delete both notes. |
| HY-5 | nit (tests) | `TOUGHNESS_MEMO_SKILL` (`hyacine.ts:131, 393`) | Memosprite Skill toughness 0/30/0. | Correct. | The mutation 30 -> 0 survived although test 212's title claims it. | Assert the toughness in test 212. |
| HY-6 | nit | `hyacine.ts:442-453` | Data triggers: before turn phase 1 ends and after any skill / insert ability (`CallBack_SettleSkillOrInsertAbility`); the after-action callbacks `OnActionEnd` / `OnListenActionEnd` are empty. | Turn start, turn end and every `actionUsed`. | Same checks in practice, except a turn end without an action (e.g. a skipped turn). Negligible. | None needed; cite the data in the header. |

Proposed IN-GAME CHECKs (Hyacine):
- **HY-C1 (HY-2).** Start a battle (Technique off, so no earlier heal), Hyacine's first action = Skill (summons Little Ica, heals the
  team). Tap Little Ica and read the stack count of the Talent's DMG buff: **3** (data reading) or **1** (sim).
- **HY-C2 (HY-1).** In After Rain, let an enemy hit 3-4 allies with one AoE. Record Ica's HP bar before/after its talent fires
  (4% vs 12-16% drop) and count the green numbers on an unhurt ally: one team heal (data) or one per hurt ally (sim).
- **HY-C3 (existing check 10, HY-3).** Technique on, all at full HP, Skill then Ultimate: Ica's first Rainclouds number against the
  sim's two predictions (tally with and without overheal).

## Light cones and sets on these three

Read against `lc-text.mjs`: The Great Cosmic Enterprise (reads Anaxa's per-enemy count; correct), If Time Were a Flower (Presage at
battle entry and after her follow-ups, +21 / +12 energy; correct), Memory's Curtain Never Falls (S5 16% team DMG after her Skill,
memosprites included; correct), Poet of Mourning Collapse, Eagle of Twilight Line (25% advance after the wearer's Ultimate),
Izumo, Bone Collection, Giant Tree, Warrior Goddess: no wrong values found. Only the stale Warrior Goddess header (HY-4).

## Tests and mutation checks

Baseline: the three files pass (149 tests). Each mutation was applied to the source, the kit's test file run with
`node node_modules/vitest/vitest.mjs run src/kits/<kit>.test.ts`, and the file restored byte for byte (checked).

| Kit | Mutation | Result |
|---|---|---|
| Anaxa | instance toughness 15 -> 10; implant 3 turns -> 2; Roaming Signifier 30 -> 20; Disclosure threshold 5 -> 4; Skill energy without the designated hit; Sublimation RES injection off; Basic trace energy 10 -> 0; Basic implant removed; Ult toughness 60 -> 30; Ult energy 5 -> 0 | all 10 caught |
| Tribbie | Pebble 1.5 -> 1; Glass Ball includes herself; Lamb 3 -> 2 turns; talent not once per ally; Pebble start 30 -> 20; Zone 2 -> 3 turns; Numinosity 3 -> 2; Ult energy 5 -> 0 | caught |
| Tribbie | **talent energy 5 -> 0; talent toughness 15 -> 0** | **survived** |
| Hyacine | Ica Ult heal 1.2 -> 1.25; Ica Skill heal 1.25 -> 1.2; Ica cost 4% -> 5%; leave advance 30% -> 25%; memo energy 5 -> 0; stack per heal; tally without overheal; Ult energy 5 -> 0; stack 2 -> 3 turns; Rain 3 -> 2 turns; summon energy 15 -> 10; Rain team heal off | caught |
| Hyacine | **Rainclouds toughness 30 -> 0** | **survived** |

The tests are thorough on the kits' own readings, but several pin readings the data contradicts (Anaxa 312, 461, 764; Tribbie 658;
Hyacine 158, 296), so they guard the code rather than the game there. The game numbers that are pinned (multipliers, energy, durations)
match the text.

## Proposed rows for `framework/validation/assumptions.md`

| # | Area | Assumption | Why we think so | Impact | How to check |
|---|---|---|---|---|---|
| AN1 | Anaxa | **Extra Skill reads Disclosure before the Basic/Skill** (data `OnBeforeSkillUse`); the kit reads it after (AN-1) | Ability config `MAvatar_Anaxa_00_PassiveSkill` | Medium-high in stage runs (one extra Skill per fresh enemy); none under `'all'` | AN-C1 |
| AN2 | Anaxa | **Sublimation adds Weaknesses only, no RES change**; the kit removes Wind RES (AN-2) | `MAvatar_Anaxa_00_UltraDebuff` has `StackWeakness` and no RES task; Silver Wolf precedent | Medium (x1.25 on Ult vs non-Wind-weak enemies) | AN-C2 |
| AN3 | Anaxa | Implants and Sublimation do not enable breaks in the engine (K28, AN-3) | Engine has one weakness list per enemy | Medium in stages with poor weakness coverage | Design decision, then a stage A/B |
| AN4 | Anaxa | Skill energy 6 per instance for the designated hit + 4 bounces (30); the Ode's extra bounces give 0 (AN-5) | `SPHitRatio` 1 per base hit; `(_count ? base) ? 1 : 0` on bounces (`0B` direction inferred) | High if wrong (Ult frequency); data now supports 30 | AN-C4 (cheap) |
| AN5 | Anaxa | Sublimation-time implant picks a new type with (7 - innate - live) / (7 - innate) (AN-7) | Implant odds 1000 / 0.000999 / 0 by type state; one step undecoded | Low-medium (Disclosure after the Ult) | AN-C5 |
| AN6 | Anaxa | Sublimation's turn skip needs Control RES 0 and no Endurance flag (AN-8) | `UltraDebuff` `OnStack` predicate | Low | AN-C3 on an enemy in a shield/Endurance state |
| TB1 | Tribbie | **Glass Ball sums every character's Max HP including hers** (minus the converted part) (TB-1) | `MAvatar_Tribbie_00_SKL03_PointB2` sums `EntityTypeMask: Avatar` over the team | Low-medium (~5-7% of her damage in the Zone) | TB-C1 |
| TB2 | Tribbie | A second ally Ultimate while her follow-up is still queued gives no second follow-up (TB-2) | Insert `PreCheck AbilityOwnerInsertUnusedCount 1`, tag removed first | Low-medium (ult chains) | TB-C2 |
| TB3 | Tribbie | Pebble energy scales with ERR (TB-3) | `ModifySPNew`, undecided | Low | TB-C3 |
| HY1 | Hyacine | **Take Sky in Hand: one 4% cost and one team heal per check**, every hurt ally healed once (HY-1) | `MServant_HyacineServant_00_Passive`: `Retarget MaxNumber 1` around the cost and the team heal | Low-medium (tally, Ica's lifetime) | HY-C2 |
| HY2 | Hyacine | **Talent DMG stack per heal dealt (per target)**, so an AoE heal gives 3 (HY-2) | `OnBeforeDealHeal` per heal, paired with a per-heal tally add | Low-medium (Rainclouds damage) | HY-C1 |
| HY3 | Hyacine | The tally counts overheal (HY-3) | Unnamed heal-data property | Low-medium (tally size) | HY-C3 / docs check 10 |

## Notes for the caller

- Four datamine files were added to the gitignored `tools/nousr/.gamedata-stages/` by the project's fetch helper (paths above).
- During the run `git -C tools/nousr status` once showed `src/kits/fuXuan.ts` modified (a `turnStart` -> `turnEnd` mutation) that
  this review did not make; it was gone on the next check, so another session was mutation-testing Fu Xuan at the same time.
