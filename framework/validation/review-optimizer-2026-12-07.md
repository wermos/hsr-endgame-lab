# Independent review: the farm check (`--farm`) and per-node policy variants, 2026-12-07

Reviewer: a fresh agent, read-only, judging the code against the project's own rules (CLAUDE.md: noise rule, verdict rule, PF scoring,
error bars, "trustworthy answers") and against the maths. The commit messages were not taken as evidence.

Code at `1274f66` (farm: `84e255e`; policy variants: `0e226ba`):
- Farm: `framework/optimizer/farm.ts`, `farm-plan.ts` (+ `farm-plan.test.ts`), `framework/relics/drops.ts` (`dropStrata`, `drawStratumDrop`,
  `randomRelic(…, mainStat)`) + `drops.test.ts`, the `--farm` entry in `optimize.ts`; the shared engine it reuses, `value.ts` (`loadEngine`,
  `scaledJudge`, `screen`, `value`) and `value-rules.ts`.
- Policy variants: `policy-variants.ts` (+ `.test.ts`), `policy-variants.json`, `sim.ts` (`ScenarioOverrides.policy`, `loadScenario`),
  `starward.ts` (steps 0 / 0b / 2 / joint / verdicts / run JSON), `value-rules.ts` `parseSettingLabel`, `value.ts` (alternatives read back),
  `simcache.ts` (keys); NouSR `src/battle/battle.ts` (`checkPolicy`, `quantity`) for what a bad edit does at run time.
- Ledger rows 80, 82, 84; `framework/README.md` optimizer section; `assumptions.md` FD1-FD5; `objective.ts` (`verdict`, `errorBar`).
- Tests run (pure, no optimizer jobs): `node --test farm-plan.test.ts policy-variants.test.ts value-rules.test.ts simcache.test.ts`
  (30/30) and `node --test drops.test.ts` (12/12). No run file with policy variants exists yet (the stored `starward-moc-1036-12.json`
  was made at `8784702`, before `0e226ba`), so nothing below is checked against a variant run.

Counts: **0 blocker, 6 major, 10 minor, 5 nit.** Status: every finding fixed or answered (notes under each) except PV-10 and PV-12 (nits, left as they are: see their notes).

---

## Part 1: the farm check

### FA-1 (major): the stratified standard error ignores the common random numbers inside a domain, and the verdict is not "conservative"
- **Fixed in 9b9f9b0:** farm-plan.ts `pairedStratum`: per (slot, main stat) the domain's sets are combined per draw (w_i = sum share x v), strata = (slot, main stat), SE over w; test: two sets on the same draws give the one-stratum SE (0.250, not 0.177). Header and `farmOutcome` comment corrected: the best cavern and the best planar share no draw, so `hypot` is exact, not conservative.
- Location: `farm-plan.ts:64` (`var2 += s.p ** 2 * st.variance / st.n`), `farm.ts:100` (`seedOf(\`${u.slot}|${u.main}\`)`), the claim at
  `farm.ts:30-31` ("the two estimates are positively correlated by the common draws, so this is conservative").
- Evidence: drop *i* of every set is drawn from the same seed (slot, main stat) and the same stream (the set id uses no random number in
  `drawStratumDrop` / `randomRelic`). So within a domain, the strata "set A | slot | main" and "set B | slot | main" are valued on the
  **same** drawn lines, but `domainEstimate` adds their variances as if they were independent. When both sets are in the unworn class,
  both strata read the very same `values` array: with values `[0,0,0,0,0,0,0,2]` in two strata of p = 0.5 the function returns SE 0.177;
  the correct SE (one stratum of mass 1 holding those draws) is 0.250 (checked by calling `domainEstimate`). With worn sets the values are
  positively correlated (good lines help either set), so the SE is understated by a factor between 1 and sqrt(2).
  The "conservative" claim is also wrong: caverns drop Head / Hands / Body / Feet and planar extractions drop Sphere / Rope, so the best
  cavern and the best planar never share a seed: their estimates are **independent**, and `Math.hypot(c.per40Se, p.per40Se)` is exact,
  not conservative. Net effect: the 2-SE rule in `farmVerdict` runs on SEs that are too small, i.e. it is anti-conservative.
- Why it matters: the verdict ("Cavern today: X beats Y by more than 2 standard errors") is the headline the user acts on; its test level
  is weaker than stated.
- Fix: per domain, pair the sets per draw: for each (slot, main stat) and draw index *i*, `w_i = sum over sets of share(set) x v(set, slot,
  main, i)`; then stratify over (slot, main stat) only, with p = slot share x main odds and the variance of `w_i`. Add a test: two strata
  with the same draws must give the SE of one stratum of their joint mass. Correct the header comment.

### FA-2 (major): 8 draws per stratum on zero-inflated values: a rare, valuable stratum can show mean 0 and variance 0
- **Fixed in 9b9f9b0:** variance floor for all-zero strata (Bernoulli hit at Laplace q = 1/(n+2), size = the largest value a drop of that slot reached in the run), the rule-of-three bound on what they may hide, both reported per domain (strata all 0, their mass, '<= x per drop'); optional Neyman reallocation `--extra-samples N` (p x floored sd, per (slot, main stat) so draws stay paired). Tests in farm-plan.test.ts.
- Location: `farm.ts:60` (`--samples 8`), `farm-plan.ts` `stratumStats` / `domainEstimate`.
- Evidence: a drop's value is a sum of floored-at-0, noise-ruled gains: mostly 0, occasionally large. The decision-relevant strata are
  small and skewed: Feet SPD is p = 0.5 x 0.25 x 0.124 = 1.55% of a cavern domain per set; Body CRIT Rate / CRIT DMG 1.25% each. If the
  true chance a drop of such a stratum helps is 10%, 8 draws show 0 of 8 with probability 0.43: the stratum then contributes mean 0
  **and variance 0**, so it is invisible both in the estimate and in the SE. The sample variance of a skewed 8-draw sample is also
  biased low even when one draw hits.
- Why it matters: SE and P(a drop helps) are least reliable exactly where the value is (the "farm Feet for SPD" question), and FA-1's
  2-SE verdict inherits it.
- Fix (any of): a variance floor for 0-of-n strata (e.g. rule of three: P(help) <= 3/n, times the largest value seen in that class x slot);
  Neyman allocation (a pilot of 4 draws per stratum, then more draws where p x sd is large); or a bootstrap over draws for the domain SE.
  Report how many strata were 0 of n and their probability mass beside each domain.

### FA-3 (major): one placement per mode, chosen by the proxy whose SPD weight the author found broken
- **Fixed in 9b9f9b0:** `--placements 2` is the farm default (header explains why).
- Location: `farm.ts:60` (`--placements 1`), `farm.ts:113` (`eng.screen(it.relic, P)`), `value.ts:422-437` (`proxyGain`, `screen`).
- Evidence: the farm header (method 3) records that a proxy screen of strata was dropped because "one member's SPD weight, a breakpoint
  step read as a slope, passed every stratum at ~25 bars". The same proxy weights still choose **where** each drop is simulated: `screen`
  sorts members by `dot(weights[key], vec(relic)) - dot(weights[key], vec(worn))`. With P = 1, every drop with SPD (the Feet SPD stratum,
  and any drop with an SPD line) is sent, per mode, to that member, and the real best placement elsewhere is never simulated.
- Why it matters: the sim decides the value, so this biases values **down**, and most for SPD drops: the stratum that most often decides
  cavern choice. Domains then differ partly by the screen's luck, not by their sets.
- Fix: `--placements 2` for the farm (about 2x the sims), or keep P = 1 but add the best placement by a proxy with the SPD weight clipped
  to its value between breakpoints; at minimum, run the two winners and one Feet SPD stratum at P = 1 and P = 2 and print the difference.

### FA-4 (minor): the noise rule admits ~6% of no-effect placements per mode; summed over many drops this is a positive floor
- **Fixed in 9b9f9b0:** `falsePositiveRate` (Student t tail: 5.8% at 5 scales, 4.0% at 9, tested) averaged over the simulated placements, plus the observed shares of significant gains and significant LOSSES (an upper bound only: real losses count too; 42% in the smoke run against 4.9% expected), in the console, md and JSON (`noiseRule`).
- Location: `value-rules.ts:46` (`significantGain`: mean > 2 x SE over 5 scales), used through `countedUnits` / `relicUnits`.
- Evidence: over 5 paired HP scales the rule is a one-sided t-test with 4 degrees of freedom: P(t > 2) = 0.058 (0.040 at the 9 scales of
  a noisy node). A drop whose real effect is nil still changes stats, so it moves kill steps; ~6% per mode pass with a gain of about 2.5
  SE, and the value sums the three modes (~17% of nil drops get some value). Losses are floored at 0, so nothing offsets them.
- Why it matters: a roughly uniform floor under every domain: rankings within a kind move little, but absolute values, P(a drop helps)
  and the "Neither" test (`NOTHING` = 0.005 bars per 40 TP) are inflated. Pre-existing in the Recon valuation; the farm makes it a
  headline column.
- Fix: report a diagnostic beside P(a drop helps): the share of valued placements that are significant **losses** (mean < -2 x SE; under
  no effect it estimates the false-positive rate); or estimate the floor with a placebo stratum and subtract it.

### FA-5 (minor): FD1 / FD5 sensitivity is not reported, although it is free
- **Fixed in 9b9f9b0:** `dropStrata(domain, mainOdds)` + `withFeetSpd(q)` (drops.ts); the verdict is recomputed at planar 2.0 / 2.2 five-stars per run and Feet SPD 10% / 14% from the stored units and the verdict line says 'robust to FD1 / FD5' or 'DEPENDS ...' (`robustnessText`, tested).
- Location: `farm.ts` verdict / outputs; `assumptions.md` FD1 ("keep 2.1, check rankings at 2.0-2.2; planar since Divergent Universe
  unmeasured (low)") and FD5 ("run them at 10% and 14%").
- Evidence: the unit values per (class, slot, main stat) do not depend on `MAIN_ODDS` or `FIVE_STARS_PER_RUN`; both enter only as weights.
  The verdict is computed once, at FD1 2.1 / 2.1 and Feet SPD 12.4%. Its code comment says FD1 is outside the SE, but the printed verdict
  does not say so.
- Why it matters: "cavern or planar today" is exactly the comparison FD1 scales (low confidence for planar); the project's assumption list
  asks for the check.
- Fix: recompute the verdict from the stored units at planar 2.0 / 2.2 (cavern 2.1) and at Feet SPD 10% / 14%; print "robust to FD1 / FD5"
  or "depends on FD1" in the verdict line.

### FA-6 (minor): winner's curse in the verdict
- **Fixed in 9b9f9b0:** noted, not corrected: `farmVerdict` doc, md line 'Winner's curse'; `--seed-salt s` draws fresh lines so the two winners can be re-valued (`--domains a,b --seed-salt 1`).
- Location: `farm-plan.ts` `farmVerdict` (best of 17 caverns vs best of 15 planar, chosen on the same samples).
- Evidence: the maximum of noisy estimates is biased upward and its SE understates the uncertainty of "the best". Common random numbers
  reduce this within a kind (domains differ only by their worn sets), so the effect is moderate.
- Fix: re-value the two winners with a different seed salt (fresh draws) before the verdict, or bootstrap the max.

### FA-7 (minor): a failed `--check-unworn` still writes a verdict; a check on zero-value drops passes trivially
- **Fixed in 9b9f9b0:** a failed check makes the verdict 'INVALID: ...' (md, JSON `invalid: true`, no ranking table) with exit code 1; an all-zero check prints that it is trivial (JSON `unwornCheckTrivial`).
- Location: `farm.ts:125-137`.
- Evidence: on failure the run sets `process.exitCode = 1` but still ranks, prints the verdict and writes `<out>.md` / `.json` as if the
  class reduction held. The check picks the highest-value unworn drops, but if all of them are worth 0 the comparison is 0 = 0.
- Fix: on failure, write "INVALID: unworn-class check failed" as the verdict (and in the JSON); print when the checked drops are all 0.

### FA-8 (minor): the unworn-class collapse is exact for the engine's model, but the model's blind spot belongs in "Limits"
- **Fixed in 9b9f9b0:** Limits line (header, md, README): bonuses made with owned but unworn pieces or by rebuilding a member are not seen.
- Location: `farm-plan.ts` `valuationClass`, `value.ts` `placed` (one slot replaced, swap only with the same relic's holder).
- What was checked: a placement replaces one piece of one member; set effects enter only through set names in `breakCost` / `tiersLost`
  (no unworn name is in any member's sets), the proxy (set-blind), `lowersSpd` / `spdOf` (one piece gives no SPD bonus) and the sim (one
  piece makes no tier). The sim cache keys relics by content including `set_id` and `name` (`simcache.ts relicContent`), so the check's
  relabelled drops really are re-simulated. An off-set piece that breaks nothing (e.g. on a 3 + 1 member) is still valued: the class
  only says every unworn set gives the same value, which holds. A 2-piece made by two unworn drops cannot arise from one drop.
- Gap: a piece of a set the user **owns but does not field** can make a 2-piece with owned pieces in a re-optimized build; the farm
  (like Recon) cannot see that. Add it to the md "Limits" line ("bonuses made with owned but unworn pieces, or by rebuilding a member,
  are not seen").

### FA-9 (minor): nodes with downed allies are valued 0 for every drop, and the verdict does not say so
- **Fixed in 9b9f9b0:** the verdict text ends '(N node(s) not valued: downed allies on the current build)' when any node is skipped.
- Location: `value.ts:306-311` (F-09 `downedNodes`), `farm.ts` md (lists them above the table only).
- Why it matters: a node where allies die is exactly where HP / DEF / Outgoing Healing drops have value; zeroing it biases the farm
  against survival sets. The md lists "NOT VALUED" lines, but the bold verdict and the JSON verdict do not mention them.
- Fix: append "(N nodes not valued: downed allies)" to the verdict text when `downedNodes` is non-empty.

### Farm: checked and found right
- Strata: `dropStrata` p = set share (1/2) x slot share (1/4 cavern, 1/2 planar) x `MAIN_ODDS`; every slot's odds sum to 1 (Feet
  0.292 x 3 + 0.124); tests check the sum and the agreement with `drawDomainDrop` frequencies. `drawStratumDrop` keeps lines, roll counts
  and the 4-line chance of an unconditioned drop (test).
- Per run = `FIVE_STARS_PER_RUN` x E[value of one drop]; per 40 TP = per run x 40 / TP cost (all 40, datamine `StaminaCost`); SE scaled
  the same way. Sample variance uses n - 1. Seeds depend only on (slot, main stat), so no draw depends on which domains a run selects.
- Valuation reuse: the same `loadEngine` / `screen` / `value` as Recon; PF points uncapped and MoC plain AV by default, matching the
  CLAUDE.md rule for long-term investments; the noise rule, the 0 floor (a loss is not equipped), error-bar units summed over modes, and
  the SPD-lowering exclusion (OP2) are inherited unchanged.
- Double counting: summing one drop's best placement per mode over the three modes is right under the loadout rule (relics are exclusive
  only inside one mode's roster); inside a mode only the best placement counts. A drop that helps only at +15 is counted: every drop is
  valued at +15 (with perfect foresight and no levelling cost, as the Limits line says; the same for caverns and planar).

---

## Part 2: per-node policy variants

### PV-1 (major): a setting (now including a policy) can still be picked on noise: 0b only labels, and step 2 re-picks at x1 unchecked
- **Fixed in ea160ab:** step 0: the x1 pick replaces the DEFAULT (scenario's kit options + base policy at the pick's stage buff, `Setting.isDefault`) only when `settingPreference(pick, default)` passes on `checkScales` (gate scales without x1); else the default is played. Step 2: the same rule on the optimized build (one extra scaled judge for the non-default picks). Pure rule `adoptSetting` / `checkScales` (value-rules.ts, tested). `--no-setting-check` keeps the x1 picks and says so.
- Location: `starward.ts:268-273` (step 0: argmax at enemy HP x1), `starward.ts:283-299` (0b: "the run still plays the x1 pick"),
  `starward.ts:381-395` (step 2: settings re-checked on the optimized build by `better` at x1 only, no 0b), step 5 (`gateMoves` tests
  relic moves only, at the chosen setting).
- Evidence: with variants, `herta_dhpt` has 2 aims x 3 bondmates x 2 policies = 12 settings per MoC node and 36 per PF / AS node (x 3
  stage buffs); `archer_robin` goes from 1 to 2. Every extra candidate is another chance for a lucky kill step at x1 to win. 0b compares
  the pick with the runner-up and, when it is "within steps (no preference)", the run plays the pick anyway; the step-2 switch is never
  tested across HP scales. 0b also reuses the selection data: x1 is one of the five gate scales, so the scale that made the pick is
  inside the test, which favours "PREFERRED".
- Why it matters: a policy recommendation is an instruction to the player ("play Robin's Ultimate outside the circuit at SP >= 8 on node
  1"). CLAUDE.md's verdict / noise rules exist so that such an instruction rests on more than one deterministic run.
- Fix: a non-default setting replaces the default (the scenario's own: first in `settingsOf`, i.e. base policy) only when
  `settingPreference(pick, default)` passes at the gate scales; apply the same rule to the step-2 switch. For the test, compare against
  the **default**, not the runner-up (the question is "change how I play?"), and leave x1 out of the test scales (or use scales disjoint
  from the selection).

### PV-2 (major): the roster verdict's "setting changed" clause can never fire; a step-2 setting switch is credited with no bar and no check
- **Fixed in ea160ab:** the step-1 settings are snapshotted (`baseChosen`) and the roster verdict builds its nodes with `nodeChanges` (objective.ts), which compares them with the roster's final settings: a step-2 switch is a swap and carries the bar (test with a same-team setting switch).
- Location: `starward.ts:589`: `swapped: was !== t || settingTag(idxOf(was, n)) !== settingTag(j.idxs[n])`.
- Evidence: `idxOf` reads the live `chosen` table, and `j.idxs` was built from the same table after step 2 (nothing changes `chosen`
  later). When the team is the same (`was === t`) both sides are the same entry, so the setting clause is always false. Meanwhile
  `from` = `curBase.nodes[n]` was computed in step 1 under the **step-0** setting, and `to` under the possibly step-2-changed setting. A
  setting switch therefore lands in a node judged as "relic moves inside unchanged teams" (`verdict` rule 'noise', bar 0), although the
  benefit check never tested the switch (it tests relic moves at the final setting). `objective.ts`'s own comment ("A setting change keeps
  one team: one bar") and the code comment above line 589 say a setting change should carry the bar.
- Why it matters: pre-existing since F-06 / F-07, but policy variants make same-team setting changes common, and a policy change is the
  kind of change the bar exists for.
- Fix: keep the step-1 setting labels of `curBase` (store them when `baseRank` is built; `assignJson` currently reads them live, too
  late) and compare those with `settingTag(j.idxs[n])`; add a unit test with a team whose setting changes in step 2.

### PV-3 (major): sp_reserve and the toughness carry-over were both fitted to J3; the ledger does not say which policy the carry-over fit used
- **Fixed in 4a43160 + ea160ab:** (misreading) the carry-over fit used the DEFAULT policy (probe files: default 11 with carry-over / 12 without; j3_sp 12 / 13). Recorded in policy-variants.json `source`, fixtures/policy-probes.json and the anchor's comment. J3 pinned as framework/nousr/herta-dhpt-moc12-node3 (default policy, Bondmate The Herta, aim most-stacks, export 2026-12-07T04-11-37; 2026-12-06T18-01-55 gives the same): sim 11, game 11, `MOC_ANCHORS` herta_dhpt node 3 bar [-1, +1] (objective.test.ts reads the stored result).
- **Superseded 2026-12-07 by ledger 94 (TL2 / TL3):** the pinned J3 now gives sim 13 vs game 11, bar [-2, 0] (`objective.ts` `MOC_ANCHORS`). `sp_reserve` is not re-measured on this engine (review-triage PV-4r).
- Location: `policy-variants.json` `sp_reserve` (source "ledger 82 / 84"); ledger 82 / 84; `TOUGHNESS_LAYER_CARRY_OVER` (NouSR).
- Evidence: ledger 82 (4 layers, no carry-over): default policy cycle 13, SP-reserve policy cycle 12. Ledger 84 chose carry-over because
  "J3 cycle 11 (no carry 12; game 11)". The "no carry 12" equals ledger 82's SP-reserve number, not its default (13), which suggests the
  carry-over fit ran **with** the SP reserve, but the row does not say, and no pinned J3 scenario exists in `framework/nousr`. If the fit
  used sp_reserve, base-policy results on `herta_dhpt` n3 are a cycle pessimistic against the calibration; if it used the default,
  sp_reserve stacks a second correction for the same one-cycle gap and makes the sim a cycle optimistic. (review-engine-2026-12-07
  TL-1 already flags J3 as calibration, not validation.)
- Why it matters: `herta_dhpt` plays MoC n3 in the recommended rosters, against a 12-cycle target; with variants the optimizer chooses
  between a calibrated and an uncalibrated model of the same fight.
- Fix: record in ledger 84 which policy produced "J3 cycle 11 / 12"; pin J3 as a scenario with `--check`; if the fit used sp_reserve, make
  it the team's default policy (or at least its n3 default) rather than a searched alternative.

### PV-4 (minor): "reproduce the ledger probes exactly" cannot be checked: the probes are not in the repo, and their numbers are on older engines
- **Fixed in ea160ab:** the probe policies (J1 P2, J3 j3_sp) are committed as `optimizer/fixtures/policy-probes.json` and the variants must reproduce them exactly (policy-variants.test.ts). The two `j1` conditions ARE in probe P2 (ledger 80's text summarised three rules; P3 tried archer.circuit_skills >= 2); documented in the fixture and the variant's source. Re-run on NouSR 4e7b75d: J1 n1 wave 1 at 71.7 AV vs 95.0 (unchanged; both wipe in wave 2), J3 j3_sp cycle 12 vs 11 on the default.
- Location: `policy-variants.test.ts:83-112`; ledger 80 ("policy probes in a throwaway worktree"), ledger 82 ("1,440 pool probe").
- Evidence: the test compares the edited policy with a hand-written expected list ("scratchpad j1p P2"). The ledger 80 text describes
  three rules but not two of the conditions the variant has: `archer.circuit is false` on Rin's Basic and `archer.circuit_skills >= 1` on
  Archer's re-target. The probes' results (wave 1 at 72 AV; cycle 12 vs 13) were measured before Fleeting Veil, toughness layers and
  carry-over were modelled, so the variants' effect on today's engine is unmeasured.
- Fix: commit the probe policies (or quote them in the ledger rows); re-run each variant on the current engine with a pinned result
  (a scenario under `framework/nousr` with `run.cjs --check`) and write the new numbers into the ledger.

### PV-5 (minor): a chosen variant reaches the user only as `[policy=j1]`
- **Fixed in ea160ab:** roster headers print 'node n plays policy <name>: <note>' and the joint report carries `policies` (and the setting's `policyNote`).
- Location: `starward.ts` roster headers / `reports[].settings`; the note is printed once in the run header ("policy variants searched").
- Why it matters: if a recommendation, test plan or prediction (cycles, P-numbers) depends on a variant, the user must play those rules;
  a bare name in a roster line is easy to miss, and an in-game check under another policy would test something else.
- Fix: when a chosen setting has a policy, print the variant's `note` next to the roster (and copy it into the JSON report); test plans
  that quote a run's cycles should state the policy.

### PV-6 (minor): run-file round trip: the value engine drops the run's other options (eidolons, targeting, stage cycles)
- **Fixed in ea160ab:** value.ts reads `provenance.options` through `runOverrides` (value-rules.ts, tested): `stage-cycles`, `targeting`, `eidolon` go into every ref (logged as 're-applying the run's options'); runs made with `--hp-scale` or `--candidates` are refused. Smoke: the robinE2 MoC run logs eidolons robin = 2.
- Location: `value.ts:229`, `value.ts:240` (refs built with `cycles: CYCLES[mode]`, stage, buff, kit options, policy only).
- Evidence: `starward.ts` builds entries with `baseOv` (`--stage-cycles`, `--targeting`, `--hp-scale`, `--eidolon`). `--farm` / `--recon` /
  `--upgrade` on `runs/starward-moc-1036-12-robinE2.json` would value relics with the account's Robin E0 and no error. Pre-existing, but
  it is the same round trip the variants rely on.
- Fix: read `provenance.options` (`eidolon`, `targeting`, `stage-cycles`) back into the refs, or refuse a run file whose options the engine
  does not honour.

### PV-7 (minor): 0b's comparison partner (runner-up) is often the same setting with the other policy, never necessarily the default
- **Fixed in ea160ab:** folded into PV-1 (the check is against the default; the runner-up comparison stays as an informational line).
- Location: `starward.ts:276-279`.
- Evidence: with policies as the innermost factor, the x1 runner-up of a pick is often its own twin under the other policy, or another
  variant; "PREFERRED" over a runner-up says nothing about the default setting the user plays now. (Folded into PV-1's fix; listed
  separately because it also affects kit options and stage buffs.)

### PV-8 (nit): README's cache claim is narrower than written
- **Fixed in ea160ab:** README reworded (editing the variants file keeps base entries valid; a rebuilt bundle starts a new cache file).
- Location: `framework/README.md:78` ("base adds no override (old cache entries stay valid)").
- Evidence: the cache version hashes the bundle bytes (`simcache.ts codeVersion`), and this commit rebuilt the bundle, so entries from
  before it live under another version file. What does hold (checked): `policy-variants.json` is read at run time, so editing a variant
  leaves base entries valid (no `policy` key in the overrides, same key order) and makes the variant's entries miss (its edits, name and
  team are in `teamKeys`' overrides). Renaming a variant with identical edits re-simulates (harmless).
- Fix: reword to "editing the variants file keeps base entries valid".

### PV-9 (nit): `findRule` compares fields with `JSON.stringify`, so object key order matters
- **Fixed in ea160ab:** `findRule` compares with object keys sorted (test).
- Location: `policy-variants.ts` `findRule`.
- Evidence: a match on `when: [{ "min": 2, "what": "team.skill_points" }]` misses a rule written `{ "what": …, "min": 2 }`. It fails loudly
  (0 matches), so it is safe, only surprising.
- Fix: compare with sorted keys, or document it.

### PV-10 (nit): every label of a team with variants gains `policy=base`
- **Not changed:** left as is: dropping `policy=base` from labels would change every stored label and the cache keys of base runs for no decision change.
- Evidence: MoC labels of `archer_robin` were `''`; now `policy=base`, printed `[policy=base]` everywhere. Harmless for `value.ts` (labels
  are compared within one run), but old and new runs' labels differ.
- Fix (optional): leave the base part out of the label (`parseSettingLabel` already treats a missing policy as base).

### PV-11 (nit): `--entry-builds` reuses builds by team@node, not by setting
- **Fixed in ea160ab:** noted in starward.ts's usage header.
- Location: `starward.ts` step 2 (`reuse?.entries[tag(i)]`). With variants, a reused build may have been optimized under another
  setting. Pre-existing; worth a line in the option's help.

### PV-12 (nit): the value engine picks each build's best setting on the same scales it then tests
- **Not changed:** left as is (pre-existing, bounded by --settings-top 3; ledger 66).
- Location: `value.ts:77-88` (`choose` / `bestSettingIndex`), then `significantGain` on the same scales.
- Evidence: max over settings of noisy means, then a test on those means: a small upward bias, bounded by `--settings-top 3` (variants do
  not raise that count; they only enter the top 3 more often). Pre-existing (ledger 66).

### Policy variants: checked and found right
- Edit language: insert / remove / replace / when / condition behave as documented, run in order on a copy, and a missing or ambiguous
  match throws (tests). NouSR fails fast on a variant that names an unknown action, quantity or target (`battle.ts` `checkPolicy` /
  `quantity`), so a variant cannot silently do nothing; `archer.circuit_skills`, `robin.concerto`, `robin.ultimate_ready` exist.
- `sim.ts` applies the edits to the named team of a multi-team scenario file before parsing; `policy` without `stage` throws.
- Seeded edits give the rule lists the test states, for `archer_robin` (j1), `herta_dhpt` and `herta_anaxa` (sp_reserve: only Anaxa's and
  Tribbie's Skill rules change, to SP >= 2 / >= 3; ledger 82 says the default was >= 1 / >= 2).
- Cache keys: a variant's edits are in the team key (a changed variant misses); base adds no key (same overrides JSON as before).
- Round trip: the joint report's `settings` carry the `policy` object with its edits (primary entries); alternatives resolve
  `policy=<name>` through the run's `policyVariants` and throw when it is missing; `parseSettingLabel` round-trips the label (tests).
