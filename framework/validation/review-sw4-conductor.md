# Independent review: NouSR branches `sw4-mmr-factor` (SW4) and `conductor-dmg` (Steadfast Safeguard)

Reviewed 2026-12-08, read-only, against the game's configs and the user's recordings only.
- **`sw4-mmr-factor`** (worktree `HSR-wt/nousr-sw4`): 41f3abf (SW4), a2877af (merge of `hsr-framework` 9402ffd), 9b59459 (DESIGN).
  Diff `9402ffd..9b59459`: `src/battle/battle.ts` (`scaleActionDamage`), `src/kits/silverWolfLv999.ts`, three test files, `DESIGN.md`.
- **`conductor-dmg`** (worktree `HSR-wt/nousr-conductor`): 4fce89a (fix), 347dcb3 (merge of 9402ffd).
  Diff `4fce89a~1..4fce89a`: `src/modes/apocalypticShadow.ts`, `src/modes/modes.test.ts`, `docs/in-game-checks.md`.

Sources:
- Datamine 957e082, `tools/nousr/.gamedata-full/` (restored during the review; before that, the same files fetched over HTTPS into
  `scratchpad/sw4-cond-review/dm/`): `Avatar_SilverWolf999_00_Ability.json` / `_Config.json`, `Avatar_YaoGuang_00_Ability.json`,
  `Avatar_Pearl_00_Ability.json`, `StrongChallengeEX_Environment_Ability.json`, `GlobalModifier_Monster.json`,
  `Monster_W5_Pam_00_Ability_IF.json` / `_Config_IF.json`, `Monster_W4_Pollux_00_Ability_IF.json` / `_Config_IF.json`,
  `Monster_W2_Argenti_00_Ability_IF(EX).json` / `_Config_IF.json`, `Monster_W5_Ranger_00_Ability_IF.json`,
  `Monster_W1_CocoliaP1_00_IF_02_Ability.json`; `ExcelOutput/AvatarSkillConfig.json`. Hash names with the game's string hash
  (`scratchpad/sw4-cond-review/gh.py`).
- Recordings: `recordings/kc3-sw-enhanced-basic-talent.md` (2026.12.07 23.48.25), ledger 46 / 47 (AS node 2, 2026.12.05 06.23.45.29).
- Fribbels' kernel in each worktree's `vendor/hsr-optimizer` (`damageCalculator.ts`, `computedStatsContainer.ts`,
  `conditionals/character/1500/SilverWolfLv999.ts`, `Yaoguang.ts`).
- Runs: the targeted tests and a typecheck in both worktrees (green); the agents' own run outputs (`scratchpad/sw4/check2.txt`,
  `scratchpad/conductor/res-base/`, `res-after/`, `n2-base.txt`, `n2-after.txt`), which I read directly. `git merge-tree` of the two
  branch tips: clean.

## Verdict

**`sw4-mmr-factor`: merge.** The config reading holds up: `_M_SilverWolf999_00_IsDuringSkill11` is added in `Skill11_Entry` and removed in
`Skill11_End_Phase02` (task 17, after the Final Hit and `DamagePerformFinish`), and its `OnBeforeHitAll` applies `ModifyDamageData`
`Attacker_BaseDamageMultiRatio`. The KC3 numbers (box = 0.900 x the Final Hit; Great Boon x1.3 on top of the members' 1.09) fit only
this reading. I ruled out the one other source the Great Boon formula has: its `Nihilux_AhaArrival_HongBaoExtraPercentage` belongs to a
Nihilux-only ability and is 0 in AS. The engine primitive is small and well scoped, and it is tested with mutations. Only Low / Info
findings.

**`conductor-dmg`: merge, with conditions.** The physics is right. Steadfast Safeguard's 50% is `StackProperty AllDamageReduce`, and the
same controller sits on all three 3023 bosses, node 2's Guide included. The two hashes check out. The KC3 ratios (0.2400 / 1.1200) are
reproduced exactly, and the fact that they multiply with Lasting Antibac is shown by the data. But:
- (CD-R1, High) the branch did not re-price the node 2 hit that was already measured (ledger 47: Archer's Ultimate in the first
  Fragrance of Death, 338,922). Taken as ledger 47 compared it, that hit goes from +1.8% before the branch to **-15.1%** after it.
- (CD-R2, Medium) the game removes Steadfast at the first break and adds it back only when the boss is at full HP (the next phase).
  NouSR adds it back as soon as the break ends.

Fix CD-R2 before or right after the merge (it is the same few lines). Do not use any AS node 2 number for a roster decision until
CD-R1 is resolved.

Counts: **SW4: High 0, Medium 0, Low 2, Info 2. Conductor: High 1, Medium 1, Low 3.**

## Findings: `sw4-mmr-factor`

### SW4-R1 (Low): Pearl's proc under the factor is an inference with no recording, and there is no IN-GAME CHECK entry
- **Evidence.** `MAvatar_Pearl_00_Skill04_Buff`:
  - `OnAfterAttack` `DamageByAttackProperty` `IsIndirect`, with no `OverrideAttacker`. The modifier is on the attacking ally, and the
    buff removes itself after the proc.
  - Its timing and shape are those of Yao Guang's Great Boon (`G_MAvatar_YaoGuang_00_Passive_ToMember`, `OnAfterAttack`, indirect,
    `OverrideAttacker ModifierOwnerEntity`), which KC3 showed takes x1.3.
  - Ledger 75 (the proc is priced with the attacker's Certified Banger) supports "the ally is the attacker".
  - KC3 itself saw **no** Pearl proc at either Final Hit, and it was not checked whether Pearl's buff was up.
  - So the claim is a reasonable analogy, not an observation. The kit header says so; `docs/in-game-checks.md` has no SW4 entry at all.
- **Effect.** Small: one 40% proc per Enhanced Basic ATK when Pearl's buff is up, x1.15 / x1.3.
- **Fix.** Add an SW4 item to `docs/in-game-checks.md`. Check: Pearl's proc number right after an Enhanced Basic ATK, against the same
  proc after a normal Basic ATK with the same Certified Banger; the ratio should be 1.3 at Hidden MMR >= 120.
- **Also list there:**
  - Break / Super Break DMG during the use: does `OnBeforeHitAll` see it? Not decoded.
  - The 60-119 band (x1.15), not observed.

### SW4-R2 (Low): stale SW4 / KC3 text left elsewhere
- **Evidence.**
  - `framework/validation/assumptions.md` SW4 still reads "covers only bounces + Final Hit (Fribbels), not the Talent hit or boxes".
  - `docs/in-game-checks.md` KC3 (line ~440) still says "Then set the default", though KC3 is settled (ledger 98).
- **Effect.** Docs only.
- **Fix.** Correct SW4 in assumptions (boxes + Great Boon: settled by KC3; Pearl's proc: config inference, SW4-R1), and close KC3 in the
  NouSR doc when this branch merges.

### SW4-R3 (Info): the factor's formula is only partly decoded
- **Evidence.** The postfix is `1 + Skill11[7] x CALL2(h339799074, Skill11[6], CALL1(h1776456860, CurScore / Skill11[5]))`, with Skill11
  (150608) params [5..7] = 60, 2, 0.15, gated by `CurScore >= Skill11[5]`. Two hashes do not resolve.
- **Effect.** The shape matches Fribbels' `1 + 0.15 x min(2, floor(MMR / 60))` and KC3's x1.3 at 125-134. Nothing to change.
- **Note.** The `OnStack` `ElationDamageExtraAddedRatio` on the same modifier is gated by Rank06 (hash -1445815962). That is E6, so it
  does not matter for this account (E0).

### SW4-R4 (Info): what SW4 does not explain
- SW4 changes the boxes and the Great Boon. It does not change the Final Hit, whose factor the kit already had.
- So the **1.09** common factor on the squad members' Final Hit share (45,929 / 41,930) and on the Great Boon (1.42 = 1.09 x 1.3) is
  still open after this branch, and after `conductor-dmg` as well (CD-R4).
- The K3 AS n1 run is now 247.9 AV against the game's ~253 (scratchpad `sw4/STATUS.md`). `conductor-dmg` slows the Elation team on
  n1 (+19 AV on `elation-team-as-node1`).
- **Fix.** Re-run the AS / PF / MoC anchors once with both branches merged, before reading any anchor bar.

## Findings: `conductor-dmg`

### CD-R1 (High): the measured node 2 hit (ledger 47) is not re-priced, and under the branch it misses by 15%
- **Evidence.**
  - Ledger 47 holds a per-hit match on node 2: Archer's Ultimate on the Guide in the first Fragrance of Death. The game shows 338,922;
    the sim then gave 338,422.
  - In the agents' own runs of `as-user-run-node2` (Archer's Ultimate actions on enemy1):

    | Build | Archer's Ultimate at 302.3 AV (same hit) | vs game 338,922 |
    |---|---|---|
    | 9402ffd (`res-base`) | 345,190 | **+1.8%** |
    | branch (`res-after`) | 287,658 | **-15.1%** |

  - The ratio 0.8333 is exactly 0.5 x 1.24 / (1 - 0.5 + 0.24): the change itself (the Guide's Quantum RES is 0, from its listed
    weaknesses; the team's RES PEN about 24%).
  - The branch's write-up (`conductor-dmg-gap.md` section 5, item 1) asks for exactly this check, but the measured number already
    existed and was not used.
- **What the config says.** The reduction itself is right on node 2:
  - `Monster_W4_Pollux_00_IF_SkillP01` adds `MMonster_W2_Cocolia_00_IF_SuperArmorController` with
    `MDF_IF_BOSS_Common_Defence` = SkillEX01[0] (via `Monster_W4_Pollux_00_Config_IF`), gated on `MMonster_W4_Pollux_00_IF_SkillEX01`.
  - The clip's trait text shows the trait is on.
  - Fragrance of Death removes only `MCommon_Monster_AllDamageReduce` (the 0.9), not the super armor (`_Status` / `_Strengthen`).
  - So the hit should have Steadfast's x0.5, and the old +1.8% match was a coincidence: something else on the Guide or on Archer is
    under-priced by about 18%.
- **Suspects** (both apply to base and branch alike):
  - Tenacious Resolve's Weakness count at that moment. It is x0.8 with no lent Weakness and x1.0 with four;
    `MMonster_W2_Cocolia_00_IF_WeaknessCount_Sub01` is AllDamageReduce, `ByHasStanceWeak` over 7 types.
  - Archer's state (CRIT on that hit, Talent stacks, buffs).
  - "The RES reading hid missing damage" (the write-up's explanation) is one possible cause, not a shown one.
- **Effect.**
  - Every AS node 2 number moves. The user's node 2 anchor becomes a wipe (2,990 -> 1,265, game 3,293).
  - The node 2 anchor bar (-9.8%) is void. AS roster choices that lean on node 2 (P41) are unsupported.
- **Fix.**
  - Read the 06.23.45.29 frame of that Ultimate: the Guide's Weakness icons (lent types), the CRIT mark, and Archer's buffs.
  - Price the hit through the kernel in that state, under the branch.
  - If it fits within a few percent, the gap is in the state (and the Tenacious Resolve count gets fixed). If it is still about -15%,
    look for a missing node 2 DMG-taken source before trusting any node 2 output.
  - Until then, flag node 2 in `objective.ts` / the Starward outputs.

### CD-R2 (Medium): Steadfast Safeguard comes back when the break ends; in game only at the next phase
- **Evidence.** `MMonster_W2_Cocolia_00_IF_SuperArmorController` (`StrongChallengeEX_Environment_Ability.json`):
  - `OnBeingBreak`: RemoveModifier `MCommon_SuperArmor_IF`, AddModifier `MCommon_SuperArmorBreak_IF`.
  - `OnEndBreak`: RemoveModifier `MCommon_SuperArmorBreak_IF` **only**.
  - The only re-adds of `MCommon_SuperArmor_IF` in the file are `OnCreate` and `OnHPChange` when `ByCompareHPRatio Equal 1`, that is,
    the phase refill.
  - So after a break ends inside a phase, the boss has neither the 50% reduction nor the +100% until its next phase.
  - NouSR (`ApocalypticShadowRun.injectedBuffs`) applies `FINAL_DMG_MULTIPLY -0.5` whenever the boss is not broken. This was already
    wrong under the RES reading, but the branch rewrote these lines and the header ("until broken"), so this is the place to fix it.
- **Effect.**
  - Under-prices every hit on a boss that recovered from its break in the same phase. Runs with a post-break window in the branch's
    outputs:
    - `phainon-team-as-node1` (2 breaks, phase 2, not defeated);
    - `as-user-run-node2` under the branch (Guide broken at 554.6 AV, phase 2 only at 656.3);
    - probably the node 3 runs that need 1,700-1,800 AV.
  - Part of the branch's node 2 collapse may be this window, not the Steadfast reading.
- **Fix.**
  - A per-phase flag: set on the boss's break, cleared at its phase change. Unbroken without the flag: x0.5; flag set and not broken:
    nothing; broken: +100%.
  - A test: break, recover and hit again in the same phase (x1), then the next phase (x0.5 again). Plus its mutation.
  - An IN-GAME CHECK line (any recording where the boss recovers from a break before its phase ends: the same hit before / after).

### CD-R3 (Low): lead #4 confirmed in the data; latent for this account
- **Evidence.** All three enemy reductions NouSR still sends to the kernel as `FINAL_DMG` are AllDamageReduce in the configs:
  - the Daybreak members' Forcefield: `MMonster_W5_Ranger_00_AllDamageReduce_IF`;
  - the Arms' super armor: `MMonster_W4_PolluxPart_00_IF_MinionsSuperArmor` (and the common `MCommon_MinionsSuperArmor_IF`);
  - the Guide's charge state: `MCommon_Monster_AllDamageReduce` = 0.9.
- **How the kernel combines them** (`damageCalculator.ts`): `finalDmgMulti = 1.0 + FINAL_DMG_BOOST`, a plain sum with no floor.
  - NouSR injects with `x.buff` (ADD), while Fribbels' kits add their final-DMG boosts with `multiplicativeBoost` (Yao Guang E4, Rin
    E2, Anaxa E6, Saber, Acheron, ...).
  - With one such boost in the same request, or two enemy reductions on one target, the sim adds where the game multiplies. Two
    reductions (0.9 + 0.5) would even go negative.
- **Effect.** None on current results: Yao Guang E1, Rin E0, Anaxa E0 on this account, and no target carries two kernel reductions.
  PF Surging Grit's `FINAL_DMG` is the only in-tree source that could meet a tally state.
- **Fix.** Move the three to `FINAL_DMG_MULTIPLY`. `plainHit` already multiplies those; the mode test pattern of this branch covers
  it. One commit, no number should move today (`run.cjs --check` proves it).

### CD-R4 (Low): the write-up attributes the common 1.095 to SW4
- **Evidence.** `conductor-dmg-gap.md` section 2 and section 5 item 3 say the leftover 1.095 on SW's Final Hit "belongs with SW4". SW4
  scales the boxes and the Great Boon; the Final Hit had the factor before (SW4-R4).
- **Effect.** Docs only, but it would close an open item by mistake.
- **Fix.** Keep the 1.09 open as its own item: attacker-side state in Godmode, or a members' factor; it shows on the Great Boon too.

### CD-R5 (Low): side effects worth a line in the ledger
- **The RES cap.** Off-element hits on the bosses double: x0.4 x 0.5 = 0.20, where the old capped RES gave 0.10. The config supports
  this, but it is the biggest mover on node 3 (`archer-team-as-node3` 2,105 -> 2,301) and nothing in game backs it yet. Name it in the
  ledger row and as an IN-GAME CHECK (any off-element hit on an AS boss).
- **Tests.** The modes tests now pin the new numbers, and the 7/7 mutations include "FINAL_DMG in the kernel sum" and "also while
  broken". Good, but no test covers CD-R2.

## Checked and found right

**SW4:**
- **Modifier span.** `IsDuringSkill11`: added at `Skill11_Entry` OnStart[1]. Removed at `Skill11_End_Phase02` OnStart[17], after the
  Final Hit and `DamagePerformFinish`. It is also removed by `MAvatar_SilverWolf999_00_Ultra` (Ultimate end) and one TaskList.
- **The factor.** `OnBeforeHitAll` -> `ModifyDamageData Attacker_BaseDamageMultiRatio`. It is not a True DMG or Break task.
- **Great Boon.** Dealt as the member (`OverrideAttacker` / `OverrideDamagePropertySource ModifierOwnerEntity`). Its percentage term
  `HongBaoExtraPercentage` comes from `Avatar_YaoGuang_00_Nihilux_AhaArrival` only, so it is 0 in AS. The KC3 x1.3 is therefore SW's
  factor.
- **Engine.**
  - `scaleActionDamage` filters by attacker and credits through `creditedActionSerial`, so the actionUsed listeners' bare attacks count
    and nested actions do not.
  - It scales `scaling` and a blast's `adjacent`, not Toughness. The shapes are single / blast / aoe / bounce: nothing else carries a
    multiple.
  - The map entry is dropped in `finally` after `actionUsed`, and in `catch` on a throw.
  - The Sword's True DMG is 20% of the scaled box (`dealt`), as KC3 shows, and is not scaled again (`dealFlatDamage`).
  - Zone boxes from an ally's Skill Point and held boxes (released at `fieldSettled`, after the action) take no factor.
  - The kill continuation registers the factor again in its own action.
- **Kernel price per 100%.** Fribbels' BASIC hit 0 carries `mmrDmgMultiplier` inside its scaling, so damage / scaling is factor-free
  and the kit's parts are not double-counted. Its Great Boon and UNIQUE prices carry no factor. The integration test checks all three
  with the real kernel.
- **Checks run.** The tests run (`actionDamageScale`, SW unit + integration, Yao Guang, Pearl: 122 green); typecheck clean. The
  agent's `--check` moved only the 11 SW scenarios.

**Conductor:**
- **Hashes.** 1260803576 = `MDF_IF_BOSS_Common_Defence`, -1691921679 = `MDF_AllDamageTypeResistance`, by the game hash.
- **The property.** `MCommon_SuperArmor_IF` OnStack `StackProperty AllDamageReduce`. The common `MCommon_SuperArmor` in
  `GlobalModifier_Monster` is the same.
- **All three bosses use the controller, at SkillEX01[0]:**
  - Pam: `_IF` AbilityList[12], `Monster_W5_Pam_00_PassiveSkill01_Phase01_IF`, gated on `_IF_SkillEX01`;
  - Pollux: `_IF_SkillP01`, gated on `_IF_SkillEX01`;
  - Argenti: `_IFEX` EX01 passive. Argenti's own `Monster_W2_Argenti_00_IF_SuperArmorController` in `_IF` is defined but added by
    nothing, so there is no double 50%.
  - Stage params are [0.5, 1, 1.5] on all three nodes.
- **Multiplication.** The game multiplies AllDamageReduce sources: the KC3 0.12 / 0.56 ratios need it. Tenacious Resolve
  (`WeaknessCount_Sub01`) and the Guide's charge 0.9 are AllDamageReduce too, and NouSR already multiplies those.
- **Broken.** `MCommon_SuperArmorBreak_IF` = `AllDamageTypeTakenRatio`, the VULNERABILITY that is already modelled.
- **Summons.**
  - Node 1's Daybreak members get no Steadfast (KC3: their prices fit without it).
  - Node 2's Arms have their own `MinionsSuperArmor` (AllDamageReduce), which the stage models as `super-armor` 0.5 (see CD-R3 for
    how).
- **Engine.** `FINAL_DMG_MULTIPLY` is applied after the kernel to every damage hit, Break DMG included. That is what the game's
  reduction does, as the old RES reading did through the kernel's RES term.
- **Checks run.** `modes.test.ts` green (16); typecheck clean.

## Next steps
1. Merge `sw4-mmr-factor`; add the SW4 IN-GAME CHECK (SW4-R1) and correct assumptions SW4 / NouSR KC3 text (SW4-R2).
2. `conductor-dmg`: add the per-phase Steadfast flag (CD-R2) with its test, then merge.
3. CD-R1: price the ledger 47 Ultimate in the clip's state under the merged build. Keep node 2 out of roster decisions until it fits.
4. With both merged: `run.cjs --check`, re-run the anchors and `--starward as-3023-4` (P41), and record what moved.
5. Later, one commit: CD-R3 (the three kernel `FINAL_DMG` reductions -> `FINAL_DMG_MULTIPLY`; no number should move).
