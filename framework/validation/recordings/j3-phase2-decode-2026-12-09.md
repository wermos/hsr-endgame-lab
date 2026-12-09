# J3 wave 2 phase 2 decoded vs the sim (ledger #?)

Question (lead, follows ledger #? "J3 wave 2 phase 1" in `j3-wave2-decode-2026-12-09.md`): phase 1 is decoded. What happens in the
recording's **phase 2** (The Judge of Oblivion from its phase change to the clear), where does the sim first depart from it, and
why? Both builds (NouSR f0b5343 "base", j3-wave2-decode 0c9669c "fix") and the phase-1 probes are compared: `nospd` (lock-on SPD-up
0), `ht` (The Herta's Ultimate only when `the_herta.acted_this_turn`), and both.

Sources. **Observed:** recording 2026.12.07 - 01.44.18.52 (J3), 420-809.5 s: full frames at 2 fps, 3x3 contact sheets at 1 fps,
crops of the boss header (HP %, toughness layers) at 425-533 s; frames in the job's git-ignored `.work/frames/j3-phase2/`, notes
`.work/notes-game.md`. Read per action: the action-order bar, SP / Punchline, the TOTAL DAMAGE counter, the Judge's HP % and layers,
banners. **Computed:** `node dist/cli.js run <scenario> --log herta_dhpt:3` on both builds and the probe scenarios, and the
phase-1 job's event tracer (energy, SP, Punchline, toughness per layer, breaks, recoveries, revives, frozen skips, enemy turns;
`.work/trace/`, run outputs `.work/runs-out/`). Scenario `framework/nousr/herta-dhpt-moc12-node3.scenario.json`, export
2026-12-07T04-11-37 (pinned).

Time base. "w+" = AV from the wave-2 start (ledger 41: boundaries at w+150, w+250, ...); "Δ" = AV after the phase change. The game's
phase change is The Herta's E at w+254.2 (424 s). Two grids fix the game's AV: the Judge's turns every 50.5 AV (SPD 198), and The
Herta's natural turns every 56.0 AV after an Enhanced Skill (SPD 116, E2's 35% advance). Cycle starts (marker): c7 508 s (Δ95.8),
c8 572 s (Δ195.8), c9 641 s (Δ295.8), c10 ~716 s (Δ395.8), c11 788 s (Δ495.8).

## Per-action table: the recording (phase 2)

"E" = Enhanced Skill (Hear Me Out), "S" = Skill (Big Brain Energy), "U" = Ultimate. HP = the Judge's HP %. Damage = the TOTAL DAMAGE
counter at the end of the action (or of the U + E chain). Δ for actions off the two grids are estimates (+-3 AV).

| Video s | Δ (AV) | Actor | Action | SP | Damage | Judge after |
|---|---|---|---|---|---|---|
| 424-425 | 0 | | "Phase II", "Recovered from Break", 4 layers, HP 100%, only its 3 own Weakness icons | 1 | | 100% |
| 426-432 | 0 | Judge | Hemotort Clamps (AoE), extra action: summon 2 Pheasants | | | |
| 434-448 | ~32 | Anaxa | S (SP 1 -> 0), U (PL 5 -> 10); Tribbie follow-up | 0 | 54,021 / 84,908 | 98%; header x4 79% |
| 451-454 | ~42 | Tribbie | Basic | 1 | 60,277 | |
| 455-465 | ~47 | Dan Heng PT | Basic, U (PL 10 -> 15); Tribbie follow-up | 2 | 90,256 | 97% |
| 466-477 | 50.5 | Judge | Name the Culprit (Tribbie = First Offense), extra action: Hemotort Decapitation | | | |
| 478-482 | ~54 | Tribbie | U (PL 15 -> 20) | | 91,364 | |
| 483-495 | **56.0** | The Herta | **S, U (PL 20 -> 25), E**; banner "defeated the summon ... reducing its Toughness" | 1 | 97,126 / 360,021 / 1,206,917 | ~88%; header **x3 21%** |
| 497-507 | ~79 | Souldragon, Anaxa | Souldragon 69,488; Anaxa S + extra; a Pheasant broken | 0 | 89,210 + 65,639 | 87% |
| 508 | 95.8 | Aha | Laughter (cycle 7) | | 91,353 (read unsure) | |
| 509-513 | 101.0 | Judge | **Glower** (lock-on Anaxa), Teethgrind on Anaxa's shield, extra action: summon 2 Pheasants | | | header **x2 75% -> 25%** |
| 514-516 | | Dan Heng PT, Pheasants | Basic; Resonance | 1 | 711 | |
| 518-522 | **112.1** | The Herta | **E** (natural); banner "defeated the summon ... reducing its Toughness" | 0 | 1,382,658 | |
| 523-525 | | Souldragon, Aha | Souldragon 97,326; natural Laughter | | 138,096 | |
| 526-534 | **~142** (138.5-145.9) | Anaxa | Basic + extra S, **U: Weakness Break (Wind)** | 1 | 68,437 / 127,435 | last layer 8% -> **broken, 77% -> 57%** |
| 535-544 | | Tribbie | follow-up, S, U (PL 5 -> 10) | 0 | 148,722 | 55% |
| 545-547 | | Pheasant | "Recovered from Break", Resonance | | | |
| 548-560 | **168.0** | The Herta | **Basic** (SP 0), **U**, **E** | 1 | 68,370 / 510,440 / 1,908,844 | 54% -> 33% |
| 561-571 | | Dan Heng PT, Anaxa | Basic; Anaxa S + extra | 1 | 138,342 + 131,736 | 30% |
| 572 | 195.8 | Aha | Laughter (cycle 8) | | 40,601 | |
| 576-579 | 224.1 | The Herta | E (natural) | 0 | 1,438,166 | 29% -> 15% |
| 580-616 | | DHPT, Tribbie, Anaxa, Aha | Souldragon, Basic, U; Tribbie Basic; Anaxa S + extra, U; natural Laughter; Tribbie U | | | 13% -> 5% |
| 617-622 | **265.1** | Judge | **"Recovered from Break"** (5%), summon 2 Pheasants, Clamps | | | 5%, 4 layers |
| 624-637 | **280.2** | The Herta | **S, U, E**: HP 0 -> **Voracity revive 1** (638 s, 100%, unbroken) | 0 | 87,414 / 335,485 / 1,102,140 | revive 100% |
| 640-651 | | DHPT, Aha, Anaxa | Basic; Laughter (cycle 9, Δ295.8); Anaxa Basic + extra; Pheasant turns | | | |
| 652-659 | 315.6 | Judge | Name the Culprit (DHPT First Offense), Decapitation | | | |
| 660-661 | | Souldragon | summon defeated, banner | | 109,897 | |
| 663-666 | 336.2 | The Herta | E (natural) | 1 | 721,054 | ~95% |
| 667-695 | | Tribbie, DHPT, Anaxa | Tribbie Basic + U; DHPT Basic; Anaxa S + extra, U; Tribbie follow-up defeats a summon (the Judge's own Break DMG 3,836: a layer emptied) | 3 | | |
| 696-697 | **366.1** | Judge | **Glower** (lock-on Anaxa) | | | |
| 698-703 | 366.1 | The Herta | **U inserted inside the Judge's turn** (PL 20 -> 25); Tribbie follow-up | 3 | | |
| 704-706 | 366.1 | Judge | Teethgrind on Anaxa's shield, summon 2 Pheasants | | | |
| 707-711 | **~372** | The Herta | **E** (the U's action): **Weakness Break (Ice)** ("lost its DMG reduction", 709 s) | 2 | 1,841,562 | 85% -> 42% -> 23% |
| 712-747 | | DHPT, Aha, Anaxa, Tribbie | Souldragon; natural Laughter; cycle 10 (Δ395.8); DHPT U; Anaxa S + extra; DHPT Basic; Tribbie U | | | 19% -> 14% |
| 748-751 | 422.2 | The Herta | E (natural); "Recovered from Frozen" at 751 s (inferred a Pheasant, see checks) | 1 | 1,068,722 | 15% -> 4% |
| 752-769 | | DHPT, Tribbie, Anaxa | Souldragon; Tribbie S; Anaxa Basic + extra, U; DHPT Basic | 2 | | 3% -> 1% |
| 770-786 | **478.2** | The Herta | **S**: **Voracity revive 2 at 49%**; **U**; Tribbie U; **E**: banner "The power of Voracity has been suppressed!" | 1 | 235,114 / 377,154 / 1,178,500 | 49% -> ~20% |
| 787-797 | | DHPT, Aha, Anaxa | Souldragon; Laughter (cycle 11, Δ495.8); Anaxa S + extra | 0 | | |
| 798-799 | **530.2** | Judge | **turn skipped: "Recovered from Frozen"** | | | |
| 800-804 | **534.2** | DHPT, The Herta | Basic; **S 881,080: "Battle Over"** (805 s) | 0 | 881,080 | 0 |

**Phase 2 lasts ~534 AV** (Δ0 -> Δ534.2; bounds 514-549 from the grids), not ~505-510 as the phase-1 report estimated from
the cycle markers. Clear at w+~788.4: **10 Cycles Used** (NouSR cycle 11).

Grid checks (Observed): the Judge acts at Δ0, 50.5, 101.0, then recovers at **265.1 = 151.5 + 113.6** (its turn after the break
plus the super-armor delay of 225% of 50.5), then 315.6 and 366.1; break 2 at ~372 pushes its next turn from 416.6 to **530.2 =
416.6 + 113.6**, the turn it skipped frozen. The Herta acts at Δ56.0, 112.1, 168.0, 224.1, 280.2, 336.2, then her U at 366.1
(26 AV before her natural 392.2) restarts her grid: 422.2, 478.2, 534.2.

## Side by side (phase 2, Δ = AV after the phase change)

| | Game | base | fix | nospd base / fix | ht base / fix | ht + nospd base / fix | replay (ht + nospd fix, game's start) |
|---|---|---|---|---|---|---|---|
| Phase change | w+254.2 | w+263.1 | w+393.0 | 267.2 / 358.1 | 254.3 / 302.1 | 350.0 / 310.3 | 310.3 |
| The Herta's U | 56, 168, 280, 366, 478 | 67, 139, 224, 335, 401, 507 | 9, 110, 220, 332, 440, 574 | 63, 173, 283, ... / 50, 140, 208, ... | 112, 224, 336, ... / 64, 176, 319, ... | 72, 184, 327, ... / **112, 254, 366, 478** | **56, 168, 280**, 392, 504 |
| Judge's turns before break 1 | 0, 50.5, 101.0 | 0, 50.5, 101.0, **134.6** | 0, 50.5, 101.0 | 0, 50.5, 101.1, **151.6** (both) | 0, 50.5, 101.0, **134.6** (both) | 0, 50.5, 101.0, **151.5** (both) | 0, 50.5, 101.1, **151.6** |
| Break 1 | **~142**, Anaxa U, Wind | 138.9, Pheasant deaths | 110.0, The Herta, Ice | 173.0 / 185.6 | 201.6 / 153.8 (Anaxa, Wind) | 184.5 / 168.1 (The Herta, Ice) | 168.1, The Herta, Ice |
| Recovery 1 | 265.1 (5% HP) | 296.7 | 285.9 | 315.7 / 315.6 | 332.5 / 289.2 | 315.7 / 341.0 | 341.0 |
| Revive 1 | 280.2 (after recovery) | 224.2 | 276.1 | 467.2 / 317.9 | 387.7 / 395.7 | 438.8 / 310.4 | 293.8 |
| Break 2 | ~372, The Herta, Ice | 465.0 | 440.2 | 467.2 / 427.9 | 472.6 / 395.7 | 438.8 / 478.5 | 448.3 |
| Revive 2 | 478.2 (49%) | 507.2 | 550.2 | 682.8 / 537.9 | 504.3 / 664.5 | 796.1 / 522.9 | 504.4 (48%) |
| **Phase 2 length** | **534.2** | 634.0 | 685.6 | 829.3 / 757.6 | 695.7 / 741.0 | 861.2 / 590.6 | 586.8 |
| **n3 (NouSR cycle)** | **11** | **11** | **13** | 13 / 13 | 13 / 13 | 15 / 12 | 12 |

Every build's phase 2 is longer than the game's, by 52 to 327 AV. The base build's 11 = 11 is the phase-1 report's offsetting
errors (wave 1 a cycle short, phase 2 100 AV long). The only build that is close in both phases is ht + nospd on the fix (phase 1
+56, phase 2 +56: one Herta turn each).

## First divergence and its causes (in order)

1. **The start of phase 2 (carry-over from phase 1).** In the game the phase change lands one Herta turn after her phase-1 U
   (198.2), so she reaches full energy by Δ56 and plays **S + U + E**. Its toughness is visible: the header reads x3 21% after it
   (the 4th layer and 79% of the 3rd gone), and x2 75% at the Judge's Glower (Δ101). On ht + nospd fix (the closest build) the phase
   change itself takes one more Herta turn (w+310.3, on her S + U + S), so her U that the game plays at Δ56 is spent killing phase 1;
   in phase 2 she plays S alone at Δ56 (x4 21.2) and the Glower's Teethgrind finds **x3 92.7** (game x2 90): **one layer behind**.
   Against absolute time her two Ultimates around the boundary sit on the game's grid (w+310.3 and 422.4 vs 310.2 and 422.2): the
   phase boundary moved, not her cadence. On base and fix the start differs more (the phase change at w+263.1 / w+393.0, Ultimates "when ready").
   - **Replay probe** (local tracer hook: at the phase change set The Herta's energy to 140 and SP to 1, the game's state; ht + nospd
     fix): her Ultimates become **Δ56 / 168 / 280 (= game)** and the Glower's Teethgrind finds **x2 90.4 -> 30.4 (= game's x2 75% ->
     25%)**. So the phase-2 model reproduces the game up to Δ101 once the start state matches. With SP 2 (the sim's own) instead of
     1 the same replay clears in 13, not 12: the node stays a knife edge (ledgers 133, 142).
2. **Δ112: the game's E defeats a Pheasant, the sim's does not (Observed in game; cause open).** The game's E at 112.1 shows the
   banner "defeated the summon ... reducing its Toughness" (Execution in Place: 60 on the bar) and deals 1,382,658; the replay's
   (same moment, same state up to Δ101) deals 999,084, and its target's neighbour, the Voracity Pheasant summoned at Δ0 (revived at
   Δ56), goes to 0 a second time and is **re-locked** at its suppressed Max HP (268,852) instead of dying. Without those 60 the
   last layer has 53 left after Anaxa's U at Δ145.6 (game: 8% before it, then broken by it). With them it would break on Anaxa's U
   (Wind) at Δ145.6, as in the game. Candidate causes, not decidable from this recording (frame resolution, no per-enemy HP):
   (a) Voracity on Pheasants: the sim re-locks a Pheasant at its 2nd zero because non-Elation damage alone suppresses exactly 50%
   (< 60%); only Elation DMG (Aha's Laughter, x3) adds more. The game had a Laughter at Δ95.8 (cycle 7) between the two zeros; the
   sim's cycle grid is 56 AV off (its phase change is later), so the replay had none there. By the decoded rule a Laughter adds only
   its own damage to the suppression (50% + d), so it needs ~54k of Elation DMG on that Pheasant to reach 60%; the game's whole
   Laughter read 91,353 over all targets: probably not enough, but not excluded. (b) Which Pheasant died and what the E hit
   (targets, The Herta's Interpretation stacks: the game's unbroken E at Δ112 is 38% above the replay's, 1,382,658 vs 999,084, the
   broken ones only 3-7%: 1,908,844 vs 1,771,563 at Δ168, 1,438,166 vs 1,394,848 at Δ224; at Δ56 the actions differ, the game's S
   then E, the replay's Enhanced Skill first). (c) Pheasant HP / which summons carry Voracity
   (`voracity_pattern`).
3. **Break 1 before vs after the Judge's 4th turn (follows from 1 and 2).** In the game Anaxa breaks the Judge at ~Δ142, 9.5 AV
   before its turn at 151.5, so the break cancels the lock-on's 2nd Teethgrind and Saw and the window is 9.5 + 113.6 = 123 AV. In
   every sim build but fix (which breaks early, at 110.0, on a different start) the Judge's 4th turn comes first (Teethgrind + summon: at 134.6 with the SPD-up, 151.5 without), takes the last
   layer to its floor of 1 (the shield rule), and the break follows (The Herta at 168.1 on ht + nospd fix), so the window opens after
   the turn: 34 + 113.6 = 147.6 AV, plus 25 AV of Freeze when The Herta's Ice breaks it (frozen skip at 315.7, recovery 341.0).
4. **The Judge's turn order after the break follows the AI as modelled.** Game: break mid-lock-on, recovery turn = summon + Clamps
   (the pattern's 2nd "field<5?summon:Clamps", then "first?Name the Culprit:Clamps!" as a non-first action = Clamps), then Name the
   Culprit + Decapitation (315.6), Glower + Teethgrind + summon (366.1). Sim: break after the lock-on's 2nd Teethgrind, recovery turn
   = Name the Culprit + Decapitation, then Glower. Same pattern, one step further on; the remaining Saw is dropped by the break in
   both.
5. **Unbroken stretch and break 2.** Game: recovery 265.1 -> break 2 ~372 (107 AV): The Herta's S + U + E at 280.2 (revive 1),
   E at 336.2, two summon defeats (660 s, 694 s), the Teethgrind on a shield, and her U fired inside the Judge's Glower turn (366.1,
   26 AV before her natural turn), whose E breaks it. Replay: recovery 341.0 -> break 2 448.3: the same 107 AV. ht + nospd fix:
   341.0 -> 478.5 (137.5 AV, a Basic at SP 0 on the way, no inserted U).
6. **Damage in the windows is close.** Game window 1: 57% -> 5% in 123 AV (~0.42% / AV of the phase-2 HP); ht + nospd fix: 57.6% ->
   0 in 142 AV (~0.41% / AV). The broken Es agree within 3-7% (item 2). The phase-2 gap is the timing of breaks and Ultimates, not
   damage per hit.

## Mechanics this recording settles (phase 2)

- **The break delay of the super-armor** (`break_delay` 2 on top of the usual 25%): recovery at 265.1 = 151.5 + 113.6 (225% of 50.5)
  and the frozen skip at 530.2 = 416.6 + 113.6. = sim.
- **A break ends the lock-on**: after break 1 (between the lock-on's 1st and 2nd Teethgrind) the Judge's next turn was summon +
  Clamps, no Teethgrind or Saw. = sim (its recovery turn skips the remaining Saw).
- **No lock-on SPD-up in phase 2 either**: no Judge action in the 41 AV between the Glower (Δ101.0) and break 1 (Δ~142); with SPD
  +50% it would have acted at Δ134.6. The recovery at 265.1 = 151.5 + 113.6 needs its post-Glower turn at 151.5 (SPD 198).
- **Freeze from an Ice break lasts until the delayed turn**: break 2 (Ice) at ~372, "Recovered from Frozen" at 799 s = Δ530.2, the
  delayed turn, skipped. = sim (frozen skip at the delayed turn).
- **Voracity on the Judge**: revive 1 at Δ280.2 to 100% (the HP bar full; the sim's 10,452,947 = phase-2 Max HP x 1.44); revive 2
  at Δ478.2 to **49%** (sim 48.1%, 5,032,768); the next E shows "The power of Voracity has been suppressed!" and the kill follows.
  The revive does not end a break (revive 2 inside window 2, the next E 1,178,500 = a broken-Judge E). = sim.
- **"Recovered from Frozen" at 751 s** is not the Judge (its delayed turn is at 530.2, it had none at Δ~422): inferred a Pheasant
  frozen by The Herta's E (a Pheasant break of 2,665 shows at 751 s).

## Engine changes

None. No clear bug found in phase 2: every rule that can be read from the recording (Judge AI order, lock-on dropped by a break,
break delay, Freeze, Voracity revive levels, Execution in Place on summon defeats) matches the sim. The departures are carry-overs
from phase 1 (the start state, the cycle grid) and one open point at Δ112 (item 2).

## Recommendations

- **The Judge's lock-on SPD:** set `spd_pct` 0 (option (b) of the phase-1 report), source this recording: ~50.5 AV between turns in
  phase 1, and in phase 2 no turn between the Glower and break 1 plus the recovery and frozen-skip times on the 50.5 grid. Keep (c)
  (decode why the data's `SpeedAddedRatio` does not show) as a later datamine task; it should not block. It alone does not fix the
  clear (base 11 -> 13, fix 13 -> 13): it is a correctness change, not a fit.
- **The Herta's Ultimate rule for the anchor:** `when the_herta.acted_this_turn` (option (b) of the phase-1 report). It matches 6
  of 7 recorded wave-2 Ultimates (phase 1: 2 of 2; phase 2: Δ56, 168, 280, 478); the exception is Δ366.1, fired when full during the
  Judge's turn, 26 AV before her own turn. With the game's start state it reproduces her phase-2 cadence (replay). For Starward's
  default, test the rule on the other The Herta teams first (a separate decision). A refinement ("when full, unless her own turn is
  within N AV") cannot be fitted from one recording: energy is not displayed.
- **The anchor stays a known gap** (ledger 142): the best build (ht + nospd + implant fix) is 12 against 11 with both phases one
  Herta turn long, and the replay shows ~1 cycle of sensitivity to a single SP.

## Open questions

- [Design · small] Lock-on SPD 0 in the stage generator for the Judge (above): recommended now, with the J3 recording as the source.
- [Design · small] The anchor's The Herta Ultimate rule (`acted_this_turn`): recommended for the anchor; Starward's default is a
  separate check.
- [Design · small] The Δ112 Pheasant: whether a Voracity Pheasant dies at its 2nd zero after a Laughter, or the game's E hit a
  different / weaker Pheasant. Needs a recording (test-plan entry below); until then no change.
- [FYI] Phase 2 lasts ~534 AV in the game (the phase-1 report's ~505-510 was from cycle markers).
- [FYI] The "+537,703" Pheasant revive heal (751 s) matches the sim again; a "+268,852" re-lock heal was not seen in phase 2 (not
  looked for frame by frame).

## Ready-to-paste test-plan entries (Session L, under L2)

```
- **The Judge's Pheasants in phase 2** (ledger #? phase 2, item 2): after the Judge's first summon in phase 2, pause on every
  Pheasant death: the banner "defeated the summon ... reducing its Toughness", any green revive heal (+537,703 first; a second,
  smaller heal ~+268,852 would be the re-lock), and whether Aha's Laughter hit that Pheasant between its revive and its death.
  J3 at 518-522 s: The Herta's E defeated one 56 AV after its revive; the sim re-locks it instead (Execution in Place 60 later).
- **The Herta's Interpretation stacks** at the start of phase 2 (tap her buff icon before her first action after "Phase II"),
  and the target of each Enhanced Skill on the unbroken Judge (J3's unbroken E at 518-522 s is 38% above the sim's, broken
  ones 3-7%).
- **The Herta's energy ring at "Phase II"** (a screenshot of the four energy rings when the phase changes): the start state that
  decides whether her Ultimate is ready at her first phase-2 turn.
```
