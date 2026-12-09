# J3 wave 2 phase 1 decoded vs the sim (ledger #?)

Question (lead, follows ledger 142 and the anaxa-implant follow-up): the J3 run of MoC 1036 node 3 (The Herta / Anaxa / Tribbie /
Dan Heng PT, `framework/nousr/herta-dhpt-moc12-node3.scenario.json`, export 2026-12-07T04-11-37) clears in 10 Cycles Used (NouSR
cycle 11). The sim on NouSR f0b5343 also gives 11, but NouSR anaxa-implant 01a877a (Anaxa's implants count for toughness) gives 13.
What happens in the game's wave 2 phase 1 (The Judge of Oblivion and its Pheasants), and where does the sim first depart from it?

Sources. **Observed:** recording 2026.12.07 - 01.44.18.52 (J3), 270-809 s: full frames at 1 fps, the boss header (HP %, toughness
layers, Weakness icons), the action-order bar, the SP / Punchline counters and the TOTAL DAMAGE counter per second, 4 fps around the
break (frames in the git-ignored `.work/frames/j3-wave2/`). **Computed:** NouSR f0b5343 ("base") and anaxa-implant 01a877a
("anaxa"), `node dist/cli.js run <scenario> --log herta_dhpt:3`, and a local event tracer (energy, toughness per layer, breaks,
enemy turns; the job's git-ignored `.work/trace/`); probes are local copies of the stage or scenario (`.work/scripts/probe.py`).
Video times are seconds; sim times are AV from the wave-2 start ("w+").

Time base. Ledger 41: a wave change restarts the cycle in progress with a fresh 150 AV, so cycle boundaries fall at w+150, w+250,
... The game's wave 2 starts at 276-277 s in cycle 4 (marker 40 left); cycle 5 starts at 357 s (w+150), cycle 6 at 419-420 s
(w+250). The Herta's natural turns fit her SPD 116 with E2's 35% advance after each Enhanced Skill: w+86.2, 142.2, 198.2, 254.2.

## Per-action table: the recording (wave 2, phase 1)

SP = Skill Points after the action; PL = Punchline; layer = the Judge's toughness bar (4 layers of 120 on the bar); HP = the
Judge's HP %. "E" = Enhanced Skill (Hear Me Out), "S" = Skill (Big Brain Energy).

| Video s | w+ (AV) | Actor | Action | SP | Counter | Judge after |
|---|---|---|---|---|---|---|
| 276-277 | 0 | | "Battle Start 2/2" | 1 | | 4 layers, 100% |
| 277-284 | 50.5 | Judge | Hemotort Glower (lock-on), Teethgrind on a shield, summons 2 Pheasants | | | layer 4 120 -> 60 |
| 282 | | Pheasant | Hemotort Resonance | | | |
| 284-288 | ~60 | Dan Heng PT | Basic; Souldragon 97,767 | 2 | 7,439 | layer 4 ~30 |
| 288-298 | ~63 | Anaxa | **Basic, then Ultimate** (PL 20 -> 25); Tribbie follow-up 43,155 | 3 | 12,390 / 106,097 | layer 4 ~6 |
| 300-303 | 86.2 | The Herta | **E** (natural) | 2 | >= 1,014,206 | layer 4 -> 3 refilled; 98 -> 94%, unbroken |
| 304-306 | | Tribbie | Skill | 1 | | |
| ~308 | | Tribbie | Ultimate; Let There Be Laughter | | | PL 25 -> 5 |
| 312-316 | ~101 | Judge | Teethgrind on a shield, summons 2 Pheasants | | | layer 3 ~94% -> ~35% |
| 317-319 | | Pheasants | Resonance, Graze | | | |
| 321-328 | | Anaxa | Skill + extra; Souldragon | 0 | 97,884 | |
| 329-333 | | Dan Heng PT, Pheasant | Basic 8,867; Pheasant turn | | | |
| 334-336 | | Dan Heng PT | Ultimate (PL 5 -> 10); Tribbie follow-up 99,911 | | 109,222 | layer 3 -> 2 |
| 340-342 | 142.2 | The Herta | **S** (natural; no Inspiration left): breaks and freezes the Pheasants | 0 | 248,167 | |
| 342-346 | 142.2 | The Herta | **Ultimate** (PL 10 -> 15, SP +1); Tribbie follow-up 99,367 | 1 | 603,095 | 91 -> 88%, unbroken |
| 350-354 | 142.2 | The Herta | **E** (the Ultimate's action) | 0 | 1,457,600 | layer 2 -> 1; 88 -> 83%, unbroken |
| 355.8-357.4 | | | Banner: The Herta defeated the Judge's summon, "reducing its Toughness"; Souldragon 139,839 | | | last layer 95% -> ~30% |
| 357 | 150 | Aha | Laughter (cycle 5) | | 77-97k | |
| 358-361 | ~151.5 | Judge | Hemotort Saw on a shield (toughness to the floor), Hemotort Clamps | | | |
| 364 | | Pheasant | Resonance | | | |
| 366-369 | ~155 | Tribbie | **Ultimate: Weakness Break on the Judge** | | | **81 -> 61%** (20% self-damage); 371 s: "lost its DMG reduction effect" |
| 371-379 | | Anaxa | Basic + Ultimate (PL 20 -> 25); Tribbie follow-up 80,394 | | 113,723 | |
| 383-384 | | Dan Heng PT | Basic | | | |
| 386-389 | 198.2 | The Herta | **E** (natural) | 1 | 1,474,017 | 57 -> 42%, broken |
| 389-393 | 198.2 | The Herta | **Ultimate** (PL 25 -> 30, SP +1); Tribbie follow-up | | 377,154 | 42 -> 38%, broken |
| 396-399 | 198.2 | The Herta | **E** (the Ultimate's action) | | 1,178,500 | 37 -> 21%, broken |
| 399-408 | | Souldragon, Tribbie, Anaxa | Souldragon 84,034; Tribbie Basic; Anaxa Skill + extra 128,383 | | | 18 -> 17% |
| 409-418 | | Aha, Tribbie, Dan Heng PT | natural Laughter 126,316 (PL 30 -> 0); Tribbie Ultimate (PL -> 5) and turn 57,131; DHPT Basic 22,891 | | | |
| 419-420 | 250 | Aha | Laughter (cycle 6) | | 84,326 | 12% |
| 421-424 | 254.2 | The Herta | **E** (natural): **HP to 0, phase change** | | 961,790 | still broken |
| 425 | | Judge | "Phase II", "Recovered from Break", HP 100%, 4 layers; **only its 3 own Weakness icons** | | | |

Phase 2 (not decoded action by action): Clamps 428 s, summon 432 s, Name the Culprit ~466 s, Decapitation 477 s, Glower ~509-510 s
(cycle 7 start; the order bar at 514 s puts the Judge's next turn after Tribbie, again no SPD up), break ~533-534 s at 57%, cycle 11
starts at 788 s (marker 33), "Battle Over" ~804-805 s on a Herta Skill of 881,080. **10 Cycles Used** (NouSR cycle 11), phase 2
~505-510 AV (w+~253 -> w+~760).

## Answers to the brief's six items

1. **Wave start:** the Judge acts first (w+50.5). SP 1, Punchline 20. Energy rings at 278 s (estimates): Anaxa ~60%, The Herta
   ~40-45%, Tribbie ~70% (not full), Dan Heng PT ~45%. Sim anaxa: The Herta 72 / 220, Anaxa 6 / 140, Tribbie 120 / 120, DHPT 17.9 /
   135, SP 2; sim base: The Herta 172, Anaxa 120.9, Tribbie 91.5, DHPT 104.2, SP 1 (both carry wave 1's divergences, ledger 142).
2. **Toughness:** layer 4 to Dan Heng PT / Anaxa / the Judge's own Teethgrind, refilled to layer 3 by The Herta's E (86.2); layer 3
   to the 2nd Teethgrind and Dan Heng PT's Ultimate; layer 2 to The Herta's E (142.2); the last layer to the Pheasant deaths and
   Souldragon, then the Saw to the floor of 1; **broken once, by Tribbie's Ultimate (~w+155, Quantum)** at 81% (61% after the 20%
   self-damage). The Judge has no innate Quantum Weakness (physical / ice / imaginary): the break went through an Anaxa implant or
   a Pheasant death in the same action (one Pheasant left at 371 s); not resolved from the frames. **No recovery in phase 1.**
3. **The Herta:** 5 Skills + 2 Ultimates in phase 1: E 86.2 (unbroken), S + U + E 142.2 (unbroken), E + U + E 198.2 (broken),
   E 254.2 (broken, the phase-changing hit). Both Ultimates came **right after her own Skill on her natural turn**, so each
   Ultimate's 100% advance gave an immediate extra action. Four actions hit the broken Judge.
4. **Pheasants:** 2 summoned at w+50.5 and 2 at ~w+101; The Herta's S at 142.2 broke and froze them; her Ultimate / E killed them
   (banner at 355.8 s), which took the last layer from 95% to ~30%. The Judge's 3rd turn was a Saw on a shield (to the floor).
   At 349 s a Pheasant shows a Voracity revive heal of **+537,703 = the sim's Pheasant revive Max HP (537,703)**, and three
   Pheasants still stand at 356 s, so the "deaths" at 355.8 s were fewer than the Pheasants hit; how many died is not resolved
   from the frames. Unlike the sim's (two defeats at w+125.8 that break the Judge), they did not break it.
5. **Phase change:** at 424 s, w+~252-254 in cycle 6, on The Herta's E at 254.2; HP 12% before her E; phase 2 ~505-510 AV; 10
   Cycles Used.
6. **Implants after the phase change: gone.** At 425 s the weakness row shows only the 3 innate icons. The sim kept them (trace:
   Fire / Lightning / Wind / Quantum at 1.00 after the change). Fixed on NouSR j3-wave2-decode (below).

## Side by side (phase 1)

| | Game | Sim base f0b5343 | Sim anaxa 01a877a |
|---|---|---|---|
| Wave 1 ends | cycle 4 (~272 s) | 295.4 AV, cycle 3 | 338.3 AV, cycle 3 |
| Judge's turns | w+50.5, ~101, ~151.5 | 50.5, 84.2, 117.8 (SPD 297 after Glower) | 50.5, 84.2, 117.8 |
| Anaxa w+~63 | Basic + Ultimate | Skill + Ultimate (burst at 62.9) | **Skill** (6 energy) |
| The Herta's actions | E 86.2; S+U+E 142.2; E+U+E 198.2; E 254.2 | U+S 62.9; S 118.9; U+S 120.8; **Basic** 176.9 (SP 0); S+U+S 263.1 | S 86.2; U+S 125.8; S 181.8; U+S 235.8; S 291.8 |
| Break | ~w+155, Tribbie's Ultimate, 81 -> 61% | w+120.8, Pheasant deaths, 80 -> 60% | w+125.8, Pheasant deaths from The Herta's U + S on the unbroken Judge, 84.8 -> 64.4% |
| Recovery | none | none before the change | w+282.0 with 21.7% HP |
| Phase change | w+~253 | w+263.1 | w+393.0 |
| Clear | cycle 11 (w+~760) | cycle 11 (w+897.1) | cycle 13 (w+1050) |
| Phase 2 length | ~505-510 AV | 634 AV | 657 AV (685.6 with the implant fix) |

The base run's 11 = 11 comes from offsetting errors: wave 1 ends a cycle early (ledger 142) and phase 2 is ~125 AV longer than the
game's. Its phase 1 matches the game's length (w+263.1 vs ~253) by another route: The Herta starts wave 2 at 172 energy, fires her
Ultimate at w+62.9, the Judge breaks at w+120.8 (Pheasant deaths, 80 -> 60%) and stays broken until her S+U+S at 263.1. Damage rate on the broken Judge: game ~0.61% HP / AV (61% in ~100 AV), base ~0.42, anaxa ~0.27.

## First departures and their causes (in order)

1. **Wave-start state (carry-over from wave 1; play / modelled-mechanics, ledger 142).** At w+~63 the game's Anaxa has the energy
   for Basic + Ultimate; the sim's anaxa Anaxa has 6 and uses a Skill. Every later difference inherits this; it is not a wave-2
   cause.
2. **The Judge's lock-on SPD (stage data / engine reading; Observed).** The stage gives the Judge SPD +50% from Hemotort Glower until
   the Saw (`lock_on.skill03.spd_pct` = `Skill03[0]` = 0.5; the datamine's `MMonster_W4_Serpent_01_Charge01` does stack
   `SpeedAddedRatio` with that value). In the game the two lock-on turns are ~50.5 AV apart, like its unboosted SPD 198: The Herta's
   E at w+86.2 (300 s) and Tribbie's Skill (304 s, sim w+99.7) come **before** the Judge's 2nd turn (312 s; the order bar at 285.3 and
   299.7 s already shows it after Tribbie), and its Saw turn is at ~151.5 (358 s, after the cycle-5 Laughter at w+150). The sim puts
   them at 84.2 and 117.8. Same in phase 2 (Glower ~509 s, next turn after Tribbie). Why the data's SPD-up does not show is not
   decoded (a condition on the modifier, or a different target). Probe `nospd` (spd_pct 0, local stage copy): the Judge's turns
   become 50.5 / 101.0 / 151.5 (= game), but the clear moves **base 11 -> 13** and stays **anaxa 13**: on anaxa the break moves to
   w+181.8 and the Judge recovers at w+315.7 with **1.1%** HP (phase change w+358.1). Fixing this alone does not fix the clear.
3. **The Herta's Ultimate timing (policy).** The scenario's rule is "Ultimate when ready", so the sim fires it the moment she reaches
   220, inside a teammate's action: at w+125.8 her next turn was 16.4 AV away and at w+235.8 only 2.0 AV away, so the 100% advance
   bought 16 AV and 2 AV. The game fired both right after her own Skill (an immediate extra action each). The sim's energy is also
   capped while Anaxa's Ultimate and Tribbie's follow-up land after she is full (about 18 energy lost each time, w+125.8 and
   w+235.8). Energy rules themselves agree: Aloofly Honest gives 9 per ally attack (3 targets floor, 2+ Erudition) and 15 with 5
   enemies, 10 per Pheasant kill, +30 per Skill; the game's 215 energy between her two Ultimates (w+142.2 -> 198.2) is within reach
   of those sources with 4-5 enemies and two kills (not measured: energy is not shown numerically). Probe `ht` (her Ultimate only
   when `the_herta.acted_this_turn`, as played): her turns become 86.2 / 142.2 / 198.3 / 254.3 / 310.3 (= game's), wave 1 ends in
   **cycle 4** (366.4 AV, = game), but she starts wave 2 at 192 energy (game ~95), fires her 1st Ultimate at w+86.2 instead of
   142.2, and the clear is 14 on anaxa (13 with the implant fix), 13 on base.
4. **The break.** In the game the Judge's last layer goes to the Pheasant deaths (355.8 s) and the Saw, and Tribbie's Ultimate breaks
   it at ~w+155; The Herta's 2nd Ultimate and three Skills follow inside the break. In the sim anaxa run the Pheasant deaths break it
   at w+125.8 with The Herta's Ultimate and Skill spent just before the break (on the unbroken Judge, half damage), then only her
   Skill at 181.8 and Ultimate + Skill at 235.8 land inside it, and it recovers at w+282 with 21.7%. This follows from 2 and 3 (her
   timing and the Judge's turns), not from a separate rule.
5. **Implants through the phase change (engine; Observed).** Fixed (below). It makes the sim's phase 2 slower, not faster: Anaxa's
   Disclosure (5+ Types) has to be built again.

Combined probes on the fixed build (j3-wave2-decode): `nospd` 13; `ht` 13; **`ht` + `nospd` 12** (phase change w+310.3, one Herta turn
after the game's 254.2; clear w+900.8, phase 2 ~590 AV). On base: `ht` + `nospd` 15. The node stays a knife edge (ledger 133 / 142):
every factor moves the result by a Herta turn either way.

## Fix made (NouSR branch j3-wave2-decode, commit 0c9669c on 01a877a; suite 3,490 green, typecheck clean)

- `src/engine/events.ts`: new event `enemyDebuffsDispelled { enemy, at }`; `src/battle/enemies.ts` `enterPhase` emits it when the
  phase's `enter.dispel` is true (after removing the debuff modifiers, as before).
- `src/kits/anaxa.ts`: on `enemyDebuffsDispelled`, every implant on that enemy is dropped (the marker debuff already goes with the
  dispel). Header "NOT MODELLED" updated.
- Tests: `phases.test.ts` (the event fires with dispel, not without), `anaxa.test.ts` (after the event the enemy has its own 3
  Types for the count and for toughness; a later Basic implants again; another enemy keeps its implants).
- n3 result: **13** (1,388.3 -> 1,417.0 AV; phase 2 657 -> 685.6 AV). Not on base (no implant toughness there).
- Other scenarios (01a877a vs the fix, `framework/nousr/*.scenario.json`): only two of the Anaxa scenarios move:
  `herta-anaxa-as-node3` 2,752 -> 2,685 points, `herta-anaxa-moc12-node1` 1,118.5 -> 1,118.8 AV (still cycle 10). AS n1 / n2, PF
  n1-n3 are byte-identical. The Starward AS pick uses The Herta + Anaxa on node 2 (CLAUDE.md), so no roster change is expected;
  not rerun.

## Checks this recording answers

- `tools/nousr/docs/in-game-checks.md` **"Judge, lock-on"** (bar spacing of the two lock-on turns, ~34 AV at SPD 297 or ~51
  without): **~50.5 AV, no SPD-up**, in phase 1 (277 -> 312 -> 358 s, with The Herta's and Tribbie's turns between) and in
  phase 2 (order bar at 514 s). Departure 2 above.
- **"Judge, shield"** (each Teethgrind / Saw on a shielded ally removes 60 on the bar, never below 1): consistent: layer 4 120 ->
  60 at the first Teethgrind, layer 3 ~94% -> ~35% at the second, the Saw takes the last layer to the floor and does not break it.
- test-plan L2 "Anaxa's implanted Weaknesses": the Judge shows 7 Weakness icons during phase 1 (349-356 s) and only its own 3 right
  after its phase change (425 s): implants are removed at a dispelling phase change (fixed).
- Not answered: PS1 (the Graze at 319 s was seen; its 280% / 120% split was not measured), TB-C2, AN-C5, AN-C6.

## Conclusion

The sim's wave-2 phase 1 departs from the game in three ways that change who acts when: the wave-start state (from wave 1), the
Judge's lock-on SPD-up (the game shows none), and The Herta's Ultimate timing (the game fires it right after her own Skill; the
scenario fires it as soon as she is full, which wastes most of the 100% advance and some energy). No single one fixes the clear: the
best combination tried (both corrected, plus the implant fix) gives 12 against the game's 11, with phase 1 one Herta turn late and
phase 2 ~80 AV long. The base build's 11 is a coincidence of a wave 1 that is too short and a phase 2 that is too long. The one clear
engine bug, implants surviving the Judge's dispelling phase change, is fixed on j3-wave2-decode (n3 stays 13). **Phase 2 is now the
larger unexplained gap** (sim 590-686 AV vs game ~505-510) and has not been decoded.

Open questions for the lead:
- [Design · small] The Judge's lock-on SPD +50%: the data says it, the recording shows none (both phases). Options: (a) keep the
  data reading; (b) set `spd_pct` 0 in the stage generator for this enemy with the recording as the source; (c) decode why the
  modifier does not apply (its `OnCreate` conditions, target) first. Recommendation: (c), then (b); it alone moves base 11 -> 13 and
  leaves anaxa at 13, so it is a correctness change, not a fit.
- [Design · small] The anchor's policy for The Herta's Ultimate: the recording fires it right after her own action (both phase-1
  Ultimates; wave 1 too, ledger 142's table). Options: (a) keep "when ready" (the Starward default); (b) add `when
  the_herta.acted_this_turn` to the anchor and to the team's default (`framework/optimizer/teams/herta-dhpt.scenario.json`); it
  makes wave 1 end in cycle 4 like the game. Recommendation: (b) for the anchor once phase 2 is understood; check Starward's other
  The Herta teams with it first.
- [Design · big] n3 for The Herta + Anaxa: keep the anchor a known gap (recommended) rather than accept 13 with a wider bar: the
  causes are identified departures, not noise, and two of them are fixable. Phase 2 needs its own decode before any bar moves.
- [FYI] Ledger 141 / 142 hold: the base 11 is not evidence for the base model.
