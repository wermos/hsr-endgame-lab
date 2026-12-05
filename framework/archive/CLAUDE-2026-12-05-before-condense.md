# HSR decision framework — project notes for Claude

The user's goal: optimal Honkai: Star Rail team and build decisions for their own account.
1. Relic data from the game (done: Reliquary Archiver export).
2. Accurate team-fight simulation (in progress: NouSR + our kits).
3. "Is this relic worth levelling for X", best sets/main stats, and one-off questions such as Relic Recon.

The user wants **trustworthy** answers: every number should trace to game text, Fribbels' kernel, or an in-game
observation. Record checks in `framework/validation/ledger.md` and open guesses in `framework/validation/assumptions.md`.

## Layout
- `archive_output-*.json`: Reliquary Archiver exports (newest one is used). Format v4: exact substat `count`/`step`;
  3-liners carry their decided 4th line in `preview_substats`; `recon_relics` lists Relic Recon event pieces.
- `tools/nousr/`: NouSR (MIT, deterministic expected-value timeline sim, Fribbels damage kernel as submodule). **Our
  local fork**: we add kits here. Its CLAUDE.md "Maintainer: Smitty" rules are for that maintainer's sessions, not
  ours; its engineering rules (game text first, IN-GAME CHECK notes, mutation-checked tests) do apply.
  - `.gamedata/`: datamine tables (DimbreathBot/TurnBasedGameData @ 957e082, game 4.7.0). `.gamedata-merged/` adds
    the collab `*LD` tables (Archer 1015, Rin 1508): use it as the data dir for `tools/gamedata/kit-text.mjs`.
  - Engine change we made: `Battle.raiseSkillPointCap` / `skillPointCap`, and bus event `skillPointsChanged`
    (`gain/spendSkillPoints(n, by?)`). Tested in `src/battle/battle.test.ts`.
  - Known baseline test noise: `src/levels/levelTables.test.ts` regeneration test fails (our datamine commit is newer
    than NouSR's pin); occasional timeouts under load.
- `tools/FiniteHSR/`: reference only (no license: read, never copy). Its Phainon and The Herta Enhanced Skill are
  wrong (verified against in-game footage).
- `framework/`: our code.
  - `README.md`: how to run everything.
  - `teams.json`: the account's 4 teams and their variants.
  - `finitehsr/`: archiver → FiniteHSR importer and runner (legacy).
  - `nousr/`: NouSR scenarios on the account's builds.
  - `relics/`: relic tools (bundled with NouSR's vite, see README):
    - `outcomes.ts`: exact upgrade enumeration (tests: `node --test relics/outcomes.test.ts`).
    - `oracle.ts`: Fribbels kernel on the account's real relics (combo damage, stats).
    - `evaluate.ts`: is it worth levelling.
    - `recon.ts` / `recon2.ts` / `orderstats.ts`: Relic Recon (recon2 is the fast per-slot order-statistics
      model; maths tested in `orderstats.test.ts`).
  - `phainon-design.md`: Phainon / Khaslana mechanics established from game text + the user's recording.
  - `kit-text-*.txt`: game-text dumps.

## Running things (Windows, PowerShell)
Node 26 comes from fnm. In tool shells, prepend `$env:Path += ";$env:APPDATA\fnm\aliases\default";` (the user's PATH
now includes it for new shells). Build relic tools from `tools/nousr`:
`node node_modules/vite/bin/vite.js build --config ../../framework/relics/vite.config.ts`.

## Decisions so far
- The stack: NouSR (MIT) + Fribbels' kernel, extended with our kits. FiniteHSR is reference only. StarRailSim
  (closed) is an outside cross-check. The cowaii calculator's license forbids using its code.
- The Herta Enhanced Skill: the in-game check (2026-12-04, 175,300 total) confirmed NouSR/Fribbels' reading.
- Phainon: the transformation is one countdown at 60% (E1 66%) of base SPD 94, with the 8 extra turns spaced evenly
  (≈161 AV at E1). Khaslana keeps all team buffs. See `framework/phainon-design.md`.
- Relic scoring: a damage-only score is invalid for gear choices (it trades away SPD/ERR). Use "damage at
  equal-or-better SPD, ERR rope kept" until team sims value SPD.
- Relic Recon (ends 2026-12-23 03:59 UTC+8): ~120 boxes unopened; only 6 stored slots in total. Decision deferred
  until the Archer and Elation team sims exist. Target a decision around 2026-12-20. Free inventory upgrades found:
  Rin's Quantum sphere uid 16557 (+17.9%), Phainon's Arcadia rope uid 12236, and Pearl's planars don't match.

## Work order the user set
1. Archer team (Archer + Rin kits, Sparkle B1 kit, The Finale of a Lie + Tengoku@Livestream modules).
2. Elation team (Pearl, Silver Wolf LV.999, Yao Guang, Sparxie + the Aha / Punchline mechanic).
3. Phainon kit (design done) + Robin (original 1309) for the Archer flex slot.

## Status (2026-12-04, end of day)
- Registered in NouSR (local): Sparkle (buffed; reviewed, 1 defect fixed), Archer, Rin Tohsaka (review pending), the
  The Finale of a Lie and Tengoku@Livestream modules. Engine: `continuesTurn()` hook (Archer's multi-Skill turn).
- Archer team runs: `framework/nousr/archer-team.scenario.json`. Fu Xuan flex > Hyacine except at 5 enemies; Rin
  deals ~9–16% of the team's damage (her value is mostly buffs/SP).
- Robin (1309) + Flowing Nightglow, Sprightly Vonwacq, Wind-Soaring Valorous, Into the Unreachable Veil, If Time
  Were a Flower registered (Robin reviewed; Flowing Nightglow wearer-DMG defect fixed in her kit). Archer flex: Robin 1.43× vs Fu Xuan on 1 target but the team
  wipes on 3–5; Fu Xuan best on 3; Hyacine best on 5. The Herta team on its real light cones: 7.4M / 17.9M / 31.0M.
- Elation core landed (`src/battle/elation.ts`, `docs/elation.md`: Punchline pool, Aha battle-event unit, Aha
  Instants, Certified Banger, the 2026-11 MoC period rule) + Sparxie, Mushy Shroomy's Adventures, Ever-Glorious Magical
  Girl, all registered. Biggest open question: Sparxie's random "gift" odds (read as pool 28 / 3 Straight Fire / pity 7).
- Phainon + Thus Burns the Dawn, Wavestrider Captain, Arcadia, A Grounded Ascent registered. Verified in game: NO
  Coreflame while transformed (ledger 9). Team: 15.3M / 17.4M / 27.2M. Reviewed: damage maths confirmed against the recording (ledger 10,
  every in-game number a multiple of one per-100%-ATK value); Scourge cap 7 fixed; Blazing Sun persists (ledger 11).
- Elation team complete: SW LV.999, Yao Guang, Pearl (+ Welcome to the Cosmic City, Punklorde Stage Zero, When She
  Decided to See, Diviner of Distant Reach, Colors for Tomorrow, Dreamlit Actor) registered. Full suite 2530/2531.
  `framework/nousr/elation-team(-moc).scenario.json`: 48.0M/61.3M/69.9M (no period), 63.9M/82.9M/98.5M (current MoC
  period), no warnings; SW LV.999 deals ~70%. SW reviewed (Ult spends 60 Hidden MMR; Technique = Funky box; E6 scope).
  Engine gaps closed: `ExtraElationHit` (Pearl's hits on others' stats priced), public `Battle.kernelHits`, equipment
  `injectedBuffs` (Dreamlit Actor teammates, Flowing Nightglow wearer). Pearl/Yao Guang reviewed (no defects). ALL kits reviewed. Open: SW1–SW3, EL1, SX1 -> `framework/validation/elation-checklist.md` (P6/P7).
- Agents were working on: the Elation core + Sparxie (owns engine files), Phainon + gear, Robin (1309) + Herta-team
  light cones. Next: Pearl, SW LV.999, Yao Guang on the Elation core; independent review of each kit.

- Endgame researched (`framework/endgame/`: README + lineup scripts). Current MoC 12 lineups from the datamine.
  Not modelled yet: Voracity Corrosion, Aha's Big Help, period effects for non-Elation teams (assumptions EG1–EG5).
- In-game test plan: `framework/validation/test-plan.md` (sessions A–E, predictions P5–P15 in the ledger).

## Working agreements
- **I'm the long-term maintainer (user, 2026-12-05).** The base will be reused for many resets of MoC / PF / AS:
  keep it simple, modular, extensible. Period content (stages, period rules, Cacophony / Finality's Axiom options,
  boss phases) = DATA generated from the datamine via one pipeline on generic tested primitives; bespoke code only
  behind documented hooks. Consolidate rather than add parallel tools; review agents' output for sprawl; keep a short
  "new reset" runbook (`framework/endgame/new-reset.md`, to write after the current streams land).
- **Numbers shown to the user use the game's display rule** (% truncated to 0.1, flat floored): relics via
  `node framework/relics/show.mjs <uid…> | --char <name>`, character screens via `framework/relics/predict.ts`. Never
  hand-round export values (user caught this twice).
- **Falsifiable predictions first.** Before recommending an action, write a concrete prediction the user can check
  in-game (character-screen stats via `framework/relics/predict.ts`, a hit's damage on a known enemy, cycles used)
  into `framework/validation/ledger.md` "Open predictions", with the command that produced it. Fill in the observed
  value when the user reports it; investigate every miss before building on that part.
- Every new kit gets an independent review pass (a fresh agent with only game text + code), an entry in the
  validation ledger, and its IN-GAME CHECKs in the assumptions list.
- Ask the user for short recordings for in-game checks. They are happy to record; give exact steps.
- Account details: Sparkle is the buffed version (ability_version 1). Archer E1, Rin E0, Phainon E1, The Herta E2.
- **Max traces rule (user, 2026-12-04):** any character the user uses for anything has max traces and ability levels.
  Every scenario member sets `"levels": "max"`; the predictor assumes max too. (Export 20-38-19 still shows Pearl's
  Talent Lv8 — upgraded to 10 after it — and the original Silver Wolf with 5 locked minor traces.)
- Extra options the user showed (generalist supports): Ruan Mei, Bronya, original Silver Wolf (1006, ability_version 1
  = Nova Flare buffed). No Ruan Mei / Bronya kits yet.
- Scenarios now use export 20-38-19. Team sim says Phainon's new rope 12236 is −0.6 to −0.9% vs his old rope (the
  evaluator said gain): open, ledger row 16. Rin's sphere confirmed (+1–4%).
- Session A (all 19 character screens) passed: ledger row 15.
- 2026-12-04 late: Session B read (ledger 19–20): AR1 ✅, AR2 ❌→fixed in `rinTohsaka.ts`. Phainon clip `21.00.16.19`:
  enemy abilities DO give Coreflame (ledger 17); transforming consumes no buff turns (18). Completed sessions moved to
  `framework/validation/completed-tests.md`; `test-plan.md` lists only what the user still has to do.
- **EN1 settled (ledger 20, 23, Session F recording `21.42.46.22`):** allies made ready by one ability keep their
  previous bar order; allies ready from an earlier ability stay ahead. Engine changed (`timeline.ts` advance groups,
  `Battle.performAction` starts one per action). Results after it (5 cycles, 1/3/5 enemies): Archer+Fu Xuan
  27.2/33.6/39.8M, +Hyacine 21.8/26.8/36.6M, +Robin 36.1/33.0/29.3M (wipes at 3 and 5); Phainon 13.9/21.1/24.8M;
  Elation (MoC, after the Participant ID + loot-box fixes) 65.2/80.6/99.2M; Herta 7.4/17.9/31.0M. Suite 2562/2563
  (known levelTables baseline).
- P12/PH1 settled (ledger 24): buffs frozen through Khaslana's transformation.
- Session E done (ledger 25–30, recording `21.56.14.24`): P6 ✅, P14 ✅ (−60 cost; MoC period +5 per Ultimate),
  P15 ✅, SX1 ✅. Fixed: Aha Instant order = Participant ID = `PriorityValue` in `ExcelOutput/ElationSkill.json`
  (Pearl 104, Yao Guang 116, Sparxie 144, SW LV.999 999; user: fixed per character), and SW LV.999's boxes never
  draw Kaboom at full SP. **All test sessions A–F are done**; `test-plan.md` lists none.
- **2026-12-04 late: user approved steps 1–3** (real stages for MoC/PF/AS, an optimizer scored by the team sim, then
  the Relic Recon decision). Contract + decisions: `framework/endgame/stage-sim-spec.md`. Three background streams were
  started: A stage data (`tools/nousr/tools/gamedata/stages/`, `data/stages/`, `framework/endgame/data-report.md`),
  B engine (`tools/nousr/src`: enemies with HP/death, waves, clear time, Voracity Corrosion), C optimizer
  (`framework/optimizer/`). If context is lost, check those paths for what landed.
- **2026-12-05 status:** streams A (stage data, 12 stages) and B (engine: HP/death/waves/AV-to-clear, Voracity, targeting
  per action; suite 2607) DONE. Engine predicted Elation clears MoC12 Node 2 in cycle 1 = in game (ledger 32). Targeting
  sensitivity ≤1 cycle → default kept, no playbook. Stream C optimizer DONE (framework/optimizer/, generic-enemy damage
  objective) but recommendations NOT given to the user yet: (1) it valued SPD negatively for Pearl (−0.37%/pt), Sparxie
  (−0.46%), and cut Archer 132→109 — an agent is investigating (defect vs window artifact vs real); (2) another agent is
  retargeting the optimizer to AV-to-clear on real MoC stages with team↔node assignment for Starward rosters.
  Default-build stage clears (cycles, node1/2/3): Elation 1/1/2, Archer+FX 4/3/7, Herta 10/8/14, Phainon 5/4/10.
- **2026-12-05 later:** PF/AS rules + scoring (src/modes/), Cacophony/Finality's Axiom as data
  (data/stage-buffs/, stageEffects primitives, docs/stage-buffs.md), boss phases data-driven (phases.mjs, Enemies.settle).
  Anchors: AS node 1 3,748 vs 3,747 ✅; with phases MoC anchors miss (Elation n2 cycle 2 vs 1; Phainon n3 12 vs 10) and AS
  node 2 2,857 vs 3,293 → missing player-helping boss mechanics (Seed Germs, Pheasant toughness, Fragrance of Death);
  an agent is modelling them as generic data primitives. Optimizer's roster cycle numbers are STALE until then.
- Boss mechanics landed (src/stage/interactions.ts, src/battle/enemyMechanics.ts, generator interactions.mjs; 4 primitives:
  summon-defeated, super-armor, barrier, summon-timer). Anchors: Phainon n3 9 vs game 10 (close); AS n1 ✅; AS n2 still
  −13% (Long Arms not on field); **Elation n2 now cycle 3 (335 AV) vs game cycle 1** — Yabuli mechanics match the clip, so
  suspect the Elation team's damage/timeline (never validated hit-by-hit). An agent is comparing per-action damage,
  recording 21.56.14.24 vs sim. Do NOT give roster/build advice until Elation n2 is explained.
- **AS node 2 Guide modelled (2026-12-05, ledger 47, AS4/AS5):** 5 data primitives (linked-summons with shared HP, part-broken,
  weakness-from-summons, super-armor follows_summoner, charge-state; src/stage/interactions.ts, generator interactions.mjs). AS n2 user run
  2,924 -> 2,975 (game 3,293); the gap = the charge gauge fills ~3x slower than in the clip because the Guide's ally-side damage (Atrophy by
  Max HP, DoT, the Arms' retaliation, HP Overload) is not modelled (AS5). Other teams' AS n2 results moved a lot and rank by how much HP
  their allies lose (Fu Xuan 2,304, Elation 2,862, Herta 2,775, Phainon 2,219): NOT trustworthy until AS5. Anchors and A/B unchanged.
- **Enemy pressure modelled (2026-12-05, ledger 48, assumptions EP1–EP7):** generic data primitives (extra_turns decoded for any
  monster by tools/gamedata/stages/extra-actions.mjs, lock_on, shield_toughness, per_turn, Max-HP DMG, random targets, main target,
  ally DoTs, retaliation, negative HP / Death Rattle, charge-state enter_attack); Judge AI per footage (Glower +2 actions, phase-2
  Name the Culprit loop); EN2: a wave change gives a fresh 150 AV in ANY cycle. Anchors: AS n2 **3,170** (game 3,293), Phainon n3
  994 AV = NouSR cycle 8 (game 10, still ~2 fast), AS n1 / Elation n2 unchanged; generic A/B identical. AS n2 survival now matters:
  Archer+Fu Xuan wipes, Elation loses SW, Phainon falls; Archer+Hyacine and Herta (2,928) survive. Elation n2 cause still open.
- **2026-12-05 anchor pass (ledger 45–46):** engine: fatal damage takes an enemy off the field at once (limbo) and stage
  bounces are shared among the enemies still standing (`shareBounces`); Steadfast Safeguard params fixed to [RES 0.5,
  DMG taken +100%, delay 150%] (config names + in-game trait text). Anchors now: Elation n2 cycle 3 / 391.5 AV (game
  NouSR 2; wave-2 damage needed now matches, the damage RATE is 98 vs ~124k/AV — open), Phainon n3 cycle 8 / 943 AV
  (game NouSR 10–11; not worked on), AS n1 3,732 (game 3,747), AS n2 2,924 (game 3,293: the Guide's Fragrance of
  Death / 90% DMG reduction / Arms are decoded + timed from recording 06.23.45.29 but not modelled, assumptions AS4).
- **Elation n2 timeline study (ledger 41–42, EN2–EN4):** per-action damage matches (most ratios 0.97–1.11). Fixed: (1) MoC
  wave change resets all gauges and restarts the cycle (150 AV) — from footage; (2) period Aha extra turn NOT at battle
  start; (3) Pearl `technique_target` kit option (user's SW holds the Archetype). **Results screen "Cycles Used: Cycle N"
  counts completed cycles → game N = NouSR cycle N+1**; row 32 corrected; the ≤12 target uses the game count.
  Anchors now: Elation n2 NouSR 3 vs game 2; Phainon n3 8 vs game 10-or-11 (asking user how "10" was read); AS n1 ✅;
  AS n2 −13%. elation-team-moc generic totals changed (period fix): 61.95/82.10/98.42M.
- **Error bars (user agreed, 2026-12-05; tighten as recordings arrive):** MoC Phainon results ≈1–2 cycles optimistic
  (Node 3; part is the user's SP play), MoC Elation ≈1 cycle pessimistic (Node 2), AS scores ±5% (n1 −0.4%, n2 −3.7%),
  PF unvalidated. A roster/build/buff "wins" only if its margin exceeds these. Anchors: ledger 32/36/41–48.
- **MoC Starward target (user):** 45-cycle pool, full stars need ≥33 left → **≤12 cycles used over the 3 nodes**.
  Default builds: Elation+Herta+Archer ≈14, Elation+Herta+Phainon ≈15 → both short; optimizer's job is to close it.
- **User asked (2026-12-05): implement Pure Fiction and Apocalyptic Shadow scoring** so we can sim and beat them too.
- **Game rule (user):** loadouts exist, so relics/light cones are only exclusive *within one endgame mode's roster*
  (up to 12 characters fielded together); otherwise any character may use any relic. Optimize per roster.
  Sparkle is in both the Phainon and Archer teams → those two teams can't share a roster as-is.
- **Rosters are a decision variable** (user): currently fields Elation + The Herta + Archer ("Phainon E1S1 feels like a
  brick" without E2) but wants the maths to pick teams/flex sustains. If targeting matters, the optimizer searches it
  and outputs a per-step playbook; if not, nothing more to do.
- **Targeting default is an assumption to measure** (user): policies can pick targets per action; report the
  sensitivity table (team × stage × targeting strategy) before trusting the default.
- Our `.gamedata` holds only ~26 of the datamine's 2,317 ExcelOutput tables (`tools/gamedata/fetch.mjs` list). When a
  game rule "should be in the data", list the repo tree at 957e082 and fetch the table (worked for ElationSkill).
- Team slot order study (scratchpad only): real effect in sim = Lushaka (+12% ATK to slot 1; Sparkle wears it), 2–7%;
  enemy Blast attacks are coded but the generic enemy has none, so "DPS in slots 2/3" can't show; Robin's Ultimate
  order and Pearl's Technique target follow lineup order (unverified tie choices).
- Added `tools/nousr/data/enemies/generic-moc-blast.json` (user asked, 2026-12-04): generic-moc with the 2nd single
  attack replaced by a Blast (2.5 main / 1.8 neighbours, datamine medians). Optional; generic-moc stays the baseline.
  Lineup study with it (scratchpad `order_base`/`order_blast`, `analyze2.js`): The Herta in a middle slot +4–11% at 3/5
  enemies; Archer + Fu Xuan at 3 enemies best with Fu Xuan next to Archer (archer,fuxuan,rin,sparkle 36.2M vs current
  29.8M); Elation and Phainon barely move (±2%).
- Session D done (ledger 21–22): P13 ✅, The Herta's Enhanced Skill multiples ✅ (N = 42 + E1 21). Flat stats show ⌊base⌋+⌊bonus⌋ (may be 1 below ours).
- Don't commit or push anything. The project folder is not a git repo.
