# Independent review: Aventurine (1304), NouSR `kit-aventurine` 77c10d6

- Reviewer: fresh agent (kit-review skill, AGENTS.md K5), 2026-12-11.
- Reviewed: NouSR branch `kit-aventurine`, commit 77c10d6 (worktree `.work/wt-nousr-kit-aventurine`, read only): `src/kits/aventurine.ts`,
  `src/equipment/knightOfPurityPalace.ts`, `Battle.addCrowdControlGuard` (`src/battle/battle.ts`), the Monte Carlo entry
  (`src/run/monteCarlo.ts`), `data/levels/1304.json`, `schema/kit-options/1304.schema.json`, the kit's tests.
- Method: formed the reading from the game text and data first (written down before the kit was opened); the author's notes,
  ledger rows, assumptions entries, `docs/in-game-checks.md` and the commit message were not read. The kit header was read with the
  code (step 2).
- Account context: the newest export (2026-12-10T15-43-36) has Aventurine E0, Lv80, ability levels 6 / 10 / 10 / 10, every trace,
  wearing Moment of Victory (23005) S1.

## Sources and numbers

- `node tools/gamedata/kit-text.mjs 1304 .gamedata-merged`; `lc-text.mjs 23005`; `lc-text.mjs --set 103`.
- `.gamedata-merged/AvatarSkillConfig.json` (rows 130401-130407), `AvatarRankConfig.json` (130401-130406), `AvatarSkillTreeConfig.json`
  (1304xxx), `AvatarPromotionConfig.json` (promotion 6), `AvatarConfig.json`.
- Ability config `.gamedata-full/Config/ConfigAbility/Avatar/Avatar_Aventurine_00_Ability.json` (no copy in `.gamedata-stages`);
  Technique: `.gamedata-full/Config/ConfigAdventureAbility/LocalPlayer/LocalPlayer_Aventurine_00_Ability.json`,
  `.gamedata-full/ExcelOutput/AvatarMazeBuff.json` (130401-130406), `Config/ConfigCharacter/LocalPlayer/LocalPlayer_Aventurine_00_Config.json`.
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1300/Aventurine.ts`, `.../lightcone/5star/MomentOfVictory.ts`.

| Item | Value (table) |
|---|---|
| Base at Lv80 | ATK 446.29, DEF 654.885, HP 1,203.05, SPD 106, aggro 150, CR 5%, CD 50%, energy 110 |
| Traces | DEF% +35, Imaginary DMG +14.4%, Effect RES +10%; B1 `[0.02, 0.48, 1600]`, B2 `[3, 1]`, B3 `[0.072, 96, 3, 0.072, 96]` |
| Basic 130401 | L6 1.00, L7 1.10 (DEF); SP +1; energy 20; toughness 30 |
| Skill 130402 | L10 `[0.24, 320, 3, 2]`, L12 `[0.256, 356, 3, 2]` (share, flat, turns, cap ratio); energy 30; SP -1 |
| Ultimate 130403 | L10 `[7, 2.7, 0.15, 3]`, L12 `[7, 2.916, 0.162, 3]` (Blind Bet max, DEF, Unnerved CD, turns); energy 5; toughness 90 |
| Talent 130404 | L10 `[1, 7, 0.25, 0.5, 2]`, L12 `[1, 7, 0.275, 0.55, 2]` (extra point on him, cost, per hit, Effect RES, CC cooldown); SPBase 1; toughness 10 |
| Technique 130407 | `[0.24, 0.36, 0.6, 3]` |
| Eidolons | E1 `[0.2, 1, 3]`; E2 `[1.2, 0.12, 3]`; E3 Ult +2 / Basic +1; E4 `[0.4, 2, 3]`; E5 Skill +2 / Talent +2; E6 `[0.5, 1.5]` |

Readings from the ability config that the text does not give:
- Every Fortified Wager (FW) source adds `MAvatar_Aventurine_StackableShield` (ReplaceByCaster, `StackShield` with `MaxStack` =
  `MDF_ForceShield` (the Skill's formula at his current DEF) x `MDF_MaxShieldRatio` (2)); Skill, Hot Hand, E1 and Bingo! all pass the
  Skill's `MDF_ForceShield`, so they share one cap. The modifier also stacks the Talent's Effect RES on its holder.
- Talent points: `OnBeforeBeingAttacked` (once per attack) adds a mark of 1, or 1 + the talent's extra point when the owner is
  Aventurine, both inside the predicate "owner holds StackableShield"; `OnAfterBeingAttacked` turns the mark into Blind Bet. So the
  text's "additionally gains 1 point after getting attacked" is also conditional on his own FW.
- Follow-Up: `TurnInsertAbility` (AvatarInsertAttackSelf) when the layer count reaches 7, aborted under STAT_CTRL / DisableAction and
  re-queued on the CC's removal or at the next wave (`OnModifierRemove`, `OnWaveMonster`); it re-adds the counter at layer - 7 (excess
  kept), MaxLayer 10.
- Bingo! count: set on a teammate's Insert hit while it holds the shield (`OnAfterHitAll`), counted at its `OnAfterAttack`, limit 3,
  reset at his `OnPhase1`. Bingo! Shields: `OnAfterAttackEnd` of the Follow-Up; the extra target is picked first (no-shield ally with the
  lowest CurrentHP, else the lowest Shield), then all allies, then it.
- Hot Hand: `OnEnterBattle` priority -79 with `ByCompareWaveCount == 1`. Technique: `OnEnterBattle` priority -80 (`Maze_Defence`, all
  allies, 3 turns).
- CC resistance: `MAvatar_Aventurine_00_ResistCtrl` (flag Endurance) on him while he holds the shield; `OnImmuneDebuff` with
  STAT_CTRL starts `ResistCtrlCD` (2, LifeStepMoment ModifierPhase1End) and removes itself; it is re-added when the cooldown ends
  if he holds the shield.
- Leverage: `MDF_CurrentDefence2` = Defence - DefenceConvert; `floor((DEF2 - 1600) x 0.01) x 0.02`, capped 0.48 (Fribbels: the same
  floor).
- Technique roll: integer roll 0..100 against three chances (values stripped from our dump: the hashes are declared in
  `LocalPlayer_Aventurine_00_Config.json` with no value), a pity counter `_no_ssr_times` that forces the 60% roll once it reaches
  N - 1, reset by a 60% roll, and maze buffs gated so a lower roll never replaces a higher one (130401 only without 130402/130403,
  130402 only without 130403).

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | Basic ATK | 100% DEF (L6), 110% at E3 (L7); +20 energy, +1 SP, toughness 30 | aventurine.ts:146, 372-382 | right | Info | |
| 2 | Skill Shield | 24% DEF + 320 (L10), 25.6% + 356 at E5; all allies, 3 turns; -1 SP, +30 energy | :151, 384-392, 250-253 | right | Info | |
| 3 | FW stacking cap | `MaxStack` = 2 x the Skill's formula at current DEF, shared by every source | :238, 242-246 | right | Info | |
| 4 | Cap details | Unknown whether the 200% cap carries the Shield Effect boost (KoPP 4-pc) and whether a stack above a lowered cap (DEF fell) is cut | :238 (factor on the cap), :245 (`max(current, ...)` keeps it) | unverified | Low | |
| 5 | FW lifetime | ReplaceByCaster, LifeTime 3 at the holder's turn end; every new FW restarts it | :246 | right | Info | AV-4 (author's) is the right check |
| 6 | Ultimate order and numbers | CoinAdd (Blind Bet), then Unnerved, then 270% / 291.6% DEF, toughness 90; +5 energy; costs 110 | :394-409 | right | Info | |
| 7 | Ultimate Blind Bet | `SetDynamicValueByRandom` IsInt, Min 1, Max 7+1: uniform 1..7, EV 4 | :112-113, 401; `randomDraws.ts:37` `index(7)` = 0..6 | right | Info | |
| 8 | Unnerved | Ally (TeamLight) hits: attacker CRIT DMG +15% at hit time (`ModifyDamageData`), 3 enemy turns, per enemy | :346-351, 403, 419, 430 (Fribbels `enemyUnnervedDebuff` = CD_BOOST) | right | Info | |
| 9 | Unnerved below max level | Hit-time CRIT DMG | injected as a `CRIT_DMG` stat delta (:350-351) | right for damage; differs only for a CRIT-DMG-scaled conversion | Info | |
| 10 | E1 | CRIT DMG +20% to FW holders; FW = 100% of Skill's after the Ult's damage | :406, 418, 429 (Fribbels `fortifiedWagerBuff`) | right | Info | |
| 11 | Talent points when attacked | Once per attack per holder (1), him 2; none without FW, his extra point included (data, see above); FW read before the hits | :262-275 (`holdersAtAttack`; `allyHit` is once per attack per ally, `enemies.ts:1885`) | right (data); the text reads the extra point as unconditional | Low | AV-1 (author's): get him attacked without FW and count |
| 12 | Follow-Up | >= 7: spend 7 keep excess, cap 10; 7 hits (E4 10), 25% (E5 27.5%) DEF, random enemy, 10 toughness each | :109-110, 219-221, 297-315 | right | Info | |
| 13 | Follow-Up energy | SPBase 1, SPHitRatio 1 per hit: 7 (10) | :309 (all after the hits) | unverified | Low | AV-2 (author's) |
| 14 | Follow-Up timing | Inserted after the current action; aborted while CC'd, re-queued at CC removal and at the next wave entry | :292-295, 333-334 (next `actionUsed` / `turnActionsDone`) | right in substance; may come one action late after an Imprisonment ends or across a wave change | Low | AV-3 (author's) |
| 15 | Leverage | +2% CR per full 100 DEF (excl. converted) over 1,600, cap 48% | :416 (Fribbels `defToCrBoost`, same floor) | right | Info | |
| 16 | Hot Hand | Wave 1 only, 100% of the Skill's FW, 3 turns | :436-438; `onBattleStart` runs once per battle (`battle.ts:2108`) | right | Info | |
| 17 | Hot Hand vs Technique order | Priorities -79 (Hot Hand) and -80 (Technique); the data does not say which runs first. `Maze_Defence`'s OnStack also writes `MDF_CurrentDefence2` on Aventurine, the value Hot Hand reads, a hint that the DEF was meant to be in it (inconclusive: Hot Hand re-reads DEF) | :437-443 (Hot Hand first, so its Shields never include the Technique's DEF) | unverified | Low (opening Shields only) | AV-7 (author's): Hot Hand Shield with Technique on vs off |
| 18 | Bingo! points | Teammate's FuA hit while it holds FW; +1 after its attack; max 3 per window; reset at his turn start | :277-288 (FW checked at action end; owner for a memosprite) | right (FW cannot change during the teammate's own attack in this engine) | Info | |
| 19 | Bingo! Shields | All allies 7.2% DEF + 96 plus one more on the target picked first (lowest absolute HP among the unshielded, else lowest Shield); DEF read after the attack (E4 in) | :318-329 (`party.get().hp` is absolute HP) | right; Fribbels' 7% is a Fribbels error, the kit follows the data | Info | |
| 20 | Bingo! tie-break | Random among equals | party order | Info (declared) | Info | |
| 21 | Effect RES +50% | On every holder (StackableShield) | Fribbels switch per attacker; reaches the Imprisonment roll through `combatStats(ally).RES` (`battle.ts:1535`) | right | Info | |
| 22 | Effect RES below max level | Talent row p3 | not injected | missing (declared) | Info | |
| 23 | CC resistance | While he holds FW; one CC; cooldown 2 of his turn starts; re-armed with FW | :338-342 | right | Info | |
| 24 | CC resistance vs the roll | `ResistCtrl` is a behaviour flag (Endurance) answering `OnImmuneDebuff`; whether immunity is checked before or after the chance roll is not in the ability file | guard asked after a landed roll (`battle.ts:1539-1541`) | unverified | Low | AV-6 (author's) |
| 25 | `Battle.addCrowdControlGuard` | n/a (engine) | ordered guards, first true resists, counter, same id replaces (`battle.ts:1490-1518`) | right; a Shield broken by the same attack disarms the guard (damage before the roll, `enemies.ts:1882-1888`), as in the game's order | Info | |
| 26 | Monte Carlo draw | Uniform 1..7 | listed in `MONTE_CARLO_DRAWS`; drawn in every `--random` run (not behind a `--random-draw` flag), one draw per Ultimate | right | Info | |
| 27 | E2 | All-Type RES -12% before the Basic's hit, 3 turns, plain AddModifier (no chance) | :380 | right | Info | |
| 28 | E4 | DEF +40% 2 turns before the hits; +3 hits | :150, 302 | right | Info | |
| 29 | E6 | +50% per teammate with any Shield (`AllTeammateWithUnselectable`, Shield flag), cap 150% | :348-349, 422 (characters only) | right for characters; memosprites / summons with a Shield not counted | Low | |
| 30 | Technique values | 24 / 36 / 60% DEF, all allies, 3 turns, battle start | :159, 439-443, 352-353 | right | Info | |
| 31 | Technique default | Repeated use keeps the highest (maze buffs gated), and a pity counter forces the 60% after a bounded number of non-60 rolls: 60% is reachable with certainty by re-casting; 24% is only the floor of a single cast | default `def_24` (:167, schema `default`) | wrong as a faithful default (the schema text itself says "a player can roll until 60%") | Medium (+36 DEF% on every ally for 3 turns: his damage, Shields cast then, DEF-scaling teammates; Hot Hand unaffected under #17) | AV-9 (author's), better as a question: does the user re-roll to 60% before endgame fights? |
| 32 | Level handling (kit) | Base multiples at the eidolon's max level x ratio to the max (p0 basic; p0/p1 skill; p1 / p2 ult; p2 talent); table: basic tree 6 +1 at E3, ult +2 at E3, skill / talent +2 at E5 | :142-153, 185-195; `data/levels/1304.json` matches the tables | right | Info | |
| 33 | Level handling (engine, SCAN-BASE) | The export writes base levels (2026-12-10T15-43-36: Herta E6 6/10/10/10, Bronya E3 6/10/10/10) | `levelsFromScan` reads them as totals (`resolve.ts:29-44`, `levels.ts:6`); `checkLevels` accepts them (10 <= 12) | wrong (engine, not the kit): at E3 a full scan reads as Ult 10 of 12, ratio 0.926 (probe) | Low for this kit (E0; scenarios use `"levels": "max"`); High for any E3+ / E5+ member run with `"scan"` | |
| 34 | Moment of Victory (equipped) | DEF +24%, EHR +24%, higher chance to be attacked, DEF +24% when attacked until his turn ends | no module for 23005 (the run stops: `run.ts:36`, `equipment.ts:156`) | missing | Medium (the account's build cannot run; its aggro raises his share of attacks, worth 2 Blind Bet each) | |
| 35 | Knight of Purity Palace | 2-pc DEF +15%; 4-pc Shield +20% for the wearer's Shields | `setWithoutBehaviour`; Fribbels applies both; reaches his FW through the kernel's SKILL_SHIELD factor | right | Info | |
| 36 | FW on memosprites | `AllLightTeam` includes them | characters only | missing (declared) | Info | |
| 37 | DEF buffs on damage taken | Technique / E4 / LC DEF lower damage taken | static DEF against enemy hits | missing (declared engine limit) | Info | |

## Failure classes re-checked (framework/validation/failure-classes.md)

- F1 (Fribbels overrides at 1-5 enemies): the integration test prices Basic / Ult / FuA against the kernel at E0 / E1 / E2 / E4 / E6 on
  1 / 3 / 5 enemies (passes); the kit passes `fuaHitsOnTarget` = hits and prices per 100% so Fribbels' per-target slider cancels.
- F5 (before / after phases): FW read `OnBeforeBeingAttacked` (holders at `enemyAttack`), points after; Unnerved and E2 before the hit;
  E1 / Bingo! Shields after: all match the data (#6, #11, #19, #27).
- F8 (ties after advances): no advance in the kit; the Follow-Up is an insert (no gauge).
- F11 (scaled vs unscaled): the Shield Effect factor is the kernel's hit over the unboosted formula at the same DEF, then applied to the
  level-scaled amount; the cap uses the same factor (#4, unverified).
- F15 (thresholds): Blind Bet >= 7 on an expected count (declared approximation); Leverage floors like the game.

## Probes and mutations

Probes (Computed, scratch copy of the worktree, nothing in the repo):
- Tests at 77c10d6: `aventurine.test.ts`, `aventurine.integration.test.ts`, `allyImprisonment.test.ts`: 60 / 60 pass.
- Level probe (`resolveLevels('scan', ...)` with the export's 6/10/10/10 and every trace): E0 no problem, every ratio 1; E3 no problem
  reported, Ult 10 of 12, Ult ratio 0.9259, Basic ratio 0.9091, Unnerved delta -0.012; E5 also Skill flat ratio 0.8989, Talent ratio
  0.9091. So a full-built E3+ Aventurine read with `"scan"` would be priced 7-10% low with no warning (#33).
- Read from code, not probed: #14 (timing after an Imprisonment / across waves), #26, and whether `shieldBasis()` (kernel hit on the
  primary) can be asked with no enemy standing after an E1 Ultimate kills the last enemy (the X8 full-battle tests at E1 on 1 / 3 / 5
  enemies pass, so no crash was seen).

Mutations of `aventurine.ts` against `aventurine.test.ts` + `aventurine.integration.test.ts` (scratch copy; each restored, file hash
equal to the worktree's afterwards; the worktree untouched): **8 / 8 caught**.

| Mutation | Result |
|---|---|
| M1 his extra Blind Bet point 0 | caught (9 failed) |
| M2 Bingo! limit `>=` to `>` (4 per window) | caught (1) |
| M3 Unnerved applied after the Ultimate's hit | caught (2) |
| M4 FW cap 300% | caught (1) |
| M5 CC cooldown 1 turn | caught (1) |
| M6 Follow-Up spends all Blind Bet (no excess kept) | caught (1) |
| M7 Bingo!'s extra Shield dropped | caught (3) |
| M8 Technique lasts 2 turns | caught (1) |

## Summary

- Counts: High 0, Medium 2 (#31 Technique default, #34 Moment of Victory module missing), Low 8 (#4, #11, #13, #14, #17, #24, #29, #33),
  Info 27.
- The kit matches the game text and the ability config on every number and on the orders that matter (Blind Bet before Unnerved
  before the Ult hit, FW read before enemy hits, Bingo!'s pick before its Shields, the shared 200% cap, wave-1-only Hot Hand, floor in
  Leverage, 7.2% for Bingo!). No wrong number was found in the kit itself.
- Recommended changes: default `technique_def` to `def_60` (or make the scenario state it), and a Moment of Victory module (aggro and
  its on-attacked DEF) before running the account's Aventurine. The SCAN-BASE gap is engine-wide (`levelsFromScan`), not this kit's.
- In-game checks, proposed text for the test plan:
  - AV-1: with Aventurine's Shield broken or expired, let one enemy single-target attack hit him; read the Blind Bet counter: 0 (data)
    or 1 (text).
  - AV-7: enter the same fight with and without his Technique (any roll), read Hot Hand's Shield on one ally at battle start: equal
    means Hot Hand comes first.
  - AV-6: with his Shield up and the CC resistance ready, take a CC attack that would usually miss (high Effect RES): does the
    resistance's cooldown start anyway?
  - AV-9 (as a question to the user): do you re-cast his Technique until 60% before endgame fights?
