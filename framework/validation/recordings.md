# Recordings registry (AGENTS.md V7)

One row per recording any record cites: what it was used for, so anyone can tell an in-sample check from a held-out one.
**V7 (user, 2026-12-19):** score a recording before learning from it, and a fix is validated only by a recording it was not
fitted on. Recordings are split whole, never into parts (hits of one recording are a consistency check, not validation).

**Columns.** *Id*: as the ledger writes it (clock time of the file, a session name or `rec-hhmm`). *File here*: where the video is
now (`PC (Videos)` = the user's Videos folder, `PC (Videos/NVIDIA)` = its NVIDIA captures, `external SSD (moved 2026-12-14)`;
creator showcases are online). *Held-out result*: the engine's number on it before any fix fitted on it (ledger row L, or
"none recorded"). *Fed*: ledger rows (L) and assumption ids of fixes or rules fitted on it. *Anchors on it*: anchor files
(`anchors/`) and what they are in-sample for. *Validates*: fixes fitted on OTHER recordings that it agrees (+) or disagrees (-) with.

**Retro.** Recordings before 2026-12-19 were mostly decoded and fitted in one pass, so their held-out result is "none recorded"
unless a ledger row shows the engine was scored on them before a fix from them (then that row is cited).

**How "validated" is judged** (section "Fixes and their status"): a ledger row or decode shows a recording the fix did not use
agreeing with the fixed behaviour, read after the fix was settled. A recording checked in the same pass that chose the fix counts
as fitted on ("same-pass support"). Sibling attempts of one session (same gear, same day) are listed but weigh little.

| Id | File here | Date | Mode / node | Team | Held-out result (engine scored before any fix from it) | Fed (ledger rows / assumption ids of fixes fitted on it) | Anchors on it (in-sample for: ...) | Validates (fixes from OTHER recordings it agrees / disagrees with) |
|---|---|---|---|---|---|---|---|---|
| `07.00.59.09` | external SSD (moved 2026-12-14) | 2026-12-04 | MoC 1036 (node not recorded) | The Herta team | L1: Enhanced Skill total 175,297 vs 175,300 (+); per-hit placement wrong (found L60) | L60 (bonus on the final hit) | none | none |
| `07.16.23.11` | external SSD (moved 2026-12-14) | 2026-12-04 | MoC 1036 n3, wave-1 opening | Phainon / Dan Heng PT / Sunday / Sparkle | L10 per-action damage (+); L14 P10 / P11 (+) except the Souldragon (-); L9 Coreflame while transformed (-) | L9, L14, L90 / L93 (Souldragon acts with Phainon as Bondmate; E1 kill speed-up), L124 (via L14), L176 (PH-SD), DH-IG2 (held Sunday fix) | none | none |
| `20.39.02.15` (Session A) | external SSD (moved 2026-12-14) | 2026-12-04 | character screens | 19 characters | L15: P7 / P8 written first, all 19 match (+) | predictor display fix (32-bit float truncation) | `screen-*` x6 (in-sample for the display fix only) | + L8 truncation rule (from the P1-P4 screens) |
| `20.54.45.18` (Session B) | external SSD (moved 2026-12-14) | 2026-12-04 | MoC 1036 n1 | Archer / Rin / Sparkle / Fu Xuan | L19 P5 (+) except AR2 (-); L20 tie order (-) | L19 (AR2), L20 (EN1, then L23) | none (L108) | + EN2 (L43, fix from `21.56.14.24`); + L119 FX-R1 / FX-IG1 half (recheck 2026-12-13) |
| `21.00.16.19` | external SSD (moved 2026-12-14) | 2026-12-04 | MoC 1036 n3, wave-1 opening | Phainon team | L17 PH4 +1 (+), AoE counter +0 vs model +1 (-, PH4b open); L18 P12 half (+) | L90 / L93 | none | none |
| `21.33.18.21` (Session D) | external SSD (moved 2026-12-14) | 2026-12-04 | MoC 1036 | The Herta team | L21 P13 (+); L22 hit multiples: total (+), placement (-, L60) | L60, L90 (TH-C as built) | none | none |
| `21.42.46.22` (Session F) | external SSD (moved 2026-12-14) | 2026-12-04 | MoC 1036 (Robin's Ultimate test) | Archer / Rin / Sparkle / Robin | L23: sim tie rule (-) | L23 (EN1) | none | none |
| `21.51.01.23` | external SSD (moved 2026-12-14) | 2026-12-04 | MoC 1036 n3 | Phainon team | L24 P12 / PH1 (+) | L90 / L93 | none | none |
| `21.56.14.24` (Session E) | external SSD (moved 2026-12-14) | 2026-12-04 | MoC 1036 n2 | Sparxie / Yao Guang / Pearl / SW LV.999 | L25-L30: P6, P14 model, P15, SX1 (+), SW3 (-); L32 clear cycle (+, an artefact per L41) | L27, L28 (SW3), L41 / L42 (EN2, Cycles Used), L45 (fatal damage leaves the field), L154 (no engine change) | `moc1036-n2-elation-clear`, `-wave1-av` (in-sample for EN2, L45) | + L148 (box at the wave-2 entry, L154); L102: EB #1 -0.6% (+), EB #2 -12% (-); - O2 / O4 open (Pearl Basic +22%, Aha Instant +31%) |
| `06.23.45.29` | PC (Videos) | 2026-12-05 | AS n2 (Guide) | Archer / Rin / Sparkle / Hyacine | L46: sim 2,857 vs 3,293 (-13%) before the Guide was modelled from it | L46, L47, L48, L106 (targeting, AS12), L158 (Tengoku restart), L159 (wearer only) | `as3022-n2-archer-hyacine-points` (in-sample for L106 / AS12) | + L214 in part (wipe -> 3,029 vs 3,293, -8.0%, inside +-10%) |
| `06.42.19.30` | external SSD (moved 2026-12-14) | 2026-12-05 | MoC 1036 n3 (full) | Phainon team | L44: sim NouSR 8 vs game 10 (-) | L48 (Judge AI), L84 (carry-over chosen on it), L89 (TL1), L90 / L93, L94 (Break 3,305), L122 (Pheasants) | `moc1036-n3-phainon-clear` (with the unrecorded first run; in-sample for L84, L94, L122; known failure L181) | - L176 at run level (sim 9 vs 10 / 11, L181) |
| I1 `2026.12.06 - 18.33.17.40` | PC (Videos) | 2026-12-06 | PF 2028 n1 | Sparxie / Yao Guang / Pearl / SW LV.999 | P29 40,000 (+); L67 clear ~290-300 AV vs sim 356.8 (-) | L67, L73 (SW3), L117, L144 (probe), L148, L195; L101 (same pass) | `pf2028-n1-elation-clear`, `-clear-av` (in-sample for L117, L148, L195) | + L75 (K3's Pearl proc: 395.1 -> 309.0 AV, cycle 3 = game); - L177 PF-T1 (hits on a dying Furbo, 0:42) |
| J1 practice `20.19.20.44` | PC (Videos) | 2026-12-06 | MoC 1036 n1 | Archer / Rin / Sparkle / Robin | L68: sim no downs vs Rin downed (-) | L72 (death-risk tool) | none | none |
| J1 attempt 2 `01.11.22.49` | external SSD (moved 2026-12-14) | 2026-12-07 | MoC 1036 n1 | Archer / Robin / Sparkle / Rin | L74 enemy hits within 1 HP (+), enemy actions 8 vs 3 (-); L80 Archer per hit within 0.05% (+), Shadow -10% (-) | L80 (advance at 0), L81 (OneMorePerTurn, Fleeting Veil) | none | none |
| K3 `2026.12.07 - 01.17.24.50` | PC (Videos) | 2026-12-07 | AS n1 (Conductor) | Sparxie / Yao Guang / Pearl / SW LV.999 | P37 3,805 vs 3,747 (+1.5%); L75 Pearl proc 1.62x (-) | L75, L77 / L81 (rangers), L86 (tally), L92 (phase toughness), L114 (Aha Instant ruling) | `as3022-n1-elation-points` (game value from the 2026-12-05 screenshot, same 3,747; in-sample for L75, L86, L92) | L102 in part (3,741 -> 3,752 vs 3,747); L105 consistent (anchor unchanged) |
| J3 `2026.12.07 - 01.44.18.52` | external SSD (moved 2026-12-14) | 2026-12-07 | MoC 1036 n3 (+ n2 results screen, J2) | The Herta / Anaxa / Tribbie / Dan Heng PT | L76: P34 10 = game 10 (+); the enemy-actions sim 1 cycle early (-) | L79, L81, L82 / L84, L89, L94, L149, L155, L156 (proposal); L123 / L133 / L138 / L142 (no change) | `moc1036-n3-herta-dhpt-clear`, `-wave1-cycle` (in-sample for L84, L94, L149, L155) | + L122 (PS1: 655 / 280 at 319 s); L213: wave 1 cycle 4 = game (+), clear 12 -> 13 vs 11 (-) |
| KC3 `2026.12.07 - 23.48.25.01` | PC (Videos) | 2026-12-07 | AS n1 | Elation team | L98: no Talent hit = engine default (+); SW4 (-); Conductor 0.857x (-) | L102 (SW4), L105 (Steadfast) | none | + L104 (data: 34 / box / 34 / box / 32 order) |
| H1 / H2 `2026.12.07 - 23.58.06.02` | PC (Videos) | 2026-12-07 | PF 2028 n2 | Robin or Anaxa / The Herta / Hyacine / Tribbie | L99: TH-B, TH-C as built (+); DP1 (-) | L101 (DP1) | none | + L60 (Hear Me Out hit by hit, finals 1048% / 544%) |
| 3-cost showcase `djqppnFHhac` | online (YouTube; local copy deleted) | read 2026-12-08 | MoC 1036 n1 | Archer / RMC team (creator) | none recorded (not anchored, L109) | L100 E2 (SP carry over), L136 (Laughter 21,924) | none | none |
| 5-cost showcase `YqYgvuCGa_Y` | online (YouTube; local copy deleted) | read 2026-12-08 | MoC 1036 n1 | Archer / RMC team (creator) | none recorded | L100 E1 (one of three creator videos), L136 (62,520), P46 play order | `showcase-archer-5cost-clear` (gap: EV no clear) | none |
| 6-cost showcase `Kmh-lVAP9SA` | online (YouTube; local copy deleted) | read 2026-12-08 | MoC 1036 n1 | Archer / RMC team (creator) | none recorded | L100 E1 (one of three creator videos), L136 (15,740), EL-W1 (Aha keeps its gauge) | `showcase-archer-6cost-clear`, `-wave1-av` (in-sample for EL-W1) | none |
| Yabuli showcase `eqjwj4MGFIU` | online (YouTube; local copy deleted) | read 2026-12-08 | MoC 1036 n2 | Elation team (creator) | L109: sim cycle 4 vs game cycle 1 (-); L118 exact builds explain none | none | `showcase-elation-yabuli-clear` (nothing fitted on it) | none |
| `20.04.39.08` | external SSD (moved 2026-12-14) | 2026-12-08 | MoC 1036 n1 (to the first down) | Archer / Rin / Sparkle / RMC | L127: enemy hits within 1 HP, RMC Technique 1,878 = 1,878.4, Moon Rage countdown 96 (+); L128 Pack timer, Aha turn (-); L158 TG1 x1.6217 vs x1.6197 (+) | L135, L136 (Laughter 18,551) | none | + L100 E1 (Moon Rage half), + L100 E4 (Technique hit size), + L81 (hit sizes) |
| `01.37.54` | external SSD (moved 2026-12-14) | 2026-12-09 | MoC 1036 n1 | Archer team | none recorded | L159 (no Ultimate restart seen) | none | none |
| `07.44.58` (attempt 1) | external SSD (moved 2026-12-14) | 2026-12-09 | MoC 1036 n1 (P46) | Archer / Rin / Sparkle / RMC | none recorded (L146 timeline only) | L146 (play rules) | none | none |
| `07.50.05` (attempt 2) | external SSD (moved 2026-12-14) | 2026-12-09 | MoC 1036 n1 (P46) | Archer / Rin / Sparkle / RMC | L146: wave 1 = sim turn for turn (+) | L146 (what-if, no fix) | none | none |
| rec-0755 (attempt 3) | external SSD (moved 2026-12-14) | 2026-12-09 | MoC 1036 n1 (P46) | Archer / Rin / Sparkle / RMC | none recorded; Mem's Charge 57-58% vs 67 open | FV2 -> L162 (Imprisonment) | none | none |
| rec-0824 (attempt 4) | external SSD (moved 2026-12-14) | 2026-12-09 | MoC 1036 n1 (P46) | Archer / Rin / Sparkle / RMC | L147: decode only; Rin's Ultimate ratio 3.334 = kit (+) | none | none | L159 reference pop (supporting) |
| `01.38.28.12` | external SSD (moved 2026-12-14) | 2026-12-10 | MoC 1036 n1 (first banking attempt) | Archer / Rin / Sparkle / RMC | MR3: engine's rage loop started at Barrenness (-) (read 2026-12-13) | L175 (MR3) | none | none |
| `23.49.45` | PC (Videos/NVIDIA) | 2026-12-12 | PF 2028 n1 | Archer / Rin / Sparkle / Robin | L163: EV 31,480 vs 27,760; game at seed rank 119 / 200 (+ inside spread) | none | none | none |
| `23.55.39` | PC (Videos/NVIDIA) | 2026-12-12 | PF 2028 n2 | The Herta / Anaxa / Tribbie / Dan Heng PT | L164: clip play 25,800 = 25,800 (+); wave 1 ~113 vs 158.7 AV (-) | L170 (War Armor), L179, L180 (WA-D), L190; L165 checks | none | none |
| `00.03.48` | PC (Videos/NVIDIA) | 2026-12-13 | PF 2028 n3 | Sparxie / Yao Guang / Pearl / SW LV.999 | L166: EV 39,400 not cleared vs 40,000; banners inside seeds to cycle 3 (+), then (-) | L172, L173, L174; L165 (PF5) | none | + L148 (box at wave-2 / 3 entries, L165) |
| rec-1825 | PC (Videos/NVIDIA) | 2026-12-13 | MoC 1036 n3 | Phainon / Dan Heng PT / Sunday / Sparkle | L201: EV 7 = game 7 (+) | none (Pheasant kills open) | none | + L176 (+0 from Dan Heng PT's Ultimate); + Sparkle SP model; PH-H leans 106 (L116) |
| rec-2038 | PC (Videos/NVIDIA) | 2026-12-13 | MoC 1036 n3 | The Herta / Anaxa / Tribbie / Dan Heng PT | L202: EV 9 = game 9 on 927ac78 (+) | L191 (AN-R2), L184 (Strong Reverberation delay kept) | none | + L149 (EV 9 with implants; implant on screen); - L156 proposal (lock-on SPD +50% seen) |
| rec-2104 | external SSD (moved 2026-12-14) | 2026-12-13 | MoC 1036 n1 (0 Cycles Used) | Archer / Rin / Sparkle / RMC | L200: n1_video replay clears in 0 Cycles Used (+); RMC order / 2nd Ultimate (-) | none (gaps open) | none | none |
| rec-0933 | PC (Videos/NVIDIA) | 2026-12-14 | PF 2028 n1 | Herta / The Herta / Tribbie / Dan Heng PT | L203: 25,760 vs 25,800 (-0.16%) (+); Herta's Follow-Up loops (-, HE1) | none (L205 / L206: no kit change) | `pf2028-n1-herta-herta-dhpt-points` (held out: nothing fitted on it) | + L186 BKS1 (data fix); RV-PF one sample; L170 in part (War Armor self-hit in the counter) |
| rec-0023 | PC (Videos/NVIDIA) | 2026-12-18 | AS n3 (Silver Knight) | Phainon / Dan Heng PT / Sunday / Sparkle | L210: P55 sim 3,392 vs 3,249 (+4.4%) (-) | L211, L213 (ID2 refuted), L215; PH-E | `as3022-n3-*` x13 (in-sample for L211, L213, L215) | + L105 (Knight : statue 0.5500), + L124 (PH-SD2), + L176, + L116 PH-H (141 AV) |
| rec-0030 | PC (Videos/NVIDIA) | 2026-12-18 | AS n2 (Guide), lost 1,944 | The Herta / Anaxa / Tribbie / Hyacine | L210: the sim ran neither the entry hit nor Skill06 (-) | L214 (gauge, Skill06, AS14), EP2 | none | + L191 (AN-R2, L210); kit checks AN-C1 / AN-C4 / TB-C2 (+) |
| rec-0041 | PC (Videos/NVIDIA) | 2026-12-18 | AS n2 (Guide), 3,247 | The Herta / Anaxa / Tribbie / Hyacine | L210: sim 2,980 vs 3,247 (-8.2%), clear 1,019 vs 753 AV (-) | L212, L214 (Glass Ball, gauge, AS14); AS9 support | `as3022-n2-herta-anaxa-points` (in-sample for L214) | + L105 (Tribbie's Basic 0.86 / 1.09 with Steadfast), + L191, + L149 (AN-IMP) |
| rec-0151 | PC (Videos/NVIDIA) | 2026-12-20 | PF 2028 n2, 33,840 | Archer / Rin / Sparkle / Trailblazer (Remembrance) | L223: EV 37,520; game at seed rank 81 / 200 (+ inside 5-95%) | L224 (Safeguard / Eulogy in the Truce, same pass; SFG1) | none | + L224 level 85 (PF-T2, the rec-0933 reading of L219: 21 Truce hits to the unit) |
| rec-2346 | PC (Videos/NVIDIA) | 2026-12-24 | MoC 1037 n1, 1 Cycle Used (first attempt, banked) | Archer / Rin / Sparkle / Trailblazer (Remembrance), Archer as Nemesis | L231: EV game 1, 52% within 1 per attempt (+); MT1 237,985 a hit (+); H37-5 no split (engine does not run it: consistent) | none | none | + MT1-MT3 and H37-1 as built (data reads, L207); H37-5: neither data reading |

Not recordings, but cited as game results: the first MoC 1036 n3 Phainon run (results "10", L36; part of
`moc1036-n3-phainon-clear`), the AS score screenshots of 2026-12-05 (L35; AS n1 3,747 is `as3022-n1-elation-points`), and the
MoC 1036 n1 banking attempts of 2026-12-10 (L162, seen, not recorded).

## Fixes and their status

Engine or kit fixes in ledger rows 100-215 fitted on a recording (data fixes no recording fed are left out; the few a recording
later checked are listed below the table).

| Ledger row | Fix | Fitted on | Validated by (another recording) | Status |
|---|---|---|---|---|
| L100 E1 | BattleEvent `Speed` not level-scaled (Pack, Moon Rage countdown 105) | three creator videos (Pack turns) | `20.04.39.08`: countdown 96 (L127) | validated |
| L100 E2 / E3 | Circuit Connection ends at the wave; Dance! advances memosprites | 3-cost showcase, data | none | fitted, not validated |
| L100 E4 | RMC's Technique hit at each MoC wave | creator videos, data | `20.04.39.08`: 1,878 = 1,878.4 (L127) | validated |
| L101 | PF death passives read unscaled Max HP (DP1) | H1 / H2 | I1 Candle Flame 4,202 (same pass) | fitted, not validated |
| L102 | SW4: Hidden MMR factor on every hit of the Enhanced Basic | KC3 | partial: K3 total 3,752 vs 3,747; `21.56.14.24` EB #1 -0.6% but EB #2 -12% | fitted, not validated |
| L105 | Steadfast Safeguard = 50% DMG reduction | KC3 (0.857) | rec-0023 Knight : statue 0.5500 = game (L215); rec-0041 Tribbie's Basic (L214) | validated |
| L106 | AS n2 targeting on the left Arm; lent Weakness at RES 0 (AS12) | `06.23.45.29` | none (rec-0041 O6 Arm hits unsettled) | fitted, not validated |
| L117 | Concordant Truce's turn by Participant ID (priority 149) | I1, data | none | fitted, not validated |
| L122 | Pheasants: one shared Resonance, Graze +120% per other | `06.42.19.30`, data | J3 PS1: 655 / 280 at 319 s (recheck 2026-12-13) | validated |
| L124 | an enhanced Souldragon turn gives Phainon no Coreflame | `07.16.23.11` (via L14), data | rec-0023 PH-SD2 +0 (L210) | validated |
| L135 | Moon Rage sets Summon the Pack's turn to countdown + 0.1 | `20.04.39.08`, data | none | fitted, not validated |
| L136 | "Let There Be Laughter" for every team (level 95) | `20.04.39.08`; 3 / 5 / 6-cost showcases used to reject level 80 | same pass only | fitted, not validated |
| L136 | Aha keeps its gauge at a MoC wave change (EL-W1) | 6-cost showcase | none (`21.56.14.24`: not settled, L154) | fitted, not validated |
| L148 | SW LV.999's Technique box at every wave entry | I1, kit text, config | `21.56.14.24` (L154); `00.03.48` (L165) | validated |
| L149 | Anaxa's implants remove toughness for every attacker | J3 (93.5 s break) | rec-2038 EV 9 = game 9 (L202); rec-0041 AN-IMP | validated |
| L155 | a dispelling phase change removes Anaxa's implants | J3 (425 s) | none | fitted, not validated |
| L156 | Judge's lock-on SPD +50% to 0 (recommended, not built) | J3 (no turn in 41 AV) | rec-2038: "Increases SPD by 50%" seen (L202) | contradicted |
| L158 | Tengoku's count restarts at an inserted follow-up | `06.23.45.29` | none | fitted, not validated |
| L159 | Tengoku counts only the wearer's own Skill Points | `06.23.45.29`, config | rec-0824 pop used as the reference, not a test | fitted, not validated |
| L162 | Decaying Shadow's Imprisonment of allies (drawn runs) | rec-0755 (FV2), unrecorded 2026-12-10 attempt, data | none | fitted, not validated |
| L170 | Furiae War Armor (layers, Energy, self-hit) | `23.55.39`, data | partial: rec-0933 counter has the 22,761 self-hit; I1 destroy banner (L195) | fitted, not validated |
| L172 | Illwish Lotus "Fatal Mockery" | `00.03.48`, data | none | fitted, not validated |
| L173 | Illwish Archlotus "Laughter's End" | `00.03.48`, data | none | fitted, not validated |
| L174 | Autonomous Wand "Magic of Smiles" | `00.03.48`, data | none | fitted, not validated |
| L175 | Hoolay's first Moon Rage action by phase (MR3) | `01.38.28.12`, data | none | fitted, not validated |
| L176 | Phainon's Talent by the teammate skill's target selection (PH-SD) | `07.16.23.11`, data | rec-1825 (L201); rec-0023 (L210); run level: `06.42.19.30` clear disagrees (L181) | validated |
| L179 | "Living Eternal Flame" killer buff | `23.55.39`, data | none | fitted, not validated |
| L180 | War Armor's last layer pays Energy on a killing attack (WA-D) | `23.55.39`, data | none | fitted, not validated |
| L184 | Strong Reverberation / Freeze on allies (drawn runs) | rec-2038, J3 (L142), data | partial: rec-0933 one Envoy lock sample (RV-PF) | fitted, not validated |
| L190 | The Herta's hit counts include enemies her action defeats | `23.55.39` (Energy gap), data | none; the same clip now overshoots (27,560 vs 25,800) | fitted, not validated |
| L191 | Anaxa's Technique implants the leader's Type (AN-R2) | rec-2038 | rec-0030 / rec-0041 (L210) | validated |
| L195 | Sparxie's Technique hit; SW box damage at each wave | I1 | none (I1 wave-3 box +179%, O8) | fitted, not validated |
| L211 | Knight's per-turn Extra Action; statue Weakness by place; taunt; own Shields | rec-0023 | none | fitted, not validated |
| L213 | an enemy's next turn follows its turn's last action (ID2 refuted) | rec-0023 (two turns) | partial: J3 wave 1 now cycle 4 = game; J3 clear 12 -> 13 vs 11 | fitted, not validated |
| L214 | Guide: Atrophy fixed DMG, gauge, Fragrance entry, Death Rattle end | rec-0030 / rec-0041 | partial: `06.23.45.29` from a wipe to -8.0% (inside +-10%) | fitted, not validated |
| L214 | Tribbie's battle Max HP with Glass Ball with Wings | rec-0041 (entry 11,957) | sibling rec-0030 floor -9,585 fits (same decode) | fitted, not validated |
| L214 | survival-aware play, Starward default (AS14) | rec-0030 / rec-0041 | none | fitted, not validated |
| L215 | statues' set-Weakness RES down not counted twice | rec-0023 (60 fps hits) | partial: AS12's RES-0 reading (`06.23.45.29`) kept the same rule | fitted, not validated |
| L220 | Tenacious Resolve counts applied Weaknesses (data `ByHasStanceWeak`) | rec-0041 / rec-0030 (13 hits, ledger 216) | none yet (any Node 2 recording with Anaxa) | fitted, not validated |
| L221 | Sparkle's Skill share leaves out Convert-type CRIT DMG (Mem's buff; data `CriticalDamageConvert`) | rec-2104 / rec-0755 / rec-0824 (ledger 218) | partial: J1 attempt 2 with Robin (L80) unaffected | fitted, not validated |
| L221 | Break DMG x0.9 (dealt before the broken state lifts `MonsterAllDamageReduce`) | rec-2038 (two hits, ledger 219) | none | fitted, not validated |
| L221 | Truce hits gated by War Armor / Book-Smart, a Truce attack takes a layer, War Armor's self-hit fixed damage (data) | rec-0933 (ledger 217) | none | fitted, not validated |
| L221 | Truce takes Tribbie's Zone and Woe's Whisper (registered enemy debuffs; level kept 80, PF-T2) | rec-0933 (Zone: x1.2 of x1.3135) | partial: I1 A5 (L67) +0.5% at level 80 with Woe's Whisper | fitted, not validated |
| L224 | Truce attacker level = the stage's (85; PF-T2) | rec-0933 (reading, L219) | rec-0151 (21 hits within one unit, held-out); against: I1 A5 (L67, not re-read) | validated |
| L224 | Truce cut by an unbroken Safeguard, +0.5 broken; takes Entomon Eulogy layers (data: GlobalModifier_Monster.json, Monster_SW_Boss_00) | rec-0151 (same pass) | none | fitted, not validated |

Count: 44 rows, 10 validated, 33 fitted, not validated, 1 contradicted (a proposal, not built).

Data fixes (not fitted on a recording) that a recording later checked: L104 kill-continuation segments (+ KC3), L116 Phainon's
countdown at BaseSpeed 106 (+ rec-0023 141 AV; rec-1825 leans), L119 Fu Xuan's restore timing (+ `20.54.45.18`), L186 Book-Smart
(+ rec-0933, L203), L177 Truce hits only on enemies above 0 HP (- I1 0:42, IN-GAME CHECK PF-T1).

## Hit-by-hit pricing, 2026-12-19 (ledgers 216-219)

Every readable recorded hit of rec-0041 / rec-0030, rec-0933, rec-2104 / rec-0755 / rec-0824 and rec-2038 priced on NouSR e36697a,
each tagged in-sample or held-out (reports in `.work/runs-out/price-hits/`, local). Held-out hits within 1%: AS Node 2 0 of 26
(Tenacious Resolve counts applied Weaknesses; one Arm at RES 20%), PF Node 1 9 of 20 (Concordant Truce x1.31; War Armor and
Book-Smart gate Truce hits), MoC 1036 Node 1 11 of 14 (Sparkle's Skill share with Mem's buff), MoC 1036 Node 3 35 of 43 (slot order /
Lushaka; Break DMG x0.9; phase-2 Judge x10/9). Fixes from these are fitted on these recordings: each needs another recording (V7).
Contradicted by held-out hits: AS9 as built (216), AS12 with both Arms broken (216), BKS3 (217), WA-T1 / WA-T2 (217), the engine's
"Break DMG at x1.0" reading (219). Supported: Fleeting Veil, Tengoku's duration, RMC's Technique, Eternal Calculus stacks (218),
ledger 149 implants count for toughness (219), the Ashblazing stack rules (217).
