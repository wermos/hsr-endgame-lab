# Independent review: Anaxa (1405) Weakness implants, Sublimation and the applied-Weakness engine primitive

Reviewer: fresh agent, 2026-12-09. Read-only review of NouSR commit `1a2e7b7` (branch `anaxa-implant`) in `tools/nousr`.
I formed the reading from the game text and data first (written down before opening the kit), then read the code.
I did not read the ledger, assumptions, recordings, `.work/`, earlier Anaxa reviews or DESIGN.md's "Applied Weaknesses" section.
Two things leaked in by accident, and I record them here: the commit subject (shown by `git log -1 --oneline` when I checked the
commit id) and one assumptions.md row (AN4, on Skill energy, outside this scope) that came up in a repo-wide grep for "opcode".
Neither one touches a finding below.

Scope: the talent's implants (`TAvatar_Anaxa_00_AddWeakness`), Sublimation, the Technique and E2 implants, how they reach other
attackers' toughness (`Battle.addWeaknessSource` / `weaknessChance`), the readers in the engine that use Weaknesses, and The Great
Cosmic Enterprise's Type count.

## Sources used
- Text: `framework/kit-text-1405.txt` (= `node tools/gamedata/kit-text.mjs 1405 .gamedata-merged`).
- Tables: `.gamedata/AvatarSkillConfig.json`: 140504 Lv10 [0.30, 3, 5], Lv12 [0.324, 3, 5] (SkillP01: DMG bonus, implant
  LifeTime 3, Disclosure threshold 5); 140507 [10, 3] (SkillMaze: flee seconds, implant LifeTime 3); 140503 Lv10 1.6 / Lv12 1.76.
  `Config/ConfigCharacter/Avatar/Avatar_Anaxa_00_Config.json` maps the hashes: -967204000 = SkillP01[1] (3), -418751328 =
  SkillMaze[1] (3), 2104387599 = SkillP01[2] (5), 37760117 = SkillP01[0], -1768248379 = Rank02[0] (0.2).
- Ability config: `.gamedata-full/Config/ConfigAbility/Avatar/Avatar_Anaxa_00_Ability.json`: `TAvatar_Anaxa_00_AddWeakness`,
  `MAvatar_Anaxa_00_PassiveSkill` (`OnAfterHit`), `MAvatar_Anaxa_00_Passive_WeaknessListener`, `MAvatar_Anaxa_00_UltraDebuff`,
  `Avatar_Anaxa_00_Skill03_Phase02`, `Avatar_Anaxa_00_Rank02`, `StageAbility_Maze_Anaxa_00_Modifier`, `MAvatar_Anaxa_00_SkillTree03`.
- `.gamedata-full/Config/ConfigGlobalModifier/GlobalModifier_Common_Specific.json` `MCommon_WeakType_<Type>`.
- Readers checked against data: `Equip/Equip32.json` `MEquip_22004_Main` (The Great Cosmic Enterprise), `Equip/RelicAbility.json`
  (Genius of Brilliant Stars), `.gamedata-stages/.../Monster_W1_CocoliaP1_00_IF_02_Ability.json` `MMonster_W2_Cocolia_00_IF_WeaknessCount`
  (Tenacious Resolve).
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1400/Anaxa.ts` (`enemyWeaknessTypes` a 0-7 slider, default 7;
  no implant logic).
- Account (newest export): Anaxa E0, The Great Cosmic Enterprise S5. So E2 findings carry no weight for this account.

### The data, decoded (my reading, before the code)
Postfix opcodes: `00 i` push fixed, `01 i` push dynamic, `02` +, `03` -, `10 n` call (the function hash pushed first; 696029444 =
`max`, 339799074 = `min`), `11` end. Dynamic hashes were matched with the game's string hash: `TDF_NoPhysical` -1814241551,
`TDF_NoWind` 309965164, `TDF_NoFire` 1876049598, `TDF_NoThunder` -563856568, `TDF_NoIce` -896546257, `TDF_NoQuantum` -2040933365,
`TDF_NoImaginary` 1339425027.

- R1 Trigger: `MAvatar_Anaxa_00_PassiveSkill` `OnAfterHit` runs the template on the hit target, once per hit he lands (Basic 1,
  Skill 1 + 4 bounces, the free Skill too, the Ult 1 per enemy). The implant comes after the hit.
- R2 Type odds: for each Type T, `ByHasStanceWeak` `All` yes and `AllDefault` yes (innate) -> 0; `All` yes, `AllDefault` no (held but
  not innate: an implant, Sublimation, any attached Weakness) -> 0.0009999999; not held -> 1000. Then if `TDF_NoImaginary >= 1 -
  (the other six)` (`AAABAAMBAQMBAgMBAwMBBAMBBQMR`), i.e. the seven odds sum to 1 or more, i.e. some Type is not held, every odd
  becomes `max(odd - 1, 0)` (`AQABAQAAAwABEAIR`): 999 / 0 / 0. `RandomConfig` then picks by the odds. So:
  - some Type not held: a uniformly random Type not held (always one more Type);
  - every Type held (Sublimation, or innate + implants): a uniformly random non-innate Type. That is an `AddModifier` of a Type
    already held: with `Stacking: ReplaceByCaster` it **replaces Anaxa's implant of that Type with a fresh 3-turn one** (a renewal),
    or, when the Type is held only through Sublimation, adds a 3-turn implant that outlasts it;
  - all seven innate: every odd is 0 (no implant).
- R3 Lifetime: `MCommon_WeakType_<T>` with `LifeTime` = SkillP01[1] = 3. There is no `LifeStepMoment`, so the default applies
  (the end of the target's turn).
- R4 RES: `MCommon_WeakType_<T>` `OnStack`: `StackWeakness Attach [T]`. It also adds `<T>ResistanceDelta = -MDF_PropertyValue`, but
  only when T is not innate and `MDF_PropertyValue > 0`. Neither the template, the Technique nor E2 passes `MDF_PropertyValue`, so RES
  is unchanged. (E2's RES cut is a separate modifier, `MReference_AllDamageTypeResistanceDown`, 20%.)
- R5 Toughness: an attached Weakness is the same `StackWeakness` as the one Sublimation uses, so it counts as a Weakness for
  toughness. Observation: J3, 93.5 s, a Quantum Basic ATK broke the Envoy (own Weaknesses Physical / Lightning / Imaginary) with
  Entanglement.
- R6 Sublimation: `Avatar_Anaxa_00_Skill03_Phase02` adds `MAvatar_Anaxa_00_UltraDebuff` to `AllEnemy` before the damage task. Its
  `OnStack` attaches all seven Types (unconditionally), plus `DisableAction` etc. when Control RES is 0 and the enemy has no Endurance
  flag. `OnPhase1` (the start of the target's turn) removes it. No RES task. The Ult's hit then implants per R2 with all seven held.
- R7 Technique: `StageAbility_Maze_Anaxa_00_Modifier` `OnEnterBattle`, only if `ByCompareWaveCount == 1`,
  `ByIsMazeSkillAffectCurrentWave`, and the level lacks `StageAbility_MazeCommon_EnterBattle_Monster_Modifier`. It then adds
  `MCommon_WeakType_<X>` (3 turns) on `AllEnemy`, where X is the `ByCharacterDamageType` of the team member with
  `STAT_TriggerBattleCharacter` (**the one who entered battle**, not necessarily Anaxa). The add is direct, with no priority logic.
- R8 E2: `OnEnterBattle` (priority -80) on `AllEnemyWithUnSelectable`: the template plus RES -20%. Then
  `M_Anaxa_00_Rank02_Buff_OnCharacterCreate` `OnListenCharacterCreate` (TeamDark) does the same for **every enemy created later**:
  later waves and summons.
- R9 Counts: Disclosure (`SetDynamicValueByWeaknessCount` `All`, threshold 5) and Qualitative Shift (`All`, `min(7, count)` x
  PointB3) count innate and attached Types, Sublimation's included.

## Findings
Code references are `src/...` in `tools/nousr` at `1a2e7b7`; "test N" is the `it(` at line N of `src/kits/anaxa.test.ts`.

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | Implant Type when some Type is not held | R2: uniform over the Types not held (999 each, others 0) | `anaxa.ts:365-366`: each open Type gets `landed x min(1, lacking) x (1 - implanted(t)) / lacking`, where `lacking` = Σ(1 - implanted). In expectation this is the uniform choice. Exact when the chances are whole or exchangeable (tests 1049, 977, 987). | right | Info | - |
| 2 | **Implant when every Type is held: renewal** (outside Sublimation; and the renewal share in Sublimation) | R2: a uniformly random non-innate Type is re-added. `ReplaceByCaster` refreshes Anaxa's implant of that Type to 3 turns | `anaxa.ts:365-366, 380`: with nothing lacking, the mass is 0 and nothing is pushed. In Sublimation (`:363`) the mass that would renew an implanted Type, `implanted(t) / open`, is dropped. Header line 85 calls this an approximation. **Computed P1:** lone enemy [Physical, Fire, Ice], a Skill (7 Types), then each round one enemy turn end and a Basic. The code casts the extra Skill in rounds 1-2, **not in rounds 3-4** (all 4 implants expire together, Disclosure reads 0 before the Basic), and again from round 5 (the implants are staggered by then). In game, each round's Basic + extra Skill makes 6 renewals over 4 Types, so an implant goes unrenewed for 3 rounds with ≈ (3/4)^18 ≈ 0.6%: Disclosure holds. **Computed P3:** [Ice], Skill (6 Types), two enemy turn ends, Ult, then the third turn end. Code: 1.17 Types. Data: exactly 2 (the Sublimation implant is either the one lacking Type or renews one old implant). | wrong (approximation with a sizable effect) | Medium (High if a single-boss anchor or a Herta + Anaxa team decision rests on it: every synchronized saturation, e.g. the opening Skill on a lone boss, loses up to 2 extra Skills) | AN-R1 |
| 3 | Implant in Sublimation: the new-Type share | R2: uniform over the non-innate Types. A new Type with (7 - innate - implanted) / (7 - innate) | `anaxa.ts:362-363`. Computed P2 ([Ice], no implant): each of the 6 non-innate Types 1/6 after Sublimation ends, Types 2 | right | Info | (AN-C5 in the header also confirms it) |
| 4 | All seven innate | Every odd 0: no implant | `open` empty: nothing (`:359-367`); test 1060 | right | Info | - |
| 5 | Lifetime and turn counting | 3 turns (SkillP01[1]), default lifestep at the target's turn end | `IMPLANT_TURNS = 3`. `turnEnd` listener `:386-398`, which skips the turn the implant was applied in (the engine's convention for debuffs added during the target's own turn). Tests 410, 424, 1002 | right | Info | - |
| 6 | An applied Weakness removes toughness like an innate one | R5 (`StackWeakness Attach`; J3 93.5 s) | `battle.ts:991-1001` `weaknessChance` (1 if innate, else 1 - Π(1 - p) over the sources), used in `toughnessByEnemy` `:1719`, the ally helper `enemyMechanics.ts:1330` and the death blast `:1461`. The break type stays the attacker's element. Toughness at a chance is expected value (the engine's documented threshold approximation) | right | Info | - |
| 7 | RES unchanged by an implant or by Sublimation | R4, R6 | The kernel flag and every RES reader use the own list `isWeakTo`: `battle.ts:2356/2382`, `enemyMechanics.ts:1238` (plainHit), `elation.ts:503` (Laughter), `pureFiction.ts:421` (Concordant Truce) | right | Info | (AN-C2 in the header) |
| 8 | Sublimation for other attackers | R6: all seven Types for any attacker, from before the Ult's hit until the start of the target's turn | Source returns 1 for every element while `anaxa.sublimation` holds (`:274`); applied before the hit (`:581-583`), `turns: 1, tick: 'turnStart'`; Ult implants after the hit (`:590`). Test 1014 | right | Info | - |
| 9 | **Technique: which Type** | R7: the Type of the character who entered battle (`STAT_TriggerBattleCharacter`) | Always Wind (`anaxa.ts:329`, header line 83). The engine has no "who opened" input (`start.techniques` is a boolean) | wrong unless Anaxa makes the opening attack | Medium (wave-1 toughness for Anaxa on non-Wind enemies for 3 turns, and +1 Type for Disclosure only when the opener's Type is not innate) | AN-R2 |
| 10 | **Technique on later waves** | R7: wave 1 only (`ByCompareWaveCount Equal 1`) | Applied to every wave's enemies (`:331-334` with `usedTechnique`); test 913 asserts it. The header's NOT MODELLED says so | wrong | Medium (MoC 2-wave nodes: every wave-2 enemy gets a free Wind Type and Wind toughness for 3 turns) | AN-R3 |
| 11 | E2 on enemies created mid-wave | R8: `OnListenCharacterCreate` (TeamDark) covers summons as well as waves | Battle start and `waveStarted` only (`:320-334`). Stage summons arrive by `unitAdded`, not `waveStarted` (`enemies.ts:573`) | missing | Low (Info for this account: E0) | - |
| 12 | E2 vs Technique order | Both `OnEnterBattle` priority -80, in two abilities: the order is not in the data | E2 first, so the Technique's Wind adds 1 - 1/k (`:322-329`; test 731/1040). Technique first would give +2 Types for certain | unverified | Info (E0) | - |
| 13 | Other implanters | R2's "held" counts every attached Weakness (any caster) | Anaxa's weights and counts see only his own implants and Sublimation. `weaknessChance` combines sources as independent. No other implanter is modelled (Silver Wolf throws, `silverWolf.ts:170-182`) | right for the roster | Info | - |
| 14 | **Tenacious Resolve (AS node 2 Guide) Weakness count** | `MMonster_W2_Cocolia_00_IF_WeaknessCount`: `ByHasStanceWeak` per Type with **no `WeaknessFilter`** (the enum default, which is neither `All` nor `AllDefault`: both are written out explicitly where used). It recounts on `OnModifierAdd` / `OnModifierRemove`, which suggests attached Weaknesses count | `enemyMechanics.ts:1165-1168, 1190` count the own list (`weaknessesOf`) only. The kit header lists it as an open question | unverified (leaning missing) | Medium (Anaxa on the Guide: in Sublimation, 7 Types vs, e.g., 3 own: DMG taken -20% + 35% = +15% vs -5%, a 1.21x swing; +5% per live implant) | AN-R4 |
| 15 | The Great Cosmic Enterprise on a wearer other than Anaxa | `MEquip_22004_Main`: `SetDynamicValueByWeaknessCount` `WeaknessFilter: All` on the target, cap 7: counts implants and Sublimation whoever wears it | `weaknessTypes.ts:42-45`: only the wearer's own registered counter, else the scenario's count, so a non-Anaxa wearer ignores Anaxa's implants. For Anaxa as wearer: right | wrong for another wearer | Low (Anaxa wears it in the account) | - |
| 16 | Genius of Brilliant Stars 4 pc, "target has Quantum Weakness" | `ByHasStanceWeak Quantum` on `DamageDefenderEntity`, default filter (same question as #14) | `geniusOfBrilliantStars.ts:23-24`: the scenario's common list, fixed at creation (also ignores per-enemy stage lists: older than this change) | unverified | Info | - |
| 17 | Disclosure and Qualitative Shift counts | R9: innate + attached incl. Sublimation, cap 7 | `typeDistribution` `:287-308` (Sublimation = 7, implants as a Poisson-binomial); kernel `enemyWeaknessTypes` = expected count (`:616`, linear in Fribbels: F1 fine) | right | Info | - |
| 18 | An own list that changes mid-fight (`WeaknessFromSummons`) | A Type that becomes innate is no longer an extra Type | `typeDistribution` adds live implants to the current `baseTypes`. An implant on a Type later lent by a summon would count twice (read from code, not probed) | wrong (edge case) | Low | - |
| 19 | Phases (F5) | Implant `OnAfterHit`; the Disclosure mark checked `OnBeforeSkillUse` | A hit is priced before its own implant (`:480-483`, `:558-559`); Disclosure read before the ability (`readDisclosure`) | right | Info | - |

Failure classes rechecked: F1 (Fribbels' `enemyWeaknessTypes` is linear: a fractional count is fine), F5 (#19), F8 (no
tie-order logic here), F11 (no level-scaled value: the 3-turn LifeTime and the 0.2 RES are flat params), F15 (`weaknessChance`
clamps with `CHANCE_EPSILON`, `implanted` caps at 1, `disclosure` snaps to 0 / 1 within 1e-9).

## Probes (Computed)
Temporary test file in `src/kits/` (copied the test file's setup, then deleted). Output kept in the reviewer's scratch folder.
- P1 (finding 2): lone enemy [Physical, Fire, Ice], Skill, then 16 rounds of (enemy turn end, Basic). Disclosure before the Basic:
  1, 1, **0, 0**, then 1 for rounds 5-16. Extra Skills: rounds 1-2 and 5-16; none in rounds 3-4.
- P2 (finding 3): [Ice], Ult with no implants: every Type 1 in Sublimation; after it ends, each non-innate Type 1/6, Types 2.
- P3 (finding 2): [Ice], Skill (6 Types), 2 enemy turn ends, Ult, turn start: 6.17. After the 3rd turn end: 1.17 (data: 2).

## Mutations: 6 / 6 caught
Run: `anaxa.test.ts`, `toughness.test.ts`, `asTraits.test.ts`, `deathPassives.test.ts`, `src/equipment`.
1. `weaknessChance` ignores every source (`battle.ts:994`): 14 failures. Caught.
2. Sublimation implant always a new Type (drop `1 - implanted(t)`, `anaxa.ts:363`): 1 failure. Caught.
3. Uniform weights outside Sublimation (drop the `1 - implanted(t)` weighting, `anaxa.ts:366`): 1 failure. Caught.
4. The weakness source drops Sublimation (`anaxa.ts:274`): 1 failure. Caught.
5. Death blast toughness through the own list only (`enemyMechanics.ts:1461`): 1 failure. Caught.
6. Implant countdown also counts the turn it was applied in (`anaxa.ts:391`): 1 failure. Caught.
Afterwards every file was restored: `git status` and `git diff` in `tools/nousr` are empty.
Note: mutations 2-6 are each caught by one test. Finding 2 (renewal) and finding 10 (Technique waves) have no test that would
fail on a data-correct implementation: test 913 asserts the wave-2 Technique.

## Summary
19 findings: 0 High, 4 Medium, 3 Low, 12 Info.
- Medium: #2 (renewal not modelled: Disclosure gaps after a synchronized saturation, and fewer Types after a Sublimation), #9
  (Technique implants the opener's Type, not always Wind), #10 (Technique wave 1 only), #14 (Tenacious Resolve may count applied
  Weaknesses; unverified).
- Low: #11 (E2 misses mid-wave summons), #15 (TGCE on another wearer), #18 (lent Weakness double count).
- The primitive itself is right: an applied Weakness removes toughness like an innate one, RES stays the enemy's own, and
  Sublimation reaches every attacker. The per-Type expected-value weighting of a new implant matches the template's odds,
  outside Sublimation and within it, for the new-Type share.

Proposed in-game checks (test plan):
- **AN-R1 (renewal, #2):** a lone enemy with 3 own Types, none Wind. Turn 1 Skill (4 implant icons). Then a Basic ATK every turn.
  Watch whether the Talent's extra Skill follows the Basic in Anaxa's 3rd and 4th turns, and whether the 4 implant icons stay up.
  Data reading: the extra Skill every turn, icons stay. Current code: none in those two turns.
- **AN-R2 (Technique Type, #9):** use Anaxa's Technique, then enter battle by attacking the Terrified enemy with a non-Anaxa
  character (e.g. Tribbie, Quantum) against enemies not weak to that Type. At battle start the icons show that character's Type
  implanted (data), not Wind (code).
- **AN-R3 (Technique waves, #10):** a two-wave stage with the Technique (Anaxa E0 or E1, so no E2 implant): wave-2 enemies show no
  implant icon before anyone hits them (data). The code gives them Wind.
- **AN-R4 (Tenacious Resolve, #14):** on the AS node 2 Guide (or a summon carrying the trait), the same character's hit (same crit
  state) before and during Sublimation. With k own Types, a ratio of (0.8 + 0.35) / (0.8 + 0.05k) means attached Weaknesses count
  (about 1.21 with k = 3); 1.0 means they don't. The same answer settles #16's default filter.

## Resolution (author, 2026-12-09; added after the review, the findings above are unchanged)

| # | Resolution |
|---|---|
| 2 | **Fixed.** A renewal (the picked Type already implanted: outside Sublimation when no Type is lacking, inside Sublimation the `implanted(t) / open` share) gives the renewed share of each live segment of that Type 3 turns again, in the implant that holds it (implants are now per-Type segments; the count of Types is unchanged by a renewal). Tests: "renewal (review-anaxa-implant #2)" (6 own Types, Imaginary implanted, renewed, still held after 4 turns, gone after 5) and "renewal in Sublimation (P3)" (exactly 2 Types, the reviewer's data value). |
| 9 | **Recorded, open for the lead** (IN-GAME CHECK AN-R2 in the kit header, `docs/in-game-checks.md`, assumption AN7): the engine has no input for who opened the fight; the kit keeps Anaxa (Wind). |
| 10 | **Fixed.** The Technique's Weakness goes to the first wave only (data `ByCompareWaveCount` Equal 1); later waves get E2 only. Tests: "E2 applies to the enemies of each new wave", "the Technique Weakness is for the first wave only". AN-R3 stays as a confirmation. |
| 11 | Recorded in the kit's NOT MODELLED (E2 on mid-wave summons; the account's Anaxa is E0). |
| 12 | Unchanged (IN-GAME CHECK in the header, order not in the data). |
| 14 | **Open for the lead** (DESIGN.md "Applied Weaknesses", kit NOT MODELLED, assumption AN8, IN-GAME CHECK AN-R4): Tenacious Resolve keeps the enemy's own list. |
| 15 | Recorded (assumption AN8 row notes it); Anaxa wears The Great Cosmic Enterprise in the account. |
| 16 | Recorded with #14 (same default-filter question). |
| 18 | Recorded in the kit's NOT MODELLED (edge case). |

Mutations after the fixes: 20/20 (author's set: the engine's source, chance scaling, independence and fail-fast; the helper and death-blast
toughness; the kit's source, Sublimation, weights, landed chance, Technique Type and E2 mass, mass sum, expiry, both renewal paths, the
renewal's 3 turns, and the Technique on later waves).
