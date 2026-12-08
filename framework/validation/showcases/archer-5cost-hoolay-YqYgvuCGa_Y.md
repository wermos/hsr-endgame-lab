# Showcase: Archer / Sparkle / Trailblazer (Remembrance) / Rin, 0 cycles on MoC 12 Node 1 (Hoolay), "5 cost"

Read 2026-12-07 following `framework/validation/showcase-analysis-guide.md`. Frames stay in the scratchpad. Labels used below:
"read" means a number on screen, "inferred" means worked out from other readings (the source is given). Times are video time
(m:ss, or "t (s)" = seconds in the action tables); AV is action value since the start of the current wave (a MoC wave change restarts the 150-AV cycle, EN2).

## 1. Metadata

| | |
|---|---|
| Title | "HSR Archer 5 Cost Hoolay 0 Cycle ｜ 4.6⧸4.7 MoC Side 1 (No GP⧸BP)" |
| YouTube id | YqYgvuCGa_Y (1080p60, 4:52) |
| Game version | 4.6/4.7 (title). Stage matches ours: "Survival of the Fittest (XII)", Starward Mode, 45-cycle pool (pre-battle: Remaining Cycles 45; targets "≥15 left", "≥30 left", "no downed characters", Starward "3 stars and ≥33 left", read). Wave 1 = Rocking Rebel + Decaying Shadow, wave 2 = Borisin Warhead: Hoolay (2 phases) with wolftroopers: matches `tools/nousr/data/stages/moc-1036-12-node1.json`. |
| Claim | 0 cycles on Node 1 (Hoolay), "5 cost" |
| Verified | Results (4:30-4:35): **Node 1 Cycles Used: Cycle 0, 45 Remaining Cycles** (read; Node 2 / 3 not played yet). The hourglass read 44 the whole fight (= the cycle in progress counted; it never dropped). |
| Line-up | Slot 1 Archer, 2 Sparkle, 3 Trailblazer (Remembrance, female) with Mem, 4 Rin Tohsaka (read: HUD slot numbers and the overworld party list). Verified. |
| "5 cost" | Inferred: Archer E0 + signature S1 (2) + Rin E0 + signature S1 (2) + Sparkle E0 (1); Trailblazer free; both 4-star cones (DDD, Fly Into a Pink Tomorrow). "No GP/BP": meaning not stated in the video. |
| Techniques (0:01-0:06, read banners) | Rin "Conversion Charge" (+10 Gem Energy), Trailblazer "Memories Back as Echoes" (Time Stop: enemies delayed 50% + 100% ATK Ice AoE at battle start), Sparkle "Unreliable Narrator" (+3 SP), **Archer opens with "Clairvoyance"** (200% AoE + 1 Charge). |
| Creator overlays | **None.** Every second from 0:00 to 4:31 was scanned (1 fps sheets, 2-5 fps around every action). All on-screen text is the game's: "Activate Aha Instant to dispel Rocking Rebel's Charging state", "Wolftroopers gather around Hoolay", "Phase II", "Extra Action", "Insufficient Energy" (0:43, a pressed Ultimate that was not ready). |

## 2. Team and builds (in-game Character screens, 4:35-4:51)

Only the base stat panel was opened (no "Stats Details"), and relic pieces were not hovered: no main stats or substats are
readable, only the set effects. All 24 relics are +15 (read).

| | Archer | Sparkle (buffed kit) | Trailblazer (Remembrance) | Rin Tohsaka |
|---|---|---|---|---|
| Eidolon | **E0** (6 locks) | **E0** | **E6** (all lit) | **E0** |
| Light cone | The Hell Where Ideals Burn S1 Lv80 | Dance! Dance! Dance! **S5** Lv80 | Fly Into a Pink Tomorrow **S5 Lv70/70** | Flickering Stars S1 Lv80 |
| Traces | not shown | Skill/Ult/Talent 10/10, Basic 1/6 | **not maxed**: ability nodes read 8/12, 4/12, 3/12, 2/7; Mem's two 7/7; one minor ATK node locked | Skill/Ult/Talent 10/10, Basic 1/6 |
| HP / ATK / DEF | 3,296 / 2,970 / 1,216 | 4,149 / 1,398 / 1,411 | 3,925 / 1,400 / 1,202 | 3,196 / 2,756 / 1,159 |
| SPD | **105** (= base 105: **no SPD at all**) | **169** (base 101) | **158** (base 103) | **170** (base 102) |
| CRIT Rate / DMG | 92.0% / 156.9% | 5.0% / 162.1% | 26.8% / 192.3% | 78.0% / 123.5% |
| Sets | Genius of Brilliant Stars 4 + Rutilant Arena 2 | Eagle of Twilight Line 4 + Sprightly Vonwacq 2 | World-Remaking Deliverer 4 + Amphoreus, the Eternal Land 2 | Diviner of Distant Reach 2 + Messenger Traversing Hackerspace 2 + Lushaka, the Sunken Seas 2 |

Base SPD values from `AvatarPromotionConfig` (promotion 6). Notes (inferred):
- **Archer's SPD is irrelevant here**: every one of his 9 turns came from an advance (Sparkle's Skill 50%, Mem's Support 100%,
  DDD 24%). He is built 100% for damage (92% CRIT Rate before team buffs).
- **Lushaka on Rin (slot 4) gives Archer (slot 1) +12% ATK.** Rin is a pure SP battery here (see 3.3).
- **Amphoreus 2pc on the Trailblazer: +8% of base SPD to all allies while Mem is out.** In-battle next-turn AVs match base SPD +8%
  of base: Archer 113.4 -> 88.2 AV (read 89), Sparkle 177.1 -> 56.5 (read 57), Trailblazer 166.2 -> 60.2 (read 60), Mem 140.4 -> 71.2 (read 72).
- **Trailblazer E1** gives Mem's Support target +10% CRIT Rate: Archer 92% + 10% = **102%: every Archer hit under Mem's Support is a
  guaranteed crit** (every one read was a CRIT Hit).
- The user owns this exact team: Archer **E1** (better: +2 SP after 3 Skills in a turn), Rin E0, buffed Sparkle, Trailblazer E6 on
  Fly Into a Pink Tomorrow S5.

## 3. Action log

### 3.1 Battle start (0:09-0:10), read
- SP 6 (3 + Sparkle's Technique). Trailblazer's Technique AoE (35,245 crit on the Rebel) is a teammate attack, so **Archer's
  Follow-Up (31,720 crit) fires at AV 0: SP 7.**
- **Opening order (0:10): Sparkle 36, Rebel 44 (+extra-action marker), Trailblazer 45, Rin 53, Shadow 67, Archer 96.** Every number
  checks with the data (inferred, ceil): Sparkle 59.2 x 0.6 (Vonwacq 40%); Trailblazer 63.3 x 0.7 (A2 30%); Rin 10000 / (170 + 20% of
  base 102 from Ladylike Poise) = 52.5; Archer 95.2; **Shadow 44.0 x 1.5 = 66.1 and Rebel 57.4 x (0.25 + 0.5) = 43.0: the Trailblazer
  Technique's 50% delay on top of each enemy's InitialDelayRatio (Shadow 1, Rebel 0.25: ID1 confirmed).**

### 3.2 Wave 1 (Rocking Rebel + Decaying Shadow). AV inferred from the Shadow's countdown (it acts at 66 and 110)

| t (s) | AV | Actor: action (target) | SP | Notes (read unless marked) |
|---|---|---|---|---|
| 11 | 36 | Sparkle: Skill -> Archer | 7 -> 6 | Archer 60 -> 13 |
| 13-15 | 44 | **Rebel: Sweep (slots 2-4) + Extra Action Performance Rehearsal (Charging)** | 6 | Sparkle -786, Trailblazer -856, Rin -873 (Rin 3,196 -> 2,323). OneMorePerTurn seen |
| 16-18 | 45 | Trailblazer: Skill "I Choose You!" (summon Mem) | 6 -> 5 | Mem enters at 72 AV; Amphoreus SPD up shown on all allies |
| 20-28 | 48 | **Archer chain 1 on the Rebel: 1 Skill**, Rin's "Freeform Tohsaka Style" joint FuA (SP <= 3), Archer FuA, **then End at 8 SP** | 5 -> 3 -> 7 -> 8 | 148,233 crit. Ending early lets Rin's turn reset Freeform |
| 29 | 53 | Rin: Basic | 8 -> 9 | Energy pushes Mem to 100%. Mem Charge (read 2026-12-09): 93% after the summon (0:21), 96% after Archer's Skill (0:25), 97% after Freeform (0:27), **98% at End** (0:28.5), 100% after Rin's Basic (0:29.5). Sparkle's Skill (36) and the Rebel's sweep (44) came before the summon (45), so their energy gave Mem no Charge; the user's Trailblazer (SPD 134, Vonwacq 40% + A2 30%) summons at ~22, before both, and reaches 100% on Archer's first chain (recording 2026-12-08 20:04, 0:28) |
| 30 | 53 | **Mem: "Lemme! Help You!" -> Archer** (Mem's Support, Archer advanced 84 -> 0) | 9 | |
| 31-55 | 53 | **Archer chain 2 on the Rebel: 5 Skills**; **Sparkle Ultimate inserted after Skill 1** (0:34-0:38, Cipher, DDD advance 24%); **Archer Ultimate inserted after Skill 3** (0:42-0:47); Freeform after Skill 5; FuA | 9 -> 7 -> **11** -> 9 -> 7 -> UBW -> 5 -> 3 -> 7 -> 8 | Enhanced Skills 292k+146k True; UBW total 795,096 |
| 56-62 | 65 | Sparkle: Skill -> Archer, **free** (Artificial Flower) | 8 -> **10** at her turn (Ult overflow refilled at a turn end) | Archer 55 -> 11 |
| 63 | 66 | Shadow: Fleeting Gilded Spikes -> Rin | 10 | Rin -934 (2,323 -> 1,389) |
| 65-77 | 75 | **Archer chain 3, switched to the Shadow: 5 Skills, no Freeform** (Rin has not had a turn since the last one) | 10 -> 8 -> 6 -> 4 -> 2 -> **0** | hits not read |
| 78-80 | 90 | Trailblazer: Basic (Rebel) -> **Archer FuA kills the Rebel** (84,789 + 42,394 True) | 0 -> 1 -> 2 | **The Rebel dies ~11 AV before its 2nd turn (101 AV = Time to Rock!).** Only 2 Rebel actions all wave |
| 81-83 | 90 | Trailblazer: Ultimate "Together, Mem!" (Mem AoE on the Shadow, 5,643 crit) | 2 | Gives Epic (Enhanced Basic) |
| 84-86 | 91 | Rin: Basic (Shadow) | 2 -> 3 | |
| 87 | 107 | Mem: Baddies! Trouble! | 3 | 3,979 crit + 462s |
| 88 | 110 | Shadow: Fleeting Punishment -> Sparkle | 3 | Sparkle -1,405 (3,363 -> 1,958) |
| 92-101 | 121 | Sparkle: Skill -> Archer, free | 3 | Order: Rin 20, Trailblazer 29, **[cycle marker]**, Shadow 34, Archer 43, Mem 57 |
| 102-114 | 121 | Archer chain 4: 1 Skill, Freeform, **End at 5 SP** | 3 -> 1 -> 5 | 150,940 crit + 75,470 True |
| 115 | 141 | Rin: Basic (Shadow) | 5 -> 6 | 6,698 crit |
| 116-118 | 150 | Trailblazer: **Enhanced Basic "Together, We Script Tomorrow!"** | 6 -> 7 | Order: **[cycle marker] directly after him**, Shadow 5. Mem to 100% |
| 119-121 | 150 | Mem: Lemme! Help You! -> Archer (to 0, ahead of the marker) | 7 | |
| 122-124 | ~150 | **Archer: 1 Skill kills the Shadow** (188,721 crit + 94,360 True) | 7 -> 5 | **Wave 1 cleared with at most 5 AV left in cycle 1** (the marker was the next entry) |

### 3.3 Wave 2 (Hoolay). Fresh 150-AV cycle; AV inferred from the Summon-the-Pack unit's countdown (acts at 0 and 96)

| t (s) | AV | Actor: action (target) | SP | Notes |
|---|---|---|---|---|
| 125-130 | 0 | **Sparkle Ultimate at the wave start**, before anyone acts | 5 -> 11 | DDD 24% on all + Eagle 25% on Sparkle: Sparkle 57 -> 29, Rin 57 -> 43, TB 60 -> 46, Mem 72 -> 55, Archer 89 -> 68 (read) |
| 131 | 0 | Summon the Pack: 1 wolftrooper (first turn at 10 = 0.15 gauge) | 11 | "Wolftroopers gather around Hoolay". **Hoolay's entry reads 57** (first frame showed 19, see 7) |
| 132-135 | 0 | **Rin Ultimate** (inserted) | 11 | Punchline 20 -> 25 |
| 136-141 | 0 | **Archer Ultimate** (inserted) | 11 | UBW total 386,728 |
| 142 | 10 | Wolftrooper: Massacre (Rin + Trailblazer) | 11 | Rin -374 (1,389 -> 1,015), TB -367. Moon Rage counter 1/6 |
| 144 | 28 | Aha's turn (no Elation character: "Let There Be Laughter") | 11 | 62,520 dmg; Punchline consumed |
| 145-147 | 30 | Sparkle: Skill -> Archer | 11 -> 10 | |
| 148-163 | 30 | **Archer chain: 5 Skills**, Freeform after Skill 4, FuA | 10 -> 8 -> 6 -> 4 -> 2 -> 6 -> 7 -> 5 | Hoolay 99% -> ~30% (phase 1) |
| 164-168 | 43 | Rin: Basic -> Archer FuA | 5 -> 6 -> 7 | |
| 169-174 | 46 | Trailblazer: Basic | 7 -> 8 | |
| 175-176 | 55 | Mem: Baddies! Trouble! | 8 | |
| 177-178 | **57** | **Hoolay turn 1: Broken Blades as Fang -> Mem; Extra Action Severed Iron as Claws -> Trailblazer (Sparkle, Mem adjacent)** | 8 | Mem -611; TB -550, Sparkle -421 (-> 1,537), Mem -458. Moon Rage 3/6. Rin untouched |
| 179-183 | 57 | Trailblazer: Ultimate (inserted) | 8 | Mem AoE; the wolftrooper is gone afterwards |
| 184-185 | 85 | Sparkle: Skill -> Archer, free | 8 | |
| 186-197 | 85 | **Archer chain: 4 Skills, Freeform, FuA, phase 1 dies -> "Phase II"** (Hoolay 100%, counter 0/6, Hoolay to 0 = acts at once) | 8 -> 6 -> 4 -> 2 -> 6 | |
| 198-207 | 85 | **Archer Ultimate at the phase change**, then Skills 5 | 6 -> 4 -> 2 | Archer exits (5 Skills) |
| 208-210 | 85 | **Mem: Lemme! Help You! -> Archer: Archer 0 acts before Hoolay 0** | 2 | |
| 211-226 | 85 | Archer: Skill (2 -> 0); **Sparkle Ultimate inserted at 0 SP**; Skills 6 -> 4 -> 2 -> 0 | 2 -> 0 -> 6 -> 0 | Hoolay 68% -> 36% |
| 227-228 | 85 | **Hoolay phase-2 turn: Fang -> Rin; Extra Action Severed Iron -> Archer (Sparkle adjacent)** | 0 | **Rin -623 (1,015 -> 392)**, Archer -547, Sparkle -422 (-> 1,115). Counter 2/6 |
| 229-231 | 86 | Rin: Basic -> Archer FuA | 0 -> 1 -> 2 | |
| 232-235 | 91 | Trailblazer: Enhanced Basic -> Archer FuA (79,801 True) | 2 -> 3 | |
| 236-238 | 96 | Summon the Pack: 2 wolftroopers (phase 2); **a wolftrooper's Massacre -> Rin + Mem** | 3 -> 4 | **Rin -374 (392 -> 18 HP)**. Counter 3/6 |
| 240-241 | 115 | Sparkle: Skill -> Archer | 4 | Order: wolftrooper 3, Hoolay 10, Mem 26, Rin 28, **[cycle marker]**, TB 37 |
| 242-270 | 115 | Archer: Skill, Freeform, 2 Skills (4 -> 2 -> 6 -> 4 -> 2), a pause at 2 SP, then **Ultimate kills Hoolay** (233,228 crit + 116,614 True) | 2 | **Wave 2 cleared at ~115 AV**, ~35 AV inside the cycle. Next enemy actions were 3 and 10 AV away, with Rin at 18 HP |

### 3.4 Summary
- **Ultimates (8 + 2 Trailblazer):** Sparkle 3 (W1 ~53 AV inside Archer's chain; W2 at the wave start; W2 ~85 AV inside Archer's chain at 0 SP);
  Archer 4 (W1 53 inside chain 2; W2 at 0 after Rin's; W2 at the phase change; the final kill); Rin 1 (W2 at 0); Trailblazer 2
  (W1 at 90 after his Basic; W2 at 57 right after Hoolay's first turn).
- **Mem:** Support 3 times, **always Archer** (W1 53, W1 150, W2 85); Baddies! Trouble! twice; it soaked Hoolay's first single-target hit.
- **Mem's Support True DMG = exactly 50% of each Archer hit** (read: 150,940 / 75,470; 188,721 / 94,360; 84,789 / 42,394;
  106,012 / 53,006). Inferred: 30% (Mem Skill level 7) + the 20% cap of Magnets and Long Chains (Archer has 220 Max Energy).
- **SP engine:** Rin's Freeform joint Follow-Up fired **6 times (+24 SP)**; Rin used only Basic ATK on her turns (+1 SP each, and
  her turn end resets Freeform); Sparkle's Ultimate +6 with the overflow banked and refilled at turn ends (8 -> 10 seen);
  4 of Sparkle's 6 Skills cost nothing (Artificial Flower, S6 confirmed). Archer cast ~30 Skills in total.
- **Archer turns:** 5 in wave 1, 4 in wave 2; all advanced. Two chains were ended by hand with SP left (8 and 5).

## 4. Overlays
None (see 1). Nothing tells us which parts the creator considered luck; section 5 is inferred.

## 5. RNG and selection

1. **Rin finished on 18 HP** (3,196 max, no sustain, no shield). She took the Rebel sweep (873), the Shadow's Spikes (934), two
   wolftrooper Massacres (374 each) and Hoolay's phase-2 Fang (623). **Hoolay's two Severed Iron blasts were centred on the
   Trailblazer and on Archer: either one centred on the Trailblazer/Mem side next to Rin in phase 2 (~440-560) would have downed
   her.** "No downed characters" is a star target, so this is the run's biggest luck. A reset would follow any Rin hit beyond these.
2. **Hoolay's first Fang went to Mem** (611), not Rin (Mem is a body with aggro on the field).
3. **Archer crits:** 102% CRIT Rate under Mem's Support (inferred, E1), so the chains after 0:30 are not luck; before that each hit
   was a 92% roll (chain 1's 148,233 and the opening Follow-Up both crit).
4. **Wave 1 ended with <= 5 AV to spare.** Any damage shortfall in the last Archer action (the Shadow also takes 10% less, Fleeting
   Veil) would have crossed the boundary and cost a cycle. Rin's crits (78%) on Freeform/Basics feed this.
5. Smaller: the Rebel's sweep side (it hit slots 2-4, as in J1, ledger 74), the Shadow's targets, the wolftrooper kind (ST1).
6. Selection: the hand-ended chains and the long pause before the final Ultimate (4:13-4:19) suggest a rehearsed route; nothing in
   the video shows how many resets.

## 6. Lessons (for the user's Archer E1 / Sparkle / Trailblazer E6 / Rin, and for the engine)

1. **Field the Trailblazer, open with her Technique (the user used Robin).** Its 50% delay on both wave-1 enemies moved the Rebel's
   first turn from ~14 to 44 AV and its second (Time to Rock!) from ~72 to ~101 AV (read 44 / 67 at 0:10). With that margin the
   team killed the Rebel at ~90 AV; the user's clears had to beat ~72 AV. Technique order: Rin, Trailblazer, Sparkle, then Archer opens.
2. **Archer is SPD-free and lives on advances.** Sparkle's Skill always on Archer; Mem's Support always on Archer (100% advance +
   50% True DMG + guaranteed crits). The run never let Archer take a natural turn.
3. **End Archer's chain early when Freeform is spent and Rin's turn is close** (t = 28 s at 8 SP, t = 114 s at 5 SP): Rin's Basic then
   resets Freeform, refills SP and often pushes Mem to 100%, so Archer is back within ~0-5 AV with a fresh +4.
4. **Rin = Basic ATK only, Ultimate once (wave 2 opener).** No Enhanced Skill all fight: her value is Freeform (+4 SP, 6 times),
   +1 SP per turn and the Lushaka ATK. Ledger 80's policy question (Rin Basic vs Enhanced Skill) gets the same answer here.
5. **Ultimates go inside Archer's chain** when SP is low (Sparkle's at 7 and at 0 SP) and **at wave/phase starts** (Sparkle at the
   wave-2 start; Archer + Rin at wave-2 AV 0; Archer at Hoolay's phase change). Sparkle's wave-2 Ultimate also gave the team a 24%
   advance before any enemy acted.
6. **Kill the Rebel first, with spare damage:** chains 1-2 on the Rebel, then switch to the Shadow. The Trailblazer's Basic at 90 AV
   (Archer's Follow-Up) took the last 3% of the Rebel.
7. **Surviving Hoolay with no sustain = not letting him act much:** Hoolay acted twice in ~115 AV (57 AV and his phase-change turn
   at 85). Phase 1 went from 99% to 0 in two Archer turns. Moon Rage was never close (3/6 at the phase change, 3/6 at the end).

### Engine checks from this video (IDs in `framework/validation/assumptions.md` / `tools/nousr/docs/in-game-checks.md`)
- **EN2 confirmed:** wave 2 started a fresh cycle (marker unchanged at 44; wave 1 ended at ~150, wave 2 at ~115, total 0 used).
- **ID1 confirmed in wave 1:** Rebel 0.25 and Shadow 1 gauges, plus the Technique's 50% (0:10). Summoned wolftrooper's first turn at
  0.15 gauge (10 AV, read).
- **OneMorePerTurn (EA):** every Rebel and Hoolay turn was two actions (3 turns, "Extra Action" banner each time).
- **MR1:** the on-screen Moon Rage counter counted the wolftrooper's attacks and Hoolay's two actions, and reset at the phase change.
- **ST2:** two wolftroopers at the Pack's phase-2 turn (96 AV).
- **Phase change:** Hoolay to 0 at Phase II, but an ally advanced to 0 by Mem's Support at the same moment acted first.
- **S6 (Artificial Flower):** 4 free Sparkle Skills. Buffed Sparkle's banked overflow refill at a turn end seen (8 -> 10).
- **Rin's Ladylike Poise is +20% of base SPD** (opening 53 AV); Amphoreus' +8% is of base SPD too (see 2).
- Rin's Freeform: once per Rin turn, reset by her turn end (chain 3 had none, read).

## 7. Comparison with our sim and the user's runs (ledger 68 / 74 / 80)
- The user's Robin runs reached wave 2 in cycle 1, then Hoolay acted first with Fang + Extra Action and downed Rin. **Here Hoolay's
  first turn came at wave-2 AV 57** (read 57 from 2:08.75 on; his first action at 2:57, when the Pack countdown read 39 = 96 - 57):
  that is 1.5 gauges (37.9 x 1.5 = 56.8), not the 1.0 (37.9) of ID1. **Inferred: the Trailblazer Technique's 50% delay also hit
  Hoolay at the wave-2 start** (he is the overworld enemy the Time Stop caught); the 19 read on the first wave-2 frame is unexplained.
  If true, this alone removes the hit that downed Rin in J1.
- The sim's Archer / Rin / Sparkle / Fu Xuan clears in 3 Cycles Used (483.9 AV); this line-up does each wave inside one 150-AV
  cycle. The sim has no Trailblazer (Remembrance) kit yet (being written); a sim of this team should reproduce: Rebel dead by ~90 AV,
  wave 1 at ~150, wave 2 at ~115, Hoolay acting twice.
- Policies the sim would need: Archer's hand "End" when Freeform is spent and Rin is next; Rin Basic-only; Ultimates inside the chain
  at low SP and at the wave start (before enemies act).
- Prediction candidates for the ledger: (a) with the Trailblazer Technique, Rebel 44 / Shadow 67 on the opening order bar;
  (b) at the wave-2 start Hoolay reads 57 (Technique) vs 38 (no Technique); (c) Mem's Support True DMG = 50% of Archer's hit.

## 8. Open questions
1. **Why Hoolay reads 57 in wave 2** (Technique delay on later waves, or something else); why the first frame read 19. A short
   user recording of a wave-2 start with and without the Trailblazer Technique settles it.
2. The Trailblazer's ability levels: which icon is which (8/12, 4/12, 3/12, 2/7 read); a maxed Trailblazer (max traces rule) is stronger.
3. Relic main stats / substats (not shown): only the stat panel is known.
4. Mem's Support: 50% read; the split (30% + 20%) is inferred, not read from game text (the datamine text for "Lemme! Help You!" was
   not found by `kit-text.mjs`).
5. The number of resets behind this run (not shown).
