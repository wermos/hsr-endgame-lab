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
  local fork**: we add kits, stages, modes and periods here. Its CLAUDE.md "Maintainer: Smitty" rules are for that
  maintainer's sessions, not ours; its engineering rules (game text first, IN-GAME CHECK notes, mutation-checked tests)
  do apply. DESIGN.md "Stages" / "Period modules" and `docs/` describe what we added.
  - Datamine (DimbreathBot/TurnBasedGameData @ 957e082, game 4.7.0), all fetched by ONE helper,
    `node tools/gamedata/fetch.mjs [commit] [--stages | --needs | --extra <paths> | --full]` (plain HTTPS; `--stages`/`--needs` also fetch
    every config / AI / ability file the stage enemies reference, `stages/needs.mjs`; the generator fails on a missing one): `.gamedata/` base
    tables (+ `ld/` collab tables); `.gamedata-merged/` = base + `*LD` rows (Archer 1015, Rin 1508): the data dir for
    `kit-text.mjs` / `lc-text.mjs`; `.gamedata-stages/` extra files for the stage generator, paths mirroring the datamine.
    **The WHOLE datamine is local** (`--full`, 2026-12-07): `.gamedata-full/` = Config/ (131,677 files), ExcelOutput/ (all 2,317
    tables), Stages/, Story/, TextMapEN + TextMapMainEN (2.2 GB; a shallow sparse git checkout of the same commit). Every reader
    falls back to it for a file the dirs above lack (lib.mjs `datamineFile`, used by `readTable` / `open` / stages `readConfig`);
    those dirs keep priority, and the fallback refuses a different commit. When a rule "should be in the data", grep
    `.gamedata-full/` directly. The stage generator still needs its files in `.gamedata-stages/` (`--needs`; its ability indexes list
    that dir only).
  - Stage data: `tools/gamedata/stages/` (`periods.mjs`, `build-stages.mjs --check`, `dump.mjs`) -> `data/stages/`;
    stage buffs: `tools/gamedata/stage-buffs.mjs` -> `data/stage-buffs/`.
  - Tests: the suite must be fully green (no "known failures"; the level tables now come from our datamine commit,
    ledger/NouSR 6711f35). Integration tests can time out when several full suites run at once: rerun alone before
    treating a failure as real.
- `tools/FiniteHSR/`: reference only (no license: read, never copy); a submodule, actively developed upstream (update with
  `git -C tools/FiniteHSR pull`, then commit the new pointer). Re-checked at 6809346 against the decoded ability configs
  (2026-12-06, `framework/validation/review-finitehsr-2026-12.md`): The Herta's Enhanced Skill stack bonus on the final AoE hit
  is RIGHT there (ours was wrong; fixed, ledger 60); still wrong: her bounce pattern, the other enemies' bonus from their own
  stacks, the Skill's +1 counted in N, E1 rounding, the reset order. Phainon: right that the first extra turn is immediate
  (ours fixed, ledger 61); still wrong: transformation length / SPD source, lost buffs, A6 at the Ultimate, Verdict cap.
- `framework/`: our code; `README.md` has the layout table and how to run everything.
  - `nousr/`: scenarios + results; `run.cjs [regex] [--check]` runs them (`--check` compares with the stored results).
  - `optimizer/`: Starward roster/relic optimizer + Relic Recon (team-sim scored); `runs/`, `recommendations-2026-12.md`.
  - `relics/`: relic tools on Fribbels' kernel (`outcomes.ts`, `oracle.ts`, `evaluate.ts`, `predict.ts`, `show.mjs`,
    `drops.ts`, `orderstats.ts`; the first Recon tools are in `archive/relics-tools/`).
  - `endgame/`: research, `stage-sim-spec.md`, `data-report.md`, **`new-reset.md` (runbook for each new MoC / PF / AS)**.
  - `validation/`: ledger, assumptions, test plans. `archive/`: superseded tools/outputs (see its README).
  - `teams.json` (the account's teams), `phainon-design.md`, `kit-text-*.txt` (game-text dumps).

## Running things (Windows, PowerShell)
Node 26 comes from fnm. In tool shells, prepend `$env:Path += ";$env:APPDATA\fnm\aliases\default";`. From `tools/nousr`:
`npm test`, `npm run typecheck`, `npm run build`; framework bundles:
`node node_modules/vite/bin/vite.js build --config ../../framework/{relics,optimizer}/vite.config.ts`.
Edit files with Python / the Edit tool, never PowerShell 5.1 `Get-Content`/`Set-Content` (reads UTF-8 as ANSI, writes a BOM:
it garbled a U+FEFF in load.ts once). The Bash tool turns a doubled backslash into one inside heredocs: build backslashes with `chr(92)`.

## Decisions so far
- The stack: NouSR (MIT) + Fribbels' kernel, extended with our kits. FiniteHSR is reference only. StarRailSim
  (closed) is an outside cross-check. The cowaii calculator's license forbids using its code.
- The Herta Enhanced Skill: the in-game check (2026-12-04, 175,300 total) confirmed NouSR/Fribbels' reading.
  2026-12-06: the total still holds, but the stack bonus belongs on the final all-enemy hit (ability config, ledger 60), not
  on the first bounce hit as NouSR had it; fixed.
- Phainon: the transformation is one countdown at 60% (E1 66%) of base SPD 94, with the 8 extra turns spaced evenly
  (≈161 AV at E1). Khaslana keeps all team buffs, frozen through the transformation (ledger 24). See
  `framework/phainon-design.md`.
- Relic scoring: a damage-only score is invalid for gear choices (it trades away SPD/ERR). Gear decisions come from the
  team-sim optimizer (`framework/optimizer`), not the static evaluator.
- Relic Recon (ends 2026-12-23 03:59 UTC+8): ~120 boxes unopened; only 6 stored slots in total. Target a decision
  around 2026-12-20 (`optimizer --recon`, `runs/recon-2026-12.json`).
- **AS error bars per node (user, 2026-12-06):** a bar reflects how far each boss's model is trusted, set from anchors and
  narrowed only by new recordings: node 1 +-5% (+0.7%), node 2 +-10% (-9.8%, AS9), node 3 +-5% unanchored
  (`objective.ts` `AS_NODE_BARS`).
- **PF 40,000-per-node cap (user, 2026-12-06):** the cap hides real value (a patch's featured team saturates it; as content
  scales, old teams drop below). Uncapped PF points = max x limitAV / clear AV when a node is maxed; "expected" points =
  E[min(max, uncapped x (1+e))], e within the PF error bar. Switch `--pf-score capped|expected|uncapped`: `expected` for
  what to field this period, `uncapped` for long-term investments (relic upgrades, Recon).
- Stages: decisions in `framework/endgame/stage-sim-spec.md` ([D] items). Targeting default (highest-hp) kept:
  sensitivity ≤ 1 cycle, so no playbook.

## Current state (2026-12-07)
- **2026-12-07 final runs** (final engine: NouSR da64313, export 2026-12-07T04-11-37; ledger 95, predictions P40–P42, test
  plan Sessions J / I / K): `framework/optimizer/runs/starward-{moc-1036-12,pf-2028-4,as-3023-4}.*`, `upgrade-2026-12-07.*`,
  `recon-2026-12-07.*`, `farm-2026-12-07.*`. MoC: no recommendation; the game has Node 2 = 1 and Node 3 = 10 Cycles Used, so
  full stars hinge on Node 1 in 1 cycle (sim: Archer + Fu Xuan 3, Archer + Robin wipes; P42). PF: The Herta + Herta / Archer
  + Robin / Elation 103,300 (P40). AS: Elation / The Herta + Anaxa / Phainon 10,352 (P41). No relic changes anywhere; upgrade
  plan: level nothing; Recon: all 120 boxes on Sparkle; farm: planar (Smelted Heart) over any cavern; Robin E2 not worth
  it this period. `recommendations-2026-12.md` is SUPERSEDED. The harsh review
  `framework/validation/review-harsh-2026-12.md` is being worked through.
- Kits registered and independently reviewed: Sparkle (buffed), Archer, Rin Tohsaka, Robin (1309), Phainon, Sparxie,
  Pearl, Yao Guang, Silver Wolf LV.999, Herta (1013; review `framework/validation/review-herta-1013.md`, fixes ledger 58),
  + their light cones / relic sets. Elation path modelled (`src/battle/elation.ts`,
  `docs/elation.md`). Open Elation checks: `framework/validation/elation-checklist.md`.
- Engine: real stages (HP / death / waves / Voracity / boss phases / enemy mechanics as data primitives), PF / AS rules and
  scoring (`src/modes/`), Cacophony / Finality's Axiom as data (`data/stage-buffs/`). Suite fully green.
- Anchors (ledger; error bars in `optimizer/objective.ts` `errorBar`, MoC from the table `MOC_ANCHORS`): AS n1 +0.7%, n2 −9.8% (after ledger 56:
  Tenacious Resolve; open, AS9); MoC Phainon [0, +1] cycles (TL1 carry-over measured, ledger 89; TL2 / TL3 fixed, ledger 94), Elation [−2, 0], The Herta + DHPT node 3 [−2, 0] (J3: sim 13 vs game 11, ledger 94); AS n1 Elation (K3): sim ~259 AV / 3,741 vs game ~253 / 3,747 (ledger 92); PF n1 Elation: after the Pearl proc fix (ledger 75) sim ~7% slow (was ~1 cycle; ledger P29 / 67: the I1
  recording; enemy death passives now modelled, gap still open: photo rating, Aha Instant size); other teams unanchored (nominal bars).
- J1 character screens matched exactly (P32); a practice run lost Rin to single-target hits the sim spreads by aggro (ledger 68).
- All in-game test sessions A–F are done; `framework/validation/test-plan.md` lists what is left.
- History of how we got here: `framework/archive/CLAUDE-2026-12-05-before-condense.md` and the ledger.

## Working agreements
- **I'm the long-term maintainer (user, 2026-12-05).** The base will be reused for many resets of MoC / PF / AS:
  keep it simple, modular, extensible. Period content (stages, period rules, Cacophony / Finality's Axiom options,
  boss phases) = DATA generated from the datamine via one pipeline on generic tested primitives; bespoke code only
  behind documented hooks. Consolidate rather than add parallel tools; review agents' output for sprawl. New reset:
  follow `framework/endgame/new-reset.md`.
- **Falsifiable predictions first.** Before recommending an action, write a concrete prediction the user can check
  in-game (character-screen stats via `framework/relics/predict.ts`, a hit's damage on a known enemy, cycles used)
  into `framework/validation/ledger.md` "Open predictions", with the command that produced it. Fill in the observed
  value when the user reports it; investigate every miss before building on that part.
- Every new kit gets an independent review pass (a fresh agent with only game text + code), an entry in the
  validation ledger, and its IN-GAME CHECKs in the assumptions list.
- **Naming relics to the user (user, 2026-12-06):** never a bare uid. Give uid + set + slot + main stat + substats + level +
  current wearer, from `node framework/relics/show.mjs <uid>` (game display rule), in test plans, recommendations and outputs.
- Ask the user for short recordings for in-game checks. They are happy to record; give exact steps.
- Account details: Sparkle is the buffed version (ability_version 1). Archer E1, Rin E0, Phainon E1, The Herta E2.
  Scenarios follow the newest export (`"account": "../../archive_output-*.json"`); anchors of recorded runs stay pinned
  to 2026-12-04T20-38-19 (ledger 50). A new export changes results: `run.cjs --check` shows what moved.
- **Max traces rule (user, 2026-12-04):** any character the user uses for anything has max traces and ability levels.
  Every scenario member sets `"levels": "max"`; the predictor assumes max too.
- Extra options the user showed (generalist supports): Ruan Mei, Bronya, original Silver Wolf (1006, ability_version 1
  = Nova Flare buffed). No Ruan Mei / Bronya kits yet.
- **MoC Starward target (user):** 45-cycle pool, full stars need ≥33 left → **≤12 cycles used over the 3 nodes**. The results
  screen's "Cycles Used" counts cycle boundaries crossed: game = NouSR cycle − 1 (ledger 42).
- **Game rule (user):** loadouts exist, so relics/light cones are only exclusive *within one endgame mode's roster*
  (up to 12 characters fielded together); otherwise any character may use any relic. Optimize per roster.
  Sparkle is in both the Phainon and Archer teams → those two teams can't share a roster as-is.
- **Rosters are a decision variable** (user): currently fields Elation + The Herta + Archer ("Phainon E1S1 feels like a
  brick" without E2) but wants the maths to pick teams/flex sustains.
- **Targeting default is an assumption to measure** (user): report the sensitivity (team × stage × targeting) before
  trusting the default; if targeting matters, the optimizer searches it and outputs a per-step playbook.
- Engine rulings from the user's recordings: allies made ready by one ability keep their previous bar order (EN1, ledger
  20/23); Aha Instant order = Participant ID = `PriorityValue` in `ElationSkill` (fixed per character); enemy abilities
  give Coreflame, none while transformed (ledger 9, 17).
- Optional enemy: `tools/nousr/data/enemies/generic-moc-blast.json` (generic-moc with a Blast); generic-moc stays the baseline.
- **AS period id:** the live "Navigator's Netherveil" is datamine group **3022** (11-16 → 12-28); our `as-3023-*` stage files come from 3023 (12-28 → 01-28), which has identical stages and buffs. Content correct, label off; fix the naming at the next reset (see `framework/endgame/new-reset.md`).
- **Git (user, 2026-12-05):** the project is a git repo (`main`); `tools/nousr` is a submodule on our branch
  `hsr-framework` (upstream `main` untouched; remotes: `origin` = the user's public fork wermos/nousr, `upstream` =
  smttyZ/nousr). Commit at logical checkpoints (NouSR first, then the parent so it records
  the new submodule commit); never push (the user will publish to GitHub). `tools/FiniteHSR` is a submodule too (a pointer only:
  it has no license, so read it, never copy its code). Never commit exports (`archive_output-*.json`, personal), datamine copies (`.gamedata*`), builds (`dist/`). Keep absolute paths and
  personal details out of committed files (outputs record paths relative to the repo).
