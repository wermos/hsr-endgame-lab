# Decisions (append-only)

The user's dated decisions, moved verbatim from CLAUDE.md on 2026-12-26 (maintenance plan 2.9, user: "Your docs revamp looks good").
Rules: dated, never edited away; a reversal or follow-up is a new entry at the end of its group (or at the end of the file) that
names the entry it changes. CLAUDE.md lists the ones in force, one line each, pointing here.

## Decisions to 2026-12-26 (user unless noted)
- Stack: NouSR (MIT) + Fribbels' kernel, extended with our kits. FiniteHSR (`tools/FiniteHSR`, no license: read only) and
  StarRailSim (closed) are outside cross-checks; the cowaii calculator's license forbids using its code. FiniteHSR status:
  `framework/validation/review-finitehsr-2026-12.md`.
- Relic scoring: a damage-only score is invalid for gear choices (it trades away SPD / ERR); gear decisions come from the
  team-sim optimizer, not the static evaluator.
- I'm the long-term maintainer (2026-12-05): reused for many resets; simple, modular, period content as data (AGENTS.md B2).
- Max traces rule (2026-12-04): every character the user uses has max traces and ability levels (`"levels": "max"`).
- AS error bars per node (2026-12-06): a bar reflects how far each boss's model is trusted, set from anchors, narrowed only by
  new recordings (`objective.ts` `AS_NODE_BARS`).
- PF 40,000-per-node cap (2026-12-06): uncapped points = max x limitAV / clear AV when a node is maxed; expected = E[min(max,
  uncapped x (1+e))]. `--pf-score capped|expected|uncapped`: `expected` for what to field this period, `uncapped` for long-term
  investments (relic upgrades, Recon).
- MoC Starward target: 45-cycle pool, full stars need >= 33 left -> <= 12 cycles used over the 3 nodes; "Cycles Used" = NouSR
  cycle - 1 (ledger 42).
- Loadouts exist: relics / light cones are exclusive only within one mode's roster (up to 12 characters fielded together);
  optimize per roster. Sparkle is in both the Phainon and Archer teams, so those two can't share a roster as is.
- Rosters are a decision variable: the user fields Elation + The Herta + Archer ("Phainon E1S1 feels like a brick" without E2)
  but wants the maths to pick teams and flex sustains.
- Targeting default (highest-hp) is an assumption to measure: report the sensitivity (team x stage x targeting) before trusting
  it; if it matters, search it and output a per-step playbook (stages: sensitivity <= 1 cycle so far; AS n2 searched, ledger 132: default best).
- Fail fast (2026-12-08): an invalid number (NaN, infinite, negative multiple or price) stops the engine with an error rather
  than dealing 0 silently (NouSR DESIGN.md "Fail fast on invalid numbers", ledger 112).
- Phainon's countdown (2026-12-08, review PH-H; supersedes "60% (E1 66%) of base SPD 94, ~161 AV at E1"): one countdown at 60%
  (E1 66%) of Phainon's `BaseSpeed` property, base SPD 94 plus any light cone `AbilityProperty BaseSpeed` (Thus Burns the Dawn +12):
  0.66 x 106 = 69.96 SPD, ~143 AV at E1 (157 at E0; 161 only without the cone). Built in NouSR 5304c2e; IN-GAME CHECK PH-H open.
- Random targets (2026-12-09): the expected-value run stays the optimizer's price and the gate's number (decision (a); no Monte
  Carlo inside the pricing, not (b): wall time). `framework/validation/anchors/run.mjs --spread [n] --write` stores the anchors'
  random-target spread (`anchors/spread/spread-<date>.json`; the gate line warns when stale: rerun after an engine change).
- Error bars from the spread (2026-12-09, (c); ledger 143 / 145): a bar contains every recorded miss AND the anchor's seed 5-95%
  range around its EV (MoC whole cycles, PF / AS 0.5%, rounded outwards; bars only widen). Teams without an anchor keep their own
  (nominal) bar, not widened by other teams' spreads (the spread belongs to a team's fight). PF price keeps 5% (`PF_PRICE_BAR`).
- Candidate pool (2026-12-09): long term, Ruan Mei, Bronya and original Silver Wolf join Starward's candidate teams (a reviewed
  kit first for SW); not for the current period. Due at the next reset (`new-reset.md` section 5).
- Down-risk column (2026-12-09): Starward prints P(down) per node and P(no down) per roster (`framework/optimizer/downrisk.ts`,
  2,000 random-target replays per node, ledger 151); shown only, never priced.
- Setting choice (2026-12-10; ledger 162, `framework/optimizer/setting-choice-design-2026-12.md`): Starward searches relics for both
  the x1 pick and its default and compares the best (setting, build) pairs (1b); a non-default setting is played when one attempt
  beats the default's result with a 95%-lower-bound chance >= 0.2 AND more often than the default's own attempts (the fair version,
  user 2026-12-10: Newcombe lower bound of the difference > 0), from 200 seeded runs at the stage's own HP with enemy targets, crits
  and the enemies' targets of allies drawn; the default stays the fallback, chance after 3 attempts and expected banked result
  reported only (2b / V2; `--min-chance`, `--attempts`, `--mc-seeds`). Replaces the HP-scale setting check; pricing stays EV.
- MoC relic lock (2026-12-10, user): relics worn by an already-cleared MoC node's characters can't be used on another node (it
  resets that node). Starward `--banked team@node` pins the team, keeps its setting and relics and locks them for every other team
  (`framework/optimizer/banked.ts`); step 2 also keeps a current-roster team off its roster-mates' relics.
- Chance search (2026-12-10, user "build it here"): where a MoC x1 pick's EV build already clears in fewer cycles than the default's,
  Starward step 2 searches its relics again scored by seeded attempts that beat the default (EV can't rank those builds), then
  reverts moves the chance doesn't need; the found build is held in the joint search and not EV benefit-checked (README "Chance
  search"; pricing stays EV).
- Chance-priced banked nodes (2026-12-12, user: "yes, but leave implementing that for a bit later"): a banked MoC node whose EV
  replay wipes (MoC 1036 Node 1: the played n1_video play still loses all four at EV, F-09 leaves it NOT VALUED) is to be valued by
  its clear chance in the value engine (recon / upgrade / farm / set ceiling), not by its EV run. `--banked team@node:setting`
  (replay the played setting) built in 0034686; chance pricing built 2026-12-13 (merge 300b483; `framework/optimizer/chance-banked-design-2026-12.md`,
  README "Chance-priced banked nodes"): 200 seeded attempts, event = clear within `--banked-result n=c`, price = the change in
  the chance within `--attempts` x the cycles at stake; `--no-chance-pricing` turns it off.
- Enemy crowd control on allies (2026-12-14, user): CC that lands by chance (Strong Reverberation, Cocolia's Freeze, as the
  Imprisonment) is in the drawn runs only (`--random-draw ally-cc`: Monte Carlo, down-risk, setting choice); the EV run that prices
  teams leaves it out. Certain enemy effects (Archlotus Happiness / Puppet) are in EV (NouSR DESIGN.md "Ally crowd control").
- Engine merge 2026-12-14 (user): "Merge, but not AS node 2": the Guide's Fragrance of Death build (NouSR 1c4a3eb, branch pf-dmg)
  waits; when it lands, the AS n2 archer_hyacine anchor (-7.6% -> -10.8% with it, outside +-10%) becomes a known failure (user).
- Speed-ups that change printed numbers (2026-12-14, user; `framework/optimizer/perf-2026-12.md` 6.5-6.7): early stopping "B" in the
  setting check and the chance search (quarter looks, interim stop at z = 3.0, the last look today's rule; no decision changed on
  MoC 1037 / PF 2028; `--no-early-stop`); `--upgrade` stopping a relic after 12 sampled outcomes none of which is worth levelling
  (research note A1) is opt-in, `--stop-after n` (2026-12-15: it lost two "level" instructions at P(worth levelling) 6% / 12% of
  eight, the long shots `--stop-p 0.05` keeps).
  Approved, to do after these: Fribbels combo-state patches (D1, moves the vendor pin) and kit-level `combatStats` caching for Dan
  Heng PT / Sunday (D4, after a kit review), each its own commit. D1 built 2026-12-17 as Fribbels patch F7 (one conditional
  controller per factory and arguments; perf-2026-12.md 6.8; kernel -23%, outputs identical); D4 reviewed 2026-12-17: a kit-level cache cannot be exact (its key would be the whole request,
  which the battle already caches; perf-2026-12.md 6.9), not built; D4a / D4b there change numbers. Not wanted: `--random` on threads (D5), more workers (D6). The
  per-scale early exit (D7 / research E2) is not valid under the noise rule (mean > 2 SE, 2026-12-06).
- Survival-aware play (2026-12-18, user; ledger 214, assumption AS14): Starward plays it by default for every team (`"default":
  ["survival"]` in `framework/optimizer/policy-variants.json`), not searched per team: while an ally is below 0 HP the healer's Skill
  first, a Skill Point kept for it, the others aim at the enemy closest to a break. It changes nothing on stages without negative HP.
  With it the Fragrance of Death build landed (user "Merge both"); archer_hyacine is a gap at -8.0%, not the known failure foreseen
  on 2026-12-14.
- Clear-or-wipe bars (2026-12-18, user): AS Node 2 keeps +-10%; the rec-0041 anchor's seed spread (-65%..0, a clear-or-wipe split,
  not model error) is NOT added to the bar (an exception to "Error bars from the spread" (c)); the clear chance is reported next to
  EV instead: Starward's per-attempt line prints "clears p% (k/200, 95% ...)" per PF / AS node (built 2026-12-18); the down-risk
  column reads n/a on negative-HP nodes.
- Held-out recordings (2026-12-19, user asked for a learning / test split, choice left to me; AGENTS.md V7): split by whole
  recording in time order: each new recording is scored on the current engine first (its held-out result, kept), then may feed
  fixes; a fix is validated only by a recording it was not fitted on; parts of one recording never validate each other (same gear,
  buffs, play). Not a fixed test set: most stages have one recording, and a stage's mechanics show only in its own recordings.
  Registry: `framework/validation/recordings.md`.
- Data plus recordings (2026-12-19, user: "If the datamine and recordings support something then we should make those changes"):
  a fix that both the datamine and the recordings back is built without asking (ledger 221); a reading the data is silent on, or
  that one recording contradicts (the Truce's attacker level, PF-T2), goes to the user. Built fixes stay "fitted, not validated" (V7).
- Line-up order (2026-12-19, ledger 221): a setting, searched by Starward (`lead=<member>`) for teams with a Lushaka, the Sunken Seas
  wearer, whose +12% ATK goes to the first slot; anchor scenarios use the recording's order.
- Playbook scope (2026-12-20, user): `playbook.md` holds only what is still to play for full rewards (MoC full stars, PF / AS
  Prismatic) plus Relic Recon / levelling; a mode leaves it once banked (PF 2028 and AS removed that day).
- Relic Recon 2026-12 lapsed unused (user 2026-12-23: forgot, the window closed 2026-12-23 01:29 IST). Keep the Recon code
  (`optimize.js --recon`, `framework/optimizer/runs/recon-*`) for a future Recon; nothing to run now.
- Farm check by plans (2026-12-24, user: "get this new one up and running as our main driver and then sunset the old one"; ledger 228):
  `optimize.js --farm-plans` prices "farm X for N weeks" (and a cavern then a planar domain) over a 12-week horizon (user: endgame, farming
  3 months for an upgrade is fine), calibrated per wearer against the sim (user), reports naming each domain's sets (user). The old one-drop
  `--farm` (farm.ts) retired the same day (user, after the comparison; code in git history). Run 5 (calibration leak fixed: a gain needs 2 confirmed probes, ledger 229): Path of Possession 6 weeks then any planar domain
  6 weeks +0.79 bars (planar alone +0.72; Archer MoC n1 planar stats +0.59).
- Pricing by attempts (2026-12-25, user: "Build option B and I guess we can defer option A for a later decision point"; reverses
  2026-12-09 (a) "the EV run stays the optimizer's price"): EV proposes, seeded attempts decide (`framework/optimizer/attempt-pricing-design-2026-12.md`,
  README "Pricing by attempts"): the price is the expected banked result after `--attempts` tries (best of k per node, summed; MoC a
  node not cleared counts `--fail-cycles` 30). Starward's final pass per slot, benefit check (`--gate-by attempts`, default) and the
  finalists' order (MoC by P(full stars)) use it. Option A (attempts everywhere) deferred to a later decision point (user).
  Value engine (same day, user "Yes, top 5 by attempts"): EV screens; each run's top 5 checked on attempts in the smooth measures
  (MoC AV to clear (a failed attempt counts the window), PF / AS uncapped points; `--attempt-top`), shown next to the EV verdict.
- Unfinished modes only (2026-12-25, user: "Running it for already-finished modes is a waste of time because I'll most likely not act on
  those suggestions"): Starward and the value chain (`--upgrade`, `--farm-plans`, `--set-ceiling`) run only on modes not yet at full stars /
  Prismatic; future resets give enough runs to validate against. Pure Fiction is sunset in 5.0 (user, same day): its long-term relic
  value ends there.
- Maintenance plan decisions (2026-12-26, user; `framework/maintenance-plan-2026-12.md` section 2, ledger 236):
  - 2.1 one decision rule ("Yeah, one rule makes sense"): EV at x1 only screens; the paired best-of-k gain on the same seeds
    decides everywhere (setting choice, chance search, banked-node pricing, value engine); reverses the 2026-12-25 deferral of option A.
  - 2.2 long-term value over a basket ("pricing long-term relics also makes sense ... keep a 'optimize for the current shit only' mode
    for emergency cases"): `--upgrade` / `--farm-plans` / `--set-ceiling` price over the live period plus recent periods of the modes
    that remain (MoC, AS), with a current-period-only switch. Starward stays live and unfinished-only.
  - 2.3 empty-slot weights measured on the build with the baseline piece filled in.
  - 2.4 Dan Heng PT / Sunday read at use (D4a; "I am always for making the sim closer to the game").
  - 2.5 workers (supersedes D6 2026-12-14): 8 by default; 16 only when the machine is idle ("when a 16 core run was running, I was
    playing MC and it was lagging").
  - 2.7 retire the unused optimizer paths; 2.8 a formatter on `framework/` (one whitespace commit, then a gate check); 2.9 the docs
    revamp; 2.10 commit the reviews, delete the stray `objective.ts`, record parked branches and delete merged ones, free SSD space
    ("I am always for saving SSD space"); 2.11 measure where the final pass spends its seeds, then decide.
  - 2.6 Pure Fiction: freeze or delete, open (user asked what freezing means).
- Stage decisions: `[D]` items in `framework/endgame/stage-sim-spec.md`.
- Durable state (2026-12-08): in-flight state, plans, agent ids, scripts and run outputs are kept on disk in `.work/`
  (storage is no issue), never only in the chat or the temp scratchpad, so they survive compactions (AGENTS.md W7).
- Git (2026-12-05): commit at logical checkpoints, never push (the user publishes); history rewrites are allowed on the user's
  repos but never change author / committer dates. Details: AGENTS.md §9.

## Since 2026-12-26
- 2026-12-26 (how 2.1 was built, follows "Maintenance plan decisions" 2.1): Starward's setting check, chance search, final pass
  and benefit check, and the value commands' verdicts (`--upgrade` instructions, `--set-ceiling` verdicts) are decided by the paired
  best-of-k gain (`attempts.ts` `decide`: gain > --noise-k x SE and >= --min-rel); `--min-chance`, `--chance-min-gain`,
  `--gate-scales` and other `--gate-by` values are refused. Chance-priced banked nodes (2026-12-12 / 12-13) are retired: the seeded
  attempts draw the downs, so a banked node whose EV run wipes is priced by attempts like any node (`--banked-result`,
  `--chance-fallback`, `--no-chance-pricing` refused in the value engine; Starward keeps `--banked-result` for P(full stars)).
- 2026-12-26, 2.6 (follows "Maintenance plan decisions" 2.6 open; user: "I think we should keep working on PF cuz that simulator will
  be useful up until they sunset that game mode"): Pure Fiction is neither frozen nor deleted: its stages, kits, anchors and
  Starward branch stay live and keep getting fixes until the mode ends in 5.0; freeze or delete is decided then. The basket keeps
  no past PF period (its long-term value ends at 5.0); a live, unfinished PF period is Starward's like any mode.
  Confirmed by the user the same day: "past PF periods should not count in the long-term relic basket. I just meant that we
  shouldn't stop working on and refining our PF simulator until the game devs themselves stop working on it."
- 2026-12-06, recorded 2026-12-26 (cited since as "CLAUDE.md OP2", which never existed; `assumptions.md` OP2 is another claim):
  the SPD-lowering rule. A move that lowers a member's character-screen SPD is listed apart and not recommended until settled
  (Starward, and the value engine's `bestSpdLowering`); `--allow-spd-lowering` counts them. Source: `optimizer/value-rules.ts` header.
- 2026-12-26 (how 2.2 was built): `optimizer/basket.json` lists the live runs and the recent ones; a recent period is priced with
  its run's roster and settings on what each character wears now (`<file>@now`), because its run's build is from an older export.
- 2026-12-26 (how 2.9 was built): CLAUDE.md cut to pins, live periods, trust summary, one-line decisions, account and open items;
  these texts moved here verbatim, the old "Current state" to `framework/archive/state-history-2026-12.md`; `.work/STATUS.md`
  split into "Now" and `.work/log/<yyyy-mm>.md`.
- 2026-12-26 (how 2.1 reaches the roster verdict; open to the user, ledger 240): Starward's verdict against the current roster and
  each roster's build verdict were still EV with error bars after 2.1 and recommended a roster whose node never clears by attempts.
  Now decided by attempts like the rest: the paired best-of-k gain over the current roster on current builds (> --noise-k x SE,
  >= --gate-min); a node whose team or setting changes keeps the 2026-12-09 (c) bar, which that gain must also beat (the bar is the
  model's bias; seeds show only noise). The EV verdict is printed as the screen.
- 2026-12-26 (user "Build all three", after ledger 242): (1) a searched play variant `anaxa_sp2` (Anaxa's Skill only at SP >= 2)
  for The Herta's teams; (2) the sustain floor in the relic screens: a shield / heal unit (`optimizer/sustain-stats.json`) may not be
  given a piece with less of its scaling stat than the worn one; (3) Starward MoC 1036 rerun on the current engine so the basket's
  stand-in carries current settings, then the value chain again.
