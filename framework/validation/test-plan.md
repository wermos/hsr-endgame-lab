# In-game test plan: what's left to do

Only open items. Finished sessions and settled questions are in `completed-tests.md`; results are in `ledger.md`.

Every item is a **falsifiable prediction** written down before you look, or a **recording** that settles an open
assumption (IDs refer to `assumptions.md` and `tools/nousr/docs/in-game-checks.md`). Any miss is investigated before
anything built on it is trusted.

General: record with ShadowPlay (the user's recorder; Windows' Win + Alt + R or OBS as fallbacks), auto-battle off, techniques used unless stated. You don't need to narrate; I read
the frames. Every new recording is also scanned for the open checks listed under each session and in "Not urgent".

The predictions below come from the runs of 2026-12-08 (`framework/optimizer/runs/starward-*.log`; ledger P45, P46,
P48, rows 100-110): engine NouSR 8d16338, export 2026-12-07T04-11-37. **No relic changes are recommended in PF or AS.** MoC
Node 1 needs two relic moves (J1). Since then (2026-12-08 / 09) the engine took the Phainon, The Herta / Dan Heng PT, Fu Xuan
(Skill at Matrix turns left <= 1), Pheasant and memosprite kill-energy fixes (ledger 116-125). A rerun on NouSR 2bf378e
(2026-12-09, everything except farming) landed: same rosters, PF 102,540 (was 101,604), AS 10,424 (was 10,412); numbers below
updated. A second rerun on NouSR f71d758 (Moon Rage pack timer, the MoC period's Laughter for every team, Phainon Lows;
ledger 139) changed no PF or AS number and no roster. P46 (Session J) does not move.

---

## Session J: Memory of Chaos 1036, Node 1 (prediction P46). Full stars are possible.
**✅ CLEARED 2026-12-10: Node 1 in 0 Cycles Used, on J1-c's gear with Archer on a new Body 30918 (CRIT DMG) and Sparkle on Head 3342, Rope 3279 kept
(export 2026-12-10T15-04-26, taken after the clear; the sim: **44.1% per attempt, 27.0% with the Decaying Shadow's Imprisonment**,
J1-c steps 5-7).
Starward 0 + 1 + 10 = 11 cycles, 34 remaining, full stars (screenshot; ledger 162).** **2 attempts** (OP3): the 1st lost Archer and RMC (downed), the 2nd was clean. No recording. The user saw the J1-c
mechanism: Rin's Ultimate inside Archer's wave-2 opening chain, her Basic ATK before Sparkle's first wave-2 turn.
The video items below (ST3, MR6) stay open for any Node 1 recording.
**Budget:** Node 2 (Elation) took 1 cycle and Node 3 (The Herta team, J3) took 10, so Node 1 must use **1 cycle** for full stars (12 or fewer in all).
**Status (2026-12-09):** you made both relic moves and the screen stats matched. The partial attempt (2026-12-08 20:04, to
RMC's down in Hoolay's phase II; ledger 127) settled P47 (her Technique hit 1,878 = the sim's 1,878.4 on this gear), EG3 and
the Moon Rage half of ST3, but it was played in a different order (Sparkle's Ultimate before Archer's first Skill, RMC's Skill
and Ultimate in wave 1), so **P46 is still untested**: a full attempt in the order below is still open. Two sim gaps it showed
(ledger 128): at the rage start the game pushed Summon the Pack far back (no second wolftrooper), and the period's Aha turn
also comes for a team without an Elation character (~56k on Hoolay). Both are modelled now (2026-12-09, job hoolay-gaps) and
P46 did not move: the sim still clears it only for enemy HP x0.935-1.005 of the stage file (ledger 126): it really is knife-edge.
The sim now clears it in **0** with the creators' team, two relic moves and their play order (policy study, ledger 100).
Record each attempt through the results screen ("Cycles Used"), or up to where you give up.
**Three P46 attempts (2026-12-09 07:44 / 07:50 / 07:55; ledger 146, `recordings/moc1036-n1-attempts-2026-12-09.md`):** each one
broke where the plan below now has a bold rule. 1: Archer kept using Skills after his Ultimate killed the Rebel, so the Shadow died
before Sparkle's 3rd turn. 2: wave 1 = the sim, but wave 2 opened with RMC's Ultimate and Sparkle's came mid-chain (the sim fails
to clear that way too), so phase I outlived Hoolay's first turn and Moon Rage came. 3: the plan worked (phase I dead before
Hoolay acted, 1 enemy attack) until a phase II AoE downed Rin. FV2 settled (the Shadow Imprisons; it hit Mem). Attempt 4 (08:24, ledger 147):
rules (a), (b) and phase I before Hoolay held; Rin's Ultimate was held from ~1:52 (already full) to the 2nd chain. In phase II, RMC's 2nd Ultimate (3:11) started Mem's Support
and an Archer chain on 3 SP before Sparkle's turn (her Ultimate was not full until her Skill at ~3:40); the chain after her
Ultimate then hit the 5-Skill cap with 6 SP unspent, Hoolay was left at 9% and Moon Rage wiped the team. Crit luck was not the
cause (all 5 of Rin's follow-ups crit).

**J1, Archer / Rin Tohsaka / Sparkle / Trailblazer (Remembrance), line-up in that order (slot 1 = leftmost).**
1. In the **MoC loadout**, equip:
   - RMC: Planar Sphere **24372**: Sprightly Vonwacq, +15, main ATK%; subs HP% 8.2%, CRIT Rate 6.4%, Effect RES 4.3%, SPD 6
     (unequipped). Screenshot her screen: the sim says SPD **134**, ATK 2356, CRIT Rate 22.4%.
   - Sparkle: Link Rope **3279**: Sprightly Vonwacq, +15, main ERR; subs DEF 42, ATK% 4.3%, Effect RES 7.3%, Break Effect
     18.1% (Robin wears it; loadouts make that fine), instead of her Link Rope 4537 (Forge of the Kalpagni Lantern, Break
     Effect). Screenshot her screen: SPD **160**, ERR **24.4%**, CRIT DMG 168.6%, Break Effect 23.9%.
2. RMC's Technique on (it delays every enemy 50% at each wave start); Mem's Support always on Archer.
3. Play:
   - Rin: **Basic ATK only** (her joint follow-up refunds 4 SP). Rin's Ultimate: wave 2 only, inside an Archer chain (rule below).
   - Sparkle: Skill on Archer every turn. **One** Ultimate in wave 1, inside Archer's first chain; save the next.
   - Archer: press **End** the moment Mem reaches 100% Charge (Mem's Support then starts a fresh chain), even after one Skill.
     Firing 2+ more Skills first wipes in the sim at the stage's HP (ledger 129).
   - **Wave 1: no Ultimate from RMC or Rin.** Both are for wave 2's opening.
   - Don't race wave 1 (it only has to end inside its 150 AV; the cycle restarts at the wave change). **Why:** Sparkle needs
     her Skill at ~134 AV (her 3rd turn) to reach 110 Energy exactly as wave 1 ends; if wave 1 dies before that turn, she
     starts wave 2 without her Ultimate (the 2026-12-08 attempt: RMC's Ultimate in wave 1 ended it early, Sparkle at ~2/3).
   - **When Archer's Ultimate kills the Rocking Rebel, press End** unless Sparkle has already had her 3rd wave-1 Skill: the
     order is then Rin, the Shadow, Mem, Sparkle, and Archer's next turn kills the Shadow (2026-12-09 07:44: the Skills after the
     Ultimate killed it with Sparkle 4 turns away).
   - **Check at the wave change:** Sparkle's and RMC's Ultimates both full. RMC not full, or Sparkle far short: reset. Sparkle
     can be ~1 Energy short even after her 3rd Skill (in the sim she reaches 110 only on Archer's 2nd Skill after it, and her
     Energy from enemy hits is luck). Then don't reset: RMC's Ultimate, let the wolftrooper's AoE come (it fills her and Mem),
     then Sparkle's Ultimate before Mem's Support (07:55: this worked once; not simulated).
   - Wave 2, before anything moves: **Sparkle's Ultimate first, before Archer's first Skill, then RMC's** (2026-12-09 07:50:
     RMC's first and Sparkle's after Archer's first Skill left phase I alive into Moon Rage; the sim with Sparkle's Ultimate
     mid-chain does not clear) (Mem at 60%+ Charge) -> Mem's Support + an Archer chain
     kill phase 1 before Hoolay's first turn (~57 AV). Why, in order (sim trace of P46):
     - Sparkle's Ultimate first: Skill Points 5 -> 11 (enough for 5 Skills), Cipher (+40% ATK) and Dance! Dance! Dance! (everyone
       24% forward).
     - RMC's Ultimate next: Mem +40% Charge -> 100% -> Mem acts at once (Lemme! Help You! on Archer) -> Archer acts at AV 0 with
       11 SP: 5 Skills under Mem's Support, his Ultimate inside the chain. Hoolay ~45%, before the wolftrooper or Hoolay move.
     - **Rin's Ultimate: the first time she is full during an Archer chain in wave 2, cast it after one of Archer's Skills,
       before his next.** It gives +1 SP at once, and Hoolay takes 20% more DMG for 3 of Hoolay's own turns. Phase I should die
       before Hoolay's first turn, so the debuff covers every chain until then, whenever you cast it. Usually she fills only at
       the end of the opening chain (Rin's joint follow-up), so it comes in the next chain, the one after Sparkle's Skill (~43 AV).
       If she is already full during the opening chain (07:55: a wolftrooper AoE filled her), cast it there. Don't hold it for later,
       and don't cast it outside an Archer chain. Phase II removes the debuff: when she is full again, the same rule.
     - Sparkle's next Ultimate: ~100 AV, on her own turn right after her Skill (it fills her), then Archer's chain with his
       Ultimate; that chain kills phase 2. **Hold RMC's 2nd Ultimate** until Archer's chain after Sparkle's Ultimate hits the
       5-Skill cap with SP left, so Mem's Support starts one more chain with that SP. Fired earlier (08:24: at 3:11, Mem 60%+), it
       starts a chain on ~3 SP, and the later chain then ends at the cap with 6 SP unspent (Hoolay left at 9%). The Mem 60%+ rule
       above is for the wave-2 opening only. (From the recording; not simulated.)
     Every enemy attack counts toward Moon Rage (6 starts it); the sim wins with 5, which is why phase 1 must die before
     Hoolay's first turn.
4. **The sim: 0 Cycles Used** (wave 1 ~134 AV, wave 2 ~100 AV); nobody downed in **46%** of runs. RMC is the one most often
   downed (Hoolay's Decimation of Roaring Storms ~81 AV into wave 2): a down costs the "no downed" star, not the clear, so reset
   as you like. On your current gear the sim wipes; the two moves matter.

**J1-alt, Archer / Rin / Sparkle / Fu Xuan (current relics):** safe but slow, the sim says 3 Cycles Used.

**J1-b (2026-12-10, rewritten the same day; ledger 162): J1's team, line-up and play order, with Rin in a 4-piece Eagle of
Twilight Line built only from relics no cleared node uses. About 2.3x J1's odds of 0 Cycles Used per attempt.** J1 above is
unchanged and stays the fallback. **Rule (user, 2026-12-10): a relic worn by a character of an already-cleared node cannot be
used on Node 1; moving it resets that node.** The first J1-b borrowed Anaxa's Eagle Feet / Hands / Head (8307, 14577, 6192: Node 3)
and Yao Guang's 23393 / 24113 (Node 2), so it is withdrawn. **Give Anaxa back 8307, 14577 and 6192** (export 2026-12-10T11-57-15
shows them on Rin). If that move already reset Node 3, Node 3 must be replayed (J3's gear) and its relics stay locked after.

Locked: the 48 relics the Node 2 lineup (Sparxie, Yao Guang, Pearl, Silver Wolf LV.999) and the Node 3 lineup (The Herta, Anaxa,
Tribbie, Dan Heng PT) wore at the clear (export 2026-12-07T04-11-37; unchanged in 2026-12-10T02-04-25). Searched with the optimizer on
an export without them, then checked at the stage's own HP, 1,000 attempts per gear, crits, the enemies' targets of allies and
bounce targets drawn, same draws (`.work/scenarios/node1-legal.scenario.json`, `node1-sens`, `node1-archer`):

| Gear, same play order | 0 Cycles Used per attempt (95% range) | in 3 attempts | in 5 | attempts on average |
|---|---|---|---|---|
| J1's gear | 130/1000 = 13.0% (11.1-15.2%) | 34% | 50% | ~7.7 |
| **J1-b: Rin's 3 legal Eagle pieces + your Body 22906; Sparkle, RMC, Archer as J1** | **293/1000 = 29.3% (26.6-32.2%)** | 65% | 82% | ~3.4 |
| The same with Body 6232 instead of 22906, + Sparkle's 2 free moves (3342, 24358: SPD 173) | 298/1000 = 29.8% | | | |
| The same with 22906 + Sparkle's 2 free moves | 275/1000 = 27.5% | | | |
| Sparkle's 2 free moves only (Rin in Genius) | 141/1000 = 14.1% | | | |

(The 200-attempt numbers earlier today read 8.5% for J1's gear; 1,000 attempts read 13.0%.) Reading: **Rin's 4-piece Eagle (her
action Advanced Forward 25% after her Ultimate) carries the gain.** Which Body and Sparkle's SPD don't matter (within noise).
1. In the **MoC loadout**, J1's gear for everyone, except Rin:
   - **Rin Tohsaka**: 4-piece Genius of Brilliant Stars -> **4-piece Eagle of Twilight Line**. Keeps her Sphere 23413 and Rope 27793.
     - Body **22906** (worn now): Eagle of Twilight Line, +15, main ATK%; subs ATK 21, CRIT Rate 9.0%, Effect RES 7.3%, SPD 4
       (exact 4.6).
     - Head **8183**: Eagle of Twilight Line, +15, main HP; subs HP% 7.7%, ATK% 8.2%, SPD 4, Break Effect 11.0% (unequipped).
     - Hands **6240**: Eagle of Twilight Line, +15, main ATK; subs DEF 40, ATK% 3.8%, SPD 4, CRIT Rate 9.0% (original Silver
       Wolf wears it: in no cleared lineup).
     - Feet **8139**: Eagle of Twilight Line, +15, main SPD; subs HP 110, ATK 33, CRIT DMG 5.1%, Effect RES 8.2% (unequipped).
     - Screenshot her screen. The sim says **SPD 147** (exact 147.43), ATK 3213, HP 3385, DEF 1033, CRIT Rate 28.9%, CRIT DMG
       104.7%, Break Effect 11.0%, Effect RES 15.5%.
   - Sparkle, RMC, Archer: J1's gear (Sparkle's Rope 3279, RMC's Sphere 24372; Archer as worn).
2. Technique and Mem's Support: as J1 step 2.
3. Play: **J1 step 3 exactly**, every bold rule included, and J1's timings (the sim: Sparkle's Skills ~34, ~78, ~134 AV; wave 1
   ends ~134 AV; wave-2 opening chain at its start). Only Rin moves earlier (Basic ATKs ~44 and ~102 AV), and after her Ultimate
   the Eagle 4-piece advances her 25%.
4. **The sim: 0 Cycles Used** in the expected-value run, ~29% per attempt (table). Record each attempt as in J1 (through "Cycles
   Used", or up to where you give up), and note the gear. A J1-b attempt also checks the new crit and ally-target draws (OP3).
   Caveats: the odds come from the sim's model of this stage (the hoolay-gaps fixes and the IN-GAME CHECKs above); J1-b over J1
   is the robust part, the absolute 29% less so. Rin's CRIT Rate drops to 29% (her joint follow-ups crit less); the sim prices it.

**J1-c (2026-12-10, from Starward's new chance search; ledger 162): J1-b with Rin's Link Rope 27793 swapped for Hyacine's 7871
(Energy Regeneration Rate). About 3x J1's odds per attempt; J1 and J1-b above stay as they are (J1 the fallback).** Same 1,000
attempts and draws as the J1-b table (`.work/scenarios/node1-rope7871.scenario.json`, `node1-ablation`, `node1-starward`):

| Gear, same play order | 0 Cycles Used per attempt (95% range) | in 3 attempts | in 5 | attempts on average |
|---|---|---|---|---|
| **J1-c: J1-b + Rin's Rope 7871; Sparkle, RMC, Archer as J1** | **389/1000 = 38.9% (35.9-42.0%)** | 77% | 91% | ~2.6 |
| J1-c + Sparkle's 2 free moves (3342, 24358: SPD 173; the EV search's pick) | 357/1000 = 35.7% (32.8-38.7%) | | | |
| J1-c + Sparkle's Rope 24358 only | 368/1000 = 36.8% | | | |
| **The cleared gear (export 15-04): J1-c + Archer's Body 30918 + Sparkle's Head 3342 (Rope 3279 kept)** | **441/1000 = 44.1% (41.1-47.2%)** | 83% | 95% | ~2.3 |
| The same with Archer's old Body 28470 | 367/1000 = 36.7% | | | |
| The same with Body 30918 and Sparkle's Rope 24358 | 450/1000 = 45.0% | | | |
| Rope 7871 without the Eagle 4-piece (Rin's J1 pieces) | 161/1000 = 16.1% | | | |
| Eagle Head / Hands / Feet with Rin's J1 Body (2-piece only), Rope 27793 / 7871 | 13.2% / 16.5% | | | |

1. In the **MoC loadout**, J1-b's gear, except Rin's Link Rope:
   - **Rin Tohsaka**, Link Rope 27793 (Tengoku@Livestream, main ATK%) -> **7871**: Giant Tree of Rapt Brooding, +15, main Energy
     Regeneration Rate 19.4%; subs SPD 9 (exact 9.8), Effect RES 3.8%, Break Effect 11.6%, ATK% 3.8% (Hyacine wears it: in no
     cleared lineup). Body 22906, Head 8183, Hands 6240, Feet 8139, Sphere 23413 as J1-b.
   - Screenshot her screen. The sim says **SPD 150** (exact 150.33), ATK 2730, HP 3347, DEF 976, CRIT Rate 23.1%, CRIT DMG 104.7%,
     Break Effect 22.6%, Effect RES 19.4%, Energy Regen 19.4%.
   - Sparkle, RMC, Archer: J1's gear (Sparkle's Rope 3279: her SPD 160 is enough, below).
   - **User, 2026-12-10: playing J1-c with Sparkle kept on 3342 / 24358 (SPD 173): 35.7%.** Against 38.9% the difference is 3.2
     points (95% -1.0 to +7.4): at most a few points, maybe none.
   - **User, 2026-12-10 (export 15-04): Archer's new Body 30918** (Genius, +15, main CRIT Rate; HP 42, HP% 12.0%, Break Effect 5.1%,
     CRIT DMG 16.8%) replaces 28470 (main CRIT Rate; DEF 33, ATK% 15.1%, SPD 2, DEF% 4.3%), and Sparkle kept Rope 3279 (only her
     Head moved to 3342). Same seeds: **44.1% vs 36.7% with the old Body, +7.4 points (95% +3.1 to +11.7)**. Archer loses 2 SPD,
     which costs nothing (wave 2 restarts the cycle). The expected-value damage is the same (22.23M vs 22.21M): the gain is in
     the drawn crits (more attempts finish the boss inside the window), seed by seed not decoded. Sparkle's Rope 24358 instead of
     3279: 45.0%, +0.9 points (95% -3.5 to +5.2): no reason to swap (`.work/scenarios/node1-clear-gear.scenario.json`).
2. Technique, Mem's Support and play: J1-b steps 2 and 3 (J1's play order exactly).
3. **What to watch:** Rin's **Ultimate inside Archer's wave-2 opening chain** (~134 AV, the sim's expected-value run), then her
   Basic ATK at ~164 AV (the Eagle advance), before Sparkle's first wave-2 turn (~178 AV), which should open with Skill Points at
   or near the cap and end with Rin's Joint ATK.
4. Record each attempt as in J1. Caveats as J1-b: J1-c over J1-b is the robust part, the absolute 39% less so.
5. **What decides an attempt on the cleared gear (2026-12-10, user: "he's doing less dmg" on retries; 1,000 seeded runs,
   `.work/runs-out/setting-mc/node1-clear-gear-seeds.jsonl`):** a **second Mem's Support ("Lemme! Help You!") on Archer in
   wave 2**. With it 70% of attempts clear (630 runs), without it 0% (355). It brings Archer's third Ultimate (3 Ultimates:
   68%, 2: 0%), and Archer's hits without Mem's Support lack its True DMG, so a miss reads as "less damage" (the boss ends
   near half HP, not close). Mem's Charge is 1% per 10 Energy any ally actually gains (none at the cap), so it hangs on which
   allies the enemies hit: drawing only the enemies' targets gives 48.4% clears, drawing only crits 99.9% (Archer's CRIT Rate
   93.8%). Not in your hands beyond the play order; watch Mem's Charge in wave 2: clears get the second Support 84-115 AV into wave 2 (5-95%), so a Charge far from 100% by
   Sparkle's second wave-2 turn is a likely miss.
6. **Keep Archer on SPD Feet 28966 (2026-12-10, export 15-43 has ATK% Feet 29384, SPD 105): 13/1000 = 1.3% (0.8-2.2%) vs 44.1%.**
   Not a breakpoint on his own turn count but on the order: at SPD 130 Sparkle's advance puts his first turn at 38.5 AV, before
   Rin's (44.5), and wave 1 ends at 129.8 on Sparkle's turn with Sparkle's, RMC's and Rin's Ultimates and 9 Skill Points ready for
   the wave-2 opener. At 105 his first turn is 47.6 AV, after Rin's: wave 1 ends sooner (95.2) but inside his own circuit, with 3
   Skill Points and Sparkle's Ultimate spent, so wave 2 opens dry (2 Skills at 150 AV) and the team is downed (4 in the EV run).
   (`.work/scenarios/node1-boots.scenario.json`.)
7. **Imprisonment in wave 1 (user, 2026-12-10, not modelled: NouSR in-game check FV2).** The Decaying Shadow's attacks may Imprison
   (`MCommon_Confine`, 20% base chance, 50% action delay). Seen in game: Archer Imprisoned, freed by SW LV.999's dispel, still
   delayed: Sparkle's Skill could not bring his turn back into the cycle. Consistent with the game data (the delay comes with the
   Imprisonment as it lands; a dispel removes the state, not the delay already taken). An Imprisoned Archer in wave 1 can push
   wave 1 past the cycle: such an attempt is lost; the sim's 44.1% does not count this.
   **Modelled 2026-12-10 (user "model it"; NouSR DESIGN.md "Ally Imprisonment", drawn with `--random-draw ally-cc`): 20% base x
   (1 + 36% enemy Effect Hit Rate) x (1 - Effect RES) per hit (Skill03: 2 rolls, Liberation: 1 per bounce), the ally delayed 50%,
   no Ultimate, next turn lost.** 1,000 attempts on the cleared gear (`.work/runs-out/setting-mc/node1-imprison-seeds.jsonl`):

   | Gear (1,000 attempts, Imprisonment drawn) | 0 Cycles Used | without Imprisonment |
   |---|---|---|
   | **The cleared gear (Archer Body 30918, SPD Feet 28966)** | **270/1000 = 27.0%** | 44.1% |
   | Same, Sparkle's Rope 24358 | 26.8% | 45.0% |
   | Archer's old Body 28470 | 19.2% | 36.7% |
   | Archer's ATK% Feet 29384 (export 15-43) | 1.6% | 1.3% |

   | First ally Imprisoned in wave 1 | attempts | clear |
   |---|---|---|
   | nobody | 450 | 45.6% |
   | Archer / Rin / Sparkle | 93 / 94 / 114 | 0% each |
   | RMC | 116 | 10.3% |
   | Mem | 133 | 39.8% |

   **Restart signal:** Archer, Rin or Sparkle Imprisoned in wave 1 means no 0-cycle in the sim (0 of 301): restart at once. The sim
   always takes the lost turn; an early dispel (the effect you tied to Silver Wolf LV.999) would leave only the delay, so the 0% is a
   floor, not proven. Effect RES on those three lowers the chance (x (1 - RES)).

**Why it works (2026-12-10, user asked; design doc 7d).**
- **Wave 2 is a fresh 150 AV.** At the MoC wave change every gauge is full again and the cycle restarts (in-game check, NouSR
  DESIGN.md). SPD carries nothing over; without advances, any unit with SPD 134-199 acts twice in it.
- **What decides a 0-cycle clear:** Archer's circuit at Sparkle's first wave-2 turn (~178 AV) must be fully fuelled: Skill Points,
  and Rin's Joint ATK ready (it fires once per Rin turn: "has not triggered since her last turn ended").
- **Without Eagle** (seeded log, seed 1 on J1's gear): Rin's Ultimate lands in the opening chain, her next turn is ~181 AV, after
  that circuit. The circuit has no Joint ATK and runs dry (SP 8 -> 0); the boss is at 62% HP at the cycle end.
- **With the Eagle 4-piece** (same seed): the 25% advance after her Ultimate brings her Basic ATK to ~165 AV: +2 Skill Points (hers
  and Archer's follow-up) and the Joint ATK re-armed. The circuit runs 5 Skills + Joint ATK + Archer's Ultimate; clear at 221 AV.
- **Rope 7871** (Energy Regeneration Rate) makes that early Ultimate more frequent, which only pays with the advance:

| Rin's set / Rope (1,000 attempts) | Rope 27793 | Rope 7871 |
|---|---|---|
| no Eagle 4-piece | 13.0% (J1) | 16.1% |
| Eagle 4-piece | 29.3% (J1-b) | **38.9% (J1-c)** |

- **Sparkle's SPD buys nothing:** at 160 and at 173 she has the same two wave-2 turns. From ~175.5 a third fits inside the cycle on
  paper, but 173 + 1 / 2 / 3 SPD read 34.4% / 34.4% / 33.8%. The expected-value run likes her SPD only because wave 1 ends ~9 AV
  sooner (clear AV 218 vs 235), which does not change Cycles Used.

**Rin's planars (asked 2026-12-10): keep Sphere 23413 + Rope 7871, no 2-piece.** On J1-c with Sparkle's 3342 / 24358 and
Archer's old Body 28470 (what I took for your build before the 15-04 export), 1,000 attempts each (`.work/scenarios/node1-planar-*`, `node1-sphere-*`):

| Rin's Sphere + Rope | 0 Cycles Used per attempt |
|---|---|
| **23413 (Sprightly Vonwacq, Quantum DMG) + 7871 (Giant Tree): no 2-piece (now)** | **35.7%** |
| 23413 + Sparkle's old Rope 3279: Sprightly 2-piece (ERR +5%, 40% advance at battle start) | 12.4% |
| Giant Tree Quantum Sphere 14986 levelled to +15 + 7871: Giant Tree 2-piece (SPD +6%, ~159) | 30.6% |
| 23413 with an HP% main instead of Quantum DMG (what-if) | 39.9% |
| 23413 without its CRIT DMG 12.3% line (what-if) | 35.7% |

- Rin's own stats barely matter: her Joint ATK's big hit is Archer's (his ATK, his damage). What matters is **where her turns fall**.
- Sprightly's advance moves her first turn (37.3 AV) before Archer's opening chain (37.8 AV); the J1 play is built on the reverse.
- At ~159 SPD her 4th turn lands just before Sparkle's 218 AV turn instead of inside that circuit.
- The Quantum DMG main does nothing for the clear (the HP% what-if's +4 points is ~2 standard errors: maybe noise).

**Levelling for Node 1 (asked 2026-12-10): skip it.** 1,000-attempt probes on J1-b (29.3%), a stat added by replacing a junk line:

| Change | 0 Cycles Used per attempt | vs J1-b |
|---|---|---|
| Archer +17.5% CRIT DMG | 28.2% | none |
| **Archer +35% CRIT DMG (~6 rolls)** | **34.8%** | **+1.4 to +9.6 points** |
| Archer +11.7% ATK | 26.9% | none |
| +6.9 SPD on Archer / Rin / RMC | 28.2% / 29.2% / 27.8% | none |
| Archer CRIT DMG-main Body (his CRIT Rate ~61%) | 1.7% | much worse |
| Archer ATK%-main Feet (his SPD ~107) | 6.3% | much worse |
| Archer CRIT DMG-heavy Hands 28196 | 27.2% | none |

- Only ~6 more CRIT DMG rolls on Archer would show, on pieces with his mains (Head HP, Hands ATK, Body CRIT Rate, Feet SPD) and
  his CRIT Rate kept (93.8% now). His weak slots: Body 28470 (no crit line), Feet 28966 (no CRIT DMG).
- A +0 3-line relic gets its 4th line at +3 (already decided: `show.mjs` prints it) and then 4 rolls, each landing on one of the 4
  lines with chance 1/4. All 4 on CRIT DMG: (1/4)^4 = 0.4%.

| Spare piece (Genius of Brilliant Stars, +0, unequipped) | Lines, with the 4th at +3 | Verdict |
|---|---|---|
| Body 30578, main CRIT Rate | ATK% 3.8%, Effect RES 3.8%, Break Effect 5.8%, **DEF% 4.3%** | no CRIT DMG line: skip |
| Head 30947, main HP | CRIT Rate 2.9%, CRIT DMG 5.8%, Effect Hit Rate 3.8%, ATK 19 | best case ~29% CRIT DMG (0.4%); typical ~2 rolls |
| Hands 31429, main ATK | HP 42, CRIT Rate 2.9%, CRIT DMG 5.1%, DEF 21 | same odds |
| Hands 31604, main ATK | HP 33, CRIT Rate 2.9%, CRIT DMG 5.1%, SPD 2 | same odds |

Even the best case (~+29% CRIT DMG on one slot, minus what that slot has now) stays under the +35% that showed. Not worth the
mats; a new export of any levelled piece gets the same 1,000-attempt check.

What I read from any Node 1 video:
- **ST3 (Summon the Pack's speed):** at Hoolay's **first wave-2 turn** (~57 AV into wave 2) the **Summon the Pack** entry in
  the action order should show **~39** AV (SPD 105, unscaled; ~16 would mean the old scaled speed). (The Moon Rage countdown
  half is settled: 96, ledger 127.) Also where the Pack's entry moves when Moon Rage starts (ledger 128).
- **MR6:** if Hoolay is broken when the 6th enemy attack lands, does the Moon Rage banner still come? (FV2 settled 2026-12-09: the Shadow
  Imprisons; ledger 146.) **MR2:** does Irate gain +1 per enemy attack? **MR3:** which skill Hoolay uses right after
  the rage starts (let the enemy turn finish once).
- **KE2 (memosprite kill energy, ledger 125):** a Mem hit (Baddies! Trouble!, or Mem's half of the Enhanced Basic) that defeats an
  enemy RMC's own hits had not: RMC's Energy should rise by Mem's skill energy **plus 10 x (1 + ERR)** for the kill (without the
  kill credit, only the skill energy). A paused frame of her Energy before / after is enough.
- **RMC-EB:** RMC's Energy across one Enhanced Basic ATK: expected **+30** once (not +60). **RMC-E4M** only matters at E4.

## Session I: Pure Fiction 2028 (prediction P48; don't look it up first)
PF nodes can be replayed; your best score per node counts. Recommended roster: **102,540** in all (Prismatic 99,000; rerun 2026-12-09 on NouSR 2bf378e, unchanged on f71d758).

**I2, Node 2: Archer / Rin Tohsaka / Sparkle / Robin, Cacophony "Delirium", current relics. The cheapest check of
the whole PF model: do this one first.** Record through the score screen.

**I3, Node 1: The Herta / Anaxa / Tribbie / Dan Heng PT, Cacophony "Delirium"**, current relics; Dan Heng PT's Technique
with **The Herta as the overworld leader** (his Bondmate); The Herta aims at the most Interpretation. Sim 26,240. Two other
line-ups are within 440 points (inside the error bar, either is fine): The Herta / Herta / Tribbie / Hyacine 26,160 and The
Herta / Herta / Tribbie / Dan Heng PT 25,800 (the sim assumes Herta (4-star) at level 80 on The Birth of the Self).

**I4, Node 3: Elation** (Sparxie / Yao Guang / Pearl / Silver Wolf LV.999), Cacophony **"Euphoria"**, Pearl's Technique on
**Silver Wolf LV.999**. Also note the cycle counter when the node starts ("Cycle 1/4"?) and whether the fight ends after cycle 4: this settles PF5 (node 3's
cycle limit is a guess; it sets the battle length of every PF node 3 score; F-19).
Alternative: keep I1's 40,000 on Node 1 and play The Herta's team on Node 3 (also Prismatic, a little lower).

## Session K: Apocalyptic Shadow "Navigator's Netherveil" (prediction P45)
Recommended roster: **10,424** (Prismatic 10,200; rerun 2026-12-09). Node 1 is done (K3: Sparxie team + Magic Time, 3,747); the sim
now slightly prefers **EMC in Sparxie's place with Demon City's Collapse (3,806 vs 3,760)**: inside the bar, either is fine.
Record each node **from the start through the score screen**.

**K1, Node 2 (Guide of Withering and Decay): now the most valuable clip.** The node 2 model is unsupported since the
Steadfast fix (ledger 105: ~18% of damage missing; investigation `as-n2-gap.md`).
1. The Herta / Anaxa / Tribbie / Hyacine, Finality's Axiom **"Unstoppable Momentum"**, current relics. The Herta aims at
   **the Guide**. Anaxa's Skill only at **2+ SP**, Tribbie's only at **3+ SP**.
2. What I read: hits on the Guide before / after the Arms break (AS9), the Frenzy icon (AS8), Anaxa's Sublimation vs the
   Guide's out-of-turn actions (AN-C6).

**K2, Node 3 (Silver Knight): no anchor yet.** Phainon / Dan Heng PT / Sunday / Sparkle, **"Land of Fertility"**, Dan Heng
PT's Technique with **Phainon leading**. I read the Knight's first turns and statues (AS11), PH-C / PH-E, and (DH-IG2) who acts
first after: Dan Heng PT's Skill on Phainon, Sunday's Skill on Phainon, then Phainon's Ultimate (the Souldragon or Khaslana?).
Also: does the Souldragon jump to right after Phainon at Sunday's Skill? This decides whether the held Sunday fix (NouSR 1f47b19) is merged.
**P49 / PH-H (Phainon's countdown, ledger P49):** right after his Ultimate (E1, Thus Burns the Dawn, no kill during the
transformation) the final-hit entry in the action order should read **142.9 AV** (0.66 x 106 SPD; 161.2 would mean base SPD 94).
**PH-SD:** an enhanced Souldragon turn (its Follow-Up plus the all-ally Shields) should give Phainon **no** Coreflame.

## Session H: kit checks from the FiniteHSR comparison and Herta's review
Why each check matters and what each outcome means: `review-finitehsr-2026-12.md` section 5 (TH-*) and
`review-herta-1013.md` (HE*). Any fight works unless stated: these settle how a kit works, not a stage score. Play manually;
**pause on the frames named below** (or just record and I will step through the video).

**H4, Herta (4-star) in Pure Fiction (HE9, HE1, HE2, HE3; The Herta's TH-D).** Comes free with I3 if you record the whole node.
1. I am looking for one moment: an ally **kills an enemy that was above 50% HP** while a **reinforcement spawns** at the
   same time. **Expected:** Herta still makes her Follow-Up (HE9; if she doesn't, reinforcements cancel her triggers).
2. From the same video: count Herta's Follow-Up hits when several enemies drop under 50% at once (HE1: one hit per enemy)
   and note her Energy before and after one Follow-Up (HE2: +5 per hit).
3. **HE3 (E6):** Herta's own Skill fills her Energy and she casts her Ultimate at once (before the next unit's turn): is the ATK
   buff icon still there on her next turn? **Expected:** gone (NouSR).
4. **TH-D:** a freshly respawned enemy's Interpretation before The Herta acts. **Expected:** 1.
5. **TH-T / TH-R (fixed 2026-12-08, ledger 124):** when an enemy carrying Interpretation dies, its stacks move one at a time to
   the highest-rank enemy below 42, ties by current HP (an elite already at 42 does not take them). Any I3 frame where a stacked
   minion dies next to an elite shows it.

## Session L: recordings that settle today's open points (2026-12-09; all optional, none blocks a decision)
Each is one replay you can record whenever convenient; what to look at is listed so a plain recording is enough.

**L1, PF 2028 Node 1, Elation (the I1 line-up and play), record through the score screen** (ledger 140, 144; job elation-pf-n1): the sim is
~55-80 AV slower than your I1 run (sim 370 AV, cycle 4; your ~290-300, cycle 3; faster than every random-target run). The
"Punchline 4 -> 24" of row 144 is settled: it is Welcome to the Cosmic City's +20 after Silver Wolf LV.999's Ultimate (I1 3:36-3:37).
- **The first Aha Instant (~0:40-0:45 in I1): pause on every Concordant Truce popcorn hit.** Read each hit's damage, which enemy
  it lands on, and the Furbo's HP bar before and after. In I1 the Truce killed the Furbo ("Ugly Close-Up", +10 Punchline); the sim
  leaves it at 39% with the hits spread evenly. This is the sim's first divergence from I1 and settles PF7 (which debuffs the
  Truce's hit takes). **Medium priority: the most useful Elation recording now.**
- **Wave 1's end (~1:19-1:31 in I1):** does Silver Wolf LV.999's kill continuation finish before Surging Grit's extra Aha turn
  (I1: continuation first, extra turn at 1:31; the sim does the extra turn first, so its continuation lands in wave 2)?
- **Wave 2's end:** the Aurumaton's HP bar at Sparxie's turn near 68 AV (I1: 28%; sim 43%) and who lands the last hit.
- **Silver Wolf LV.999's Technique box at the wave-2 and wave-3 entries** (built: ledger 148; always a Bean in the data): the box,
  its effect and its damage at each wave start (I1 1:50: 525,546, not yet priced by the sim).
- **Pearl's Ultimate:** where Silver Wolf LV.999 sits in the Action Order right after it (does she also get pushed forward 30%,
  on top of her extra turn? `in-game-checks.md`).

**L2, MoC 1036 Node 3, The Herta / Anaxa / Tribbie / Dan Heng PT (the J3 line-up)** (ledger 138, 142): settles why the sim
ends wave 1 a cycle early (the wave-1 anchor is a known failure; the clear's 11 = 11 is not promoted until wave 1 matches).
- **Dan Heng PT's first turn: use his Basic ATK, not his Skill** (J3 used the Skill at SP 3; the sim uses the Basic). With the
  sim's play the two runs can be compared turn by turn.
- **Anaxa's implanted Weaknesses** (modelled since ledger 149; J3 at 425 s showed the Judge's phase change removes them: fixed on
  branch j3-wave2-decode; this checks the model further): after each Anaxa Skill, a screenshot of the target's
  Weakness icons (tap the enemy), and any break by an element the enemy is not innately weak to (J3: Tribbie's Quantum Basic broke
  the Envoy at 93.5 s).
- **Strong Reverberation** (RV1 below): when the Envoy puts it on an ally, that ally's place in the Action Order before and after
  (a lost turn, or pushed back?), and what removes it.
- **The Serpent's revive:** after the green +3,441,299 revive heal, is there a second heal (a second HP lock) before it dies?
  (sim: yes, at ~267 AV; J3 showed none, but an animation may have hidden it).
- **Phase 2 (jobs j3-wave2-decode / j3-phase2-decode; the sim's phase 2 matches yours once the start state matches, until one
  Pheasant death it misses):** after the Judge's first summon in phase 2, pause on every Pheasant death: the banner "defeated the
  summon ... reducing its Toughness", any green revive heal (+537,703 first; a second, smaller ~+268,852 would be a re-lock), and
  whether Aha's Laughter hit that Pheasant between its revive and its death. J3 at 518-522 s: The Herta's Enhanced Skill defeated
  one 56 AV after its revive; the sim re-locks it instead, so its first break comes a Judge turn late.
- **The Herta at "Phase II":** a screenshot of the four Energy rings when the phase changes, her Interpretation stacks (tap her
  buff icon before her first phase-2 action), and the target of each Enhanced Skill on the unbroken Judge (J3's unbroken one at
  518-522 s did 38% more than the sim's; broken ones agree within 3-7%).
- Optional, for the play guide (ledger 141): Anaxa's Skill only when SP >= 2 (otherwise Basic). Sim: 9 Cycles Used against the
  default play's 10 (your J3: 10). Only if you want to test it; you already have full stars.

**L3, MoC 1036 Node 2, Elation (your banked line-up), recorded at 60 fps** (job elation-moc-n2): the sim clears in cycle 3
(your 1 Cycle Used = cycle 2) even with your recorded play order. The biggest unexplained piece is how Silver Wolf LV.999's
Enhanced Basic ATK splits between Yabuli and the Seed Germs.
- **Wave 2, Silver Wolf's first Enhanced Basic ATK with Yabuli and 2 Seed Germs on the field: play it back slowed.** Yabuli's and
  each germ's HP before and after, and the big number on each target. The sim (uniform random bounces, as the game config says)
  puts about 1/3 of the damage on Yabuli; recording 21.56 suggests 49%. **Soon: the most useful Elation MoC recording.**
- In the same run, every "Depredate Evolution" heal (amount, which germ, when), and whether the other enemies' actions advance
  when Yabuli is attacked (not modelled in the sim).

## Not urgent
- **EL-W1b, Aha after a late wave 1:** an Elation MoC run where wave 1 ends at least 15 AV after Aha's turn (e.g. Silver Wolf
  LV.999 finishes it at ~83 AV): Aha's first place in the wave-2 Action Order. The sim (Aha keeps its gauge) puts Aha before
  everyone at ~50 AV into wave 2. Settles EL-W1 (recording 21.56's wave 1 ended too early to tell).
- **EL-W1 / EL-L1 / EL-L2, Aha (job hoolay-gaps):** in any MoC run with a wave change while Aha is on the bar: Aha's place in the
  Action Order just before and just after the change (kept, or back to a full turn?). In a team with no Elation character, a
  "Let There Be Laughter" turn: one ally's Energy before and after (count the hits on them), and the Trailblazer (Remembrance)'s
  Energy when Mem is hit and she is not.
- **IG-AHA1 Aha Instant vs a boss phase change (ledger 114):** in any Elation run where an Aha Instant empties a boss's HP bar BEFORE its last Elation Skill: after the bar refills, do the remaining Elation Skills fire before the boss's Phase II entrance (banner, buffs, actions)? K3 showed the case where the last Skill emptied it (the boss waited for the Instant).
- **TH-A, a clean confirmation (optional; ledger 99 already supports it):** in any Hear Me Out on 4-5 enemies aimed at an
  edge, one where the far enemies (3+ places from the target) also took at least one bounce hit, so their final hit can be
  compared with their own bounce. Any recording of The Herta in PF / MoC may contain one; just mention it.
- **RV1, Strong Reverberation** (the Aurumaton Spectral Envoy, MoC 1036 Node 3): next time an ally gets it, does that
  ally lose a whole turn or only get pushed back 70%, and does the Envoy's Heaven's Fall land before that ally's turn?
  Ally crowd control is not modelled.
- **Kit checks the planned recordings may answer for free** (ids in `tools/nousr/docs/in-game-checks.md`): J1-alt FX-IG1 (Matrix
  still up at the start of Fu Xuan's 4th turn after Skill, Basic, Basic; +50 energy on the recast); K1 AN-C1 (no extra Skill right
  after Anaxa's first Skill on an enemy with fewer than 5 Types), AN-C4 (energy +30 x ERR per Skill), HY-C1 (Little Ica's Talent
  stacks after Hyacine's first Skill, Technique off: 3), TB-C2 (optional: two DIFFERENT allies' Ultimates queued back to back, the second tapped during the first's animation, before Tribbie's follow-up has fired: two follow-ups, as the text, the sim and the user's experience say, or one, as a data pre-check `AbilityOwnerInsertUnusedCount 1` hints; not in J3 or PF 2028 n2, ledger 159); K2
  DH-IG2, SU-IG1.
- **Robin E2 (P39):** only if you take E2 some day. Not worth the tokens this period (ledger 95).
- **PS1, Pheasant Graze assists (ledger 122):** in any MoC 1036 Node 3 recording with two Pheasants in Hemotort Resonance, one
  Graze on an ally should land as a 280% hit, then a 120% hit from the other Pheasant about 0.4 s later.
- **PF7, Concordant Truce (ledger 117):** which enemy debuffs its hit takes (Woe's Whisper, Ink Splash, Mushy Shroomy's Elation
  Vulnerability): a legible Concordant Truce hit on a known enemy with and without Woe's Whisper (an Elation PF clip, e.g. I4).
- **FX-R1 (Fu Xuan, ledger 119):** her Talent's HP Restore lands between a multi-action enemy's actions, not after its whole turn.
  Any Fu Xuan clip against Hoolay (J1-alt) or a two-action boss shows it.
- **PF-GRIT, Grit per Top Loot Box (job elation-pf-n1):** in any PF fight with Silver Wolf LV.999 in Godmode, before Surging Grit,
  watch the Grit Value and its popups across a few Zone boxes: a Bean box should show "Punchline Acquisition +2" and Grit +2,
  a Sword or Kaboom box +0. The fix (not merged yet) counts Grit per Bean chance.
- **JL1, the Judge's lock-on SPD (job j3-wave2-decode):** in any MoC 1036 Node 3 run, pause right after Hemotort Glower and tap
  the Action Order to show action values: the AV gap to the Judge's next entry, and again after its Teethgrind turn. Sim (stage
  data, SPD +50%): ~34 AV each; J3 suggests ~51 (no SPD-up). Settles whether the lock-on SPD applies.
- **JP1, Pheasant deaths vs the Judge's Toughness (same run as JL1; ledger 89 TL2):** when the banner "defeated the summon of
  'Ichor Memosprite: Judge of Oblivion,' reducing its Toughness" appears, pause before and after: how many Pheasants are left, and
  the Judge's toughness bar. Sim: 60 off the bar per death; a Voracity revive (+537,703) is not a death. J3's deaths at 355.8 s did
  not break the Judge where the sim's do.
- **TG1-U, does an Ultimate restart Tengoku's count? (optional; assumptions AR7b, ledger 159):** an Archer turn that starts with
  Tengoku off (the fight's first chain, or after a one-Skill turn), with an Ultimate (Sparkle's is easiest) cast between his Skill 1
  and Skill 2 and no Joint ATK between them; damage popups on one target. Skill 2 / Skill 1 about x1.62: no restart (as NouSR);
  about x1.53: a restart. None of the existing recordings has such a turn (their Ultimates come before Skill 1 or with the buff on).
- **FS4, Radiant Crown across Rin's Joint ATK (Flickering Stars, assumptions FS4; ledger 158):** Archer from 5 SP, Rin wearing
  Flickering Stars without the crown: Skill 1, Rin's Joint ATK, Skill 2. Does the crown appear at Skill 2 or at Skill 3? Tengoku's
  count restarts at that Joint ATK (TG1, settled from the AS node 2 recording); the crown resets on the turn end, which the Joint ATK
  may also trigger. Look in an existing recording first if Rin wore Flickering Stars in one.
- **SW-IG1 / SW-IG4, original Silver Wolf (review 2026-12-09; needed before Starward prices her at the next reset):** SW-IG1: have
  her hit one enemy three times before it takes 4 turns (Basic, Skill, Basic) and open its status list after each attack. The data
  predicts a Bug type it did not have each time (1, 2, then all 3 different). SW-IG4: with a character whose Type the target is
  already weak to in the leftmost slot, use her Skill: which Weakness appears (another member's Type, or none)? And with a team
  whose every Type the target already has: is any Weakness implanted? Optional SW-IG3: after her Ultimate, is the DEF -45% icon
  already gone when the enemy's 3rd turn begins, before it acts?
- **BR-CD (Bronya):** only if you field Bronya: her Ultimate's CRIT DMG buff counts in-battle CRIT DMG buffs (Broken Keel).
- **RMC-SE (AS boss-break Energy refill):** whether RMC's Talent counts Energy that the AS boss break refills. Any AS clip with
  RMC on the team and a boss break shows it.
