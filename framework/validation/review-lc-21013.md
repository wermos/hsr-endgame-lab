# Independent review: Make the World Clamor (21013) light cone module

Reviewer: fresh agent, 2026-12-23. Read-only review of the uncommitted working tree of `tools/nousr` (branch `hsr-framework`, base
commit `3fabff3`): `src/equipment/makeTheWorldClamor.ts`, `src/equipment/makeTheWorldClamor.test.ts`, the registration in
`src/equipment/index.ts`. I formed the reading from the game text and data first (written down before opening the module) and did
not read the author's ledger rows, `.work/STATUS.md` entries or commit messages for this cone.

Sources used:
- Text: `node tools/gamedata/lc-text.mjs 21013` (also 23019, 23055, 20012, 20013 for comparison).
- Tables: `.gamedata-merged/EquipmentSkillConfig.json` (SkillID 21013, Levels 1-5), `.gamedata-merged/EquipmentConfig.json`
  (EquipmentID 21013: `Rarity` CombatPowerLightconeRarity4, `AvatarBaseType` Mage = Erudition).
- Ability config: `.gamedata-full/Config/ConfigAbility/Equip/EquipmemtAbility.json`, `Ability21013` / `MEquip_21013_Main` (the older
  copy one folder up has the same events, predicates and `AddValue`, only an older serialization). For the fixed-vs-scaled convention:
  every `ModifySPNew` in `Equip/*.json` (scratch script).
- Rin Tohsaka's attack types: `.gamedata-full/Config/ConfigAbility/Avatar/Avatar_TohsakaRin_00_Ability.json`.
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/lightcone/4star/MakeTheWorldClamor.ts`, and
  `conditionals/character/1500/RinTohsaka.ts` (hit tags of her ULT and UNIQUE).
- Engine: `src/battle/party.ts` (`gainEnergy`, `energyRegenOf`), `src/battle/battle.ts` (construction order, waves),
  `src/equipment/equipment.ts` (`createEquipment`), `src/kernel/fribbels/fribbelsKernel.ts` (Path check of cone conditionals),
  `src/equipment/ifTimeWereAFlower.ts` (the existing battle-start energy pattern), `src/kits/rinTohsaka.ts`, `src/kits/trailblazerRemembrance.ts`.

Numbers from the tables: ParamList[0] (Ultimate DMG) = 0.32 / 0.40 / 0.48 / 0.56 / 0.64; ParamList[1] (energy) = 20 / 23 / 26 / 29 / 32.

My reading before the code: `MEquip_21013_Main` sits on the wearer for the whole battle. (a) `OnBeforeHitAll`, `ByAttackType [Ultra]` ->
`ModifyDamageData Attacker_AllDamageTypeAddedRatio += P0`: an additive DMG% (the DMG Boost bucket) on the wearer's Ultimate-type hits
only; Follow-Up (Insert), Skill, Basic ATK, DoT and Break hits are not covered. (b) `OnEnterBattle` (Priority -80) with
`ByCompareWaveCount Equal 1` -> `ModifySPNew` with `AddValue` (not `FixedAddValue`) P1 on the owner: energy at the first wave only,
scaled by Energy Regeneration Rate, capped at max energy. Fribbels: `BOOST` sValues[s] on `DamageTag.ULT`, switch `ultDmgBuff`
default on; it does not model energy.

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | Energy values S1-S5 | ParamList[1] = 20 / 23 / 26 / 29 / 32 (`EquipmentSkillConfig` 21013 Levels 1-5); text matches. | `makeTheWorldClamor.ts:19` `[20, 23, 26, 29, 32]`, indexed `level - 1` (`:28`). | right | - | - |
| 2 | Ultimate DMG values S1-S5 | ParamList[0] = 0.32 / 0.40 / 0.48 / 0.56 / 0.64. | Passed to Fribbels (`sValues` = the same five numbers). Computed through the real kernel (Rin Tohsaka 1508 wearing 21013): ULT on/off ratio 1.20398 at S1 and 1.40796 at S5, i.e. (1 + B + 0.32) / (1 + B) with the build's other DMG% B = 0.5688; S5 extra = exactly 2 x S1 extra. Superimposition maps correctly (S1 -> 0.32, S5 -> 0.64). | right (Computed) | - | - |
| 3 | DMG kind | `Attacker_AllDamageTypeAddedRatio`: a DMG% added to the attacker's DMG Boost, additive with element / other DMG%. | Fribbels `StatKey.BOOST` (additive), confirmed by the ratio in item 2. | right (Computed) | - | - |
| 4 | Which hits: Ultimate only | `ByAttackType [Ultra]` on `OnBeforeHitAll`. Rin's Joint ATK (Freeform Tohsaka Style) is a follow-up: her ability config's explicit attack types are all `Insert` (9). | `ultDmgBuff: true` on every request (`:32`); Fribbels applies it via `damageType(DamageTag.ULT)`. Rin's kit prices her Ultimate as `ULT` (Fribbels `standardUlt`, ULT tag) and her half of the Joint ATK as `UNIQUE` (Fribbels `standardFua`, FUA tag); Archer's half is Archer's hit. Computed: UNIQUE, SKILL and BASIC on/off ratios are exactly 1.0 at S1 and S5; ULT gets the boost on every enemy (all her Ultimate's parts are `ability: 'ULT'`). | right (Computed) | - | - |
| 5 | Energy scaled by Energy Regeneration Rate | `ModifySPNew` with `AddValue`. Convention checked across `Equip/*.json`: the cones whose energy is fixed use `FixedAddValue`, among them Colors for Tomorrow (23055), whose text says "Regenerates a fixed 10 Energy", and Past Self in Mirror (23019); Meshing Cogs (20012) / Passkey (20013) use `AddValue`. | `party.gainEnergy(wearer.key, energy)` without `fixed` (`:30`), so `amount x (1 + energyRegenOf)` capped at max energy (`party.ts` `gainEnergy`). Computed: S5 with 19.4% ERR and 50% start energy on a 160-energy wearer gives 80 + 38.208 = 118.208 (also with the real Rin kit). | right (Computed) | Info | Optional (data is clear): Rin with an Energy Regeneration Rope (19.4%) and 50% start energy shows 118 / 160 at battle entry, not 112. |
| 6 | First wave only (MoC has 2 waves) | `ByCompareWaveCount Equal 1` inside `OnEnterBattle` (which the game runs at every wave entry, `battle.ts:981`). | Given once in `create`; modules are created once in the Battle constructor (`battle.ts:758`) and not again at `waveStarted`. Computed on a two-wave stage: no energy from the cone at the wave change (the only later gain was the wave-1 kill's 10 x 1.194). | right (Computed) | - | - |
| 7 | Timing vs other battle-start effects and the first Ultimate window | `OnEnterBattle`, Priority -80; no other effect of the cone reads the order. Initial energy is in place before entry effects. | Start energy is set when the party is built (`battle.ts:662`), then equipment (`:758`), then kits' `create`, period, mode, each kit's `onBattleStart`, the `insertAtBattleStart` queue, then the first Ultimate window. So the energy is there before any Ultimate can be cast, after the start energy, and the cap applies to the sum (order does not change a capped sum). Two order side-effects checked: (a) ERR is read at construction, so an ERR bonus registered later through `setEnergyRegenBonus` would be missed; the only caller is a stage's stack-shield buff, applied mid-battle, so nothing today. (b) `energyGained` listeners subscribed by kits after equipment miss this gain: Trailblazer (Remembrance)'s Mem charge tally only counts while Mem is on the field and restarts at the summon (Mem is not on the field at entry), `allyAbilities` needs an action in progress, Phainon cannot use an Erudition cone. No effect today. | right | Info | - |
| 8 | Path restriction | A light cone's passive works only for a wearer of its Path (Erudition here, `AvatarBaseType` Mage). | The kernel drops the DMG switch for a wearer of another Path (`fribbelsKernel.ts` ~778-790), but the module gives the energy to any wearer: no Path check in the module or in `createEquipment` (`equipment.ts:206-210`). The same holds for every existing module (If Time Were a Flower's 21 energy, etc.), so it is a codebase-wide gap, not specific to this cone. Header says "NOT MODELLED: nothing known" (`:16`). | wrong for an off-Path wearer (not reached by the planned Erudition wearers) | Low | - |
| 9 | Fribbels switch parity | `ultDmgBuff`, default true, one switch. | Always `true` (`:32`), wearer only (no `teammateState`). Computed: empty conditionals price the same as `ultDmgBuff: true` (ratio 1). | right (Computed) | - | - |
| 10 | Superimposition guard | MaxRank 5. | Throws outside 1-5 (`:29`). | right | - | - |
| 11 | Registration | - | Imported and added to `EQUIPMENT` (`index.ts:53`, `:131`); test asserts the registry lookup. | right | - | - |
| 12 | Tests: coverage | - | `makeTheWorldClamor.test.ts` checks S1 / S3 / S5 energy, ERR scaling, the switch object, the guard. Not covered: S2 / S4 energy (mutation M5 survived), a multi-wave battle (a re-grant at each wave, mutation M6, survived; the MoC case this cone is meant for), and no test runs the real kernel with 21013 (the ULT-only tag rests on Fribbels; a switch-key typo would be caught only at run time by the kernel's key check). | test gap | Low | - |
| 13 | Rarity | `EquipmentConfig` 21013: `CombatPowerLightconeRarity4` (a 4-star, not 3-star). | Module makes no rarity claim. Whether S5 is available on the account is an account question (export / shop), not a module one. | Info | Info | - |

## Mutations and probes

Mutation spot-check of `makeTheWorldClamor.test.ts` (each applied alone to `makeTheWorldClamor.ts`, test run, file restored from a
byte copy): **5 / 7 caught**.

| Mutation | Result |
|---|---|
| M1 S5 energy 32 -> 30 | caught |
| M2 energy `fixed: true` (not ERR-scaled) | caught |
| M3 superimposition index off by one (`[level]`) | caught |
| M4 `ultDmgBuff: false` | caught |
| M5 S2 energy 23 -> 24 | **missed** |
| M6 energy again at every `waveStarted` | **missed** |
| M7 energy to every member | caught |

After restoring: the module and test files are byte-identical to the author's (hash compared), and `git -C tools/nousr diff --stat`
shows only `src/equipment/index.ts` (the author's registration); `git status` shows the author's two untracked files.

Probes (scratch vitest files outside the repo, run against the working tree; Computed):
- Real Fribbels kernel, Rin Tohsaka (E0) wearing 21013 at S1 / S5, ULT / UNIQUE / SKILL / BASIC priced with `ultDmgBuff` on vs off
  (items 2-4, 9).
- Battle with a 160-energy Erudition test kit, 19.4% ERR, 50% start energy, two-wave stage: energy after construction 118.208, no
  cone energy at wave 2 (items 5-6); the same construction with the real Rin Tohsaka and Archer kits: 118.208 (item 5).
- Read from code (not probed): construction order and listener order (item 7), Path handling (item 8).

## Summary

High 0, Medium 0, Low 2 (item 8: an off-Path wearer still gets the energy, a codebase-wide gap shared by every module; item 12: test
gaps for S2 / S4 and a multi-wave battle), Info 3 (items 5, 7, 13). Everything that prices the planned use is right: the energy is
20-32 by superimposition, ERR-scaled (data `AddValue` vs `FixedAddValue`, checked against Colors for Tomorrow's "fixed" text), given
once at battle entry before the first Ultimate window and not again at MoC's second wave; the Ultimate DMG bonus is an additive DMG
boost of 32-64% on Ultimate-type hits only, and Rin Tohsaka's Joint ATK (a follow-up, Fribbels FUA tag) does not get it.

Suggested for the author (not required for correctness): a two-wave test (energy given once) and S2 / S4 values in the energy test;
optionally a Path note in the header's NOT MODELLED. In-game check: none needed; the optional one in item 5 would confirm ERR scaling
directly (Rin with an Energy Regeneration Rope at 50% start energy should show 118 / 160 at entry, 112 if it were fixed).

## Resolution (author, 2026-12-23, NouSR fed7df3)

- Item 12: tests added for S1-S5 energy and a three-wave battle (the energy is given once, none at a later wave); the two surviving
  mutations (S2 23 -> 24, energy again at every wave) are now caught: mutations 7/7 (the review's 7 plus none dropped).
- Item 8: recorded under NOT MODELLED in the module header (codebase-wide: no cone module checks the wearer's Path); no planned wearer
  is off-Path.
- Ledger 226.
