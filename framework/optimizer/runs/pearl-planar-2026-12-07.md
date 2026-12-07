# Pearl (1503): which planar ornament set? (2026-12-07)

**Question.** Which planar set is best for Pearl in the Elation team (Sparxie / Yao Guang / Pearl / Silver Wolf LV.999)? Is it really
Sprightly Vonwacq, which the Recon run named? Plus (user's request) a "set ceiling" lens: every planar set NouSR models, and every
fitting 4-piece relic set, on Pearl's own stats.

**Answer.** Yes: **Sprightly Vonwacq**, and she already owns the pair. Keep her Sphere and swap only the Rope:

| | uid | slot | set | main | substats | level | wearer |
|---|---|---|---|---|---|---|---|
| keep | 23353 | Planar Sphere | Sprightly Vonwacq | DEF% | HP 71, DEF 40, SPD 5, Effect RES 11.2% | +15 | Pearl |
| **equip** | **24358** | Link Rope | Sprightly Vonwacq | Energy Regeneration Rate | SPD 6, CRIT DMG 5.1%, Effect RES 12.0%, HP% 4.3% | +15 | unequipped |
| take off | 14634 | Link Rope | Broken Keel | Energy Regeneration Rate | DEF% 18.3%, CRIT DMG 5.8%, Effect Hit Rate 4.3%, Effect RES 7.7% | +15 | Pearl |

(show.mjs lines, export 2026-12-07T04-11-37.) No roster member wears 24358, so it is free in every mode's loadout.

- It passes the noise rule (mean gain > 2 SE over the paired HP scales, and >= 1%) on **MoC 1036 n2 (+7.0% AV at 5 scales; +7.6% at 9)**
  and **PF 2028 n1 (+7.2% uncapped points; +8.1% at 9)**. On PF n3 (+0.9 to +1.0%) and AS n1 (+0.1%) it is not significant, and it
  loses significantly nowhere.
- The gain is the set bonus, not the Rope's substats. Ropes with the same substats but no 2-piece (the single Penacony and Giant Tree
  Ropes) gain at most 2% and fail the rule. Relabelling her current pieces to Sprightly Vonwacq (stats unchanged) gains as much or more.
- **Visible this period: nothing.** MoC n2 stays at 2 game cycles at every scale, PF n1 stays at the 40,000 cap, and AS n1 moves 1 to
  3 points. The gain is margin: about 46 AV less on MoC n2 and 13 AV less on PF n1 at x1. It matters when content gets harder or a node
  sits at a boundary, and it is what `--upgrade` / `--recon` count (AV / uncapped scoring).
- **Set ceiling:** Sprightly Vonwacq is also the best set NouSR models, owned or not. At 9 scales it passes on MoC n2, PF n1 and PF n3; at 5 scales only on MoC n2 (PF n1 +9.1% +- 4.7 is just inside the noise there).
  Its value has two parts. The ERR +5% gives the MoC n2 gain: Lushaka also gives ERR +5%, plus nothing Pearl's team uses, and ties it
  exactly there. The 40% battle-start advance gives the rest of the PF n1 gain. Pearl needs no planar farming.
- For the 4-piece, Dreamlit Actor (what she wears) stays best overall. Messenger Traversing Hackerspace would gain on MoC n2 only and
  loses on PF n3.

## Method

- Team, nodes and settings: as the final Starward runs field the Elation team.
  - MoC 1036 n2 (`pearl.technique_target=sw`).
  - PF 2028 n1 and n3 (Euphoria, sw). The current roster plays the team on n1, the recommended roster on n3.
  - AS 3023 n1 (Magic Time, sw).
  - Teammates wear their current (equipped) builds. Scenario: `framework/nousr/elation-team.scenario.json` with the stage override, as
    `--starward` does.
- Each variant replaces only Pearl's relics. It runs at enemy HP x 0.96 / 0.98 / 1.00 / 1.02 / 1.04 (the rule). The leading candidates
  run again at 9 scales (0.96 to 1.04 in 0.01 steps, the project's `--scales-noisy` count), because several nodes jitter 2 to 4% between
  steps.
- What each node's value is:
  - MoC = plain AV to clear (`avCost`, the --upgrade / --recon MoC objective). Cycles are shown as the game's "Cycles Used" (NouSR - 1).
  - PF = uncapped points (`uncappedPoints`: 40,000 x limitAV / clear AV). **PF n3's stage has no cycle limit in AV**, so there the
    uncapped score equals the capped points, and only the scales where the node is not cleared in time can move it.
  - AS = game points.
- Gain = variant minus "current" at the same scale (paired). Each cell shows the mean relative gain +- SE, with the gain in the node's
  own units in brackets. Tags:
  - **PASS** = mean > 2 SE and >= 1% (the benefit check's rule, `value-rules.ts` `passes`).
  - "loss" = mean < -2 SE and <= -1%.
  - "sig, <1%" = significant but under the 1% floor.
  - n.s. = not significant.
- Runner: a scratch bundle that calls the optimizer's own sim API in `framework/optimizer/sim.ts`: `loadScenario` (with stage / buff /
  kit-option / `hpScale` overrides), `SimPool` and `runTask`. No framework or NouSR file was changed. The "current" row reproduces the
  stored Starward step-0 results exactly: MoC n2 393.68 AV, PF n1 318.73 AV, PF n3 442.67 AV, AS n1 258.57 AV / 3,741.
- Ceiling variants: Pearl's own six relics, with the set id and name of both planar pieces (or of the four cavern pieces) changed to
  the set under test, and the stats untouched.
  - Done in memory, on the relic objects handed to the sim. That is equivalent to a scratch copy of the export with a relabelled set;
    nothing was written into the repo.
  - The sim cache keys relics by content, so a relabelled relic is never confused with the real one.
- Engine: NouSR da64313 (`hsr-framework`), framework 8ddb800, datamine 957e082, export 2026-12-07T04-11-37. The coming SW LV.999
  change will move the absolute numbers; the ranking is the result.

## Owned pairs (5 HP scales, the stated rule)

Candidates: every planar set NouSR models for which the account has both of these:
- a Sphere with a main stat Pearl uses: DEF%, or Ice DMG where the set has no DEF% Sphere;
- an ERR or DEF% Rope.

The best piece per main stat is picked by substats (SPD first, then DEF%, then Effect RES). Pieces worn by an Elation teammate are never
taken: Yao Guang wears the other +15 Sprightly ERR Rope (23393), and Silver Wolf LV.999 the only Punklorde DEF% Rope.

"current" = her real state, with no 2-piece (Sprightly Sphere + Broken Keel Rope). It is also the best broken pair: 23353 is her best
DEF% Sphere and 14634 her best ERR Rope, and the broken alternatives below (a DEF% Rope, ERR Ropes with SPD substats) do not beat it.

| Variant | MoC 1036 n2 | PF 2028 n1 | PF 2028 n3 | AS 3023 n1 |
|---|---|---|---|---|
| current (no 2-pc) | 394 AV, 2 cyc | 40,000 (56,474 unc.), 319 AV | 40,000 (40,000 unc.), 443 AV | 3,741 pts, 259 AV |
| broken: DEF% rope 15121 | 400 AV, 2 cyc<br>-0.9% ± 0.4 (-3.4±1.4 AV) loss <1% | 40,000 (57,794 unc.), 311 AV<br>+0.7% ± 1.2 (+439±652) n.s. | 38,880 (38,880 unc.), not cleared<br>-0.4% ± 0.6 (-144±249) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| Sprightly Vonwacq 23353+24358 | 348 AV, 2 cyc<br>+7.0% ± 2.8 (+27.7±11.2 AV) **PASS** | 40,000 (58,825 unc.), 306 AV<br>+7.2% ± 1.9 (+3,898±947) **PASS** | 40,000 (40,000 unc.), 443 AV<br>+1.0% ± 0.7 (+384±261) n.s. | 3,742 pts, 258 AV<br>+0.1% ± 0.1 (+2.4±3.1) n.s. |
| Broken Keel 2010+14634 | 400 AV, 2 cyc<br>+0.9% ± 1.6 (+2.7±5.6 AV) n.s. | 40,000 (46,532 unc.), 387 AV<br>-5.6% ± 3.6 (-3,104±2,022) n.s. | 40,000 (40,000 unc.), 443 AV<br>+1.4% ± 0.9 (+552±339) n.s. | 3,757 pts, 243 AV<br>+0.3% ± 0.1 (+12.2±3.1) sig, <1% |
| Broken Keel 2010+15121 | 400 AV, 2 cyc<br>+2.1% ± 2.4 (+7.1±8.8 AV) n.s. | 40,000 (50,067 unc.), 360 AV<br>-1.4% ± 2.5 (-782±1,434) n.s. | 38,800 (38,800 unc.), not cleared<br>-0.4% ± 0.7 (-160±264) n.s. | 3,757 pts, 243 AV<br>+0.3% ± 0.1 (+12.2±3.1) sig, <1% |
| Lushaka 9789+16219 | 394 AV, 2 cyc<br>+4.9% ± 2.7 (+19.2±10.6 AV) n.s. | 40,000 (58,656 unc.), 307 AV<br>-1.2% ± 2.3 (-703±1,318) n.s. | 40,000 (40,000 unc.), 408 AV<br>+0.5% ± 0.5 (+208±198) n.s. | 3,762 pts, 237 AV<br>+0.4% ± 0.1 (+16.0±3.7) sig, <1% |
| Amphoreus 22412+28027 (+0) | 400 AV, 2 cyc<br>-0.9% ± 0.4 (-3.5±1.4 AV) loss <1% | 40,000 (56,474 unc.), 319 AV<br>+1.0% ± 0.6 (+586±362) n.s. | 38,880 (38,880 unc.), not cleared<br>-0.4% ± 0.6 (-144±249) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| Bone Collection 14893+6675 | 397 AV, 2 cyc<br>-2.7% ± 2.2 (-9.8±7.7 AV) n.s. | 40,000 (56,474 unc.), 319 AV<br>-6.0% ± 2.6 (-3,189±1,361) loss | 40,000 (40,000 unc.), 407 AV<br>+0.6% ± 0.7 (+248±268) n.s. | 3,747 pts, 253 AV<br>+0.1% ± 0.0 (+2.4±1.5) n.s. |
| Izumo 5191(Ice)+5993 | 394 AV, 2 cyc<br>+0.7% ± 0.4 (+2.8±1.7 AV) n.s. | 40,000 (58,813 unc.), 306 AV<br>+0.8% ± 0.8 (+468±468) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+0±13) n.s. | 3,741 pts, 258 AV<br>-0.0% ± 0.0 (-1.2±1.2) n.s. |
| Izumo 7620+6140 (+0) | 400 AV, 2 cyc<br>-2.4% ± 2.8 (-9.1±9.7 AV) n.s. | 40,000 (56,474 unc.), 319 AV<br>-0.1% ± 1.3 (+6±698) n.s. | 38,880 (38,880 unc.), not cleared<br>-1.1% ± 0.6 (-456±259) n.s. | 3,747 pts, 253 AV<br>+0.1% ± 0.0 (+2.4±1.5) n.s. |
| BananAmusement 9815+16203 (+0) | 400 AV, 2 cyc<br>-2.4% ± 2.8 (-9.1±9.7 AV) n.s. | 40,000 (56,474 unc.), 319 AV<br>-0.1% ± 1.3 (+4±698) n.s. | 38,840 (38,840 unc.), not cleared<br>-1.4% ± 0.6 (-560±258) loss | 3,747 pts, 253 AV<br>+0.1% ± 0.0 (+2.4±1.5) n.s. |
| Fleet 1503(Ice)+1501 (+0) | 400 AV, 2 cyc<br>-2.2% ± 2.6 (-8.3±9.0 AV) n.s. | 40,000 (45,562 unc.), 395 AV<br>-4.8% ± 3.9 (-2,699±2,228) n.s. | 38,880 (38,880 unc.), not cleared<br>-1.0% ± 0.8 (-392±317) n.s. | 3,747 pts, 253 AV<br>+0.1% ± 0.0 (+2.4±1.5) n.s. |
| Rutilant 29905(Ice)+15122 (+0) | 400 AV, 2 cyc<br>-2.4% ± 2.8 (-9.3±9.7 AV) n.s. | 40,000 (56,474 unc.), 319 AV<br>-0.1% ± 1.3 (-9±692) n.s. | 38,880 (38,880 unc.), not cleared<br>-1.0% ± 0.8 (-400±322) n.s. | 3,757 pts, 243 AV<br>+0.3% ± 0.1 (+11.6±3.1) sig, <1% |
| Giant Tree 19529(Ice)+7871 | 394 AV, 2 cyc<br>-0.2% ± 2.7 (-0.2±9.8 AV) n.s. | 40,000 (52,608 unc.), 342 AV<br>-7.3% ± 1.2 (-3,942±609) loss | 39,760 (39,760 unc.), not cleared<br>-0.1% ± 0.1 (-48±54) n.s. | 3,742 pts, 258 AV<br>+0.1% ± 0.1 (+2.4±3.1) n.s. |

Owned sets not tested:
- Punklorde Stage Zero: its only DEF% Rope is Silver Wolf LV.999's (20886).
- Pan-Cosmic, Tengoku, Sigonia, Arcadia, Inert Salsotto: no DEF% / Ice Sphere, or no ERR / DEF% Rope worth testing.

Roster conflicts, should one of these pieces ever be picked: 9789 is Sunday's (Phainon team, AS roster), 6675 Tribbie's, 5993 Anaxa's and
7871 Hyacine's (The Herta teams). The recommended pair has none.

### Leading candidates again at 9 HP scales

| Variant | MoC 1036 n2 | PF 2028 n1 | PF 2028 n3 | AS 3023 n1 |
|---|---|---|---|---|
| current (no 2-pc) | 394 AV, 2 cyc | 40,000 (56,474 unc.), 319 AV | 40,000 (40,000 unc.), 443 AV | 3,741 pts, 259 AV |
| broken: DEF% rope 15121 | 400 AV, 2 cyc<br>-0.8% ± 0.3 (-3.2±1.0 AV) loss <1% | 40,000 (57,794 unc.), 311 AV<br>+2.3% ± 1.4 (+1,234±729) n.s. | 38,880 (38,880 unc.), not cleared<br>+0.2% ± 0.5 (+76±196) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| Sprightly Vonwacq 23353+24358 | 348 AV, 2 cyc<br>+7.6% ± 1.9 (+29.9±7.4 AV) **PASS** | 40,000 (58,825 unc.), 306 AV<br>+8.1% ± 2.3 (+4,190±1,103) **PASS** | 40,000 (40,000 unc.), 443 AV<br>+0.9% ± 0.6 (+360±220) n.s. | 3,742 pts, 258 AV<br>+0.1% ± 0.1 (+3.2±2.1) n.s. |
| Broken Keel 2010+14634 | 400 AV, 2 cyc<br>+1.8% ± 1.9 (+6.6±7.3 AV) n.s. | 40,000 (46,532 unc.), 387 AV<br>-4.6% ± 2.5 (-2,515±1,358) n.s. | 40,000 (40,000 unc.), 443 AV<br>+1.6% ± 0.6 (+609±241) **PASS** | 3,757 pts, 243 AV<br>+0.3% ± 0.1 (+12.4±2.4) sig, <1% |
| Broken Keel 2010+15121 | 400 AV, 2 cyc<br>+3.5% ± 2.4 (+12.7±9.4 AV) n.s. | 40,000 (50,067 unc.), 360 AV<br>+0.0% ± 1.9 (-55±1,016) n.s. | 38,800 (38,800 unc.), not cleared<br>-0.1% ± 0.4 (-49±148) n.s. | 3,757 pts, 243 AV<br>+0.3% ± 0.1 (+12.4±2.4) sig, <1% |
| Lushaka 9789+16219 | 394 AV, 2 cyc<br>+4.0% ± 1.9 (+15.5±7.4 AV) **PASS** | 40,000 (58,656 unc.), 307 AV<br>+1.3% ± 2.4 (+558±1,221) n.s. | 40,000 (40,000 unc.), 408 AV<br>+1.1% ± 0.5 (+418±209) **PASS** | 3,762 pts, 237 AV<br>+0.4% ± 0.1 (+16.1±2.7) sig, <1% |
| Izumo 5191(Ice)+5993 | 394 AV, 2 cyc<br>+1.9% ± 1.0 (+7.3±4.0 AV) n.s. | 40,000 (58,813 unc.), 306 AV<br>+0.9% ± 1.0 (+478±553) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.3% ± 0.3 (+120±120) n.s. | 3,741 pts, 258 AV<br>-0.0% ± 0.0 (-0.7±0.7) n.s. |
| ceiling: Fleet of the Ageless | 394 AV, 2 cyc<br>+0.0% ± 0.0 (+0.0±0.1 AV) n.s. | 40,000 (48,181 unc.), 374 AV<br>-1.6% ± 2.0 (-921±1,124) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.1% ± 0.0 (+22±10) sig, <1% | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling: Sprightly Vonwacq | 349 AV, 2 cyc<br>+7.9% ± 1.8 (+31.0±7.2 AV) **PASS** | 40,000 (61,834 unc.), 291 AV<br>+12.9% ± 3.6 (+6,660±1,823) **PASS** | 40,000 (40,000 unc.), 421 AV<br>+1.6% ± 0.6 (+609±241) **PASS** | 3,741 pts, 259 AV<br>+0.1% ± 0.1 (+2.4±2.3) n.s. |
| ceiling: Broken Keel | 394 AV, 2 cyc<br>+2.9% ± 1.7 (+10.7±6.7 AV) n.s. | 40,000 (52,608 unc.), 342 AV<br>-2.8% ± 2.2 (-1,593±1,120) n.s. | 40,000 (40,000 unc.), 421 AV<br>+0.8% ± 0.5 (+316±190) n.s. | 3,747 pts, 253 AV<br>+0.1% ± 0.1 (+4.2±2.4) n.s. |
| ceiling: Lushaka, the Sunken Seas | 349 AV, 2 cyc<br>+7.9% ± 1.8 (+31.0±7.2 AV) **PASS** | 40,000 (58,310 unc.), 309 AV<br>+2.8% ± 2.7 (+1,360±1,317) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.1% ± 0.0 (+22±10) sig, <1% | 3,741 pts, 259 AV<br>+0.1% ± 0.0 (+2.2±1.5) n.s. |
| ceiling: Punklorde Stage Zero | 394 AV, 2 cyc<br>-1.2% ± 1.2 (-4.2±4.2 AV) n.s. | 40,000 (58,729 unc.), 306 AV<br>-0.3% ± 0.9 (-179±524) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+4±4) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling 4-pc: Messenger Traversing Hackerspace | 347 AV, 2 cyc<br>+7.3% ± 2.3 (+29.0±8.9 AV) **PASS** | 40,000 (58,446 unc.), 308 AV<br>+1.2% ± 2.0 (+493±1,029) n.s. | 38,640 (38,640 unc.), not cleared<br>-2.2% ± 0.3 (-871±133) loss | 3,743 pts, 256 AV<br>+0.1% ± 0.1 (+5.6±2.4) sig, <1% |
| ceiling 4-pc: Guard of Wuthering Snow | 400 AV, 2 cyc<br>-6.8% ± 2.7 (-23.6±8.9 AV) loss | 40,000 (50,572 unc.), 356 AV<br>-8.2% ± 1.7 (-4,427±943) loss | 37,880 (37,880 unc.), not cleared<br>-2.4% ± 0.8 (-956±329) loss | 3,757 pts, 243 AV<br>+0.2% ± 0.1 (+8.9±2.6) sig, <1% |

The 5-scale and 9-scale runs agree on the recommendation. At 9 scales, Lushaka (with Sunday's Sphere) and Broken Keel also pass on PF n3
(+1.1% and +1.6%). Each of them fails or loses on PF n1, though, and gains less on MoC n2. Sprightly Vonwacq's shortfall against them on
PF n3 comes from the Rope's substats: the swap gives up 14634's DEF% 18.3%, and the relabelled ceiling Sprightly passes on PF n3 too.

### Is it the set or the Rope's substats?

The same SPD-substat ERR Ropes without a 2-piece (9 scales):

| Variant | MoC 1036 n2 | PF 2028 n1 | PF 2028 n3 | AS 3023 n1 |
|---|---|---|---|---|
| current (no 2-pc) | 394 AV, 2 cyc | 40,000 (56,474 unc.), 319 AV | 40,000 (40,000 unc.), 443 AV | 3,741 pts, 259 AV |
| broken: SPD ERR rope 25705 (Penacony, 1 pc) | 394 AV, 2 cyc<br>+2.0% ± 1.0 (+7.7±4.0 AV) n.s. | 40,000 (56,474 unc.), 319 AV<br>+0.4% ± 0.9 (+219±502) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.5% ± 0.4 (+209±152) n.s. | 3,742 pts, 258 AV<br>+0.0% ± 0.0 (+0.1±0.7) n.s. |
| broken: SPD ERR rope 7871 (Giant Tree, 1 pc) | 394 AV, 2 cyc<br>+2.3% ± 1.0 (+9.1±4.0 AV) **PASS** | 40,000 (52,608 unc.), 342 AV<br>-4.2% ± 1.8 (-2,259±956) loss | 40,000 (40,000 unc.), 443 AV<br>+0.7% ± 0.4 (+284±153) n.s. | 3,742 pts, 258 AV<br>+0.1% ± 0.1 (+3.2±2.1) n.s. |
| Sprightly Vonwacq 23353+24358 | 348 AV, 2 cyc<br>+7.6% ± 1.9 (+29.9±7.4 AV) **PASS** | 40,000 (58,825 unc.), 306 AV<br>+8.1% ± 2.3 (+4,190±1,103) **PASS** | 40,000 (40,000 unc.), 443 AV<br>+0.9% ± 0.6 (+360±220) n.s. | 3,742 pts, 258 AV<br>+0.1% ± 0.1 (+3.2±2.1) n.s. |

## Set ceiling: every planar set NouSR models, on Pearl's exact current stats (5 HP scales)

The gain over her real state (no 2-piece) is that set's 2-piece bonus alone: the ceiling of farming it.

| Variant | MoC 1036 n2 | PF 2028 n1 | PF 2028 n3 | AS 3023 n1 |
|---|---|---|---|---|
| current (no 2-pc) | 394 AV, 2 cyc | 40,000 (56,474 unc.), 319 AV | 40,000 (40,000 unc.), 443 AV | 3,741 pts, 259 AV |
| ceiling: Fleet of the Ageless | 394 AV, 2 cyc<br>+0.0% ± 0.0 (+0.0±0.1 AV) n.s. | 40,000 (48,181 unc.), 374 AV<br>-4.3% ± 2.9 (-2,432±1,645) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+16±10) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling: Pan-Cosmic Commercial Enterprise | 394 AV, 2 cyc<br>+0.0% ± 0.0 (+0.0±0.0 AV) n.s. | 40,000 (56,474 unc.), 319 AV<br>+0.0% ± 0.0 (+0±0) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+0±0) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling: Inert Salsotto | 394 AV, 2 cyc<br>+0.0% ± 0.0 (+0.0±0.0 AV) n.s. | 40,000 (58,729 unc.), 306 AV<br>-0.6% ± 1.7 (-322±988) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+16±10) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling: Sprightly Vonwacq | 349 AV, 2 cyc<br>+7.3% ± 2.6 (+28.7±10.3 AV) **PASS** | 40,000 (61,834 unc.), 291 AV<br>+9.1% ± 4.7 (+4,863±2,471) n.s. | 40,000 (40,000 unc.), 421 AV<br>+1.4% ± 0.9 (+552±339) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.1 (+1.6±3.3) n.s. |
| ceiling: Rutilant Arena | 394 AV, 2 cyc<br>+0.0% ± 0.0 (+0.0±0.0 AV) n.s. | 40,000 (58,729 unc.), 306 AV<br>-0.6% ± 1.7 (-322±988) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+16±10) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling: Broken Keel | 394 AV, 2 cyc<br>+2.2% ± 1.3 (+7.5±4.7 AV) n.s. | 40,000 (52,608 unc.), 342 AV<br>-2.4% ± 2.2 (-1,291±1,216) n.s. | 40,000 (40,000 unc.), 421 AV<br>+0.7% ± 0.7 (+288±259) n.s. | 3,747 pts, 253 AV<br>+0.1% ± 0.1 (+3.8±2.6) n.s. |
| ceiling: Sigonia, the Unclaimed Desolation | 394 AV, 2 cyc<br>+0.0% ± 0.0 (+0.0±0.0 AV) n.s. | 40,000 (58,729 unc.), 306 AV<br>-1.2% ± 2.3 (-676±1,315) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+16±10) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling: Izumo Gensei and Takama Divine Realm | 394 AV, 2 cyc<br>+0.0% ± 0.0 (+0.0±0.0 AV) sig, <1% | 40,000 (58,729 unc.), 306 AV<br>-1.2% ± 2.3 (-676±1,315) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+16±10) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling: Lushaka, the Sunken Seas | 349 AV, 2 cyc<br>+7.3% ± 2.6 (+28.7±10.3 AV) **PASS** | 40,000 (58,310 unc.), 309 AV<br>-0.7% ± 1.7 (-406±935) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+16±10) n.s. | 3,741 pts, 259 AV<br>+0.1% ± 0.1 (+2.0±2.0) n.s. |
| ceiling: The Wondrous BananAmusement Park | 394 AV, 2 cyc<br>+0.0% ± 0.0 (+0.0±0.0 AV) n.s. | 40,000 (56,474 unc.), 319 AV<br>-1.4% ± 1.4 (-773±773) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+0±0) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling: Bone Collection's Serene Demesne | 394 AV, 2 cyc<br>+0.0% ± 0.0 (+0.0±0.0 AV) n.s. | 40,000 (56,474 unc.), 319 AV<br>+0.0% ± 0.0 (+0±0) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+0±0) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling: Giant Tree of Rapt Brooding | 394 AV, 2 cyc<br>+0.7% ± 0.4 (+2.7±1.7 AV) n.s. | 40,000 (56,474 unc.), 319 AV<br>-0.0% ± 0.0 (-0±0) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+0±13) n.s. | 3,741 pts, 258 AV<br>-0.0% ± 0.0 (-1.2±1.2) n.s. |
| ceiling: Arcadia of Woven Dreams | 394 AV, 2 cyc<br>+0.0% ± 0.0 (+0.0±0.0 AV) n.s. | 40,000 (56,474 unc.), 319 AV<br>+0.0% ± 0.0 (+0±0) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+0±0) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling: Amphoreus, The Eternal Land | 394 AV, 2 cyc<br>+0.0% ± 0.0 (+0.0±0.0 AV) n.s. | 40,000 (58,729 unc.), 306 AV<br>-0.6% ± 1.7 (-322±988) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+16±10) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling: Tengoku@Livestream | 394 AV, 2 cyc<br>+0.0% ± 0.0 (+0.0±0.0 AV) sig, <1% | 40,000 (56,474 unc.), 319 AV<br>-1.4% ± 1.4 (-773±773) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+0±0) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |
| ceiling: Punklorde Stage Zero | 394 AV, 2 cyc<br>-2.1% ± 2.1 (-7.6±7.6 AV) n.s. | 40,000 (58,729 unc.), 306 AV<br>-0.6% ± 1.7 (-322±988) n.s. | 40,000 (40,000 unc.), 443 AV<br>+0.0% ± 0.0 (+0±0) n.s. | 3,741 pts, 259 AV<br>+0.0% ± 0.0 (+0.0±0.0) n.s. |

The 9-scale check of the ceiling leaders is in the 9-scale table above (rows "ceiling: ..."):
- Sprightly Vonwacq passes on MoC n2 (+7.9%), PF n1 (+12.9%) and PF n3 (+1.6%).
- Lushaka passes only on MoC n2 (+7.9%).
- Broken Keel and Fleet pass nowhere.

**Set conditions on her real stats** (character screen now: SPD 161.97, Effect RES 39.8%, HP 3,262, CRIT Rate 11.1%, Elation 10%):

| Set | Condition | Pearl | What she gets |
|---|---|---|---|
| Sprightly Vonwacq | SPD >= 120 out of combat, for the 40% advance | 161.97: **passes** | ERR +5% and the advance |
| Broken Keel | wearer's Effect RES >= 30% (the module reads the out-of-combat value) | 49.8% with the set: **passes** | team CRIT DMG +10% |
| Lushaka, the Sunken Seas | wearer not first in the lineup | 3rd: passes | ERR +5%; the first slot (Sparxie) gets ATK +12%, which an Elation kit does not use |
| Fleet of the Ageless | SPD >= 120 | passes | HP +12%, team ATK +8% (Elation damage does not use it) |
| Giant Tree of Rapt Brooding | SPD >= 135 / 180 (in combat) | passes 135, not 180 | SPD +6%, healing +12% |
| Bone Collection's Serene Demesne | Max HP >= 5,000 | about 3,650 with the set: **fails** | HP +12% only |
| Izumo Gensei | a teammate on her Path | all Elation: passes | ATK +12%, CRIT Rate +12% |
| Amphoreus | wearer's memosprite on the field | no memosprite: fails | CRIT Rate +8% only |
| Wondrous BananAmusement Park | wearer's summon on the field | none: fails | CRIT DMG +16% only |
| Rutilant Arena / Inert Salsotto | CRIT Rate >= 70% / >= 50% | 11 to 19%: fail | CRIT Rate +8% only |
| Arcadia of Woven Dreams | ally count other than 4 | 4: nothing | nothing |
| Punklorde Stage Zero | her Elation reaches 40% / 80% in combat | Elation +8% always | the CRIT DMG steps add about nothing in the sim |
| Pan-Cosmic / Sigonia / Tengoku | EHR to ATK / kills / 3 SP in one turn | modelled as the text says | crit or ATK for the wearer only |

**Not modelled.** These sets have no NouSR module, so a 2-piece of them stops the sim, and they are not in the ceiling table:
Penacony, Land of the Dreams; Talia: Kingdom of Banditry; Duran; City of Converging Stars; Belobog of the Architects; Celestial
Differentiator; Forge of the Kalpagni Lantern; Revelry by the Sea; Space Sealing Station; Firmament Frontline: Glamoth. By their text,
none can beat Sprightly Vonwacq for her:
- Penacony is ERR +5% plus DMG for allies of her Type (Ice). Sparxie is Fire, Yao Guang Physical and SW LV.999 Imaginary, so at best it
  equals Lushaka, which ties Sprightly only where the advance does not matter.
- Belobog is DEF +15%; its second 15% needs Effect Hit Rate 50%, and she has 8%. The sim values DEF below ERR (the DEF% Rope row: -0.8%
  on MoC n2).
- The rest are break, follow-up, DoT or ATK sets.

**Verdict.** The best set, Sprightly Vonwacq, is one she owns a usable pair for (23353 + 24358), so Pearl needs no planar farming. If
a better Rope is wanted later, Sprightly Vonwacq drops from the planar domain **Smelted Heart** (with Talia). Its Rope value for Pearl is
already counted in the top row of the farm report.

## 4-piece relic ceiling (her four relics relabelled; 5 HP scales)

**Tried:**
- Diviner of Distant Reach
- Ever-Glorious Magical Girl
- Messenger Traversing Hackerspace
- Sacerdos' Relived Ordeal
- Warrior Goddess of Sun and Thunder
- Watchmaker
- Guard of Wuthering Snow, as the null reference: it has no 2-piece or 4-piece she can use, so its row shows what Dreamlit Actor is
  worth.

**Skipped:**
- Longevous Disciple: HP / CRIT Rate for the wearer.
- World-Remaking Deliverer, Poet of Mourning Collapse: memosprite / Quantum, and Poet lowers SPD.
- Self-Enshrouded Recluse: she gives no shields.
- Wavestrider Captain and the damage sets (Genius, Scholar, Thief, Musketeer, Eagle, Pioneer, Ashblazing, Wind-Soaring): ATK or crit for
  the wearer's own hits.
- 2+2 mixes.

**Conditions:**
- Diviner's SPD >= 160 passes (161.97); its 2-piece SPD +6% is the same as Dreamlit's.
- Sacerdos, Dreamlit, Messenger and Watchmaker trigger on her Ultimate on SW LV.999.
- Warrior Goddess triggers on her heals.

Baseline = her real Dreamlit Actor 4-piece.

| Variant | MoC 1036 n2 | PF 2028 n1 | PF 2028 n3 | AS 3023 n1 |
|---|---|---|---|---|
| current (no 2-pc) | 394 AV, 2 cyc | 40,000 (56,474 unc.), 319 AV | 40,000 (40,000 unc.), 443 AV | 3,741 pts, 259 AV |
| ceiling 4-pc: Diviner of Distant Reach | 394 AV, 2 cyc<br>-5.6% ± 3.7 (-19.3±12.4 AV) n.s. | 40,000 (52,608 unc.), 342 AV<br>-6.8% ± 2.4 (-3,673±1,313) loss | 37,680 (37,680 unc.), not cleared<br>-3.4% ± 1.0 (-1,352±381) loss | 3,741 pts, 259 AV<br>-0.1% ± 0.1 (-5.0±3.7) n.s. |
| ceiling 4-pc: Ever-Glorious Magical Girl | 400 AV, 2 cyc<br>-7.3% ± 3.7 (-25.6±12.3 AV) loss | 40,000 (50,572 unc.), 356 AV<br>-8.6% ± 2.8 (-4,712±1,540) loss | 38,440 (38,440 unc.), not cleared<br>-2.6% ± 1.3 (-1,024±507) loss | 3,757 pts, 243 AV<br>+0.2% ± 0.1 (+9.0±3.5) sig, <1% |
| ceiling 4-pc: Messenger Traversing Hackerspace | 347 AV, 2 cyc<br>+6.8% ± 3.2 (+27.0±12.3 AV) **PASS** | 40,000 (58,446 unc.), 308 AV<br>+0.4% ± 2.1 (+145±1,134) n.s. | 38,640 (38,640 unc.), not cleared<br>-2.2% ± 0.6 (-856±229) loss | 3,743 pts, 256 AV<br>+0.1% ± 0.1 (+4.6±2.6) n.s. |
| ceiling 4-pc: Sacerdos' Relived Ordeal | 394 AV, 2 cyc<br>-5.6% ± 3.7 (-19.3±12.4 AV) n.s. | 40,000 (52,608 unc.), 342 AV<br>-10.0% ± 1.2 (-5,521±718) loss | 38,360 (38,360 unc.), not cleared<br>-2.2% ± 0.7 (-872±295) loss | 3,741 pts, 259 AV<br>-0.1% ± 0.1 (-5.0±3.7) n.s. |
| ceiling 4-pc: Warrior Goddess of Sun and Thunder | 394 AV, 2 cyc<br>-0.6% ± 1.5 (-1.6±5.1 AV) n.s. | 40,000 (47,035 unc.), 383 AV<br>-12.6% ± 1.8 (-6,944±1,050) loss | 39,720 (39,720 unc.), not cleared<br>-0.6% ± 0.5 (-224±184) n.s. | 3,741 pts, 258 AV<br>-0.1% ± 0.1 (-3.8±2.6) n.s. |
| ceiling 4-pc: Watchmaker, Master of Dream Machinations | 400 AV, 2 cyc<br>-7.3% ± 3.7 (-25.6±12.3 AV) loss | 40,000 (50,572 unc.), 356 AV<br>-8.6% ± 2.8 (-4,712±1,540) loss | 37,880 (37,880 unc.), not cleared<br>-3.0% ± 1.4 (-1,168±532) loss | 3,757 pts, 243 AV<br>+0.2% ± 0.1 (+9.0±3.5) sig, <1% |
| ceiling 4-pc: Guard of Wuthering Snow | 400 AV, 2 cyc<br>-7.3% ± 3.7 (-25.6±12.3 AV) loss | 40,000 (50,572 unc.), 356 AV<br>-8.6% ± 2.8 (-4,712±1,540) loss | 37,880 (37,880 unc.), not cleared<br>-2.9% ± 1.4 (-1,144±547) loss | 3,757 pts, 243 AV<br>+0.2% ± 0.1 (+9.0±3.5) sig, <1% |

Dreamlit Actor is worth about 7% AV on MoC n2, 8% on PF n1 and 2 to 3% on PF n3 (the Guard row), and no tried set beats it overall.
Messenger Traversing Hackerspace passes on MoC n2 (+6.8%; +7.3% at 9 scales). It loses on PF n3 (-2.2%) and does nothing on PF n1. At
most it is an idea for a MoC-only loadout (Cavern of Corrosion: Path of Elixir Seekers). It is not worth farming now: it changes no MoC
cycle this period.

## Falsifiable prediction (character screen after equipping 24358)

`node framework/relics/dist/predict.js --char 1503 --equip 24358`

| Stat | now | after |
|---|---|---|
| HP | 3,262 | 3,360 |
| ATK | 1,392 | 1,392 |
| DEF | 4,246 | 4,003 |
| SPD | 161 | **168** |
| CRIT Rate | 11.1% | 11.1% |
| CRIT DMG | 55.8% | 55.1% |
| Break Effect | 43.4% | 43.4% |
| Effect Hit Rate | 8.2% | 3.8% |
| Effect RES | 39.8% | 44.1% |
| Energy Regen | 19.4% | **24.4%** |
| Elation | 10.0% | 10.0% |

The ERR +5% is the 2-piece: the Rope's main stat replaces an equal one.

In battle, the 40% advance should bring Pearl's first turn earlier than now on every node; the sim's whole PF n1 gain comes from it.
Sim numbers at enemy HP x1, for a recording:
- MoC 1036 n2 clears at about 348 AV instead of 394 (still 2 "Cycles Used").
- PF 2028 n1 clears at about 306 AV instead of 319 (40,000 points either way).

These inherit the Elation anchors' error bars (MoC Elation [-2, 0] cycles; PF n1 sim about 7% slow), so check the direction, not the AV.

## Caveats

- The MoC and PF n1 gains are AV margin only this period. AS n1 is insensitive to anything Pearl wears: every variant is within 0.5%.
- PF n3 has no AV cycle limit in the stage data. So the framework's "uncapped" PF score equals the capped one there, a faster clear earns
  nothing, and only partial clears at the higher HP scales register. This is worth a look in the framework; it was not touched here.
- Broken Keel's module reads her out-of-combat Effect RES (49.8% with the set), so the set's effect is on either way. Her trace's
  in-combat +50% does not matter for it.
- Teammates stay on their current builds. The Starward runs' recommended moves for them (SW LV.999's Body in AS, Yao Guang's Rope) were
  not applied.
- A pending SW LV.999 change will speed Elation up. Re-run if it lands: the scratch runner takes about 2 minutes for all 37 variants.
