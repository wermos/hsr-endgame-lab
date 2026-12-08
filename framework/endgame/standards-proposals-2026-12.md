# Development standards: proposals that need the user's decision (2026-12)

Status: **DECIDED 2026-12-08 (user):** yes to S1, S3 (with other players' recorded clears as tests too), S5, S7, S8 (option b, an area
prefix), S9, S10, S11 and the CLAUDE.md / AGENTS.md split; S2 (CI) left out for now ("we can add it later"); S6 waits for a reset;
S13 kept for later; S4 and S12 were already done. Order of work: S1, S3, S7, S9, the split, then S5, S8, S10, S11. Proposed 2026-12-06. Written with the root [`AGENTS.md`](../../AGENTS.md), after a study of
how two related projects run their development:

- **NouSR** (upstream `smttyZ/nousr` at e3dcccc, our fork at fe8b6c0): `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`,
  `DESIGN.md`, `README.md`, `docs/` (agent ledger, agent briefs, proposals, in-game checks), `.github/` (CI, PR and issue
  templates), the test layout and the git log.
- **FiniteHSR** (`tools/FiniteHSR` at 6809346; no license, so only ideas are taken, in our own words): `AGENTS.md`,
  `.opencode/` (self-verification protocol, re-audit plan, audit command and skill), `verification/` (kit specs, golden
  traces, interaction checks, raw-audit findings), `tests/` (invariants, property, replays), `debug/lab/`,
  `TECH_DEBT.md`, `TODO.md`, `.github/workflows/ci.yml` and the git log.

Practices that cost nothing and fit what the user already agreed are **already in AGENTS.md** (source order, claim labels,
reproduce-before-fix, failing-set comparison, the test matrix, done checklist, id allocation for parallel work, and so on).
This file lists what needs a decision or real work. Each item: what they do, where, why it would help us, cost, and a
recommendation, labelled as AGENTS.md G2 asks.

---

## Proposals

### S1. One command for the whole gate `[Design · small]`
- **What they do.** FiniteHSR has `npm run ci` = type-check + full tests + every lab (`package.json` "scripts"); its CI runs
  exactly that. NouSR's CI (`.github/workflows/ci.yml`) runs typecheck, tests, build and a smoke run of the built CLI.
- **Why for us.** Our done-check (AGENTS.md §13) is six commands in two folders: NouSR `typecheck` / `test` / `build`, the
  framework bundles, the framework `node --test` files, `run.cjs --check`, and the two generator `--check`s. People skip
  steps when there are six. One script makes X1 / X7 / D4 checkable and its summary can go into the commit message.
- **Cost.** Small: one script (e.g. `framework/check.mjs`, steps selectable: `--fast` = typecheck + unit tests). Runtime =
  the suite + all scenarios (minutes).
- **Recommendation.** Yes. It is the cheapest change with the largest effect on review.

### S2. CI on GitHub `[Go-ahead]` (after the user publishes)
- **What they do.** Both run CI on push and pull requests (NouSR: `ci.yml` with submodules, Fribbels setup, a smoke run
  that checks the result JSON; FiniteHSR: `npm run ci`).
- **Why for us.** Nothing runs automatically today. NouSR's workflow triggers on pull requests and pushes to `main` only, so
  our branch `hsr-framework` never runs it.
- **Limits.** The datamine copies (`.gamedata*`, about 110 MB) and the account export are not in the repository, so CI cannot
  run the generator `--check`s or the account scenarios; the level-table regeneration test already skips itself without
  the data.
- **Cost.** Low for the fork (add `hsr-framework` to the `push` branches: one line in a workflow file). Parent repository:
  medium (checkout with submodules, build NouSR, run the framework's pure tests).
- **Recommendation.** Yes, once published: fork first, parent second. Until then S1 is the gate.

### S3. In-game anchors as executable checks `[Design · big]`
- **What they do.** FiniteHSR keeps each kit's expected behaviour as data (`verification/characters/<kit>/skill.json`,
  `eidolons.json`, `technique.json`): fixtures (a battle setup) and requirements, each a prose claim next to a machine
  assertion, with a provenance block (source dataset / wiki / manual / derived, a pointer into it, and a confidence of raw /
  interpreted / verified; `src/verification/Spec.ts`, `Requirement.ts`). A bridge turns every requirement into a test case
  so the test suite and the verifier cannot drift (`tests/verification/`). Known divergences are declared, not hidden:
  `src/verification/deviations.ts` reports PASS, GAP (encodes the game but the sim differs, documented, non-fatal),
  BLOCKED (missing feature), FAIL, and PROMOTE (a declared gap now passes: move it into the gate).
- **Why for us.** Our anchors (ledger rows 1, 19, 22, 32, 35, 36, 44, P19 ...) are prose. `run.cjs --check` compares a run with
  its **last stored result**, not with the **game**, so an engine change that moves an anchor away from the observed value
  passes silently unless someone rereads the ledger. Open misses (AS node 2 at −9.8%, Phainon MoC 1–2 cycles optimistic) are
  exactly FiniteHSR's GAP status, and a fix would show up as PROMOTE.
- **Shape.** `framework/validation/anchors/<id>.json`: ledger row, scenario (pinned export 2026-12-04T20-38-19, ledger 50),
  the quantity (clear cycle, AV of a wave clear, points, a hit's damage, a character-screen stat), the observed value, a
  tolerance, and a status (`pass` / `gap` with the reason). A runner (inside S1) prints PASS / GAP / FAIL / PROMOTE.
- **Cost.** Medium: a runner of about 150 lines and some 15 anchor files from existing ledger rows; runs locally only (needs
  the export).
- **Recommendation.** Yes. The strongest idea in FiniteHSR for a project whose goal is trust. It also feeds S4.

### S4. Error bars from the anchors `[Design · small]`
- **Today.** `framework/optimizer/objective.ts` `errorBar` picks a bar by matching the team name (`/phainon/i`,
  `/elation/i`); the AS bar is ±5% "validated", noted "ledger 45-48".
- **Effect.** Root commit a9b19fd records AS node 2 at sim 2,969 vs game 3,293 (−9.8%, open, AS9), outside ±5%; CLAUDE.md
  still says −3.7%. A team named differently gets the default bar.
- **Options.** (a) keep the code, fix the AS number by hand now; (b) bars as data keyed by team id and mode, each citing the
  anchors (S3) it comes from, with the code reading that file.
- **Recommendation.** Decide the AS bar now (widen it to cover −9.8% until AS9 is settled, or keep ±5% and flag node 2);
  move to (b) with S3.

### S5. One kit status table and a re-review cadence `[Design · small]`
- **What they do.** FiniteHSR keeps one re-audit plan (`.opencode/plans/ally-mechanics-reaudit.md`) with a row per kit
  (C01–C98) and a status legend (rechecked on a date / old pass that needs a recheck / pending), states that old checkmarks
  are not proof, and writes one evidence section per kit check in `verification/raw-audit/findings.md` (raw fields, probe,
  observed, root cause, fix, checks, what remains).
- **Why for us.** Our kit status is a sentence in CLAUDE.md "Current state" (already stale: Herta 1013 was reviewed on
  2026-12-06 but is not listed), with no record of which game data or kit commit each review covered.
- **Shape.** `framework/validation/kit-status.md`: kit, game data commit, kit commit reviewed, review file (or the
  assumptions section that holds it), mutation score, open IN-GAME CHECKs, anchors. Re-review a kit when the game version
  changes its text, when the kit is substantially rewritten, or when an anchor on it fails.
- **Cost.** Low (one table from existing reviews and assumptions sections).
- **Recommendation.** Yes.

### S6. A datamine audit at every reset `[Design · small]`
- **What they do.** FiniteHSR runs numbered audit passes and closes them in commits named by audit id ("close C31-C35").
- **Why for us.** We already did one (`framework/endgame/datamine-audit-2026-12.md`, ids A1-A5 / B1-B8 with impact and
  status), and it found real errors (SoftFrenzy read backwards, flat MonsterConfig values ignored). It is not in the runbook,
  so the next reset will not repeat it.
- **Shape.** A step in `new-reset.md` after generation: grep every fetched table against the generator, list referenced but
  missing files, run the period's scenarios and read every declared warning; write `datamine-audit-<yyyy-mm>.md` with ids;
  commits that close items name them.
- **Cost.** Low for the step; the audit itself is a few hours per reset.
- **Recommendation.** Yes.

### S7. A list of known failure classes to re-check `[Design · small]`
- **What they do.** FiniteHSR's protocol ends with bug classes that already happened and must be re-checked explicitly on
  every related change (`.opencode/plans/self-verification-protocol.md` §5).
- **Ours, from the ledger and the logs** (draft):
  1. Fribbels' own code overriding state we model (its Ashblazing finalizers replaced our stack count and gave NaN at 2 / 4
     enemies: NouSR ec33a75 and fe8b6c0, ledger 58).
  2. Stats shown by hand rounding instead of the game's truncation (ledger 8; again 2026-12-05).
  3. A period chosen by its name instead of its dates (AS 3022 vs 3023).
  4. A missing datamine file decoded as "nothing" (audit B1, ledger 51).
  5. A rule applied after an action that the data applies before it (period Punchline, ledger 55).
  6. Numbers reported from a stale engine or bundle (`runs/stale-engine-2026-12-05-0130/`).
  7. A prediction that left out the period's own effect (ledger 26).
  8. Ties in action order after advances (ledger 20, 23).
  9. An absolute local path written into a committed output (see C6 below).
- **Cost.** Low.
- **Recommendation.** Yes, as `framework/validation/failure-classes.md`, linked from AGENTS.md §13 and from the review
  brief (S10).

### S8. Commit message convention `[Design · small]`
- **What they do.** FiniteHSR uses Conventional Commits with the audit ids in the subject (`fix(engine): close C31-C35 ally
  mechanics gaps`, `chore(process): ...`) and bullet bodies. NouSR uses plain summary lines with bullet bodies that give
  test counts, mutations caught and the suite total (our style too).
- **Options.** (a) keep plain subjects, with the body fields AGENTS.md Gi6 lists; (b) add an area prefix
  (`engine:`, `kit(herta):`, `stages:`, `optimizer:`, `relics:`, `validation:`, `docs:`) so `git log --grep` finds an area
  across both repositories; (c) full Conventional Commits.
- **Recommendation.** (b): cheap, readable, and it does not change the body fields.

### S9. Agent briefs and an agent ledger `[Design · small]`
- **What they do.** NouSR keeps every subagent brief (`docs/agent-briefs/`) and one row per subagent run in
  `docs/agent-ledger.md` (model, job, tokens, minutes, errors found later in its work, mutations caught), with a per-model
  scorecard. FiniteHSR kept plans and per-kit reports as files and later deleted 546 stale ones (commit 54a94a3): plans
  rot unless they are pruned.
- **Why for us.** Our streams' briefs exist only in the conversation (the ownership table in `stage-sim-spec.md` is the
  one exception). "Errors found later" per job tells the lead how much review a kind of job needs.
- **Cost.** Briefs: near zero (save the text). Agent ledger: a row per run.
- **Recommendation.** Save briefs for multi-agent work in `framework/validation/briefs/`, archived when merged. The agent
  ledger only if the user wants the record; if so, keep just date, job, reviewer findings and mutations.

### S10. Skills for repeated procedures `[Go-ahead]`
- **What they do.** FiniteHSR wraps its verification protocol as an agent skill and a slash command
  (`.opencode/skill/mechanics-verification/SKILL.md`, `.opencode/command/audit-mechanics.md`) so every audit starts from
  the same rules and output format.
- **Why for us.** The independent kit review (AGENTS.md K5) is repeated for every kit and depends on the brief ("do not read
  the author's notes", the findings table of `review-herta-1013.md`).
- **Cost.** Low (`.claude/skills/kit-review/SKILL.md`). It changes agent configuration, so it needs a go-ahead.
- **Recommendation.** Yes for kit review. Not for new resets: the runbook is enough.

### S11. Sweep and invariant tests `[Design · small]`
- **What they do.** FiniteHSR has engine laws that must hold for every kit (`tests/invariants/`), seeded random teams
  against random enemies checking no NaN, no negative HP / energy / toughness, increasing event ids
  (`tests/property/random-battles.ts`), and replay tests (same seed, same event and state hash: `tests/replays/`).
- **Why for us.** NouSR is deterministic, so the analogue is a sweep: every registered kit in a few teams × every stage file,
  a short capped run, asserting no NaN, no negative HP or energy, log damage summing to the totals, the same result twice.
  The Ashblazing NaN at 2 / 4 enemies is the class it would have caught.
- **Cost.** Medium; suite time must stay bounded (cap cycles, sample teams).
- **Recommendation.** Yes, as one NouSR integration test file.

### S12. Provenance in optimizer outputs `[Design · small]`
- **Today.** Stage files, stage-buff options and level tables record their source commit and generator; NouSR result files
  record the generator. The optimizer's run files do not: `runs/starward-moc-1036-12.json` has no NouSR commit, export file
  or datamine commit, and `runs/upgrade-2026-12-06.json` records the export as an absolute path.
- **Effect.** A run cannot be matched to the engine it ran on, which is how stale numbers get reported (S7 item 6).
- **Options.** Add `{ nousr_commit, export (file name only), datamine_commit, options }` to every run file and log header.
- **Recommendation.** Yes (AGENTS.md V5).

### S13. A size budget for source files `[Design · small]`
- **What they do.** FiniteHSR tracks files over a size threshold as debt and refactors them only with verification in place
  (`TODO.md` stage 2, `TECH_DEBT.md` P3).
- **Ours.** `src/battle/battle.ts` 115 KB, `enemies.ts` 76 KB, `enemyMechanics.ts` 54 KB, `stages/interactions.mjs` 50 KB,
  `build-stages.mjs` 47 KB, `optimizer/starward.ts` 41 KB. Agents read such files in parts and reviewers miss context.
- **Options.** (a) no rule; (b) new code goes into new modules when a file is over ~40 KB, splits only when touched and
  only with `run.cjs --check` showing no diff; (c) split now. Splitting `battle.ts` also makes merges from upstream NouSR
  harder.
- **Recommendation.** (b).

### Considered and not recommended
- **A separate tech-debt file** (FiniteHSR `TECH_DEBT.md`): our open items already have homes (datamine audit, assumptions,
  test plan, DESIGN.md roadmap); another list would duplicate them (AGENTS.md B4).
- **A mechanics lab folder** (FiniteHSR `debug/lab/`): our unit tests with worked numbers do the same job.
- **Issue and PR templates** (NouSR `.github/`): useful only once other people contribute; NouSR's are the model then.

---

## CLAUDE.md and AGENTS.md: proposed split

CLAUDE.md stays the Claude-specific state and notes file; AGENTS.md holds the standards. Not rewritten here.

**Now covered by AGENTS.md** (CLAUDE.md can replace them with a one-line pointer):
- "The user wants trustworthy answers ..." → T1–T3.
- Layout's datamine and fetch details → D1–D7 (the full layout stays in `framework/README.md`).
- "Running things" and the file-editing pitfalls → §11.
- Working agreements: long-term maintainer → B2, B4; falsifiable predictions → V1, V2; independent review → K5; recordings
  → V6; max traces rule → K6; git rules → §9.

**Stays in CLAUDE.md:** the goal list; "Decisions so far"; "Current state"; account details (eidolons, buffed versions,
export pinning); the MoC Starward target; loadouts and rosters as decision variables; the targeting assumption; the Relic
Recon deadline; the AS period-id note. "Engine rulings from the user's recordings" are engine facts: they belong in NouSR
DESIGN.md (with a pointer from CLAUDE.md).

Proposed CLAUDE.md shape: a first line "Standards: AGENTS.md (binding)"; Goal; Current state (dated); Decisions (dated);
Account; Deadlines and open items. Target under 80 lines.

## Contradictions and stale statements found during the study

| # | Where | What | Suggested fix |
|---|---|---|---|
| C1 | `framework/endgame/stage-sim-spec.md` "Work streams" | "Don't commit (not a git repo)" | The project is a git repo; point to AGENTS.md §9 |
| C2 | `framework/endgame/new-reset.md` step 4 | "green except the known `levelTables` regeneration test" | Fully green since root 0a6bf9d (AGENTS.md X1) |
| C3 | CLAUDE.md "Current state" | Headed 2026-12-05 but holds 2026-12-06 items; the reviewed-kits list omits Herta (1013), reviewed in `review-herta-1013.md` | S5 table; date the heading |
| C4 | CLAUDE.md "Anchors"; `objective.ts` `errorBar` | AS node 2 given as −3.7% and AS ±5% "validated"; root a9b19fd records −9.8% (open, AS9) | S4 decision |
| C5 | `framework/README.md` "Validation status" | Cites FiniteHSR as dropped for its Phainon / The Herta results without CLAUDE.md's caveat that 6809346 changed both | Add the caveat or re-check |
| C6 | `framework/optimizer/runs/upgrade-2026-12-06.log` (line 7) and `.json` | Absolute path with the home folder committed (`upgrade.ts` writes `ctx.exportPath`) | Write the file name only; fix the two files (AGENTS.md Gi5, S12) |
| C7 | `framework/validation/ledger.md` | Rows out of order (8 after 14; 44, 43 after 36); P20–P27 have no "Made" date, so their cells sit one column left | Reorder by id without renumbering; fill the dates (AGENTS.md W2) |
| C8 | `tools/nousr/README.md` "Limits" | "Enemies never die", one MoC period: true for upstream, not for the fork's stage runs | Decide: leave upstream's README as is (easier upstream merges) or add a fork note at the top |
| C9 | `tools/nousr/.github/workflows/ci.yml` | Triggers on `main` and pull requests only; `hsr-framework` never runs | S2 |
