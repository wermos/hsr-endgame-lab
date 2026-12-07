# Showcase: Archer E0 / Sparkle E0 / Trailblazer (Remembrance) E6 / Rin E0, "3 cost", 0 cycles on MoC 12 Node 1 (Hoolay)

Video: "MoC Hoolay 0 cycle F2P | E0 Archer Team 3 Cost | HSR 4.6" (YouTube id `djqppnFHhac`; `videos/`, git-ignored). 720p60,
4:53. Frames stayed in the scratchpad. "Read" = a number on screen; "inferred" = worked out (the source is given). Times are video
times (m:ss.s). AV = action value from the start of the wave, worked out from the action-order numbers on the bar.

## 1. Metadata

- **Title claim:** E0 Archer team, "3 cost", F2P, 0 cycles, MoC 12 Node 1 (Hoolay), game 4.6 (title; the UI shows no version).
- **Stage (read):** Starward Mode, "Survival of the Fittest (XII)", Node 1, period buff "Memory Turbulence" (Ultimates give 5
  Punchlines; Aha gets a turn at each cycle start). Wave 1: Rocking Rebel + Decaying Shadow; wave 2: Lv. 95 Borisin Warhead: Hoolay
  (2 phases) + Summon the Pack wolftroopers. This matches `tools/nousr/data/stages/moc-1036-12-node1.json` (MoC 1036; the Starward
  pool is 45 cycles).
- **Verified result (read, 4:30-4:32):** "Challenge Ended", **Node 1 "Cycles Used: Cycle 0"**, 45 Remaining Cycles, **all three stars
  plus the Starward star lit**, including "Have no downed characters". The fight runs 0:09-4:25.
- **"Remaining Cycles" convention (read):** the overworld and the battle HUD both show **44** before any cycle is used; the results
  screen then shows 45. The HUD counts the cycle in progress as spent (same as the user's clips: 43 with Node 2's cycle committed,
  ledger 68).
- **"3 cost"** (inferred from the screens): Archer E0, Rin E0 and Sparkle E0 count 1 each; every light cone is a 4-star (Fly Into a
  Pink Tomorrow is the free event cone); the Trailblazer is free. **But the account owns Castorice:** her account-wide passive saved
  the run (section 3, 4:04; section 5).

## 2. Team and builds

Line-up (read, 4:35 Team Lineup screen and the HUD): **slot 1 Archer, slot 2 Sparkle, slot 3 Trailblazer (Remembrance), slot 4 Rin.**
Techniques (read, 0:00-0:05 overworld banners): Rin "Conversion Charge", Trailblazer "Memories Back as Echoes" (Time Stop on Hoolay's
model), Sparkle "Unreliable Narrator", then **Archer "Clairvoyance" enters the battle** (Archer leads).

Character screens (read, 4:37-4:53). The creator showed only the Details tab, which lists six stats (not "Stats Details"), and never
hovered a relic, so **main stats and substats are not readable**; all twelve relics are +15.

| | Archer | Sparkle (buffed kit) | Trailblazer (Remembrance) | Rin Tohsaka |
|---|---|---|---|---|
| Eidolon | **E0** (all six locked) | **E0** | **E6** (all six lit) | **E0** |
| Light cone | Cruising in the Stellar Sea, Lv 80, **S5** (4-star) | Dance! Dance! Dance!, Lv 80, **S5** (4-star) | Fly Into a Pink Tomorrow, Lv 80, **S5** | After the Charmony Fall, Lv 80, **S5** (4-star) |
| Traces | all lit; Basic 6/6, Skill / Ult / Talent 10/10 | all lit; Skill / Ult / Talent 10/10, **Basic 2/6** | all lit (E6 levels 12/12, 7/7, 1/1) | all lit; 6/6, 10/10 |
| HP | 3,125 | 5,352 | 3,375 (3,829 in battle once Mem is out: World-Remaking 4-pc, read 0:14) | 3,800 |
| ATK | 3,025 | 1,340 | 1,947 | 2,062 |
| DEF | 1,176 | 1,010 | 1,044 | 1,459 |
| SPD | **107** | **151** | **163** | **145** |
| CRIT Rate / DMG | 90.8% / 148.9% | 13.7% / 222.3% | 24.6% / 206.5% | 27.6% / 106.0% |
| Relics (4-pc + planar) | As Navigator Isee Sees It + Tengoku@Livestream | Eagle of Twilight Line + Sprightly Vonwacq | World-Remaking Deliverer + Lushaka, the Sunken Seas | Eagle of Twilight Line + Penacony, Land of the Dreams |

Notes (inferred): Archer's 107 SPD is base 105 + ~2: no SPD boots, he acts almost only through Sparkle's and Mem's advances (section 6).
Sparkle 151 clears the Vonwacq 120 line (her first turn at 39.7 AV = 0.6 x 66.2, read 40). Lushaka (on the Trailblazer, not slot 1)
gives Archer +12% ATK; Penacony gives Archer and Sparkle (Quantum) +10% DMG.

**Versus the user's account** (`framework/relics/dist/predict.js --char <id>`, current export, current equips): Archer SPD 132 /
CRIT 93.8% / 112.0% / ATK 2,816 (E1); Sparkle SPD 170 (MoC loadout, P32); Rin SPD 143, ATK 2,864, HP 3,284; Trailblazer (8008) SPD
**128**, HP 2,983, CRIT DMG 218.8% (current equip, possibly not the MoC loadout). The user's Archer and Sparkle are faster, Rin
hits harder; the Trailblazer is 35 SPD slower, which matters for when Mem first acts (section 6, lesson 3).

## 3. Action log

SP is read bottom right (cap **11** = 5 + Archer 2 + Rin 2 + Sparkle 2, read 0:29.5). The orange mask box under the action order
holds the **Punchlines** (top) and **the AV until Aha's turn** (bottom): it falls in step with the bar (125 at wave-1 AV 46.75, 106
at AV 66.4, 33 at AV ~140; inferred from those pairs). Kill and HP readings come from the enemy bars and party portraits.

### Wave 1 (Rebel 4.09M, Shadow 3.40M; the Trailblazer's Technique delays both)

| Time | AV | Actor and action | SP | Notes (bar = relative AVs read on the action order) |
|---|---|---|---|---|
| 0:08-0:09 | 0 | Techniques land (26,737 total); **Archer follow-up** (Charge from Technique + trace) | 6→7 | Bar: Sparkle 40, TB 43, Rebel 44 (+extra-action pip), Rin 61, Shadow 67, Archer 94. Inferred: Rebel 0.25 + 0.5 delay x 57.4 = 43.1; Shadow (1 + 0.5) x 44.0 = 66.1; TB 0.7 x 61.3 = 42.9 (trace advance 30%); Rin 60.3 (SPD +20% at entry). |
| 0:10-0:12.5 | 39.7 | **Sparkle Skill → Archer** | 7→6 | Archer 54 → 4 (advance 50%) |
| 0:13-0:14 | 42.9 | **TB Skill "I Choose You!"**: Mem summoned | 6→5 | Mem joins at 77; Mem Charge 93% (read 0:14.5) |
| 0:14.5-0:18 | 43.1 | **Rocking Rebel: "Sweep the Left!"** (Rin 771, **Mem 917**, TB 917) + **Extra Action** "Performance Rehearsal" → Charging | 5 | Archer and Sparkle not hit. Game hint (red banner, 0:17-0:19): Aha Instant can dispel the Rebel's Charging state. |
| 0:18.5-0:31.5 | 46.75 | **Archer turn 1** on the Rebel: Skill (128,265 crit) → **Freeform Tohsaka Style** (joint follow-up, SP ≤ 3) → Archer follow-up → **Sparkle Ultimate** (inserted) → Archer presses **End** at SP 11 | 5→3→7→8→11 (3 banked) | Ult: Punchlines 0→5; DDD advances everyone 24%, Eagle Sparkle 25%. Mem Charge 97% → 100%. Archer re-queued at 72 (94 − 22). |
| 0:31.75-0:33.5 | 46.75 | **Mem (Charge 100%, acts at once): "Lemme! Help You!" → Archer** (Mem's Support, advance 100%) | 11 | Archer 72 → 0 |
| 0:34-0:49 | 46.75 | **Archer turn 2 (Mem's Support)**: Skills 1-3, **UBW** (Ultimate) inside the chain, Skills 4-5 | 11→9→7→5→3→1 | Skill hits **324,619 crit + 162,309 True DMG**; UBW 222,847 crit + True. Punchlines 5→10. Rebel survives. |
| 0:49.5 | 46.75 | Turn end: **Sparkle's banked overflow refills** | 1→4 | Read: 1 then 4 at Rin's turn start (assumption S7) |
| 0:49.5-0:51.5 | ~46.75 | **Rin Basic** on the Rebel (10,315 crit) → Archer follow-up | 4→5→6 | Rin had been advanced to 0 by DDD |
| 0:52-0:53.5 | 66.4 | **Decaying Shadow** attacks Rin (827; 3,028 → 2,201) | 6 | |
| 0:54-0:56.5 | 73.7 | **Sparkle Skill → Archer, free** (Artificial Flower) | 6→6 | Archer 67 → 20 |
| 0:57-0:59 | 89.5 | **TB Basic** → Archer follow-up | 6→7→8 | |
| 0:59.5-1:20 | 93.5 | **Archer turn 3 (still Mem's Support)**: Skill, Skill (Rebel low), Skill on the Shadow, **Freeform** (AoE: **kills the Rebel ~1:09**), Skills 4-5, **UBW** on the Shadow | 8→6→4→2→6→4→2 | **Bar at 1:08: Rebel 7** → its 2nd turn (Time to Rock!) was 7 AV away (Rebel 43.1 + 57.4 = 100.5). Punchlines 10→15. |
| 1:21-1:22 | 107 | **Rin Basic** → Archer follow-up | 2→3 | |
| 1:23-1:24.5 | 110.4 | **Shadow** attacks Sparkle (5,352 → 3,687, two hits of ~832) | 3→4 | |
| 1:25-1:26 | ~124 | **Mem "Baddies! Trouble!"** → Archer follow-up | 4→5 | |
| 1:28-1:30.5 | 139.9 | **Sparkle Skill → Archer, free** | 5→5 | Bar: Sparkle is the last unit before the cycle mark; Archer is moved in front of it |
| 1:31-1:39 | ~140 | **Archer turn 4**: Skill, **Freeform** (+4), Skill **kills the Shadow (1:38)** | 5→3→7→5 | **Wave 1 cleared at ~140 AV**, inside cycle 1 (150) |

### Wave 2 (Hoolay 6.24M x 2 phases, SPD 264; gauges reset and cycle 1 restarts)

| Time | AV | Actor and action | SP | Notes |
|---|---|---|---|---|
| 1:39.5-1:40.5 | 0 | "Battle Start 2/2"; **a 1,779 Ice hit on Hoolay**; **Summon the Pack** acts first: "Wolftroopers gather around Hoolay" (1 Sableclaw) | 5 | **Bar (read): event 0, wolftrooper 10, Aha 32, Hoolay 57 (+extra), Rin 61, TB 62, Sparkle 67, Mem 77, Archer 94.** Hoolay 57 = 1.5 x 37.9 (section 6, lesson 2). Allies at plain full gauges: Vonwacq and the TB 30% trace did not fire again. Bloodlust counter 0/6. |
| 1:41.5-1:44 | 0 | **TB Ultimate "Together, Mem!"** (during the event's turn) | 5 | Mem Charge 61% → 100%; Epic +1; Punchlines 15→20 |
| 1:46-1:48 | 0 | **Mem: "Lemme! Help You!" → Archer** | 5 | Archer 94 → 0 |
| 1:49-1:53 | 0 | **Rin Ultimate** (An Gal Ta Ki Gal Šè; 23,804 on Hoolay) | 5→6 | Punchlines 20→25; Rin's cone SPD +16%, Eagle advance 25% |
| 1:53.5-2:15 | 0 | **Archer turn (Mem)**: Skill → **Sparkle Ultimate** (inserted) → Skills 2-5 → **UBW** | 6→4→10→8→6→4→2 | Hoolay 99% → **42%** (read). Skill hits ~406k crit + ~203k True. Punchlines 25→35 |
| 2:15.5-2:17 | 10 | **Wolftrooper "Massacre"** (Sparkle 3,687 → 3,287, TB 2,911 → 2,518) | 2 | Bloodlust **1/6**: a wolftrooper attack counts |
| 2:17.5-2:20 | ~29 | **Rin Basic** → Archer follow-up (74,264 crit + 37,132 True) | 2→3→4 | |
| 2:20.5-2:21 | ~32 | **Aha's turn ("Aha Instant")**, 21,924 per hit | 4 | The 35 Punchlines are spent (the box disappears) |
| 2:22-2:23 | ~35 | **Sparkle Skill → Archer, free** | 4→4 | |
| 2:23.5-2:39 | ~35 | **Archer turn**: Skill, **Freeform** (+4), follow-up (**kills the wolftrooper**, 100,101 + 50,050 True), Skills 2-4 | 4→2→6→7→5→3→1 | Hoolay 42% → **3%** |
| 2:40-2:43 | ~48 | **TB Enhanced Basic "Together, We Script Tomorrow!"** (TB + Mem joint AoE) | 1→2 | |
| 2:43.5-2:45 | ~59 | **Hoolay turn 1: Bloodlust → Rin (551) + Extra Action (Rin 496)** | 2 | Rin 2,201 → 1,153; counter **3/6** |
| 2:45.5-2:46 | ~61 | **Mem "Baddies! Trouble!"** | 2 | Hoolay 1% |
| 2:47-2:49.5 | ~93 | **Rin Enhanced Skill "Second Magic Experiment"** at SP 2 (no SP taken; Gem 136 → 37) | 2 | |
| 2:50-2:52.5 | ~98 | **Hoolay turn 2: "Broken Blades as Fang" → Archer (618) + Extra Action "Decimation of Roaring Storms"** (AoE, 3 hits each) | 2 | Archer 1,888, Sparkle 2,620, TB 1,862, **Rin 602**; counter **5/6** |
| 2:53-2:53.5 | ~99 | **Summon the Pack**: a 2nd wolftrooper | 2 | |
| 2:54-2:57 | ~103 | **Sparkle Skill → Archer, free** | 2→2 | |
| 2:57-3:29 | ~103 | **Archer turn**: one Skill **kills phase 1 (3:02.5, counter 5/6 → "Phase II", 0/6)** → **Freeform** (+4) → **Sparkle Ultimate** → Skill → **UBW** → Skills 3-5 | 2→0→4→10→8→6→4→2 | Phase II Hoolay sits at 0 on the bar (acts at once), but the units already at 0 go first: Sparkle's DDD put TB at 0 ahead of him. Hoolay 100% → **51%**. |
| 3:29.5-3:33 | ~103 | **Mem (Charge 100%): Support → Archer** (renewed) | 2 | |
| 3:34-3:41 | ~103 | **Archer turn: TB Ultimate inserted (3:35-3:38), Archer Basic** + follow-ups | 2→3→4 | Punchlines 10→15; 2nd wolftrooper killed by a follow-up (3:46, 59,314 + 29,657 True) |
| 3:42-3:46 | ~103 | **TB Enhanced Basic** → Archer follow-up | 4→5→6 | Hoolay 49% |
| 3:47.5-3:49.5 | ~103 | **Hoolay phase-2 turn 1: Bloodlust → TB + Extra Action "Severed Iron as Claws"** (491 / 599 / 463) | 6 | Archer 1,424, Sparkle 2,021, **TB 715**, Rin 602; counter 2/6 |
| 3:50-3:53 | ~137 | **Sparkle Skill → Archer, free** | 6→6 | Archer 60 → ~11 |
| 3:54-4:00 | ~140 | **Rin Basic** (3,128) then **Rin Ultimate** | 6→7→8 | Punchlines 15→20 |
| 4:01-4:03.5 | ~141 | **Hoolay turn 2: Broken Blades as Fang → TB + Decimation of Roaring Storms** | 8 | **TB 715 → 0, Rin 602 → 51**, Archer 805, Sparkle 1,355; counter 4/6 |
| 4:04-4:06 | ~141 | **"Sanctuary of Mooncocoon": "Castorice protected you"**: TB enters Mooncocoon instead of being downed | 8 | Account-wide Castorice passive (section 5) |
| 4:06.5-4:25 | ~150 | **Archer turn (last unit before the cycle mark on the bar)**: Skill, Skill, **UBW**, Skill, **Freeform** (+4), follow-up, Skill → **Hoolay dies (4:24.5), "Battle Over"** | 8→6→4→2→6→7→5 | Hoolay 49% → 0. **Wave 2 took ~150 AV**: the kill came in the last action of the restarted cycle 1. |

Ultimates: **Sparkle x3** (wave 1 inside Archer turn 1; wave 2 inside the AV-0 chain; at the phase change). **Archer UBW x5** (twice
in wave 1, three times in wave 2, always inside his own Skill chain). **Rin x2** (wave-2 start, wave-2 ~140). **Trailblazer x2**
(wave-2 start to fill Mem; wave-2 ~103 for Epic and Mem Charge). Every Ultimate went in front of or inside an Archer chain.

Enemy actions overall: Rebel 1 turn (2 actions), Shadow 2, wolftroopers 1, Hoolay 4 turns (8 actions, every turn an "Extra
Action" banner), Summon the Pack 2. Bloodlust peaked at **5/6 in each phase**: Moon Rage never started.

## 4. Overlays

**No creator overlay text anywhere** (checked every second of the fight). The only text on top of the HUD is the game's own: the red
hint about Aha Instant dispelling the Rebel's Charging (0:17), "Wolftroopers gather around Hoolay" (1:40, 2:53), "Phase II" (3:04),
"Castorice protected you..." (4:04-4:06), and many "Insufficient Energy" toasts (Ultimate keys pressed early). No resets, cuts or
speed-ups are visible.

## 5. RNG and selection

- **Castorice's account passive saved the run (read, 4:04).** Datamine: AvatarGlobalBuffConfig (avatar 1407, skill 140704,
  MazeBuff 140703 "Sanctuary of Mooncocoon"): "After obtaining Castorice or when Castorice is in the current team ... when an ally
  receives a killing blow ... enter Mooncocoon ... delay becoming downed ... if HP increases or a Shield ... removed, otherwise
  downed ... once per battle". The Trailblazer took a killing blow at wave-2 AV ~141; the battle ended in the next action, before she
  could act again, so she was never downed and **"no downed characters" still counted**. **The user's export has no Castorice (1407)**:
  on the user's account this exact run loses the third star (and so the Starward full stars).
- **Hoolay's single-target picks were kind.** Rin (602 HP after the first Decimation) was never his single target again: the two
  phase-2 single hits went to the Trailblazer. Rin ended at **51 HP**. A Fang on Rin at AV ~141 downs her too (the Mooncocoon covers
  every ally hit by that one action, so the result there would have been the same this time, but not on the user's account).
- **Wave-1 targeting:** the Rebel's "Sweep the Left!" is positional (Rin, Mem, Trailblazer); the Shadow hit Rin, then Sparkle.
  Archer and Sparkle took no wave-1 damage apart from that.
- **Crits:** Archer's 90.8% CRIT Rate plus the E1 +10% for Mem's Support target (TB is E6) puts nearly every supported hit at 100%;
  every Archer hit read was a crit. Little crit luck in the chains.
- **Margins that look reset-selected:** the Rebel died 7 AV before Time to Rock!; wave 2 ended in the last action before the cycle
  mark; Hoolay's Bloodlust reached 5/6 in both phases (one more enemy attack in either phase starts Moon Rage). Nothing shows how many
  attempts it took, but a near-wipe (Rin 51 HP, TB in Mooncocoon) in the final run suggests selection.

## 6. Lessons (with evidence)

1. **The engine is Archer's Skill chain fed by Sparkle, Rin and Mem; Archer's own SPD hardly matters.** Every one of Archer's 9 turns
   came from an advance: Sparkle's Skill (6 times; all but the first were free through Artificial Flower, read SP unchanged at 0:55,
   1:29, 2:22, 2:54, 3:50) or Mem's "Lemme! Help You!" (3 times). Archer is at 107 SPD. SP sources per chain: Freeform Tohsaka Style
   +4 (once per Rin turn; triggered as soon as a Skill leaves SP ≤ 3, 6 times), Sparkle's Ultimate +6 with the overflow banked (0:29.5:
   8 → 11 with 3 banked, paid back at the next turn end, 0:49.5: 1 → 4), Archer follow-ups +1, Rin and TB Basics +1, Rin's Ultimate +1.
   Rin used her Enhanced Skill only once, at SP 2 (no SP lost).
2. **The Trailblazer's Technique buys the time, in both waves.** Wave 1: the 50% delay moved the Rebel's Time to Rock! turn from 71.7
   to 100.5 AV (ledger 74's 71.7 is without it) and the Shadow's first attack from 44 to 66; the team killed the Rebel at ~93.5. Wave 2:
   **Hoolay started at 57, not 38**, and a 1,779 Ice hit landed at the wave start (read). The decoded config explains it:
   `Avatar_PlayerBoy_30_SkillMazeInLevel` runs the delay (`ModifyActionDelay` on AllEnemy) and the 100% ATK Ice hit at
   `OnEnterBattle` behind the predicate **`ByIsMazeSkillAffectCurrentWave`** (`.gamedata-full/Config/ConfigAbility/Avatar/
   Avatar_PlayerBoy_30_Ability.json`). The 6-cost video (`archer-6cost-hoolay-Kmh-lVAP9SA.md`) saw the same 38 → 57. **For the
   Remembrance Trailblazer kit (being written):** the Technique should also fire at a later wave's start in MoC (compare
   `docs/in-game-checks.md` "Anaxa's Technique on later waves" and the "first-wave only" Ruan Mei / Bronya reading).
3. **Mem's Support goes on Archer, and the creator ends Archer's turn early to get it.** In turn 1 Mem reached 100% Charge during the
   chain (93% on summon + Energy + Sparkle's Ultimate). Mem acts at once only after the current turn, so the creator pressed **End** at
   SP 11 after one Skill (0:31.5); Mem then advanced Archer 100% into a fresh 5-Skill chain with Mem's Support. Wave 2 repeats it with
   the Trailblazer's Ultimate at AV 0 (Mem 61% → 100%) and again at ~103. **Mem's True DMG is exactly 50% of each hit for Archer**
   (read pairs: 324,619 / 162,309; 253,474 / 126,737; 74,264 / 37,132; 100,101 / 50,050; 352,244 / 176,122; 406,436 / 203,218):
   computed 30% (Lemme! Help You! at Lv 7, E5) + 20% (Magnets and Long Chains: Archer's 220 max Energy, capped). It also applies to his
   follow-ups and UBW. **Timing needs the Trailblazer to summon Mem before Archer's first turn:** here TB acted at 42.9 (163 SPD, 30%
   trace advance) and Archer at 46.75. With the user's speeds (Sparkle 170 → her turn 35.3; Archer 132 → advanced to 37.8) the TB
   needs about **185 SPD** to beat Archer's first turn (0.7 x 10,000 / 37.8; inferred). At 128 SPD (current equip) TB acts at 54.7, so Mem
   would first act after Archer's turn 1 and the End trick moves to a later turn.
4. **Wave 1 is cleared slowly (~140 AV) but safely.** The user's Robin attempt cleared wave 1 at ~58 AV (ledger 74/80). Here the
   delay plus the Rebel kill at ~93.5 made speed unnecessary; the Shadow's 500% never came. The wave change restarted cycle 1 (wave 2
   then used ~150 AV), so a slow wave 1 costs nothing as long as it ends inside cycle 1 (assumption EN2; the result screen "Cycle 0"
   confirms the restart, since without it the cycle mark would have passed 10 AV into wave 2).
5. **How they survived Hoolay with no sustain: kill timing and the phase change, not mitigation.** Hoolay acted 4 times in wave 2
   (AV ~59, ~98, ~103, ~141), two actions each (OneMorePerTurn, every turn an "Extra Action" banner). **Phase 1 died at 5/6 Bloodlust**
   (one attack short of Moon Rage), and the phase change reset the counter to 0/6 (read, 3:04; MR1 in `docs/in-game-checks.md`:
   confirmed, and a wolftrooper attack counted, 2:16). Phase 2 died at 4/6. The party ended at Archer 805, Sparkle 1,355, TB 0
   (Mooncocoon), Rin 51: **one more Hoolay action would have downed someone**. Mem soaks hits (the Rebel's sweep hit Mem for 917), and
   the follow-ups cleared the wolftroopers quickly (both died to Archer follow-ups).
6. **Phase II acts at once, but units already at 0 act first.** After the phase-1 kill Hoolay sat at 0 on the bar, yet Sparkle's
   Ultimate (DDD 24%) put the Trailblazer at 0 ahead of him, and Mem's immediate action plus its advance put Archer ahead too. Archer
   chain + Mem + Archer + TB Ultimate + TB Enhanced Basic all went before Hoolay's first phase-2 action (3:47.5): Hoolay 100% → 49%
   before he moved. Matches `enter.action_delay: 0` in the stage file; the ordering of ties at 0 is worth checking in the engine.
7. **Aha (period buff) acts on its own timer:** never in wave 1 (it was due at ~172), once in wave 2 at ~32 AV (35 Punchlines spent).
   The game itself suggests using an Aha Instant to dispel the Rebel's Charging (0:17).

Contradictions with the engine to check (no code touched): the Technique on later waves (lesson 2); Castorice's account passive is
not modelled, and the user lacks it anyway (section 5); memosprites as enemy targets (Mem took a sweep hit; check its aggro share);
the Sparkle overflow bank matches S7 (paid at the next ally turn end); Artificial Flower matches S6 (5 free Skills in a row).

## 7. Open questions

- Relic main stats and substats (not shown): Archer's body / rope / sphere, the Trailblazer's SPD sources, Rin's ERR. Only the six
  Details stats are readable.
- Whether the Technique's wave-2 effect is the Remembrance Trailblazer's only, or every `ByIsMazeSkillAffectCurrentWave` Technique
  (Anaxa, Ruan Mei, Bronya are read as first-wave only today).
- The exact AVs in wave 2 after ~100 are inferred from relative bar numbers with ±1-2 AV; the last Archer turn sits within ~1 AV of
  the cycle mark (bar order read: Archer, then the hourglass).
- Which wolftrooper kind the 2nd summon was (ST1).
- Whether Aha Instant can be triggered on demand here to dispel the Rebel's Charging (the hint says so), and what that would buy a
  faster line-up.
