# Pricing by attempts, not by the best case (design, 2026-12-25)

User (2026-12-25): "let's try to handle the root issue instead of random fixes like this". The root issue: the optimizer prices a
build by one expected-value (EV) run, which plays the fight with every hit at its average and every target by aggro. That run is
close to the best case. A change that only helps the attempts that go wrong (crits, enemy targets, the Imprisonment) is worth
nothing to it.

## The case that showed it (ledger 232)

Bronya had no Link Rope. On MoC 1037 Node 2:

| | EV run | Clears, 200 drawn attempts |
|---|---|---|
| No rope | 14 Cycles Used | 50.0% |
| Broken Keel 14634 | 14 Cycles Used | 63.5% |

The EV run already clears in 14 without the rope, so the search, the benefit check and the roster ranking all value the rope at 0.
Every relic choice faces the same blind spot; this one was just large enough to notice.

## Where the EV price decides today

| Step | Price now | Already by attempts? |
|---|---|---|
| Starward step 2 (relic search per team) and the joint search | EV, enemy HP x1 | no |
| Benefit check (keep a move only if it clearly gains) | EV at 5 enemy HP scales | no |
| Roster ranking (which team on which node) | EV | no |
| Setting check (Nemesis pick, policy, ...) | 200 seeded attempts | yes |
| Chance search (MoC x1 picks that beat the default) | 200 seeded attempts | yes |
| Banked nodes whose EV run wipes | seeded attempts | yes |
| Value engine: `--upgrade`, `--farm-plans`, set ceiling, `--stat-sweep` | EV at 5 HP scales | no |

The machinery for attempts exists (`mcPrefix`, early-stopping looks, `cannotReach`, the pluggable `evaluate` of the search). What
is missing is using it where the decisions are made.

## What attempts cost (measured)

- **Speed.** About 9-10 MoC Node 2 fights a second in one process (1,600 in ~170 s); the setting check plays ~31 MoC Node 1 seeds a
  second on 8 workers.
- **Noise.** Seeds pair weakly between two builds: from no rope to rope 14634, 50 attempts flipped to a clear and 23 the other way
  (36% of seeds changed). So a 13-point gain needs ~200 seeds to show (p = 0.002); a 5-point gain would need ~1,000.
- **Against EV.** Today one build costs 5 runs (the HP scales). By attempts it costs up to 200, about 40x, less with early
  stopping (most candidates are clearly not better after 50).

## What to price: the expected banked result

The quantity that matches how you play: **the expected banked result after `--attempts` tries** (best of k; MoC Cycles Used, PF /
AS points), read off the 200-seed distribution with no extra sims (order statistics of the sample). It rewards a build that clears
more often even when its best case is the same, and it already takes the retry into account. The benefit check's HP scales stand
for the same timing scatter the seeds draw for real, so the seeds replace them.

## Options

**A. Attempts everywhere.** Every build in every search, check and value-engine run is priced by seeded attempts.
- Most faithful.
- About 40x the sims: Starward from ~20 min to several hours; `--farm-plans` (9,400 sims) to days. Not practical as the default.

**B. EV to search, attempts to decide (recommended).**
- EV stays the cheap screen that proposes candidates.
- Every step that decides is priced by attempts: the benefit check (replacing the HP scales), the roster ranking of the
  finalists, and a final pass per team over each slot's top few candidates (including pieces EV calls a tie, and the baseline of
  an empty slot).
- The chance search, today only for MoC x1 picks, becomes this final pass for every node team (MoC, PF, AS).
- Value engine: EV screen, then attempts for the top candidates only.
- Cost: roughly 2-4x today's Starward wall time; the EV blind spot remains only in which candidates get proposed, and the final
  pass widens that list on purpose.

**C. EV over a few fixed seeds.** Replace the single EV run with the average of ~20 fixed drawn seeds everywhere.
- About 4x today's cost, deterministic.
- Too noisy for the gains that matter: with 36% of seeds flipping, 20 seeds cannot tell 50% from 63.5%.

## Recommendation

B. It puts attempts where decisions are made, reuses the chance-search code, and keeps run times usable. It reverses the
2026-12-09 decision (a) ("the EV run stays the optimizer's price"), so it would be a new dated decision. Build order:

1. The objective (expected banked result over k attempts) with tests on known distributions.
2. The benefit check by attempts.
3. The final per-slot pass, generalised from the chance search, for every node team.
4. Roster ranking of the finalists by attempts.
5. The value engine's top candidates by attempts.

Each step lands with tests, a rerun of today's MoC plan as its check (Bronya's rope must come out of it without help), and a
ledger row.

## Built (2026-12-25, option B; user: option A deferred to a later decision point)

| Step | Where | State |
|---|---|---|
| 1. The objective | `attempts.ts` | built: exact best of k from the sample, P(total <= target), paired bootstrap SE |
| 2. Benefit check by attempts | `robust.ts` `gateByAttempts`, Starward step (5) | built, the default (`--gate-by scales` keeps the old one) |
| 3. Final pass per slot | `finalpass.ts`, Starward step (4) | built for every node team (not merged with the MoC chance search yet) |
| 4. Finalists by attempts | Starward, after the summary | built (MoC: P(full stars), then the expected total) |
| 5. Value engine | `value.ts` `attemptCompare` and its users | built as option (a) below (user 2026-12-25: "Yes, top 5 by attempts") |

The check (ledger 233): the MoC run of ledger 232 again. Bronya's Link Rope came out without help (Sprightly Vonwacq 23393, +1.69
cycles expected banked, SE 0.49). The benefit check dropped 15 EV moves across the two rosters. Wall time 1,002 s on 16 workers
against 433 s on 6 before.

Seen in the check:
- The final pass took Phainon's Head at 2.1 SE; the benefit check, measuring with the other moves in place, then dropped it. With
  ~100 candidates per roster at 2 SE, a few false takes are expected; the benefit check is what cleans them.
- A build can win by attempts while its EV run wipes: The Herta's team with Herta on Head 13235 clears Node 2 within 9 in 7 of 200
  attempts (0 of 200 on current gear), yet its EV run goes down. The old price would have thrown it away.

## The value engine: what to price (decided 2026-12-25: (a), top 5)

The value engine (`--upgrade`, `--farm-plans`, set ceiling, `--stat-sweep`) values relics that outlive this period, so it uses
smooth measures on purpose: plain AV to clear per MoC node (`--moc-score av`) and uncapped PF points. The best of k banked
Cycles Used is a step function tied to this period's stages and the full-stars line. Options:

- **(a) Best of k of the smooth measure** for the top candidates only: per seed the AV to clear (MoC; a seed that does not clear
  counts the window) or uncapped points (PF / AS), expected best of k, in error-bar units as today. Keeps the long-term intent and
  sees per-attempt gains. About 40x the sims of today's check per candidate, so top few only.
- **(b) Leave it on EV at the HP scales** until a relic decision shows the blind spot.

Recommendation: (a), for the top 5 candidates of each run, once the user wants a farming or levelling decision again.
