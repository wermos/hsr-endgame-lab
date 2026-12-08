# The Conductor's 0.857 damage gap (AS 3023 node 1): Steadfast Safeguard is a DMG reduction, not RES (2026-12-08)

The question came from `recordings/kc3-sw-enhanced-basic-talent.md` section 5. Compared with the Daybreak squad members hit by the same
Silver Wolf LV.999 Final Hit, the Conductor takes 0.857x the damage NouSR gives it. The ratio is the same in both Enhanced Basic ATKs.

**Verdict: found and fixed.** NouSR modelled the AS boss trait Steadfast Safeguard's "50% less DMG" as **RES +50%** (an injected
`RES_PEN -0.5`). The config says it is **AllDamageReduce**: a separate x0.5 multiplier, outside RES. An attacker's RES PEN therefore
does not offset it. With Yao Guang's Ultimate RES PEN 20% up, the RES reading gives 1 - (0.5 - 0.2) = 0.70 where the game gives
0.5 x 1.2 = 0.60. 0.60 / 0.70 = **0.857**.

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
  attacker-side factor in the reader's assumed Godmode state. It belongs with SW4 (the Hidden MMR factor, being fixed on
  `sw4-mmr-factor`), not with this gap.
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
  - What remains of the n1 gap is outside this item: SW4 / the 1.095 common factor, and the Pommy timing.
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
3. **The common 1.095** on SW's Godmode Final Hit (both targets). Goes with SW4 on `sw4-mmr-factor`.
4. **Lead, not a recorded miss: the other enemy reductions.** Three enemy reductions are still injected as kernel `FINAL_DMG`, which
   the kernel adds to the kits' own FINAL_DMG: the members' Forcefield 75% (`tally-state`), `super-armor`, and `charge-state`. The game
   multiplies AllDamageReduce. The two readings agree while no kit adds FINAL_DMG inside the kernel (true for the KC3 team: its members'
   prices fit). PF Surging Grit's FINAL_DMG is the one in-tree case where they could interact (not on these stages).

## 6. For the ledger / assumptions (not edited here: the main checkout's ledger has other uncommitted work)

- Ledger row: "Steadfast Safeguard = AllDamageReduce (x0.5 outside RES), not RES +50%. Config chain as in section 1. Recording
  23.48.25: Conductor / member 0.2400 / 1.1200 exactly. NouSR conductor-dmg 4fce89a, merged 347dcb3. 7/7 mutations. AS n1 elation
  3,712 → 3,693, node 3 off-element teams up, user node 2 anchor 2,990 → 1,265 (open)." Status: ✅ fixed (config + recording); ❌ node 2
  anchor.
- assumptions.md AS2: "RES vs a plain DMG reduction" is settled (DMG reduction). The broken +100% and the 150% delay are still open.

## 7. Housekeeping warning

While this ran, another session's `git worktree remove --force .../HSR-wt/nousr-dp1-base` was deleting the main checkout's
`tools/nousr/.gamedata-full` and `.gamedata` through that worktree's junctions. `Config/` was already gone at 04:15. I could not stop it
(permission denied), so I reported it to the main conversation. My worktree has the same junctions: `node_modules`, the four `.gamedata*`
dirs, and `vendor/hsr-optimizer/node_modules`. **Remove them first** (`cmd /c rmdir <junction>` removes only the link), then
`git worktree remove`.
