# MoC 1036 Node 1 (Archer / Rin / Sparkle / RMC), partial run to the first down: timeline and comparison with the sim

Source: `Honkai  Star Rail 2026.12.08 - 20.04.39.08.mp4` (228.5 s, 60 fps). The user's description: a partial fight against Hoolay with the
Archer / RMC team that runs until someone is downed. All times are **video time** (m:ss.s). Method: 1 fps frames of the whole video, then
4 fps (0.25 s steps) at 2:18-2:26, 3:09-3:24 and 3:40-3:46, a 2 fps strip of the Action Order column at 3:15-3:22, and full-resolution
crops of the boss bar and the party HUD. Labels: **Observed** = read off the video; **Computed** = NouSR or arithmetic; **User** = said by
the user.

## 0. Setup

- Stage: Memory of Chaos 1036 Node 1, "Survival of the Fittest (XII)", Starward. Before the fight Remaining Cycles **34** (Node 2 used 1,
  Node 3 used 10). The in-battle cycle marker reads **33** throughout, and the pause screen at 3:46 reads "Node 1 Cycle 0", wave 2/2. (Observed)
- Line-up from slot 1: Archer, Rin, Sparkle, Trailblazer (Remembrance) (RMC); Mem stands at the right end, beside RMC. (Observed)
- Gear: the P46 MoC loadout, **confirmed by the user before the fight**. The user made both relic moves and checked that the screen stats
  matched the predictions. Stats were not read off this recording.
  - RMC: Planar Sphere 24372 (Sprightly Vonwacq, ATK%, +15; subs HP% 8.2%, CRIT Rate 6.4%, Effect RES 4.3%, SPD 6): SPD 134.
  - Sparkle: Link Rope 3279 (Sprightly Vonwacq, ERR, +15; subs DEF 42, ATK% 4.3%, Effect RES 7.3%, Break Effect 18.1%; Robin wears it
    outside this loadout): SPD 160, ERR 24.4%.
  - The HUD HP at entry matches the sim's screen HP: Archer 2826, Rin 3284, Sparkle 4978, RMC 3139. (Observed)
- Overworld Techniques (Observed):
  - Rin "Conversion Charge" 0:00-0:01;
  - Sparkle "Unreliable Narrator" 0:02-0:03;
  - RMC "Memories Back as Echoes" (time stop) 0:04-0:05;
  - Archer "Clairvoyance" as the entry attack at 0:06.

## 1. How to read the HUD

- The boss bar shows Hoolay's HP % and, on the right, the **Moon Rage counter x/6**: each Hoolay-side attack adds 1, and the 6th starts the
  rage.
  - In the rage, the counter is replaced by **Irate n** with a second number beside it; the two always add up to 8 (5/3, 6/2, 7/1, 8/0,
    4/4).
- The Punchline entry ("15", "20") in the Action Order is the period's Aha turn. Each Ultimate adds +5: 0 -> 5 -> 10 -> 15 -> 20 over
  four Ultimates in wave 1.
- Small numbers appear on single Action Order entries:
  - Hoolay "19" at 2:19.0;
  - the Moon Rage countdown "96" at 3:17.5-3:18.0;
  - Mem "41" at 3:21;
  - Hoolay "3" at 3:40.0 and "10" at 3:41.5.
  
  Their meaning is not settled (see section 6). Hoolay's "19" equals RMC's 50% Technique delay on him (0.5 x 10000/264 = 18.9 AV,
  Computed). It cannot be the AV to his first turn: five ally turns came between his first and second turns.

## 2. Timeline

PL = Punchline. Hoolay % = boss bar. Damage numbers are the on-screen popups (CRIT where shown). Enemy hits are the HP lost on the HUD.

### Wave 1 (Rocking Rebel, Decaying Shadow)

| Video | Actor | Action | Numbers / notes |
|---|---|---|---|
| 0:09 | Archer | Entry: Technique hits + Talent follow-up | CRIT 36,164 and 32,547; TOTAL 74,079; SP 6 -> 7. "Battle Start 1/2" at 0:10 |
| 0:12-0:13 | RMC | Skill "I Choose You!" (summons Mem) | |
| 0:15 | Sparkle | Skill "Dreamdiver" on Archer | |
| 0:16-0:26 | Archer | Turn; **Sparkle's Ultimate at 0:20, before Archer's first Skill** (SP 5 -> 11); Skill 0:26 | PL 0 -> 5 |
| 0:28-0:36 | Archer, Mem | Mem at 100% (0:28); End pressed ~0:33; Lemme! Help You! 0:34-0:36 | |
| 0:38-0:58 | Archer | New chain: Skills at 0:38 / 0:41 / 0:43 (E1 refund leaves SP 5); Rin's joint follow-up 0:45; Archer follow-up 0:48; **Ultimate 0:49-0:53** (CRIT 191,621); Skills 0:55 and 0:57, switching to the Rebel | PL 5 -> 10 |
| 0:59-1:02 | Rocking Rebel | "Sweep the Left!" (Mem 805, RMC 805, Sparkle 872), then "Performance Rehearsal" (Extra Action, Charging) | sim 805 / 805 / 873 |
| 1:03-1:20 | Rin | Turn (idle until 1:19), Basic "Bajiquan" 1:20; Archer follow-up | |
| 1:23 | Decaying Shadow | Single hit on Rin 963 (3284 -> 2320) | sim 964 |
| 1:24-1:29 | RMC | Skill (Mem restore) | |
| 1:31-1:34 | RMC | **Ultimate "Together, Mem!" in wave 1** (inside Sparkle's turn); Archer follow-up 1:34 | PL 10 -> 15 |
| 1:35-1:37 | Sparkle | Skill on Archer | |
| 1:38-1:58 | Archer | Chain; Rin joint follow-up 1:46; **Ultimate #2 1:54-1:58**; Rebel dies ~1:58 | PL 15 -> 20 |
| 2:03 | Rin | Basic | |
| 2:05-2:07 | Mem | 100%, Lemme! Help You! on Archer | |
| 2:08-2:16 | Archer | Chain; Rin joint follow-up 2:14-2:16; **wave 1 cleared ~2:16-2:17** | still cycle 0 (marker 33) |

### Wave 2 (Borisin Warhead: Hoolay, phase 1)

| Video | Actor | Action | Hoolay % | Moon Rage / Irate | Numbers / notes |
|---|---|---|---|---|---|
| 2:18.2 | RMC (Technique) | "Battle Start 2/2"; Technique hit on Hoolay | 100 -> 99 | | **1,878, non-crit (Ice)**; TOTAL 1,878 |
| 2:19.5 | Archer | Talent follow-up on the Technique hit | 98 | | CRIT 59,181 + True 29,550; TOTAL 88,652 |
| 2:19.75 | Summon the Pack | "Wolftroopers gather around Hoolay": **an Eclipse Wolftrooper** | | | |
| 2:21.0-2:21.5 | Eclipse Wolftrooper | Gnaw on Sparkle | | 1/6 | 581 (4105 -> 3523); sim 280% Gnaw = 581 |
| 2:22.5-2:23.5 | Aha (period) | Aha turn at PL 20 ("Let There Be Laughter": no Elation character) | 97 | 1/6 (not counted) | 3 x 18,551 on Hoolay (TOTAL 55,655); **1 damage to allies** (Rin 2320 -> 2318, RMC 2334 -> 2333); PL 20 -> 0 |
| 2:24 | Hoolay | "Broken Blades as Fang" on Mem | | 2/6 | 575 |
| 2:25 | Hoolay | Extra Action "Severed Iron as Claws" on Sparkle (blast) | | 3/6 | Sparkle 561, Rin 481, RMC 431. HP after: Rin 1837, Sparkle 2962, RMC 1902. Mem not hit (it stands right of RMC) |
| 2:26-2:34 | Sparkle | Turn: **Rin's Ultimate** "An Gal Ta Ki Gal Se" 2:27-2:31; Sparkle Skill on Archer 2:34 | | | PL 0 -> 5 |
| 2:35-2:48 | Archer | Chain of 5 Skills | 98 -> 87 -> 79 -> 70 -> 62 | | SP 0 after the 5th |
| 2:49-2:57 | Sparkle, Archer | **Sparkle's Ultimate** 2:49-2:53 (SP 0 -> 6), **Archer's Ultimate** 2:54-2:57 | 56 | | PL 5 -> 15 |
| 3:00 | Rin | Basic | 49 | | |
| 3:02-3:09 | RMC | Enhanced Basic "Together, We Script Tomorrow!"; Archer follow-up 3:08-3:09 | 46 | | Archer True 55,208 / 110,416 |
| 3:10 | Mem | "Baddies! Trouble!" | | | 3,440 (crit), 843, 8,601 (crit); TOTAL 19,275 |
| 3:11 | Eclipse Wolftrooper | Gnaw on RMC | | 4/6 | 536 (1902 -> 1365) |
| 3:13 | Hoolay | Fang on RMC | | 5/6 | 575 (-> 790) |
| 3:14-3:15 | Hoolay | Extra Action "Decimation of Roaring Storms" (AoE, 5 ticks each) | 45 | **6/6** | Archer 589 (2826 -> 2237), Rin 643 (1837 -> 1194), Sparkle 623 (2962 -> 2339), RMC 575 (790 -> **215**) |
| 3:15.75-3:17.5 | Hoolay | **Moon Rage**: red moon; "Enters the Eclipse's Ire state" (Hoolay); "Mending Attack" (status on the Eclipse Wolftrooper); "Reduce Hoolay's Irate stacks and weaken it by attacking!"; still "Enemy's Turn" | | Irate 3 | No damage to allies. Countdown entry added at the end of the order, "96" |
| 3:18-3:21.5 | RMC | **Ultimate inserted during the enemy turn**; Mem hit 22,936 | | Irate 3 -> 2 (3:21.5) | PL 15 -> 20 |
| 3:22-3:24 | Mem | Lemme! Help You! on Archer | | | |
| 3:25-3:38 | Archer | Chain | 45 -> 41 -> 33 -> 23 -> 14 -> 4 | 2 -> 1 (3:27.5), 1 -> 0 (3:29.5): "Hoolay's Irate stacks have been cleared. His Toughness has been reduced!" (CRIT 304,873 / True 152,436), then **4**; 3 (3:32.5), 2 (3:34.5), 1 (3:36) | one Irate step per attacking action |
| 3:37-3:39.5 | Rin | Joint follow-up; **phase 1 HP 0 at ~3:39.5** | 0 | | Hoolay did not act in the rage |
| 3:40.75 | Hoolay | **Phase II** banner: 100%, counter 0/6, rage visuals gone; one of the two wolf entries at the end of the order is gone | 100 | 0/6 | |
| 3:42.5 | Hoolay | Fang on Mem, **at once** | | 1/6 | 575 |
| 3:43.75-3:44.75 | Hoolay | Extra Action Severed Iron on Sparkle | | 2/6 | Sparkle 561 (2339 -> 1778), Rin 481 (1194 -> 712), RMC 431 -> **RMC downed** (215 -> 0) |
| 3:46 | - | Pause screen: Node 1 Cycle 0, wave 2/2; "Have no downed characters" greyed out | | | recording ends |

**Who is downed and by what (Observed):** RMC, by the adjacent part (431) of phase 2's opening Severed Iron. No heals came. Her HP path:

| Event | RMC HP |
|---|---|
| Entry | 3139 |
| Sweep | 2334 |
| Aha | 2333 |
| Severed Iron | 1902 |
| Gnaw | 1365 |
| Fang | 790 |
| Decimation | 215 |
| Phase 2 Severed Iron | 0 |

Mem Charge readings (Observed):

| Time | Charge |
|---|---|
| 0:58.5 | 17% |
| 1:00.8 | 21% |
| 1:22.5 | 23% |
| 1:24 | 24% |
| 2:20.5 | 9% |
| 2:22 | 10% |
| 2:24 | 11% |
| 2:26.5 | 17% |
| 3:10.8 | 55% |
| 3:13.8 | 57% |
| 3:15.9 | 65% |
| 3:40.6 | 19% |
| 3:44 | 20% |

## 3. Sim comparison

Enemy damage per hit (Computed: NouSR main checkout, 9b27c03 / merge 2bf378e, P46 scenario gear; Observed in brackets): every enemy hit matches
within 1 HP:
- Sweep the Left 805 / 805 / 873 [805 / 805 / 872];
- Decaying Shadow 964 [963];
- Fang 575 [575 on Mem, 575 on RMC];
- Severed Iron 561 / 482 / 431 [561 / 481 / 431];
- Decimation 589 / 643 / 623 / 575 [same];
- Gnaw (280%) 581 on Sparkle and 536 on RMC [same].

**RMC's Technique hit at the wave-2 start (P47; Computed):**
- On the P46 gear, NouSR's Basic ATK request prices it at a non-crit **1,878.4** per 100% (ATK 3223.6, CRIT Rate 22.5%, CRIT DMG 387.4%;
  expected 3,515, crit 9,154.5). The game shows **1,878 non-crit**.
- On the account's equipped gear (no relic moves) the same trace gives **1,621.7**. That is P47's 1,622: P47's number was made on the
  account gear.
- So the formula (DEF, x0.9 unbroken, team buffs kept) is confirmed. The competing readings, 1,533 (no DEF, no x0.9, no buffs) and
  ~3,874 (DEF and x0.9 skipped), are rejected.
- Caveat: the buffs active at the wave-2 start are taken as the sim's. They include Sparkle's E1 +40% ATK from her Cipher.

The sim was run on two policies. P46 is the plan. "User play" is a scratch policy written to follow the recording:
- Sparkle's Ultimate in wave 1 with no wait for Archer's chain;
- RMC's Skill and Ultimate in wave 1;
- Rin's Ultimate in wave 2;
- Sparkle's Ultimate in wave 2 at SP <= 1.

| Event | Game (Observed) | Sim, P46 policy (Computed) | Sim, user play (Computed) |
|---|---|---|---|
| Wave 1 end | ~2:17, still cycle 0 | 134.5 AV | 111.1 AV |
| RMC Technique hit, wave 2 | 1,878 non-crit | 1,878.4 non-crit (expected 3,515) | same |
| First wave-2 actions | Summon, Gnaw, Aha, then Hoolay Fang + Severed Iron, all **before any ally** | Sparkle Ultimate, RMC Ultimate, Lemme!, Archer chain + Ultimate **at AV 0**, then summon (Sableclaw) | summon, Sableclaw at w+9.5, Rin Ultimate, Hoolay at w+56.8 |
| First wolftrooper | **Eclipse** (Gnaw) | Sableclaw (Massacre) | Sableclaw |
| Hoolay's first turn | after the summon and the Aha turn; before Sparkle | w+43.3, already phase 2 (phase 1 killed at AV 0 to w+43.3) | w+56.8 (skill01 + skill02) |
| Aha turn (no Elation character) | 3 x 18,551 on Hoolay + 1 damage to allies | **not modelled** | not modelled |
| Moon Rage | at the 6th attack (Hoolay's Decimation, 3:14-3:15) | not reached in phase 1 | at w+94.7 (Decimation = 6th) |
| After the rage start | allies insert RMC's Ultimate -> Mem -> Archer chain; phase 1 dies before Hoolay acts | - | Hoolay acts at once (Barrenness + Severed Iron); the Pack summons a 2nd wolftrooper at w+104.8; RMC down w+114.2, Rin and Archer w+121.8, Sparkle w+135.7: a wipe |
| Summon the Pack after the rage | its entry moves from "next after Hoolay" (3:14.3) to **behind the cycle marker** (3:17.5); no 2nd wolftrooper by 3:44 | - | 0.1-gauge delay, 2nd wolftrooper at w+104.8 |
| Phase 2 | at once: Fang + Severed Iron; counter 0/6; rage gone | phase 2 at w+43.3: skill01 + skill02 at once | - |
| First down | RMC, phase 2's first Severed Iron | RMC most at risk (Decimation ~w+81) | RMC w+114.2 |

## 4. Divergences, most important first

1. **The play was not P46's** (Observed), so this run does not test P46. Differences:
   - Sparkle's first Ultimate came before Archer's first Skill.
   - RMC used her Skill and her Ultimate in wave 1.
   - No Ultimate was ready, or none was used, at the wave-2 start. The enemy side therefore acted first: summon, Gnaw, Aha, and Hoolay's
     two actions.
   - Rin's Ultimate came early in wave 2, and Sparkle's came after Archer's chain.
   
   P46's plan is to kill phase 1 inside the AV-0 burst. Here phase 1 died at ~3:39.5, after the rage.
2. **The Pack's timer at the rage start** (Observed vs Computed).
   - In the game, the Summon the Pack entry dropped from right after Hoolay to past the wave's cycle end (>= 150 AV of wave time), and
     no second wolftrooper came.
   - NouSR delays it 0.1 gauge (the stage's `summon_timer_delay`), so a second wolftrooper comes at w+104.8. In the user-play sim that
     wolftrooper is what downs RMC first.
   - The data reason is not decoded. Candidate: the rage start resets or delays the Pack far more than 0.1.
3. **The Aha turn and Punchline for a non-Elation team (assumption EG3).**
   - The game gives +5 Punchline per Ultimate, and an Aha turn at PL 20 early in wave 2 that hits all enemies (3 x 18,551) and allies
     (1 each).
   - NouSR does nothing for non-Elation teams, so the sim misses ~56k damage on Hoolay (~0.9% of a phase) per Aha turn.
   - The turn's position: its entry stood ahead of Hoolay in the wave-2 order. That is not at a cycle boundary.
4. **The first wolftrooper's kind** (ST1): Eclipse here. NouSR alternates the kinds as an expected value and starts with Sableclaw. This
   is one draw of a 50/50 pick.
5. **Hoolay's action right after the rage start (MR3) is consistent but not seen.**
   - "Enemy's Turn" stays up after the rage animation, consistent with SetActionDelay 0 (he acts at once).
   - The user inserted RMC's Ultimate. Mem's 100% insert and Lemme!'s immediate Archer action followed, and phase 1 died before Hoolay's
     queued action.
   - So whether that action is Barrenness is not seen.

## 5. Checks this recording settles (entries updated)

- **P47 / RMC-12 hit number / N1F-R2: settled.** 1,878 observed = NouSR 1,878.4 on this gear (the 1,622 was the account gear).
- **EG3 (assumptions): settled** that the period applies to non-Elation teams:
  - +5 PL per Ultimate;
  - an Aha turn at PL 20 deals 3 x 18,551 to every enemy and 1 to each ally.
  
  Not modelled (a sim gap, small).
- **ST3, the Moon Rage half (MR3 countdown speed): settled.** The countdown entry first read **96** when the rage started. That fits
  SPD 105 unscaled: 95.2 AV, shown rounded up. With HardLevel scaling it would read ~72. Caveat: what the entry number means is
  inferred (section 6).
- **ST3, the Pack half: supported, not settled.** No AV number was shown at Hoolay's first turn. The order after his turn puts the Pack
  after every ally's first turn and after Mem (3:14.3: next after Hoolay's second turn). That fits 95.2 AV better than 72.2, but it is
  an order argument only.
- **MR1: confirmed for this run:**
  - the count is 1 per enemy attack (Gnaw, Fang, Severed Iron, Gnaw, Fang, Decimation = 6 -> rage);
  - the summon and the Aha turn do not count;
  - it resets to 0/6 at the phase change.
- **MR2: partly confirmed:**
  - Irate starts at 3 and goes -1 per attacking ally action (RMC's Ultimate, each Archer Skill);
  - at 0, "Toughness has been reduced" and it resets to 4.
  
  The +1 per enemy attack half was not seen: no enemy attack happened in the rage.
- **Hoolay in phase 2 (in-game-checks):** he acts at once with skill01 + skill02 (Fang, Severed Iron). The loop restarts at skill01 with
  no rage action. The rage ends at the phase change (the countdown entry is gone).
- Not settled: MR4 (no wolftrooper turn in the rage), MR5 / MR6 (no break), RMC-13 (RMC is last, so both readings agree), RMC-E4M (no
  clean Mem turn), FV2 (no Imprison seen on Rin's Shadow hit), ST2 (phase 2 summons: the run ends first), DR3 (the Shadow's opener was
  a single 963 hit; no extra action seen).

## 6. Could not read / open

- What the small Action Order numbers mean.
  - Hoolay "19" at 2:19.0 equals his 50% Technique delay. It is not the AV to his first turn: five ally turns came between his first and
    second turns.
  - Countdown "96": its first AV, if that is what new entries show.
  - Hoolay "3" (3:40.0) and "10" (3:41.5) are unexplained.
- Whether the Eclipse Wolftrooper was still alive at 3:40. Its entry is not in the 3:40.0 order.
- A Vulnerability marker on Hoolay and the wolftroopers at entry. **Identified 2026-12-09** (the user's Enemy Details screenshot, ledger 130): Sparkle's Figment (3 x 4% = 12%, Unremovable); the same screen shows Umbra Devourer (Archer's The Finale of a Lie, 20%) and Rin's Ultimate (20%, 3 turns). All modelled.
- Why there was no Sparkle Ultimate at the wave-2 start (energy?), and whether RMC's wave-1 Ultimate was deliberate: questions for the user.
