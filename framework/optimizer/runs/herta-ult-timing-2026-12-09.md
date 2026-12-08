# The Herta / Anaxa / Tribbie / Dan Heng PT on MoC 1036 Node 3: Ultimate-timing policies (2026-12-09)

Job `herta-ult-timing` (user question, 2026-12-09). Follows ledger 76 (J3 recording), 82, 94, 122 and 123. Analysis only: no engine,
kit or scenario change.

**Status: UNVALIDATED** (simulated policies; MoC herta_dhpt bar [-2, 0] cycles, `objective.ts` `MOC_ANCHORS`). The J3 anchor
(`moc1036-n3-herta-dhpt-clear`, GAP, sim 13 vs game 11) covers only the default policy at enemy HP x1; this file reproduces it
(cycle 13, 1,351.2 AV, total 51,070,236 = the stored result).

Units: NouSR cycle; the game's "Cycles Used" = cycle - 1 (ledger 42). Game: cycle 11 (10 Cycles Used).

## Answer

1. **Yes, the sim reaches 12 and on average about 11.7, but through the Skill Point rule, not through Ultimate timing.** Computed:
   - **Anaxa uses her Skill only at SP >= 2 (Basic otherwise)** (`sp_a2`): mean 11.78 over 9 HP scales (default 13.11), 11 at
     4 of 9 scales, 13 at x1. Noise rule passed (109 +- 20 AV saved off x1).
   - With an Ultimate order on top: `sp_a2_herta_first` (The Herta's Ultimate goes first when several are ready) gives 12 at x1,
     mean 11.67. `sp_a2_b_anaxa_brk` (probe only: Anaxa holds her Ultimate in wave 2 until the Judge is broken) gives 12 at x1,
     mean 11.78, and 11-12 at every scale. `sp_a2_t3_herta_first` gives **10** at x1 but a mean of 11.89 (a lucky step).
     Against `sp_a2` none of these Ultimate orders passes the noise rule (+-30 AV): **once The Herta has SP, Ultimate timing is
     worth nothing measurable here.**
   - Ultimate timing alone, with the default SP rule: the best is `herta_ult_first` (12 at x1, mean 12.44; 47 +- 25 AV off x1,
     just short of the noise rule).
   - **Holding The Herta's Ultimate for a break window loses the fight.** Every such variant wipes at every scale, because the
     toughness comes from her Enhanced Skill ("Hear Me Out", 60 toughness), which her Ultimate unlocks. Without it the Judge's
     last layer in phase 2 is never emptied.
   - Holding Tribbie's Ultimate for a break costs a cycle (14 at every scale). Holding Anaxa's gives 11 at x1 but a mean of 12.44
     (not significant). The Dan Heng PT holds give nothing. "Fire when Tribbie's zone is up" changes nothing (the zone is up
     almost always).
2. **The gap is not explained by the recorded Ultimate order. It is partly explained by the recorded SP play.**
   - The recording's wave-2 Ultimate order, replayed in the sim (probe only: each unit fires as soon as it is ready and next in
     the recorded order), gives **14 at x1 and a mean of 13.89**. That is slightly worse than the default (13 / 13.11), not
     closer to the game's 11.
   - The recording's SP play: in wave 2 Anaxa used her Basic on 5 of about 14 turns (about 36%), Tribbie used her Skill on
     only 2 turns (Basic 15), and The Herta used 1 Basic. That is close to `sp_a2` (Anaxa Basic 42% of turns) and far from the
     default policy (13%). With the recorded order plus an SP reserve (`rec_order_sp_a2_t3`, `rec_order_sp_a2`, `rec_a_disc`)
     the sim gives 12-13 at x1 (means 12.9-13.8).
   - **So the recorded play accounts for at most about 1 cycle.** The rest (about 1-2 cycles at x1) sits inside the node's step
     noise: one policy moves by 1-3 cycles across x0.96-1.04, and at x1 the default run's second phase-2 break window ends with
     the Judge at 1.9% HP.
   - Mechanism (Observed vs Computed): the game's first phase-2 break window took the Judge from 56% (after the break) to 5%
     (51% of its HP; recording 536-617 s). The default sim deals 34% there (54.7% -> 20.8%). With the SP rule the sim deals 58-69%
     there, as much as the game or more (revives included). One variant (`sp_a2_t3_herta_first`, cycle 10) also shows the game's
     later pattern: the first revive soon after the recovery, while unbroken.
     The default policy's Anaxa / Tribbie Skills at SP >= 1 / >= 2 starve The Herta of Enhanced Skills inside the window. This
     is ledger 82's phase-1 finding, now in phase 2.
   - **For the anchor (the lead and the user decide):** following the recorded Ultimate order would not help (it moves the anchor
     to 14). Following the recorded SP habit (Anaxa's Skill at SP >= 2) is closer to the recording, but the anchor runs at x1
     only, and `sp_a2` at x1 stays at 13 (its mean is 11.8). Switching would not move the anchor's number; it would make the
     scenario closer to the play. See the design question below.
3. **No play guide passes the benefit check (V3).** The best robust policy (`sp_a2_herta_first`) gains 1.44 cycles over the
   default policy and 2.2 over the recorded-order replay. The first is smaller than the team's 2-cycle MoC bar; the second barely
   exceeds it, against a replay that overstates the cost of the user's order (it forces holds by order alone, see Caveats).
   **Within error bars (no recommendation).** The user already clears in 11 (10 Cycles Used). If the user wants to try one
   change in game: hold one SP for The Herta (Anaxa's Basic when SP <= 1) and cast The Herta's Ultimate before Tribbie's. This
   is a hypothesis, not advice, so no prediction was written (V1).

## Recorded play (J3 video `2026.12.07 - 01.44.18.52`, read for this job)

Method (Observed, frame reading; local scratch, nothing committed):
- The four Ultimate gauges in the HUD (order 1 Anaxa, 2 The Herta, 3 Tribbie, 4 Dan Heng PT) were read every 3 s through wave 2.
  An Ultimate is a gauge going from ready (glow) to empty; uncertain casts were checked frame by frame.
- Skill banners were classified by template matching (counts are lower bounds).
- The Judge's HP and toughness bar was read at the key times.

Game cycle boundaries are from ledger 82 (c5 367 s, c6 419.5, c7 508, c8 572, c9 641, c10 715.5, c11 789; wave 2 from about 270 s).

| Game cycle | Ultimates (video s) | Judge (bar) | Held after ready (s) |
|---|---|---|---|
| c4 | Anaxa 292, Tribbie 308, DHPT 335, Herta 340, Tribbie 365 | phase 1: x2 at 337, break ~366 | Herta ~10 (ready ~330) |
| c5 | Anaxa 373, Herta 388, Tribbie 411 | phase-1 break window | - |
| c6 | Anaxa 440, DHPT 459, Tribbie 481, Herta 484 | phase 2 from ~425 (x4); Name the Culprit mutes Ultimates ~465-469 | Herta ~24 (incl. mute), Anaxa ~8 |
| c7 | Anaxa 529, Tribbie 544, Herta 550 | x1 -> break ~534 (78% -> 56%) | - |
| c8 | DHPT 586, Anaxa 602, Tribbie 613, Herta 626 | 30% at 575, 12% at 600, recovery 617 at 5% | Herta ~14 (ready ~612, fired after the recovery) |
| c9 | Tribbie 670, Anaxa 685, Herta 694 | revive 1 (622-640, unbroken) to 100%; x3 660, x2 680-690 | - |
| c10 | DHPT 719, Tribbie 744, Anaxa 758, Herta 770, Tribbie 780 | break 2 ~700 (88% -> 42%); 1% at 770, revive 2 ~775 (43%) | Tribbie ~19 (ready ~725) |
| c11 | - | kill ~799 inside break window 2 | |

Order used for the replay: A T D H T | A H T | A D T H | A T H | D A T H | T A H | D T A H T.

Totals: Anaxa 7, Tribbie 10, The Herta 7, Dan Heng PT 4. The Dan Heng PT gauge looks the same full or ready, so his holds are
uncertain. The user's habits: Tribbie's Ultimate just before The Herta's (481/484, 544/550, 613/626); Anaxa's Basic on the turn
right after her own Ultimate (banners 293, 373, 527, 646, 757, each followed by her free extra Skill).

## Results (9 HP scales x0.96-1.04, x1 with death risk 2,000 trials)

`expr.` = expressible in the scenario policy language today; `probe` = needs a probe-only quantity (see Method). dAV = AV
saved against the default on the 8 scales other than x1 (PV-1), mean +- SE; rule = noise rule (mean > 2 SE). noDown = chance
nobody is downed at x1 (death-risk replay).

| Variant | What | Kind | x1 cycle | Mean cycle | Cycle per scale | dAV off x1 | Rule | noDown |
|---|---|---|---|---|---|---|---|---|
| `base` | anchor policy (all Ultimates when ready; Anaxa Skill SP>=1, Tribbie SP>=2) | expr. | 13 | 13.11 | 13 14 13 13 13 13 13 13 13 | 0 | - | 17% |
| `sp_a2` | Anaxa Skill at SP >= 2 | expr. | 13 | 11.78 | 12 12 11 12 13 13 11 11 11 | 109 +- 20 | GAIN | 4% |
| `sp_a2_herta_first` | + The Herta's Ultimate first in the list | expr. | 12 | 11.67 | 12 12 11 11 12 14 11 11 11 | 103 +- 30 | GAIN | 23% |
| `sp_a2_tribbie_last` | + Tribbie's Ultimate last | expr. | 13 | 11.89 | 12 12 11 11 13 14 11 11 12 | 111 +- 35 | GAIN | 23% |
| `sp_a2_b_anaxa_brk` | + Anaxa's Ultimate held in wave 2 for a break | probe | 12 | 11.78 | 11 12 11 12 12 12 12 12 12 | 131 +- 25 | GAIN | 5% |
| `sp_a2_t3_herta_first` | Anaxa SP>=2, Tribbie SP>=3, Herta first | expr. | 10 | 11.89 | 12 12 12 13 10 11 12 12 13 | 73 +- 19 | GAIN | 53% |
| `sp_a2_t3` | Anaxa SP>=2, Tribbie SP>=3 (ledger 82's reserve) | expr. | 12 | 12.22 | 12 12 12 13 12 11 13 13 12 | 58 +- 25 | GAIN | 52% |
| `herta_ult_first` | The Herta's Ultimate first in the list | expr. | 12 | 12.44 | 12 12 12 12 12 13 13 13 13 | 47 +- 25 | - | 17% |
| `tribbie_ult_last` | Tribbie's Ultimate last in the list | expr. | 13 | 12.67 | 12 13 13 13 13 13 13 12 12 | 27 +- 13 | GAIN | 17% |
| `tribbie_with_herta` | Tribbie's Ultimate only with The Herta's ready (or zone up) | expr. | 12 | 12.67 | 12 13 12 12 12 13 14 12 14 | -2 +- 24 | - | 55% |
| `herta_in_zone` / `all_in_zone` | Ultimates only inside Tribbie's zone | expr. | 13 | 13.22 | 13 14 13 13 13 13 13 13 14 | -11 +- 9 | - | 17% |
| `b_anaxa_brk` | Anaxa's Ultimate held in wave 2 for a break | probe | 11 | 12.44 | 11 13 13 11 11 13 13 14 13 | 39 +- 25 | - | 2% |
| `b_tribbie_l1` | Tribbie's held for the last layer or a break | probe | 12 | 12.89 | 13 14 14 13 12 12 12 13 13 | 17 +- 21 | - | 16% |
| `b_dhpt_nobrk` | Dan Heng PT's only while the Judge is not broken | probe | 13 | 13.00 | 13 x9 | 32 +- 12 | GAIN | 2% |
| `b_tribbie_brk` | Tribbie's held in wave 2 for a break | probe | 14 | 14.00 | 14 x9 | -113 +- 12 | LOSS | 2% |
| `b_herta_nobrk` | The Herta's only while the Judge is not broken | probe | 15 | 15.00 | 15 x9 | -205 +- 14 | LOSS | 7% |
| `b_herta_brk` (and every Herta-for-break variant: `_l1`, `_p2`, with Tribbie / Anaxa / DHPT) | The Herta's held for a break | probe | wipe | - | wipe at every scale | - | LOSS | 0% |
| `rec_order` | **recorded wave-2 Ultimate order** (replay), default SP | probe | 14 | 13.89 | 13 12 14 14 14 14 13 16 15 | -78 +- 46 | - | 6% |
| `rec_order_sp_a2` | recorded order + Anaxa SP>=2 | probe | 13 | 12.86 (7/9) | 12 13 13 13 13 13 13 wipe wipe | - | - | 2% |
| `rec_order_sp_a2_t3` | recorded order + Anaxa SP>=2, Tribbie SP>=3 | probe | 12 | 13.78 | 13 13 15 15 12 12 15 15 14 | -88 +- 37 | LOSS | 1% |
| `rec_a_disc` | recorded order + Anaxa Basic on a Disclosure target | probe | 12 | 13.00 | 13 13 13 13 12 14 14 12 13 | -20 +- 21 | - | 1% |

Full tables (51 variants): `.work/runs-out/herta-ult-timing/merged-vs-base.txt`, `merged-vs-spa2.txt`, `merged-vs-rec.txt`,
`mean-cycles.txt` (local).

Action counts, whole fight (sim trace; recording = banners, lower bounds):

| | Anaxa Basic / Skill | Tribbie Basic / Skill | DHPT Basic / Skill | The Herta Basic |
|---|---|---|---|---|
| recording, wave 2 | 5 / ~9 turns | 15 / 2 | 12 / 0 | 1 |
| `base` | 3 / 20 | 10 / 2 | 22 / 1 | 1 |
| `sp_a2` | 10 / 14 | 4 / 8 | 21 / 1 | 0 |
| `rec_order` | 4 / 21 | 9 / 5 | 24 / 1 | 2 |

## Method

- Engine: NouSR 85cf712 (`tools/nousr`, unchanged), parent 5f07e67 at the start. Account: the anchor's pinned export
  2026-12-07T04-11-37. Stage `moc-1036-12-node3`, targeting highest-hp, techniques as in the anchor scenario.
- Scratch probe (git-ignored): `.work/scripts/herta-ult-timing/probe.ts`, bundled with `vite.config.ts` (a copy of the sets-p46
  probe). It runs scenario team variants written by `mkjob.mjs` into scratch scenario copies under
  `.work/runs-out/herta-ult-timing/`. The framework scenarios are not edited. Every stage enemy's Max HP is scaled x f, with
  NouSR's death-risk replay (2,000 trials, seed 1, aggro bounce) at every scale, and the Ultimates and boss events are logged at x1.
- Probe-only policy quantities. They read state and change no game rule, but NouSR's policy language does not have them:
  - `battle.boss_broken`, `battle.boss_layers_left`, `battle.boss_phase`, `battle.boss_hp_share`, `battle.boss_tough_share`: the
    primary target's state (the Judge in wave 2).
  - `battle.replay_<unit>`: true when <unit> is next in the recorded Ultimate order.
  - Both are added by wrapping `Battle.prototype.quantity` in the bundle.
  - **Engine change, only described (not needed, given the results):** enemy-state policy quantities (Weakness Broken, toughness
    layers left, phase of the primary target or of a named stage enemy) would make break-window rules expressible in scenarios.
    The measured break-window holds gain nothing (Herta: wipe; Tribbie: -1 cycle; Anaxa, DHPT: not significant).
- Noise rule: `value-rules.ts` `significantGain` (mean > 2 SE) on the paired AV saved, on the scales other than x1 (PV-1); the
  scales are the sets-p46 9-point set.

Commands (from the repo root; Node via fnm):

```
cd tools/nousr && node node_modules/vite/bin/vite.js build --config ../../.work/scripts/herta-ult-timing/vite.config.ts && cd ../..
node .work/scripts/herta-ult-timing/mkjob.mjs all   # also: c, d, smoke; "x1" as a 2nd argument for x1 only
node .work/scripts/herta-ult-timing/dist/probe.js .work/runs-out/herta-ult-timing/job-all.json .work/runs-out/herta-ult-timing/all.jsonl
node .work/scripts/herta-ult-timing/analyse.mjs .work/runs-out/herta-ult-timing/merged.jsonl base   # or rec_order / sp_a2 as the base
```

## Caveats

- **Step noise dominates.** One policy spans 2-4 cycles over x0.96-1.04, so a single x1 run (the anchor) cannot rank policies
  within about 2 cycles. Means over scales and the noise rule are the comparison.
- **The replay is order-only.** It makes a ready unit wait for the recorded next caster, while the user's timing came from game
  time. It overstates the cost of the user's order wherever the sim's energy runs differently. The Dan Heng PT entries in the
  order are the least certain (full and ready look alike).
- **Death risk is unvalidated for this fight.** The user cleared with nobody downed, but the replay gives 1%-55% no-down at x1,
  and several deterministic runs wipe when the fight drags (recorded-order variants at x1.03-1.04, every Herta-hold variant).
  Report it as relative only.
- The banner counts miss some actions (fade-in frames); the Anaxa Basic share (5 of about 14 wave-2 turns) is a rough estimate.
- The recording's frames show the account UID; they stay in the git-ignored `.work/` and are never committed.

## Design question for the user

[Design · small] **Which SP rule should the J3 anchor scenario use?**
- **Today:** `herta-dhpt-moc12-node3` uses the default team policy (Anaxa Skill at SP >= 1, Tribbie at SP >= 2). Ledger 84
  chose this on the older engine, where the SP-reserve variant gave 12 / 13.
- **Effect:** the default plays Anaxa's Basic on 13% of her turns. The recording shows about 36% (`sp_a2`: 42%), and the
  default deals 34% of the Judge's HP in the first phase-2 break window against the game's 51%.
- **Options:**
  - (a) Keep the default: the anchor stays 13 (GAP +2, inside the bound).
  - (b) Anaxa's Skill at SP >= 2: closer to the recorded play; the anchor still reads 13 at x1 (mean 11.8 over scales); the
    optimizer's MoC price for this team changes.
  - (c) Keep the anchor, and add `sp_a2` as a second policy the Starward run can pick.
- **Recommendation:** (c) or (a). (b) does not move the anchor's number, and the user's habit beyond Anaxa's SP (Tribbie's
  Ultimate before The Herta's, the Herta holds) does not fit a rule.

## Open questions

- [In-game, optional] Does keeping one SP for The Herta (Anaxa's Basic when SP <= 1) and casting The Herta's Ultimate before
  Tribbie's shorten Node 3? It would test the sim's lever. It is within error bars, so it is not a recommendation.
- [FYI] Why did The Herta's Ultimate wait about 14 s at 612-626 s (until after the Judge recovered at 617)? If that is a habit
  (her Enhanced Skills on fresh toughness), the sim measures the rule "only while not broken" at -1.9 cycles.

Sources: ledger 42, 76, 82, 84, 94, 122, 123; anchor `framework/validation/anchors/moc1036-n3-herta-dhpt-clear.json`; scenario
`framework/nousr/herta-dhpt-moc12-node3.scenario.json`; NouSR `src/battle/battle.ts` (`quantity`: the policy quantities);
kit quantities in `theHerta.ts`, `anaxa.ts`, `tribbie.ts`, `danHengPT.ts`; ability names `framework/kit-text-1401/1403/1405/1414.txt`.
