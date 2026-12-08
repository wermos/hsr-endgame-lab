# FiniteHSR (6809346) vs our kits: The Herta (1401) and Phainon (1408), 2026-12-06

**Status (2026-12-08):** items 1-6 of section 4 fixed in NouSR 0be75d8 (ledger 60 / 61); TH-B, TH-C, PH-A, PH-B seen in game as built (ledger 90 / 99); TH-A supported (ledger 99); open: Khaslana's final-hit toughness (PH-F), Lightning-Lord's +2 (check 39, data leans +1).

What this checks: our 2026-12-04 verdict "FiniteHSR's Phainon and The Herta Enhanced Skill are wrong" was made at FiniteHSR
ea48225. FiniteHSR has since changed The Herta (`git -C tools/FiniteHSR diff ea48225 6809346 -- src/core/kits/erudition.ts`).
Its Phainon changed in one line only: Soulscorch's forced enemy turns now use `immediateAction` instead of `advance`.

Sources, in order of weight:
1. In-game observations: ledger rows 1, 22 (The Herta), 2, 3, 9, 18, 24 (Phainon).
2. **The ability configs, decoded for this review** (new): `node tools/gamedata/fetch.mjs --extra
   Config/ConfigAbility/Avatar/Avatar_TheHerta_00_Ability.json Config/ConfigAbility/Avatar/Avatar_Phainon_00_Ability.json
   Config/ConfigCharacter/Avatar/Avatar_TheHerta_00_Config.json Config/ConfigCharacter/Avatar/Avatar_Phainon_00_Config.json`
   (datamine 957e082, in `tools/nousr/.gamedata-stages/`). How to read them:
   - Dynamic-value hashes are the game's stable string hash: h1 = h2 = 5381; for each even/odd character pair,
     h1 = (h1*33) ^ c[i] and h2 = (h2*33) ^ c[i+1]; result = h1 + h2*1566083941 (int32). Check: `S03_Mark_Count` = -1972559282,
     `BE_Index` = 608586940. Skill parameters are named in the character config's `DynamicValues.Floats` (`ReadInfo`: SkillParam /
     SkillRank / SkillTreeParam + index).
   - PostfixExpr opcodes: 00 i = push FixedValues[i], 01 i = push DynamicHashes[i], 02 +, 03 -, 04 *, 05 /, 0x11 end;
     0x10 reads as max (it guards a divisor and a countdown in other files).
   - `SetActionDelay` value 0 means "acts immediately" (The Herta's Ultimate uses exactly that).
3. Kit text (`kit-text.mjs 1401` / `1408`, data dir `.gamedata-merged`) and Fribbels.

Verdict per item: FiniteHSR right / ours right / both / neither / unclear.

---

## 1. The Herta: Enhanced Skill "Hear Me Out" (140109)

### What the game does

From `Avatar_TheHerta_00_Skill21_Phase02` (OnStart) + template `Avatar_TheHerta_00_SKL02` (`GlobalTemplates`), in order:

1. `S03_Mark_Count` = the aimed enemy's Interpretation layers, read before anything changes.
2. E1 (Rank01): retarget `AbilityTargetAndAdjoinEntity` (the target and its neighbours), sorted by layers, the top 1:
   `S03 = S03 + _ADJ_TMP_COUNT x Rank01[0]` (0.5). The value is not rounded.
3. Aloofly Honest (PointB1): if `S03 >= 42`, add `PointB1_42` (+50% Ice DMG, `PointB1[1]` 0.5) to the caster for the whole
   action. This check uses E1's count, before the Erudition doubling.
4. If the caster has `MageNum_2` (2+ Erudition when battle starts): `S03 = S03 x 2`.
5. **Reset before the hits:** remove the target's Interpretation and add it back at `Rank01[1]` = 15 (E1) or 1. The re-add
   gives no Answer (no `SkillTree03_ExtraDamage` there).
6. Template SKL02: **+1 Interpretation on the target** (`Skill21[1]` = 1, with +1 Answer). Then three bounce waves at
   `Skill21[0]` (80%), 15 toughness per hit. Wave 1 hits the target only. Wave 2 hits the target and its neighbours. Wave 3
   hits everything within 2 places of the target (`SKL02_Mark_Pre` spreads to the neighbours of the marked enemies).
7. **Final AoE on all enemies** (`AllDarkTeam`), 15 toughness each. On the target: `S03 x SkillP01[0] (8%) + Skill21[2] (40%)`.
   On every other enemy: `S03 x SkillP01[1] (4%) + 40%`. **The other enemies' bonus uses the target's count S03, not their own
   stacks.**
8. E2: the advance. The `PointB1_42` buff is removed at the end.

The in-game checks agree. Ledger row 1: 3 x 9,215 + 2 x 8,586 bounce hits with no bonus, then finals of 760% = 40% + 45 x 16%
and 400% = 40% + 45 x 8%. Ledger row 22: neighbour final = (40% + 63 x 8%) x 0.9. Since 63 is above the cap of 42, it can only
be the primary's E1-boosted count, not the neighbour's own stacks.

### Comparison

| Point | Game | FiniteHSR 6809346 | Ours | Verdict |
|---|---|---|---|---|
| Bounce pattern | widening: target 3 hits, neighbour 2, second neighbour 1 | `hitBlast(main)` x 3 (`erudition.ts:1655`): neighbour 3 hits, second neighbour 0 | widening (`theHerta.ts:197-205`) | **ours right** (also ledger 22: neighbour took 2 bounces) |
| Where the stack bonus goes | on the **final AoE hit** | final AoE (`erudition.ts:1659-1663`) | added to each enemy's **first bounce hit**; the tail is a flat 40% (`theHerta.ts:201-203`, `207`; pinned by `theHerta.integration.test.ts:407-517`) | **FiniteHSR right; ours wrong.** The total per enemy matches when the enemy is hit by a bounce, which is why ledger 1 / 22 passed on totals |
| Enemies 3+ places from the target | final AoE with `S03 x 4%` (x2) | final AoE with their own stacks | **no bonus at all**: they are outside the three waves and the tail is flat | **ours wrong** (see "Impact") |
| The other enemies' per-stack count | the target's `S03` | **each enemy's own stacks** (`erudition.ts:1662`) | the target's count (`theHerta.ts:201`) | **ours right**; FiniteHSR is contradicted by ledger 22 (63 > cap) |
| Is the Skill's own +1 counted in N? | no (read first, +1 after the reset) | **yes**: `addInterpretation(main, 1)` before reading (`1633-1634`) | no (`countedStacks` before `inflict`, `theHerta.ts:299, 312`) | **ours right** |
| E1 set and rounding | target + neighbours, max, x0.5 not rounded | target + neighbours (fixed since ea48225), `Math.round(top * 0.5)` (`1645`) | target + neighbours, not rounded (`theHerta.ts:287-292`) | **ours right**; FiniteHSR now right on the set, wrong on rounding (odd counts are off by 0.5) |
| +50% threshold | E1 count >= 42, before doubling, whole action | `primaryEff >= 42` (`1648`), but primaryEff includes the extra +1 | `counted >= 42`, whole action (`theHerta.ts:300`) | **ours right** (FiniteHSR off by 1 at 41) |
| Erudition doubling | S03 x 2 (MageNum_2 at battle start) | `msgMult` 2 when 2+ Erudition | `doubled` when 2+ Erudition | both |
| Reset and the target's stacks after the Skill | reset to 1 / 15 **before** the hits, then +1, so **2 / 16** before after-attack stacks | +1 first, reset to 1 / 15 after the hits (`1666`), so 1 / 15 | +1 first, reset after (`theHerta.ts:312, 331`), so 1 / 15 | **neither**: both leave the target 1 stack short |
| Toughness | 15 per bounce hit and 15 per enemy on the final AoE (primary 60, neighbour 45, second neighbour 30, others 15) | 10 main / 5 adjacent per wave (FiniteHSR units, Basic = 10), final 0 | 30 on the first designated hit, 15 per later hit, final 0 (`theHerta.ts:135-138, 202-203`): primary 60, neighbour 30, others 0 | **neither**. The kit text's "60/0/30" omits the final AoE's 15. Primary total right in ours; neighbours and others low |

**Impact on our numbers.**
- (a) **Bonus missing on far enemies.** With 4–5 enemies and the aim at an edge, the enemies 3–4 places away lose
  `N x 4.4% x 2` each (E3 numbers, 2 Erudition). With N = 42–63 that is about 370–550% ATK per far enemy per Enhanced Skill.
  Our aim rule (most stacks, K30) can land on an edge once the middle enemy has been reset. This mostly affects Pure Fiction
  and multi-enemy MoC waves. The sim is **pessimistic** there.
- (b) **Break and kill order.** The bulk of the Skill (N x 16% ≈ 10x ATK) is priced before the bounces in ours and after
  them in game. When the bounces break the target, the game prices the bulk at x1.0 and ours at x0.9. When the first hit
  kills, the order of the transfer changes. The sim is slightly pessimistic.
- (c) **One stack short on the reset target** each Enhanced Skill. This is about 17.6% ATK on the next one that target
  receives. Small.

**Fix to make on our side (not made: this review is read-only):**
1. In `theHertaSkillPlan`, keep the bounces flat (80% / 88%).
2. Make the tail per enemy: the target gets `tail + N x primary`, every other enemy gets `tail + N x other`. The tail then
   needs `single` parts per enemy.
3. Reset before the hits, then +1.
4. Toughness: 15 per hit and 15 on each tail part.
5. Update the integration test expectations (`theHerta.integration.test.ts:407-517`).

The totals in ledger 1 / 22 stay the same (so those checks still pass). Ledger 1's hit-by-hit numbers become a direct
regression test.

**Verdict on the old claim "FiniteHSR's Enhanced Skill is wrong":**
- **Retract it for the placement** (final AoE: FiniteHSR right, ours wrong).
- **Keep it for the rest:** the blast pattern, other enemies using their own stacks, the +1 counted in N, and the rounding.
  FiniteHSR's ea48225 per-hit bonus ("~2x too high", ledger 1) is gone.

---

## 2. The Herta: other differences found

| Point | Game (data) | FiniteHSR | Ours | Verdict |
|---|---|---|---|---|
| Message From Beyond the Veil's after-attack stacks need 2+ Erudition? | **Yes.** `PointB2_Ally` (the after-attack stack listener on every ally) is added only by `PointB2_Listen`, which `SkillTree02` adds at OnEnterBattle only when `_Mage_Count >= 2` | yes (`thMsg` only with 2+ Erudition, `erudition.ts:1530`, used at `1708`) | **no**: `STACKS_NEED_TWO_ERUDITION = false` (`theHerta.ts:133`), our open IN-GAME CHECK (b) | **FiniteHSR right.** No effect on the account's Herta teams (Anaxa or Herta 1013 is always the second Erudition); wrong for any 1-Erudition team. Flip the constant and close check (b) |
| Message: which enemy | among the **hit** targets (`AttackTargetList`), highest stacks **below 42**, one stack per loop (+1, +2 more if the attacker is Erudition = `ByAvatarBaseType Mage` on the attacking entity) | highest of **all living enemies**, skipping a capped top (`1708-1723`), all stacks to one target | highest **hit** enemy **even if capped** (stacks wasted; `theHerta.ts:370`) | **neither.** FiniteHSR is right on the cap skip, ours on "hit targets". Fix ours: filter out capped enemies, loop per stack |
| Answer for a stack inflicted at the cap | counts (Aloofly adds `ExtraDamage` on every hit; Message's failed branch still adds it) | only the real increase counts (`erudition.ts:1448`) | counts (`theHerta.ts:244-248`) | **ours right**; closes our IN-GAME CHECK (c) |
| Message for summons / battle events (Lightning-Lord) | battle-event allies get their own `PointB2_Ally`; the +2 needs `ByAvatarBaseType Mage` on that entity, which a battle event likely fails, so +1 | — | a summon's action counts as its owner's, so +3 for Jing Yuan | **unclear, data leans +1** (our check 32 stays; low impact) |
| Ultimate spends Answer? | no (`Skill03_Phase02` reads `ExtraDamage`, never removes it) | no | no | both; closes our IN-GAME CHECK "does the Ultimate spend Answer" |
| Ultimate rearrangement | stacks sorted high to low onto enemies sorted by a property, then monster rank | rank, then standing order (`erudition.ts:1486`, new) | rank, then stacks, then standing order (`theHerta.ts:266-271`) | both close enough. The property in the game's tie-break is not identified; it only matters among enemies of equal rank |
| Transfer on death by any killer | yes (text) | now via `onKill` / `onAllyKill` (new) | `enemyDefeated` bus (`theHerta.ts:272-278`) | both |
| Ultimate "immediately takes action" | `SetActionDelay 0` | `immediateAction` (new) | advance 100% | both |

---

## 3. Phainon: the transformation

### What the game does

From `Avatar_Phainon_00_Skill03_Phase02`, `Avatar_Phainon_00_Skill03_BattleEvent` and `PassiveSkill`; parameters from
`AvatarSkillConfig` 140803 = [9.6, 12, 0.6, 8] and `AvatarRankConfig` 140801 = [0.015, 0.5, 3, 0.84, 0.66]:

- **Eight battle events at once.** The Ultimate creates `BE_Count = Skill03[3] = 8` battle events (EventID 11408). Each
  has base SPD `BE_Speed = CDF_SpeedConvertRatio x Phainon_BaseSpeed`. `Phainon_BaseSpeed` is read from Phainon's
  **`BaseSpeed` property** (94: no relic or buff SPD). `CDF_SpeedConvertRatio` = `Skill03[2]` 0.6, or at E1
  `Rank01[4]` 0.66 + `MDF_KillCount x Rank01[0]` 0.015 (cap `Rank01[3]` 0.84).
- **Their timing.** Each battle event sets its own delay: `SetActionDelay NormalizedValue = BE_Index / (X + max(1,
  BE_Count - 1))`, with `BE_Index` 0..7. The event whose `BE_Index >= BE_Count - 1` carries the final hit. The others
  insert an action for Phainon (Khaslana's extra turn). **So the first extra turn has delay 0 (immediate)**, and the last
  comes at `7 / (X + 7)` of `10000 / (ratio x 94)`. X is a dynamic value with hash 696029444, not resolved:
  - X = 0: evenly spaced at 1/7, the final hit at 161 AV (E1).
  - X = 1: spaced at 1/8, the final hit at 141 AV (E1).
- **Shine with Valor (A6)** stacks at OnEnterBattle (wave 1 only) and at the end of the transformation (`SkillTree03`).
  Not at the start.
- **Calamity: Soulscorch Edict** sets every enemy's action delay to 0 (`SetActionDelay AllEnemy 0`), the same as a 100%
  advance.

### Comparison

| Point | Game | FiniteHSR 6809346 | Ours | Verdict |
|---|---|---|---|---|
| Transformation length | one countdown at ratio x **base** SPD 94 (161 AV at E1, or 141 if X = 1); ledger 3: one cycle boundary crossed | Khaslana is a unit with SPD = **Phainon's effective SPD** x ratio (`destruction.ts:1415`), taking 8 full turns (`1354-1359`): about 7 x 10000 / (0.66 x effSPD), 700–1,100 AV | one countdown at ratio x 94 (`phainon.ts:453`) | **ours right**; FiniteHSR off by about 5–7x and contradicted by ledger 3 |
| First extra turn | **immediate** (BE_Index 0, delay 0) | immediate (`sim.advance(kh, 1.0)`, `1424`) | at 1/8 of the countdown, about **20 AV after the Ultimate** (`phainon.ts:36, 453`: SPD x8 with a full gauge) | **FiniteHSR right on this point; ours likely wrong** |
| Spacing | 1/7 (X = 0) or 1/8 (X = 1) of the countdown, starting at 0 | a full gauge per turn | 1/8, starting at 1/8 | **ours wrong in the offset**; the spacing depends on X. Assumption A7 |
| E1 ratio | 0.66 + 0.015 per kill, max 0.84 | fixed 0.66 (`1411`) | per kill, capped (`phainon.ts` `transformRatio`) | **ours right** |
| Final hit | at the start of the 8th event: 960% (1056% E3) split over all enemies | 8th turn (`1359`), split | 8th countdown tick, split | both (toughness: FiniteHSR 30 in its units = 90 in ours vs our 60 from the kit text "0/60/0"; ours follows the text) |
| Team buffs on Khaslana | all kept (ledger 2, 13 in the design notes), frozen (ledger 18, 24) | new unit with `buffs: []` (`1417`); only ATK and CRIT copied live from Phainon (`1111-1113`). DMG% (Sunday, Bide in Flames), RES PEN and DEF ignore on Phainon are lost. Phainon's own buffs frozen (departed, no end-of-turn tick) | all kept, frozen (`phainon.ts` header; ledger 24) | **ours right**; FiniteHSR partly fixed since ea48225 but still loses non-ATK/CRIT buffs |
| Shine with Valor stacks | battle start + end of transformation | also +1 **at the Ultimate** (`destruction.ts:1403`), so +100% ATK during the first transformation | battle start + end | **ours right** |
| Stardeath Verdict | up to 4 Scourge consumed (text: "a max of 1170%" = 16 x 45% + 450%) | consumes **all** Scourge, 4 hits each (`1230-1233`): up to 28 hits from 7 | max 4 | **ours right** |
| Soulscorch forced turns | every enemy's delay set to 0 | `immediateAction` = advance 100% (`1199`, changed since ea48225) | advance 100% | both |
| Coreflame while transformed | none (ledger 9) | in effect none (only the `char` Phainon gains; teammates are departed) | none | both |
| Teammates during the transformation | depart (Limbo / `Ultra_TeamStealth`); whether their action gauges freeze is not settled by the data read here | their turns come up and are skipped, gauge reset (`TurnManager.ts:78, 95`): time passes for them | suspended, gauges kept | **unclear** (with our 161 AV it moves each teammate by at most one turn). Check: note a teammate's action-bar position before the Ultimate and after the final hit |
| Transforming in an ally's turn: buffs +1 turn, turn ends | text | not modelled | modelled | **ours right** |
| Khaslana killing blow, then the final hit (12.5% less per extra turn left) | text | not modelled | modelled | **ours right** |

**Verdict on the old claim "FiniteHSR's Phainon is wrong":** **confirmed**, for the transformation length, the SPD source,
the buffs, A6 and the Verdict cap. It now gets one thing ours does not: the first extra turn is immediate.

---

## 4. What suggests OUR model is wrong (to check / fix on our side)

1. **The Herta Enhanced Skill: the bonus is on the wrong hit, and far enemies get none** (section 1, Impact a and b). It is
   settled by the data and by ledger 1 (bounce hits carried no bonus). It is a fix, not an open question. Expected sim change:
   up, in PF / multi-enemy fights with edge aims; unchanged single-target.
2. **The Herta: Message's after-attack stacks need 2+ Erudition** (data). No change for the account's teams.
3. **The Herta: Message should skip capped enemies** (loop per stack among the hit enemies below 42).
4. **The Herta: the reset happens before the hits, then +1**: the target ends at 2 / 16, not 1 / 15.
5. **The Herta toughness**: 15 per hit including 15 per enemy on the final AoE (ours front-loads 30 and puts none on the
   AoE).
6. **Phainon: the first Khaslana extra turn is immediate, not 1/8 of the countdown later.** The last turn comes at 7/7
   (X = 0) or 7/8 (X = 1) of the countdown. Our model gives the enemies about 20 AV (E1) of extra time before Khaslana's
   first action. In-game check (also closes A7): in a Phainon recording, does any enemy act between the Ultimate's animation
   and Khaslana's first extra turn? Count the enemy turns between consecutive Khaslana turns and between the 7th and the
   final hit (X = 1 shows a gap of one slot less at the end). One more check that would settle X: does the action bar,
   right after the Ultimate, show the final-hit entry at 7/7 or 7/8 of the way to where a 0.66 x 94 SPD unit would act?

## 5. In-game checks that would settle what is left

Step-by-step recording instructions: `test-plan.md` Session H (H1 = TH-A + TH-C, H2 = TH-B, H3 = PH-A + PH-B).

- TH-A (settles the placement on video): any Hear Me Out on 3+ enemies. The bounce hits show 80% (88%) only; the final hit
  carries the bonus, and the far enemies show it too. Ledger 1 already shows the first half.
- TH-B (Message gate, cheap): The Herta with no second Erudition. Basic ATK one enemy, read its stacks: +1 only (Aloofly)
  if the gate holds, +4 if not.
- TH-C (reset): Interpretation on the target right after Hear Me Out (before any other ally acts). Expect 2 + after-attack
  stacks (E1: 16 + ...), not 1 / 15 + ....
- PH-A (first extra turn): see item 6 above.
- PH-B (teammates' gauges): a teammate's action-bar position before the Ultimate and right after the final hit.
