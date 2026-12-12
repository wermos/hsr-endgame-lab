# Chance-priced banked MoC nodes in the value engine (design, 2026-12-13)

Decision (user, 2026-12-12, CLAUDE.md "Chance-priced banked nodes"): a banked MoC node whose expected-value (EV) replay wipes is
valued by its **clear chance** in the value engine (`value.ts`, shared by `--recon`, `--upgrade`, `--farm`, `--set-ceiling`), not
by its EV run. Until now rule F-09 (review-harsh-2026-12) marked every node with downed allies at enemy HP x1 NOT VALUED, so MoC
1036 Node 1 (archer_rmc, banked at 0 Cycles Used with `policy=n1_video`) gave Archer, Rin Tohsaka, Sparkle and the Trailblazer
(Remembrance) no MoC value at all, while the play clears in roughly 27-44% of seeded attempts (ledger 162) and its EV run deals
64% of the HP and loses all four.

## The question the price answers

"If I wear relic X, how much more likely is one attempt at this node to reproduce the result I banked, and what is that worth in
the engine's units?" The node is already cleared; its value is the chance of doing it again (a later re-attempt, the next period
with the same team). The EV run can't see that chance: it is one fixed timeline that wipes.

## Options considered

| | What | Verdict |
|---|---|---|
| A | Keep F-09 (not valued) | Status quo; the user decided against it for banked wiping nodes. |
| B | Price the EV run anyway (the wipe's not-cleared AV) | Measures how far a losing timeline gets, not the chance of the win the player banked; F-09 exists because that is survival, not stats. Rejected. |
| C | Monte Carlo mean of plain AV over seeds | Mixes the not-cleared penalty (a modelling constant, ~thousands of AV) with real clears; one extra clear in 200 seeds would swamp every other node. Rejected. |
| D | Chance of the banked result per attempt, priced as expected banked cycles after R attempts (this note) | The number a player reads ("31% -> 36% per attempt"), priced in the same cycles-as-AV unit as every other MoC node. **Chosen.** |

## The design (D)

1. **Scope.** A node is chance-priced when all hold: its mode is MoC, the Starward run JSON lists it as banked (`banked`: `n<k>` ->
   the team fielded on node k), the engine counts MoC as plain AV (`--moc-score av`, the value engine's default), and its EV
   baseline at enemy HP x1 has downed allies. Every other node keeps EV pricing and F-09 exactly as before (a banked node whose EV
   run is clean is EV-priced; an unbanked downed node stays NOT VALUED). Under `--moc-score cycles` the node stays NOT VALUED and the
   line says why (the cycles roster cost has no per-node price to put a chance into: refuse rather than approximate).
   `--no-chance-pricing` restores F-09 for every node (the old engine; used to prove the other nodes do not move).
2. **Measurement.** Seeded Monte Carlo at the stage's own HP (scale 1 only), drawing what Starward's setting check draws
   (`SimTask.monteCarlo`: enemy targets, crits, the enemies' targets of allies, and the enemies' Imprisonment of allies), on the
   setting the node was banked with (the run's joint setting; no other setting is tried: the banked play is the play). Seeds
   `--chance-seed` (1) .. + `--chance-seeds` - 1, the SAME seeds for the baseline and every placement (common random numbers), so
   each placement's change is a paired difference per seed.
3. **Event.** One attempt matches the banked result: it clears in at most B game Cycles Used (NouSR cycle - 1), B per node from
   `--banked-result <node>=<cycles>[,...]` (e.g. `1=0`). Without it the event is "clears at all" and every report line says so.
   An attempt that clears in fewer than B counts as B (conservative; for B = 0 nothing changes).
4. **Primary output (what a human reads).** Baseline p = k / n with its Wilson 95% interval; per placement p' and the paired change
   p' - p with its SE (from the per-seed differences, so it is far smaller than two independent intervals would suggest), e.g.
   "Node 1 chance 31.0% -> 35.5% (+4.5 +- 1.5 points)".
5. **Price in the engine's units.** With R attempts (`--attempts`, 3, as Starward) P_R = 1 - (1 - p)^R; expected banked cycles
   E = P_R x B + (1 - P_R) x F, with a fallback F for "all R attempts failed" (`--chance-fallback`, game cycles; default B + 1,
   stated in every report). The engine prices a MoC node as minus its plain AV to clear and converts AV to cycles at 100 AV per
   cycle (`toUnits`: AV / 100 / bar width), so a chance node's value is -100 x E AV and a placement's gain is
   100 x (F - B) x (P_R(p') - P_R(p)) AV, in error-bar units through the same `toUnits` (bar of the team on that node). Without
   `--banked-result` F - B is 1 cycle (`--chance-fallback` needs a banked result). Example: p 31% -> 36%, R = 3, F - B = 1:
   P_R 67.2% -> 73.8%, a gain of 6.6 AV = 0.066 cycles.
6. **Paired samples and the noise rule.** Each seed gives a paired sample d_i = c x (x'_i - x_i) (x = 1 when the attempt matches),
   c = 100 x (F - B) x the secant slope (P_R(p') - P_R(p)) / (p' - p) (the derivative R (1 - p)^(R - 1) when p' = p). So mean(d) is
   the price gain exactly and mean(d) > k x SE(d) (`--noise-k`) is the paired test on the chance itself. "Worth" adds the engine's
   1% floor against the MoC roster value with this node at its chance price (the EV roster value holds the wipe's not-cleared cost,
   which would make the floor meaningless here). The samples carry their pairing (`pairing` = node and seed set) and base, so
   comparisons downstream (levelling: +15 vs as is; set ceiling: option vs option) pair per seed when both sides are on the same
   chance node, pair per HP scale as before when both are EV, and otherwise compare unpaired (difference of means, SEs in quadrature)
   (`value-rules.ts` `gainPasses`).
7. **Placements that cross pricing kinds.** A swap that touches the chance node and another node (the relic is worn by a member of
   another node) is not valued (reason given): its gain would be a chance price plus an HP-scale price with no common pairing, and
   moving a relic off a cleared node's character resets that node in game anyway (MoC relic lock, 2026-12-10).
8. **What does not change.** The placement screen (proxy weights and measured set bonuses) still reads the node's EV runs: it only
   orders placements, every value is simulated. The other nodes' roster value (`rosterBase`, the 1% floor of EV placements) is left
   as it was, so every non-chance number is byte-identical. Sequential valuation (`setBase`, F-10) re-measures the chance baseline
   on the new build. Pricing elsewhere stays EV (decision "Random targets", 2026-12-09); this is the one place a chance enters a
   price, by the user's decision of 2026-12-12.

## Deviations from the brief (lead's recommended design) and why

- No setting alternatives on a chance node (the brief left it open): the banked play is fixed; re-picking a setting by EV on a
  wiping node would pick by the depth of a loss.
- Cross-kind swaps are not valued (point 7) rather than combined.
- `--moc-score cycles` refuses (point 1).
- The 1% floor uses the roster with the node at its chance price (point 6), not the EV roster value.
- "Clears in fewer than B" counts as B (point 3), so the price is a function of p alone and the per-seed linearization is exact
  in its mean.

## First measurement (2026-12-13; NouSR a835bf7, export 2026-12-10T15-43-36, Starward chain12 runs)

Node 1's baseline on the run's current builds: 5 of 200 seeds clear in 0 Cycles Used = 2.5% (95% 1.1-5.7%), 7.3% with 3 attempts,
expected banked 0.93 cycles at fallback 1. This equals Starward chain12's own line for the node ("chance per attempt, recommended
build: n1 <=0: 2.5%", same seeds), so the engine reads the node as Starward does; it is far below the 27-44% of ledger 162 (J1-c
gear), which is a question for the node's model or the export's gear, not for this pricing. A small `--upgrade` smoke run (8 relics,
4 compositions, 3 placements per mode) put every SPD-main Feet candidate on Archer there: 2.5% -> 15-21% per attempt at +15 (paired
SE ~3 points), 0.31-0.47 error bars, the largest MoC values of that run.

## Cost

One chance-priced placement = one battle per seed on the node (plus its EV run), in one pool task. Measured on MoC 1036 Node 1
(archer_rmc, policy=n1_video, 2026-12-13): the baseline's 200 seeds took 0.9-1.4 s on one worker (the runs wipe early, so a battle is
~5-7 ms); in a small `--upgrade` (8 relics, 4 compositions, 3 placements per mode) 151 chance runs took 38 s of wall time on 4
workers, ~1 s of worker time each, 11% of the run. A full `--recon` adds at most one chance run per box (<= 792: ~3-4 min on 4
workers); a full `--upgrade` at most (samples + 1) x placements per relic placed on the node. Default `--chance-seeds` 200: cheap
here, and it matches Starward's setting check (`--mc-seeds` 200, same base seed 1, so the baseline reproduces Starward's own
"chance per attempt" line for the node). 1,000 seeds would cost ~5 s per placement and narrow the baseline's interval ~2.2x.
