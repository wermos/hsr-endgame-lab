# Independent review: Silver Wolf LV.999 (1506) kill continuation, `fieldSettled`, `Enemies.limbo` / `changesPhase`, `HP_ROUNDING`

Reviewed 2026-12-07: NouSR branch `sw-kill-turn` (f44e124, merge 5d1c125 of `hsr-framework` eaa9606, 32dbfa8), worktree
`HSR-wt/nousr-sw`, read-only. Diff `eaa9606..sw-kill-turn`: `src/kits/silverWolfLv999.ts`, `src/kits/silverWolfLv999Kills.test.ts`, the SW
Fribbels integration test, `src/battle/enemies.ts`, `src/engine/events.ts`, `src/battle/stage.test.ts`, `src/kits/trailblazerElation.ts`
(comment), `docs/in-game-checks.md` (KC1-KC5), `DESIGN.md`.

Sources:
- Game text: `framework/kit-text-1506.txt` (Talent 150604, Enhanced Basic ATK 150608, Ultimate).
- `.gamedata-full/Config/ConfigAbility/Avatar/Avatar_SilverWolf999_00_Ability.json` (abilities `Skill11_Entry` / `Phase01` / `Phase02`,
  `Skill11_Item{1,2,3}_Phase0{1,2}`, `Skill11_End_Phase0{1,2}`, `Skill01_Phase02`, `Skill02_Phase02`, `PassiveSkill01`; templates
  `SilverWolf999_00_Skill11_Shoot`, `_SingleShoot`, `_TriggerNextItemReady`, `_ItemDamagePerformfinish`, `_DamagePerformFinishOnKillAll`,
  `_QuitOnKillAll`; modifiers `_M_SilverWolf999_00_IsStackingSkill11Succession`, `_Skill11_AddBuffLifetime_CD`, `_IsDuringSkill11`,
  `_ItemInsertCheck`, `MAvatar_SilverWolf999_00_Ultra` (template `TAvatar_SilverWolf999_CheckUltraEnd`, `OnBeforeInsertActionPrepare`)).
  Also `Avatar_GlobalSkill_SilverWolf999_00_Ability.json` (no damage task).
- DynamicHashes resolved with the game's string hash (my renderer: `scratchpad/sw-review/dump.py`, `h.py`, `hashmap.json`); 71 of 137
  hashes in the file resolve to names in it, plus `ceil` (-514975797).
- Fribbels `conditionals/character/1500/SilverWolfLv999.ts`.
- The Yabuli showcase (`showcases/elation-yabuli-eqjwj4MGFIU.md`) and its video (`scratchpad/yabuli/p1080.mp4`, frames 1:23-1:31).
- Runs: a private mirror of the branch (`scratchpad/sw-review/m`, a copy of `src` with env switches `NO_SNAP`, `NO_TALENT_EB`,
  `NO_CONT`, `SNAP_LOG`; everything else a junction into the worktree). The unmodified branch build reproduces the agent's numbers exactly
  (`scratchpad/sw-review/base.log`).

## Verdict

The decoding of the kill continuation is right in every point I could check against the config: segment sizes, the kill-all check
after every segment and every box, the HP-lock exemption, the quit with no box / no Final Hit / no use spent, the kept counts, the
continuation as an inserted action re-running Skill11 with the left counts, the buff extension once per turn, and the Zone box held for
a new target. The engine hooks (`fieldSettled`, `limbo`, `changesPhase`) are small and safe for other kits (no other listener; the event
fires only on stages). The HP-rounding snap is correct and only removes float dust (measured: 1.2e-10 HP on a 7.26M-HP enemy).

The main problem is not new code but the effect claims. **The headline match "PF n1 cycle 4 -> 3 now matches the game" depends on the
Talent's 40% hit in the Enhanced Basic ATK, which the config does not have (KC3, SWK-R1).** Without that hit, PF n1 goes back to cycle 4
and MoC n2 back to 408 AV. The other findings are Medium or lower.

Counts: High 1, Medium 2, Low 6.

## Findings

### SWK-R1 (High): the Enhanced Basic ATK's Talent 40% hit is not in the game data, and the anchor matches lean on it

- **Evidence.** The Talent's 40% multiplier (dynamic hash -516038353) appears exactly twice in `Avatar_SilverWolf999_00_Ability.json`:
  `Avatar_SilverWolf999_00_Skill01_Phase02` (Basic ATK) and `Avatar_SilverWolf999_00_Skill02_Phase02` (Skill). In both it is an extra
  `DamageByAttackProperty` (AttackType `ElationDamage`, `ElationDamagePercentage` = that hash) inside `PredicateTaskList` /
  `ByContainBehaviorFlag Flag=ElationEchoPoint` (holding Certified Banger). The Enhanced Basic ATK's damage tasks are only:
  - the bounces (`SilverWolf999_00_Skill11_SingleShoot`: `ElationDamagePercentage` = hash -1999440872 / 471034802);
  - the boxes (`Skill11_Item*_Phase02`, -775542811);
  - the Final Hit (`Skill11_End_Phase02`, 12422933).
  In all three, the same `ElationEchoPoint` flag only switches the hit between `ElationDamage` and `Normal`. That is the Talent's second
  sentence ("the Enhanced Basic ATK's ability DMG changes to Elation DMG"), not an extra hit.
- **Other routes checked.** No passive deals the 40%. `PassiveSkill01` only handles Hidden MMR (`OnElationPointChange`, score). The global
  skill file has no damage task. The only listener damage in the file is the Sword's True DMG (`_M_SilverWolf999_00_Item1_Listener`).
- **Fribbels.** It adds the Talent hit to BASIC whenever `certifiedBanger` is on, Godmode or not (`basicHits.push(...talentCBElationScaling)`,
  lines 290-297). That is one generic hit list, not evidence about the Enhanced Basic ATK.
- **Game text.** "using Basic ATK or Skill deals 40% ... And the Enhanced Basic ATK's ability DMG changes to Elation DMG at the same
  multiplier". This text names a separate rule for the Enhanced Basic ATK, which fits the config.
- **What the code does.** In `enhancedBasic`, with the Final Hit, `if (holdsCb()) parts.push({ shape: 'aoe', scaling: s.talent, hit: 1 })`:
  40% to every enemy, once per completed use. This is unchanged from eaa9606, but it is now explicitly a decision against the decoded
  data.
- **Effect.** Branch vs branch without the hit (`NO_TALENT_EB`):

  | Scenario | Branch | Branch without the Talent hit | Game |
  |---|---|---|---|
  | `elation-team-pf-node1` | cycle 3, 349.0 AV | **cycle 4**, 373.9 AV | cycle 3 (I1) |
  | `elation-team-moc12-node2` | cycle 3, 353.9 AV | cycle 3, **408.0 AV** | |
  | `elation-team-moc12-node3` | cycle 2, 319.4 AV | cycle 2, 319.4 AV | |
  | `elation-team-as-node1` | 258.6 AV, 3,741 | 287.4 AV, 3,712 | ~253 AV, 3,747 |
  | `elation-team`, 1 / 3 / 5 enemies | | −2.7% / −6.5% / −9.4% damage | |

  So the hit is worth one PF cycle and ~54 MoC AV here, and it grows with the number of enemies (40% x n against 340% in all).
- **Video (Yabuli, 1:28-1:29, αWolf #1 on 2 enemies, TOTAL DAMAGE counter).** The counter goes 1,568,498 -> 1,926,837 over the Final Hit
  (+358,339). One Final Hit number reads 149,307. That fits a 100% / 2 split crit, scaled from the 7,128 crit bounces at 2.4%
  (7,128 x 50 / 2.4 = 148,500). A Talent hit of 40% on each enemy would add about 2 x 118,800 on top of 2 x ~149k, more than the counter
  shows. Only two "CRIT Hit" labels appear, no third or fourth number. This leans against the hit but is not decisive: the two enemies
  differ, and the frames are 5 fps.
- **Fix.** Follow the data, as the project rules say: remove the hit from `enhancedBasic`, or keep it behind a kit option that is off by
  default. Then record that the PF n1 / AS n1 agreement was partly carried by it. The PF n1 gap (~7% slow before) and the AS n1 gap
  reopen and should be investigated as their own items (photo rating, Aha Instant size, ledger 67). Run KC3 in game as written (Certified
  Banger, 2+ enemies, count the numbers after the Final Hit, or read the TOTAL DAMAGE counter across the Final Hit). It is cheap and
  settles the question. Until then, do not call PF n1 "matches the game".

### SWK-R2 (Medium): the HP-rounding tests barely test the fix; the path that moved Phainon is untested

- **Evidence.** With the snap disabled (`NO_SNAP`), 9 of the 10 new `stage.test.ts` cases still pass. All six single-enemy cases pass,
  and of the 3-enemy cases only "(100 each)" fails.
- **The dust that moved Phainon MoC n3 (10 -> 9) is Voracity arithmetic, not a plain bounce.** `SNAP_LOG`:
  - `enemy3` (judge-of-oblivion, revived Voracity) left 1.16e-10 HP of 7,258,991 at AV 568.0 (Stardeath Verdict);
  - `enemy13` (pheasant) left 2.9e-11 HP of 672,129 at AV 687.7.
- **Why.** `damageToFatal` divides by (1 + p) for a revived Voracity enemy. `hpLossRaw` then computes hp − amount − amount·p, which leaves
  ~1e-17 relative. The snap is right; without it, the 1e-10-HP boss stays on the field one action longer, and the run diverges (boss
  revive 780 vs 882 AV, a whole cycle). There is no test for that path, and no negative test that real HP survives (for example 1 HP left
  on a 1e6-HP enemy stays on the field).
- **Fix.** Replace the six single-enemy cases (they test nothing) with: a revived Voracity enemy brought exactly to fatal by a bounce
  (fails without the snap); 1 HP left on a large enemy stays; a barrier's `hpFloor` and a `loseHp` floor of 1 are untouched.

### SWK-R3 (Medium, open): an enemy held by its phase-change lock stops taking bounces while others stand

- **Game data.** Bounces continue while `ByHaveEnemyAlive` (`Skill11_Shoot`, `ConditionLoopExecuteTaskListWithInterval`), and an HP-locked
  enemy is alive: the kit rightly counts the segment as spent when one is held. But in the engine, a boss in limbo is not in `ids`, so
  `shareBounces` gives every later bounce of the action to the adds. In the game, `Bounce_SelectTarget` over `AllEnemy` presumably still
  picks the locked boss (not verified: the common template was not decoded).
- **Effect.** After a boss's phase lock, the adds take k/(k−1) of their share, so a kill-all, and with it a continuation, comes earlier
  than in game. The engine behaviour (EN5) predates this branch, but now it decides continuation timing.
- **Fix.** Decode `Bounce_SelectTarget` (Config common templates). If it includes locked enemies, keep a held enemy among the bounce
  targets with room 0 (its hits wasted). Add to KC1.

### SWK-R4 (Low): continuation order relative to her queued extra turns; E2 interplay

- **Code.** `continuationQueued.ahead` counts her extra turns already queued, so the continuation goes after them (FIFO).
- **Game data.** The insert is `TurnInsertAction InsertActionPriority=Character_ChainSkill`; its order against an extra turn already
  granted (Pearl's Archetype turn, E2's) is not decoded.
- **The counter is fragile.** `Timeline.cancelExtraTurns(me)` (downed) or a queued turn not taken leaves `ahead` wrong, so a later plain
  extra turn becomes the "continuation".
- **E2.** `SilverWolf999_00_Rank02InsertRetarget` (in `MAvatar_SilverWolf999_00_Ultra`) does not insert while
  `_M_SilverWolf999_00_IsStackingSkill11Succession` is on. The kit's E2 extra turn ignores that (only matters at E2).
- **Fix.** Reset `continuationQueued` when her extra turns are cancelled or Godmode ends. Mark the order an IN-GAME CHECK.

### SWK-R5 (Low): the buff extension's filter is wider than the config's

- **Config.** `Remodifier StatusTypeMask=Buff`, `PredicateFilter ByCheckModifierCallBackModifierValue LifeTime Greater 0`.
- **Code.** Every modifier on her with `!m.debuff && m.turnsLeft !== undefined`, so also `turnsLeft` 0 and internal non-display
  timers. E2's extension uses the same filter (consistent, and equally wide).
- **Fix.** Require `turnsLeft > 0`; skip modifiers marked internal if the engine has such a mark.

### SWK-R6 (Low): `fieldSettled` re-enters `settle()`

- **Code.** The held-box branch of the kit's `fieldSettled` listener calls `battle.enemies.settle()`, which emits `fieldSettled` again
  inside the first emission.
- **Effect.** Safe today: SW is the only listener, and the second call finds nothing pending. A future listener will see the event twice.
- **Fix.** Deal held boxes through `Enemies.addSettleHook`, or guard re-entry in `settle()`; document "may repeat" on the event.

### SWK-R7 (Low): the Hidden MMR factor is fixed for the whole use

- **Code.** `mmrDamageFactor(mmr)` is read once at the start of `enhancedBasic`.
- **Config.** `_M_SilverWolf999_00_IsDuringSkill11` `OnBeforeHitAll` reads `CurScore` per hit. A Funky Munch Bean (+3 Punchline, so +3
  Hidden MMR) from a box inside the use can cross 60 / 120.
- **Effect.** The same simplification was there before, but each segment is now its own attack, so the fix is a one-liner.
- **Fix.** Read the factor per segment and at the Final Hit.

### SWK-R8 (Low, open): summons whose summoner went to limbo still count as standing for the kill-all check

- **Code.** `wiped()` is `enemies.ids.length === 0`. A summon that leaves with its summoner is resolved only at `settle`, so a wipe where
  the summoner dies first is not seen as a kill-all inside the action. (MoC 1036 node 3 has judge-of-oblivion + pheasants.)
- **Game.** Whether summons are gone at the `ByCompareCharacterNumber` check is not decoded.
- **Fix.** IN-GAME CHECK; until then, document it.

### SWK-R9 (Low): the snap tolerance differs from `shareBounces`' own

- **Code.** `shareBounces` drops an enemy at room ≤ 1e-9 x perHit; `hpLoss` snaps at ≤ 1e-9 x maxHp.
- **Effect.** When one hit is far larger than the enemy's Max HP, the two can still disagree (the bounces skip an enemy that stays on
  the field). Negligible at real float dust (1e-17 relative).
- **Fix.** One shared helper, for example `isDust(left, maxHp)`, used in both.

## Checked and found right

- **Segments** (`SilverWolf999_00_Skill11_Shoot`):
  - while `Skill11_Item_LeftCount > 1`: `TDF_MaxShootCount = ceil(Skill11_Shoot_TotalCount / Skill11_Item_TotalCount)` (opcodes
    `AQABAQECBRABEQ==` = push ceil, Shoot_Total, Item_Total, divide, call 1 arg; the hash -514975797 = `ceil`), forced to 1 if ≤ 0 while
    shots are left;
  - else `Skill11_Shoot_LeftCount`;
  - so 34 / 34 / 32 for a fresh use, and ceil(left / boxes left) for a continuation (totals reset to the left counts in `Skill11_Phase02`
    under `_M_SilverWolf999_00_IsSkill11Succession`). The kit matches, including the edge where the last segment goes ≤ 0.
- **Bounce counting.** `Skill11_Shoot_LeftCount` −1 per bounce fired, loop under `ByHaveEnemyAlive`: unfired bounces are kept.
  `use.shots -= segment − unfired` is right.
- **Kill-all check.** After each segment (end of `Skill11_Shoot`) and each box (`Skill11_ItemDamagePerformfinish`):
  `ByCompareCharacterNumber AllEnemy` without `MCommon_LockHPThresholdReached_Mark` > 0, else `DamagePerformFinishOnKillAll`. Then
  `QuitOnKillAll` instead of `TriggerNextItemReady` / the next segment / `End_Phase01`.
- **Box accounting.** `TriggerNextItemReady` decrements `Skill11_Item_LeftCount` before the box, so a box that wipes is spent. The kit
  does `boxes -= 1` before `lootBox`.
- **The use is spent only in `Skill11_End_Phase02`** (`UltraAttackCount` − 1). `CheckUltraEnd` does not end Godmode while
  `IsStackingSkill11Succession` is on, and the kit never decrements `enhancedLeft` on a kill-all.
- **A continuation with no box left goes straight to `Skill11_End_Phase01`** (`Skill11_Entry`, Item_Left ≤ 0).
- **The Final Hit is split** over `AllDarkTeam.GetAliveOnly` (`EqualSplitInTargets`), counted after the last box: the kit reads `n` then.
- **Continuation trigger.** `IsStackingSkill11Succession`:
  - retargets on OnStack, OnWaveMonster, the HP-lock mark's removal, another unit's insert ability finishing, and custom events;
  - needs an enemy alive and not HP-locked;
  - inserts with `Character_ChainSkill`, tagged `SilverWolf999_Skill11Succession`, which `OnBeforeInsertActionPrepare` turns into
    `_M_SilverWolf999_00_IsSkill11Succession`;
  - is removed `OnListenAllowAction`.

  The engine equivalent (granted at `fieldSettled` with standing > 0, dropped at the next `turnStart`, the use forgotten so the next one
  is fresh) is faithful. Phase-change entry actions run inside `settle` (`enterPhase`) before `fieldSettled`, which matches the Yabuli
  order (phase 2 acts at once, then the continuation).
- **Her Skill blocked during the continuation:** `_M_SilverWolf999_00_DuringSkill11_DisableControlSkillForUI` / AutoSkill11.
- **Buff extension.** Once per turn (`_Skill11_AddBuffLifetime_CD`, removed OnPhase1); the kit resets it at each of her turn starts.
- **Zone box held** (`_M_SilverWolf999_00_ItemInsertCheck`): re-inserted when enemies appear, removed `OnListenAllowAction`, the insert
  active only under `MAvatar_SilverWolf999_00_Ultra`. The kit's "deal at `fieldSettled` if in Godmode, drop at the next turn start"
  matches.
- **Engine safety.** `fieldSettled` has no other listener. `settle()` / `settlePass()` behave as before apart from the emit (the
  recursion now calls `settlePass`, so the event fires once per outer call). `limbo` / `changesPhase` are read-only and mirror
  `leavesAtZero` / `settlePass`. The snap runs before `holdFloor`, so barrier floors still apply. `loseHp` with a floor never reaches
  the snap. A 1-HP floor would need Max HP ≥ 1e9 to be snapped.
- **Tests.** `silverWolfLv999Kills.test.ts` (10 tests) and `stage.test.ts` pass in the mirror. The kill tests cover segments, a kill by
  bounces, a kill by a box, a kill by the last box, a phase lock, a queued extra turn, the lost wait, the last wave, buffs, and held boxes.

## KC3 verdict

**The config has no Talent 40% hit in the Enhanced Basic ATK.** The multiplier is referenced only in the Basic ATK and Skill abilities.
The Enhanced Basic ATK's flag-gated branches only switch its own bounces, boxes and Final Hit to Elation DMG, which is what the text's
second sentence says. No passive or listener adds the hit, and the Yabuli TOTAL DAMAGE counter across one Final Hit leans the same way
(not decisive). Fribbels' hit is a generic BASIC entry.

Recommendation: remove the hit, or put it behind an option that is off by default, and reopen the PF n1 / AS n1 / MoC n2 anchors, which
it currently helps to match (SWK-R1 table). Confirm with the KC3 in-game check before building more on those anchors.
