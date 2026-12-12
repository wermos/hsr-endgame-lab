# Engine-side gap sensitivity (2026-12-09): crits, downs, thresholds

> **Dated record (brought into main 2026-12-13, ledger 168).** Measured on NouSR f0b5343 + the branch `gap-measure-engine`
> (0e928c2 / 398d7bd), which was **not merged**: its `--random-crits` was superseded by `nousr run --random <n> --random-draw crits`
> (NouSR setting-mc, ledger 162), so `anchors/run.mjs --crits` below is not in main. Acted on since: crits and enemy targets of
> allies drawn in the Monte Carlo (162), the down-risk column (151, `framework/optimizer/downrisk.ts`, which cites this report),
> enemy CC (the Decaying Shadow's Imprisonment, 162). The numbers are the 2026-12-09 engine's.

Job gap-measure-engine (brief `.work/briefs/gap-measure-engine.md`, inventory `.work/reports/unmodelled-inventory.md`). **Measure,
not fix**: no default number changes. The three engine approximations: (1) crits are priced as expected values, (2) downs are
judged on expected damage, (3) thresholds (Energy, kills) are evaluated on averages. Each was measured against the EV run, the
anchors' error bars (`framework/optimizer/objective.ts`) and Starward's chosen rosters (`framework/optimizer/runs/starward-*.json`,
2026-12-09).

Engine: NouSR f0b5343 + **0e928c2** (+ 398d7bd, a test typing fix; branch gap-measure-engine): an opt-in `--random-crits` for `nousr run --random <n>` (DESIGN.md
"Crits, drawn on request"). The default and EV paths are unchanged (suite 3,448 green, `run.cjs --check` 0 of 42 differ;
mutations 8 of 8 caught). The anchors runner gains `--crits` (spread mode only, never `--write`). Everything below is **Computed**.
The per-seed probe and the scripts are local (`.work/scripts/`, not committed).

## Ranking by decision impact

| # | Item | Scenario | EV | Distribution | Error bar | Could it flip a decision? |
|---|---|---|---|---|---|---|
| 1 | Thresholds + crits on P46 | MoC 1036 n1, archer_rmc_p46 | clears cycle 1 (0 Cycles Used), 234.8 AV, Sparkle at 110 at the wave change | cycle-1 clear: **80.0%** of seeds (targets only), **61.0%** (targets + crits); every other seed is a wipe (4 downed), never a later clear | MoC n1 Archer: no anchor (nominal) | **No for the plan, yes for expectations.** P46 stays the only roster at <= 12 cycles. It is a 3-in-5 shot per perfect attempt, not a sure clear (see "P46"). Retries are free. |
| 2 | Downs (death risk) | PF 2028 n2, archer_robin (Starward's top 7 rosters) | clear, 0 downed (EV) | P(a character downed) **48.1%**, all after 300 of 450 AV | PF nominal +-5% | **Only under extreme pricing** (a down = the node scores 0): the best roster drops to rank 17 (archer_hyacine / herta_herta_dhpt / elation, 96,620, 2,380 under Prismatic). With partial pricing or retries, no flip. |
| 3 | Downs (death risk) | MoC 1036 n1, P46 | 0 downed (EV) | P(down) **53.9%** (downs at 207-216 AV, before the 234.8 AV clear) | - | Same event as row 1 (the wipe). The "no downed characters" star is at risk on n1 only. |
| 4 | Crits | AS 3022 n2, archer_hyacine (anchor) | 3,042 | 5-95% **2,975..3,042** (-2.2%..0); targets only: 0 spread | +-10% | No: inside the bar. |
| 5 | Crits | MoC n3 Herta + DHPT, MoC n3 Phainon, PF n1 Elation, AS n1 Elation, MoC n2 Elation, showcases | see table A | the same 5-95% ranges as targets only (means shift <= 0.15 cycle, PF clear AV -6) | unchanged | No: no bar widens. |
| 6 | Downs (death risk) | MoC / AS chosen teams | 0 downed | MoC n2 elation 0%, n3 phainon 0%; AS n1 elation_emc / n2 herta_anaxa / n3 phainon 0% (memosprites only) | - | No. |
| 7 | Thresholds (Energy at wave clears) | anchor teams | see table C | crowd fights leave the EV action order in every seed (random targets); the MoC wave-1 clear cycle moves in <= 4% of seeds; PF n1's clear falls into cycle 4 in 38-45%, AS n1's boss into cycle 3 in 25%, AS n2's into cycle 11 in 3.5% (crits only) | as above | No (already inside the spread bars, which score by AV / points). |

## A. Crits on the anchors (item 1)

`node framework/validation/anchors/run.mjs --spread 200 --crits` against `--spread 200` (targets only), the same seeds 1-200, on
the engine above (122 s each).

| Anchor | EV | Targets only, 5-95% (mean) | Targets + crits, 5-95% (mean) | Game: share of crit seeds at or beyond | Bar |
|---|---|---|---|---|---|
| AS n1 Elation points | 3,766 | 3,740..3,766 (3,760) | 3,740..3,766 (3,760) | 3,747: 24.5% | +-5% |
| AS n2 Archer + Hyacine points | 3,042 | 3,042..3,042 | **2,975..3,042 (3,027)** | 3,293: 0% | +-10% |
| MoC n2 Elation clear cycle | 3 | 3..3 | 3..3 | 2: 0% | [-2, 0] |
| MoC n2 Elation wave-1 AV | 83.5 | 83.5..83.5 | 83.5..83.5 | 68: 0% | - |
| MoC n3 Herta + DHPT clear cycle | 11 | 10..13 (11.27) | 10..13 (11.41) | 11: 47.0% | [-1, +2] |
| MoC n3 Herta + DHPT wave-1 cycle | 3 | 3..3 (3.03) | 3..3 (3.04) | 4: 4.0% | - |
| MoC n3 Phainon clear cycle | 10 | 8..11 (9.30) | 8..11 (9.34) | 10: 42.5%, 11: 6.5% | [-2, +1] |
| PF n1 Elation clear cycle | 3 | 3..4 (3.45) | 3..4 (3.38) | 3: 61.5% | - |
| PF n1 Elation clear AV | 342.2 | 311.4..386.2 (351.8) | 309.4..386.2 (345.8) = EV/seed - 1 -11.4%..+10.6% | 300: 0.5%, 290: 0% | [-11.5%, +18%] |
| Showcase Archer 5-cost clear | none | 200/200 none | 200/200 none | 1: 0% | - |
| Showcase Archer 6-cost clear | none | 18/200 clear in 1 | 18/200 clear in 1 | 1: 9.0% | - |
| Showcase Elation Yabuli clear | 3 | 3..4 (3.56) | 3..4 (3.65) | 1: 0% | - |

**Why crits barely matter here.** The carries sit at or near 100% CRIT Rate in these builds (probe, the kernel's own rate per hit):

| Carry | CRIT Rate |
|---|---|
| The Herta | 0.98 |
| Tribbie | 1.00 |
| Anaxa | 0.82 |
| Phainon | 0.76-0.96 |
| Archer | 0.94-1.00 |
| Sparxie team carry (1506) | 0.87-1.00 |

A hit at 100% CR has no crit variance. The variance comes from supports and sub-DPS at low CR: Rin (P46) **0.49**, Sparkle 0.22,
RMC 0.22, DHPT 0.19. Hyacine's team on AS n2 is the one anchor whose damage depends on a mid-CR hitter, hence its -2.2%.

## B. Downs on expected damage (item 2)

`nousr run --death-risk 2000` on every Starward candidate team x node. The 99 scenarios carry Starward's chosen setting per
team-node (`independent.settings`) and are generated by `.work/scripts/gen_starward.mjs`; P46 is added. P(down) is the share of
the 2,000 replays (random enemy targets) with a character downed (memosprites do not count). Cells show P(down) (EV result).

| Team | MoC n1 | MoC n2 | MoC n3 | PF n1 | PF n2 | PF n3 | AS n1 | AS n2 | AS n3 |
|---|---|---|---|---|---|---|---|---|---|
| elation | 0 (c2) | 0 (c3) | 0 (c2) | 0 | 0 | 0 | 0 | 0 | 0 |
| elation_emc | 0 (c2) | 0 (c3) | 0 (c2) | 0 | 0 | 0 | 0 | 0 (EV 3 down) | 0 |
| herta_anaxa | 58.1 (c11) | 5.9 (c14) | 67.8 (c14) | 0 | 0 | 0 | EV 4 down | 0 | 0 |
| herta_dhpt | 97.6 (c11) | 0 (c15) | 8.8 (c11) | 0 | 0 | 0 | EV 4 down | 0 (EV 4 down) | 0 |
| herta_herta | 53.4 (c12) | 16.0 (c16) | 66.6 (c14) | 0 | 0 | 0 | EV 4 down | 0 | 3.5 |
| herta_herta_dhpt | 96.3 (c14) | 0.1 (c15) | 94.2 (c12) | 0 | 0 | 0 | EV 4 down | 0 (EV 4 down) | 0 |
| archer_fuxuan | 7.7 (c4) | 0.2 (c8) | EV 4 down | 0 | 0 | 0 | EV 4 down | 0 (EV 4 down) | 0 |
| archer_hyacine | 63.7 (c5) | 0.2 (c10) | 100 (c10) | 0 | 0 | 0 | EV 4 down | 0 | 99.4 (EV 1 down) |
| archer_robin | EV 4 down | EV 4 down | EV 4 down | EV 4 down | **48.1** | 98.7 (EV 2 down) | EV 4 down | 0 (EV 4 down) | EV 4 down |
| archer_rmc | EV 4 down | EV 4 down | EV 4 down | EV 4 down | 21.9 | 98.5 (EV 3 down) | EV 4 down | 0 (EV 4 down) | EV 4 down |
| phainon_dhpt_sunday_sparkle | 0 (c6) | 0 (c16) | 0 (c9) | 0 | 0 | 0 | 2.6 | 0 | 0 |
| archer_rmc_p46 | **53.9 (c1)** | - | - | - | - | - | - | - | - |

AS n2 shows 0 even where the EV run downs the team: negative HP is allowed on that stage and the replay downs no one. Read those
cells as "not measured", not as safe.

**Roster check** (`.work/scripts/roster_downs.mjs`, Starward's ranked rosters with the P(down) above):

- **MoC**: no flip. The P46 plan (0 + 1 + 10 = 11) is the only roster at <= 12 cycles; its n2 elation and n3 phainon are 0%, so
  P(no downed character over the three nodes) = P46's 46.1%. That is the n1 wipe of row 1, which a retry clears.
  - Starward's best generic roster (archer_fuxuan / elation / herta_dhpt, 14 cycles): P(clean) 84.2%.
- **PF**: the chosen n2 team archer_robin has P(down) 48.1% in every top-7 roster; archer_rmc (ranks 8-16, 102,500 at best, still
  Prismatic) 21.9%.
  - By time, the downs build up late: by 300 AV ~4%, 350 AV ~12%, 400 AV ~28%, 450 AV ~52% (union bound over characters).
  - (A) A down = the node scores 0: the best roster is rank 17 (all 0%), 96,620 against 104,620; the Prismatic tier is lost.
  - (B) A down = the whole roster scores 0: same pick.
  - A down in PF does not end the fight (3 characters keep scoring), it comes in the last third, and PF has no "no downed" star.
    The realistic loss is a small share of n2's points, and retries are free. So **no flip in practice**.
- **AS**: the chosen elation_emc / herta_anaxa / phainon are all 0%: no flip.

## C. Thresholds on averages (item 3)

The per-seed probe records every action with the members' Energy and SP, and the state at each wave clear. 200 seeds, targets
only (t) and targets + crits (c). "Below" is the share of seeds whose Energy at that wave clear is under the EV run's (1 Energy
tolerance). Ultimate costs come from the kits' `MAX_ENERGY`.

| Scenario | Threshold the EV meets | Missed (t) | Missed (c) | What happens when missed |
|---|---|---|---|---|
| P46 MoC n1 | Sparkle 110 (full) at the wave-1 clear (134.47 AV) | 0% | **24.5%** | All 49 seeds wipe (0 clear). Archer's 2nd chain Skill at 134.47 AV does not finish wave 1, so no +10 kill Energy (77.5 vs 87.5). Archer chains on, and Sparkle's Ultimate is cast before the wave change. |
| P46 MoC n1 | Sparkle's Skill before her Ultimate in wave 2 (action 55) | 20.0% | 14.5% | Laughter Energy fills her early; she ults before her Skill turn. All these seeds wipe (the 10-seed finding, now 200). |
| P46 MoC n1 | RMC full (160) at the wave-1 clear | 0% | 0% | - |
| Phainon MoC n3 | wave 1 by cycle 3 | 0% | 0% | - |
| Phainon MoC n3 | DHPT 120 at the wave-1 clear | 68.5% | 64.5% | no cost: the clear cycle is 8-11 either way (table A) |
| Herta + DHPT MoC n3 | wave 1 by cycle 3 | 3.0% | 4.0% | the game's 4 (ledger 142) |
| Elation MoC n2 | wave 1 by 83.5 AV, wave 2 cycle 3 | 0% | 0% | - |
| PF n1 Elation | wave 3 (the clear) in cycle 3 | 45.0% | 38.5% | cleared in cycle 4 (the game cleared in 3 at ~290-300 AV); PF scores by AV, so this is the clear-AV spread in table A |
| PF n1 Elation | Sparxie 130 at the wave-1 clear | 55.5% | 74.0% | Sparxie's Ultimate earlier than the EV's at action 20 (91 / 57 seeds); no clear lost |
| AS n1 Elation | the boss by cycle 2 | 25.0% | 24.5% | killed in cycle 3; Yao Guang's Ultimate late at action 19 in 21 seeds (10.5%); points 3,740..3,766 (table A) |
| AS n2 Archer + Hyacine | the boss by cycle 10 | 0% | 3.5% | killed in cycle 11 (the -2.2% of table A); with crits Archer's Ultimate moves a turn early or late in 72% of seeds, mostly at no cost |

In the crowd fights (Phainon / Herta n3) every seed leaves the EV action order within the first ~20-50 actions (random targets
change who dies first). An "Energy below the EV" there is rarely a threshold that matters; the clear-cycle spread already holds
it, and the anchors' bars contain it.

### P46 in detail (MoC 1036 n1, `framework/nousr/archer-lc-moc12-node1.scenario.json`, team archer_rmc_p46)

| | Seeds | Cycle-1 clear | Wipe | Leaves the plan by |
|---|---|---|---|---|
| EV | - | yes, 234.8 AV | - | - |
| Targets only | 200 | **160 (80.0%)** | 40 | Sparkle's early Ultimate (Laughter Energy): 40 |
| Targets + crits | 200 | **122 (61.0%)** | 78 | wave 1 unfinished (Sparkle < 110 at the change): 49; Sparkle's early Ultimate: 29 |

Every seed that keeps the EV's action order clears at the same 234.8 AV; every seed that leaves it wipes. The plan has no slack:
it is all-or-nothing on two coin flips the EV run takes as certain. Ledger 147's chat estimate ("a perfect run fails ~1 in 7 on
Rin's crits") is now tested in the sim: a perfect run fails **~2 in 5** (39%), ~1 in 5 from targets and ~1 in 5 more from crits.
The probe does not say whose crit decides wave 1. Rin (CR 0.49) is the prime suspect, since Archer is at 0.94-1.00, but this is
unverified. For the four in-game attempts (ledger 146 / 147): each broke a plan rule, so they do not test this rate. Attempt 3
("Sparkle ~1 short at the wave change") is the quantity row 1 shows to be fragile.

## What is unverified

- **Crit granularity.** A multi-hit part rolls once in the draw (an upper bound on the spread). The game rolls per hit. Bounce exits
  are decided on expected crit damage, and hits priced over debuff states use the states' mean CRIT stats.
  - SW LV.999's Big Flipping Sword and the Elation / PF hits priced outside the kernel do not crit (DESIGN.md).
  - Per-hit rolls would narrow the spread, not widen it. So the conclusion "crits stay inside the bars" holds; the P46 61% may be
    pessimistic.
- **Builds.** Item 2 used the current builds on f0b5343. Starward's matrix used its relic-optimized builds on f71d758, so some EV
  results differ (e.g. elation MoC n1 c2 here vs c1 in Starward; PF n2 archer_robin 36,800 here vs 37,920). The P(down) of a
  relic-optimized build is not measured.
- **Death risk** replays the EV run's attacks only (targets random, damage expected). Crits on enemy attacks and the knock-on
  timing changes are not drawn. AS n2 cells are not measured (negative HP).
- **Which crit decides P46's wave 1** (above).

## Open questions

- **[Design · small]** Should Starward price down risk? Today it does not. Only PF n2 archer_robin (48%) is affected, and only under
  "a down = 0". Recommendation: no change; report P(down) next to the chosen roster (a column) instead.
- **[Design · small]** Should P46's plan carry its measured success rate (61% per perfect attempt in the sim) in Session J? It would
  set expectations for the retries. Recommendation: yes, as a note, with the two failure modes listed (Sparkle's Energy at the wave
  change; Sparkle's early Ultimate from Laughter Energy).
- **[FYI]** `--random-crits` stays opt-in (decision 3 of 2026-12-09 kept the price on EV). The anchors runner's `--crits` refuses
  `--write`, so the stored spread file stays targets-only.
