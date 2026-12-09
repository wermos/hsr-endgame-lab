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
