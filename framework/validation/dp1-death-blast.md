# DP1: Pure Fiction death passives were priced on the scaled Max HP (fixed)

2026-12-08. NouSR branch `dp1-death-blast` (worktree `HSR-wt/nousr-dp1`): d6aa031 (fix), dd1209f (merge of hsr-framework 9402ffd,
clean), ab5836e (docs). Not merged and not pushed.

## Verdict

The suspicion was right. In Pure Fiction a dying enemy's death passives read its Max HP **without** the wave's HP multiplier. NouSR
read the scaled HP, so its PF death blasts were 10x too strong in wave 2. The Ugly Close-Up rating was also too low: x5 in wave 1,
x7 in node 3.

## What the data says (datamine 957e082)

- The PF wave HP comes from a modifier. `FantasticStory_Wave_Ability_0001` adds `MFantasticStory_Wave_Ability_0001_Enemy` to every
  wave enemy, and that modifier does `StackProperty HPAddedRatio` (Config/ConfigAbility/BattleEvent/FantasticStory_Wave_Ability.json).
  Its `BehaviorFlagList` is empty.
- The game drops a dying unit's modifiers before its death passive runs, except the ones flagged `KeepOnDeathrattle`. Evidence:
  - The monsters' own Deathrattle modifiers carry the flag (`Monster_SW_Minion01_00_Deathrattle`: "Deathrattle",
    "KeepOnDeathrattle"), and so does the Journalist's damage-tally modifier (`MMonster_W5_Limao_00_Status`). The flag only makes
    sense if unflagged modifiers go away.
  - 120 modifiers in Monster/ and BattleEvent/ carry the flag. One stage modifier keeps an HPAddedRatio this way on purpose:
    `StageAbility_3122004_Modifier_Control_KillSummon` (FightFest_Level_Ability.json).
  - Read this way, the wave HP is gone by the time the death insert runs. A living boss still has it: PF's 3% per kill is
    433,335 = 3% of the x10 HP, as seen in game.
- **Blast:** `DamageByAttackProperty AllTeammate FormulaType ByMaxHP` (Entomon Eulogy, Candle Flame, River of Souls) is read in the
  inserted ability, after the death. So it uses the unscaled HP: the stage file's `hp`, i.e. template x MonsterConfig x EliteGroup x
  HardLevel.
- **Ugly Close-Up:** `_RankRatio` = killing DMG / `_MaxHp`, with `_MaxHp` read by `SetDynamicValueByProperty MaxHP` in
  `Monster_W5_Limao_00_Skill02_Phase02`. That ability runs from the death insert, so the same rule applies to the rating.
- **It is not a fixed value or a base-HP formula:** the blast ratio is still `PassiveSkill01[0]` x Max HP. Only the PF HP modifier
  goes away. MoC and AS add no HP modifier in NouSR, so the fix changes nothing there. The MoC 1037 Juvenile Sting and the AS
  Speartip (hand-read, marked variant) are unaffected.

## In-game numbers

- **Recording 2026-12-07 (PF node 2, wave 2, HP x10), 4:52:** Entomon Eulogy hit the Pegasus for 10,636 = 0.5 x 39,394 x DEF 0.5 x
  RES 0.8 x 0.9 x DMG taken 1.5 (recordings/h1-h2-herta.md). On the scaled HP it would have been 106,364.
- **New, I1 video 1:52 (PF node 1, wave 2, x10):** Candle Flame hit two adds for 4,202 each = 0.4 x 26,263 x 0.5 x 0.8 x 1.0, exact.
  On the scaled HP that would be 42,020. Two more blasts there are also about 1/10 of the old reading: Candle Flame 5,672 and River
  of Souls 6,584 on the Aurumaton, multipliers 0.540 and 0.771. They fit with DMG-taken / DEF-down layers on the boss, but those
  layers are not pinned. The frames stay in the scratchpad (they show the UID).
- **Photo rating (ledger 67):** the I1 kill was A at 0.74 of the scaled wave-1 HP. That is 3.7 of the unscaled HP, so S, as the game
  showed. The S no longer needs the "together attack" reading.

## The fix

- **Generator** (`tools/gamedata/stages/build-stages.mjs`): a new `waveHpKeptAtDeath(ability)` finds the wave ability's modifier
  that stacks HPAddedRatio and reads whether it has the `KeepOnDeathrattle` flag. The result goes into the stage file as
  `wave_ability.hp_kept_at_death` (false), with `hp_kept_at_death_source`. A new `--check` line covers it (ok).
- **Engine:**
  - `EnemyProfile.deathHpRatio` (src/enemy/profile.ts).
  - Pure Fiction's `scaleSpec` sets it to 1 / (1 + p2) when the wave's HP is not kept, summons included (src/modes/pureFiction.ts).
  - `Enemies.maxHpAtDeath` (src/battle/enemies.ts).
  - `deathBlast` and `deathPunchline` now use it (src/battle/enemyMechanics.ts).
  - Docs: docs/in-game-checks.md DP1 settled, plus a DP5 note; DESIGN.md.
- **Stage files that change:** `data/stages/pf-2028-4-node1.json`, `pf-2028-4-node2.json` and `pf-2028-4-node3.json`. Only the two
  new `wave_ability` fields change; no enemy data does. All MoC / AS files are byte-identical. Death-passive enemies in PF 2028:
  - Journalist: wave 1 of every node.
  - Dragonfish and Servant: node 1, wave 2.
  - Sting: node 2, wave 2.
  - None in wave 3.
- **Places that use it:** generator `death-rattle.mjs` (decodes `death-blast` / `death-punchline`; unchanged) and
  `build-stages.mjs` (calls it, plus the new flag). Engine: `enemyMechanics.ts` `deathBlast` / `deathPunchline` (the only readers),
  with the profile set in `pureFiction.ts`.

## Tests and checks

- New tests in `src/battle/deathPassives.test.ts`:
  - A blast priced on the Max HP at death.
  - The rating against the Max HP at death.
  - The PF node 2 wave 2 Sting: HP 393,940 with 1/10 left at death, its spawns too.
  - **The recording's blast reproduced: floor = 10,636** (the stage's Sting and Pegasus, +50% DMG taken on the Pegasus).
- **Mutation check: 7 of 8 killed.** The survivor (summons inherit `hpKept`) is equivalent on this data: the Sting summons itself and
  the spec cache returns the already-scaled copy.
- On dd1209f: `npm run typecheck` passes, and `npm test` is green (196 files, 3,220 tests). `npm run build` succeeds.
  `build-stages.mjs --check` shows no MISS.
- **Merges:** clean with `sw4-mmr-factor` and `conductor-dmg` (git merge-tree). The only shared files are DESIGN.md and
  docs/in-game-checks.md, in different sections. `n1-engine-fixes` is already merged in.

## run.cjs --check movement (done after the hand-back, 04:12)

Both passes ran against the stored results (89c0e25; unchanged at HEAD):
- The baseline build of hsr-framework 9402ffd matches all 41 stored results.
- The DP1 build differs in **12 of 41: exactly the 12 PF scenarios**. No AS or MoC scenario moves.

Outputs: scratchpad `dp1/check-base.txt`, `dp1/check-dp1.txt`, `res-base/`, `res-dp1/`; `python dp1/cmp.py res-base res-dp1`.

| Scenario | Before -> after (points; HP left on the boss that scores) |
|---|---|
| elation PF n1 | 40,000 -> 40,000; clear 373.9 -> 395.1 AV (cycle 4 both). The I1 game run cleared in cycle 3, so this widens the ledger 67 gap |
| elation PF n2 | 40,000 -> 40,000; clear 408.9 AV, unchanged |
| elation PF n3 | 36,600 -> **37,120** (wave 3 boss 21.1% -> 18% left; more S photos) |
| herta_anaxa PF n1 | 25,760 -> **24,600** (wave 3 boss 89% -> 96%) |
| herta_anaxa PF n2 | 25,600 -> **24,480** (89.9% -> 96.8%) |
| archer_fuxuan PF n1 | 26,400 -> 26,200 (84.8% -> 86%) |
| archer_fuxuan PF n2 | 24,040 -> 24,040 (99.5% -> 99.7%) |
| phainon PF n1 | 26,760 -> 26,760 (total damage 32.70M -> 33.24M) |
| phainon PF n3 | 21,320 -> 21,520 (wave 2 boss 16.7% -> 15.5%) |
| archer n3, herta_anaxa n3, phainon n2 | detail only (points, clear and total damage the same) |

Where it moves:
- The non-Elation teams lose wave 2 time: the blast chains in nodes 1 and 2 are 10x weaker, so they reach wave 3 later.
- Elation gains in node 3: the photo rating now uses the unscaled HP, so more kills rate S.
- Elation n1 is 21 AV slower: weaker Candle Flame / River chains in wave 2.

## Follow-ups (not done: the main checkout was not edited)

- Ledger row 99: DP1 ❌ -> settled. Assumptions DP1 -> settled and DP5 -> rating explained.
- Remove `HSR-wt/nousr-dp1-base` after the runs.
- Separate issue: `Monster_SW_Boss_00_DamageTakenUp` from the Sting's death passive is still an unmodelled note. It is applied in
  both branches of its condition (only the per-layer value differs), so it could be modelled.
