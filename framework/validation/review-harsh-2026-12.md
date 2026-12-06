# Harsh review of the committed state, 2026-12-06

**Scope.** This reviews the committed `HEAD` (parent `8d8727c`, NouSR `2342571`, FiniteHSR `6809346`). The uncommitted edits
in `framework/optimizer/{value,upgrade,recon,starward,sim,objective}.ts` are ignored, and every optimizer quote is from
`git show HEAD:<path>`. Engine (NouSR) line numbers are for the checked-out submodule, which equals its `HEAD`.

**What was run:**

| Check | Command | Result |
|---|---|---|
| NouSR suite | `npm test` in `tools/nousr` | 175 files, 2857 tests, all pass |
| Scenario regression | `node framework/nousr/run.cjs --check` (existing `dist/cli.js`) | 38 scenarios, 0 differ |
| Framework tests | `node --test` on a `git archive HEAD` copy | `objective`, `search`, `robust`, `upgrade-plan`, `orderstats`: 50/50 pass. `outcomes.test.ts` crashes without an export (F-31). |
| Stage generator | `build-stages.mjs` in a scratch mirror (its `--check` writes files, F-20) | Byte-identical to the committed `data/stages/*.json` |
| Stage-buffs generator | `stage-buffs.mjs --check` | Exit 0 |

Two fresh-agent passes covered (a) 14 kits plus `elation.ts` against the game text and (b) the modes, stage reader and
generators. I re-verified every finding taken from them before writing it here.

**Severity counts:** blocker 2, major 20, minor 19, nit 8. IDs are stable; cite them as "F-07".

---

## Blockers

### F-01 · blocker · The user's home folder and real name are in committed files and in history (Gi5)
- **Where:**
  - `framework/optimizer/runs/upgrade-2026-12-06.json:8`: `"export": "C:\\Users\\<name>\\Downloads\\HSR\\archive_output-2026-12-05T22-32-53.json"`
  - `framework/optimizer/runs/upgrade-2026-12-06.log:7`: `export: C:\Users\<name>\Downloads\HSR\archive_output-...`
  - Introduced in commit `c042ff0`, so the string is also in history.
- **Evidence:** the Gi5 check `git grep -nI -E "C:[\\/]+[U]sers|[A]ppData" HEAD` is not empty; it lists the two files above. The code at `HEAD`
  (`upgrade.ts:67`, `:198`) now writes `basename(ctx.exportPath)`, but the committed outputs were made by the older code and
  were never regenerated or scrubbed.
- **Why it matters:** CLAUDE.md says the user will publish to GitHub. Pushing `main` as it stands publishes the user's real
  name. Fixing the files in a new commit does not remove the name from `c042ff0`.
- **Fix:**
  1. Regenerate or scrub both run files.
  2. Before the first push, rewrite history to drop the string. This is a user decision because it conflicts with Gi7, so
     ask with `[Design · small]`.
  3. Add the Gi5 grep as a pre-commit hook so this cannot slip in again.

### F-02 · blocker · The advice of record contradicts the current runs, including a time-boxed Relic Recon decision (V5, R2)
- **Where:**
  - `framework/optimizer/recommendations-2026-12.md:3`, `:22`, `:71`, `:92`.
  - CLAUDE.md:74-77 ("Current state (2026-12-05)").
- **Evidence:**
  - `git log -- framework/optimizer/recommendations-2026-12.md` shows only `78300db`, the initial commit. The file was never
    updated after the engine fixes (ledger 56-61) or the final runs (`c6e87fb`, `5b7eac0`).
  - It still says:
    - MoC: Herta + DHPT on node 3 = 15 cycles.
    - AS: "No roster or relic change recommended".
    - Recon: "put the boxes on The Herta".
  - CLAUDE.md:77 repeats "Recon: all boxes on The Herta" and "AS: keep roster".
  - Meanwhile:
    - P34 says MoC full stars at 12 with relic moves.
    - P37 says AS roster total 10,414 against the current roster's 9,114 (a roster change).
    - Ledger 59 ranks Recon targets Yao Guang 2.04, SW LV.999 1.84, ... and The Herta 0.66 (8th).
- **Why it matters:** the user acts on the recommendations file and CLAUDE.md (R4). Relic Recon ends 2026-12-23 with about
  120 boxes. The written advice points at the target the current engine ranks 8th, and nothing marks it as superseded.
- **Fix:**
  1. Mark the file SUPERSEDED at the top, with a link to P29-P37.
  2. Write `recommendations-2026-12b.md` from the final runs, with status labels and ranges (R2).
  3. Update CLAUDE.md "Current state".
  4. Make updating the advice of record part of the runbook step that commits final runs.

---

## Major: optimizer soundness

### F-03 · major · The MoC cycle maths in the optimizer ignore the wave-change cycle restart (EN2)
- **Where:**
  - `framework/optimizer/objective.ts:42`: `cycleOfAV = (av) => av <= 150 ? 1 : ceil((av-150)/100) + 1`.
  - `:53`: `if (cycleOfAV(cand[i]) > cycleOfAV(ref[i])) return false`.
  - `:158`: `n.clearedAt - cycleEndAV(n.cycle - k)`.
  - `:186`: `cycleGap(ns, 1)`.
- **Evidence:**
  - NouSR restarts the cycle at every MoC wave change (`tools/nousr/src/engine/timeline.ts:291` `restartCycle` moves
    `cycleShift`; `battle.ts:557`; ledger 41 and 48).
  - `clearedAt` is still the elapsed AV, but `cycle` already includes the shift.
  - The optimizer maps elapsed AV to cycles with the unshifted 150/100 grid. I recomputed this for every distinct clear in
    `runs/starward-moc-1036-12.json`: **66 of 77 disagree** with NouSR's cycle. Two examples:
    - 1,285.9 AV: NouSR cycle 11 (P34's node 3), `cycleOfAV` 13.
    - 397.5 AV: NouSR cycle 3, `cycleOfAV` 4.
- **Why it matters:**
  - (a) `cycleGap`, the "AV short of 12" the user sees, measures distance to the wrong boundary. For P34's node it gives
    1,285.9 − 1,050 = 236 AV, while the true distance is about 236 minus the shift. The log line
    `starward-moc-1036-12.log:500` ("419.7 AV short of 12") is not a real number.
  - (b) The prune rule's "no run clears in a later cycle" test can accept a put-back that crosses a real boundary. The
    pruned build is then a cycle worse than the one the search found.
  - (c) The search's gap weighting (GAP_WEIGHT × gap) steers towards the wrong nodes.
- **Fix:** have NouSR report the AV of the current cycle's end (or `cycleShift`) in `StageResult`. Compute the gap and the
  prune test from it, and delete `cycleOfAV` from the optimizer. Test it with a two-wave stage whose restart moves a
  boundary, and mutation-check that test.

### F-04 · major · The Elation MoC error bar does not contain its own anchor (V4)
- **Where:** `framework/optimizer/objective.ts:398`:
  `if (/elation/i.test(team)) return { lo: -1, hi: 0, ..., validated: true, note: 'Elation MoC: sim ~1 cycle pessimistic' }`.
- **Evidence:**
  - The pinned anchor `framework/nousr/elation-team-moc12-node2.result.json` has `"clear_cycle": 4`. `run.cjs --check`
    says "same".
  - The game cleared in NouSR cycle 2 (ledger 42, "Cycles Used: Cycle 1").
  - So the miss is −2 cycles, outside [−1, 0]. Ledger 54 already recorded "Elation MoC n2 cycle 3 -> 4 ... one cycle further
    from the game".
  - CLAUDE.md:87 and P33 ("sim ~1 cycle pessimistic, so 1–2") still quote the older −1.
- **Why it matters:** the only "validated" MoC bar contradicts its validation, and P33's "1–2" range is too narrow on the
  pessimistic side. V4 requires the bar to cite its ledger row, and that row says −2.
- **Fix:**
  1. Set the bar to [−2, 0] citing ledger 54, or rerun the anchor and cite the new value.
  2. Make `errorBar` read its numbers from a table that a test checks against the stored anchor results (`run.cjs` output),
     so a bar can never drift away from its anchor again.

### F-05 · major · Error bars are team-agnostic (AS) and node-agnostic (MoC), each comes from one in-sample anchor, and they are still labelled "validated"
- **Where:**
  - `framework/optimizer/objective.ts:382-386` (`AS_NODE_BARS`, keyed by node only).
  - `:389-399` (MoC: regex on the team name, any node).
- **Evidence:**
  - **AS node 1:** the ±5% bar comes from one Elation run, and it is applied to every team on node 1. The same runs give
    Archer + Robin 489 (4 downed) and Archer + Fu Xuan 909 there (ledger 49).
  - **The node 1 anchor was tuned in sample.** Across engine changes, each "from data", it moved
    3,732 → 3,748 → 3,732 → 3,655 → 3,715 → 3,619 → 3,773 (ledger 38, 46, 49, 50, 52, 56). The choice of what to model next
    was driven by its misses.
  - **AS node 2:** the ±10% bar comes from an Archer + Hyacine run whose open gap is caused by allies losing about 1/3 of the
    game's HP (ledger 47-48, AS5). That gap depends on the team's sustain, yet the bar is applied to The Herta + Hyacine
    (P35).
  - **MoC:** the Phainon bar comes from node 3 and the Elation bar from node 2, but each is applied on every node.
- **Why it matters:** the bar decides what is called a recommendation (V3). A "validated" label on a team that was never
  anchored, or on a model fitted to the anchor it is validated by, overstates trust.
- **Fix:**
  - Key bars by (mode, node, team).
  - Give any other team on that node the nominal bar, flagged unvalidated.
  - Hold out each new recording: record the sim's prediction before any fix motivated by it (V1), and keep that pre-fix miss
    as the bar evidence.

### F-06 · major · The verdict uses the widest single bar, not the combined bar of every node that changed
- **Where:** `framework/optimizer/objective.ts:410-419`: `const bar = Math.max(...bars.map(barWidth)); const recommend = gain > bar`.
- **Evidence:**
  - `starward-moc-1036-12.log:213`: "RECOMMEND: gain 2 cycle(s) vs bar 1 cycle(s) ... (teams changed: archer_robin, elation)".
    Two nodes changed, each with a ±1-cycle bar, so the summed worst case is ±2. The gain does not exceed that.
  - The same pattern is behind every "RECOMMEND" on lines 124 and 499-502.
- **Why it matters:** MoC gains are summed cycles over nodes, so each changed node adds its own error. The rule
  under-reports roster-level uncertainty in exactly the multi-team swaps the optimizer favours.
- **Fix:** ask the user `[Design · small]` whether to combine per-node bars by sum (worst case) or in quadrature. Implement
  it in `verdict`, and add a test with two changed nodes.

### F-07 · major · PF / AS gains are relative to the 3-node total but are compared with per-node relative bars; and a level bias is used as the bar for a difference
- **Where:**
  - `framework/optimizer/starward.ts:122`: `gain: (a, b) => (b.points! - a.points!) / Math.max(1, a.points!)`.
  - `objective.ts:396`, `:382-386`.
- **Evidence:**
  - A move that changes one PF node must gain 5% of the roster total, which is about 15% of that node, to pass. Meanwhile
    `rosterRange` (objective.ts:422-429) applies the same bar per node.
  - The bars are measured sim-vs-game biases of absolute levels (one anchor each). For a relic move inside one team on one
    node, most of that bias cancels.
- **Why it matters:** the rule is too strict for relic moves within a team, roughly right for team swaps, and inconsistent
  between modes. The PF moves of P30 pass at +5.2% against a 5% bar only because a node gain was divided by the roster
  total.
- **Fix:** decide with the user (G1) on one scale (node-relative), and on whether a within-team difference uses a separate
  "difference" tolerance (for example the HP-scale spread from `robust.ts`) instead of the level bar.

### F-08 · major · Settings, kit options and roster choices bypass the benefit check (V3)
- **Where:**
  - `framework/optimizer/starward.ts:240`: "best per team x node kept (ties keep the first = the scenario's own)".
  - `:428`: `gateMoves` runs on relic builds only.
- **Evidence:**
  - Cacophony / Finality's Axiom choices, The Herta's aim, Pearl's technique target and the roster or assignment itself are
    each an argmax over several deterministic runs at HP scale 1. None of them is re-run at the five HP scales.
  - `recommendations-2026-12.md:78-84` already found that "Unstoppable Momentum" was "a step, not a steady edge". P35
    recommends it again.
  - P37 lists Demon City's Collapse 3,808 against Magic Time 3,805: a 0.08% pick.
- **Why it matters:** V3 says "every recommended move". The max over k noisy step-function values is biased upwards
  (winner's curse), the same failure `robust.ts` was written for.
- **Fix:** run each chosen setting, kit option and assignment against the runner-up at the gate scales, and report "within
  steps (no preference)" unless it wins at every scale by at least `minRel`.

### F-09 · major · The relic-value engine turns penalty constants into "value", and "worth it" in MoC ignores cycles
- **Where:**
  - `framework/optimizer/objective.ts:29-36` (`PER_DOWNED: 2000`, `NOT_CLEARED: 1000`, `NOT_CLEARED_PER_HP: 10000`).
  - `value.ts:234`: `toUnits = (m, k, d) => (m.mode === 'moc' ? d / 100 : ...) / barOf(m, k)`.
  - `value.ts:295`: `worth: deltas.every(d => d > 0) && relMean >= minRel`.
- **Evidence:**
  - In MoC, `deltas` are differences of `-stageCost`, which include `PER_DOWNED * downed`. A relic that keeps one ally alive
    is therefore worth 2,000/100 = **20 error-bar units**, more than every other effect in every mode combined.
  - "Worth it" in MoC means a mean of at least 1% of the roster's summed penalised AV (`rosterBase` about 2,009 AV in
    `upgrade-2026-12-06.json`), which is about 20 AV, whether or not any node's game cycle moves.
  - The AS roster valued in `recon-2026-12-value.log:4` is "n1 archer_fuxuan ... 941 pts", a wiped team, so survival effects
    dominate.
- **Why it matters:** Recon and upgrade rankings can come from an arbitrary penalty weight, and from AV savings the game does
  not reward.
- **Fix:**
  - Value MoC in game cycles, with the expected cycle over the HP scales or the cycle-boundary distance from F-03.
  - Report downed allies separately instead of folding them into the value.
  - Refuse to value relics on a roster that has downed allies at scale 1 (T4).

### F-10 · major · The upgrade planner values substitute relics independently and tells the user to level all of them
- **Where:**
  - `framework/optimizer/runs/upgrade-2026-12-06.md:20-23`.
  - `upgrade.ts` (no interaction between candidates; a grep for compet/substitut/greedy finds nothing).
- **Evidence:** rows 1-4 are four Giant Tree of Rapt Brooding Planar Spheres, each with the same best placement, "PF
  archer_robin/sparkle (Sparkle)". Each says "level to +3, then continue whatever the roll" (P(worth it) 82 / 68 / 67 / 67%).
  Only one sphere can be worn there.
- **Why it matters:** once one sphere is levelled, the other three are worth about 0, so the plan wastes about three spheres'
  worth of materials. Also, P(worth it) of 82% at +0 with "continue whatever the roll" shows the value is in the set and main
  stat, not the rolls. "Equip at +0 and check" is the cheaper test.
- **Fix:** value candidates sequentially: after the best one is "levelled", re-value the rest against the build that includes
  it. Group candidates by best placement in the report, and flag set/main-stat-driven value ("decided at +0").

### F-11 · major · The search can miss the optimum: the prefilter "bound" is not a bound, and every joint search stopped on its budget
- **Where:**
  - `framework/optimizer/upgrade.ts:11-14` ("cheap upper bound, no sims").
  - `starward-moc-1036-12.log:126`, `:215`, `:338`, `:408` ("search: 300 builds (budget, 2 passes), phase B 150 builds (budget)").
- **Evidence:**
  - The bound is a linear proxy (`memberWeights`) of a non-linear sim (set bonuses, SPD thresholds, kill steps), so it is not
    an upper bound. Ledger 59's own spot check found "the relic ranked 41 by the prefilter bound would rank 5th".
  - All four joint searches in the MoC run ended by budget, not by convergence. The same holds for PF and AS:
    `search: ... (budget ...)`.
  - The slot candidates are also cut by `requireProxyGain` (search.ts SearchInput), the same proxy.
- **Why it matters:** "best found" is presented as the optimum. Recommended builds (P30, P32) depend on budget and visiting
  order.
- **Fix:**
  - Call it a "proxy screen", not a bound.
  - Raise `--top` until the spot check stops promoting relics past the cut.
  - Report `stoppedBy: budget` in the summary and recommendations as "search not converged".
  - Run a convergence check (double the budget on the top roster; report whether the build changes).

### F-12 · major · The PF "uncapped" score is an invented model that drives the Recon and upgrade rankings
- **Where:**
  - `framework/optimizer/objective.ts:313-316`: `return o.max * o.limitAV / o.clearedAt`.
  - Defaults to `uncapped` for `--upgrade` / `--recon` (`:25`).
- **Evidence:**
  - Points ∝ 1 / clear time has no source in game data or a recording. PF has no anchor at all (CLAUDE.md:87), and P22, the
    cheap PF A/B, was superseded without being played.
  - The top Recon box kinds are PF Elation placements: "Head Diviner of Distant Reach ... -> PF elation/yaoguang (Yao Guang)
    x11" (`recon-2026-12-value.log:12`), on a node already at 40,000 (P29: 44,902 uncapped).
- **Why it matters:** the Recon target can be decided by headroom on a node where the game pays nothing this period,
  measured by an unvalidated extrapolation. The user decided to value headroom (CLAUDE.md, PF cap). The *formula* is an
  agent's approximation (G1).
- **Fix:**
  - Measure headroom with the engine instead: the largest `hpScale` at which the node still caps (bisection on the existing
    override). That is the "content scales" argument made literal.
  - Show the user the formula as an explicit approximation with a worked number (G2).

### F-13 · major · The benefit check tests one nuisance parameter at five correlated points, and the value engine treats the result like a probability
- **Where:**
  - `framework/optimizer/robust.ts:20`: `DEFAULT_SCALES = [0.96, 0.98, 1, 1.02, 1.04]`.
  - `:99`: `pass: gains.every(x => x > 0) && mean >= minRel`.
  - `value.ts:21-23`, `upgrade.ts:26-28` ("P(worth it)").
- **Evidence:**
  - Only enemy Max HP is perturbed (`sim.ts:76-82`). Enemy SPD, initial gauge, targeting and the player's rotation are not.
  - The five scales shift kills monotonically, so a knife-edge that holds across ±4% HP still passes. P32 has one: "All five
    moves are needed together (each alone costs the first-cycle clear)".
  - "P(worth it)" is a probability over roll outcomes conditioned on this deterministic pass/fail. It is not a probability
    that the move helps in game.
- **Why it matters:** it reads as statistical evidence of benefit, which it is not.
- **Fix:**
  - Add at least one orthogonal perturbation (enemy SPD ±2% or a 1-AV start offset) to the gate.
  - Rename the column "P(passes the sim check)".
  - Print a margin column (the smallest gain over the scales, in AV or points) so knife-edges are visible.

### F-14 · major · Run outputs lack the provenance V5 requires, and the Recon run is stale without a label
- **Where:**
  - `framework/optimizer/runs/starward-{moc-1036-12,pf-2028-4,as-3023-4}.json` (top-level keys: `prefix, mode, nodes,
    candidates, current, ..., sims, wallSeconds`).
  - `runs/recon-2026-12-value.{json,log}`.
- **Evidence:**
  - None of the Starward JSONs records the NouSR commit, the export file, the datamine commit or `--pf-score`. The PF run
    used the `expected` default invisibly.
  - `recon-2026-12-value` was committed in `c042ff0`. That is before the The Herta and Phainon kit fixes (`d5b83f9`, ledger
    60-61) and before the final Starward runs it should read.
  - Ledger 59 calls it PROVISIONAL ("NouSR stage data was being changed by the AS boss-trait agent during the runs"), but
    the log's first line has no such label (`recon-2026-12-value.log:1`).
- **Why it matters:** no result can be reproduced or retired, and the Recon ranking quoted in ledger 59 comes from a
  superseded engine (T5).
- **Fix:**
  - Write `{ nousr: git rev-parse, export: basename, datamine: commit, options }` into every run JSON.
  - Move `recon-2026-12-value.*` and `upgrade-2026-12-06.*` into a `stale-engine-.../` folder with a README, or rerun them on
    the final engine.

---

## Major: validation integrity

### F-15 · major · No optimizer prediction has ever been checked in game, and the "Open predictions" list is not maintained (V1, V2)
- **Where:** `framework/validation/ledger.md:77-120`.
- **Evidence:**
  - P20-P26 (the first optimizer advice) are "Superseded ... never played".
  - P27-P37 are open, and P18 was never checked.
  - Every team the optimizer recommends (Archer + Robin, Herta + DHPT, every PF team, Phainon on AS node 3) is unanchored.
  - Meanwhile P5, P6, P9-P15 were resolved in ledger rows 14, 19, 21, 24-26 and 29 but still sit under "Open predictions"
    with an empty "Observed" column.
  - P16 and P17 cite `framework/nousr/run-pf-as.cjs`, which was archived.
  - P20-P27 have no "Made" date (4 cells instead of 5).
- **Why it matters:** the project's central claim ("results are falsifiable predictions checked against recordings") holds
  for the engine's kit details but not for a single recommendation.
- **Fix:**
  1. Move every resolved prediction into the table (V2).
  2. Mark P16-P18 and P20-P27 "withdrawn (never played)" in one place.
  3. Before any further optimizer work, ask the user for the cheapest discriminating checks: P30 (one PF node, two
     relics) and P32 (MoC node 1).

### F-16 · major · Ledger rows 1 and 22 are marked ✅ for NouSR although their per-hit evidence contradicted the code (T5)
- **Where:**
  - `framework/validation/ledger.md:8` (row 1: "✅ NouSR/Fribbels").
  - `:29` (row 22: "✅ stack counting ... per-target multipliers").
- **Evidence:**
  - Row 1 observes "Final hits 87,549 (760.1%) and 42,931 (400.0%)", with the bonus on the final hit.
  - Row 22 observes "first ... 3 × 23,352" (0.8U).
  - Ledger 60 shows the code at the time did otherwise: "before the fix primary 800% / 80% / 80% / 40% ... (4 of 7 hits
    wrong, same total)" and "before: first bounce 10.88U vs 0.8U seen". Only the totals were compared.
  - Neither row has a correction note. Row 32, for example, got "Corrected 2026-12-05".
- **Why it matters:**
  - For two days the "confirmed" Herta model was wrong hit by hit, which matters for kills and for AS / PF timing.
  - The correction came from FiniteHSR, a source ranked below the recording (T1), while the recording already held the
    answer.
  - A ✅ that checks only the total is the failure X6 and T5 warn about.
- **Fix:**
  - Add "Corrected 2026-12-06 (ledger 60): per-hit placement was wrong; only the total matched" to rows 1 and 22.
  - Adopt the rule: a damage check compares every hit it observes, not only the sum.

### F-17 · major · Inherited upstream kits in the recommended teams were never independently reviewed and have no assumptions sections (K2, K5)
- **Where:**
  - `tools/nousr/src/kits/{anaxa,tribbie,danHengPT,hyacine,sunday,fuXuan}.ts`, added upstream between 2026-11-13 and 11-16
    (`git log --diff-filter=A`; ancestors of `upstream/main`).
  - `framework/validation/assumptions.md` has sections for Sparkle, Archer/Rin, Robin, Elation, Phainon, SW LV.999,
    Pearl/Yao Guang, The Herta, Herta and Endgame, and none for these kits.
- **Evidence:** open readings tracked nowhere in our register:
  - Anaxa Skill energy 6 per instance (`anaxa.ts:82-84`, `:381`) and his toughness 15 per added instance (`:64-66`).
  - DHPT Souldragon Follow-Up toughness 60 against Fribbels' 30 (`danHengPT.ts:59-61`).
  - Tribbie Glass Ball (F-24).
  - Hyacine Technique / After Rain (`hyacine.ts:67-91`).
  - `framework/validation/` holds review files only for Herta 1013 and FiniteHSR.
- **Why it matters:** the recommended MoC node 3 team is The Herta / Anaxa / Tribbie / DHPT, and PF node 3 and AS node 2 use
  Hyacine. Three of the four kits on the bottleneck node have had no review under this project's rules.
- **Fix:** run the K5 review for Anaxa, Tribbie, DHPT and Hyacine, and add AN-, TR-, DH- and HY- rows to `assumptions.md`
  with impact.

### F-18 · major · Dan Heng PT's Technique is not modelled, which biases the recommended Herta + DHPT team
- **Where:**
  - `tools/nousr/src/kits/danHengPT.ts:64-69` (NOT MODELLED: "the battle starts with no Bondmate and the first Skill sets it
    (it costs the Skill Point and the energy the Technique would have saved, and the Souldragon starts a Skill later)").
  - `:424-427` (`onBattleStart` only advances him 40%).
- **Evidence:** the game text (Earthrend) says "At the start of the next battle, automatically uses Skill 1 time on the
  character with 'Bondmate' without consuming any Skill Points". MoC scenarios set `"techniques": true`. Yao Guang
  (`yaoGuang.ts:424-428`) already models the same pattern, and Pearl solves "who holds the role at start" with a kit option.
- **Why it matters:** every DHPT run starts a Souldragon turn late and without opening shields. P34 (Herta + DHPT, node 3,
  10 cycles) and the PF / AS runner-ups are pessimistic by an unknown amount. The direction is known; the size is not.
- **Fix:** add a `technique_bondmate` kit option (default: the first other member) that applies the free Skill at battle
  start, and add an IN-GAME CHECK for its energy. Rerun the Herta + DHPT entries.

### F-19 · major · PF node 3's cycle limit is a guess, and it sets both the battle length and the uncapped points
- **Where:**
  - `tools/nousr/src/modes/pureFiction.ts:228`: `const limit = stage.cycles.limit ?? 4`.
  - `data/stages/pf-2028-4-node3.json` `"limit": null`.
- **Evidence:**
  - The stage note says the Tierce table "has no turn-limit field we can identify".
  - The limit enters `uncappedPoints` as `limitAV` (objective.ts:313-316, sim.ts:158).
  - No IN-GAME CHECK exists (searched `docs/in-game-checks.md` and `assumptions.md` for "cycle limit" / "turn limit").
- **Why it matters:** a wrong limit moves every PF node 3 score and every PF-driven relic value. It also violates T4: the
  fallback is silent outside a run note.
- **Fix:** add an assumption row and an IN-GAME CHECK (the cycle counter at the start of node 3). Search the Tierce row by
  value, as `periods.mjs` does for its ids.

---

## Major: data pipeline and modes

### F-20 · major · `build-stages.mjs --check` is not a check: it overwrites the tracked stage files (D4)
- **Where:** `tools/nousr/tools/gamedata/stages/build-stages.mjs:652` (`mkdirSync(OUT_DIR, ...)`), `:677`
  (`writeFileSync(...)`, unconditional) and `:682` (`if (process.argv.includes('--check')) process.exitCode = checks(files) ? 1 : 0`).
- **Evidence:** `--check` only runs the HP/SPD and recording cross-checks *after* writing. It never compares with the
  committed files, unlike `stage-buffs.mjs:83-86`. In a scratch mirror the output was byte-identical, so nothing is wrong
  *today*.
- **Why it matters:** AGENTS.md D4 / D7 / X7 and CLAUDE.md treat `--check` as a read-only verification. Run in place, it
  rewrites `data/stages/`, and it cannot fail on drift.
- **Fix:** with `--check`, compare the JSON strings with the files on disk, exit 1 on any difference, and skip the write.

### F-21 · major · Pure Fiction scoring and Grit parameters live in code, not in the stage data (B2, D2)
- **Where:** `tools/nousr/src/modes/pureFiction.ts:79-80` (`ENSEMBLE_HP_SCORE` 8000, `BOSS_HP_SCORE` 16000) and `:86-100`
  (`PF_GRIT = { gauge: 100, returnCap: 0.3, bossHpPerKill: 0.03, perKill: 0.05, returnPerKill: 0.05, timerSpd: 100 }`,
  "MazeBuff 3031221 ParamList").
- **Evidence:** the stage files carry only 3031222-3031224, and `period_buff` is `{"id":3031220,"params":[],"text":"(text not
  found)"}`.
- **Why it matters:** a PF period that changes 3031221 or the scoring values would be scored with this period's numbers
  and no warning. That breaks the "a reset is a data change" contract.
- **Fix:** have the generator write 3031221's ParamList and the scoring values into `pf.grit` / `pf.scoring`. `pfParams`
  reads them and throws when they are missing.

### F-22 · major · The Apocalyptic Shadow period effect is hard-coded by position, with this period's values as fallback (B2, T4)
- **Where:**
  - `tools/nousr/src/modes/apocalypticShadow.ts:72-76`:
    `const p = stage.periodBuff?.params ?? []; return { skill: p[0] ?? 0.25, elation: p[1] ?? 0.15 }`.
  - `:159-160` (always injected as Skill / Elation DMG taken, "Ruinous Embers").
  - `periods: [...]` (`:208`) only silences a warning in `src/scenario/load.ts:184-185`.
- **Why it matters:** next period's MazeBuff is read as Skill / Elation vulnerability whatever it says. If it has no
  params, this period's 25% / 15% is used silently. The runbook (`new-reset.md:57`) does not catch it.
- **Fix:** describe the period buff with `stageEffects` primitives in `effects.json` (as Cacophony and Finality's Axiom
  already are), or refuse when `stage.period` is not in the module's `periods`. Do the same for PF.

---

## Minor

### F-23 · minor · Silent fallbacks in the modes and the stage reader (T4, D2)
- **Where:**
  - `pureFiction.ts:147-154` (`params(3031223, [15, 3.5, 1])`), `:197-198` (`max_monster_count ?? queue length`,
    `max_on_field ?? 5`).
  - `apocalypticShadow.ts:82` (fewer than 3 Steadfast params becomes `STEADFAST`), `:180`, `:183`.
  - `src/stage/stage.ts:255` (`if (raw === undefined) return 'elite'`; rank decides PF Boss detection), `:292-298` (Big Help
    and Voracity table fallbacks), `:449` (attack energy 10), `:516` (RES 0.2).
- **Why it matters:** none fires today, but each would hide missing data at the next reset.
- **Fix:** throw, or push a `stage-not-modelled` warning.

### F-24 · minor (suspected) · Tribbie's Glass Ball leaves out her own Max HP
- **Where:** `tools/nousr/src/kits/tribbie.ts:162-166`:
  `battle.members.filter((m) => m.key !== me)`, "counting Tribbie herself would make her Max HP depend on itself".
- **Evidence:** the text says "9% of the sum of all ally characters' Max HP". Counting her Max HP *without* the trace has
  no circularity.
- **Why it matters:** with the others at about 3× her HP, leaving her out costs about 6-7% of her HP-scaled damage while
  the Zone is up.
- **To settle:** her Max HP shown inside the Zone against 0.09 × (sum with / without her). Record it as TR1.

### F-25 · minor · The Herta gives Pure Fiction respawns no "enter combat" Interpretation stack
- **Where:**
  - `tools/nousr/src/kits/theHerta.ts:306-311` (stack only on `waveStarted`).
  - `src/battle/enemies.ts:449` (`waveStarted` only for `index > 0`).
  - `enemies.ts:597-601` (`reinforce` emits nothing; used by `pureFiction.ts:326`).
- **Evidence:** the text says "When enemy targets enter combat, The Herta inflicts 1 stack". Every PF respawn starts at 0
  stacks, and this is not under NOT MODELLED. HE9 (Herta 1013) has the same root cause.
- **Fix:** add a generic `enemyEntered` event in the spawn path and listen to it in the kit, or list the gap as NOT
  MODELLED.

### F-26 · minor · Steadfast Safeguard applies to the Boss only, but the trait text covers its summons (suspected)
- **Where:** `apocalypticShadow.ts:162-166` (`enemy === this.bossId`). The quoted text at `:59-60` and in ledger 46 says
  "Boss Mirage and its summons take 50% less DMG".
- **Evidence:** the ability data supports Boss-only (`MCommon_SuperArmorController` targets only `ModifierOwnerEntity`).
  The conflict between text and data is recorded nowhere (T2).
- **To settle:** one hit on a node 1 Daybreak Squadron member against the predicted value. Add an IN-GAME CHECK.

### F-27 · minor · Stale or contradictory docs
- **Where and evidence:**
  - `framework/optimizer/objective.ts:372`: "AS: +-5% (anchors n1 -0.4%, n2 -3.7%)". The code below uses per-node bars of
    ±5 / ±10 / ±5% from +0.7% / −9.8%.
  - CLAUDE.md:54: "confirmed NouSR/Fribbels' reading" (see F-16).
  - `elation.ts:27,45,93` say +1 Punchline "after a natural Aha Instant"; the code (`:344-348`) gives it after every Aha
    turn.
  - `assumptions.md` EL7 still says "party order" while the engine uses `PARTICIPANT_ID` (ledger 27).
  - The `apocalypticShadow.ts:23-26` header describes 10-AV slices; the code floors to whole AV (`:68`), which matches
    ledger 46 (3,293 = 2,000 + 1,293).
- **Fix:** correct each; the AS timer should become a stage-file number.

### F-28 · minor · The ledger renders badly and is out of order (W2)
- **Where:** `ledger.md:63` (a blank line before row 56) and `:80`, `:83`, `:92` (blank lines inside "Open predictions").
- **Evidence:** a Markdown table row after a blank line has no header, so rows 56-61 and most open predictions render as
  raw `|` text. Rows also run 14, 8, 12, 15 and 36, 44, 43, 37, against "rows stay in id order".
- **Fix:** remove the blank lines and reorder the rows. Moving rows is not renumbering.

### F-29 · minor · Four Relic Recon implementations and scratch files in the live tree (B4)
- **Where:**
  - `framework/relics/recon.ts`, `recon2.ts`, `run-recon2.ps1` (writes `framework/relics/recon2/*`).
  - `framework/optimizer/recon.ts`.
  - `framework/relics/probe.ts` (a timing probe).
  - CLAUDE.md:39 still lists `recon.ts` / `recon2.ts` as current tools.
- **Evidence:** `archive/README.md:10` says Recon "is decided by `framework/optimizer`". Only `randomRelic` in
  `relics/recon.ts` is still used.
- **Fix:**
  1. Move `randomRelic` into `optimizer/recon.ts` (or a shared helper).
  2. Archive `relics/recon.ts`, `recon2.ts`, `run-recon2.ps1` and `probe.ts` with README rows.
  3. Fix CLAUDE.md.

### F-30 · minor · The Starward lines are kept in three places (B4)
- **Where:**
  - `tools/nousr/src/modes/mode.ts:124-127` (`STARWARD`).
  - `framework/optimizer/objective.ts:260-263` (`SCORE_STARWARD`).
  - The node 3 stage files' `score_targets(_special)`.
- **Evidence:** `scoreTargets(...)` results are discarded (`pureFiction.ts:264`, `apocalypticShadow.ts:131`).
- **Fix:** read the lines from the stage file and export them once.

### F-31 · minor · The framework tests fail on a clean clone (X1)
- **Where:** `framework/relics/outcomes.test.ts:8-10`:
  `readdirSync(HSR).filter(f => /^archive_output-.*\.json$/.test(f)).sort().at(-1)!` and then `join(HSR, exportFile)`.
- **Evidence:** in a `git archive HEAD` copy it crashes at import ("The "path" argument must be of type string. Received
  undefined"), with no skip. Exports are never committed, so every public clone fails.
- **Fix:** split the export-dependent test and `skip` it with a reason when no export exists, as `levelTables.test.ts:166`
  does.

### F-32 · minor · Agent-chosen policies sit inside user-facing advice (G1), and the SPD rule differs between tools
- **Where and evidence:**
  - `framework/optimizer/core.ts:304-311` `SPD_ORDER = [['1015', '1306']]`, from the "coordinator's SPD investigation". The
    sim already values SPD; the "catastrophe" at Archer > Sparkle is partly the scripted rotation (Skills before her buff).
  - `upgrade.ts:29-31`: `--stop-p 0.2`, "a policy choice, tune it".
  - Starward keeps an SPD floor and calls SPD-lowering moves "NOT recommended" (`starward.ts:469`), while `value.ts:13` says
    "No SPD / ERR refusal". `--upgrade` / `--recon` can rate as "worth it" a relic that `--starward` would never recommend.
- **Fix:** put each policy to the user as `[Design · small]` and record it (G3). Use one SPD policy in both tools.

### F-33 · minor · Error bars are chosen by regex on team ids
- **Where:** `objective.ts:397-398`: `/phainon/i.test(team)`, `/elation/i.test(team)`.
- **Evidence:** any future team id containing "elation" (for example an Elation variant with a different sustain) silently
  inherits a "validated" bar. This is B3 in spirit.
- **Fix:** an explicit table keyed by team id (see F-05).

### F-34 · minor · A stale generated file: `framework/nousr/pf-as-scores.json`
- **Evidence:**
  - Unchanged since `78300db`.
  - It says `archer-team-as-node1` 3,283 and `archer-team-as-node2` 2,924 (ledger 47 era). The current engine gives Archer +
    Fu Xuan about 909 on AS node 1 (ledger 49), and `herta-anaxa-as-node2.result.json` now says 2,752.
  - Its writer was archived (`archive/nousr/run-pf-as.cjs`).
- **Fix:** regenerate it with `run.cjs "-(pf|as)-node" --scores`, or delete it (D3, V5).

### F-35 · minor · A mislabelled anchor and a possibly unused one
- **Where:** ledger 50 lists `archer-team-moc12-node2` among "anchors of recorded runs".
- **Evidence:**
  - No recording of an Archer-team node 2 clear exists in the ledger.
  - The Archer recording `20.54.45.18` is MoC 12 **node 1** (ledger 19, 43) and shows that node's wave change. If it runs
    to the results screen, it is an unused clear-cycle anchor for Archer + Fu Xuan, today a nominal-bar team (suspected:
    settle by checking the end of the clip).
- **Fix:** relabel the scenario as "pinned for comparison". Extract node 1's "Cycles Used" from the clip and add a node 1
  anchor scenario.

### F-36 · minor · Open ❌ rows are built on without investigation (V2)
- **Where:** ledger row 16 ("❌ open: Phainon's rope is a small loss in the team sim ... Not trusted until explained").
  Row 17 PH4b and rows 47-48 (AS node 2) are also still open.
- **Evidence:** Phainon remains a Starward candidate (P36 recommends him on AS node 3), and P35 builds a node 2 recommendation
  on the −9.8% model.
- **Fix:** either investigate or state on every affected recommendation that it rests on an open ❌.

### F-37 · minor · Kit text dumps missing (K1)
- **Evidence:**
  - `framework/` has dumps for 1015, 1306, 1309, 1501, 1502, 1503, 1506 and 1508, plus `phainon-kit-text.txt` (a different
    naming).
  - None exists for our own kit Herta 1013 (`herta.ts:9` cites only the command), nor for 1401, 1403, 1405, 1409 or 1414,
    which the reviews had to regenerate.
- **Fix:** commit `kit-text-<id>.txt` for every kit in a recommended team. Rename the Phainon dump.

### F-38 · minor · Obfuscated datamine field names are spread across files, and one helper exists twice (D6, B4)
- **Where:**
  - `build-stages.mjs` lines 47, 50, 55, 72, 350, 403-415, 492, 509-511, 540, 559-560.
  - `stages/data.mjs:135-136`, `needs.mjs:24`, `punchline.mjs:12-13`, `interactions.mjs:287`.
  - `stageConfigData` is defined in both `build-stages.mjs:72` and `needs.mjs:24`.
- **Fix:** one per-table name map in `data.mjs`, imported everywhere.

### F-39 · minor · Period dates are typed by hand, and the AS files carry another group's dates (D5)
- **Where:** `tools/gamedata/stages/stage-list.mjs:3-4, 14, 20`. The AS row is `group: 3023` with
  `dates: '2026-11-16 to 2026-12-28'`, which is group 3022's schedule.
- **Evidence:** `periods.mjs` already reads the dates from the Schedule tables. I checked that stage content is identical
  between 3022 and 3023; only the label is wrong.
- **Fix:** take the dates from the Schedule table by group.

### F-40 · minor · PF / AS approximations missing from DESIGN.md "Known approximations"
- **Gaps:**
  - The Concordant Truce hits are spread evenly, and they ignore team-side debuffs (`pureFiction.ts:400-404`).
  - Surging Grit starts immediately.
  - `plainHit` uses "DEF 0.5 (equal levels)" (`enemyMechanics.ts:810-833`).
  - Steadfast is modelled as RES PEN −50%.
- **Fix:** list each, with its direction of error.

### F-41 · minor · Character-id tables in shared engine code (B3 spirit)
- **Where:**
  - `src/battle/elation.ts:77-86` (`PARTICIPANT_ID = { '1501': 144, ... }`, unlisted → 10,000, silently last).
  - `equipment/colorsForTomorrow.ts:36`.
  - `equipment/worldRemakingDeliverer.ts:55`.
- **Fix:** each kit declares its own `participantId` (from `ElationSkill.json`) and its memosprite / all-ally flags.

---

## Nits

### F-42 · nit · Mojibake in comments
- **Where:** `tools/nousr/src/kits/rinTohsaka.ts:21` ("An Gal Ta Ki Gal Å e") and `:175` ("0:42â€“0:46").
- **Why:** this is the M2 accident; fix it before it reaches a string.

### F-43 · nit · A whole-battle smoke test asserts only `> 0`
- **Where:** `src/kits/sparxie.test.ts:465-467` (total damage, bloom count, Elation Skill count).
- **Fix:** pin a value, or label it a smoke test (X6).

### F-44 · nit · A monster-id branch in a mode (B3)
- **Where:** `pureFiction.ts:78, 199` (`Number(...monsterId) === FICTIONAL_ENSEMBLE_ID`, 8003060). It fails loudly at
  `:225`.
- **Fix:** have the generator mark the scoring unit.

### F-45 · nit · Small issues in `stage-buffs.mjs`
- **Where:**
  - `stage-buffs.mjs:29`: a missing MazeBuff becomes `'(not in MazeBuff)'` with no error (D2).
  - `:71-72`: `--check` checks AS 3023, not the live 3022.

### F-46 · nit · `.gitignore` covers `.claude/settings.local.json` but not the rest of `.claude/`
- **Evidence:** `.claude/` currently shows as untracked. A `git add -A` would sweep up local agent state (Gi4).

### F-47 · nit · The parent repository has no LICENSE
- **Evidence:** the README credits NouSR and Fribbels (both MIT, licenses present in the submodules) but states no license
  for `framework/`. Published as is, it would be all-rights-reserved by default.
- **Fix:** a user decision.

### F-48 · nit · An unverified claim in `upgrade-plan.ts:7-9`
- **Evidence:** it says "tier noise is smaller than line noise", which justifies pricing every future roll at the mid tier.
  It is plausible, but no measurement backs it.
- **Fix:** check it once by sampling tiers for one relic and comparing P(worth it).

### F-49 · nit · The archive keeps FiniteHSR-importing code and its outputs
- **Where:** `framework/archive/finitehsr/{sim.ts,importArchiver.ts,out-*.log}`.
- **Evidence:** they import FiniteHSR rather than copy it (Gi3 holds), but the logs are FiniteHSR's output.
- **Fix:** before publishing, confirm the user is fine shipping them, or drop the logs.

---

## Verdict

The engine side is careful in a way most hobby simulators are not:
- The suite is green and the stored scenarios reproduce exactly.
- The generators are deterministic.
- Kit numbers match the game text wherever we checked them.

The decision layer built on top does not yet earn the trust its output implies:
- The MoC cycle maths disagree with the engine on 66 of 77 clears.
- The one "validated" MoC bar excludes its own anchor.
- Bars are borrowed across teams and nodes, and "validated" means fitted in sample.
- The verdict ignores how errors add across nodes.
- Settings and rosters skip the benefit check.
- The relic-value units let penalty constants and an invented PF extrapolation drive the rankings.
- The upgrade plan levels four spheres for one slot.
- Not one optimizer recommendation has been checked in game.
- The written advice of record (including the Recon target, with the event ending on 2026-12-23) is two engine generations
  stale.
- A committed run file and the history carry the user's real name.

Before the next recommendation:
1. Fix F-01 to F-04.
2. Get one in-game check of an optimizer prediction (P30 or P32).
3. Until then, present the optimizer's outputs as hypotheses to test, not advice.
