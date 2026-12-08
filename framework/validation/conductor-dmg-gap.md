# The Conductor's 0.857 damage gap (AS 3023 node 1): Steadfast Safeguard is a DMG reduction, not RES (2026-12-08)

The question came from `recordings/kc3-sw-enhanced-basic-talent.md` section 5. Compared with the Daybreak squad members hit by the same
Silver Wolf LV.999 Final Hit, the Conductor takes 0.857x the damage NouSR gives it. The ratio is the same in both Enhanced Basic ATKs.

**Verdict: found and fixed.** NouSR modelled the AS boss trait Steadfast Safeguard's "50% less DMG" as **RES +50%** (an injected
`RES_PEN -0.5`). The config says it is **AllDamageReduce**: a separate x0.5 multiplier, outside RES. An attacker's RES PEN therefore
does not offset it. With Yao Guang's Ultimate RES PEN 20% up, the RES reading gives 1 - (0.5 - 0.2) = 0.70 where the game gives
0.5 x 1.2 = 0.60. 0.60 / 0.70 = **0.857**.

**Round 2 (section 8)** adds the review's fixes: Steadfast is lost for the rest of the phase after a break (CD-R2), and the other
reductions are now multiplied (CD-R3). It also gives the final numbers against the parent's stored results. Sections 3 and 4 are the
first round.

## 1. Config evidence (datamine 957e082, `.gamedata-full/`)

1. `Config/ConfigCharacter/Monster/Monster_W5_Pam_00_Config_IF.json`: the dynamic value `-892481826` is `SkillParam SkillEX01 Index 0`.
   The Conductor's SkillEX01 = [0.5, 1, 1.5].
2. `Config/ConfigAbility/Monster/Monster_W5_Pam_00_Ability_IF.json`: with `MMonster_W5_Pam_00_IF_SkillEX01`, it adds
   `MMonster_W2_Cocolia_00_IF_SuperArmorController` with `MDF_IF_BOSS_Common_Defence` = that value (also `_WeaknessDMGUpRatio` =
   SkillEX01[1] and `_BreakDelay` = [2]).
3. `Config/ConfigAbility/BattleEvent/StrongChallengeEX_Environment_Ability.json`, GlobalModifiers:
   - `MMonster_W2_Cocolia_00_IF_SuperArmorController`, OnCreate: AddModifier `MCommon_SuperArmor_IF` with
     `MDF_AllDamageTypeResistance` = dynamic hash 1260803576.
   - `MCommon_SuperArmor_IF`, OnStack: **`StackProperty` Property `AllDamageReduce`** = dynamic hash -1691921679.
   - The hashes were checked with the game's string hash (scratchpad `dump2.py` `ghash`): 1260803576 = `MDF_IF_BOSS_Common_Defence`,
     -1691921679 = `MDF_AllDamageTypeResistance`.
   - So the dynamic value's name says "resistance", but the property it feeds is the DMG reduction. NouSR's earlier reading (ledger 46,
     the `apocalypticShadow.ts` header) stopped at that name.
   - The common `MCommon_SuperArmorController` → `MCommon_SuperArmor` (`ConfigGlobalModifier/GlobalModifier_Monster.json`) also
     feeds `AllDamageReduce`.
   - While broken: `MCommon_SuperArmorBreak_IF` StackProperty `AllDamageTypeTakenRatio` (DMG taken), as modelled.
4. **All three 3023 bosses use the same controller**: `Monster_W4_Pollux_00_Ability_IF.json` (node 2, the Guide) and
   `Monster_W2_Argenti_00_Ability_IFEX.json` (node 3) both add `MMonster_W2_Cocolia_00_IF_SuperArmorController`. So the fix applies to
   every AS boss.
5. Lasting Antibac (`Modifier_Monster_W5_Pam_00_DefenceUp`) is also `StackProperty AllDamageReduce`. The recording (below) shows that
   the two multiply. NouSR already applies Lasting Antibac as `FINAL_DMG_MULTIPLY`.

## 2. How it reproduces 0.857 (and the 0.24 / 1.12 exactly)

Prices are the reader's scratch kernel prices (`scratchpad/kc3-read/p2.out.txt`, NouSR ff31fd2 + Fribbels). They are SW's Final Hit in
Godmode, with Yao Guang's `ultResPenBuff: true`, before NouSR's post-kernel multipliers. Against the Conductor the price is 332,645;
against a member it is 142,562. Their ratio is **2.333 = 0.70 / 0.30**:
- Conductor: Imaginary RES 0, RES term 1 - (0 + 0.5 - 0.2) = 0.70;
- member: RES term 1 + 0.2 = 1.2, times the Forcefield's 1 - 0.75 = 0.30.

| | Lasting Antibac | NouSR before (RES reading) | NouSR after (AllDamageReduce) | Game (recording) |
|---|---|---|---|---|
| Final Hit #1, Conductor / member | 2 layers (x0.12) | 0.70 x 0.12 / 0.30 = **0.280** | 0.5 x 1.2 x 0.12 / 0.30 = **0.2400** | 11,023 / 45,929 = **0.2400** |
| Final Hit #2, Conductor / member | 1 layer (x0.56) | 0.70 x 0.56 / 0.30 = **1.307** | 0.5 x 1.2 x 0.56 / 0.30 = **1.1200** | 43,735 / 39,049 = **1.1200** |
| Control Basic ATK (not Godmode), game / engine factor on the Conductor | 2 layers | 0.1027-0.1043 / 0.12 = 0.86-0.87 | / (0.12 x 0.6/0.7 = 0.1029): **1.00-1.01** | |

- Both ratios match to 4 digits. They also confirm two more things:
  - the two AllDamageReduce sources **multiply**: summed, 0.5 + 0.88 would be at or above 100%;
  - Steadfast does **not** apply to the summons (with it on the members, the ratio would be 0.48). That matches ledger 86: this
    Conductor's controller has no minion super armor.
- The control Basic ATK, which was 0.87 in absolute terms, now matches within the 310's floor rounding.
- **What is left over is common to all targets, not the Conductor's.** After the fix, the Godmode Final Hit is game / sim 1.095 on the
  Conductor (11,023 / (11,741 x 0.857)) and 1.095 on the members (45,929 / 41,930). The same holds in #2 (1.090 / 1.090). This is an
  attacker-side factor (or a factor on every target) in the reader's assumed Godmode state, and it also shows on the Great Boon (1.42 =
  1.09 x 1.3). **It stays open as its own item** (correction, review CD-R4): SW4 scales the boxes and the Great Boon, but the Final Hit
  already had the Hidden MMR factor, so SW4 does not explain it.
- **Second effect: the RES cap.** Fribbels clamps RES at 90% (`damageCalculator.ts`: `min(0.90, ...)`). Under the old reading, a hit
  of a resisted element (e.g. Ice: RES 0.6 + 0.5 = 1.1) was capped to x0.10. The game gives x0.40 x 0.5 = 0.20. Off-element teams were
  underrated 2x on the bosses. This is why The Herta / Anaxa and Archer go up on node 3.

The K3 recording (ledger 75) was not needed: the KC3 numbers settle it exactly.

## 3. The fix

NouSR worktree `<HSR-wt>/nousr-conductor` (a sibling worktree folder), branch **`conductor-dmg`**:
- **4fce89a**: the fix, on ff31fd2;
- **347dcb3**: `hsr-framework` merged in (9402ffd, n1-engine-fixes), with no conflicts.

Not merged into `hsr-framework`, not pushed.

- `src/modes/apocalypticShadow.ts`:
  - Steadfast Safeguard unbroken is now `{ stat: 'FINAL_DMG_MULTIPLY', value: -SkillEX01[0] }`. NouSR applies it after the kernel and
    multiplies it with Lasting Antibac and the other enemy reductions; the kernel never sees it.
  - Broken is unchanged: VULNERABILITY +100%.
  - `resistance` is renamed `dmgReduction`.
  - The header now carries the config chain and the recording numbers. The notes text is updated.
- `src/modes/modes.test.ts`:
  - The Steadfast test checks the damage actually dealt (500 / 500 / 1,000 around the break) and that the kernel request carries no
    Steadfast RES_PEN.
  - New test: Steadfast is on the Boss only (one blast: add 1,000, Boss 500, add 1,000).
  - The phase-refill and timer tests had numbers that assumed no reduction: recomputed and commented (defeat at 800 AV / 3,200 points;
    1,200 points at the timer).
- `docs/in-game-checks.md`: the Steadfast entries say RES vs DMG reduction is settled.
- **Not touched: the stage generator.** Its `reading` text already says "50% less DMG". So there is no conflict with
  `n1-engine-fixes` or `sw4-mmr-factor`.
- **Mutations: 7/7 caught** (scratchpad `conductor/mutate.py`):
  - back to RES_PEN;
  - FINAL_DMG in the kernel sum;
  - reduction dropped;
  - reduction halved;
  - also applied while broken;
  - wrong param index;
  - applied to every enemy.
- **Checks:**
  - typecheck clean;
  - suite **196 files / 3,208 tests** green on ff31fd2 + fix, and **3,217** green after the merge;
  - `npm run build` OK.

## 4. Before / after

**Against the parent's stored results (89c0e25),** `run.cjs --check` with the ff31fd2 + fix build: **14 of 41 differ, all of them the
AS scenarios; all 27 others are the same.** The same comparison on 9402ffd (its own build vs the merged branch) moves the same 14 by the
same amounts (9402ffd itself left AS unchanged).

| Scenario | Team | Before | After |
|---|---|---|---|
| as-user-run-node1 | elation (user's run; game 3,747, ~253 AV) | 3,766 (233.7 AV) | 3,766 (233.7 AV); damage -0.3%, kill moment unchanged |
| elation-team-as-node1 | elation | 3,712 (287.4 AV) | **3,693 (306.6 AV)** |
| phainon-team-as-node1 | phainon_dhpt_sunday_sparkle | 1,756 (87.8%) | 1,745 (87.3%) |
| archer-team-as-node1 | archer_fuxuan | 86 (4 downed) | 72 (4 downed) |
| herta-anaxa-as-node1 | herta_anaxa | 8 (4 downed) | 10 (4 downed) |
| as-user-run-node2 | archer_hyacine (user's run; game 3,293, ~707 AV) | 2,990 (1,009 AV) | **1,265 (63.3%, 4 downed)** |
| archer-team-as-node2 | archer_fuxuan | 311 | 290 |
| elation / herta-anaxa / phainon as-node2 | | 3,400 / 2,647 / 2,010 | same points (other details moved) |
| archer-team-as-node3 | archer_fuxuan | 2,105 (1,894.6 AV) | **2,301 (1,698.2 AV)** (RES cap, section 2) |
| herta-anaxa-as-node3 | herta_anaxa | 2,177 (1,822.7 AV) | 2,197 (1,802.1 AV) |
| elation / phainon as-node3 | | 3,733 / 3,297 | same points |

- **AS node 1 gap.** The fix does not close the AS n1 pace gap. The game hits the Conductor *less* than the sim did, so every team with
  RES PEN gets slower (elation-team +19 AV).
  - `as-user-run-node1` stays at 233.7 AV (game ~253). Its kill is gated by the break and the Pommy timing, not the damage price.
  - The K3 figure (~259 AV vs ~253) was not re-run here: its scenario file is gone from the scratchpad.
  - What remains of the n1 gap is outside this item: the open 1.095 common factor (not SW4, CD-R4), and the Pommy timing.
- **The node 2 anchor gets much worse: 2,990 → 1,265 (game 3,293).** The trace (scratchpad `conductor/n2-base.txt` / `n2-after.txt`):
  - The Archer team has about 24% RES PEN inside the kernel, so its damage on the Guide drops to 0.84x. Up to the first break this is
    the only change.
  - Phase 2 then starts at 656 AV instead of 589. In phase 2 the team keeps hitting the Guide (x0.5) instead of the broken Arms. The
    fight runs long and the team is wiped before the timer.
  - The config shows the Guide uses the same controller, so the reduction is right there too. The RES reading was hiding missing
    damage on node 2 (open AS5 / AS9: the gauge filling ~3x slow, Tenacious Resolve).
  - The node 2 anchor bar (-9.8%) no longer holds. Node 2 needs a fresh look before it guides a roster choice.
- **Decisions that depend on this:** the AS Starward runs (P41: Elation / The Herta + Anaxa / Phainon 10,352) were scored with the old
  reading. Re-run `--starward as-3023-4` after the merge. Node 3's off-element teams gain, and node 2 Archer drops.

## 5. Open in-game checks

1. **Node 2 against this change (most important).** Use the 2026.12.05 06.23.45.29 recording (ledger 46): one hit on the Guide while
   not broken and not in Fragrance of Death, priced with the team's RES PEN. This confirms x0.5 outside RES on node 2 as well. Then
   re-anchor node 2.
2. **Steadfast's broken state.** +100% as AllDamageTypeTakenRatio (DMG taken, added to the other Vulnerabilities) is the config reading.
   No recording has a hit on the same boss before and after a break with the same buffs.
3. **The common 1.095** on SW's Godmode Final Hit (both targets, and the Great Boon). Open, its own item: SW4 does not explain it
   (CD-R4).
4. **The other enemy reductions** (the lead raised here): done in round 2 (CD-R3, section 8).

## 6. For the ledger / assumptions (not edited here: the main checkout's ledger has other uncommitted work)

Updated after round 2 (section 8); the numbers are the final branch tip fac7ba6 against the parent's stored results.

- **Ledger row (draft):** "Steadfast Safeguard = AllDamageReduce, not RES +50%.
  - Config chain: `MMonster_W2_Cocolia_00_IF_SuperArmorController` → `MCommon_SuperArmor_IF` StackProperty AllDamageReduce. All three
    3023 bosses use it.
  - Recording 23.48.25: Conductor / member 0.2400 / 1.1200 exactly. The control Basic now fits within 1%.
  - Lost at the break for the rest of the phase (OnBeingBreak removes it, OnEndBreak does not re-add it, back at full HP: CD-R2).
  - Side effect, config only: the 90% RES cap no longer applies to it. Off-element hits on the bosses double (x0.10 → x0.20; CD-R5,
    IN-GAME CHECK).
  - The tally-state / super-armor / charge-state reductions moved to FINAL_DMG_MULTIPLY (CD-R3): no number moved.
  - NouSR conductor-dmg 4fce89a + 8e98189 + fac7ba6 (merged with 2937c16). Mutations 7/7 + 7/7.
  - AS against the parent's stored results (dc9d4b3, = NouSR 2937c16): 14 AS scenarios move, nothing else.
    - User node 1 anchor unchanged: 3,766 / 233.7 AV (game 3,747 / ~253). elation-team-as-node1 unchanged at 3,741 / 258.6 AV.
    - archer n3 2,105 → 2,301; herta-anaxa n3 2,177 → 2,364; phainon n1 1,756 → 1,214 (cascade, section 8).
    - User node 2 anchor 2,990 → 1,265 (4 downed; game 3,293): open, CD-R1 (the ledger 47 hit -15.1%)."
  - Status: ✅ fixed (config + recording); ❌ node 2 (CD-R1); IN-GAME CHECKs CD-R2 / CD-R5.
- **assumptions.md AS2:** "RES vs a plain DMG reduction" is settled (DMG reduction). New, from config: lost until the next phase after
  a break. Still open: the broken +100% and the 150% delay.
- **Separate item:** the common 1.09 on SW's Godmode Final Hit and the Great Boon stays open; SW4 does not explain it (CD-R4).

## 7. Housekeeping warning

While this ran, another session's `git worktree remove --force .../HSR-wt/nousr-dp1-base` was deleting the main checkout's
`tools/nousr/.gamedata-full` and `.gamedata` through that worktree's junctions. `Config/` was already gone at 04:15. I could not stop it
(permission denied), so I reported it to the main conversation. My worktree has the same junctions: `node_modules`, the four `.gamedata*`
dirs, and `vendor/hsr-optimizer/node_modules`. **Remove them first** (`cmd /c rmdir <junction>` removes only the link), then
`git worktree remove`.

## 8. Round 2: the review's fixes (review-sw4-conductor.md CD-R2..R5; 2026-12-08)

`conductor-dmg` now merges `hsr-framework` **2937c16** (DP1 + SW4; ddd7fc3, no conflicts). On top of it:
- **8e98189: CD-R2 and CD-R5.**
  - **The change.** Steadfast Safeguard is lost at the Boss's break for the rest of the phase.
  - **Config.** In `MMonster_W2_Cocolia_00_IF_SuperArmorController`:
    - OnBeingBreak removes `MCommon_SuperArmor_IF` and adds `MCommon_SuperArmorBreak_IF`;
    - OnEndBreak removes only the Break modifier;
    - `MCommon_SuperArmor_IF` comes back only at OnCreate and OnHPChange with `ByCompareHPRatio Equal 1`.
  - **Code.** `ApocalypticShadowRun.steadfastLost` is set at the Boss's break. It is cleared when its HP is refilled (`enemyPhaseChanged`;
    also `enemyRevived`, which covers the `phaseRefill` fallback and a Voracity revive, both of which restore full HP).
  - **States.** Unbroken without the flag: x0.5. Broken: +100%. Recovered in the same phase: neither.
  - **Test.** `modes.test.ts`: a SPD-100 Boss breaks and recovers inside phase 1; every hit is checked against the rule, the recovered
    window is x1, and phase 2 starts at x0.5.
  - **Docs.** `docs/in-game-checks.md` has the CD-R2 check and the RES-cap side effect (CD-R5).
- **fac7ba6: CD-R3.** The three other enemy reductions now use `FINAL_DMG_MULTIPLY` instead of being terms of the kernel's FINAL_DMG sum.
  All three are AllDamageReduce in the configs:
  - the Daybreak members' Forcefield (`tally-state`);
  - the Arms' super armor (`super-armor`);
  - the Guide's charge state (`charge-state`).
  - **Tests.** One per primitive, each against a kernel that carries a kit's own +100% final DMG (multiplied 1,000 / 500 / 200 vs summed
    1,500 / 1,250 / 1,100).
- **Mutations: 7/7 caught** (scratchpad `conductor/mutate2.py`):
  - CD-R2: flag never set; flag ignored; flag never reset; reset only on a phase change;
  - CD-R3: each of the three primitives back to FINAL_DMG.
- **Checks:** typecheck clean, suite **197 files / 3,233 tests** green, build OK.

**`run.cjs --check` against the parent's stored results.** The parent moved on: dc9d4b3 now holds the stored results for NouSR 2937c16;
11dcc98 has 836ca51.
- 2937c16 alone matches dc9d4b3 exactly (41 / 41).
- **The branch tip moves exactly the 14 AS scenarios against dc9d4b3; the other 27 are the same.**
- Against 11dcc98, 21 differ: the same 14, plus 7 Elation MoC / PF / damage scenarios that SW4 moved (not this branch).
- **CD-R3 alone** (8e98189 → fac7ba6) moves no number. Three node 2 results differ only in floating-point dust (about 1e-16 relative:
  0.1 computed as 1 - 0.9 inside the kernel vs as a factor after it).

| Scenario | Team | Stored (dc9d4b3 = 2937c16) | conductor-dmg fac7ba6 |
|---|---|---|---|
| as-user-run-node1 (anchor; game 3,747, ~253 AV) | elation | 3,766 (233.7 AV) | 3,766 (233.7 AV) |
| elation-team-as-node1 | elation | 3,741 (258.6 AV) | 3,741 (258.6 AV) |
| phainon-team-as-node1 | phainon_dhpt_sunday_sparkle | 1,756 (87.8%) | **1,214 (60.7%)** |
| archer-team-as-node1 | archer_fuxuan | 86 (4 downed) | 72 (4 downed) |
| herta-anaxa-as-node1 | herta_anaxa | 8 (4 downed) | 10 (4 downed) |
| as-user-run-node2 (anchor; game 3,293, ~707 AV) | archer_hyacine | 2,990 (1,009.3 AV) | **1,265 (63.3%, 4 downed)** |
| herta-anaxa-as-node2 | herta_anaxa | 2,647 (1,352.4 AV) | **2,129 (1,870.3 AV, 1 downed)** |
| phainon-team-as-node2 | phainon_dhpt_sunday_sparkle | 2,010 (1,989.5 AV) | 2,056 (1,943.5 AV) |
| archer-team-as-node2 | archer_fuxuan | 311 | 290 |
| elation-team-as-node2 | elation | 3,400 (599.2 AV) | 3,400 (599.2 AV) |
| archer-team-as-node3 | archer_fuxuan | 2,105 (1,894.6 AV) | **2,301 (1,698.2 AV)** |
| herta-anaxa-as-node3 | herta_anaxa | 2,177 (1,822.7 AV) | **2,364 (1,635.4 AV)** |
| elation / phainon as-node3 | | 3,733 / 3,297 | the same |

- **AS anchors.**
  - Node 1: the user's run is unchanged (sim 233.7 AV vs game ~253; the open 1.09 and the Pommy timing remain).
  - Node 2: void until CD-R1 (the ledger 47 Ultimate prices -15.1% under this branch). The coordinator's separate node 2 investigation
    owns it.
  - Node 3: no recorded anchor.
- **Phainon node 1 (1,756 → 1,214) is a cascade, not CD-R2 pricing.** Traced:
  - with CD-R2 the recovered window (886 → 995 AV) is priced x1, so phase 2 comes earlier (995.6 vs 1,061.7 AV);
  - phase-2 pricing is identical in both builds (x0.5 until a break);
  - but entering phase 2 at a different point of Phainon's transformation cycle, the team never breaks the phase-2 bar (1.75x) before
    the timer: 2.0M damage on the Boss in phase 2 instead of 13.2M.
  - This is a team x stage sensitivity worth knowing before trusting a single Phainon AS run.
- **Off-element gains** (archer / herta-anaxa node 3) are the RES-cap side effect (CD-R5): config-backed, not yet seen in game.
- **Left to the separate node 2 investigation:** CD-R1.
- **Housekeeping.** The datamine dirs are back (restored after section 7). Following the instruction, no worktree was removed. The
  worktree's scratch files (dist copies, a trace test) were deleted. It holds only the branch and its junctions.
