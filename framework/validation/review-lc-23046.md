# Independent review: The Hell Where Ideals Burn (light cone 23046)

Reviewer: fresh agent, 2026-12-08. Read-only review of commit `8d2981d` in `tools/nousr` (branch `lc-archer-rin`).
I formed the reading from the game text and data first, before opening the module. I did not read the author's ledger rows,
assumptions entries, kit-status notes or commit messages for this cone.

Files reviewed: `src/equipment/theHellWhereIdealsBurn.ts`, `src/equipment/theHellWhereIdealsBurn.test.ts`, the Hell part of
`src/kernel/fribbels/archerRinCones.integration.test.ts`, the registration in `src/equipment/index.ts` (import line 42, export line 122,
`EQUIPMENT` list line 126). Context: `src/battle/battle.ts` (creation order, `performAction`, `run`), `src/engine/timeline.ts`
(`battleStart`), `src/kits/archer.ts`, `src/kits/rinTohsaka.ts`, `src/kits/trailblazerRemembrance.ts`, `src/kernel/fribbels/fribbelsKernel.ts`
(Path gate).

## Sources used
- Text: `node tools/gamedata/lc-text.mjs 23046 <main checkout>/tools/nousr/.gamedata-merged`. S1: CRIT Rate +16%; "When entering
  combat, if the allies' Skill Points limit is 6 or higher, increases the wearer's ATK by 40%"; "After each use of the wearer's Skill,
  increases the wearer's ATK by 10%, stacking up to 4 time(s)". S5: 32% / 80% / 20%. Path: The Hunt.
- Table `.gamedata/EquipmentSkillConfig.json`, SkillID 23046, `ParamList` per level: [CR, SP limit, limit ATK, ATK per stack, max
  stacks] = S1 [0.16, 6, 0.40, 0.10, 4], S2 [0.20, 6, 0.50, 0.125, 4], S3 [0.24, 6, 0.60, 0.15, 4], S4 [0.28, 6, 0.70, 0.175, 4],
  S5 [0.32, 6, 0.80, 0.20, 4]; `AbilityProperty` `CriticalChanceBase` = param 0 (a static stat, always on).
- Ability config `.gamedata-full/Config/ConfigAbility/Equip/Equip34.json`, `AbilityList[10]` = `Ability23046`:
  - `OnStart` adds `MEquip_23046_Main` to the wearer.
  - `MEquip_23046_Main` `OnEnterBattle` (Priority -80): only if `ByCompareWaveCount Equal 1`; `SetDynamicValueByMaxBP` ->
    `MDF_MaxBPCount`; if `>= ` param 1 (`GreaterEqual`, 6): `AddModifier MEquip_23046_Buff` with `MDF_PropertyValue` = param 2.
    `MEquip_23046_Buff`: `OnStack` -> `StackProperty AttackAddedRatio` (ATK% of base ATK); `Stacking ReplaceByCaster`; no `LifeTime`.
  - `MEquip_23046_Main` `OnAfterSkillUse`: if `ByCurrentSkillType Skill`: `AddModifier MEquip_23046_Buff02`, `MaxLayer` param 4,
    value param 3. `Buff02`: `LayerAddWhenStack` 1, `OnStack` -> `AttackAddedRatio` = value x `MDF_Layer`; no `LifeTime`.
- Skill Point limit raises in the team's ability configs (`.gamedata-full/Config/ConfigAbility/Avatar/`): Archer
  `MAvatar_Archer_00_SkillTree01` (added in the ability's `OnStart`), Rin `MAvatar_TohsakaRin_00_PointB1_AddMaxBP`, Sparkle (both
  versions): each a `ModifyTeamBoostPointMax` in the modifier's `OnCreate` (and the reverse in `OnDestroy`).
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/lightcone/5star/TheHellWhereIdealsBurn.ts`: `spAtkBuff` switch (default on)
  adds ATK_P [0.40..0.80]; `atkBuffStacks` slider 0-4 (default 4) adds stacks x [0.10..0.20]; no enemy-count dependence. CR comes from
  `src/data/game_data.json` `lightCones["23046"].superimpositions` (`CriticalChanceBase` 0.16..0.32), base stats ATK 582.12.

My reading before the code: the CR is static. The 40% is decided once, at the first wave's entry, from the team's max Skill Points
(raised by Archer's trace to 7, so always met on Archer), and kept for the whole battle. Each of the wearer's own Skill uses adds one
ATK layer **after** the Skill (not for that Skill's own hits), up to 4, kept for the battle (no lifetime, not reset by waves). Only
game Skill-type uses count (not Basic, Ultimate, follow-up, Archer's "End"). Off-Path wearers get nothing.

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | Limit ATK at battle entry vs Archer's battle-entry follow-up | `MEquip_23046_Main` `OnEnterBattle` (wave 1) adds `MEquip_23046_Buff` during the entry callbacks; an inserted follow-up (Archer's Talent answering a teammate's Technique hit or entry action) resolves after them, so it should already carry the 40%. | `theHellWhereIdealsBurn.ts:55-57` sets the switch on the bus `battleStart`, which `timeline.ts:328-331` emits at the first `step`, i.e. after `Battle.run` has run `onBattleStart`, the battle-entry inserts and the first Ultimate window (`battle.ts:1891-1898`). Archer's follow-up to the Trailblazer (Remembrance)'s Technique hit (`trailblazerRemembrance.ts:494`, `archer.ts:218-222`) is priced with `spAtkBuff: false`. **Computed** (probe A): with Archer + RMC, techniques on, cap 7, the follow-up at AV 0 has `spAtkBuff=false`, the next one (AV 70) `true`. **Computed** (probe B, real kernel, the integration test's build, Archer E1 S1 with Rin's Elegant Conduct): that follow-up is 1/1.0930, about 8.5% low (12.5% without Rin). The header's NOT MODELLED (line 30) names "a battle-entry Ultimate or Technique hit" of the wearer, not this case, which occurs in `framework/nousr/archer-lc-moc12-node1.scenario.json` (Archer / Rin / Sparkle / RMC, techniques on). One follow-up per battle (later waves are right). | wrong (likely; order inferred from data) | Low | Optional: in MoC with Archer (Hell, S1) + RMC (Technique on), compare the damage of Archer's battle-start follow-up with a later follow-up on the same enemy at the same buffs (Guardian state, Rin's CRIT DMG). Suggested fix without a check: read the cap where the entry phase starts (a module hook at `Battle.run` start, after kit creation), since every cap raise is a kit-creation effect. Same `battleStart` timing class as Sprightly Vonwacq / When She Decided to See: worth a look there too. |
| 2 | Limit read with every cap raise in (HW1) | All three raises in the data are `ModifyTeamBoostPointMax` in a modifier's `OnCreate`, added by the ability's `OnStart` (Archer `SkillTree01`), i.e. at load, before the `OnEnterBattle` event. | Raises are in kit `create` (`archer.ts:142`, `rinTohsaka.ts:152`, `sparkle.ts:159`); the cone reads `battle.skillPointCap` later (`:56`). The unit test's kit raises the cap at creation the same way. | right (inferred from data) | Low | HW1 as the author wrote it is consistent with the data; low priority (on Archer the limit is 7 by his own trace whatever the order with teammates). |
| 3 | Threshold `>= 6` | `ByCompareDynamicValue` `GreaterEqual` param 1 = 6. | `:36`, `:56` `>=`; integer cap (no float dust, F15). Test "the threshold is 6" pins 6 on / 5 off. | right | - | - |
| 4 | Wave 1 only, kept for the battle | `ByCompareWaveCount Equal 1`; `MEquip_23046_Buff` has no `LifeTime`. | Read once at `battleStart` (emitted once per battle, `timeline.ts:328`), never cleared. | right | - | - |
| 5 | Skill stacks: trigger, phase, cap, persistence | `OnAfterSkillUse` + `ByCurrentSkillType Skill`; `MaxLayer` 4; no `LifeTime`. | `:58-60`: wearer's own `actionUsed` of kind `skill` (emitted after the action has fully resolved, `battle.ts:1143`), `stacks < 4`, never reset. Skill k of the battle has min(k-1, 4) (F5: after, as the data). Archer's "End" (`archer.ts:265-269`) does not call `performAction`, so it adds none; Basic / Ultimate / follow-up / Joint ATK do not count. | right | - | - |
| 6 | Stack from a Skill already on Archer's half of the Joint ATK that Skill sets off (HW2) | The cone's `OnAfterSkillUse` runs in the Skill's after phase; Rin's Joint ATK is a separate inserted action that resolves after it. | Equipment is created before kits (`battle.ts:634-635`), so the cone's `actionUsed` listener runs before Rin's (`rinTohsaka.ts:194-203`), which performs the Joint inside its listener. Integration test line 193 pins `hellStacks: 2` for the Joint after Skill 2. | right (inferred; relies on listener registration order) | Low | HW2 is plausible from the data; low priority. Note the dependence on creation order in the header (an engine change to creation order would flip it silently, though the unit and integration tests would catch it). |
| 7 | CRIT Rate +16..32% | `AbilityProperty CriticalChanceBase` = param 0. | Not supplied by the module (header line 11): Fribbels' `game_data.json` superimpositions carry the same values. | right (read from data, not probed separately) | Info | - |
| 8 | ATK values and what they scale | Params 2 / 3 above; `AttackAddedRatio` = % of base ATK. | Module passes only switches; the values are Fribbels' arrays (identical to the params). **Computed** (probe B): limit on minus off = 481.2 ATK = 0.40 x (Archer 620.928 + cone 582.12); 4 stacks = the limit's worth (also pinned by the integration test, lines 128-136, which checks ratios only). The module's own `LIMIT_ATK` / `STACK_ATK` (`:34-35`) are used only to validate the superimposition. | right | Info | - |
| 9 | Off-Path wearer | A cone's passive works only on its Path (The Hunt). | Handled kernel-wide: `fribbelsKernel.ts:674-690` drops the switches for an off-Path wearer. The header's example "Rin Tohsaka's Enhanced Skill is one" (`:20`) is moot: Rin is Erudition, so the cone does nothing on her. | right | Info | - |
| 10 | Superimposition bounds, registration | S1-S5 only. | `:47-50` throws outside 1-5 (tested); registered in `EQUIPMENT` (`index.ts:42,122,126`). | right | - | - |
| 11 | F1 (Fribbels overrides at 1-5 enemies) | - | Fribbels' conditional (`TheHellWhereIdealsBurn.ts:52-57`) has no enemy-count or finalizer logic; nothing to override. Read from code, not probed at 1-5 enemies. | right | - | - |
| 12 | Tests: wave change while stacks are up | X8: a wave change while the state is active. | No test crosses a wave (`theHellWhereIdealsBurn.test.ts` uses no stage). Mutation M7 (reset stacks on `waveStarted`) survives. | missing (test gap) | Low | - |
| 13 | Header | K2. | Sources, readings, IN-GAME CHECK HW1 / HW2 and NOT MODELLED present; the NOT MODELLED entry misses finding 1's case. | right, one gap | Info | - |

## Tests: would they catch a wrong module?

Unmutated: `npx vitest run --maxWorkers=2 src/equipment/theHellWhereIdealsBurn.test.ts src/kernel/fribbels/archerRinCones.integration.test.ts`:
2 files, 10 tests passed.

Mutations (only `theHellWhereIdealsBurn.ts`, run against `src/equipment/theHellWhereIdealsBurn.test.ts` only, file restored from a
byte copy after each, `git diff --stat` empty after each restore and `git -C tools/nousr status` clean at the end):
- M1 threshold `>=` -> `>`: **caught** (threshold test).
- M2 `MAX_STACKS` 4 -> 5: **caught** (2 tests).
- M3 drop the `actor === me` check (a teammate's Skill adds a stack): **caught**.
- M4 count any non-Basic action (`kind !== 'basic'`): **caught**.
- M6 count at `actionStarted` instead of `actionUsed` (stack before the Skill's own hits): **caught** (4 tests).
- M7 reset stacks on `waveStarted`: **survived** (finding 12).

**Mutations caught 5/6.**

Probes (scratch folder outside the repo, fake kernel for A, real Fribbels kernel for B):
- A: real Archer (E1, Hell S1) + real Trailblazer (Remembrance), `techniques: true`, generic MoC profile, 1 cycle: the cone's switches
  at each Archer attack. Result: cap 7; `FUA@0.0 spAtkBuff=false stacks=0`, `FUA@70.0 spAtkBuff=true`, `BASIC@83.3 spAtkBuff=true`.
- B: Archer FUA / ATK through the real kernel with the integration test's build, Hell S1, with and without Rin (Elegant Conduct):
  ATK on/off 3853.2 / 3372.0 (no Rin), 5657.8 / 5176.5 (Rin); FUA ratio on/off 1.1427 (no Rin), 1.0930 (Rin); CR 0.9898 in both.

Suggested test additions: a stage test where the stacks and the limit ATK survive a wave change (kills M7); a battle-entry insert
(a teammate's Technique hit with Archer's follow-up) asserting the cone's switch at that follow-up once finding 1 is decided.

## Summary

High 0, Medium 0, Low 4 (findings 1, 2, 6, 12), Info 4 (7, 8, 9, 13); the rest right with no severity. The cone's numbers, threshold,
phase (after the Skill), cap, persistence and Path handling match the game data and Fribbels. The one behavioural difference is
finding 1: the limit ATK is switched on after the battle-entry inserts, so Archer's follow-up to a teammate's battle-start Technique
hit or entry action is priced without it (Computed, about 8.5% on that one hit with Rin; once per battle; present in the MoC 1036
node 1 showcase scenario).

In-game checks proposed (test plan, all low priority):
- HW-R1 (finding 1): MoC with Archer wearing The Hell Where Ideals Burn and RMC with Technique on: is Archer's battle-start follow-up
  as strong as a later follow-up on the same enemy at the same buffs (i.e. does it already have the 40% ATK)? Ledger `#?`.
- HW1 / HW2 as the author wrote them; the data supports both (findings 2 and 6).

## Resolution (author, 2026-12-08, after this review was written)

| # | Action | Test |
|---|---|---|
| 1 | **Fixed** to follow the data (`OnEnterBattle` gives the 40% before anything resolves): the module now reads the cap once on first need (the wearer's first pricing or `battleStart`, whichever comes first). Every cap raise happens at kit creation, before anything is priced, so the value is the cap at entry; Archer's battle-entry follow-up now has it. Header updated, NOT MODELLED entry removed. | "a battle-entry insert, before battleStart, already has it" (fails on the reviewed code: mutation N1); "read once" (N3) |
| 2 | Kept as HW1 (supported by the data, as the review says). | existing threshold test |
| 3 | Kept as HW2; the header now says the order depends on equipment being created before kits. | existing Joint test |
| 4 | **Test added**: a wave change keeps the stacks and the limit ATK. | catches M7 (N2) |
| 9 | Header: the Rin example removed; a line says an off-path wearer gets nothing (kernel). | - |
| 8, 13 | Noted (Info). | - |

Mutations on the new tests 3/3 (N1-N3). Proposed check HW-R1 folded into HW1's row in `assumptions.md`.
