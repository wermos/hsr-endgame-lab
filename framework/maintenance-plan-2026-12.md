# Speed and maintainability plan (2026-12-25)

What this is: the plan for keeping the framework fast, simple and easy to extend over many resets. It draws on three read-only
reviews made on 2026-12-25 (optimizer, NouSR engine, docs and process; kept locally in `.work/runs-out/maint-review/`) and on the
third speed pass measured the same day.

How to read it:
- **Done today**: where the time goes, the exact speed-ups now in the code with their proof, and what was tried and dropped.
- **Decisions for the user**: each one changes results, a standard or an interface. Every decision lists options and a
  recommendation.
- **Roadmap**: exact work (output-identical) in the order I would do it. None of it needs a decision.
- **House rules**: what keeps the codebase from growing back into the same problems.

---

## 1. Done today: third speed pass

### 1.1 What the time goes to

A Starward MoC 1037 run plays **35,150 seeded battles** (the "attempts"):

| Step | Seeds | Share of wall time |
|---|---|---|
| (0b) setting check | 1,100 | 2% |
| (2) per-team searches and setting re-check | 650 | 11% |
| (4) final pass | 24,100 | 62% |
| (5) benefit check | 9,300 | 22% |

The final pass waits more than it computes:
- During it, the 16 workers were each about 40% busy and the main thread was idle.
- Each slot's look is at most 4 candidates, and in MoC each is a single 50-seed task.
- The pool splits those tasks over the free workers. But each part re-warms its worker's kernel memo, so splitting costs real CPU,
  and the next look waits for the slowest part.

Wall time for the same work swings a lot across the day: 1,743 s at 13:41 and 2,538 s at 22:03, both on an idle machine. So only
back-to-back runs can be compared.

The levers that remain:
- **cheaper battles and cheaper warm-ups**: the engine's exact items (3.1), and D4a (2.4) for teams with Dan Heng PT or Sunday;
- **fewer battles**: a decision (2.11);
- **battles not replayed**: a sim cache that survives optimizer edits (3.1).

### 1.2 Kept (exact, output-identical)

| Item | Where | What it does |
|---|---|---|
| One-sort bootstrap | `attempts.ts` `pairedBankedGain` | Sorts each node's values once and walks them with draw counts. It uses the same random draws as before, so the result is bit-identical (a test over 40 random cases checks this). The time per call falls from 326 ms to 17.5 ms. This was main-thread time between two pool batches, during which the workers waited. |
| Batched setting re-check | `starward.ts` step (2) | One `chanceChecks` call over every group instead of one call per group. |
| Value-engine weights at once | `value.ts` | Proxy weights for every (mode, scale) are asked at once and then averaged in the same order. |
| Search hygiene | `value.ts` | Two raw NUL bytes were replaced with `\u0000`. Before this, grep and ripgrep treated the file as binary and found nothing after line 544. |
| Optimizer typecheck in the gate | `check.mjs` | The optimizer's own `tsconfig` now runs in the gate's typecheck step. Until now, its type errors only showed up at run time. |
| Step clock | `starward.ts` | Starward prints "time by step" (wall time and seeds per step) and writes `steps` to the JSON. |

Proof (perf-2026-12.md 0.4): the old and new bundles ran the same Starward MoC 1037 command, and the logs and JSON were compared
with timing keys dropped (`.work/scripts/perf3/cmp-run.mjs`). Result: **identical** recommendations, moves, chances and JSON. Only
the sim counter differs by a few, which it also does between two runs of the same bundle.

Timing: the kept items save main-thread time (a few minutes per run from the bootstrap), but that is smaller than the day's
timing noise, so no clean before/after number exists.

### 1.3 Tried, not kept

Two attempts to keep the workers busier. Both gave identical output, and both were slower:

| Variant | Final pass | Why it lost |
|---|---|---|
| Prefetch: all slots' candidates against the start build in one batch, plus rosters side by side | 1,928 s, 37,400 seeds (vs 24,100) | A taken move makes every later slot on that node compare against another build, so 13,300 seeds were wasted. Overlapping calls each find few free workers, so their tasks run unsplit. |
| Each candidate walks its own looks (no barrier per look) | 1,814 s vs 1,582 s back to back | A candidate's next look arrives while the others are running, finds no free worker, and runs unsplit on one worker. |

The lesson: here, splitting work at the right moment matters more than overlap. Details are in perf-2026-12.md 6.10.

---

## 2. Decisions for the user

Each decision changes results or a standard (AGENTS.md G1). Options are listed with my recommendation first.

**Answered 2026-12-26** (CLAUDE.md "Maintenance plan decisions"): the recommendation was taken for 2.1, 2.2 (plus a
current-period-only switch), 2.3, 2.4, 2.7, 2.8, 2.9, 2.10 and 2.11. 2.5: 8 workers by default, 16 only when the machine is idle.
2.6 answered the same day: keep Pure Fiction live (no freeze, no delete) until the mode ends in 5.0 (user: "we should keep
working on PF cuz that simulator will be useful up until they sunset that game mode"); the freeze or delete waits for 5.0.

### 2.1 One pricing language (option A, deferred on 2026-12-25)

Today five different rules answer "is B better than A?":
- Wilson / Newcombe chance-to-beat (setting choice);
- the chance search score;
- chance-priced banked nodes;
- the HP-scale noise rule;
- the paired best-of-k bootstrap.

Each rule has its own code, its own tests and its own wording in reports.

- **Recommended: one rule everywhere.** EV at x1 only screens, and the paired best-of-k gain on the same seeds decides (gain >
  2 SE and >= 1%). The chance search, the chance-priced banked node and the HP-scale pricing all become ordinary attempt pricing.
  - Cost: more seeded runs on paths that use EV today (the value engine's screen stays EV).
  - Gain: one concept, several hundred fewer lines (not counted exactly), and every report reads the same way.
  - Do it in stages: Starward first (most of it is already there), then the value engine.
- Keep today's mix. It works, but every new feature has to choose a rule, and the reports keep explaining four of them.

### 2.2 What "long-term value" is measured on

Relic upgrades, farm plans and set checks are priced on the live period's stages only. A relic levelled today is worn for months
of later stages, and with PF ending in 5.0, part of today's PF value will not last.

- **Recommended: a basket.** Price long-term investments over the live period plus the last one or two periods of each mode that
  will remain (MoC, AS), using stages already in the data. Starward keeps pricing the live period only.
  - Build it when MoC 1038 arrives, because MoC 1037 then becomes the first stage in the basket.
- Live period only, as today. Simpler, but it chases one period's quirks (for example MoC 1037's +50% Basic).

### 2.3 Empty-slot weights (review finding Q4)

Proxy weights for a slot are measured by swapping the worn piece's main stat. An empty slot has no worn piece, so weights for
main-only stats come out as 0: ERR on a Link Rope, Outgoing Healing on a Body, element DMG on a Sphere. Bronya's empty rope is the
example: an ERR rope can never look good to the screen.

- **Recommended: measure the weights on the build with the baseline piece filled in.** This is the same baseline the empty-slot
  fix already uses. It is small, and it moves results only for empty slots.
- A synthetic probe piece per empty slot. This is more exact, but adds new code.
- Only a named warning.

### 2.4 Dan Heng PT / Sunday read-at-use (D4a)

Their buffs are polled at every turn start and every action of any unit. This takes about 20% of the run time on teams that
include them.

- **Recommended: read at use.** Each buff is refreshed just before the holder's damage is priced, which is arguably closer to the
  game's `OnAbilityPropertyChange`. Expect about 20% faster runs for those teams.
  - It moves their numbers, so the anchors need a recheck. Of today's anchors, the Phainon and The Herta + DHPT ones include them.
- Keep polling.

### 2.5 Worker count

- D6 (2026-12-14) says "more workers than 8: not wanted".
- The code's default is `min(10, cores - 2)` = 10.
- This session's scripts passed `--workers 16`, which I should not have done without asking.

Options:
- **Recommended: you pick one number.** I make it the default and stop passing `--workers` in scripts. If you are fine with 16 when
  the machine is otherwise idle, D6 gets a new dated entry.
- Keep 8 as the rule. I then change the default from 10 to 8 and drop `--workers 16` from scripts.

### 2.6 Pure Fiction after 5.0

- **Recommended: freeze it, don't delete it.**
  - Stages go to an archive folder that the generator and `--check` skip.
  - `pureFiction.ts` and the PF anchors stay, so old results can still be replayed.
  - The optimizer's PF branches move into a mode record (roadmap 3.2), so removing PF later means deleting one record.
- Delete PF code at 5.0. This means less code, but no replay of recorded PF runs, and the PF recordings can no longer validate
  shared mechanics.

### 2.7 Retire legacy paths (about 400 lines)

Candidates for retirement:
- the single-roster optimizer: `--scenario`, `--roster`, `--compare`, `--bench`, and the `damage` / `dpav` objectives. No doc
  references them.
- `settingPreference` and `checkScales`, which only tests still use.
- `--gate-by scales`.
- `--moc-score cycles` in the value engine.
- stray `dist-*` bundles.

- **Recommended: retire them** (git history keeps them).
- Keep them.

### 2.8 A formatter

Some lines run up to 1,150 characters (55 lines in `starward.ts` are over 200).

- **Recommended:** one dedicated whitespace-only commit with a formatter (dprint or prettier, width about 140) on `framework/`,
  then a gate check. AGENTS.md G4 forbids drive-by reformatting, so this needs your go-ahead.
- No formatter.

### 2.9 Docs shape

Current cost:
- CLAUDE.md is 264 lines, about 80% of them history, and costs about 8.5k tokens every session.
- `.work/STATUS.md` is 130 KB.
- The docs review found about 20 stale or contradicting statements. For example, CLAUDE.md "Account" says Ruan Mei and Bronya are
  not Starward candidates, but they are (`starward.ts:113-121`). Three of the five "Open" items are already closed.

- **Recommended:**
  - CLAUDE.md cut to pins, live periods, a trust summary, one-line decisions, the account and open items.
  - Dated decisions moved verbatim to `framework/validation/decisions.md`, and history to `framework/archive/`.
  - STATUS split into "Now" (under 100 lines) and a monthly log.
  - Rulings that live only in my memory written into the repo (light cone ownership, global passives, friends' max traces).
  - A `docs` gate step (dead paths and references, CLAUDE.md size, untracked files' age) so the cut stays cut.
- Keep the current shape and only fix the contradictions.

### 2.10 Untracked and parked work

Waiting on you:
- 14 untracked kit reviews (`framework/validation/review-*-2026-12.md`) and `test-plan-others.md`.
- A 0-byte stray `objective.ts` at the repo root.
- 56 local NouSR branches, most of them merged or parked.

- **Recommended:**
  - Commit the reviews and the test plan, as K5 records, after a personal-data check.
  - Delete the stray `objective.ts`.
  - Record the parked branches (purpose, why parked) in a committed note, and delete the merged ones.
- Move them to `.work/` instead.

### 2.11 Where the final pass spends its seeds

The final pass is 69% of a Starward MoC run's battles (1.1). It tries each slot's top 3 free pieces by proxy plus the account's
own piece. Each candidate gets 200 seeds in four looks, and stops early only when it is clearly worse.

- **Recommended: measure first.** Log how many candidates stop at each look and how often the 3rd-ranked piece is the one taken.
  This is exact and cheap. Then decide between:
  - top 2 per slot instead of 3: about a quarter fewer final-pass battles, but a 3rd-ranked winner would be missed;
  - a stricter interim stop (also stop when even the upper bound cannot reach the 1% bar): fewer battles on long shots, but a
    late riser would be missed.
- Keep it as it is.

---

## 3. Roadmap: exact work, in order

Each item is output-identical. Each goes through the proof routine (old bundle vs new on the same command, logs and JSON compared,
then `run.cjs --check`, the anchors and the gate), one topic per commit.

### 3.1 Speed, next

Ordered by what a run is bound by (1.1): the cost of each battle first, then replays, then how the pool is used.

1. **Engine exact items** (NouSR review E1, E2, E3, E5, E6): every seeded battle gets cheaper, about 8-12%.
   - build the kernel request only on a kernel-cache miss;
   - a shorter memo key;
   - copy-on-write for the event bus;
   - skip equipment modules that have no teammate state;
   - compile policy conditions once.
2. **A sim cache that survives optimizer edits.** Today the cache key hashes the whole `optimize.js`, so any change, even a log
   line, starts it empty. Re-running after an optimizer change would then mostly read the cache. The fix:
   - hash only a separate worker bundle (the simulation code);
   - use canonical team keys (drop `hpScale: 1` and `candidates`, so the value engine reuses Starward's sims);
   - keep one cache per process;
   - collect old versions (1.6 GB today).
3. **Split seeds at dispatch time.** Today the pool decides how to split a seeded task when the call is submitted, so a task
   submitted while the workers are busy runs unsplit, even after workers free up. Splitting a queued task when a worker frees up
   would fix both losers in 1.3. Exact, but measure it before keeping it: splits cost a kernel warm-up each.
4. **Chance search across pairs in parallel** (`starward.ts` step 2). It gains nothing on MoC 1037, where no pair qualifies with
   Node 1 banked, so it waits for item 3 and a period that uses it.
5. **Fast test tier** for NouSR: a unit tier of about 15-30 s instead of about 80 s, plus explicit timeouts on the tests near the
   5 s limit. The gate keeps the full suite.
6. **A parallel gate**: the checks run side by side (about 1 min saved per gate).

Not recommended: a Rust or C++ port. It might well make each battle several times faster (not measured). But the hot path is
Fribbels' kernel (vendor TypeScript) plus NouSR, so a port means keeping a second copy of both in step with every Fribbels update
and every kit, and proving the two agree. The engine items, the cache and D4a are smaller gains with almost no such risk.

### 3.2 Structure (optimizer)

1. **`build.ts`**: one place for build keys, build equality, an entry's relics, the empty-slot rule and turn-order checks.
   - It replaces 8 `JSON.stringify` comparisons that depend on key order.
   - Today's two empty-slot crashes were this class of bug.
2. **A scoring object** instead of the global `setMocScore` / `setPfScore`, plus a small command harness (scoring, engine, reports,
   provenance).
   - This fixes a real bug: `--stat-sweep` prices PF "capped" when run alone but "uncapped" inside `--farm-plans`.
3. **`modes.ts`**: one record per mode (cycles, objective, per-node values, attempt values, units to bars).
   - Adding or retiring a mode becomes one record.
   - It breaks the `starward.ts` / `value.ts` import cycle.
4. **`seeded.ts`**: one store for seeded runs (prefix extension, in-flight sharing, count checks), replacing four paths.
5. **Per-command option tables**: name, type, default and help for each of the 113 flags. An unknown or misspelt flag becomes an
   error instead of being silently ignored.
6. **Step functions and a typed run JSON**: `starward()` (1,060 lines) and `loadEngine` (560 lines) are closures today, so no test
   can reach their decision logic. That untested logic is about 4,700 lines.
7. **An optimizer smoke test in the gate**: a short Starward run with `--no-optimize` and a 2-sample `--upgrade` on a fixture with
   an empty slot. The three crashes of 2026-12-25 would have been caught in seconds.

### 3.3 Structure (engine), before MoC 1038 (about 2027-01-25)

1. **Mechanics as plug-in modules.** Each interaction kind and enemy rule becomes one module (type, parse, runtime, tests),
   registered in one list, behind an `EnemyRule` interface with optional hooks.
   - The single-slot `set*` hooks become lists, or fail on a second set.
   - A new period's mechanic then touches one new file and one registry line, instead of 5-8 shared places.
   - Start with the next reset's new kinds and migrate the old ones over time.
2. **MoC as a mode module** (`modes/memoryOfChaos.ts`): wave reset, cycle restart, Technique per wave. `Battle` then holds no
   mode rules.
3. **Split `battle.ts`** (3,059 lines, the most-changed file in December) along its seams: types, pricing, units, debuffs,
   policy, ally crowd control. Do it in a quiet week.
4. **An archive folder for retired stages** (for PF at 5.0; 2.6 keeps PF live until then).
5. **Shared types out of implementation files**, and turn on `noUnusedLocals`.

### 3.4 Docs and process

After the user's answer on 2.9, in this order:
1. STATUS split.
2. The lean CLAUDE.md, with every contradiction fixed in the same commit.
3. Rulings from memory written into the repo.
4. The `docs` gate step.
5. An anchor for the live MoC 1037 Node 1 recording (rec-2346, held-out).

---

## 4. House rules (to keep it simple, extensible and fast)

1. **One owner per fact.** Each kind of truth has one home:
   - live state: CLAUDE.md;
   - dated decisions: decisions.md;
   - numbers: the ledger;
   - plans: the playbook;
   - in-flight work: STATUS.

   Other files link to the home instead of restating it. The `docs` check enforces what it can.
2. **Period content is data; new mechanics are modules.** A reset should add stage data plus a few plug-in modules, never edits
   across `battle.ts` / `enemies.ts`.
3. **One decision rule** (if 2.1 is accepted). A new feature prices through attempt pricing and doesn't invent a statistic.
4. **Exact first, proven.** A speed-up ships only with the old-vs-new comparison. Anything that moves a number is a decision with
   options (perf decision 2026-12-06).
5. **Measure before optimising.** The step clock and `sims/s` line come first. Fix the main thread before adding workers: the pool
   hands out work from the main thread, so main-thread CPU idles the workers.
6. **Logic in pure modules, wiring thin.** Decision logic goes in importable functions with tests. Closures in `starward()` /
   `loadEngine` hold only wiring. The smoke test covers the wiring.
7. **Retire, don't accumulate.** Each reset's close-out checks for dead flags, superseded docs and merged branches.
