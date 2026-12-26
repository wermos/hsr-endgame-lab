# Farm plans: design (2026-12-24)

The user asked (2026-12-24) for a better way to choose what to farm, and approved this plan: build a prototype, then make it the
main farm check and retire `--farm` (farm.ts) once the two are compared. Compared on 2026-12-24 (run 4 below); the user retired
`--farm` the same day (its code is in git history before that commit).

## Why the old check falls short

`--farm` prices a domain by the value of **one** random drop against today's builds, each drop simulated like a Relic Recon box.

- **It cannot see sets.** One piece of a new set breaks the worn 4-piece and is worth less than nothing. A set only pays once 2 or
  4 pieces are in. So the caverns come out flat or negative, and the planar results are all within noise of each other.
- **No horizon.** The useful question is "farm X for a few weeks", not "one run of X".
- **Expensive.** About 175,000 sims (135 min on 10 workers), mostly spent on drops that are useless to everyone.

## The new check (`--farm-plans`, farmplans.ts; pure model in farmplans-model.ts)

1. **Set tables by simulation.** For every fielded member in each mode (a wearer), relabel its own pieces to other sets (the set
   ceiling's lens 1): each modelled relic set as a 4-piece, a 2-piece, and a 2+2 with each set the wearer already wears; "no
   bonus"; each planar set as a pair. Every HP scale, the noise rule applied both ways (a value counts when |mean| > 2 SE).
2. **Stats by the proxy.** The value engine's sim-measured linear weights price a piece's main stat and lines, in bars.
   A farmed piece may not carry less flat SPD than the piece it replaces.
3. **A Monte Carlo of the plan.** Each trial draws the plan's drops week by week. Every wearer keeps its best farmed pieces per
   slot and set. At each checkpoint (weeks 1-4, 6 and 8-12) the best end build per wearer is found exactly (the bonus depends only on the
   sets, so within a set the better piece always wins); a farmed piece serves one wearer per mode.
4. **Calibration against the sim** (user 2026-12-24, after run 1). A first pass with 40 trials per plan; for each wearer and
   kind, its end builds at the median, 75th and 90th percentile and largest modelled gain are simulated. The wearer's modelled gain is then
   scaled by sim / model, clipped to [0, 1]. A gain the sim confirms (sim > 0) in fewer than 2 probes counts 0; a wearer with
   exactly one confirmed probe first gets up to 3 more (60th / 80th / 95th percentile). Then the full pass with 200 trials.
5. **Finalists simulated.** The best plans' 25th / 50th / 75th percentile trials are simulated build by build, to check the
   model's price against the sim.

All domains of a kind share the same drawn stream (same slots, main stats, lines), so two domains differ by their sets, not by luck.

## Run 1: why calibration is needed

The first run (no calibration, `runs/farm-plans-2026-12-24-uncalibrated.md`) priced the best plan at +49.8 bars; simulating its
end builds gave +0.4. Nearly all of it came from Rin on MoC Node 1, a node whose result jumps between clear and wipe:

- Her proxy weights there read breakpoint steps as slopes (CRIT DMG and ATK% at -15% of the roster per point; Sparkle's ERR at
  +21.5%), so pieces with fewer of those stats looked like big gains.
- Her 2-piece and "no bonus" relabels fell inside the noise (0) while her 4-piece ones came out at -32 bars, so a 2+2 of two new
  sets slipped through at 0.

The same cause put every planar plan at about +40 bars. The proxy was built to order candidates, not to price them; the
calibration makes the sim the referee.

## Relabels that are not allowed

557 of run 1's 2,709 relabels were refused, all by the SPD rule (the SPD-lowering rule, decisions.md 2026-12-06), none by an error:

- Poet of Mourning Collapse as a 4-piece (its 4-piece lowers SPD by 8%): 18 wearers.
- Sparkle (Sacerdos' Relived Ordeal + Diviner of Distant Reach), Yao Guang (Diviner), Pearl (Dreamlit Actor) and Hyacine
  (Warrior Goddess of Sun and Thunder) wear sets whose bonus gives SPD; every relabel that
  leaves that set lowers SPD (546 in all with the Poet ones, plus 11 "no bonus" entries).

Runs now record the reason per wearer (SPD lowered / turn order / other).

## Probe builds the engine refuses

Run 2's calibration probes were refused for about a third of the wearers (a refused probe counts 0, which pulls the factor to 0).

- **First guess, turn order.** The SPD floor stopped a farmed piece from lowering SPD, but nothing stopped one from raising Archer
  past Sparkle. The model now carries each slow member's flat SPD headroom (`spdRoom`, from both members' character-screen SPD on
  the current build). Kept as a safeguard, but it was not the cause: Archer has 29-37 flat SPD of room under Sparkle.
- **Real cause, sets without a sim module.** With the engine's reason recorded per refusal, all 38 of 178 refused probes were
  "set_id X (2 pieces) has no equipment module": NouSR refuses a build with 2+ pieces of a set it has no module for (relic sets
  such as 101, 104, 105, 107, 132, 134; planar sets such as 301, 305, 307, 316, 326-330).
- **Fix.** The model already prices such a set as "no bonus". For the sim, each farmed piece that would make a second piece of an
  unmodelled set now gets a distinct unmodelled set id (stats unchanged), which is the same no-bonus build in a form the engine
  runs. The probe line counts these renames, and the report lists the domains that drop an unmodelled set (they are undervalued
  if that set's bonus would help).

## Horizon and split plans (user 2026-12-24)

The user plays endgame and will farm one domain for up to three months, so the verdict horizon is 12 weeks (checkpoints 1, 2, 3,
4, 6, 8, 9, 10, 11, 12). The horizon only lengthens the Monte Carlo: the set tables and the calibration probes do not depend on it.

A plan can also be "a cavern for x weeks, then a planar domain for the rest". Caverns drop only relic slots and planar domains only
planar slots, and the model prices the two parts of a build apart, so the split's value is the sum of the two plans at their own
weeks (`splitPlans`; the one coupling, Archer's SPD headroom, is checked by the finalist sims on the joined builds). Two caverns
in one plan are not modelled.

## What it costs

About 2,700 relabels x ~18 sims (~48,000 sims, 31 min on 10 workers on run 1), plus ~3,000 calibration and ~3,500 finalist
sims. The Monte Carlo takes about 3 minutes (two passes). `--tables` reuses an earlier run's set tables on the same export
(relabel sims are cached across runs, but the cache restarts whenever the bundle is rebuilt).

## Run 4 (export 2026-12-24) against the old check

`runs/farm-plans-2026-12-24.md`: 57,058 sims, 36 min, 0 refused probes.

- **Planar farming is what pays, and the domain hardly matters.** Every planar domain alone is worth +0.86 to +0.89 bars over 12
  weeks, with no set-bonus part: the gain is the Sphere and Rope stats, mostly Archer on MoC Node 1 (+0.61), then Robin and Archer
  on PF Node 2.
- **Caverns add little.** The best alone, Path of Possession, is +0.19 at 12 weeks; three weeks of it before a planar domain makes
  the best plan, +0.92 +- 0.01, a hair above planar alone.
- **Finalists agree.** The simulated trials land at +0.56 to +1.36 against a calibrated model of +0.82 to +1.00.
- **The old check** (same export, 5 domains, 84,316 sims, 61 min) ranks Path of the Secret Actor and Path of Possession first at
  0.063 +- 0.044 per run and Within the West Wind at 0.048 +- 0.020, too close to call. Its cavern value comes from Archer's Head
  and Hands breaking his Genius of Brilliant Stars 4-piece, a build the new check's probes sim at a loss (Archer's cavern factor 0).
  Its numbers are one drop's worth and cannot be added over weeks, so the two checks agree only on order of magnitude.

## The calibration leak (2026-12-24, user "go ahead and fix the leak")

A Path of Possession-only rerun credited Rin Tohsaka (MoC Node 1) with +0.33 bars that no finalist sim confirmed. Her model gain was
182 against 1.33 in the sim, all from one of her four probes. A ratio that small times her inflated model gains still leaves about
the size of that one probe. Each probe passes the noise rule with ~5% chance when nothing changed, so one positive probe among four
is ~20% likely by chance alone. Fix: a factor needs at least 2 confirmed probes, and a wearer with exactly one gets a second round
of probes, so a real gain seen once is checked rather than dropped.

The report now also says what makes a farmed piece better: per wearer who gains in the best plan, the calibrated bars per middle
substat roll of each line (`rollValues`) with a sim check of +1 / +2 / +3 rolls on the worn piece (`statsweep.ts` `sweep`, about
600 sims), and the JSON keeps each wearer's stat weights (`barsPerPoint`) and every probe.

Run 5 (the same set tables, `runs/farm-plans-2026-12-24.md`, superseding run 4's file): factors fell to 0 for five wearer-kinds
confirmed in 1 of 7 probes (Robin PF n2 planar among them). Best plan now Path of Possession 6 weeks then any planar domain 6 weeks,
+0.79 (planar alone +0.72); the finalists' sims (+0.66 / +0.77 / +0.86) now match the model (+0.72 / +0.78 / +0.86).

## Known limits (prototype)

- A plan is at most one cavern then one planar domain. Two caverns in one plan are not searched.
- A split plan adds the two domains' gains (means add, errors in quadrature). Both can improve the same wearer, so a split is
  slightly overvalued; the finalist check sims the joined builds and shows how far.
- Levelling materials and relic remains are not costed; every drop is levelled to +15.
- Stats are linear in the proxy: an SPD breakpoint step reads as a slope. Calibration scales each wearer back to the sim, but a
  wearer whose factor is 0 loses any real gain the proxy failed to pick.
- A set's value is measured at the current stats (a set whose bonus wants other stats is undervalued).
- Sets without a NouSR module give no bonus.
- Wearers on downed or chance-priced nodes, and empty slots, are left out.
- Priced on today's stages and Starward rosters, like every value-engine check.
