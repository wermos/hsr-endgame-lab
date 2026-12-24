# Completed in-game tests

Sessions and findings moved out of `test-plan.md` once the recording or screenshots were in hand. The results
themselves live in `ledger.md` (row numbers below); this file keeps what was asked and how it was settled.

---

## Session A: character screens — ✅ done 2026-12-04
Recording `2026.12.04 - 20.39.02.15`, export `archive_output-2026-12-04T20-38-19.json`. **Ledger row 15.**

Asked: the Stats Details screen of Pearl, Silver Wolf LV.999, Yao Guang, Sparxie, Phainon, Dan Heng • Permansor Terrae,
Sunday, Sparkle, Archer, Rin Tohsaka, Fu Xuan, Hyacine, Robin, The Herta, Anaxa, Tribbie (P8), including Elation, and
the four Elation SPDs (P7). The user added Ruan Mei, Bronya and the original Silver Wolf.

Result: all 19 characters match `panel-predictions-2.txt` (flat stats equal or 1 lower: the game shows
⌊base⌋ + ⌊bonus⌋; percentages truncated). P7 SPD 196 / 184 / 161 / 146 ✅. Two display misses (Sparxie and SW LV.999
Elation 48.0 / 18.0 shown as 47.9 / 17.9 by the predictor: 32-bit float truncation) fixed →
`panel-predictions-3.txt`. Original Silver Wolf's ATK differs because 5 of her minor traces are locked (predictions
assume max traces, by the user's rule).

The original prediction table (old export, before Rin's sphere and Phainon's rope were swapped):

| Character | HP | ATK | DEF | SPD | CR | CD | BE | EHR | RES | ERR | OHB |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Pearl | 3262 | 1392 | 4246 | 161 | 11.1 | 55.8 | 43.4 | 8.2 | 39.8 | 19.4 | 0.0 |
| Silver Wolf LV.999 | 4026 | 1321 | 1897 | 196 | 76.5 | 139.2 | 11.0 | 19.0 | 7.7 | 0.0 | 0.0 |
| Yao Guang | 4170 | 1403 | 1277 | 184 | 59.0 | 136.1 | 28.5 | 6.9 | 31.1 | 24.4 | 0.0 |
| Sparxie | 2897 | 2712 | 1245 | 146 | 67.2 | 141.3 | 21.3 | 0.0 | 0.0 | 0.0 | 0.0 |
| Phainon | 3368 | 2910 | 1229 | 113 | 80.8 | 193.3 | 15.5 | 11.6 | 7.3 | 0.0 | 0.0 |
| Dan Heng • PT | 3056 | 3917 | 1684 | 153 | 19.2 | 50.0 | 5.1 | 16.4 | 18.5 | 5.0 | 0.0 |
| Sunday | 3413 | 1657 | 2180 | 135 | 16.3 | 215.6 | 23.9 | 28.0 | 21.8 | 24.4 | 0.0 |
| Sparkle | 5781 | 1606 | 1108 | 134 | 28.0 | 215.9 | 27.8 | 11.2 | 18.2 | 5.0 | 0.0 |
| Archer | 2826 | 2816 | 1290 | 132 | 93.8 | 112.0 | 31.1 | 0.0 | 8.2 | 0.0 | 0.0 |
| Rin Tohsaka | 3186 | 3466 | 1010 | 143 | 48.7 | 127.9 | 27.8 | 7.3 | 8.2 | 0.0 | 0.0 |
| Fu Xuan | 7625 | 1368 | 1577 | 137 | 26.2 | 66.2 | 0.0 | 7.7 | 60.6 | 19.4 | 0.0 |
| Hyacine | 4517 | 1345 | 1146 | 176 | 14.0 | 112.8 | 23.3 | 7.3 | 21.8 | 19.4 | 34.5 |
| Robin | 4048 | 4235 | 1316 | 125 | 5.0 | 56.4 | 23.3 | 12.0 | 14.6 | 24.4 | 0.0 |
| The Herta | 3227 | 3628 | 999 | 104 | 85.9 | 149.7 | 0.0 | 7.7 | 11.6 | 0.0 | 0.0 |
| Anaxa | 3004 | 2136 | 970 | 147 | 69.4 | 96.6 | 27.8 | 4.3 | 19.8 | 19.4 | 0.0 |
| Tribbie | 6086 | 1642 | 1350 | 88 | 68.5 | 200.4 | 0.0 | 26.7 | 3.4 | 19.4 | 0.0 |

## Session B: Archer team skill points — ✅ done 2026-12-04
Recording `2026.12.04 - 20.54.45.18` (MoC 12, Archer / Rin / Sparkle / Fu Xuan). Checked **P5** (the skill-point
sequence through Archer's first two turns) and **P9** (Rin's Gem Energy). **Ledger rows 19–20.**
- Confirmed: battle starts at 6 SP, Rin's Enhanced Skill, Sparkle's free Skill (S6), Sparkle Ult +6, the 5-Skill
  limit, Rin's 3 Gem per SP converted (AR1).
- Fixed: Rin's Joint check reads SP right after Archer's Skill cost, before his E1 +2 (AR2 was the other way round).
- Open: who acts first when two allies are both ready after advances (Archer went before Fu Xuan; the sim's rule
  says the reverse). An engine choice.

## Session C: Phainon team — ✅ done 2026-12-04
- **P10 / P11** (Coreflame per ability incl. Sparkle's team-wide Ult; Sparkle's stored SP): read from the first Phainon
  recording `07.16.23.11`. **Ledger row 14.** One miss fixed: the Souldragon's own actions give no Coreflame.
- **Enemy hit → +1 Coreflame (PH4):** recording `21.00.16.19`, Hemotort Spew at 3:13.5 on the enemy's own turn:
  10→11. Stage mechanic damage at 3:25 gave none. **Ledger row 17.**
- **P12, first half:** same recording. Transforming consumed no buff turns (the −1 between the two buff lists was his
  Skill turn ending). **Ledger row 18.**
- **P12, second half:** recording `21.51.01.23`. Buff lists late in the transformation and right after it match the
  start exactly (even a 1-turn buff survived): nothing ticks during Khaslana's extra turns. **Ledger row 24.**

## Session D: The Herta team — ✅ done 2026-12-04
Recording `2026.12.04 - 21.33.18.21` (MoC 12). **Ledger rows 21–22.**
- **P13** ✅: her Ultimate gives +1 SP (Into the Unreachable Veil), 0→1 at 1:09.5.
- Optional damage check ✅: every hit of her first Enhanced Skill is a clean multiple of one per-100%-ATK value; the
  final hit is 40% + 63 × 16% (42 stacks + E1's 21), the neighbour's 40% + 63 × 8% at ×0.9 (Toughness not broken).

## Session F: who acts first after a group advance — ✅ done 2026-12-04
Recording `21.42.46.22`, Robin's Ultimate on two lineups (Archer-Rin-Sparkle-Robin, then Sparkle-Rin-Archer-Robin).
**Ledger row 23.** Allies acted in the order they had on the bar before the Ultimate (Rin, Sparkle, Archer, then
Sparkle, Rin, Archer), not lineup order and not the sim's reverse order. The sim's tie rule was changed to match.

## Session E: Elation team — ✅ done 2026-12-04
Recording `21.56.14.24` (MoC 12 Starward, lineup Sparxie, Yao Guang, Pearl, Silver Wolf LV.999). **Ledger rows 25–30.**
- **P6** ✅ first turn order Yao Guang, SW LV.999, Pearl, Aha, Sparxie.
- **P14** ✅ model (Ultimate −60 Hidden MMR; net −15 here with the period's +5, which the written prediction forgot).
- **P15** ✅ Pearl's Archetype turn (on SW) gave +60 Hidden MMR.
- **SX1** ✅ Sparxie's gifts: 8 Straight Fire in 48, pity 7 carried across livestreams.
- **SW3** ❌→fixed in part: no Kaboom at full SP.
- Aha Instant order = Participant ID from the game data (`ElationSkill.json`), not lineup: fixed.

## Session I1: Pure Fiction 2028 Node 1, Elation — ✅ done 2026-12-06
Recording `2026.12.06 - 18.33.17.40`. **P29, ledger 67.** Asked: Elation with Euphoria and Pearl's Technique on SW LV.999.
Scored 40,000 (the cap; 40,640 before capping), as predicted; Yao Guang's screen on the new Planar Sphere matched exactly.
The clip also settled SW LV.999's loot-box draw (ledger 73, SW3).

## Session J2 / J3: Memory of Chaos 1036 Nodes 2 and 3 — ✅ done 2026-12-07
Recording `2026.12.07 - 01.44.18.52` (J3, with the results screen). **P33, P34; ledger 76, 79, 81, 84, 94.** Node 2 Elation:
1 Cycle Used (sim 2: Elation's MoC bar [-2, 0] holds). Node 3 The Herta / Anaxa / Tribbie / Dan Heng PT with The Herta
leading: 10 Cycles Used (P34: 10). The clip found Anaxa's Sublimation costs no enemy turn (ledger 79), the Torque Counter,
the Judge's AI steps and the enemy-action counts (ledger 81), and anchors The Herta + DHPT's MoC bar (sim 13 vs game 11
NouSR cycles; ledger 94). TH-C read as built (17 then 20 after Hear Me Out). The Node 1 practice runs (J1, ledger 68 / 74 /
80) stay open in `test-plan.md`.

## Session K3: Apocalyptic Shadow Node 1, Elation — ✅ done 2026-12-07
Recording `2026.12.07 - 01.17.24.50`. **P37; ledger 75, 92.** Magic Time, 3,747 (P37 3,805: -1.5%). It found the Pearl
proc's pricing (attacker's Certified Banger, every enemy hit; ledger 75) and the Conductor's phase-2 Toughness ratio (the
Pommy's "4 turns" was a miscount; ledger 92).

## Session H3: Khaslana's first turn and the team's gauges — ✅ settled 2026-12-07 from earlier recordings
No new recording needed (the user's point: the Phainon clips already show it). **Ledger 90.** PH-A: the first extra turn is
immediate (4 of 4 transformations); PH-B: teammates' gauges are frozen through the transformation, order kept.

## TL1: Toughness carry-over between the Judge's layers — ✅ settled 2026-12-07
The user's observation, then checked on the Judge in MoC: toughness damage carries over across bars. **Ledger 89, 94**
(the Judge's own reductions cross layers too, TL2 / TL3).

## H5 / KC3: Silver Wolf LV.999's Enhanced Basic Talent hit — ✅ settled 2026-12-08
Recording `2026.12.07 - 23.48.25.01` (AS 3023 n1). **Ledger 98.** Absent: the damage counter accounts for every number of a whole use. Also found the Hidden MMR factor on boxes / Great Boon (SW4 wrong).

## H1 / H2: The Herta's Message gate and Hear Me Out on a crowd — ✅ 2026-12-08
Recording `2026.12.07 - 23.58.06.02` (PF 2028 n2). **Ledger 99.** TH-B (gate holds, +1) and TH-C settled; TH-A supported (far enemies' multiplier inferred: a clean check stays in test-plan "Not urgent"). Found DP1 (PF death blasts use scaled HP).

## J (partial): MoC 1036 Node 1 on the P46 gear, to the first down — settled in part 2026-12-09
Recording 2026.12.08 20.04.39 (ledger 127; timeline `recordings/rec-2026-12-08-2004-hoolay-timeline.md`): P47 (RMC's Technique
hit 1,878 = sim 1,878.4), EG3 (the period's Punchline and Aha turn apply without an Elation character), ST3's Moon Rage half
(countdown 96, unscaled SPD), MR1. Played in another order than P46, so P46 stays open (test-plan Session J); gaps in ledger 128.

## J (attempts): MoC 1036 Node 1, three P46 attempts — settled in part 2026-12-09
Recordings 2026.12.09 07.44 / 07.50 / 07.55 (ledger 146; `recordings/moc1036-n1-attempts-2026-12-09.md`): FV2 (the Decaying
Shadow's Imprisonment lands; on Mem), the attempt-2 wave 1 matching the sim turn for turn, and two play rules added to Session J
(End after the Rebel dies unless Sparkle had her 3rd Skill; Sparkle's wave-2 Ultimate strictly first). No clear yet: P46 stays
open.

## Session J: Memory of Chaos 1036, Node 1 — ✅ cleared 2026-12-10 (moved 2026-12-13)
Moved whole from `test-plan.md` (the open video items ST3 / MR2 / MR3 / MR6 / KE2 / RMC-EB stay there). **Ledger 162.**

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

   **Effect RES what-if (2026-12-10, user "just for testing"; modelled exports, not real gear).** Effect RES added to a line that
   already holds it (Archer Feet 28966, Rin Body 22906, Sparkle Hands 18809, RMC Rope 6284), nothing else changed; 3,000 attempts
   each with Imprisonment drawn (`.work/scripts/res-probe-3000.sh`). Relic Effect RES now: Archer 8.2%, Rin 19.4%, Sparkle 14.3%,
   RMC 16.0% (Mem counts 0). Per-roll chance on Archer: 25.0% now, 16.8% at +30%.

   | Effect RES added | 0 Cycles Used | vs the cleared gear (95%) |
   |---|---|---|
   | none (the cleared gear) | 766/3000 = 25.5% | |
   | +10% on Archer, Rin, Sparkle | 26.9% | +1.4 (-0.8 to +3.6) |
   | +20% on the three | 29.1% | +3.5 (+1.3 to +5.8) |
   | +30% on the three | 30.9% | +5.3 (+3.1 to +7.6) |
   | Archer immune | 28.6% | +3.1 (+0.8 to +5.3) |
   | Rin immune | 30.0% | +4.5 (+2.2 to +6.7) |
   | Sparkle immune | 33.6% | +8.1 (+5.8 to +10.4) |
   | RMC immune | 26.5% | +1.0 (-1.2 to +3.2) |
   | all four immune (Mem still Imprisonable) | 45.4% | +19.8 (+17.5 to +22.2) |

   Effect RES helps little per point: +30% on the three buys ~5 points, far below the +20 of full immunity. Sparkle is the most
   valuable to protect (her advance sets wave 1). Trading damage or SPD lines for Effect RES would cost more than it buys. A first
   try swapped a dead DEF line for Effect RES instead: zeroing Archer's DEF% 16.2% alone cost 25.5% -> 23.7% (more downs with drawn
   enemy targets), so DEF is not dead here; the table uses the clean version.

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

## Session I2 / I3 / I4: Pure Fiction 2028 — ✅ recorded 2026-12-12 / 13
The user swapped nodes 1 and 2: the Archer team on Node 1 (clip 23.49.45), The Herta team on Node 2 (clip 23.55.39), Elation on
Node 3 (clip 00.03.48). Total **93,560** (27,760 + 25,800 + 40,000, new record; Starward's roster predicted 99,000). Decodes:
`.work/rec-pf2028-n1-archer-2026-12-12.md`, `.work/rec-pf2028-n2-herta-2026-12-12.md`, `.work/rec-pf2028-n3-elation-2026-12-13.md`
(local). **Ledger 163-166.**

As asked (moved from `test-plan.md`):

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

Result:
- **Node 1, Archer / Rin / Sparkle / Robin, Delirium:** game **27,760** (all four downed at ~250-255 AV). NouSR a835bf7 EV 31,480
  (+13.4%); 200 seeds (crits and ally targets drawn) median 27,280, 5-95% 24,798-30,760, the game at rank 119/200. At 250 AV game and EV
  agree; the EV gap is survival after it (ledger 163).
- **Node 2, The Herta / Anaxa / Tribbie / Dan Heng PT, Delirium, Bondmate The Herta:** game **25,800** = the sim of the clip's play
  25,800. Wave 1 ends ~113 AV in game vs 158.7 in the sim: the Furiae Philosopher's War Armor ("X destroyed the 'War Armor.' Energy
  regenerated", 4 times in wave 1) is not modelled; being built (ledger 164).
- **Node 3, Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 (every readable Pearl Ultimate on SW):** game **40,000**, cleared inside
  cycle 4 (one misplay at 7:06: a plain Basic ATK on Sparxie, then her Ultimate). On export 2026-12-13T00-45-54 (the gear worn in the
  clip: Pearl's new Rope 24358 gives her the Sprightly Vonwacq 2-piece) NouSR a835bf7's default play: EV 39,400, not cleared; 200 seeds
  mean 38,252, clear in 3%. Archlotus HP at the cycle 2 / 3 / 4 banners: game 81% / 64.5% / 24.75%, sim 86.1 / 63.1 / 45.3%: inside
  the seeds until cycle 3, where the game takes ~40% of its HP and the sim ~18% (wave-3 passives "Laughter's End", "Fatal Mockery" and
  the Comediologist's death shield are not modelled; being built). Not an anchor until cycle 3 matches (ledger 166).
- **PF-SW-SPD settled (2026-12-13):** Silver Wolf LV.999 wore the same relics in PF (user; 196.03 SPD). Her place after Pearl comes
  from Pearl's Sprightly Vonwacq advance at battle start (33.2 AV vs her 48.1), which the sim already models; the four enemies jump
  ahead later through the Wand's "Magic of Smiles" (not modelled; being built).
- **PF5 settled: Node 3 has 4 cycles** ("Remaining Cycles" banners 3 / 2 / 1 at 4:51.5 / 7:06 / 9:33.5; the cut itself not seen).
  Also seen: SW LV.999's Technique box at the wave-2 and wave-3 entries; Furbo photo S = +10, B = +3 Punchline; the alphaWolf
  finishes before Surging Grit's extra Aha Instant (the field-wipe case still open).
- **Settled:** Delirium's Grit (+3 per enemy a Basic ATK / Skill hits, plus 2 for its Punchline; both clips), PF kill Grit (+5, +2 per
  Punchline gain), TH-D (a fresh PF respawn shows 1 Interpretation; NouSR's mid-wave entry warning to be checked), DH-T1, DH-T3, DP6
  (2 samples); DH-T2 supported. Consistent: PF3, Surging Grit's extra Aha turn keeps the Punchline pool, EG3 in PF, AR9, DP1 (ledger 165).
- **Not settled by these clips:** TG1-U (Robin's Ultimate and Surging Grit confound it), FS4, TH-A, TH-T / TH-R, AN-C1 / AN-C4, TB-C2,
  HE*, HY-C1, PF7.

## Answered from existing recordings — ✅ 2026-12-13
A frame-by-frame recheck of the open items against the user's recordings (table: `.work/test-plan-vs-recordings-2026-12-13.md`,
local; 51 items: 8 answered, 12 partly, 31 need a new recording).
- **L1-1, I1's first Aha Instant (I1 0:42-0:43):** 15 Concordant Truce hits, 267,689 in all (the counter): 4 x 32,157 on the Furbo
  Journalist, 4 x 19,555 on the two Furiae Warriors, 7 x 8,691 on the two Reading Materials (sum 267,685). The Furbo (Max HP
  525,255 = 105,051 x 5, wave-1 HP ability) was at ~12-18% before the Truce: its 2nd (or 3rd) hit killed it and 1-2 of its 4 hits
  landed at 0 (the game keeps drawing Truce hits on the dying enemy; the sim spreads them over standing enemies). PF7 data point: the
  debuffed Furbo took 1.644x a fresh Furiae Warrior of the same Weakness.
- **L1, the first divergence from I1 (0:20-0:42.6):** not the Truce but **Sparxie's Elation Skill**. Yao Guang's Skill matches (game
  632,317 vs sim 620,652; Furbo ~85-95% after it, adds at 3-10%). Sparxie's total matches too (539,830 vs 543,808), but in game her
  main target, the Furbo, takes ~72-78% of its HP (to ~12-18%), while the sim splits her hits over 5 targets and leaves it at ~56%.
  Being decoded (job recheck-fixes).
- **L1-2, wave 1's end (I1 1:20-1:31):** Silver Wolf LV.999's kill continuation finishes first, then Surging Grit's extra Aha turn.
- **L1-3, wave 2's end (I1 ~2:38-2:43.5):** the Aurumaton went 37 -> 28% before Sparxie's turn, 12 -> 6% at the Funky Munch Bean
  box, then 6 -> 3 -> 1 -> 0% from PF's 3%-per-kill True DMG (433,335 each) of adds killed in a chain: no character lands the last hit.
- **MR3 (clip 2026-12-10 01.38.28, MoC 1036 Node 1, the first banking attempt, not decoded before):** Hoolay's first rage action
  was skill01 Broken Blades as Fang (on RMC), then skill02 Severed Iron as Claws as an Extra Action; no skill04 Barrenness. **The
  engine's rage loop starts at skill04 (AIFlag 5): to be fixed.** MR2 half: Hoolay's own attacks +2 Irate each.
- **DH-IG2 (Phainon clip 2026-12-07 07.16, 0:53-0:55):** Sunday's Skill on Phainon moved the Souldragon to right after Phainon:
  supports the held Sunday fix (NouSR 1f47b19), to be merged.
- **PH-SD (same clip, 0:33-0:36):** Coreflame stays 3 through an enhanced Souldragon turn and its Shields (as predicted). Also seen:
  Dan Heng PT's own Ultimate (~0:29-0:32) gave +0 Coreflame, where assumption PH-SD says +1: to be checked against the data.
- **FX-R1 (Fu Xuan clip 2026-12-04 20.54, MoC 1036 Node 1, 131.5-141 s):** the Rocking Rebel's "Sweep the Left!" took her
  4,268 -> 2,875 HP; her Talent "Bleak Breeds Bliss" restored +4,687 at 134-135.5 s, before the Rebel's second (extra) action at
  ~141 s: the restore lands between a multi-action enemy's actions, as NouSR has it (ledger 119).
- **FX-IG1, half (same clip):** her turns Skill / Basic / Basic / Basic; the Matrix icon is on all four allies at the start of her
  4th turn (203 s) and gone right after it (206 s), as NouSR. The recast Energy (+50) stays open (her 4th turn was a Basic).
- **PS1 (J3, ~319 s, three Pheasants):** shield-damage popups on Dan Heng PT -655, -280, -280 at 319.47 / 319.80 / 320.00 s:
  one 280% Graze and a 120% assist from each other Pheasant (655 / 280 = 2.34 = 280 / 120), as ledger 122 models.
- **PH-E:** not answerable from the Phainon clips (no Pheasant on the field at the Judge's phase change, 2026-12-07 06.42 at 341 s).
- **I1 timeline correction:** the 632,317 at ~0:40 is Yao Guang's total ("Yao Guang destroyed the 'War Armor'"), not Sparxie's
  (539,830).

## Closed at the MoC reset — 2026-12-14 (not answered)
MoC 1036 "Survival of the Fittest" ended on 2026-12-14 (banked 0 + 1 + 10 = 11, full stars). These items needed its stages or
enemies and were never recorded; they stay open in the models (ledger rows named in each) and come back only if the enemy returns.
Kit checks that any fight can answer moved on (KE2 / RMC-EB / BR-CD to test-plan Session M, Anaxa's implants to AN-IMP).
- **Session J, Node 1 (Hoolay):** ST3 (Summon the Pack's speed at Hoolay's first wave-2 turn: ~39 AV expected, ledger 127 / 128), MR6
  (the Moon Rage banner when Hoolay is broken at the 6th enemy attack), MR2's other half (does a wolftrooper's attack add Irate?).

**L2, MoC 1036 Node 3, The Herta / Anaxa / Tribbie / Dan Heng PT (the J3 line-up)** (ledger 138, 142): settles why the sim
ends wave 1 a cycle early (the wave-1 anchor is a known failure; the clear's 11 = 11 is not promoted until wave 1 matches).
- **Dan Heng PT's first turn: use his Basic ATK, not his Skill** (J3 used the Skill at SP 3; the sim uses the Basic). With the
  sim's play the two runs can be compared turn by turn.
- **Anaxa's implanted Weaknesses** (modelled since ledger 149; J3 at 425 s showed the Judge's phase change removes them: fixed on
  branch j3-wave2-decode; this checks the model further): after each Anaxa Skill, a screenshot of the target's
  Weakness icons (tap the enemy), and any break by an element the enemy is not innately weak to (J3: Tribbie's Quantum Basic broke
  the Envoy at 93.5 s).
- **Strong Reverberation** (RV1 below; modelled in the drawn runs since ledger 184): rec-2038 showed the 70% push-back and that
  Firewall's dispel keeps it; still open: with no dispel, does the ally's next turn pass without an action, and does the Envoy's
  Heaven's Fall land first?
- **The Serpent's revive:** after the green +3,441,299 revive heal, is there a second heal (a second HP lock) before it dies?
  (sim: yes, at ~267 AV; J3 showed none, but an animation may have hidden it).
- **Phase 2 (jobs j3-wave2-decode / j3-phase2-decode; the sim's phase 2 matches yours once the start state matches, until one
  Pheasant death it misses):** after the Judge's first summon in phase 2, every Pheasant death (from the recording): the banner "defeated the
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
- **Wave 2, Silver Wolf's first Enhanced Basic ATK with Yabuli and 2 Seed Germs on the field** (I step through it frame by frame). Yabuli's and
  each germ's HP before and after, and the big number on each target. The sim (uniform random bounces, as the game config says)
  puts about 1/3 of the damage on Yabuli; recording 21.56 suggests 49%. **Soon: the most useful Elation MoC recording.**
- In the same run, every "Depredate Evolution" heal (amount, which germ, when), and whether the other enemies' actions advance
  when Yabuli is attacked (not modelled in the sim).

**From "Not urgent" (Node 3):**
- **JL1, the Judge's lock-on SPD (job j3-wave2-decode):** in any MoC 1036 Node 3 run, on your first turn after Hemotort Glower (the game waits
  for your input) tap the Action Order to show action values: the AV gap to the Judge's next entry, and again after its Teethgrind turn. Sim (stage
  data, SPD +50%): ~34 AV each; J3 suggests ~51 (no SPD-up). Settles whether the lock-on SPD applies.
- **JP1, Pheasant deaths vs the Judge's Toughness (same run as JL1; ledger 89 TL2):** when the banner "defeated the summon of
  'Ichor Memosprite: Judge of Oblivion,' reducing its Toughness" appears, from the recording before and after: how many Pheasants are left, and
  the Judge's toughness bar. Sim: 60 off the bar per death; a Voracity revive (+537,703) is not a death. J3's deaths at 355.8 s did
  not break the Judge where the sim's do.

- **EL-L1 / EL-L2, "Let There Be Laughter" Energy (ledger 136; assumptions EL-L1 / EL-L2):** the cycle-start Aha turn for a team
  with no Elation character was MoC 1036's period buff; with it gone no fight shows it. Removed from the test plan 2026-12-14.

## Removed from the test plan, 2026-12-14 (answered or outdated)
- **H4 (Herta (4-star)), from rec-0933 (ledgers 205 / 206):** HE2 settled (+5 Energy per Follow-Up loop = NouSR); HE9's half settled
  (a respawn arriving does not cancel the Follow-Up); the TOTAL DAMAGE counter includes War Armor's self-hit and the Concordant
  Truce hits inside the action. The "sim overrates Herta" note (Skill ~+42%, Follow-Ups ~3x) is withdrawn: her own hits are ~10%
  under the game's (ledger 206). HE1 (loops after kills) and HE3 stay in the plan.
- **L1's settled sentences (ledger 144 / 148):** the "Punchline 4 -> 24" is Welcome to the Cosmic City's +20 after Silver Wolf
  LV.999's Ultimate (I1 3:36-3:37); her Technique box at the wave-2 / wave-3 entries is built (always a Bean in the data; I1 1:50
  525,546 and 2:49 129,411, +3 Punchline each), only the box's on-screen name was never read.
- **Robin E2 (prediction P39, ledger 95):** dropped; only relevant if the account takes Robin's E2 (the prediction stays in the ledger).
- **Session K note:** DH-IG2 and PH-SD were answered from the 2026-12-07 Phainon clip (already listed above).

## Settled along the way
- **Which mode the first Phainon recording was:** MoC 12 Starward Node 3, "Survival of the Fittest" (ledger row 13).
  Its "Aha's Big Help" is the 4.6 event buff that applies in Voracity-Corroded stages; modelling it is open (EG1–EG3).
- **Rin and Phainon gear:** sphere 16557 (Rin) and rope 12236 (Phainon) equipped; their screens matched P2/P4, and a
  fresh export (`20-38-19`) was taken after Session A. All scenarios now use it.
- **Aha's SPD formula:** 80 + SPD₁/5 + SPD₂/10 + SPD₃/20 + SPD₄/40 over the Elation characters, fastest first (fandom
  wiki, "Aha Instant"; the user considers it correct). The game text only says it "increases based on the number of
  Elation characters". Still checked indirectly by P6 (turn order).
- **TG1 Tengoku@Livestream timing and TH-E1 The Herta's Energy (2026-12-10, ledger 158):** answered from existing recordings,
  no new recording. TG1: the 2026-12-08 20.04 Hoolay run (Archer's second turn, three Skills with nothing between): Skill 2 /
  Skill 1 x1.622, Skill 3 / Skill 2 x1.348 = NouSR's buff at the Skill Point change; the AS node 2 difference is Rin's Joint ATK
  restarting the count (fixed in NouSR). TH-E1: J3's Ultimate icon fill (+-4-6 Energy) shows every sim source at its size;
  the Judge's hits on her gave ~+20-25 that the sim spreads as an expected share.

---

## Kit checks from the AS "Navigator's Netherveil" recordings: done 2026-12-18
Recordings rec-0023 (Node 3, Phainon / Dan Heng PT / Sunday / Sparkle) and rec-0030 / rec-0041 (Node 2, The Herta / Anaxa / Tribbie /
Hyacine). **Ledger row 210.**

- **PH-SD2** (Coreflame from an effect that reaches Phainon without picking him): +0 for Dan Heng PT's Souldragon shield, as the sim.
- **PH-H** (Phainon's countdown at E1 with Thus Burns the Dawn): Ultimate 1 to final hit 141 AV, the 106 base SPD reading.
- **AN-R2** (Technique implants the leader's Type): "Implant Ice Weakness" with The Herta leading, as the sim.
- **AN-C1** (no extra Skill after Anaxa's first Skill on an enemy with fewer than 5 Types): Skill, then his Ultimate; as the sim.
- **AN-C4** (energy +30 x ERR per Skill): read from his energy circle (level linear in height; the battle start's 50% as the scale):
  Ultimate ready right after one Skill on turn 1, and +78 over turn 2 (Basic + the Talent's free Skill + one enemy hit) against
  35.8 + 35.8 + the hit. The data's "+6" reading (7.2 per Skill) is ruled out.
- **TB-C2** (two allies' Ultimates queued back to back, the second tapped during the first's animation, before Tribbie's follow-up
  fired): The Herta's Ultimate queued during Hyacine's; two Tribbie follow-ups, one after each Ultimate, as the text and the sim.
  Only two Ultimates were queued.
- **AN-IMP**: the implants match the sim; the break-by-implanted-element half is still open (test plan "Not urgent").
- **K1 brief items (ledger 212):** AS8 (the Frenzy icon at the Guide's first action 400+ AV into a phase, reset at the phase change;
  its effect still open), AN-C6 (the Fragrance of Death entry runs while the Guide is Sublimated, as the data), AS9 (Tenacious Resolve
  supported by Anaxa's first Skill on the Guide with both Arms up). The Herta's target per Enhanced Skill read from the target rings.
- **PH-H / K2 (ledger 210 / 211):** Phainon's countdown at 106 base SPD; the Knight's first turns and statues decoded and built.
- **Stardeath Verdict on the statue field (test plan K, ledger 215; 2026-12-19, from rec-0023's 60 fps TOTAL DAMAGE counter):** per
  crit hit Knight 22,843, unbroken Fire / Ice statue 41,532, broken Physical / Imaginary statue 56,401; the engine double-counted the
  statues' RES down (fixed, NouSR e36697a). With the game's play the first Stardeath is 826,683 in the sim vs 826,658 in game.
- **PF-T2, the Concordant Truce's attacker level (ledger 224; 2026-12-20, from rec-0151, PF 2028 Node 2, Archer / Rin / Sparkle /
  Trailblazer (Remembrance)):** 21 Truce hits over 7 Aha Instants are the stage's level 85 to the unit (x1.0947 off at 80); built, with
  the holder's Safeguard (SFG1 settled by data: a DMG reduction) and Juvenile Sting's Entomon Eulogy layers, which the same hits show.

## Session M: Memory of Chaos 1037 Node 1 — ✅ banked 2026-12-24 (first attempt, 1 Cycle Used)
Recording rec-2346 (`2026.12.24 - 23.46.40.20`), Archer / Rin / Sparkle / Trailblazer (Remembrance), Archer as Nemesis, the n1_video
play, export 2026-12-24T01-34-35. **Ledger row 231** (held-out: the sim's 1 Cycle Used and 52% within 1 per attempt were written
before the decode).

| Check | Asked | Settled |
|---|---|---|
| M0 | The node's cycle count, downs, turn order | 1 Cycle Used (= sim); nobody downed |
| MT1 | One Memory Turbulence hit on the Harbinger: 237,985 | 237,985 exactly; a Sting takes 208,237 |
| MT2 | Do the hits fire at the wave change? | No: only at a cycle start |
| MT3 | Cycle 1's Basic ATKs fire at the start of cycle 2 | Yes: 8 hits (Mem's Basics included), 1,784,894 in all |
| H37-1 / H37-6 | Who gets Nemesis; how the swarm state ends | Picked by the player in battle (the "Rapid Evolution" prompt); Archer picked and advanced. Archer's Skill killed 3 Stings, Rin's Joint ATK the 4th; the 4th kill ended Gene Duplication |
| H37-5 | Do the Stings split (Meiotic Division)? | No split: 4 Stings throughout, and 2 still after a Sting's turn with two dead. Neither data reading predicts this; the engine, which does not run it, matches |
| E37-7 | The Harbinger's opener on one ally | 717 on Sparkle |

Not tested here (the node is banked): R37-1 / R37-2 (the Rebel died before its charge resolved; no Aha Instant used), A37-1 (the
Gryphon's Archers never attacked before it died), C37-1 to C37-4 (Corrosion), KE2 / RMC-EB (Energy not readable).
