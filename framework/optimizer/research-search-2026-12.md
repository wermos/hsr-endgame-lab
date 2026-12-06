# How mature build optimizers make relic search fast, and what fits ours (research, 2026-12-06)

Scope: a written survey only (no code changed). Sources read: Genshin Optimizer (GO) at
[`39eccbe927`](https://github.com/frzyc/genshin-optimizer/tree/39eccbe927), Fribbels' hsr-optimizer at our submodule commit
[`31644d941e`](https://github.com/fribbels/hsr-optimizer/tree/31644d941e) (`tools/nousr/vendor/hsr-optimizer`), and gcsim at
[`d893c42dbb`](https://github.com/genshinsim/gcsim/tree/d893c42dbb). Our side: `search.ts`, `proxy.ts`, `core.ts`, `sim.ts`,
`starward.ts`, `value.ts`, `value-rules.ts`, `upgrade.ts`, `upgrade-plan.ts`, `robust.ts`, and the run logs in `runs/`.
Every saving below is an **estimate** from those logs. Measure it before you rely on it.

## 0. Where our sims go today (measured from `runs/`)

| Run | Sims | Wall time | Where the sims go |
|---|---|---|---|
| Starward MoC 1036 | 7,268 | 743 s | 45 settings; **1,404 proxy probes (19%)**; 3,885 team builds in the 27 independent team x node searches (53%); the rest is 4 joint searches (each 300 + 150 builds, **all hit the budget**) and the benefit check (19-78 builds x 5 HP scales) |
| Starward PF 2028 | 6,000 | 956 s | 135 settings; 1,404 probes (23%); 3,147 independent; joint (3 of 4 hit the budget); benefit check up to 151 builds x 5 |
| Starward AS 3023 | 5,860 | 641 s | the same shape |
| Upgrade 2026-12-06 | 35,510 | 66 min | 2,385 baselines + probes; 33,125 on 80 relics (~414 each = 24 compositions + the relic as it is, x ~2 placements x 3 modes x 5 HP scales, minus cache hits) |

What the upgrade run shows. Its JSON predates the `valueNow` columns, so read these as indicative:
- **73 of the 80 relics ended below the stop threshold** (P(worth) < 20%). They took 30,485 sims, 92% of the run.
  38 relics had *no* simulated composition worth it; they took 15,720 sims (44%).
- Only 114 of 1,920 simulated compositions (5.9%) pass the benefit-check rule.
- For a mode's best placement, the per-scale gains agree in sign at all 5 HP scales in only 12% of cases (226 of 1,920 are
  positive at every scale). The most common pattern is positive at 3 of the 5 scales. This is the step-function noise that
  `robust.ts` exists to catch.
- The prefilter's best-case proxy bound correlates only weakly with the simulated E[gain] (Pearson 0.25, over the 80 relics).
- **The best-case bound is not a bound.** For relic 11890, no single-line extreme composition is worth it, yet
  P(worth) = 0.67: balanced CRIT rolls win and pure ones do not. Three more relics (10590, 20380, 23056) show the same thing.

Already in place, matching good practice elsewhere:
- build-key dedup and a cache (`search.ts evalAll`);
- a per-team cache inside rosters (`sim.ts makeRosterEvaluator`: only the teams whose relics changed are re-simulated);
- a pre-screen with sim-derived weights (`proxy.ts`), the analogue of Fribbels' weight filter;
- top-k candidates per slot (sameSet 3 / otherSet 2), the analogue of GO's dominance cut;
- deterministic ordering and budgets;
- paired comparisons at the same HP scales: the deltas are per scale, which is the deterministic version of common random numbers.

## 1. How each tool searches

### 1a. Genshin Optimizer: MIT licence (code may be reused with the copyright notice; we need only ideas)
- **Model.** The objective and constraints are a formula graph over artifact stats. The legacy solver is
  [`libs/gi/solver/src/GOSolver/GOSolver.ts`](https://github.com/frzyc/genshin-optimizer/blob/39eccbe927/libs/gi/solver/src/GOSolver/GOSolver.ts).
  Its `preprocess` folds constants, then runs `pruneAll` micro-passes until nothing changes
  ([`common.ts`](https://github.com/frzyc/genshin-optimizer/blob/39eccbe927/libs/gi/solver/src/common.ts)):
  - **pruneOrder**: dominance. It drops an artifact that at least topN same-slot artifacts beat or tie in *every* stat, and
    that it may be switched for under the set rules. The code comments state the precondition: stats must be monotone increasing.
  - **pruneArtRange**: interval arithmetic. It drops an artifact when, even with the best ranges in the other slots, a
    min-constraint cannot be met.
  - **pruneNodeRange**: it simplifies the formula (threshold / min / max branches) once the stat ranges decide them.
  - **reaffine**: it folds linear stat combinations into single read keys.
- **Branch and bound.** `BNBSplitWorker`
  ([`index.ts`](https://github.com/frzyc/genshin-optimizer/blob/39eccbe927/libs/gi/solver/src/GOSolver/BNBSplitWorker/index.ts)):
  - For each sub-problem it bounds the formula from above by a polynomial
    ([`polyUB.ts`](https://github.com/frzyc/genshin-optimizer/blob/39eccbe927/libs/gi/solver/src/GOSolver/BNBSplitWorker/polyUB.ts)),
    then turns that into a linear bound whose monomials are fitted by LP over the stat box
    ([`linearUB.ts`](https://github.com/frzyc/genshin-optimizer/blob/39eccbe927/libs/gi/solver/src/GOSolver/BNBSplitWorker/linearUB.ts)).
  - Each artifact then has a per-artifact contribution. An artifact is dropped when its contribution plus the best of the
    other slots cannot reach the current top-N threshold.
  - Sub-problems are split on the set, or on the stat value that most reduces the approximation error
    ([`heuristicSplitting.ts`](https://github.com/frzyc/genshin-optimizer/blob/39eccbe927/libs/gi/solver/src/GOSolver/BNBSplitWorker/heuristicSplitting.ts)).
  - The simpler `DefaultSplitWorker` splits by set first (the slot with the fewest sets), then by chunks of artifact ids.
- **Enumeration.**
  [`ComputeWorker.ts`](https://github.com/frzyc/genshin-optimizer/blob/39eccbe927/libs/gi/solver/src/GOSolver/ComputeWorker.ts)
  re-prunes each chunk, then enumerates the Cartesian product recursively with a precompiled formula. It keeps builds at or
  above the threshold and trims to topN once 1,000 accumulate.
- **Workers and top-N.** Web Workers report interim top values. The coordinator merges them and **broadcasts the new
  threshold** to every worker, so all workers prune against the global K-th best.
- **Newer generic solver.** [`libs/game-opt/solver`](https://github.com/frzyc/genshin-optimizer/tree/39eccbe927/libs/game-opt/solver/src):
  - work items carry build counts, and idle workers steal work by quota;
  - every sub-work is pruned again by the pando engine
    ([`prune.ts`](https://github.com/frzyc/genshin-optimizer/blob/39eccbe927/libs/pando/engine/src/optimization/prune.ts):
    ranges, monotonicity, `pruneBottom` = never in the top N);
  - incomparable (non-monotone) keys are split first;
  - the inner loop is generated with `new Function` and trims to top-N every 3,000 results.
- **GPU:** none.

### 1b. Fribbels' hsr-optimizer: MIT licence (our submodule)
- **Pre-filters** in [`relicFilters.ts`](https://github.com/fribbels/hsr-optimizer/blob/31644d941e/src/lib/relics/relicFilters.ts):
  - equipped, enhance level, grade, exclude, main stat and set filters;
  - main stats upscaled to a target level;
  - **`minWeightedRolls`**, which in this version stands where the old "top %" filter was: a relic whose weighted
    substat rolls (user weights, `weightedSubstatMinRolls`) fall below the threshold is dropped unless the character wears it;
  - **rank filter**: relics worn by higher-priority characters are excluded, which is a greedy, order-based answer to exclusivity.
- **Set logic** ([`relicSetSolver.ts`](https://github.com/fribbels/hsr-optimizer/blob/31644d941e/src/lib/optimization/relicSetSolver.ts)):
  - an allowed-set-combination matrix;
  - a semi-join reduction that drops relics whose set cannot appear in any valid tuple;
  - an exact count of the valid permutations.
- **CPU search** ([`optimizer.ts`](https://github.com/fribbels/hsr-optimizer/blob/31644d941e/src/lib/optimization/optimizer.ts),
  [`optimizerWorker.ts`](https://github.com/fribbels/hsr-optimizer/blob/31644d941e/src/lib/worker/optimizerWorker.ts)):
  - brute force over the permutation index, in runs of growing size, on a worker pool;
  - every task is given a **rising min filter**: the current K-th best of a fixed-size min-queue, read at dispatch time;
  - within a permutation, it exits early on cheap basic-stat filters before computing combat stats.
- **WebGPU** ([`webgpuOptimizer.ts`](https://github.com/fribbels/hsr-optimizer/blob/31644d941e/src/lib/gpu/webgpuOptimizer.ts),
  [`webgpuReadme.md`](https://github.com/fribbels/hsr-optimizer/blob/31644d941e/src/lib/gpu/webgpuReadme.md)):
  - the same kernel in WGSL, one f32 out per permutation;
  - the GPU is "a very fast filter": JS recomputes the full stats only for survivors above the threshold;
  - batches whose results overflowed the buffer are revisited with a tighter threshold;
  - the readme reports about 1-2.2 billion permutations per second.
- **"Maxima" search tree.** In
  [`searchTree.ts`](https://github.com/fribbels/hsr-optimizer/blob/31644d941e/src/lib/worker/maxima/tree/searchTree.ts),
  used by the benchmark scoring (`computeOptimalSimulationWorker.ts`). This is the one part shaped like our problem, a
  black box searched with few evaluations:
  - partition search over regions of substat counts: a region is split at its midpoint and a representative is evaluated;
  - two priority queues: best damage (exploitation) and largest volume (exploration);
  - a cache by point id, and a feasibility validator;
  - it stops after an adaptive window with no improvement.

### 1c. gcsim: AGPL-3.0 (ideas only, never code)
Its substat optimizer
([`opt_damage.go`](https://github.com/genshinsim/gcsim/blob/d893c42dbb/pkg/optimization/opt_damage.go),
[`substatoptimizer.go`](https://github.com/genshinsim/gcsim/blob/d893c42dbb/pkg/optimization/substatoptimizer.go))
is the closest analogue to ours: the score is a full combat simulation.
- Gradients are finite differences per character per substat, and the noise is removed at the source (an expected-crit
  damage collector, burst-energy noise ignored). That is why **25 iterations per gradient** are enough.
- It starts with every relevant substat at its cap, then removes greedily the substat whose loss hurts least: 5 or 2 rolls
  at a time first, then 1 (coarse to fine).
- The **gradient is recomputed after each step**, and substats whose gradient is about 0 are dropped from later steps.

### 1d. Others
- "Wanderer's Optimizer": I found no public source or description, so it is not covered here.
- General techniques that are relevant:
  - successive halving / Hyperband (multi-stage budget, keep the top fraction);
  - racing (F-Race / irace: evaluate candidates instance by instance and eliminate those already beaten). Our 5 HP scales
    play the role of the instances;
  - the sequential probability ratio test (stop sampling once a decision is clear);
  - surrogate / Bayesian optimisation.

## 2. Why their main trick does not carry over as is
GO and Fribbels are fast because the objective is a **closed-form, mostly monotone function of stats**. That makes their
bounds real proofs (dominance, interval ranges, LP-fitted linear bounds), so billions of builds can be skipped *exactly*,
and the rest is brute force at about 10^9 builds/s. Our objective is a simulated fight scored in steps:
- it is not monotone in SPD (Archer must stay slower than Sparkle, `core.ts SPD_ORDER`);
- it changes sign under ±4% enemy HP;
- relic 11890 shows that a "best case" computed from extreme rolls is not an upper bound.

So for us any bound can only **rank** candidates (as `proxy.ts` does). It can never prove a candidate unnecessary. The ideas
that do carry over are the ones that (a) avoid re-running identical work, (b) stop as soon as a *rule's* outcome is decided,
or (c) spend sims where the decision is still open.

## 3. Ideas for our optimizer, ranked

### 3a. Exact (same answer, fewer sims or less wall time)

| # | Idea | Where | Expected saving | Risk to exactness | Effort |
|---|---|---|---|---|---|
| E1 | **Content-addressed sim cache, shared across pools and runs** | `sim.ts` (wrap `SimPool.run` / `evaluateTeams`), `value.ts scaledJudge` (`keyOf`), `sim.ts makeRosterEvaluator` (`teamPart`) | Within a run, small (≈2-5%; details below). Across runs, large: a re-run gets every sim it already did for free | Low, if the key is complete (mitigations below) | ~1 day |
| E2 | **Scale-by-scale evaluation, exact early exit for the levelling decision** | `value.ts` (`value()`, `judge.ensure` in stages), `upgrade.ts` loop | About 35-50% of the ~33k relic sims (rough, below) | None for P(worth levelling), the stop tree and the instructions. E[gain] / value columns become partial for the outcomes it stops early | ~1 day |
| E3 | **Incumbent deadline (MoC)**: stop a candidate's sim once it passes the current team's clear AV without clearing | NouSR run option (stop at AV T) + `search.ts` / `makeRosterEvaluator` (cache entry flagged "≥ T") | Wall time only, on clearly losing candidates; guess 5-15% of MoC search time; nothing for PF / AS (fixed length) | None for accept / reject; reports and the gate must re-run the full sim | 1-2 days (NouSR change) |
| E4 | Fork the 5 HP-scale runs at the first HP-dependent event (one shared prefix, 5 continuations) | NouSR battle snapshot + `sim.ts` | Maybe 30-60% of the time of 5-scale sims | Medium: every HP-reading effect must count as a fork point (kills, phases, HP%-based kit effects); a missed one silently corrupts results | High; defer |

E1 in detail.
- **Key**: hash of
  - the code and data version: git tree hashes of `tools/nousr`, `framework/optimizer` and `tools/nousr/data`, plus a hash
    of the working-tree `git diff`;
  - the scenario text and its overrides, *including* `hpScale`, stage, stage buff and kit options;
  - the enemy count;
  - each member's relics **by content**, without `_uid` / `location` / `lock` / `discard`. NouSR's
    `kernel/fribbels/scannedRelics.ts` states that the simulation uses neither `location` nor `_uid`.
- **Value**: the raw `SimOut`, independent of the objective, so `--moc-score` / `--pf-score` switches reuse it too.
- **Wins within a run**:
  - the benefit check's scale-1 sims repeat builds the search already simulated (they sit in a separate `scaledJudge`
    cache and pool): about 1/5 of the gate's sims;
  - upgrade's "relic as it is" copy (`now:<uid>`) placed on its own holder is exactly the base build, yet it is
    re-simulated today because the uid differs.
- **Wins across runs**:
  - re-running upgrade with a larger `--top` reuses the earlier relics' ~33k sims;
  - recon after upgrade reuses the ~2.4k baseline and probe sims;
  - Starward re-runs get, for free, what `--entry-builds` / `--joint-from` now do by hand.
- **Mitigations**:
  - re-simulate a random 1% of hits and abort on any mismatch. The sims are deterministic, so this check is exact;
  - a `--no-cache` flag;
  - `value.ts selfTest` must bypass the cache: its copies would all be hits, and the self-test would become meaningless.
- **Hygiene**: keep the cache out of git (as with `.gamedata*`).

E2 in detail.
- The rule in `value-rules.ts passes` needs a gain > 0 at **every** scale. A mode can pass only if its best-by-mean placement
  passes. So if every placement of the +15 copy in a mode has some scale ≤ 0, that mode cannot pass, and
  `levellingGain` cannot pass there either (with the +15 copy not equipped, the per-scale difference is −(as-is gain) ≤ 0).
- Implementation:
  1. Simulate scale 1 for all placements.
  2. Simulate further scales only for placements still positive.
  3. Simulate the as-is relic only for compositions where some mode can still pass.
- Basis for the estimate:
  - 94% of compositions fail;
  - in this run's logs a best placement's gain is positive at about 61% of scales, and that rate is likely lower for the
    other placements;
  - so about 2.3 of 5 scales are run per placement.
- The **robust.ts gate** cannot use this exactly: it undoes the failing group with the lowest *mean*, which needs every
  scale. See A4.

Ideas that are exact but not worth doing:
- GO-style dominance pruning: the proxy order already puts a piece dominated in every stat behind the one that dominates it,
  and only the top 3 + 2 per slot are tried.
- More parallelism: the pool is ~92% busy (7,268 sims / 743 s wall vs 10.7 sims/s busy).

### 3b. Approximate (fewer sims; the answer may differ, so report how it was decided)

| # | Idea | Where | Expected saving | Risk to exactness | Effort |
|---|---|---|---|---|---|
| A1 | **Sequential stopping per relic** (an SPRT on P(worth levelling) against `--stop-p`): simulate compositions in probability-weighted order in batches of 4 and stop once the root decision is clear | `upgrade.ts` per-relic loop (`pickCompositions` becomes a stream) | Stopping zero-hit relics at 12 compositions: ~7.5k sims (21% of the run); at 8: ~10k (28%) | With 0 of k hits, P(true P(worth) ≥ 0.2) ≤ 0.8^k: 7% at k = 12, 4% at k = 14. Today's method is already approximate (24 of 35-56 compositions, nearest-fill). Print "decided after k" per relic | ½ day |
| A2 | **Successive halving over upgrade candidates**: stage 1 = 2x more relics at 6 compositions x scale 1; stage 2 = the full method for the top half | `upgrade.ts` (between the prefilter and the per-relic loop) | Same budget, a better shortlist: the prefilter correlates only 0.25 with E[gain], so its cut is the weakest link | One-scale stage-1 values flip sign ~40% of the time: rank by expected value, not by pass/fail | 1 day |
| A3 | **Proxy learned from sims already run, refreshed after moves** (gcsim recomputes its gradient each step): ridge regression of score deltas on stat deltas, seeded by today's probes | `core.ts memberWeights` / `search.ts` (`proxy` becomes updatable) | Could halve the 1,404 probes per Starward run (~10% of sims); better candidate order where 7 of 8 joint searches stop on budget | The proxy only orders: every accepted move is still a sim, but the local optimum reached may change | 1-2 days |
| A4 | **Racing in the benefit check**: measure each undo group at scale 1, continue only with groups still passing; undo the failing group with the lowest mean *measured so far* | `robust.ts gateMoves` | Up to ~half of the gate's sims (≤ ~10% of a Starward run) | The undo order can differ from today's, so the final build can differ | ½ day |
| A5 | Non-linear proxy for damage dealers: Fribbels' own closed-form combo damage (captures CRIT Rate x CRIT DMG, set conditionals) blended with the sim weights | `proxy.ts` | Better ordering, fewer wasted candidates (unknown) | As A3 | 2 days |
| A6 | Coarse-to-fine moves (gcsim) / region search (Fribbels' maxima tree) for "what relic would be ideal" questions | a future tool, not today's | n/a (no current caller) | n/a | n/a |

## 4. What NOT to copy, and why
- **Brute force over permutations, and GPU kernels** (Fribbels, GO's enumerators). Our cost is sims, not combinations: the
  search never needs more than a few hundred candidates, and a whole NouSR battle cannot be ported to WGSL.
- **Bounds treated as proofs** (GO `pruneArtRange` / BNB, Fribbels' min filters used to discard). They are valid only for
  monotone closed forms. Our objective is a non-monotone step function (SPD order rule, HP-scale sign flips, relic 11890).
  Use bounds to rank, never to exclude without a sim.
- **Fribbels' rank filter for exclusivity** (priority order). It reintroduces order dependence. We already search rosters
  jointly with swaps; `mergeBuilds` uses a priority order only to build the *start* of the joint search, which is the right
  place for it.
- **Hand-weighted substat filters** (`minWeightedRolls`). Our weights come from the sim; hand weights would undo the
  "trace to the sim" rule.
- **Top-N result lists and threshold broadcasting** for their own sake. We want one recommended build whose every move passes
  the benefit check. Keeping the top N buys nothing; the useful part (an incumbent threshold) is E3.
- **Bayesian optimisation with Gaussian processes**: a step-function objective, many discrete and linked variables (swaps,
  sets), and opaque results. It costs trust for little gain over A1-A3.
- **Code**: gcsim is AGPL-3.0 (ideas only). FiniteHSR has no licence (read only). GO and Fribbels are MIT, so their code
  could be reused with the notice, but nothing proposed here needs their code.

## 5. Suggested order and how to check each step
1. **E1 (cache)**. Test: a run with a cold cache, then a warm re-run, must give byte-identical JSON; the hit
   spot-checks must never mismatch.
2. **E2 + A1 in the upgrade planner**: the largest absolute win. Rough combined guess: 66 min becomes about 30 min (the two
   overlap, so the savings do not add). Test: on a fixed relic set, E2 must reproduce every `instruction` and tree of a
   full run; A1 must list the relics whose decision changed against a full run.
3. **A3 (online proxy)**, then **A2**. Judge them by the final objective at the same sim budget on the three Starward periods.
4. E3, A4 and A5 only if profiles show the time is there; E4 only with a full list of HP-dependent effects.
