# How Starward picks a non-default setting: design options (2026-12-10)

Status: **built (2026-12-10) as the user chose: 1b + 2b with V2, p_min 0.2, R 3, crits and enemy targets of allies drawn.**
NouSR 010f4d4 (branch setting-mc), framework code on this branch: `starward.ts` steps (0b) and (2), `value-rules.ts`
`chanceToBeat` / `wilson` / `expectedBanked` / `clearByCycle`, `sim.ts` `SimTask.monteCarlo`. Results: section 7. Sections 1-6 are
the proposal as written before the choice.

## 1. The case: MoC 1036 Node 1, Archer / Rin / Sparkle / Trailblazer (Remembrance)

Run `runs/starward-moc-1036-12.log` (2026-12-10, NouSR 5335048, export 2026-12-10T02-04-25):

| | policy `base` (default) | policy `n1_video` (P46's play order) |
|---|---|---|
| (0) current builds, HP x1 | not cleared (89% of HP dealt), 4 downed | **234.8 AV, cycle 1 = 0 Cycles Used** |
| (0b) gain per HP scale x0.96 / 0.98 / 1.02 / 1.04 | | +12,553 / +12,634 / +44 / -975 |
| (0b) verdict | **played** | rejected: mean 6,064, SE 3,775, needs > 2 SE |

- The two relic moves of P46 are already worn in this export: 24372 (Planar Sphere +15 Sprightly Vonwacq, ATK% main;
  HP% 8.2%, CRIT Rate 6.4%, Effect RES 4.3%, SPD 6) on the Trailblazer, and 3279 (Link Rope +15 Sprightly Vonwacq, Energy
  Regeneration Rate main; DEF 42, ATK% 4.3%, Effect RES 7.3%, Break Effect 18.1%) on Sparkle. So step (0) already runs P46's
  gear, and 234.8 AV is P46's number (ledger 137).
- Read the per-scale gains as "clears / does not clear". At x0.96 and x0.98 the pick clears and the default does not
  (+12.5k each). At x1.02 and x1.04 **neither clears** (+44 and -975 are differences in HP left). The expected-value
  play clears for enemy HP x0.935-1.005 only (ledger 137), a margin of 0.5% of the stage's HP at x1.
- So the check's answer is true of the expected-value run: the play does not survive +2% HP. It is not the question
  that matters in game. There the HP is fixed; what varies is crits and targets, and a failed attempt can be retried.
  The user banked this play at 0 Cycles Used after several attempts (ledger 146 / 147).
- Then step (2) optimizes Node 1's relics for `base` (the verdict), never for `n1_video`.

## 2. What is random in a run (measured today)

`nousr run framework/nousr/archer-lc-moc12-node1.scenario.json --teams archer_rmc_p46 --random 200` (the P46 team, same
gear and play order):

- Random enemy targets alone (bounces, random-target groups; crits stay expected value): **160 of 200 seeds clear at
  234.8 AV (0 Cycles Used), 40 do not clear.** P(0 cycles) per attempt = 80% (95% interval 74-85%).
- Crits are expected value everywhere in NouSR. The kernel prices a crit hit with `cr x (1 + cd) + (1 - cr)` per hit
  (Fribbels `damageCalculator.ts` 188). With crits drawn, the 80% can only fall: the margin is 0.5% of HP. Archer's Skills in
  Mem's chain crit for sure at E1 (`cr` = 1), so they add no spread.
- Cost: the expected-value run takes 0.55 s; 200 seeds add 0.6 s (the kernel's prices are cached per build, so a seed is
  ~3 ms). The full Starward MoC run is 8,411 sims in 404 s on 8 workers. The 2026-12-09 decision kept Monte Carlo out of
  pricing because of the relic search (thousands of builds); a setting check needs it on a few dozen fixed builds only.
- Enemy hits on allies are expected value too: a single-target attack hits every ally by aggro share
  (NouSR `src/battle/enemies.ts` 14-16), also under `--random`. A down from focused hits only exists in the down-risk replay,
  which listens to the run and cannot change it. For P46 that replay gives 45% nobody downed (ledger 137), and the in-game
  attempts failed on downs and order (ledger 146 / 147). A Monte Carlo that draws crits but not these targets would be
  optimistic for exactly this kind of play.

## 3. Option 1: relics per setting (step 2)

| | what step (2) searches | extra cost (2026-12-10 MoC run) |
|---|---|---|
| **1a** (today) | the setting the check chose | - |
| **1b** | the default AND the x1 pick, where they differ; then every setting on every build searched for that team x node, and the check compares the best (setting, build) pairs | 13 of 33 team x node entries have a non-default pick: +13 searches, about +80 s on 404 s |
| 1c | every setting | 111 searches instead of 33: step (2) x3.4, about +460 s |

Measured on Node 1 (probes in `.work/runs-out/setting-mc/`: 3 candidates, elation / herta_anaxa / archer_rmc):

- Searched for `n1_video`, Node 1 alone: 234.8 -> **216.7 AV**, still 0 Cycles Used at x1.
- That build under `n1_video` still fails at HP x1.02 and x1.04: gains vs `base` +58 / +58 / -12,978 / -14,359. The
  cliff stays between x1.00 and x1.02.
- The **default** play on that same build clears at **275.0 AV (1 Cycle Used)** at all four scales. Searched for `base`,
  Node 1 never clears (99% of HP). So 1b with today's check plays the default on the `n1_video` build: **Node 1 goes from
  no clear to 1 Cycle Used. The 0-cycle play is still not found.**
- Side finding (pre-existing, not part of either option): in the roster step, the three teams' optima conflict (Sparkle's
  Link Rope, Head and Hands go to another team) and Node 1 drops to 77% of HP. The budgeted joint search climbs back to 95%
  only and recommends nothing, although the current build clears. See section 6.

## 4. Option 2: what the setting check measures

| | samples | for Node 1 | cost |
|---|---|---|---|
| **2a** (today) | the EV run at HP x0.96 / 0.98 / 1.02 / 1.04 | rejected (cliff at x1.005) | 4 sims per entry |
| **2b** | Monte Carlo at the stage's own HP: n seeds (200) of the game's randomness | see below | n seeds per entry |
| 2c | 2b at HP x0.98 / 1 / 1.02 | the x1.02 seeds would mostly fail (EV fails there) | 3 x 2b |
| 2d | no Monte Carlo: the HP window (largest scale that keeps the clear's cycle) must reach x1 + a margin | rejected for any margin > 0.5% | a few sims per entry |

**2b in detail (recommended):**

- NouSR (opt-in, on top of `BattleSetup.random`; the default run and today's `--random` unchanged):
  1. **Crits drawn** per crit hit: crit with chance `cr`; the hit deals EV x (1 + cd) / m or EV / m, with
     m = cr x (1 + cd) + (1 - cr). Break, Super Break and DoT have no crit and stay as they are. Effects that read the dealt
     damage see the drawn number. If a kernel hit stands for several in-game hits, one draw for all of them overstates the
     spread (conservative); the build checks this.
  2. **Enemy targets of allies drawn** where the game picks by aggro (a single-target hit lands on one ally, drawn by aggro;
     a bounce's hits each drawn; an AoE's main target drawn). Downs, energy from hits and on-hit triggers then follow the
     drawn ally inside the run.
- Two ways to turn the seeds into a verdict (a choice for the user):
  - **V1, best of R attempts, no fallback.** A setting's value = the expected best node cost over R attempts (the same
    `stageCost`, or PF / AS points), from the seeds. The pick replaces the default when it is better by more than 2 SE
    (bootstrap; `--noise-k`) and by at least 1% (`--gate-min`): today's rule shape with the game's randomness as samples.
    Conservative: a failed set of attempts is priced as a wipe even when a safe play exists.
  - **V2, checkpoint chance with the default as fallback (recommended).** The pick replaces the default when one attempt
    reaches a better result than the default's play (MoC: a lower game cycle than the default's EV cycle; PF / AS: at least
    `--gate-min` more points than the default's median) with a chance whose 95% lower bound is at least `p_min`
    (`--min-chance`, default 0.2). The default stays in the report as the fallback play, with the expected banked cycles after
    R attempts: P_R x pick + (1 - P_R) x default, P_R = 1 - (1 - p)^R. This is how the user plays a risky plan (P46: retry,
    keep the safe play) and what the user asked for: the chance of reaching the HP checkpoint by the cycle boundary.
  - Both: the pick is made on the EV run and tested on independent seeds, so the winner's curse (review F-08) stays handled.
- Next to every printed roster (shown, not priced, like the down risk): per node, P(clear by game cycle k) per attempt for
  the played setting, and the chance with R attempts.
- Pricing stays expected value (decision 2026-12-09): rosters and the relic search use the EV run of the chosen setting.
  The relic benefit check (step 5) keeps its HP scales; the same argument applies there, a possible later step.
- Cost: ~40 entries per check x 200 seeds x ~3-6 ms = 25-50 s of CPU, under 15 s on 8 workers; again after step (2);
  ~5 s for the roster column. About +30 s on a 404 s run. NouSR work: one change set of the size of the random-targets one
  (ledger 140), with mutation-checked tests.

Node 1 under 2b. Measured so far (targets drawn, crits and ally targets still EV): `n1_video` clears 0 Cycles Used in 80%
of attempts (74-85%); drawing crits and ally targets can only lower that. Worked through each rule:

| | default's play | V1 (R = 3) | V2 (p_min 0.2, R = 3) |
|---|---|---|---|
| 1a (P46 gear, default searched for `base`) | never clears (89% of HP, wipe) | **0-cycle play played** for any p well above 0 | **played**, fallback: none that clears |
| 1b (best pairs: `n1_video` 216.7 AV vs default 275.0 AV, 1 Cycle Used) | 1 Cycle Used at every HP scale | played only if p > ~0.84: a failed set costs ~13,250 vs a 58 AV gain, (1 - p)^3 x 13,033 = 58. **At 80% it is rejected** | **played** if p's lower bound >= 0.2; fallback 1 Cycle Used; at p = 0.8: P_3 = 99.2%, expected 0.008 cycles banked |

So the 0-cycle play is found under 2b with V2 whatever 1 is, and under V1 only while no safe play exists. The real p
comes from the build (crits and ally targets drawn); if it lands below 0.2 at its lower bound, V2 keeps the default and the
report says so.

## 5. Recommendation

**1b + 2b with V2 (p_min 0.2, R = 3; `--min-chance`, `--attempts`), crits and enemy targets of allies both drawn.**

- 2b asks the question that matters in game (the chance a play reaches its checkpoint by the cycle boundary, with the
  user's retries) instead of "would it survive +2% HP?", and it is the only option that admits P46. V2 keeps the safe play
  as the named fallback instead of pricing every failed attempt as a wipe.
- 1b gives each candidate play its own relics. On Node 1 it adds 18 AV of margin to the 0-cycle play and finds a robust
  1-cycle default play on the same build (the fallback the user would want to know about).
- Results: settings flip where the EV pick was rejected on HP scatter but wins on seeds (expected on archer_rmc n1; maybe the
  sp_reserve picks of the Herta teams); each flip prints its seed numbers. Bars and anchors do not change.
- Run time: about +110 s on the 404 s MoC run (1b +80 s, 2b +30 s); PF / AS similar in proportion.

Choices for the user: (i) 1b / 1a / 1c; (ii) 2b / 2c / 2d / keep 2a; (iii) V2 / V1; (iv) p_min and R; (v) whether to
draw enemy targets of allies in 2b (recommended; without it P46's chance is overstated).

## 6. Not part of these options (follow-ups seen in the probes)

- The joint search starts from the merged team optima. When a relic conflict there breaks an all-or-nothing clear, the
  budgeted search does not climb back, even when the current build clears (probe 1: Node 1 77% -> 95%, no recommendation).
  A fix: also start from the current build, or keep the better of the two starts.
- When the current roster fails a node, the build verdict reads "gain NaN cycle(s)" and recommends nothing, even when a
  searched roster reaches 12 cycles (probe 2: "+ SPD-lowering moves" 0 + 11 + 1 = 12, full stars; verdict "no gain").

## 7. Built: what Node 1 shows (2026-12-10, ledger 162)

Probe: Starward MoC 1036 with three candidates (elation, herta_anaxa, archer_rmc), 8 workers, no down risk
(`.work/scripts/setting-mc-probe3.sh`; outputs `.work/runs-out/setting-mc/probe3-r3.*`, `probe3-r5.*` with `--attempts 5`).

- **Policy gap found and fixed first.** In seeded runs `n1_video` let Sparkle fire a second wave-1 Ultimate whenever her energy
  filled early, which spent the Ultimate the play saves for wave 2. New NouSR policy quantity `<key>.ultimates_this_wave`; the
  variant's wave-1 Ultimate rule now has `sparkle.ultimates_this_wave max 0` (EV unchanged: 234.8 AV, 0 downed).
- **(0b), current builds (P46's gear):** `n1_video` reaches 0 Cycles Used in 17 / 200 seeds = 8.5% (95% 5.4-13.2%; targets only
  80%, crits only 63%, ally targets only 13%). Below p_min 0.2: the default plays (it does not clear: 1.5% of its seeds clear).
- **(2), 1b builds:** relics searched for `n1_video` give 213.5 AV and **63 / 200 = 31.5% (95% 25.5-38.2%) per attempt: passes;
  played.** P_3 = 67.9%, P_5 = 84.9%. The default does not clear on either searched build, so there is no clearing fallback.
- **Joint step:** the recommended joint build stays the current relics (the joint-search follow-up of section 6), so the roster's
  Node 1 is back at 8.5% per attempt; summary 0 + 2 + 13 = 15 cycles on the probe's three candidates.
- **R does not decide.** The verdict reads only the lower bound against p_min; R sets the reported P_R and expected banked result.
  `--attempts 5` gave the same picks (Computed: probe3-r5).
- **Flaw seen (for the user):** the pick's seeds are compared with the default's EV result, not the default's own seeds. Elation n1
  (0b): the pick beats "1 Cycles Used" in 31.5% of seeds and passes, while the default itself reaches 0 cycles in 32.5% of its
  seeds. A fair rule compares both plays on the same event (e.g. also require p_pick - p_default > 0, two-proportion test).
- Also seen: The Herta / Anaxa seeds often fail to clear in 30 cycles where EV clears in 11-13 (n3 pick: ~50% clear by cycle 27),
  as drawn enemy targets down allies the EV spread keeps alive (cf. down risk, ledger 151). Worth a look before trusting the chance
  numbers on long fights.
- Cost: 24 entries x 200 seeds = 284 s of the 660 s probe on 8 workers (long fights dominate).

### 7b. The fair version (user, 2026-12-10), built

The flaw above is fixed: the default's own seeds are scored on the same event, and a pick is played only when its Wilson
lower bound is >= p_min **and** the Newcombe (hybrid score) 95% lower bound of p_pick - p_default is > 0
(`value-rules.ts` `newcombe`, `chancePreferred`). Probe 4 (`.work/scripts/setting-mc-probe4.sh`, outputs
`.work/runs-out/setting-mc/probe4.*`, 674 s):

| step | node, pick | pick vs default (per attempt) | difference, 95% | verdict |
|---|---|---|---|---|
| 0b | elation n1 | 31.5% vs 32.5% | -1.0% (-10.1 to 8.1) | default kept (was played before the fix) |
| 0b | herta_anaxa n2 | | +2.5% | default kept |
| 0b | herta_anaxa n3, `sp_reserve` | | +15.0% (6.7 to 23.1) | played |
| 0b | archer_rmc n1, `n1_video` (current gear) | 8.5% vs 2.5% | | below p_min: default |
| 2 | elation n2, `yaoguang` | 48.0% vs 25.5% | +22.5% (13.1 to 31.3) | played |
| 2 | archer_rmc n1, `n1_video` (searched gear) | 31.5% vs 0.5% | +31.0% (24.5 to 37.7) | played |

Joint summary on the three candidates: 0 + 2 + 13 = 15 cycles (the joint step still keeps current relics, section 6).

**Which of the searched Node 1 moves matter** (CLI, `.work/scenarios/node1-moves.scenario.json`, 200 seeds, same draws;
0 Cycles Used per attempt): P46 gear 17/200 = 8.5%; Starward's full pick 63/200 = 31.5%; the same without RMC's Body 5850
61/200 = 30.5%; Rin's four Eagle of Twilight Line pieces alone 58/200 = 29.0% (but its EV run wipes: 4 downed); without pieces
worn by other characters 12/200 = 6.0%. Rin's SPD (143 -> 152, 4-piece Eagle) carries the gain; Sparkle's three pieces (SPD 160 ->
177) make the EV run clear; RMC's Body is noise and breaks her 4-piece Hero of Triumphant Song. Written up for the user as
test-plan J1-b (Rin's 4 + Sparkle's 3 moves; J1 kept).

### 7c. Correction: MoC relics are exclusive across the three nodes (user, 2026-12-10)

Relics worn by an already-cleared node's characters can't be used on another node: moving them resets that node. Step 2's
1b search (relics per setting) searches each team alone, so `n1_video`'s 31.5% build borrowed Anaxa's (Node 3) and Yao Guang's
(Node 2) pieces and its "played" verdict rested on a build the roster can't field. The joint step does keep relics exclusive, but it
runs after the verdict. Fix (not built): in step 2, hold the other nodes' current relics (the roster's other teams) out of each
team's pool, as the joint step does, and for banked nodes lock what they cleared with. A hand-run legal search (48 locked relics
removed) still finds a 4-piece Eagle for Rin from free pieces: 293/1000 = 29.3% vs 13.0% on J1's gear (test plan J1-b).

**Built (2026-12-10, user "do the fix"):** `--banked team@node` (`banked.ts`; README "Banked MoC nodes"): banked teams pinned to their
node, setting and relics kept, their relics locked out of step 2 and held in the joint search; step 2 also keeps a current-roster
team off its roster-mates' relics. Tests `banked.test.ts` (5; mutations 8/8 caught).

Probe 5 (`.work/scripts/setting-mc-probe5.sh`; export 2026-12-10T11-57-15 with Anaxa's Eagle pieces modelled back on him, which
puts exactly the 48 relics of the clear back on the two lineups; `--banked elation@2,herta_anaxa@3`, 406 s): both banked teams pinned
and unchanged, no locked relic in any other team's build (step 2 and joint). Node 1: step 2 searched `n1_video` without the locked
relics and found Rin 22906 / 18471 / 28181 / 25145 (no Eagle 4-piece), AV 218.3, **19.0% per attempt (14.2-25.0%) vs the default 1.5%:
fails p_min, default played**; summary 1 + 2 + 13 = 16. The hand-found legal build (Rin's 4-piece Eagle) reads 29.3% on 1,000 seeds.
**Limitation found:** the relic search scores builds by the expected-value run, which already clears Node 1 in 0 cycles with or
without the Eagle set, so it cannot see what raises the per-attempt chance; the chance check only reads the build EV found. A
search scored by the seeded chance (or the chance as a tie-break among builds EV cannot separate) would be needed; not built.
(The probe banked `herta_anaxa`, the Hyacine version; the real Node 3 lineup is `herta_dhpt`: use `--banked elation@2,herta_dhpt@3
--current elation,herta_dhpt,archer_rmc`.)

### 7d. Chance search, built (user "build it here", 2026-12-10)

Where the x1 pick's EV build already clears a MoC node in fewer cycles than the default's (`value-rules.ts` `chanceSearchApplies`),
step 2 searches the pick's relics again, scored by how many of 100 seeded runs (seeds apart from the check's) beat the default's EV
result (`chanceScore`: k + 1 while the EV clear holds, else 0), a move needing a 10% relative gain; then a revert pass (`revert.ts`)
puts each moved slot back on the account's piece while the count does not drop. The build is held through the joint search
(`frozen`, merged first, kept out of the no-op prune) and is the reference of the EV benefit check; the roster report prints its
chance on current vs recommended relics. Banked teams' other nodes are skipped. README "Chance search".

Probe 6 (`.work/scripts/setting-mc-probe6.sh`; export 2026-12-10T11-57-15 with Anaxa's Eagle pieces modelled back on him; the real
lineups `--banked elation@2,herta_dhpt@3 --current elation,herta_dhpt,archer_rmc`), Node 1 `n1_video`: the EV search found Rin's
4-piece Eagle with Rope 7871 plus Sparkle 3342 / 24358 (42/100 search seeds); the chance search found nothing better; the revert pass
put Sparkle's two pieces back (49/100); the check read 75/200 = 37.5% (31.1-44.4%) vs the default 0%: played. The roster recommends
Rin's four moves (8183, 6240, 8139, 7871; 22906 already worn), 8.5% -> 37.5% on the check's seeds (difference 29.0%, 21.1-36.6%).
Three faults found on the way, fixed before the commit: the hold only applied when the chance search moved (the EV-found Eagle build
was pruned back to 8.5%); the joint search's no-op prune ignored `frozen` (with Sparkle reverted the held build had the current EV,
so the prune undid Rin's moves); banked teams' other nodes were chance-searched for nothing (~460 s).

1,000-seed reads of the builds (same draws as test plan J1-b): J1-b + Rope 7871 with Sparkle on J1 gear 38.9% (35.9-42.0%; test plan
J1-c), with Sparkle's two moves 35.7%, J1-b 29.3%, J1 13.0%. Ablation (Eagle 4-piece x Rope 7871): neither 13.0% (the Eagle Head /
Hands / Feet as a 2-piece: 13.2%, so the pieces' stats do nothing), Eagle 4-piece only 29.3%, Rope only 16.1%, both 38.9%. Seeded
action logs (a throwaway harness, `.work/scripts/seedlog.tmp.test.ts.txt`): the clear hinges on Archer's circuit at Sparkle's first
wave-2 turn (~178 AV) having Skill Points and Rin's Joint ATK (once per Rin turn); when Rin's Ultimate lands in the opening chain, only
the Eagle advance brings her next turn (~165 AV) before that circuit; the Rope makes that early Ultimate more frequent. Sparkle's SPD:
the MoC wave change restarts the cycle (150 AV), so 160 and 173 give the same two wave-2 turns; 173 + 1 / 2 / 3 SPD read 34.4% /
34.4% / 33.8% on 1,000 seeds (a third turn that fits on paper from ~175.5 does not help). The EV objective counted her SPD as a gain
because wave 1 ends ~9 AV sooner, which does not change Cycles Used: the case the chance search and its revert pass exist for.
Rin's planars (user, same day; 1,000 seeds on J1-c + Sparkle 3342 / 24358, 35.7%; the gear the user cleared with, Archer's Body 30918 and Sparkle's Rope 3279, reads 44.1%: test plan J1-c): a planar 2-piece hurts. Sprightly (Sphere 23413 + Rope 3279)
12.4%: its battle-start 40% advance puts Rin's first turn (37.3 AV) before Archer's opening chain (37.8 AV), which the play is built on
the reverse of. Giant Tree (Sphere 14986 modelled at +15 + Rope 7871, SPD ~159) 30.6%: her 4th turn moves just before Sparkle's 218 AV
turn. The Sphere's Quantum DMG main does nothing for the clear (HP% main what-if 39.9%). Rin's turn placement, not her stats, matters.
