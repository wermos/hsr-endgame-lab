# AS 3023 node 2: targeting search (2026-12-09)

**Answer.** Targeting does not change the AS recommendation. On every team that clears node 2, the default targeting (`highest-hp`:
every single-target and blast attack on the Guide) is the sim's best or ties for best at the team's optimized build and setting. No
Arm-first option beats it beyond the noise rule. So node 2 needs no re-pricing, and the AS roster stays **EMC team / The Herta + Anaxa /
Phainon, 10,424** (chain6 re-run of P45; node 2 = herta_anaxa 3,211). For herta_anaxa the spread over the 8 targeting options is
**2,979-3,211 points (7.2%)**. Hitting the left Arm instead of the Guide costs 117 points (-2.8%, within noise); the right Arm costs
232 (-4.8%, beyond the noise rule but inside the +-10% node bar). Even priced on Arm play, the roster ranking holds: 10,307 (left Arm)
or 10,192 (right Arm), against 9,897-9,935 for the runner-up roster with node 2 on Arm play (table 3).
Status: **UNVALIDATED** for the Guide-targeted numbers. The node 2 anchor (ledger 106, -7.6%, bar +-10%) covers archer_hyacine
playing the left Arm, not Guide play and not herta_anaxa. Every difference here is inside the +-10% bar, so by `objective.ts`
`verdict` this is not a targeting recommendation (V3): play either way.

Play note for the recommended node 2 team (The Herta / Anaxa / Tribbie / Hyacine, Unstoppable Momentum, The Herta aim most-stacks,
policy `sp_reserve`): keep the reticle on the **Guide (middle)** all fight. If you aim at an Arm, prefer the left one. A per-step
playbook isn't warranted: the best option is the default (the policy as it is), and the gap to the alternatives is inside the bar.

## 1. Targeting controls (what exists)

| Control | Where | What it does |
|---|---|---|
| `enemies.targeting` (scenario) / `--targeting` (optimize.ts, starward.ts) | NouSR `src/battle/enemies.ts` `Targeting`, `choose` | Picks the **sticky** primary target (kept until it dies): `highest-hp` (rank first: the Guide, a LittleBoss, beats the Arms, MinionLv2), `lowest-hp-first`, `lowest-max-hp-first`. Starward applies one value to **all 3 nodes** (`baseOv.targeting`), and its default is `highest-hp`. |
| `enemy_target` on a policy rule | `Battle.withRuleTarget`, `Enemies.resolveTarget` | Sets the primary for **that rule's action only**: a strategy (evaluated fresh), a unit id or a stage enemy key (`the-long-arms-of-sorrow-401207604` = left Arm, `...401207704` = right Arm). Attacks outside the policy (follow-ups, Elation Skills / Aha, memosprite turns, Tribbie's extra hits) keep the sticky primary. |
| Policy variants | `framework/optimizer/policy-variants.ts` / `.json` | Rule edits searched per team x node by Starward: the only per-node way to set targeting today. No targeting variant is declared. |
| Kit options | e.g. `the_herta.aim` (most-stacks / boss), Pearl's `technique_target` | Kit-level aim choices, already searched per node. |

On node 2 the Arms share the Guide's HP (`linked-summons`, `shared_hp: true`), so `lowest-hp-first` and `lowest-max-hp-first` tie on HP
and fall back to standing order. That makes both of them **"left Arm, sticky"** (the left Arm is summoned before the Guide); the
traces confirm it. No strategy makes the right Arm sticky. Policy conditions can't read enemy state (Arm broken, Fragrance of Death
active), so a "switch target by phase" play can't be written or searched (section 5).

## 2. Method

- Teams: all 11 Starward AS candidates. Builds: each team's independent optimum at node 2
  (`starward-as-3023-4.json` `independent.entries["<team>@n2"]`), plus archer_hyacine's joint build from the 4th joint roster (the only
  node 2 joint build that differs). Settings: as optimized (`independent.settings`: stage buff, kit options, policy variant edits).
- Eight targeting options: `default` (stage `highest-hp`); `rules:guide` (every rule `enemy_target` = the Guide); `stage:lowest-hp-first`;
  `stage:lowest-max-hp-first`; `rules:armL` / `rules:armR` (every rule on that Arm, the sticky primary still the Guide; this is how
  the anchor scenario is written); `rules:armL+stage:lowest-hp-first` (everything on the left Arm); `rules:armR+stage:lowest-hp-first`
  (rules on the right Arm, out-of-rule attacks on the left Arm).
- Enemy HP x 0.96 / 0.98 / 1 / 1.02 / 1.04 (`robust.ts` DEFAULT_SCALES). Verdict per option vs the default is the setting check
  (`value-rules.ts` `settingPreference` on `checkScales`: x1 left out, mean gain > 2 x SE and >= 1%). "+" = better, "-" = worse beyond
  the noise rule, "~" = within noise. Table values: points at x1 (mean delta % over the 4 check scales, verdict). W = wipe (4 downed).
- Screen: the other two stage buffs (Unstoppable Force, Innervation) x the 8 options at x1, to see whether Arm play promotes another buff.
- Driver check: the anchor scenario `as-user-run-node2` through the same driver gives 3,042 (as is), 2,857 (all rules `highest-hp`) and
  3,093 (all rules right Arm). Those are as-n2-gap.md's numbers to the point. Default-targeting x1 reproduces the Starward run:
  elation 3,506, herta_anaxa 3,211, archer_hyacine 3,361.

## 3. Results

**Table 1: node 2 points by targeting (team's optimized build and setting)**

| Team | default (Guide) | rules:guide | stage:lowest-hp-first (= left Arm sticky) | stage:lowest-max-hp-first | rules:armL | rules:armR | rules:armL + stage lowest-hp | rules:armR + stage lowest-hp | Spread |
|---|---|---|---|---|---|---|---|---|---|
| **herta_anaxa** (fielded) | **3,211** | 3,211 (+0.0% ~) | 3,094 (-2.8% ~) | 3,094 (-2.8% ~) | 3,094 (-2.8% ~) | 2,979 (-4.8% -) | 3,094 (-2.8% ~) | 2,979 (-4.7% -) | 2,979-3,211 (7.2%) |
| archer_hyacine | **3,361** | 3,361 (+0.6% ~) | 3,186 (-3.3% -) | 3,186 (-3.3% -) | 3,227 (-2.0% -) | 3,227 (-2.0% -) | 3,186 (-3.3% -) | 3,268 (-1.0% ~) | 3,186-3,361 (5.2%) |
| archer_hyacine (joint build) | **3,234** | 3,234 (+0.0% ~) | 3,186 (-1.3% -) | 3,186 (-1.3% -) | 3,173 (-1.1% -) | 3,211 (-0.3% ~) | 3,186 (-1.3% -) | 3,211 (-0.3% ~) | 3,173-3,234 (1.9%) |
| elation | **3,506** | 3,506 (+0.0% ~) | 3,444 (-1.8% -) | 3,444 (-1.8% -) | 3,444 (-1.8% -) | 3,444 (-1.8% -) | 3,444 (-1.8% -) | 3,444 (-1.8% -) | 3,444-3,506 (1.8%) |
| elation_emc | **3,508** | 3,508 | 3,508 | 3,508 | 3,508 | 3,508 | 3,508 | 3,508 | none |
| phainon_dhpt_sunday_sparkle | **2,849** | 2,849 (+0.0% ~) | 2,828 (+0.2% ~) | 2,828 (+0.2% ~) | 2,828 (+0.2% ~) | 2,828 (+0.2% ~) | 2,828 (+0.2% ~) | 2,828 (+0.2% ~) | 2,828-2,849 (0.7%) |
| herta_herta | **2,836** | 2,836 (+0.0% ~) | 2,681 (-3.1% -) | 2,681 (-3.1% -) | 2,681 (-3.1% -) | 2,685 (-2.2% -) | 2,681 (-3.1% -) | 2,685 (-2.9% -) | 2,681-2,836 (5.5%) |
| archer_fuxuan | 1,090 W | 1,065 W | 388 W | 388 W | 388 W | 467 W | 388 W | 467 W | wipes in all |
| archer_robin | 163 W | 163 W | 167 W | 167 W | 171 W | 215 W (+31.8% +) | 171 W | 215 W | wipes in all |
| archer_rmc | 144 W | 144 W | 145 W | 145 W | 144 W | 155 W (+7.3% +) | 145 W | 155 W | wipes in all |
| herta_dhpt | 238 W | 238 W | 201 W | 201 W | 204 W | 204 W | 201 W | 201 W | wipes in all |
| herta_herta_dhpt | 250 W | 250 W | 153 W | 153 W | 216 W | 186 W | 153 W | 153 W | wipes in all |

- The only "+" verdicts are on teams that wipe under every option (archer_robin, archer_rmc): +11 to +52 points on ~150-point scores.
  That's irrelevant to the roster.
- Why the Guide wins in the model (reading of the stage data and the engine, not measured hit by hit): hits on any of the three bodies
  take the shared HP pool, so a blast or AoE centred on the middle Guide reaches all three bodies, while one centred on an outer Arm
  reaches two. Hits on an Arm while the Guide charges also trigger its 600 Corrosive Retaliation on the attacker. Against that, the
  Guide takes x0.1 while charging, and that matters most to single-target Archer.

**Table 2: stage-buff screen, x1 (default vs best Arm option)**

| Team | Unstoppable Momentum (chosen) | Innervation | Unstoppable Force |
|---|---|---|---|
| herta_anaxa | 3,211 / 3,094 | 2,871 / 2,928 (left Arm) | 2,871 / 2,928 (left Arm) |
| archer_hyacine | 3,361 / 3,268 | **296 W / 3,078** (right Arm) | **283 W / 3,024** |
| archer_hyacine (joint) | 3,234 / 3,211 | 227 W / 3,173 (right Arm) | 216 W / 3,119 (right Arm) |
| elation / elation_emc | 3,506 / 3,444; 3,508 / 3,508 | 3,345 (all); 3,334 (all) | 3,345 (all); 3,334 (all) |
| phainon | 2,849 / 2,828 | 2,301 (all) | 2,239 / 2,195 |
| herta_herta | 2,836 / 2,685 | 2,348 / 2,508 (right Arm + stage) | 2,249 / 2,393 (right Arm + stage) |

Arm play doesn't promote another buff: Unstoppable Momentum stays best for every team. It does show a robustness point. **Archer +
Hyacine's Guide play clears only with Unstoppable Momentum** (its +100% Weakness Break Efficiency on Ultimate breaks the 2,400-Toughness
Guide). Under the other two buffs Guide play wipes and Arm play clears (~3,000-3,170). For that team, Arm play is the safe play
(-2% in the sim, the recorded play, the anchored model). herta_anaxa has no such cliff: it clears under every buff and option.

**Table 3: rosters re-priced on node 2 targeting (x1; nodes 1 and 3 as in the Starward joint builds)**

| Roster (n1 / n2 / n3) | node 2 on default (Guide) | n2 left Arm | n2 right Arm |
|---|---|---|---|
| **elation_emc / herta_anaxa / phainon** (recommended) | 3,806 + 3,211 + 3,407 = **10,424** | 10,307 | 10,192 |
| elation / herta_anaxa / phainon | 10,378 | 10,261 | 10,146 |
| elation_emc / archer_hyacine / herta_dhpt (joint builds) | 9,958 | 9,897 | 9,935 |
| same, archer_hyacine on its independent build | 10,207 | 10,073 | 10,073 |

The order is the same in every column. Whether the recommended roster reaches Prismatic (10,200) depends on node 2 play in the sim:
10,424 on the Guide, 10,307 on the left Arm, 10,192 on the right Arm (8 short). The Prismatic margin was already inside the error bars
(game range 10,014-10,834 in the run), so this is a play note, not a new risk.

## 4. Caveats

- **Guide play isn't anchored.** The only node 2 recording (06.23.45.29) is Archer / Rin / Sparkle / Hyacine on the left Arm. The
  model's Guide-vs-Arm difference rests on the stage data (shared HP, x0.1 while charging, retaliation, heals) without an in-game check.
  The anchor's remaining -7.6% is in the Fragrance of Death length (as-n2-gap.md section 5), which could weigh Guide and Arm play
  differently.
- herta_anaxa has no anchor of its own on node 2. The +-10% bar is the archer_hyacine anchor's, applied by `errorBar` (F-05).
- Not searched: targets that change by phase (an Arm while the Guide charges, to break it and get the Fragrance-of-Death heal, then
  the Guide). The policy has no enemy-state conditions (section 5). Kit-option x targeting cross terms (The Herta `aim=boss` with Arm
  play) weren't re-searched.
- Right-Arm options leave out-of-rule attacks (follow-ups, Tribbie's, Elation Skills) on the Guide or the left Arm. No setting puts
  everything on the right Arm.

## 5. Engine features that would complete the search (described only; not built)

1. Stage `targeting` naming a stage enemy key (sticky), e.g. `"targeting": "the-long-arms-of-sorrow-401207704"`, so out-of-rule attacks
   follow the player's selected target, as in the game (the clip's joint follow-up hit the selected left Arm).
2. Policy conditions on enemy state, e.g. `<enemy key>.broken`, `<enemy key>.charge_state` (Fragrance of Death), so phase-dependent
   targeting can be written as a policy variant and searched per node.
3. A Starward `--targeting` per node (or targeting policy variants in `policy-variants.json`), so one node's targeting doesn't apply
   to the other two.

None of these is needed for the current decision, because the best option found is the default.

## 6. Commands and provenance

- Engine: NouSR 85cf712 (= 2bf378e + comment / docs commits; the Starward run records 1ab4a91, same code), Fribbels 07459b8, datamine
  957e082, export `archive_output-2026-12-07T04-11-37.json`, framework 5f07e67. Stage `as-3023-4-node2`, 21 cycles (Starward's
  `--stage-cycles`), Big Help off.
- Input: `framework/optimizer/runs/starward-as-3023-4.json` (chain6, 2026-12-09 00:31-00:38).
- Local scripts (git-ignored `.work/`): `.work/scripts/as-n2-targeting/drive.ts` (driver: framework `loadScenario` with stage buff, kit
  options, policy edits, hpScale, then `enemy_target` on every rule, then NouSR `runTeam`; points = `stage.score.points`, as `sim.ts`
  `stagePoints` for AS), `vite.config.ts` (bundle: `cd tools/nousr && node node_modules/vite/bin/vite.js build --config
  ../../.work/scripts/as-n2-targeting/vite.config.ts`), `mkjobs.py`, `run.sh` (6 processes, BelowNormal), `analyse.py`. Outputs in
  `.work/runs-out/as-n2-targeting/` (`results.jsonl`: 676 runs incl. the action logs at x1; `analysis.txt`; `summary.json`).
- Sources: ledger 106, `framework/validation/as-n2-gap.md`, `tools/nousr/data/stages/as-3023-4-node2.json` (linked-summons,
  charge-state, retaliation), `tools/nousr/data/stage-buffs/options.json` (the node 2 buff texts), `objective.ts` `AS_NODE_BARS`.
