# Independent review: Silver Wolf (1006, buffed version 1, Fribbels 1006b1) kit

Reviewer: fresh agent, 2026-12-09. Read-only review of NouSR `f0b5343` (`tools/nousr`, branch `hsr-framework`): `src/kits/silverWolf.ts`,
`src/kits/silverWolf.test.ts`, `src/kernel/fribbels/silverWolf.integration.test.ts`, and the engine primitives the kit relies on
(`Battle.applyDebuff` / `applyRandomDebuff` / `debuffCount*` in `src/battle/battle.ts`, re-application in `src/engine/modifiers.ts`,
toughness per enemy `Battle.toughnessByEnemy` / `isWeakTo`). The kit is "upstream-only" in `kit-status.md` (never reviewed by this project).
I formed the reading from the game text and data first, and did not read the author's ledger, assumptions or commit messages for this kit.

Account (newest export): Silver Wolf **E0**, `ability_version` 1, light cone Before the Tutorial Mission Starts (22000) S4, 4 pieces of
Eagle of Twilight Line (110). Max traces and ability levels (CLAUDE.md "Max traces rule"): Basic Lv6, Skill Lv10, Ultimate Lv10, Talent Lv10,
all major and minor traces. Eidolons checked for mechanics: E1, E2, E4, E6 (and E3 / E5 values).

## Sources used
- Text: `node tools/gamedata/kit-text.mjs 1006 .gamedata-merged --version 1` (and without `--version` for the diff against the original kit);
  `node tools/gamedata/lc-text.mjs 22000`.
- Tables (`.gamedata/`): `AvatarConfigEnhanced` (1006, EnhancedID 1: skills 1100601-1100607, ranks 1100601-1100606, SPNeed 110),
  `AvatarSkillConfig` (1100601-1100607), `AvatarSkillTreeConfig` (11006xxx, EnhancedID 1), `AvatarRankConfig` (1100601-1100606);
  `.gamedata-full/ExcelOutput/AvatarStatusConfig.json` (which modifiers are debuffs).
- Ability config: `.gamedata-full/Config/ConfigAbility/Avatar/Advanced/Avatar_Advanced_Silwolf_00_Ability.json` (abilities
  `Skill01_Phase02`, `Skill02_Phase02`, `Skill03_Phase02`, `PassiveSkill01`, `PassiveSkill_RandomBug`, `SkillTree01`, `Rank02`, `Rank06`;
  modifiers `BPSkill_WeakType`, `BPSkill_AllDamageTypeResistanceDown`, `Ultra_DefenceRatioDown`, `Normal_Bug1-3`, `Rank02_AllDamageTypeTakenRatio`,
  `Tree03_*`). Dynamic-key hashes resolved with `gameHash` (`tools/gamedata/stages/interactions.mjs`).
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1000/SilverWolfB1.ts`; kernel guard `src/kernel/fribbels/fribbelsKernel.ts`
  (`withoutAshblazingFinalizer`).
- Stage files `data/stages/*.json` (common weaknesses per stage, for item 1).

Numbers from the tables (E0 at max levels; E3 / E5 values in brackets):
- Basic 1100601 Lv6 = 1.00 [Lv7 1.10], SPBase 20, +1 SP, stance [30,0,0]; three hits, `HitSplitRatio` 0.25 / 0.25 / 0.5, `SPHitRatio` 1 each.
- Skill 1100602 Lv10 = [1.96, 1.20, 3, 0.2, 1, 0.13, 2] [Lv12 2.156, 1.28, 3, 0.2, 1, 0.135, 2]: DMG, implant chance, implant turns,
  implanted-Type RES, All-RES chance, All-RES, All-RES turns. SPBase 30, -1 SP, stance [60,0,0], one hit.
- Ultimate 1100603 Lv10 = [3.8, 1.20, 0.45, 3] [Lv12 4.104, 1.28, 0.468, 3], SPNeed 110, SPBase 5, stance [0,60,0] (60 on every enemy), one hit.
- Talent 1100604 Lv10 = [0.10, 0.12, 0.06, 1.00, 3] [Lv12 0.11, 0.132, 0.066, 1.08, 3]: ATK / DEF / SPD Bug, chance, turns.
- Technique 1100607 = 0.8, stance 60 on all enemies regardless of weakness.
- Traces: B1 Generate [1, 1] (Bug +1 turn, 100% Bug on any Weakness Break); B2 Inject [20, 5]; B3 Side Note [0.1, 0.1, 0.5]
  (ATK +10% per 10% EHR, floored, cap 50%). Minor: ATK +28%, EHR +18%, Quantum +8%.
- Eidolons: E1 [7, 5]; E2 [0.2, 1]; E3 Skill +2 / Talent +2; E4 [0.2, 5]; E5 Ult +2 / Basic +1; E6 [0.2, 1].
- `AvatarStatusConfig`: Bugs 1-3, `BPSkill_WeakType`, `AllDamageTypeResistanceDown`, `Ultra_DefenceRatioDown` and `Rank02_AllDamageTypeTakenRatio`
  are all `StatusType: Debuff`; `Tree03_AttackUp` is a Buff.

My reading of the data, in short (before opening the kit):
- Skill order (`Skill02_Phase02`): All-RES -13% (2 turns, `LifeStepMoment ModifierPhase1End`), then the Weakness implant, then the hit.
  Implant (`BPSkill_WeakType`, default life step, 3 turns): `AddWeakByTeamAttackType`, `AddWeakCountMax 1`, `PreferWeak` = the type of the
  leftmost character (`_TheFirstAvatarWeakType`, set at wave 1 from `LightTeamLeftWithoutServant`), RES of that type -20%; it only adds a
  team type the enemy LACKS; `OnNoNewWeak` -> `RemoveSelfModifier` (no new type possible: no implant, no RES cut, no debuff). Kept on
  death-rattle; `OnBeforeDying` (killed by the light team) transfers it (`PassiveSkill01_WeakTypeTransfer`). Her Quantum Skill hit lands
  after the implant, so it reduces toughness when the implanted type is Quantum.
- Ultimate order (`Skill03_Phase02`): DEF -45% on all enemies (3 turns, `ModifierPhase1End`, `LifeStepImmediately`), then one AoE hit.
- Talent (`MAvatar_Advanced_Silwolf_00_Passive`, `OnAfterAttack`): `PassiveSkill_RandomBug` on every attacked target (up to 10), AFTER
  the attack. **`RandomBug` is not uniform**: it checks which Bugs the target already has and adds a MISSING one (one missing: that one;
  two missing: 50/50; none missing: 1/3 each, a refresh). Bugs last 3 + 1 = 4 turns (default life step = the holder's turn end).
- Inject: `OnEnterBattle` wave 1 +20, `OnPhase1` (her turn start) +5, both `ModifySPNew AddValue` (the ERR-scaled kind, ledger 53).
- E1 / E4 (`Rank01` / `Rank04`, `OnAfterAttack` when the skill is the Ultimate): E1 sums debuffs over ALL attacked targets (`IncludeLimbo`),
  caps the total at 5, 7 energy each; E4 caps per target at 5 and deals that many 20% `Pursued` hits.
- E2 (`Rank02`): 20% DMG taken on all enemies at battle entry AND on every enemy created later (`OnListenCharacterCreate`, TeamDark);
  a Bug on `OnDefenderPrepareAttackData` when the attacker is in `AllLightTeamWithAllLightTeamUnselectable.RemoveBattleEvent` (her too).
- E6 (`Rank06`, `OnBeforeHitAll`): +20% DMG per debuff on the defender, cap 100%.

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | **Skill Weakness implant (the Anaxa-type gap)** | Implant of a team type the enemy lacks (prefer the leftmost character's), RES of that type -20% for 3 turns (default life step), lands BEFORE the Skill hit; removed (no effect) when every team type is already a weakness; transfers on death; a Debuff status. | Not modelled. `silverWolf.ts:170-181` refuses on the first Skill when `battle.weaknesses` lacks a team element (`:293`); `skillWeaknessResShredDebuff: false` always (`:267`). | **missing, but no silent gap**: the kit never prices the implant for damage, and it refuses (T4) instead of running without it, so the Anaxa gap (damage priced, toughness never reduced) does NOT exist here. Under `'all'` (or a list holding every team element) the data's `OnNoNewWeak` makes the implant a no-op, so the kit is exact there. **But** for a stage `battle.weaknesses` is the elements EVERY enemy is weak to (`scenario/load.ts:158`): computed from `data/stages/*.json`, the 12 current stages have common lists of 0-4 elements (MoC 1036 n1 fire+wind, n2 quantum+imaginary, n3 physical; MoC 1037 n2 and PF 2028 n2 none; PF n1 lightning; PF n3 imaginary). Any team with two or more elements outside that list refuses on her first Skill, i.e. she cannot be run with a Skill policy on essentially any real stage. | **High** (blocks her at the next reset, where she is in the candidate pool; no wrong number today, no scenario uses her) | SW-IG4 (for the implementation): which Weakness appears when the leftmost character's Type is already a weakness of the target, and when every team Type is. |
| 2 | **Random Bug: which type** | `PassiveSkill_RandomBug` adds a Bug type the target does not have (1 missing: it; 2 missing: 1/2 each; none missing: 1/3 each). So 2 applications inside 4 enemy turns always give 2 different Bugs, 3 give all three. | Each type independent at 1/3 (`:196-208`, `Battle.applyRandomDebuff` `battle.ts:1213-1231`), and a re-application unions the chances and refreshes the duration (`modifiers.ts:102`, DESIGN.md K22 "re-applying a debuff unions the chances and takes the newer duration"). | **wrong** (two compounding errors: uniform draw, and a chance-weighted Bug that never decays once refreshed) | **Medium** | Computed (probe P1 / P1b, `nousr` battle, 1 enemy, Basic only): P(DEF Bug) before the next application, kit vs game: after 1 / 2 / 3 applications 0.33 / 0.56 / 0.70 vs 0.33 / 0.67 / 1.00 (kit low early); in a long run the kit climbs to 0.98 (E[Bugs] 2.97) whatever the gap, while the game gives ~0.78 (E 2.35) at one application per enemy turn and 0.33 (E 1.00) at one per 2-3 enemy turns (Monte Carlo of the data's rule, `.work/review-sw1006/bugsim.cjs`). Non-primary enemies, which get a Bug only from her Ultimate, are overstated most. DEF Bug worth: DEF multiplier `1000/(1000+1150(1-shred))` (level-95 enemy, attacker 80) rises 9.2% with the Ultimate's -45% up, 6.9% without, so the team's damage on those enemies is overstated by roughly 0.2 x 9% (primary) to 0.65 x 7-9% (others); every debuff-count consumer (Acheron's stacks, Pioneer Diver, Good Night and Sleep Well, her E1 / E4 / E6) and the SPD Bug's slow are overstated the same way. The union-and-refresh part is engine-wide (K22: Welt's slow, Along the Passing Shore). Proposed check SW-IG1. |
| 3 | **Account light cone 22000 (Before the Tutorial Mission Starts)** | "EHR +35% (S4). When the wearer attacks DEF-reduced enemies, regenerates 7 Energy." Her Ultimate DEF and the DEF Bug carry `STAT_DefenceDown`. | No equipment module: `resolveEquipment` throws `EquipmentError` (`equipment/equipment.ts:152-187`) for any scenario using the account's Silver Wolf as equipped. | **missing** (blocker; outside the kit files, but it is her energy) | **Medium** | A module needs "target has any DEF-reduction debuff" per state (K22), so it depends on item 2. ERR scaling of the 7 to be read from the cone's config. |
| 4 | Ultimate DEF and Skill All-RES lifetimes | Both `LifeStepMoment: ModifierPhase1End` (counted at the enemy's turn START; project reading in the Fu Xuan / Ruan Mei reviews); DEF `LifeStepImmediately`. Bugs and the implant use the default (turn end). | All `tick: 'turnEnd'` (`:297`, `:311`); Bugs `turnEnd` (`:203`). Test `silverWolf.test.ts:336` pins DEF ending at the 3rd enemy turn END. | **wrong** for DEF / RES (Bugs right) | Low | Ally actions between enemy turns see the same coverage either way. They differ inside the enemy's last covered turn: an Ultimate cast after that enemy's action (the engine's window is inside the turn), counters and follow-ups during it, and debuff counts read then: the kit keeps -45% DEF / -13% RES there, the data does not. Fix: `tick: 'turnStart'`; data-settled, check optional (SW-IG3). |
| 5 | Skill / Ultimate order; Bug after the attack | RES then implant then hit; DEF then hit; Bug `OnAfterAttack`. | RES `:297` before the hit `:298`, Bug `:299`; DEF `:311` before `:313`, Bugs `:340`. | right | - | - |
| 6 | Multiples, values, toughness, energy, SP | Table values above; Basic 30 total, Skill 60, Ult 60 per enemy; +20 / +30 / -110 then +5; +1 / -1 SP. | `silverWolfScalings` `:124-135` (E3 / E5 rows match the Lv12 / Lv7 data); `:85-106`; `:281-282`, `:294-295`, `:307-308`; toughness only on Quantum-weak enemies (`battle.ts:1684`). | right | - | - |
| 7 | Debuff durations (turn counts) | RES 2, DEF 3, Bug 3 + 1 (Generate). | `:103-106`, `bugTurns` `:166`. | right | - | - |
| 8 | Inject | +20 at wave-1 battle entry; +5 at each of her turn starts (`OnPhase1`), `ModifySPNew AddValue` = ERR-scaled. | `onBattleStart` `:360`; `turnStart` `:211-213`; `gainEnergy` scales with ERR (probe P3: 22 at ERR 10%). | right. The header's IN-GAME CHECK on ERR scaling (`:61-62`) is settled by the data (`AddValue`, not `FixedAddValue`, ledger 53): cite it and close it. | Info | - |
| 9 | Generate | Any Weakness Break (`OnListenBreak`) -> RandomBug at 100% base. | `weaknessBroken` listener `:216-218`. | right (inherits item 2's draw) | - | - |
| 10 | Side Note (EHR -> ATK) | Floor(EHR / 10%) x 10%, cap 50%, of base ATK, excluding converted EHR. | Fribbels' `ehrToAtkConversion` (`floorSafe`, cap 0.50) switched on by `lv.major(3)` (`:352`). Her EHR (~111% on the account) caps it. | right | - | - |
| 11 | Fribbels overrides (F1), 1-5 enemies | Fribbels' defaults turn every debuff on and `targetDebuffs` 5: probe P2, her Ultimate with all switches off 10,269 vs Fribbels defaults 16,694 (x1.626). | `attackerState` / `teammateState` send all six switches per enemy from live state (`:264-272`, `:350-357`). Prices identical and finite at 1-5 enemies (probe P2, Eagle and Ashblazing 4-piece; the Ashblazing finalizer is hidden engine-wide, `fribbelsKernel.ts` `withoutAshblazingFinalizer`, which names Silver Wolf). | right | Info | - |
| 12 | Fribbels' implant switch (F1 trap for a future fix) | The implant cuts RES of ONE type, for every ally hitting that type. | Fribbels `skillWeaknessResShredDebuff` adds 20% RES_PEN to EVERY type for the full team (probe P2: +20.0% on her own Quantum Ultimate). The kit keeps it off (`:267`). | right today | Info | When item 1 is built: inject a type-specific RES cut for hits of the implanted type, never this switch. |
| 13 | E1 total cap | Debuffs summed over all attacked targets (`IncludeLimbo`), total capped at 5, x7 energy (`AddValue`). | Convolution of the counts, `expectedCapped(total, 5)` (`:334-339`). | right (cap); see 14, 15 | - | - |
| 14 | E1 / E4: when the debuffs are counted | `Rank01` / `Rank04` and the talent's Bug are all `OnAfterAttack` callbacks on her; the Passive modifier is added first in `PassiveSkill01.OnStart`, so the Bug probably lands first and is counted. | Counted before the Bug (`:317`, Bugs at `:340`; header IN-GAME CHECK `:57-58`). | unverified (data leans "after") | Low (E1 / E4 not owned) | Keep the kit's check; add the data hint. |
| 15 | E1 counts enemies the Ultimate killed | `IncludeLimbo: true` on E1's retarget (not on E4's). | `debuffCountDistribution` of a defeated enemy (modifiers gone): likely 0. | unverified | Low (E1 not owned) | - |
| 16 | E2 on enemies that appear later | `OnListenCharacterCreate` (TeamDark): every later enemy (waves, Pure Fiction reinforcements, summons) gets the 20% too. | Applied once in `onBattleStart` to the enemies present (`:363-367`); no wave / spawn listener. Probe P6. | **wrong** | Low (E2 not owned; Medium at E2+ on multi-wave stages) | - |
| 17 | E2 Bug: her own attacks, timing, count | Fires on `OnDefenderPrepareAttackData` when the attacker is any light-team unit (her included), i.e. before the hit; possibly once per attack data (per hit). | Excludes her (`:230`, `:236`), lands when the attack call ends (`:233-253`), once per enemy per action. | **wrong** on "her own attacks" (data: included), unverified on per-hit | Low (E2 not owned) | Header checks `:53-56` are answered by the data for "own attacks"; per-hit count stays a check. |
| 18 | E2 / E6 / E4 debuff readers | E2's 20% is a Debuff status (counts); E6 +20% per debuff cap 100% on all her DMG; E4 per-target cap 5. | E2 modifier `debuff: true` (`:365`); `targetDebuffs` cap 5 (`:193`); E4 `worldWeight` min(5, count) (`:330`). | right | - | - |
| 19 | Aha's "Let There Be Laughter" hits | Her DEF / RES / Vulnerability debuffs are on the enemy, so they apply to any hit. | No `battle.registerEnemyDebuffs` (only Sparkle, Rin, The Finale of a Lie register), so Laughter hits (the MoC period gives them to every team, ledger 136) ignore her debuffs. | **missing** | Low (Laughter is a small share outside Elation teams) | - |
| 20 | ATK Bug, Technique | ATK -10% on the enemy; Technique 80% AoE + 60 toughness ignoring weakness. | Not modelled (header `:79-81`); Technique by the 2026-11-12 decision, no run warning when `techniques` is on. | right as documented | Info | - |
| 21 | Effect Hit Rate chances | Base chances 100-120% x (1 + EHR) x (1 - Effect RES): with her ~111% EHR every debuff lands on the current stages' enemies (Effect RES 0.3 seen). | "Debuffs always land" (engine policy). | right for the account | Info | - |

## Tests: would they catch a wrong kit?

Mutations (each applied alone to `src/kits/silverWolf.ts`, run `npx vitest run src/kits/silverWolf.test.ts
src/kernel/fribbels/silverWolf.integration.test.ts`, file restored byte for byte after each, SHA-1 checked, `git status` clean): **7 / 8 caught**.
- M1 Bug 4 -> 3 turns: caught (3 tests). M3 Ultimate Bugs before the damage: caught (23). M4 Ultimate DEF ticking at turn start
  (item 4's data reading): caught (1, the test that pins the turn-end reading). M5 E1 cap 5 -> 6: caught (1). M6 implant refusal removed:
  caught (1). M7 Skill RES after the damage: caught (9). M8 Ultimate toughness 60 -> 30: caught (1).
- **M2 Inject +5 on every unit's turn start (condition `turn.unit === me` dropped): survived.** `silverWolf.test.ts:181-190` only looks at
  gains at AV 100 (her own turn), so +5 on enemy turns goes unseen. Add an assertion on the total over a run with enemy turns.

Not covered by any test (by reading): the Bug draw preferring missing types (item 2: the tests pin the independent 1/3 reading,
`silverWolf.test.ts:246-265`); E2 on a later wave; a scenario with a stage enemy list (all tests use the generic profile).

Probes run (scratch, `.work/review-sw1006/`, not in the repo), all Computed:
- P1 / P1b (`a.probe.test.ts`, `b.probe.test.ts`, fake kernel): Bug presence and expected count after k applications, and over a 20-cycle run
  at SW SPD = 1, 1/2, 1/3 of the generic enemy's (158.4).
- `bugsim.cjs`: Monte Carlo of the data's RandomBug rule against the kit's rule.
- P2 (`c.probe.test.ts`, real Fribbels kernel): 1-5 enemies, Eagle / Ashblazing 4-piece, defaults vs switches off, implant switch.
- P3 (energy with ERR), P5 (refusal: Quantum-only list with a Lightning ally throws, Quantum + Lightning runs, Lightning-only throws),
  P6 (E2 presence at battle start).
- Common weaknesses of the 12 stage files (node one-liner over `data/stages/*.json`, as `scenario/load.ts:158` computes them).

## Summary

Counts over the 21 items: **High 1, Medium 2, Low 6, Info 5**, and 7 right with no remark; plus one test gap (the Inject mutation survivor).
- High: item 1, the Weakness implant is not modelled; the kit refuses correctly (no Anaxa-style silent toughness gap), but on real stages the
  common-weakness check makes her Skill refuse for almost any team, so she cannot be simulated with a Skill policy at the next reset.
- Medium: item 2, Bugs are drawn independently at 1/3 and re-applications never decay (data: a missing type is always chosen; each Bug expires
  on its own), overstating DEF Bug presence and debuff counts in long fights (0.98 vs 0.33-0.78); item 3, the account's light cone 22000 has
  no module, so the account's Silver Wolf cannot run at all as equipped.
- Low: Phase1End lifetimes of DEF / RES (4), E1 / E4 count timing (14), E1 limbo (15), E2 on later enemies (16), E2 own-attack Bugs (17),
  Laughter hits ignore her debuffs (19).

Proposed IN-GAME CHECK texts for `test-plan.md` (none is needed for the account's current roster; SW-IG1 and SW-IG4 matter before she is
priced at the next reset):
- **SW-IG1 (Bug choice, item 2):** In any fight, have Silver Wolf hit the SAME enemy three times in a row before it takes 4 turns (Basic,
  Skill, Basic). After each attack, open that enemy's status list. Prediction (data): each attack adds a Bug type it did not have (1, then 2,
  then all 3 different Bugs); a repeated type appears only once all three are on. Record a short clip with the status list after each attack.
- **SW-IG3 (DEF / RES end at the enemy's turn start, item 4, optional):** After her Ultimate, watch one enemy's 3rd turn: is the "DEF -45%"
  icon already gone when that turn begins (before it acts)? Same for the Skill's All-Type RES on the enemy's 2nd turn.
- **SW-IG4 (implant choice, item 1):** Put a character whose Type the target is already weak to in the leftmost slot and use her Skill on it:
  which Weakness icon appears (another team member's Type, or none)? Then with a team whose every Type the target already has: is any Weakness
  implanted and is the "Allow Changes?" debuff shown?
