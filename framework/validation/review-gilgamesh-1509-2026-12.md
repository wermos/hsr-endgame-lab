# Independent review: Gilgamesh (1509), his Joint ATK with Saber (1014), On the Fall of an Aeon (24000), I Am As You Behold (23062)

- Reviewer: fresh agent (kit-review skill, AGENTS.md K5 / S10), 2026-12-13.
- Reviewed: NouSR branch `kit-gilgamesh`, commit b9bba89 (worktree `.work/wt-nousr-kit-gilgamesh`): `src/kits/gilgamesh.ts`,
  `src/kits/gilgamesh.test.ts`, Saber's changes in `src/kits/saber.ts` (diff against `acct-integration`),
  `src/equipment/onTheFallOfAnAeon.ts`, `src/equipment/iAmAsYouBehold.ts`, `src/equipment/gilgameshCones.test.ts`,
  `src/kernel/fribbels/gilgamesh.integration.test.ts`, `data/levels/1509.json`, and the registrations (`kits/index.ts`,
  `equipment/index.ts`, `tools/gamedata/level-tables.mjs` ROSTER, `levelTables.test.ts`, `run.test.ts`, `sweep.integration.test.ts`).
- Formed the reading from the game text and data first (scratch `reading.md`, written before the kit was opened). Not read
  before the table: `docs/kit-text/1509.txt`, `docs/in-game-checks.md`, the branch's commit messages, STATUS / notes files.
  Disclosure: after the reading was written, while locating the end of the kit's header, I saw the first ~60 characters of
  `gilgamesh.ts` lines 8-40, Saber's header diff (the joint-attack paragraph), and two header lines (47, 64) in a grep for line
  numbers. None of it changed a verdict; every verdict below rests on the game data cited.

## Sources used
- Text: `node tools/kit-text.mjs 1509`, `... 1014`, `node tools/lc-text.mjs 24000`, `... 23062` (run from `tools/nousr`).
- Tables (`.gamedata-merged`): `AvatarConfig` / `AvatarSkillConfig` / `AvatarSkillTreeConfig` / `AvatarRankConfig` /
  `AvatarPromotionConfig` rows of 1509 and 1014; `EquipmentConfig` / `EquipmentSkillConfig` rows of 24000 and 23062.
- Ability configs: `Avatar_Gilgamesh_00_Ability.json`, `Avatar_Saber_00_Ability.json`, `Avatar_Gilgamesh_00_Config.json` (ReadInfo
  SkillParam / SkillTreeParam / SkillRank maps), `Equip44.json` / `EquipmemtAbility.json` (the cones).
- Fribbels: `vendor/hsr-optimizer/.../character/1500/Gilgamesh.ts`, `.../1000/Saber.ts`, `.../lightcone/5star/OnTheFallOfAnAeon.ts`,
  `.../lightcone/5star/IAmAsYouBehold.ts`.

Numbers taken from the tables (Lv10 skill / talent, Lv6 basic; brackets = Lv12 / Lv1 where it matters):
- Gilgamesh: Lightning, Destruction, max energy 360. Nodes: basic 1509001 max 6 (E3 +1), skill max 10 (E3 +2), ult max 10 (E5 +2),
  talent node 1509004 levels BOTH 150904 and 150905 (max 10, E5 +2); 150909 is only the Charm-control skill.
- Basic 100% (110% / 50%), split 0.3 / 0.3 / 0.4, +1 SP, 20 energy, toughness 30.
- Skill params [2.8, 1.4, 0.2, 10, 0.30, 3, 2] (3.08 / 1.54 / 0.33; 1.4 / 0.7 / 0.15): 280% main, 140% adjacent, King's
  Acknowledgement (DroneAnalysis) DEF ignore 30% on his hits for 3 turns; BPNeed -1, no BPAdd (0 SP cost, 0 SP gain); 30 energy;
  toughness 60 / 30; split 0.1 / 0.1 / 0.2 / 0.2 / 0.4.
- Ultimate 400% AoE + 10 bounces x 100% (440% / 110%; 200% / 50%); 5 energy; cost 360; toughness 120 AoE, 6 per bounce.
- Talent 150904 [3, 10, 0.4 (0.44 / 0.2), 0.1]: King's Burden (ally Ultimate -> his Ultimate DMG +40% for 3 turns), Interest
  +1 at `OnListenBeforeAction` of another TeamLight non-battle-event entity, SPD +10% per Interest (no cap), Piqued at 10 (permanent,
  Normal disabled), Skill clears Interest.
- Talent 150905 [4.0 (4.4 / 2.0), 6.0 (6.6 / 3.0), 3, 120, 8, 2.0 (2.16 / 1.2)]: tally `Saber_Chain` +1 at `OnListenBeforeAttack`
  of Saber or Gilgamesh while < 8; Joint ATK at `OnListenAfterAttack` with tally >= 8 as an insert; his half 400% AoE, split
  0.2 / 0.2 / 0.2 / 0.4, toughness 60, 10 energy, +3 Interest, tally reset; Saber's half (`Avatar_Gilgamesh_00_Insert_Phase02_Saber`)
  one AoE Wind hit at `#SkillP02_P2_DamagePercentage` = param[1] = 600% of Saber's ATK, no StanceValue, no SPHitRatio, then 120
  fixed energy (overflows into Blessing of the Lake), then `SaberUltraBuff` (`Attacker_BaseDamageMultiRatio` = param[5] on her next
  Ultimate, removed after it, no stacking).
- Traces: B1 [2, 0.3, 2] (ally Ultimate: +2 Interest and fixed energy 0.3 x energy consumed, `RemoveServant`; own Ultimate +2);
  B2 +25% CRIT DMG per Interest gained, max 6; B3 team aura ATK +20%, CRIT DMG +20%, each + min(1, max(0, MaxSP - 140) x 0.01).
- Eidolons: E1 ATK +60%, DEF-ignore halo for teammates, +40 fixed energy at his Skill; E2 +5 Interest at entry and at his Ultimate,
  Skill +100% / +50%; E3 / E5 levels; E4 ERR +20%; E6 bounce +80%, Golden Rule (+100% CRIT DMG per point on Ultimate hits, max 3,
  from teammates' Ultimates), team RES PEN +20%. Technique 200% AoE, no stance, +3 Interest (wave 1).
- 24000 [0.08, 4, 0.12, 2]: ATK +8% per stack at `OnBeforeAttack` (max 4); `OnTriggerBreak` DMG +12% for 2 turns.
- 23062 [0.18, 0.10, 0.002, 3, 0.24, 0.72]: ATK, ERR; Ultimate DMG +0.2% per energy consumed (cap 0.72 = 360 energy); King's
  Entertainment CRIT DMG halo for the team, 3 turns, at wave-1 entry and at his Ultimate (`OnBeforeSkillUse` Ultra).

## Findings
Severity: High = changes a recommendation or an anchor; Medium = moves numbers noticeably; Low; Info. Code lines are
`src/kits/gilgamesh.ts` unless named.

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|------|------------------|------|---------|------|---------------|
| 1 | Multipliers and level scaling | Basic 1.0 (E3 1.1, Lv1 0.5); Skill 2.8 / 1.4 / DEF ign 0.3; Ult 4.0 + 10 x 1.0; King's Burden 0.4; joint 4.0; Saber half 6.0; Saber factor 2.0 (tables above) | `gilgameshScalings` 170-185, `m` 202-211: every value x `lv.ratio(...)`, E2 / E6 additive constants | right | - | - |
| 2 | Level table | node layout above; E3 basic +1 / skill +2, E5 ult +2 / talent node (both skills) +2 | `data/levels/1509.json` | right (Computed: regenerated byte-identical) | - | - |
| 3 | Energy, SP, toughness, splits | Basic 20 / +1 SP / 30; Skill 30 / 0 SP / 60+30; Ult 5 / 120 + 6 per bounce; joint 10 / 60; Saber half 0 toughness, 0 hit energy | constants 116-159; joint 294-304; skill 334-354; ult 356-377 | right | - | - |
| 4 | Joint ATK trigger and count | tally +1 per attack (`OnListenBeforeAttack`) of Saber or Gilgamesh, < 8; fires `OnListenAfterAttack` at >= 8; reset after his half; the joint's own hits are not counted (tally is reset in it) | tally 271-284 (once per action serial and attacker, Additional-DMG-only parts skipped, stops at 8); `tryJoint` on actionUsed 315-320, `techniqueAttack` 321, `enemyAttackDone` 322, held to `fieldSettled` 323 | right | - | - |
| 5 | Saber's half (the joint-multiple question) | `Insert_Phase02_Saber` copies `#SkillP02_P2_DamagePercentage` (150905 param[1]: 6.0 Lv10, 6.6 Lv12, 3.0 Lv1) into `Saber_1509_DMG`, DamagePercentage of one AoE Wind hit on Saber's ATK; text "600% of Saber's ATK" | joint 294-304 prices Saber's UNIQUE at `m.jointSaber` per 100% (6.0 at Lv10); integration test asserts Fribbels' 4.0 / 4.4 is overridden | right; Fribbels' `uniqueAbility(5)(gilE, 4.00, 4.40)` in `Saber.ts` is wrong (reused Gilgamesh's value) | - | - |
| 6 | What Saber receives | 120 fixed energy (overflow to Blessing of the Lake); `SaberUltraBuff` = x param[5] on her next Ultimate, no lifetime, removed after it, no stacking | joint: +120 fixed, apply `GILGAMESH_SABER_ULT_MODIFIER`; Saber's Ultimate actionUsed removes it before `tryJoint`; teammateState 425-448 FINAL_DMG_MULTIPLY (factor - 1) only on her ULT while held | right; Fribbels' toggle (x2.0 / x2.16 on every Ultimate while on) matches only at max talent level and one Ultimate | - | - |
| 7 | Joint counts as follow-up | AttackType Insert for both halves | `performAction(me,'joint_follow_up','followUp')` in `joint` 294-304 | right (repo convention: Insert = followUp) | Info | - |
| 8 | What blocks the joint | Saber in team; neither `STAT_CTRL` nor `DisableAction`; both alive or revivable; flag 148 equal on both; insert aborted by CC, retried by `InsertCheckSelf` (also when no enemy stands) | `canJoin` 286-293: downed, Imprisoned (290), departed (291); held to `fieldSettled` | right for every CC the engine models (only Imprisonment of allies exists today); flag 148: the data allows the joint when BOTH carry it, the kit blocks if either is departed (same in every reachable case) | Info | - |
| 9 | Joint ordering | the joint is a queued insert after the triggering attack | fired inside the `actionUsed` listener, not queued behind other inserts | right for a lone insert; ordering against other same-moment inserts (e.g. a teammate's follow-up) follows listener order | Info | - |
| 10 | **GG-T: Technique counts for the tally and 24000** | Technique 200% AoE, AttackType Maze; whether maze damage fires `OnListenBeforeAttack` / `OnBeforeAttack` is not settled by the data (the maze ability path does not obviously go through them) | onBattleStart 450-461: `battle.techniqueAttack` (456) emits `attackResolved` / `attackLanding`, so tally 1 and one 24000 stack at battle start | unverified (Computed P5: Technique on -> tally 1, Interest 3, 24000 stacks 1; off -> 0 / 0 / 0) | Medium | IC-1 |
| 11 | **GG-A: ally Ultimate gives no +1 Interest** | +1 Interest at `OnListenBeforeAction` of another TeamLight entity; Ultimates are not actions in the game's other "after an ally acts" effects, but the listener's firing on an Ultimate is not shown in the data | Talent 1, 251-265: basic / skill +1; ultimate: King's Burden, E6 Golden Rule, B1 (+2, fixed energy) only | unverified (kit's reading plausible); with B1 it is +2 vs +3 per ally Ultimate | Low | IC-2 |
| 12 | Interest SPD, Piqued, Skill reset | +10% SPD per Interest, no cap; Piqued permanent at first 10; Skill clears Interest and the SPD modifier; Lazy "NoUltra" is AI priority only, Ultimate stays usable | Basic only while not Piqued, Skill only while Piqued (334-354), Interest = 0 after Skill; ult `canUse` energy only (395) | right | - | - |
| 13 | B1 | fixed energy = 0.3 x energy consumed by the ally's Ultimate (0 for special-energy units), `RemoveServant` (no servants), +2 Interest | 260: `isCharacter` gate, 0.3 x `maxEnergy` if > 0, fixed | right (maxEnergy = energy consumed for every regular-energy kit) | Info | - |
| 14 | B2 | +25% CRIT DMG per Interest GAINED (positive deltas), max 6, battle-long | `herosHauteurStacks` counts positive deltas, capped 6 | right | - | - |
| 15 | B3 per target | min(1, max(0, MaxSP - 140) x 0.01) on each member's own max energy; removed on his death | `a6TeamBuff = b3 && alive`; Fribbels uses `context.baseEnergy` (the attacker's max energy) | right (Computed P7); Fribbels' A6 on a memosprite uses the owner's energy (Info) | Info | - |
| 16 | King's Burden, King's Acknowledgement, E1 halo, E6 RES PEN | 3 turns; DEF ignore on his hits; E1 halo for teammates incl. servants; E6 RES PEN +20% team | injected 380-383 (DEF_PEN, DMG_PERCENT ULT deltas); teammateState 425-448 | right (turn count per the engine's turnEnd convention) | - | - |
| 17 | E1 / E2 / E4 / E6 | E1 +40 fixed at Skill, ATK +60%; E2 +5 Interest at entry and Ultimate, Skill +1.0 / +0.5; E4 ERR +20% (`party.setStats`); E6 bounce +0.8, Golden Rule max 3, consumed at his Ultimate | skill 334-354, ult 356-377, onBattleStart 450-461 | right | - | - |
| 18 | GG-E: Saber's factor exceptions | `Attacker_BaseDamageMultiRatio` multiplies the Ultimate's hits; Break / Super Break / DoT / Additional DMG are not the Ultimate's DamagePercentage hits | `SABER_ULT_FACTOR_EXCEPT` 159 / 436 | unverified, kit's reading consistent with how the engine treats SW LV.999 and Surging Grit | Low | IC-3 (optional) |
| 19 | 24000 stacks | ATK +8% per stack at `OnBeforeAttack`, max 4; the same listener also does `ModifyDamageData` ATK on the stack-gaining attack | `onTheFallOfAnAeon.ts:42-49` once per action serial at `attackLanding`, stack applied once (no extra on the gaining attack) | right for the stack; possible game double count on the gaining attack not modelled | Low | - |
| 20 | 24000 break buff | `OnTriggerBreak`: DMG +12% for 2 turns | `onTheFallOfAnAeon.ts:53` `weaknessBroken` with the wearer as breaker; conditional 60 | right | - | - |
| 21 | 23062 | ATK 18%, ERR 10% (reaches the party: Computed P1, ERR 0.1000000015 vs 0); Ultimate DMG +0.2% per energy (0 for special energy); King's Entertainment halo at wave-1 entry and his Ultimate, 3 turns, whole team | `iAmAsYouBehold.ts:46-56` | right | - | - |
| 22 | Interest sources not modelled | every TeamLight non-battle-event entity that acts | summons (not `isAlly`) and `elationSkill` actions give none; memosprites (kind `skill`) do | Info: summons excluded is a gap only for teams with summons; elationSkill actions are actions in the game | Info | - |
| 23 | Kernel slider range | Interest SPD uncapped | `interestSpdStacks` can exceed Fribbels' slider max (20) | Info: kernel accepts it (no clamp seen in P1 / F1 probes) | Info | - |
| 24 | Technique priced as BASIC | AttackType Maze | 456 `ability: 'BASIC'` | Info: repo convention for maze attacks | Info | - |

## Failure classes re-checked
- F1 (Fribbels overrides modelled state / enemy count): Computed (probe F1, 1-5 enemies, Ashblazing on both): per-100% prices of
  Gilgamesh's UNIQUE (3,131.72) and ULT (2,756.39) and Saber's UNIQUE (6,027.64) are identical for 1-5 enemies while Fribbels' own
  multiples change (ULT 14 / 9 / 7.33 / 6.5 / 6 at 1-5 enemies): the kit's per-part scaling overrides them; the integration test
  covers 1 / 2 enemies. Fribbels' `gilgameshFuaBuff` stays false so its toggle never doubles Saber's Ultimate on top of the kit's.
- F5 (before / after phases): tally counted at the attack (before), joint fired after the action; King's Entertainment and Golden
  Rule at Ultimate start; Saber's modifier removed after her Ultimate and before `tryJoint`: right.
- F8 (ties after advances): no advance forward in this kit; Interest SPD changes go through the engine's speed update. Nothing found.
- F11 (scaled vs unscaled): every multiplier is `lv.ratio` x the Lv10 value; fixed energy (B1, E1, Saber 120) not ERR-scaled,
  joint 10 ERR-scaled (mutation M4 caught): right.
- F15 (thresholds): Ultimate `energy >= 360 - 1e-9` (395); Piqued at Interest >= 10 integer; tally >= 8 integer: right.

## Mutations: 7/7 caught (all restored, worktree clean apart from its pre-existing untracked file)
| # | Mutation | Failed tests |
|---|----------|-------------|
| M1 | Saber's half 6.0 -> 4.0 | 4 |
| M2 | tally dedupe per action dropped | 1 |
| M3 | Saber factor on all her attacks, not only the Ultimate | 1 |
| M4 | B1 energy ERR-scaled | 1 |
| M5 | an ally's Ultimate also gives +1 Interest | 6 |
| M6 | 23062 King's Entertainment not refreshed at his Ultimate | 1 |
| M7 | Saber does not receive the 120 energy | 3 |

Baseline: `gilgamesh.test.ts`, `gilgameshCones.test.ts`, `gilgamesh.integration.test.ts`, `saber*`: 4 files, 95 tests green.

## Probes (scratch folder, not in the repo)
- P1 Computed: `FribbelsKernel.basicStats`, Gilgamesh with 23062 ERR 0.1000000015 vs 0 with 24000 (ATK 3,686.56 vs 3,201.29).
- P5 Computed: Technique on -> tally 1, Interest 3, 24000 stacks 1 at his first turn; off -> 0 / 0 / 0 (finding 10).
- P7 Computed (real kernel): B3 CRIT DMG difference Robin (160) 0.40, Saber (360) 1.20, Hyacine (140) 0.20: per target.
- F1 Computed: see above.
- Level table Computed: `tools/gamedata/level-tables.mjs` regenerates `data/levels/1509.json` byte-identical from `.gamedata-merged`.
- Read from code only: findings 7-9, 13, 14, 16, 18, 22-24.

## Summary
- Counts: High 0, Medium 1 (finding 10), Low 3 (11, 18, 19), Info 8 (7, 8, 9, 13, 15, 22, 23, 24); the rest right.
- Joint-multiple verdict: the game data settles it. Saber's half is 600% of Saber's ATK at Talent Lv10 (6.6 at Lv12, 3.0 at Lv1),
  from `Insert_Phase02_Saber` `#SkillP02_P2_DamagePercentage` = 150905 param[1]; the kit is right, Fribbels' 400% / 440% is wrong.
  Her next-Ultimate factor is 150905 param[5] at Gilgamesh's talent level (x2.0 at Lv10, x1.2 at Lv1), one Ultimate per Joint ATK:
  the kit is right; Fribbels' fixed x2.0 / x2.16 toggle is right only at max level.
- E0 (the account's eidolon) is covered fully; E1, E2, E6 change mechanics and were checked; low ability levels scale by ratio.
- Proposed in-game checks (test plan):
  - IC-1 (finding 10, GG-T): use Gilgamesh's Technique to enter a fight with Saber; before anyone acts, read the Joint ATK tally on
    his UI. 1 = the Technique counts (kit as is); 0 = it does not (drop the Technique's tally and 24000 stack).
  - IC-2 (finding 11, GG-A): with B1 unlocked and Interest below 10, note the Interest counter, let a teammate use an Ultimate,
    read it again: +2 = kit as is; +3 = an Ultimate also counts as an action.
  - IC-3 (finding 18, optional): with Saber holding the Joint ATK buff, have her Ultimate break a Weakness; compare the Break DMG
    number with an unbuffed break on the same enemy (x2 or not).
