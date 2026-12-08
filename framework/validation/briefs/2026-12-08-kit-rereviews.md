# Brief: re-reviews of seven reviewed-stale kits (2026-12-08)

Sent by the lead to seven fresh general-purpose subagents (one per kit), in the background, each with its own disposable NouSR
worktree at `hsr-framework` 44664b2 (detached; `node_modules`, `vendor/hsr-optimizer` and the `.gamedata*` folders linked from the main
checkout, read only). Trigger: `framework/validation/kit-status.md` "Commits that touch how a multiplier or a turn is computed, not
covered by a review" (re-review rule 2; AGENTS.md T5). Paths below: `<wt>` = the reviewer's NouSR worktree, `<repo>` = the parent
worktree, `<scratch>` = a scratch folder of its own.

## Common part (sent to every reviewer)

> You are an independent reviewer of one Honkai: Star Rail kit in NouSR (a deterministic battle simulator). Follow the `kit-review`
> procedure in `<repo>/.claude/skills/kit-review/SKILL.md` exactly (read it first), plus `<repo>/AGENTS.md` sections 2 and 5 and
> `<repo>/framework/validation/failure-classes.md`. Model report: `<repo>/framework/validation/review-herta-1013.md`.
>
> Independence. Form your reading of the game from game text and data before you open the kit file. Until your findings table is
> written, do NOT read: any other `framework/validation/review-*.md` (besides the model), `ledger.md`, `assumptions.md`,
> `kit-status.md`, `test-plan.md`, `tools/nousr/docs/in-game-checks.md`, DESIGN.md passages about this kit, `framework/*-design.md`,
> or any commit message (use `git diff <a> <b> -- <file>`, never `git log` / `git show` with messages). After the table is written you
> may read the earlier review(s) named below, only to add a column-free note "new vs earlier review" per finding.
>
> This is a re-review: the whole kit at NouSR 44664b2, with extra care on the code changed since the last review (read those diffs
> as code). Also the engine primitives the kit calls for the changed behaviour (follow the calls into `src/battle/`, `src/timeline/`
> etc.).
>
> Where to work. NouSR worktree `<wt>` (detached at 44664b2; run `node tools/gamedata/kit-text.mjs`, `lc-text.mjs`, tests from
> there; Node: in PowerShell first `$env:Path += ";$env:APPDATA\fnm\aliases\default"`). Probes and mutations go in `<wt>` only
> (it is disposable; restore every mutation; never touch `node_modules`, `vendor` or `.gamedata*`, they are links to the main
> checkout). Long output to `<scratch>`. The user plays the game on this PC: run only your kit's test files, with
> `npx vitest --no-watch --maxWorkers=2 <files>`; never the full suite, never a build of the parent framework.
>
> Output: write `<repo>/framework/validation/review-<slug>-2026-12-08.md` (the skill's format; header names NouSR 44664b2 and data
> commit 957e082; findings table with Computed / read-from-code labels; mutations x/y; proposed IN-GAME CHECK text). Edit nothing
> else in either repository, commit nothing, no absolute home paths or personal data in the report.
>
> Final message (short, it is relayed): counts per severity; one line per High and Medium finding (what is wrong, the game-text /
> data key, the code file:line, the fix you would make and whether it is clear-cut); mutations x/y; probes run.

## Per kit

| Slug | Kit (id) | Files | Code changed since the last review (diff these) | Eidolons to cover | Earlier review(s), after the table |
|---|---|---|---|---|---|
| the-herta-1401 | The Herta (1401) | `src/kits/theHerta.ts` + `.test.ts`, `src/kernel/fribbels/theHerta.integration.test.ts` | 0be75d8, 2342571, 2811922 | E2 (account, CLAUDE.md) and each that changes a mechanic | `review-finitehsr-2026-12.md`, upstream review in DESIGN.md |
| phainon-1408 | Phainon (1408) | `src/kits/phainon.ts` + tests, `phainon.integration.test.ts` | 0be75d8, 8d536c4, a8b0162 | E1 (account, CLAUDE.md), E2 | `review-finitehsr-2026-12.md` |
| dhpt-1414 | Dan Heng • Permansor Terrae (1414) | `src/kits/danHengPT.ts` + tests, integration test; the battle-start action primitive | 8d536c4, 7c4ecb0, a8b0162, f0c36ee | account eidolon (sent prompt) and each that changes a mechanic | `review-inherited-kits-b-2026-12.md` |
| fuxuan-1208 | Fu Xuan (1208) | `src/kits/fuXuan.ts` + tests, integration test | 7c4ecb0 | account eidolon (sent prompt) and each that changes a mechanic | `review-inherited-kits-b-2026-12.md` |
| sw999-1506 | Silver Wolf LV.999 (1506) | `src/kits/silverWolfLv999.ts` + `.test.ts`, `silverWolfLv999Kills.test.ts`, integration test | a480049, 5998b5c, 41304d2 | account eidolon (sent prompt) and each that changes a mechanic | `review-sw-kill-turn.md`, `review-sw4-conductor.md`, `review-engine-2026-12-07.md` |
| rmc-8008 | Trailblazer (Remembrance) (8008) + Mem | `src/kits/trailblazerRemembrance.ts` + tests, integration test; `Battle.techniqueAffectsWave` / `techniqueAttack` | 3ff78f2, cc7dd72, 72bf06f | account eidolon (sent prompt) and each that changes a mechanic | `review-rmc-8008.md`, `review-n1-engine-fixes.md` |
| bronya-1101 | Bronya (1101) | `src/kits/bronya.ts` + `.test.ts`, `ruanMeiBronya.integration.test.ts` | ece214a, f0c36ee | account eidolon (sent prompt) and each that changes a mechanic | `review-ruanmei-bronya-2026-12.md` |

Outcome: seven review files (1 High, 10 Medium, 46 Low, 19 Info; the changed code matched the data in every kit), merged by the lead
with no engine change; open findings in `assumptions.md` "Kit re-reviews 2026-12-08"; one row per reviewer in `agent-ledger.md`; the
ledger row of the re-reviews.
