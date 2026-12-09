# J3 wave 1 decoded action by action vs the sim (ledger 142)

Question (lead, follows ledger 138): why does the sim's wave 1 of MoC 1036 node 3 (The Herta / Anaxa / Tribbie / Dan Heng PT,
`framework/nousr/herta-dhpt-moc12-node3.scenario.json`, export 2026-12-07T04-11-37) end one Herta turn early (her 7th Skill at
295.4 AV, cycle 3) when the J3 recording ends it in early cycle 4 (~272 s)?

Sources. **Observed:** recording `2026.12.07 - 01.44.18.52` (J3), 16-280 s: the action-order bar at 1 fps, the Skill Point and
Punchline counters at 1 fps, the TOTAL DAMAGE counter at 2 fps, and full frames at the moments named below (frames in the
git-ignored `.work/frames/j3-decode/`). **Computed:** NouSR d6f7f13 (hsr-framework, no engine change), `node dist/cli.js run
<scenario> --log herta_dhpt:3`, plus a local event tracer (energy, SPD, gauge, breaks, revives) and scenario variants; scripts in the
job's git-ignored `.work/j3-decode/` (`variants.py`, `matrix.sh`, `trace/`). Times are seconds of the video; sim times are AV.

Cycle boundaries (from the order bar's cycle marker and Aha's cycle-start turn): cycle 2 starts at 111 s, cycle 3 at 181 s (after
the Envoy's turn at 176-180 s; ledger 138's "~190 s" was the later marker redraw), cycle 4 at 259 s.

## Corrections to ledger 138

- **The game used 9 Herta Skills in wave 1, not 8.** Her 6th, at 203-205 s, landed the Serpent's first killing blow: the counter
  stops at 173,931 (the HP lock wastes the rest), and at 206.2 s the Serpent shows **+3,441,299**, which is the sim's revive Max HP
  exactly (`REVIV maxHp=3441299`; 4,301,624 x 0.8). Ledger 138 counted only the Skills over 700k. The full list is below.
- **Torque Counter is modelled** (stage file `interactions` stack-counter since 2026-12-07): the sim fires Torque Counter (skill05)
  on ally hits while Whirl lasts. It is not a candidate.
- **5 Laughters in the game's wave 1** (~102, ~111, ~181, ~222 and the cycle-4 extra turn at ~259 s): 4 in cycles 1-3, as in the
  sim (which has no cycle 4 in wave 1).

## What matches (action by action)

The actions that are the same in both match in damage to the unit, so the kits and the stage are priced alike (Observed counter vs
Computed log): Tribbie's opening Ultimate 31,604 = 31,604; her follow-ups 22,574 / 22,575, 32,733 = 32,733, 42,891 / 42,892,
54,818 / 54,819; her 2nd Ultimate 74,270 = 74,270; Dan Heng PT's Basic 16,532 / 16,712; The Herta's Ultimate 266,565 / 270,609;
her Skills 0.65-1.09M in both. The Serpent's revive Max HP is exact. The turn sequence is the same through the first 20 actions
except where listed under "Divergences".

## Per-action table: the recording (wave 1)

SP = Skill Points after the action; PL = Punchline. "Sim" = the default anchor run (NouSR d6f7f13, action # in its log).

| Video s | Cycle | Actor | Action | SP | Counter | Sim (AV, #) |
|---|---|---|---|---|---|---|
| ~17 | 1 | Dan Heng PT | Technique + free Terra Omnibus (Skill) | 3 | | 0.0 #1 |
| 19-22 | 1 | Tribbie | Ultimate (PL 5) | 3 | 31,604 | 0.0 #2 |
| 23-26 | 1 | Dan Heng PT | **Skill** (Terra Omnibus) | **2** | | 36.2 #3 **Basic, SP 4** |
| 27-28 | 1 | Souldragon | action (shield 758) | 2 | | 60.6 (turn) |
| 29-35 | 1 | Anaxa | Skill | 1 | 42,907 | 62.9 #4 |
| 37-39 | 1 | Anaxa | Ultimate (PL 10) | 1 | 71,556 | 62.9 #5 |
| 40-41 | 1 | Tribbie | follow-up | 1 | 22,574 | 62.9 #6 |
| 42-45 | 1 | Serpent | Hemotort Spew, Menacing Warning (Charging, Whirl 5) | | | 63.1 |
| 45-46 | 1 | Envoy | action 1 | | | 63.1 |
| 47-49 | 1 | Dan Heng PT | **Ultimate** (PL 15) | 1 | 38,708 | 86.2 #8 (after The Herta's Skill) |
| 52 | 1 | Tribbie | follow-up | 1 | 32,733 | 86.2 #9 |
| 53-59 | 1 | Envoy | extra action (Subdue: Reverberation on Dan Heng PT) | | | 63.1 |
| 60-63 | 1 | The Herta | **Skill 1** (natural) | 0 | 823,585+ | 86.2 #7 |
| 64-66 | 1 | Serpent | Torque Counters; **Dan Heng PT: Strong Reverberation (64.5 s)** | | | 86.2 (counters; no Reverberation) |
| 67-72 | 1 | The Herta | Ultimate 1 (PL 20, +1 SP) | 1 | 266,565 | 86.2 #10 |
| 73-74 | 1 | Tribbie | follow-up | 1 | 42,891 | 86.2 #11 |
| 75-76 | 1 | Serpent | Torque Counter | | | |
| 78-80 | 1 | Tribbie | Ultimate 2 (PL 25) | 1 | 74,270 | 86.2 #12 |
| 81-86 | 1 | The Herta | **Skill 2** (her Ultimate's action) | 0 | 958,716 | 86.2 #13 |
| 87-88 | 1 | Souldragon | follow-up | 0 | 122,378 | 93.9 #14 |
| | | | | | | 96.7 #15 **Dan Heng PT Basic** |
| 89-93 | 1 | Tribbie | **Basic (SP 0); breaks the Envoy: Entanglement** | 1 | 69,511 | 99.7 #16 **Skill**, no break |
| 94-101 | 1 | Anaxa | Skill (+ extra) | 0 | 96,119 | 110.0 #17-18 |
| 102 | 1 | Aha | Laughter (natural) | 0 | | 125.0 |
| | | | | | | 126.3 **Serpent and Envoy act** |
| 103-104 | 1 | Dan Heng PT | Basic | 1 | 16,532 | 157.1 #24 (cycle 2) |
| 105-108 | 1 | The Herta | **Skill 3** (natural) | 0 | 998,687 | 142.2 #19 |
| | | | | | | 142.2 #20-22 Anaxa Ult, Tribbie Ult 3 |
| 110 | 1 | Souldragon | follow-up | 0 | 142,105 | 145.5 #23 |
| 111 | 2 | Aha | Laughter (cycle start) | 0 | | 150.0 |
| 112-117 | 2 | Envoy | turn (2 actions) | | | (126.3 in cycle 1) |
| 118-121 | 2 | Anaxa | **Basic (SP 0)** (+ extra) | 1 | 90,669 | 157.2 #28-29 Skill |
| 122-127 | 2 | Anaxa | Ultimate 2 (PL 5) | 1 | 87,219 | 142.2 #20 |
| 128-129 | 2 | Tribbie | follow-up | 1 | 54,818 | |
| 130-133 | 2 | Serpent | turn | | | (126.3 in cycle 1) |
| 134-138 | 2 | The Herta | Ultimate 2 (PL 10, +1 SP) | 2 | 277,640 | 157.1 #25 |
| 140-144 | 2 | The Herta | **Skill 4** (Ultimate's action) | 1 | 702,021 | 157.1 #27 |
| 146 | 2 | Souldragon | follow-up | 1 | 75,396 | 187.9 |
| 147-149 | 2 | Dan Heng PT | Basic | 2 | 14,879 | 217.5 #34 |
| 153-155 | 2 | Dan Heng PT | Ultimate 2 (PL 15) | 2 | 58,606 | 213.1 #32 |
| 157 | 2 | Tribbie | follow-up | 2 | | 213.1 #33 |
| 160-164 | 2 | Tribbie | Ultimate 3 (PL 20) | 2 | 79,575 | 142.2 #22 |
| 165-170 | 2 | The Herta | **Skill 5** (natural), **aimed at the Envoy** | 1 | 1,064,216 | 213.1 #31 (Serpent) |
| 173 | 2 | Souldragon | follow-up | 1 | 99,705 | |
| 174-175 | 2 | Serpent | turn (charging dispelled) | | | |
| 176-180 | 2 | Envoy | action 1 | | | |
| 181 | 3 | Aha | Laughter (cycle start) | 1 | 91,353 | 250.0 |
| 182 | 3 | Envoy | extra action | | | |
| 184-187 | 3 | Dan Heng PT | Basic | 2 | 14,879 | 277.9 #46 |
| 188-198 | 3 | Anaxa | Skill + extra | 1 | 123,590 | 220.1 #35-36 |
| 199-202 | 3 | Serpent | turn (Menacing Warning: Whirl 5) | | | 236.7 |
| 203-205 | 3 | The Herta | **Skill 6** (natural): Serpent's first killing blow | 0 | 173,931 | |
| 206.2 | 3 | Serpent | **Voracity revive +3,441,299** | | | 220.1 (by a Tribbie follow-up) |
| 208-211 | 3 | The Herta | Ultimate 3 (PL 25, +1 SP) | 1 | 277,640 | 239.4 #41 (cycle 2) |
| 213-217 | 3 | The Herta | **Skill 7** (Ultimate's action) | 0 | 1,092,892 | 239.4 #43 |
| 219-221 | 3 | Souldragon, Serpent | follow-up, Torque Counter | | 54,622 | |
| 222 | 3 | Aha | Laughter (natural) | 0 | 77,679 | 267.2 |
| 223-227 | 3 | Dan Heng PT | Basic | 1 | 21,543 | |
| 228-231 | 3 | Dan Heng PT | Ultimate 3 (PL 5) | 1 | 23,417 | |
| 232-233 | 3 | Tribbie | follow-up | 1 | 26,525 | |
| 236-239 | 3 | Tribbie | Ultimate 4 (PL 10) | 1 | 37,135 | 220.1 #39 |
| 241-243 | 3 | Anaxa | Ultimate 3 (PL 15) | 1 | 41,873 | 220.1 #37 |
| 244-245 | 3 | Tribbie | follow-up | 1 | 26,525 | |
| 246-252 | 3 | Anaxa | Skill + extra; **Wind Break on the Serpent (250 s)**; implants shown | 0 | 100,939 | 267.2 #44-45 |
| 253 | 3 | Tribbie | Basic (SP 0) | 1 | 41,261 | |
| 254-257 | 3 | The Herta | **Skill 8** (natural) | 0 | 793,850 | 295.4 #48 (kill) |
| 258 | 3 | Souldragon | follow-up | 0 | 60,691 | |
| 259-260 | 4 | Aha | Laughter (cycle start) | 0 | 101,503 | |
| 262-265 | 4 | The Herta | Ultimate 4 (PL 20, +1 SP) | 1 | 166,740 | |
| 266-267 | 4 | Tribbie | follow-up | 1 | 29,472 | |
| 268-270 | 4 | Dan Heng PT | Basic | 2 | 16,532 | |
| 271-275 | 4 | The Herta | **Skill 9** (Ultimate's action): kill, "Battle Start 2/2" at ~276 s | 1 | 651,669 | |

Enemy turns between the Torque Counters are listed where the order bar shows them; single Torque Counters are not all listed.

## Divergences that change who acts when (in order)

1. **23-26 s, Dan Heng PT's first turn: the player cast his Skill (SP 3 -> 2); the sim uses a Basic (3 -> 4).** A play choice
   (ledger 76 noted it). It sets SP 2 lower for the whole wave: the game sits at 0-2 SP and is at 0 after nearly every Herta Skill;
   it gives him 30 Energy instead of 20, so **his Ultimate comes before The Herta's first turn** (game 47 s; the sim's default after
   her Skill at 86.2); and Tribbie (89 s) and Anaxa (118 s) Basic at 0 SP where the default sim Skills. The variant with "Dan Heng PT
   Skill at SP >= 3" (`v1`) reproduces all three (Ultimate at 63.1, Tribbie Basic at 99.7, Anaxa Basic at 157.2).
2. **64.5 s: Strong Reverberation on Dan Heng PT** (the Envoy's Subdue at 53-59 s, then a hit; banner "Strong Reverberation", his
   Ultimate button crossed out). Not modelled (ledger 76 item 5). His 2nd turn moves from before Tribbie (sim 96.7) to after Tribbie,
   Anaxa and Aha's Laughter (103 s), i.e. about 126.9 AV: at 70 s the bar already places him after the Envoy and before the
   cycle-1 marker. The probe `PROBE_SR=0.5` (delay 50% at The Herta's first turn) puts him at 126.9.
3. **93.5 s: Tribbie's Quantum Basic breaks the Envoy** ("Break", then "Entanglement"; the preview showed Envoy 29 AV and Serpent
   16 AV delays). The Envoy has no innate Quantum Weakness (physical / lightning / imaginary), so the break goes through an Anaxa
   implant. A second case at 250 s: Anaxa's Skill breaks the Serpent with Wind (innate: physical / fire / ice), and the screen shows
   "Implant Quantum / Lightning / Imaginary Weakness". **The engine forbids both**: toughness uses each enemy's innate list for
   teammates and for every Anaxa hit except his Ultimate (the documented approximation K28 / review AN-3, Anaxa kit "NOT MODELLED").
   Effect here: the game's enemies lose their 2nd turn of cycle 1 (sim 126.3) to the delay (Envoy acts at 112 s, Serpent at 130 s,
   both cycle 2), so fewer hits on the party before The Herta's 3rd Skill and Anaxa's 2nd Ultimate moves from cycle 1 (sim 142.2) to
   cycle 2 (122 s). The probe `PROBE_QW` treats the wave-1 enemies as Quantum-weak (or weak to all) for toughness: a bound, not the
   game's rule (implants are random, 3 turns).
4. **166-170 s: The Herta's 5th Skill aimed at the Envoy** (target panel "Aurumaton Spectral Envoy", the "~168-180 s" of ledger
   138). No effect in the model: her Enhanced Skill aims at the enemy with the most Interpretation whatever the primary target (K30),
   and the variant with that targeting gives the same run as the default (`v2`, identical log damage).

The Herta's turns, side by side (S = Skill, U = Ultimate; "nat" = natural turn):

| | cycle 1 | cycle 2 | cycle 3 | cycle 4 |
|---|---|---|---|---|
| Game | S1 nat, U1 + S2, S3 nat | U2 + S4, S5 nat | S6 nat (first kill, revive), U3 + S7, S8 nat | U4 + S9 (kill) |
| Sim (default) | S1 nat, U1 + S2, S3 nat | U2 + S4, S5 nat, (revive 220.1), U3 + S6 | S7 nat (kill) | |

Her Ultimate 3 comes one natural turn later in the game (after S6 instead of after S5): in the sim, 213.1-239.4 holds a burst of 8
ally attacks (Dan Heng PT's Ultimate, Anaxa's Skill + extra + Ultimate, Tribbie's Ultimate and follow-ups; each gives her 9 Energy
through Aloofly Honest), which the game has only after her S7 (228-245 s), because those Ultimates came later there (divergences
1-3). After the revive the game needed three Herta Skills (S7-S9) and the sim two (S6-S7).

## Variants and probes (Computed; wave-1 end AV / cycle, clear cycle)

`.work/j3-decode/matrix.sh` on NouSR d6f7f13, export 2026-12-07T04-11-37. Game: wave 1 in cycle 4, clear cycle 11.

| Variant \ probe | none | SR 0.5 | Quantum-weak | SR + Quantum | SR + all-weak |
|---|---|---|---|---|---|
| v0 default | 295.4 / c3, clear 11 | 330.1 / c3, 11 | 330.1 / c3, 11 | 359.8 / **c4**, 13 | 393.0 / **c4**, 12 |
| v1 Dan Heng PT Skill at SP >= 3 (recorded play) | 330.1 / c3, 12 | 303.7 / c3, 12 | 350.0 / **c4**, 12 | 295.4 / c3, **11** | 368.5 / **c4**, **11** |
| v2 default + S5 at the Envoy | = v0 | = v0 | = v0 | = v0 | = v0 |
| v3 v1 + S5 at the Envoy | = v1 | = v1 | = v1 | = v1 | = v1 |

Every factor moves wave 1 by about one Herta turn (35-65 AV), in either direction depending on the others: the node is a knife edge
(ledger 133's step noise), so no single factor is "the" cause. The closest replay of the decoded play with both unmodelled
mechanics bounded (v1 + Strong Reverberation + implant breaks) gives wave 1 in cycle 3 or 4 and the clear in 11, against the game's
4 and 11.

## Other observations

- Voracity re-lock: the sim's default re-locks the revived Serpent once (267.2 AV, healed to its unsuppressed Max HP). In the game
  no second heal number was found on the Serpent between 207 and 276 s (green-text scan at 4 fps; the revive's +3,441,299 at
  206.2 s is found by the same scan). Not conclusive (animations can hide it); the open IN-GAME CHECK in `enemies.ts` (heal capped
  at the suppressed Max HP) stays open.
- The Serpent's opening Hemotort Spew / Menacing Warning order, its Whirl 5 and "Charging state dispelled" after Torque Counters
  (90 s, 174 s, 234 s) match the stage model.

## Conclusion

The sim's wave 1 is early because the replay differs from the recording in three places before her 6th Skill: the player's Dan Heng
PT Skill on his first turn (play), Strong Reverberation on Dan Heng PT (not modelled), and breaks through Anaxa's implanted
Weaknesses (approximated away: K28 / AN-3), with the Envoy targeting irrelevant under K30. None is a wrong number in an implemented
rule; no engine change. The implanted-weakness breaks are now seen in game twice (93.5 s, 250 s), which settles the question the
Anaxa kit leaves as a design call. The wave-1 anchor stays KNOWN-FAIL; its cause is now these three items, not "one extra Herta turn
in cycle 2".

Open questions for the lead:
- [Design · big] Per-enemy implanted Weaknesses for toughness (K28 / AN-3). **Today:** a teammate (and Anaxa's Skill) cannot break
  an enemy weak only through his implant. **Effect:** J3 93.5 s, Tribbie's Basic broke the Envoy in game and not in the sim, which
  moved both enemies' second turns into cycle 2; with the bound probe the J3 wave 1 moves 295.4 -> 330.1 AV (default) or 330.1 ->
  350.0 AV (recorded play). **Options:** (a) keep the approximation; (b) engine hook: Anaxa's live implants extend `weaknessesOf`
  for toughness (expected-value, as the kit counts them); (c) the same, drawn per seed under `--random`. **Recommendation:** (b), with
  an anchor on this recording (Tribbie's 93.5 s break).
- [Design · small] Strong Reverberation (the Envoy's Subdue, then any hit: "cannot take action") on allies. **Today:** not modelled.
  **Effect:** J3 64.5 s, Dan Heng PT's 2nd turn ~30 AV later; wave 1 295.4 -> 330.1 AV with the probe. **Options:** a stage
  primitive (crowd control on an ally, cleared by Heaven's Fall or his turn) vs leave it. **Recommendation:** model it once the rule
  (skip vs delay, dispel) is read from `Monster_W2_Valkyrie02_00` ability data; the recording fits "his turn at ~127 AV".
- [FYI] Ledger 138's counts are corrected above (9 Herta Skills; Torque Counter is modelled; cycle 3 starts at 181 s).
