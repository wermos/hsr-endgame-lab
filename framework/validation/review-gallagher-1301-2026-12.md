# Independent review: Gallagher (1301) kit and What Is Real? (21035)

Reviewer: fresh agent, 2026-12-11. Read-only review of NouSR commit `6aa4182` (branch `kit-gallagher`), read in the worktree
`.work/wt-nousr-kit-gallagher`. I formed the reading from the game text and data first and did not read the author's notes
(`STATUS-kit-gallagher.md`, `docs/in-game-checks.md`, ledger / assumptions rows, the commit message body) before the table was done.

Files reviewed (`git show --stat 6aa4182`): `src/kits/gallagher.ts`, `src/kits/gallagher.test.ts`, `src/equipment/whatIsReal.ts`,
`src/kernel/fribbels/gallagher.integration.test.ts`, `data/levels/1301.json`, registrations (`src/kits/index.ts`,
`src/equipment/index.ts`, `tools/gamedata/level-tables.mjs`, `src/levels/levelTables.test.ts`, `src/run/run.test.ts`), plus the engine's
level resolver it depends on (`src/levels/levels.ts`, `src/levels/resolve.ts`).

Sources used:
- Text: `node tools/gamedata/kit-text.mjs 1301 .gamedata-merged`; `node tools/gamedata/lc-text.mjs 21035`.
- Tables (`.gamedata-merged`): `AvatarSkillConfig.json` (1301xx rows), `AvatarRankConfig.json` (130101-130106),
  `AvatarSkillTreeConfig.json` (1301001-1301210), `EquipmentSkillConfig.json` (21035).
- Ability config: `.gamedata-full/Config/ConfigAbility/Avatar/Avatar_Gallagher_00_Ability.json` (no copy in `.gamedata-stages`);
  `.gamedata-full/Config/ConfigAbility/Equip/EquipmemtAbility.json` (`Ability21035`); a survey of `ModifySPNew` fields over every
  `Avatar/*_Ability.json`, and of `BreakDamageAddedRatio` vs `BreakDamageAddedRatioBase` over all ability configs.
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1300/Gallagher.ts`, `.../lightcone/4star/WhatIsReal.ts`.
- Account (main export only, `archive_output-2026-12-10T15-43-36.json`): Gallagher E6, `skills {basic 6, skill 10, ult 10, talent 10}`,
  all traces; What Is Real? S2 and S1 copies owned.

Numbers from the tables (max traces: Basic Lv6, Skill / Ult / Talent Lv10; E3: Basic +1 and Nectar Blitz +1, Skill +2; E5: Ult +2,
Talent +2; the account's E6 so Basic 7 / Skill 12 / Ult 12 / Talent 12):
- Basic 130101: Lv6 1.00, Lv7 1.10; SPBase 20; stance [30,0,0]; config 2 hits 0.5 / 0.5.
- Nectar Blitz 130108 (Skill11, AttackType Normal): Lv6 [2.50, 0.15, 2], Lv7 [2.75, 0.16, 2]; SPBase 20; stance [90,0,0]; config 3 hits
  0.25 / 0.15 / 0.60, then `MWAvatar_Gallagher_00_Skill11_AttackDownModifier` (`AttackAddedRatio`, negated) on the target.
- Skill 130102: Lv10 1600, Lv12 1768 (flat `HealHP`); SPBase 30.
- Ultimate 130103: Lv10 [1.50, 2], Lv12 [1.65, 2]; SPBase 5, cost 110; stance [0,60,0] (60 on every enemy).
- Talent 130104: Lv10 [0.12, 640], Lv12 [0.132, 707.2].
- Technique 130107: [2 turns, 0.50]; config damage `AttackType Maze` with no `StanceValue`, wave 1 only.
- Traces: B1 1301101 [0.5, 0.75]; B2 (advance -1 normalized); B3 (team heal). Minors: Effect RES 4/4/6/6/8% (28%), BE 5.3 / 8%, HP 4/6/8%.
- Eidolons: E1 [20 energy, 0.5 RES]; E2 [1 dispel, 0.3 RES, 2 turns]; E4 [+1 Besotted turn]; E6 [0.2 BE, 0.2 break efficiency].
- What Is Real?: BE 24 / 30 / 36 / 42 / 48% (`AbilityProperty BreakDamageAddedRatioBase`); heal 2 / 2.5 / 3 / 3.5 / 4% Max HP + 800,
  `OnAfterSkillUse` + `ByCurrentSkillType` (default: Basic ATK), `HealByHealerMaxHP`.

My reading before the code (data, in order): the Ultimate adds Besotted (`MWAvatar_Gallagher_00_Skill03_DeBuffModifier`, lifetime 2 +
`Rank04_AddLifeTime`) BEFORE its damage, then enables `MAvatar_Gallagher_00_NormalAttckAlter_Enable` (Basic button -> Skill11, removed
`OnAfterSkillUse` of Skill11, Stacking Refresh), then B2 `ModifyActionDelay -1`. Besotted: `OnBeforeBeingHitAll` + `ByAttackType
ElementDamage` -> `Defender_AllDamageTypeTakenRatio` (Break DMG taken, a vulnerability); `OnAfterBeingAttacked` by a TeamLight attacker ->
`HealHP` on the attacker, or with B3 and the attacker holding the enhancement and the current skill Skill11 -> `Retarget AllLightTeam`
heal each; `RemoveWhenCasterDead`. Besotted carries no ATK reduction; the only ATK reduction is Nectar Blitz's. E1 is an `OnEnterBattle`
callback gated by `ByCompareWaveCount == 1` (wave 1 only), energy through `ModifySPNew AddValue`. B1 recomputes
`HealRatioConvert = min(0.5 x BreakDamageAddedRatioBase, 0.75)` on every BE change.

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | **Ability levels from the scan vs SCAN-BASE** | SCAN-BASE reading: the export's levels are base levels, the eidolon bonus comes on top. Main export: Gallagher E6 = 6/10/10/10, exactly the tree maximum; across all 30 E3+ characters of the export none is above the tree maximum (6/10/10/10) and 6 sit exactly on it (Herta E6, Bronya E3, Gallagher E6, three Trailblazers E6) - what SCAN-BASE predicts for fully built units (Computed). | The kit reads totals, as the engine defines them: `gallagher.ts:142-151` uses `lv.ratio` / `lv.delta` against `maxAbilityLevel` = tree max + eidolon levels (`levels.ts:62-66`); `MemberLevels.abilities` is documented as "eidolon bonus included, as the game screen and the scan show it" (`levels.ts:73`) and `levelsFromScan` copies the export numbers unchanged (`resolve.ts:29-44`). Probe (Computed): `resolveLevels` with the export's 6/10/10/10 at E6 gives no problem and prices Basic 100%, Nectar Blitz 250%, Ultimate 150%, Skill heal 1600, Talent heal 640, Besotted 12%, i.e. his E0 numbers (-9.1% on every multiple, -9.5% on heals, -1.2 points of Break DMG taken). The kit's own tests use the same convention ("Lv10 at E6" is below max, `gallagher.test.ts:320, 392`). | kit **consistent with the engine**; the engine's scan reading is **wrong under SCAN-BASE** (engine-wide, every E3+ / E5+ character) | **Medium** (High for any run that takes levels from the scan; the framework's scenarios pin `"levels": "max"`, so current results are not affected) | SCAN-BASE (already in `test-plan-others.md`): with any E3+ character on the main account, the in-game Skill level is the export's + 2 (Gallagher: Skill shows Lv12, export 10). If confirmed, `levelsFromScan` should add the table's `eidolon_levels` up to the member's eidolon (one place, `resolve.ts`), and the kit needs no change. |
| 2 | Nectar Blitz's ATK -15% / -16% (engine gap, context) | `MWAvatar_..._Skill11_AttackDownModifier`, `StackProperty AttackAddedRatio` = -param 1, lifetime param 2 (2 turns), on the main target after the damage. Besotted itself has no ATK reduction in the data. | Applied as a debuff for 2 turns, `tick: 'turnEnd'` (`gallagher.ts:249`), counted by debuff counts; the enemy's hits do not see it (NOT MODELLED, header `gallagher.ts:74-75`). | right as far as modelled; gap is the engine's | **Low** (survival only: HP, P(down) column, never priced) | Size of what is left out (Computed, scratch probe through the real kernel: Gallagher E6 SPD Feet / What Is Real? S2 + Archer, Ultimate whenever full, else Basic, 20 cycles, generic-moc): 1 enemy: 6 Ultimates, 12 of 30 enemy turns under the ATK reduction, 36.8% of enemy damage dealt by a reduced enemy -> 5.9% of all enemy damage left out; 3 enemies: 19 of 95 enemy turns, 14.9% of damage -> 2.4%. More Skill use (fewer Ultimates) lowers it. |
| 3 | Basic ATK: 100% (E3 110%), +20 energy, +1 SP, toughness 30 | 130101 rows above, 2 hits 50 / 50 (one target). | `gallagher.ts:236-241`, `TOUGHNESS_BASIC = 30` (`:89`), Fribbels' BASIC with `basicEnhanced` false. | right | - | - |
| 4 | Nectar Blitz: 250% (E3 275%), toughness 90, +20 energy, +1 SP, replaces the next Basic until used, not stacked | 130108 rows; `SetControlSkillMapping Skill11` on stack, removed `OnAfterSkillUse` Skill11, Stacking Refresh; E3 lifts 130108 with the Basic (`SkillAddLevelList {130101:1, 130102:2, 130108:1}`). | `gallagher.ts:244-252`, `enhanced` flag set by the Ultimate (`:278`), level ratio on `'basic', '130108'` (`:144`). Integration test: 275% / 110% = 2.5 at E6. | right | - | - |
| 5 | Skill: flat heal 1600 (E3 1768), +30 energy, -1 SP | `HealHP ModifyValue` = param 0; OHB applies to his heals. | `gallagher.ts:255-268`, Fribbels' `SKILL_HEAL` x level ratio (`:146, :266`). | right | - | - |
| 6 | E2: dispel 1 debuff + Effect RES +30% for 2 turns on the Skill target | Both before `HealHP`, `ByRankActivated`; dispel `Order LastAdded`. | RES modifier for 2 of the holder's turns (`gallagher.ts:265`); dispel NOT MODELLED (`:76-77`). | right / missing (dispel) | **Low** | Matters only in the Monte Carlo option with ally Imprisonment drawn (`--random-draw ally-cc`): a Gallagher Skill on the Imprisoned ally would free it in game. Not on the current roster. |
| 7 | Ultimate order: Besotted, then 150% (E5 165%) AoE, toughness 60 each, then enhancement, energy +5, B2 advance 100% | Config order in `Avatar_Gallagher_00_Skill03_Phase02` (AddModifier before `DamageByAttackProperty`; `ModifyActionDelay -1` under `PointB2`). | `gallagher.ts:274-281` in the same order; Besotted therefore prices a break by the Ultimate itself (test `gallagher.test.ts:256`). | right | - | - |
| 8 | Ultimate at E3 / E4 (Fribbels uses `basic(e, 1.50, 1.65)` for it, an E3 switch; the game's Ultimate is E5) | Rank 130103 lifts Basic / Skill / Nectar Blitz only; 130105 lifts Ultimate / Talent. | Kit scaling `e5 ? 1.65 : 1.5` (`gallagher.ts:119`); the engine prices per unit of Fribbels' own scaling (`battle.ts:2574`). Probe (Computed): ULT scaling 1.5 at E2 / E3 / E4 and 1.65 at E5, damage at E3 = E2. | right (Fribbels' E3 / E4 Ultimate is 10% high; the kit is not affected) | Info | - |
| 9 | Besotted: Break DMG taken +12% (E5 13.2%) | `OnBeforeBeingHitAll`, `ByAttackType ElementDamage`, `Defender_AllDamageTypeTakenRatio`. | Fribbels `targetBesotted` per enemy (VULNERABILITY on BREAK, full team) in `attackerState` / `teammateState` (`gallagher.ts:300-324`); level delta injected on BREAK (`:227-228`). Super Break and the break DoTs are NOT MODELLED (`:78`) because the engine prices neither. | right | Info | - |
| 10 | Besotted duration: 2 turns, E4 3 (Ultimate only), Technique 2 | Ultimate lifetime `242053466 + Rank04_AddLifeTime`; Technique lifetime param 0 of 130107, no Rank04. No `LifeStepImmediately`. Stacking ReplaceByCaster (re-application refreshes). | `s.besottedTurns` (`:122`), `TECHNIQUE_BESOTTED_TURNS = 2` (`:96`), `tick: 'turnEnd'` (`:165`). | right (counting on the holder's turn ends is the usual reading) | Low | GA-C1 as written by the author is the right check. |
| 11 | Besotted leaves when he is downed | `BehaviorFlagList RemoveWhenCasterDead`. | `unitDowned` listener (`gallagher.ts:168-171`). | right | - | - |
| 12 | Talent heal: once per Besotted enemy per attack, on the attacker, 640 (E5 707.2) x (1 + his OHB) | The listener sits on each enemy's Besotted (`OnAfterBeingAttacked`), so an AoE on k Besotted enemies heals k times; healer = Gallagher (his OHB). His own Ultimate heals him per enemy. | `gallagher.ts:176-203`: hits recorded per action serial with Besotted presence, healed at `actionUsed` with `hitChance x presence` per enemy (expected value), Break / True / flat DMG excluded. Tests pin 1 / 3 / bounce-in-expectation / own Ultimate. | right | Low | GA-C3 as written. |
| 13 | Talent heal recipient for a memosprite's attack credited to its owner (`dealtBy`, e.g. the Trailblazer (Remembrance)'s Ultimate is Mem's attack) | The heal goes to `ParamEntity`, the attacking entity. | The kit heals `action.actor` (`gallagher.ts:198`), the owner, not `hit.dealtBy`. Code read, not probed. | **wrong** (edge case) | **Low** | Only with Gallagher and a `dealtBy` memosprite on one team; heals the owner instead of the memosprite. |
| 14 | Talent heal timing | `OnAfterBeingAttacked`: after each attack. | Booked once at the end of the action (`actionUsed`). Same totals; an HP threshold read between two attacks of one action would differ. | right (approximation) | Info | - |
| 15 | Bottoms Up (B3): Nectar Blitz on a Besotted enemy heals every ally (Gallagher included) instead of the attacker | `ByAnd(PointB3_Active, attacker holds NormalAttckAlter_Enable, ByCurrentSkillName Skill11)` -> `Retarget AllLightTeam` -> `HealHP`; else attacker only. | `gallagher.ts:197-198`, allies on the field = characters not downed + their memosprites (`:161-162`); locked B3 -> attacker only. | right | - | GA-C4 as written. |
| 16 | Novel Concoction (B1): OHB +50% of BE, max 75% | Template reads `BreakDamageAddedRatioBase` of the caster (not the in-combat non-Base `BreakDamageAddedRatio`), on every change. Survey (Computed): 143 config uses of the Base property vs 33 of the non-Base one; Ruan Mei's team BE is the Base property. | Fribbels' `breakEffectToOhbBoost` dynamic conversion of total BE (`gallagher.ts:306`). | right in practice (a non-Base BE buff would be counted by Fribbels but not by the game) | Low | - |
| 17 | Organic Yeast (B2): 100% advance after the Ultimate | `ModifyActionDelay AddNormalizedValue -1` under `PointB2`. | `timeline.advance(me, 1)` when B2 is unlocked (`gallagher.ts:280`). | right | - | - |
| 18 | E1: +20 energy and Effect RES +50% at battle entry, wave 1 only | `OnEnterBattle`, `ByCompareWaveCount Equal 1`; `ModifySPNew AddValue` 20; RES modifier with no lifetime (kept for the battle). Survey (Computed): `ModifySPNew` has both `AddValue` (125 uses) and `FixedAddValue` (84 uses), so `AddValue` is the ERR-scaled form. | `onBattleStart` (called once per battle, `battle.ts:2076`), `party.gainEnergy(me, 20)` ERR-scaled (`gallagher.ts:328`); RES as Fribbels' `e1ResBuff`. | right (the data settles GA-C2 in favour of ERR scaling, unless `FixedAddValue` means something else) | Low | GA-C2 can stay as confirmation; no test pins the ERR scaling (mutation M6 survived). |
| 19 | E6: BE +20%, Weakness Break Efficiency +20% | `Rank06_Modifier`: `BreakDamageAddedRatioBase` 0.2, `StanceBreakAddedRatio` 0.2. | Fribbels' `e6BeBuff` (`gallagher.ts:309`); toughness x 1.2 (test `:190`). | right | - | - |
| 20 | Technique: Besotted (2 turns) on all enemies, then 50% ATK Fire to each, no toughness, wave 1 | `MAvatar_Gallagher_00_PreMazeSkill` (priority -80) then `..._MazeSkill` (-60), both wave 1 + `ByIsMazeSkillAffectCurrentWave`; damage `AttackType Maze`, no `StanceValue`. | `insertAtBattleStart` body (`gallagher.ts:331-335`), priced on his plain BASIC request (Basic ATK DMG bonuses would apply; he has none). The Talent heal for this hit is left out (full HP at entry). | right | Low | - |
| 21 | Skill target without a policy target: lowest HP share | No game rule (player choice). | `pickTarget` (`gallagher.ts:206-224`), party order on a tie; flagged as design question GA-T. | right as a policy default | Info | - |
| 22 | Broken Keel with Gallagher's E1 RES | Broken Keel's 30% Effect RES check reads the in-combat value; E1's +50% is in-combat. | `brokenKeel.ts:15-51` reads the sheet RES (documented approximation), so E1's 50% never counts. Account: his sheet RES is 28% (traces) + 35.0% (relic subs) = 63%, so no effect here. | right on this account | Info | - |
| 23 | Level table `data/levels/1301.json` | AvatarSkillConfig rows above; tree max 6 / 10 / 10 / 10; E3 basic +1 and skill +2, E5 ult +2 and talent +2; Nectar Blitz under the Basic's level. | Matches row for row (checked Lv1, Lv6, Lv7, Lv10, Lv12, Lv15 of every skill). | right | - | - |
| 24 | What Is Real?: BE always on; after a Basic ATK (Nectar Blitz included), heal pct x Max HP + 800 | `EquipmentSkillConfig` 21035 above; `ByCurrentSkillType` default = Basic ATK; Skill11 is AttackType Normal. | `whatIsReal.ts`: BE from Fribbels' light cone data; heal `(share x HP + 800) x (1 + OHB)` from `combatStats` after every own `kind 'basic'` action. | right | Low | WIR-1 (OHB applies) and WIR-2 (in-combat Max HP) are the right open checks; both are survival-only. |
| 25 | Energy and SP per ability, max energy 110 | SPBase 20 / 20 / 30 / 5, cost 110; Basic and Nectar Blitz +1 SP, Skill -1. | `gallagher.ts:83-87`, `:238-279`. | right | - | - |

## Mutations: 6 / 7 caught

Run in a scratch copy of the worktree (the worktree itself untouched), `gallagher.test.ts` + `gallagher.integration.test.ts`:

| Mutation | Tests failed |
|---|---|
| M1 Nectar Blitz toughness 90 -> 60 | 1 (caught) |
| M2 E4's extra Besotted turn dropped | 2 (caught) |
| M3 Bottoms Up never fires | 1 (caught) |
| M4 Talent heal ignores the hit chance | 1 (caught) |
| M5 Besotted applied after the Ultimate's damage | 5 (caught) |
| M6 E1 energy not ERR-scaled (`fixed: true`) | 0 (**survived**: the E1 test runs at 0% ERR) |
| M7 ATK reduction lasts 1 turn | 1 (caught) |

Baseline: the two files pass 43 / 43, the kit + equipment suites 503 / 503.

## Probes (scratch, not committed)

- P1 (Computed): `resolveLevels` with the export's Gallagher (E6, 6/10/10/10) -> finding 1's numbers.
- P2 (Computed): exported levels of every E3+ character in the main export -> none above the tree maximum (finding 1).
- P3 (Computed): ATK reduction coverage through the real kernel, 1 and 3 enemies -> finding 2's 5.9% / 2.4%.
- P4 (Computed): ULT and Nectar Blitz scaling at E2-E5 through the real kernel -> finding 8.
- Surveys (Computed): `ModifySPNew` field names (finding 18); Base vs non-Base BE properties (finding 16).
- Read from code: findings 3-7, 9-15, 17, 19-25.

## Summary

Counts: High 0, Medium 1 (finding 1), Low 9 (2, 6, 10, 12, 13, 16, 18, 20, 24), Info 5 (8, 9, 14, 21, 22); the rest right with no
severity. The kit follows the game data closely: the Ultimate's order (Besotted before the damage), Nectar Blitz as an enhanced Basic,
Besotted's Break DMG taken and per-enemy heals, Bottoms Up, E1's wave-1 gate, E4 on the Ultimate only, and the Technique all match the
config. The one finding that moves numbers is not the kit's own: the engine reads the export's ability levels as totals, which under
SCAN-BASE prices any scan-levelled E3+ character (Gallagher at E6 included) with its pre-eidolon numbers; the framework's scenarios set
`"levels": "max"` and are not affected today.

Test-plan proposals:
- SCAN-BASE (exists in `test-plan-others.md`; it can be done on the main account): open Gallagher's (E6) Skill page; prediction Lv12
  (export 10), Talent Lv12, Basic ATK Lv7.
- GA-C2 (E1 energy is ERR-scaled): with an ERR rope, his energy at his first turn of wave 1 is 20 x (1 + ERR) more than without E1
  (or compare against an E0 copy). The data (`AddValue`, not `FixedAddValue`) already points to scaled.
- GA-C3 (heal per Besotted enemy): an AoE by a teammate on 3 Besotted enemies shows three Talent heal numbers on that teammate.
- E2 dispel vs Decaying Shadow's Imprisonment (only if Gallagher is ever fielded on that stage): Skill on the Imprisoned ally frees it.
