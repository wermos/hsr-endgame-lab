# AGENTS.md: development standards for hsr-endgame-lab

These rules apply to anyone who changes this repository, agents and humans alike. Each rule has an id so a review can cite
it ("violates D3"), and a one-line **why**. Deeper material is linked, not repeated.

**Reading order.** This file, then [`CLAUDE.md`](CLAUDE.md) (current state, the user's decisions, account details), then
[`framework/README.md`](framework/README.md) (layout, how to run everything). Engine work also needs
[`tools/nousr/CONTRIBUTING.md`](tools/nousr/CONTRIBUTING.md) and [`tools/nousr/DESIGN.md`](tools/nousr/DESIGN.md). A new
endgame period follows [`framework/endgame/new-reset.md`](framework/endgame/new-reset.md).

**What the project is.** Team and build decisions for the user's own Honkai: Star Rail account in Memory of Chaos, Pure
Fiction and Apocalyptic Shadow: fights simulated on the real stages with the account's relics, checked against the user's
in-game recordings. It will be reused for many resets, so it must stay simple, modular and data-driven.

---

## 1. Decisions

- **G1. The user decides** what the system models, every approximation, file formats and schemas, public interfaces, new
  dependencies, error bars, and what is recommended. Agents do transcription, tests, plumbing and bug fixes. Standing
  delegation (user 2026-12-11 / 12-19, `framework/validation/decisions.md`): behaviour the game data shows is built faithfully
  without asking, and a fix that both the datamine and the recordings back is built without asking; a reading the data is
  silent on, or that a recording contradicts, still goes to the user.
  *Why: a number is only trustworthy if every modelling choice behind it was made in the open.*
- **G2. Ask with a label:** `[Design · big]`, `[Design · small]`, `[Go-ahead]`, `[In-game]` or `[FYI]`. A design question
  shows **Today** (current code or behaviour), **Effect** (what goes wrong, with a worked number), **Options** (one line each
  on what it does to results) and a **Recommendation**. *Why: permission requests and design questions must not look alike,
  and the user decides fastest from cause and effect (format from NouSR's CONTRIBUTING.md).*
- **G3. Decisions are records.** A decision the user makes or delegates is written where it applies (`[D]` items in
  `framework/endgame/stage-sim-spec.md`, a dated `[D, user date]` note in the code header, `framework/validation/decisions.md` (append-only; CLAUDE.md lists those in force),
  NouSR DESIGN.md tables for engine rules) and is never edited away: a reversal is a new dated entry. *Why: a later reader
  must be able to see why a number is what it is.*
- **G4. Stay in scope.** Change only what the task needs; no drive-by refactors or reformatting of neighbouring code;
  remove imports and helpers your own change orphaned. *Why: small diffs are reviewable, and unrelated churn hides errors.*

## 2. Trust model

- **T1. Source order.** When sources disagree, the higher one wins:
  1. the user's in-game observation (recording, screenshot, results screen), recorded as a ledger row;
  2. game data at the pinned datamine commit: kit text (`kit-text.mjs`, `lc-text.mjs`), tables and ability configs (`fetch.mjs`);
  3. Fribbels' kernel at its pinned commit (damage formulas, stat pipeline);
  4. our documented readings: `IN-GAME CHECK` notes, `[D]` decisions, the assumptions register;
  5. community sources (wikis, KQM, Prydwen, calculators): cross-checks only, cited with a link;
  6. memory: never on its own.

  FiniteHSR and StarRailSim are outside cross-checks, never sources. *Why: every number must trace to the game, the
  datamine, Fribbels or an observation (CLAUDE.md).*
- **T2. Never resolve a conflict silently.** Find the exact text or data row, the code and the test; follow the higher
  source; record any deliberate divergence (kit header plus `framework/validation/assumptions.md`, or DESIGN.md "Known
  approximations"). Where we differ from Fribbels, the kit header says which reading it follows. *Why: a quiet choice
  becomes an untraceable error.*
- **T3. Label every claim** given to the user or written in a doc: **Computed** (with the command), **Observed** (ledger
  row), **Searched** (link) or **Recalled** (memory, flagged as unchecked). *Why: the user acts on claims, so each must be
  checkable (NouSR's AGENTS.md rule 5, plus Observed for our ledger).*
- **T4. Refuse rather than approximate.** A mechanic the engine cannot model produces a named run warning
  (`stage-not-modelled`, `levels-not-modelled`, `modelled: false`) or an error; never a silent default, a "tolerant"
  fallback or an empty result. *Why: nobody may get a confidently wrong number.*
- **T5. Evidence covers the commit it was made on.** A review, anchor, green run or checkmark does not carry over to
  changed code or data; re-check what the change touches. *Why: old checkmarks are how regressions get through.*

## 3. Layout and module boundaries

| Area | Path | Owns | May use |
|---|---|---|---|
| Engine (our NouSR fork) | `tools/nousr/src/` | timeline, battle, kits, equipment, modes, periods, stage reader, result format | Fribbels only through `src/kernel/fribbels/` |
| Generators | `tools/nousr/tools/gamedata/` | `fetch.mjs`, text dumps, `stages/*`, `stage-buffs.mjs`, `level-tables.mjs` | the datamine copies `.gamedata*` (git-ignored) |
| Generated data | `tools/nousr/data/stages/`, `data/stage-buffs/options.json`, `data/levels/` | nothing by hand | written by the generators only |
| Framework | `framework/` | scenarios and results, optimizer, relic tools, validation records, endgame research | NouSR through its CLI (`dist/cli.js`) or a bundle built by the framework's `vite.config.ts` |
| Reference | `tools/FiniteHSR/` | nothing | read only (no license) |
| Account | `archive_output-*.json` (root) | the user's exports | read by the loaders; never committed |

- **B1. Dependencies point one way:** framework → NouSR → Fribbels. NouSR code never imports framework code (comments
  citing framework records are fine); only `src/kernel/fribbels/` imports Fribbels. *Why: the engine stays usable and
  testable on its own, and a kernel bump has one point of contact.*
- **B2. Period content is data.** Stages, period parameters, Cacophony / Finality's Axiom options, boss phases and enemy
  mechanics are generated from the datamine onto generic primitives (`src/stage/interactions.ts`,
  `src/modes/stageEffects.ts`, DESIGN.md "Stages"). New code only for a mechanic no primitive can express: a small, tested
  primitive documented in DESIGN.md; MoC period rules are modules in `src/periods/` behind the registry. *Why: a reset
  must be a data change (user, 2026-12-05).*
- **B3. No id branches in shared code.** Engine, primitives and modes never test a character, enemy or stage id
  (`if (id === '1015')`). Kit behaviour lives in the kit file; enemy and stage values live in data. *Why: id branches
  are invisible to the data pipeline and break at the next reset.*
- **B4. One place per fact, one tool per job.** Stage-level data lives in the stage file; error bars in
  `framework/optimizer/objective.ts` `errorBar`; the game's display rule in `framework/relics/show.mjs` / `predict.ts`;
  datamine downloads in `fetch.mjs`. Extend the existing tool rather than add a parallel one; a superseded tool moves to
  `framework/archive/` with a row in its README. *Why: duplicates drift apart and nobody knows which is right.*
- **B5. Fork hygiene.** Additions to NouSR's own docs are marked "(local fork, date)"; upstream's public files describe
  upstream behaviour unless the change is ours to make. The Fribbels pin (`vendor/hsr-optimizer`) and the datamine commit
  change only by a user decision, in their own commit (see D7). *Why: a pin bump moves every number at once.*

## 4. Data pipeline

- **D1. One fetch path.** Datamine files come only from `node tools/gamedata/fetch.mjs` at the pinned commit (CLAUDE.md);
  no hand-copied tables or other mirrors. When a rule "should be in the data", fetch the table (`--extra`) and read it.
  *Why: every input is reproducible from one commit.*
- **D2. Fail loudly on missing data.** A missing referenced file, an unresolved field or an unknown id throws or emits a
  named warning; nothing is decoded as "absent means none" unless the datamine itself omits zero values (and the code says
  so). *Why: missing data read as nothing produced wrong stages before (datamine audit B1, ledger 51).*
- **D3. Never hand-edit generated files** (`data/stages/*.json`, `data/stage-buffs/options.json`, `data/levels/*`,
  `framework/nousr/*.result.json`, `framework/optimizer/runs/*`). Change the generator or its hand-read inputs
  (`rotations.mjs`, `interactions.mjs`, `traits.mjs`, `data/stage-buffs/effects.json`) and regenerate. *Why: a hand edit
  is lost at the next run and cannot be traced to a source.*
- **D4. Generators are deterministic and self-checking.** `build-stages.mjs --check` and `stage-buffs.mjs --check` pass;
  regenerating at the same commit gives byte-identical files. *Why: a diff in generated data must always mean a change in
  source or code.*
- **D5. Every hand-read value cites its source** (datamine file and key, or ability and parameter index) and its
  confidence (`decoded`, `inferred`, `partial`, `auto`, `none`, as in the stage files). *Why: hand reading is where
  errors enter; the citation makes them checkable.*
- **D6. Obfuscated field names** are kept in one place in the generator, with a comment naming the table. *Why: a new
  game version renames them (new-reset.md step 1.3).*
- **D7. Pin bumps are their own commit:** rerun every generator `--check`, the suite and `run.cjs --check`; explain the
  result diff; add a ledger row. *Why: the change in numbers must be attributable to the bump alone.*

## 5. Kits, light cones, relic sets, periods

Follow [`tools/nousr/CONTRIBUTING.md`](tools/nousr/CONTRIBUTING.md) "How to add a kit"; these rules add to it.

- **K1. Transcribe from the game's own text** (`kit-text.mjs <id> [--version N]`, `lc-text.mjs`), never from memory or
  wikis; keep the dump a kit cites (`framework/kit-text-<id>.txt`). *Why: T1.*
- **K2. Header comment:** sources (game id, command, Fribbels file), each ability and what the kit does, every reading,
  an `IN-GAME CHECK` note for each reading the text does not settle, and a `NOT MODELLED` list. Each `IN-GAME CHECK` also
  goes to `framework/validation/assumptions.md` (with an id) and, for engine readings, `tools/nousr/docs/in-game-checks.md`.
  *Why: a reader must know what a number includes and what is a guess.*
- **K3. Fribbels parity:** a real-kernel integration test (`src/kernel/fribbels/<name>.integration.test.ts`) shows a single
  action equals Fribbels' own number; every deliberate difference is named and tested. *Why: the kernel is our damage
  source of truth.*
- **K4. Register only when done** (`KITS`, `EQUIPMENT`, `PERIODS`): tested, mutation-checked, header complete. *Why: a
  registered kit is usable by every scenario and the optimizer.*
- **K5. Independent review for every new kit** (and for a substantial rewrite): a fresh agent gets only the game text,
  data and code, not the author's notes, and writes `framework/validation/review-<kit>.md` (model:
  `review-herta-1013.md`: sources, a findings table with game text / code / verdict / severity / IN-GAME CHECK). Each
  finding is fixed with a test or recorded as an assumption; the result gets a ledger row. The procedure is the `kit-review`
  skill (`.claude/skills/kit-review/SKILL.md`, standards S10). *Why: the author's reading
  anchors the author's tests.*
- **K6. Account settings are inputs, not code:** buffed versions via `ability_version`, eidolons and light cones from the
  export, and every scenario member `"levels": "max"` (max traces rule, user 2026-12-04). *Why: one account, one truth.*

## 6. Testing

- **X1. Fully green.** `npm test`, `npm run typecheck` and `npm run build` in `tools/nousr`, and the framework's
  `node --test` files (`framework/optimizer/*.test.ts`, `framework/relics/*.test.ts`) pass. No "known failures"; a skip
  needs a reason in the test (e.g. the data folder is absent). *Why: a tolerated failure hides the next one.*
  **One command runs the whole gate: `node framework/check.mjs`** (`--fast` = typecheck + all tests; `--no-build` while a
  detached optimizer run is going; `--list` for the steps). Paste its final "Gate" line into the commit message (standards S1).
- **X2. Compare the failing set, not the count.** If anything fails, list failing test names before and after your
  change; a different failure under the same total is a regression. *Why: counts mask swaps.*
- **X3. Flakiness:** integration tests can time out when several full suites run at once. Rerun the failing file alone:
  passing alone = load (say so in the report), failing alone = real. Never raise a timeout, add a retry, or delete or
  weaken a test to get green. *Why: a flaky test must be diagnosed, not muted.*
- **X4. Reproduce before fixing.** A bug fix starts with a test or probe that fails on the current code; it fails on the
  old code and passes on the new (state both in the report). *Why: a fix nobody saw fail may fix nothing.*
- **X5. Mutation-check new tests:** break the code on purpose (a multiplier, a flipped condition, a dropped handler, an
  off-by-one turn count, a swapped event order), confirm a test fails, restore. Report "mutations caught x/y" in the
  commit; each survivor is either equivalent (say why) or gets a test. *Why: a test that survives a breakage tests
  nothing.*
- **X6. A good test** asserts a specific value, event or order, with the worked number in a comment derived from game text
  or data, not from the code's own output. Unit tests use the fake kernel; integration tests the real one. *Why:
  expected values computed by the code under test are tautologies (Herta review, ledger 58).*
- **X7. Test levels and when to run them:**
  unit (`src/**/*.test.ts`) on every change; integration (`*.integration.test.ts`, real Fribbels) for kits and pricing;
  scenario regression (`node framework/nousr/run.cjs --check`) for any engine, data or export change; generator checks
  (`--check`) for any generator or datamine change. A behaviour-preserving refactor shows no diff in the last two.
  In-game anchors (`node framework/validation/anchors/run.mjs`, gate step `anchors`, standards S3) for any engine, data or
  export change: a FAIL blocks; a PROMOTE moves the anchor to `pass` with a ledger row.
  *Why: each level catches what the others cannot.*
- **X8. Cover the matrix** for a kit or mechanic change (every row that can apply): E0, the account's eidolon and each
  eidolon that changes the mechanic; 1, 3 and 5 enemies on the generic profile and one real stage with waves, deaths and a
  phase change; state enter, refresh, exit, and a wave change while it is active; empty, full and overflowing resources;
  advance, delay, extra turn, out-of-turn Ultimate; summon and memosprite lifecycle; the natural partners in
  `framework/teams.json`. *Why: a single happy path is not evidence (FiniteHSR's self-verification matrix, adapted).*
- **X9. Determinism:** the same inputs give the same result file; no randomness, wall-clock or unordered iteration in
  results. *Why: `run.cjs --check` and every anchor depend on it.*

## 7. Validation and advice

- **V1. Prediction before advice.** Before recommending an action, write a falsifiable prediction the user can check in
  game into `framework/validation/ledger.md` "Open predictions": id, date made, the predicted value(s), and the command
  that produced it. It is not edited after the user looks. *Why: a prediction adjusted after the fact proves nothing.*
- **V2. Close the loop.** Fill in the observed value, move the row to the table with ✅ or ❌, and investigate every ❌ to
  a root cause before building on that part. A ledger row that compares the sim with the game gets an anchor file
  (`framework/validation/anchors/README.md`), or says why not. Open guesses go to `assumptions.md` (id, assumption, why, impact, how to
  check); engine readings to `tools/nousr/docs/in-game-checks.md`. *Why: unexplained misses compound.*
- **V3. Benefit check before any recommendation.** Every recommended move passes `framework/optimizer/robust.ts` (gain
  positive at every enemy HP scale, mean at least 1%) and `objective.ts` `verdict` (gain larger than the widest error bar
  of the teams it touches); anything else is reported as "within error bars (no recommendation)". *Why: user,
  2026-12-05: "it doesn't make sense to recommend things without checking that they are benefitting me".*
- **V4. Error bars come from anchors.** `errorBar` changes only with a ledger row that it cites; a mode or team without
  an anchor keeps a nominal bar flagged unvalidated. A bar must contain the `gap_bound` of every anchor it cites. *Why: the bar decides what counts as a recommendation.*
- **V5. Results carry provenance:** NouSR commit, export file, datamine commit, and the options used (scorer such as
  `--pf-score`, targeting). Runs made on an engine or data state that has since changed are labelled PROVISIONAL or moved
  to a stale folder with a README (model: `optimizer/runs/stale-engine-2026-12-05-0130/`). *Why: a number without its
  inputs cannot be reproduced or retired.*
- **V6. In-game requests** give exact steps, what to record, and which prediction or assumption they settle
  (`framework/validation/test-plan.md`); ask for short recordings, the user is happy to record. *Why: the check must
  measure the thing predicted.*
- **V7. Score a recording before learning from it; a fix is validated only by a recording it was not fitted on** (user,
  2026-12-19). Recordings are split whole, never into parts. (a) A new recording is first a test: before any model change
  from it, score the current engine on it (anchors, hit-by-hit prices) and record that number as its held-out result in
  `framework/validation/recordings.md`; only then may it feed fixes, and it joins the learning set. (b) Every fix cites the
  recordings it was fitted on (its ledger row; the registry's "fed" column). (c) A fix is "fitted, not validated" until a
  recording it was not fitted on agrees with it; hits from the same recording (a later cast, the other half) are a
  consistency check, not validation. (d) Anchors on a recording that fed a fix to what the anchor measures are in-sample:
  say so where their bar is quoted. *Why: a fix checked on the recording it came from grades its own homework; parts of
  one recording share gear, buffs, play and enemy state, so they are not independent.*

## 8. Reporting to the user

- **R1. Game display rule:** character and relic stats go through `framework/relics/show.mjs` / `predict.ts`
  (percentages truncated to one decimal, flat stats floored); never round by hand. A new kind of number gets a helper
  there. *Why: the game truncates (ledger 8), and a hand-rounded lookup
  showed the user wrong values again on 2026-12-05.*
- **R2. Status on every result:** VALIDATED (anchored, ledger row), UNVALIDATED (nominal bar) or PROVISIONAL (inputs
  still changing), with the error-bar range. *Why: the user must know how much to trust each line.*
- **R3. Use the game's units:** MoC "Cycles Used" = NouSR cycle − 1 (ledger 42); PF points name the scorer
  (capped / expected / uncapped). *Why: comparable with the results screen.*
- **R4. Lead with the decision,** then the range, what was not modelled or not checked, and links to the
  recommendations file and run logs. *Why: the user acts on the first line.*
- **R5. Name relics in full:** never a bare uid; give uid, set, slot, main stat, substats, level and current wearer, as
  `node framework/relics/show.mjs <uid>` prints them (user, 2026-12-06), in test plans, recommendations and outputs. *Why:
  the user finds the piece in game by its description, not its uid.*

## 9. Git

- **Gi1. Commit at logical checkpoints, one topic per commit;** a docs-only commit touches no code. Agents commit only
  when the user or the lead session asks (subagents leave changes in the working tree); nobody pushes (the user
  publishes). *Why: reviewable history, and the user controls what leaves the machine.*
- **Gi2. NouSR first.** Commit in `tools/nousr` (branch `hsr-framework`, never upstream `main`), then the parent commit
  that records the new pointer; the parent message names the NouSR commit. Leave the fork's remotes alone. *Why: a parent
  commit must never point at a NouSR commit that does not exist.*
- **Gi3. FiniteHSR is a pointer only:** update with `git -C tools/FiniteHSR pull` and a pointer commit; never copy its
  code or text; adopt ideas in our own words. *Why: it has no license.*
- **Gi4. Never commit** exports (`archive_output-*.json`), datamine copies (`.gamedata*`), builds (`dist/`),
  `node_modules/`, local settings or scratch files; check `git status` before committing. *Why: personal data and
  regenerable bulk.*
- **Gi5. No absolute paths or personal details** (home folder, user name, UID) in committed files; outputs record
  repo-relative paths. Check: `git grep -nI -E "C:[\\/]+[U]sers|[A]ppData"` is empty (the brackets keep this line
  from matching itself). *Why: the repository will be public.*
- **Gi6. Commit message:** a summary line starting with an area prefix (user, 2026-12-08, standards S8): `engine:`,
  `kit(<name>):`, `stages:`, `data:`, `optimizer:`, `relics:`, `validation:`, `runs:`, `tooling:`, `docs:`, or
  `merge(<branch>):`, so `git log --grep "^kit(herta)"` finds an area across both repositories; a body with what
  changed and why, ledger / assumption / audit ids, tests added, "Mutations x/y", the suite count, and the NouSR commit for a parent commit; then the attribution trailer the
  session specifies. *Why: the log is the project's changelog (NouSR's own commits are the model).*
- **Gi7. History is a record:** rewrite it (amend, rebase, force) only on the user's repos and with author / committer dates
  kept (user 2026-12-05); pushed history only on the user's request. `git diff --check` is clean before a commit. *Why:
  history is a record; whitespace and conflict markers slip in on this machine (M5).*

## 10. Parallel work

- **W1. One worktree and branch per agent** (both repositories if it changes NouSR), and a brief that lists the files it
  owns and the files it only reads; no two agents own the same file (model: the "Work streams" table in
  `stage-sim-spec.md`). *Why: parallel edits to one file merge badly and silently.*
- **W2. Shared ids are allocated, not guessed.** Ledger rows, prediction ids, assumption ids and audit ids are given to
  each agent as a range in its brief, or written as `#?` and numbered by the lead at merge. Existing ids are never
  renumbered (they are cited elsewhere); rows stay in id order. *Why: parallel streams left the ledger out of order (row
  8 after 14, rows 44 and 43 after 36).*
- **W3. Regenerate after merging.** Resolve conflicts in sources, never in generated files; then rerun the generators,
  `npm run build`, the framework bundles and `run.cjs`, and commit the regenerated files. *Why: a hand-merged generated
  file matches no source.*
- **W4. Rebuild before running.** Framework bundles and `dist/cli.js` are rebuilt from the merged NouSR before any run
  whose numbers are reported. *Why: a run on a stale bundle reports the old engine.*
- **W5. The lead verifies each merge:** full suite (X1/X2), `run.cjs --check` with every diff explained, and a review for
  sprawl (parallel tools, duplicated helpers, new id branches). *Why: agents' output is reviewed before it is trusted.*
- **W6. Worktree setup:** install dependencies in the worktree (`npm ci`, `npm run setup`). If you link `node_modules` or
  `vendor` by a junction instead, remove the junction itself (`cmd /c rmdir <link>`) before removing the worktree.
  *Why: a recursive delete through a junction deletes the original.*

- **W7. State lives on disk, not in the chat.** The lead's in-flight plan, running jobs (PIDs, agent ids, worktrees),
  merge order, open questions and run scripts / outputs go to `.work/` (git-ignored, local: `STATUS.md` first, its "Now"
  under 100 lines, progress lines appended to `log/<yyyy-mm>.md`; then `brief-common.md`, `scripts/`, `runs-out/`), updated at
  every step; agents keep `STATUS-<job>.md` in their worktree and
  send run outputs to `.work/runs-out/<job>/`. Never only the conversation or the OS temp scratchpad. Findings and
  decisions still go to the committed records (§14). *Why: the user's rule (2026-12-08): context is compacted and the temp
  scratchpad can be wiped by a reboot; whatever is only in the chat is lost.*

## 11. This machine (Windows)

- **M0.** Shell: the **PowerShell** tool (Windows PowerShell 5.1) by default for every command; the Bash tool (Git Bash) only to
  run an existing `.sh` script. New scripts are `.ps1` or Node / Python. *Why: the user, 2026-12-13: we are on Windows; Git Bash
  mangles paths and backslashes (M3) and is not what the user runs.*
- **M1.** Node 26 from fnm: in tool shells first `$env:Path += ";$env:APPDATA\fnm\aliases\default"`.
- **M2.** Edit files with the Edit / Write tools or Python, never PowerShell 5.1 `Get-Content` / `Set-Content`. *Why: they
  read UTF-8 as ANSI and write a BOM (it garbled a U+FEFF in `load.ts` once).*
- **M3.** The Bash tool turns a doubled backslash into one inside heredocs: build backslashes with `chr(92)` in Python.
- **M4.** The project path has spaces: quote paths in shells; in code use `path.join` / `path.relative`, never string
  concatenation with `\`.
- **M5.** Line endings are LF everywhere, and `core.autocrlf` is false (the user, 2026-12-08), so Git no longer converts:
  what is on disk is committed. Python on Windows writes CRLF in text mode: open files with `newline='\n'` (read with
  `newline=''` to keep what is there). Before committing, `git diff --stat` must show only the lines you meant (a whole file
  changed means CRLF) and `git diff --check` must be clean. *Why: CRLF written by an edit script turned 3-line changes into
  whole-file diffs.*
- **M6.** Long runs (the optimizer: tens of minutes on all cores) print their cost first and run in the background.

## 12. A new endgame period

Follow [`framework/endgame/new-reset.md`](framework/endgame/new-reset.md) step by step; do not improvise. When a step
changes, update the runbook in the same commit and redo its "Dry run" section. Pick a period by its dates, not its name
(AS 3022 / 3023).

## 13. Definition of done

A change is done when every applicable box holds; anything not checked is said plainly in the report, never presented
as verified.

- [ ] The expected behaviour was written from game text / data before the code was read or changed (T1, K1).
- [ ] For a bug: a test failed before the fix and passes after (X4).
- [ ] The failure classes in `framework/validation/failure-classes.md` that touch this area were re-checked (S7).
- [ ] New tests are mutation-checked; "x/y caught" is in the commit (X5).
- [ ] `node framework/check.mjs` passes (NouSR typecheck / tests / build, the framework bundles and `node --test` files, the
      generator `--check`s, `run.cjs --check`), or each failing step is explained; failing sets
      compared if anything failed (X1, X2).
- [ ] Generators `--check` and `run.cjs --check` show no diff, or every diff is explained (D4, X7).
- [ ] Headers, `IN-GAME CHECK`s, `NOT MODELLED`, assumptions, ledger rows and docs (DESIGN.md "local fork" sections,
      framework README, runbook) are updated (K2, V2).
- [ ] New kit: independent review done and its findings resolved (K5).
- [ ] Advice: prediction written first, benefit check passed, status label and range given (V1, V3, R2).
- [ ] No generated file hand-edited, no absolute path or personal data, nothing ignored committed (D3, Gi4, Gi5).
- [ ] Commits in NouSR-first order with the message fields of Gi6 (when committing was asked for).

## 14. Where records go

| Record | File |
|---|---|
| In-game checks done, anchors, second-implementation checks | `framework/validation/ledger.md` (table) |
| Predictions waiting for the user | `framework/validation/ledger.md` "Open predictions" |
| Recordings: held-out result, the fixes each fed, validated vs fitted (V7) | `framework/validation/recordings.md` |
| Game-vs-sim differences found but not built (for later analysis) | `framework/validation/fixes-pending-<yyyy-mm>.md` |
| Open guesses and kit readings (ids S1, AR1, ...) | `framework/validation/assumptions.md` |
| Engine readings the text does not settle | `tools/nousr/docs/in-game-checks.md` |
| What the user still has to play / record | `framework/validation/test-plan.md` (done: `completed-tests.md`) |
| Independent kit reviews | `framework/validation/review-<kit>.md` |
| Kit status: review covered, changes since, open checks, anchors (standards S5) | `framework/validation/kit-status.md` |
| Kinds of mistakes to re-check | `framework/validation/failure-classes.md` (ids F1, ...) |
| Subagent briefs and the agent ledger | `framework/validation/briefs/` (`agent-ledger.md`) |
| Engine design, primitives, approximations | `tools/nousr/DESIGN.md` ("local fork" sections) |
| Stage / optimizer decisions | `framework/endgame/stage-sim-spec.md` (`[D]` items) |
| Datamine audits | `framework/endgame/datamine-audit-<yyyy-mm>.md` (ids A1, B2, ...) |
| Advice given | `playbook.md` (what to field and level, live unfinished modes only), from run files in `framework/optimizer/runs/` (`starward-*`, `upgrade-*`, `farm-plans-*`, `set-ceiling-*`), with predictions in the ledger |
| In-flight work: plan, running jobs, agent ids, merge order, run scripts and outputs (local, git-ignored) | `.work/STATUS.md` ("Now", under 100 lines) and `.work/log/<yyyy-mm>.md` (the dated log) (W7) |
| The user's dated decisions (append-only) | `framework/validation/decisions.md` |
| Pins, live periods, trust summary, decisions in force, account, open items | `CLAUDE.md` (lean; the gate's `docs` step checks it) |
| Superseded tools and outputs | `framework/archive/` (with a README row) |
