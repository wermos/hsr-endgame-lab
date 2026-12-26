# New reset runbook (MoC / Pure Fiction / Apocalyptic Shadow)

The minimal steps to bring a new endgame period into the sims. Period content is DATA generated from the datamine; code is
only touched where a step says so. PowerShell, from `tools/nousr` unless noted; first `$env:Path += ";$env:APPDATA\fnm\aliases\default"`.

## 1. Datamine commit and fetch
1. Pick the newest commit of `DimbreathBot/TurnBasedGameData` whose message names the live game version
   (`https://github.com/DimbreathBot/TurnBasedGameData/commits`). Current: `957e082` = 4.7.0.
2. Fetch everything at that commit (plain HTTPS, no GitHub CLI; writes `SOURCE.txt` in each folder):
   ```
   node tools/gamedata/fetch.mjs <commit> --stages
   ```
   - `.gamedata/` the base tables + TextMapEN (+ `ld/`, the collab *LD tables); `.gamedata-merged/` = base + LD rows (data dir
     for `kit-text.mjs` / `lc-text.mjs`); `.gamedata-stages/` every extra stage file already there, re-fetched, PLUS every file the
     stages of `tools/gamedata/stages/stage-list.mjs` need (`stages/needs.mjs`: each enemy's character config, AI file and ability
     files, found through the datamine's directory listing, cached in `.gamedata-stages/LISTING.json`; a few GitHub API calls).
   - After adding the new period to `stage-list.mjs` (step 3.1): `node tools/gamedata/fetch.mjs --needs` fetches only what is
     missing. `build-stages.mjs` FAILS on any missing referenced file (it never decodes a missing file as "nothing").
   - Add a datamine file: `node tools/gamedata/fetch.mjs <commit> --extra ExcelOutput/X.json Config/ConfigAI/Y.json`.
   - `--verify` compares with the local files instead of writing.
   - Then move the whole datamine too: `node tools/gamedata/fetch.mjs <commit> --full` (`.gamedata-full/`, a sparse git checkout,
     2.2 GB; drops the old commit's objects; checks the copies above are byte-identical to it). Every reader falls back to it for a
     file the folders above lack, and refuses to while it is at another commit than `.gamedata/SOURCE.txt`.
3. A new version can rename the **obfuscated** fields the generator reads (`ChallengeMazeTierce.GNOOAGPBNLD` cycle pool,
   `OGEOMCGNNMP` targets, `LOJCIDLKPKG` weaknesses, `GNGENMHNLAH`, `IDBJENCBJHM`; grep `build-stages.mjs`). If the next step
   crashes or prints `undefined`, find the new names by matching values with the old commit's row, and update them.

## 2. Find the period's ids
```
node tools/gamedata/stages/periods.mjs            # groups live after today: name, dates (UTC+8), top-floor maze, node 1/2 stages, Tierce + Starward stage, period MazeBuff
```
Pick the group by its **dates**, not its name (AS 3022 and 3023 are both "Navigator's Netherveil": 3022 runs 11-16..12-28,
3023 12-28..01-28 with the same stages; our `as-3023-4-*` files were generated from 3023, identical content).

## 3. Generate stages and stage buffs
1. Add the period to the stage list in `tools/gamedata/stages/stage-list.mjs` (`MOC_*` / `PF` / `AS` objects and
   their 3 rows, ids from step 2). Keep the previous period's rows while its results matter.
2. `node tools/gamedata/fetch.mjs --needs`, then `node tools/gamedata/stages/build-stages.mjs` ->
   `data/stages/<mode>-<group>-<floor>-node<n>.json` (the build stops and names any file still missing). Then
   `build-stages.mjs --check`: read-only since 2026-12-08 (review-harsh F-20): it writes nothing, prints the cross-checks and exits 1
   when a stage file is out of date, missing or no longer generated.
   `Select-String data/stages/*.json -Pattern 'unresolved_abilities|modelled.: false'` lists what is fetched but not decoded. `--check`'s cross-checks are for the 2026-11 periods; add one per new period
   once you have an in-game number (step 6).
3. `node tools/gamedata/stage-buffs.mjs` -> `data/stage-buffs/options.json` (`--check` compares without writing); it lists the
   current Cacophony / Finality's Axiom options whose bound ability has no entry in `data/stage-buffs/effects.json`.

## 4. Hand review (what is not automatic)
- **Turn patterns.** Each enemy's `rotation.confidence`: `decoded` (hand-read in rotations.mjs from the AI file), `inferred` /
  `partial` (hand, with gaps in the notes), `auto` (ai-rotation.mjs walked a flag state machine), `none` (no AI file). In
  2026-11: 39 decoded, 30 auto, 5 inferred, 2 partial. Review every boss / elite that is not `decoded`: `node tools/gamedata/stages/dump.mjs <StageID>` (stats,
  skills with numbers, AI outline); write a `rotations.mjs` entry with its reasoning when the walk is wrong.
- **Boss phases / extra actions** are decoded generically (`phases.mjs`, `extra-actions.mjs`): read their info lines in the stage
  file (`phases[].hp_ratio_source`, notes).
- **New enemy mechanics** -> `interactions.mjs` (hand-read structure per monster template, numbers from skill params) on the
  existing primitives (`src/stage/interactions.ts`: summon-defeated, super-armor, barrier, summon-timer, linked-summons,
  part-broken, weakness-from-summons, charge-state, retaliation, negative-hp). Only a mechanic none of them expresses gets a new
  primitive (small, tested, documented in DESIGN.md "Stages"); anything left is a `modelled: false` run warning.
- **Stage buffs:** for each binding step 3.3 lists, decode its ability config and add an `effects.json` entry on the primitives of
  `src/modes/stageEffects.ts` (docs/stage-buffs.md).
- **MoC period rule** (Memory Turbulence): a module `src/periods/<id>.ts` registered in `src/periods/index.ts`, id = the stage
  list's `period` (DESIGN.md "Period modules"); text from `buffText` / the MazeBuff in step 2. Without one the run warns.
- **PF / AS rules** live in `src/modes/pureFiction.ts` / `apocalypticShadow.ts`: check the period's scoring ability configs
  still match (module headers name them). A new period's Grit buffs (PF, MazeBuff ids) or period buff / Steadfast params (AS) that
  the stage file lacks stop the run with an error naming the stage (review-harsh F-22 / F-23): decode them, never patch a default.
- **Ally debuffs and crowd control** (reviews SU-5, FX-7, BR-3; modelled since 2026-12-14): check that a new stage's debuffs and
  crowd control on allies (DEF down, Imprison, Freeze, Entanglement) are decoded: chance-based ones run in the drawn runs only,
  certain ones in EV (NouSR DESIGN.md "Ally crowd control"). An undecoded enemy passive is a run warning: decode it or note it in
  `data-report.md` and widen that node's bar.
- Tests: `npm test` (fully green, no exceptions: AGENTS.md X1), `npm run typecheck`, `npm run build`.

## 5. Scenarios and the optimizer
- Team base scenarios: `framework/nousr/{elation-team,archer-team,herta-anaxa,phainon-team}.scenario.json` (+
  `optimizer/teams/herta-dhpt.scenario.json`). The optimizer applies each stage itself, so a new period needs NO new scenario.
- Per-node scenarios (for logs and single runs) are the base with `"enemies": { "stage": "<stage id>", "targeting": "highest-hp" }`;
  `framework/nousr/make-pf-as-scenarios.cjs` writes the PF / AS ones (edit its node ids). Run them all:
  `node framework/nousr/run.cjs [regex]` (`--check` compares with the stored results without overwriting).
- Optimizer (build once from `tools/nousr`: `node node_modules/vite/bin/vite.js build --config ../../framework/optimizer/vite.config.ts`),
  from `framework/optimizer`:
  ```
  node dist/optimize.js --starward <mode>-<group>-<floor> --no-optimize --json runs/starward-<id>-base.json   # current builds, seconds
  node dist/optimize.js --starward <mode>-<group>-<floor> --json runs/starward-<id>.json                      # full search, long
  node dist/optimize.js --recon basket --json runs/recon-<month>.json                                            # Relic Recon (when live)
  ```
- **Long-term basket (`optimizer/basket.json`, maintenance plan 2.2):** after the new period's Starward runs, put them in `live`
  (unfinished modes only) and move the period that just ended to `recent`, keeping the last one or two periods of each mode that
  remains (MoC, AS; no Pure Fiction). `--upgrade` / `--farm-plans` / `--set-ceiling` then price over it (`basket`; `current` = `live` only).
  Candidates: `DEFAULT_CANDIDATES` in `starward.ts` or `--candidates file:team,...`. **Ruan Mei / Bronya / original Silver Wolf
  (user, 2026-12-09):** added at MoC 1037 (job reset-moc-1037): Ruan Mei and Bronya each in Robin's slot of the Archer team and
  Sparkle's slot of the Phainon team, Ruan Mei in DHPT's slot of the Herta team. Silver Wolf (1006, reviewed 2026-12-09) is still
  out: her light cone (Before the Tutorial Mission Starts, 22000) has no equipment module, and her Skill's Weakness implant is not
  modelled (the kit stops the run on a stage whose enemies lack a team element); both first, then `silverwolf-team` and a review
  of the module. A new team with Dan Heng PT gets a `dhpt.technique_bondmate` kit variant (its values = the other members; a
  variant is also the run's leader, `leader.ts`). Write the advice into
  `playbook.md` (only modes not yet at full stars / Prismatic) and the ledger's open predictions (with the command), update
  CLAUDE.md "Live periods", and mark the previous period's advice SUPERSEDED in the same commit (review F-02); a change is only a
  recommendation when it passes the one decision rule and its gain exceeds the error bar (`objective.ts`). Starward and the value
  commands run only on modes not yet finished (decisions 2026-12-25 / 2.2).

## 6. In-game anchors (before trusting a period's numbers)
Per mode, one **full-fight recording** of a node with a team we simulate, plus its **results screen**. Write the prediction into
`framework/validation/ledger.md` "Open predictions" FIRST (with the command, e.g. the `--no-optimize` matrix row).
- **MoC:** the results screen's "Cycles Used: Cycle N" counts cycle BOUNDARIES crossed: NouSR cycle c -> game N = c - 1
  (ledger 42; `objective.ts gameCycles`). Compare N, and from the recording the AV/time of each wave clear and boss phase change.
- **PF:** the node's points from the results screen vs `stage.score.points`, and per wave (`parts`: wave 1 Ensemble, wave 2/3
  Boss) from the recording's score counter. PF 2028 is anchored on node 1 for Elation (recording I1, a clear AV turned into
  uncapped points: `objective.ts` `PF_ANCHORS`, 2026-12-09) and Herta / The Herta / Tribbie / Dan Heng PT (rec-0933, ledger 203);
  other PF teams and nodes have the nominal bar.
- **AS:** the node's points vs `stage.score` (`parts`: Boss HP, action value left) and when Steadfast Safeguard broke.
- Also: a boss's first two turns (pattern check), and one enemy HP bar read at a known moment if possible.

## 7. Record results
Ledger row: date, what, evidence (recording file name + timestamps), prediction (with command), observed, status ✅ / ❌.
Error bars: MoC in game cycles (e.g. "range 11-13"), PF / AS relative (+-5% until anchored); update `errorBar()` in
`optimizer/objective.ts` when an anchor narrows or widens one, citing the ledger row. The anchored bars also hold the anchor's
random-target spread (user 2026-12-09 (c)): after the new period's anchors exist, run
`node framework/validation/anchors/run.mjs --spread --write` and paste the `spread` literals `objective.test.ts` asks for
(`MOC_ANCHORS`, `AS_SPREADS`, `PF_ANCHORS`); the old period's spreads and node spreads go with its anchors. Every ❌ is investigated before building on it;
open guesses go to `framework/validation/assumptions.md`, engine readings to `tools/nousr/docs/in-game-checks.md`.

## 8. Close out the period that ended
- CLAUDE.md "Live periods": the old row out, the new one in; `playbook.md`: the ended mode's section out (a banked mode leaves it).
- `optimizer/basket.json`: the ended period's runs from `live` to `recent` (keep the last one or two per remaining mode; no PF).
- Scenarios: put the period id in new per-node scenario names (`-moc1037-n1`); rename or retire the old period's.
- Move the old period's run files to `optimizer/runs/<period>/`; the AS label (data group 3022 vs our 3023 files) at the next AS.
- A prediction row for the new plan; the new period's first anchor once a recording exists.

## Dry run (2026-12-05, current periods, commit 957e082)
`fetch.mjs --verify` / `--extra --verify`: downloaded files byte-identical to the local copies (ElationSkill, AvatarConfigLD,
ScoringGroup, MazeBuff, ScoringConfig, StrongChallengeEX_Talent_Ability); the LD merge rebuilds `.gamedata-merged` parse-identical.
`periods.mjs` reproduces every id in the build-stages stage list. `build-stages.mjs --check` and `stage-buffs.mjs --check`: all
checks pass and all 12 stage files + options.json are byte-identical to the committed ones.
