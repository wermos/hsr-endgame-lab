# KC3: does Silver Wolf LV.999's Enhanced Basic ATK deal the Talent's 40% Elation hit? (recording 2026-12-07)

Source: `Honkai  Star Rail 2026.12.07 - 23.48.25.01.mp4` (2560x1600, 60 fps, 2:36). Apocalyptic Shadow "Navigator's Netherveil"
difficulty 4, node 1 (The Long-Suffering Conductor, phase 1 throughout: boss HP 99-97%, "Remaining Action Value" 1951 -> 1942).
Team: Sparxie / Yao Guang / Pearl / Silver Wolf LV.999, Magic Time (stage-info screen at the end). Times are video time. Frames
stay in the scratchpad (the clip shows the UID). How each number was read: 10 fps crops of the TOTAL DAMAGE counter over both
Enhanced Basic ATKs, and 30 fps full frames around each Final Hit and the control Basic ATK.

**Verdict: ABSENT. The Enhanced Basic ATK deals no Talent 40% hit. The evidence is strong.** Both Final Hits show exactly one
damage number per enemy, plus one Great Boon. The TOTAL DAMAGE counter matches the visible numbers to within display rounding
(+1 and +3). A Talent hit of 40% on each of the 3 enemies would add about 95k (#1) and 112k (#2), and the counter rules that out.
The config reading (review SWK-R1) is right. Keep `enhanced_basic_talent_hit` at its default, false.

The clip also shows something new (section 4): **the Top Loot Boxes, and the Great Boon dealt during the Enhanced Basic ATK, carry
the Hidden MMR factor (x1.3 here)**. The kit and Fribbels give them x1.0. This partly offsets the hit we are removing.

## 1. State read from the HUD

| Time | Read |
|---|---|
| 72-86 s, Ally Details | SW: **Certified Banger 60, 2 turns**; Talent counter **82/60 = Hidden MMR 82**; HP 4626; Repellency 9,872 (Pearl); 18 buffs (Diviner of Distant Reach +10% Elation, CRIT DMG +80% "Frenzy! Palette...", Effect RES +50%, ...) |
| 92.5 s | Certified Banger on the portraits: Sparxie 60, **Yao Guang 60**, Pearl 49 |
| 116.5 s (Enhanced #1) | SW portrait (Godmode): **Certified Banger 90, Hidden MMR 125** |
| 136.9 / 147.0 s (Enhanced #2) | **Certified Banger 60, Hidden MMR 131 -> 134** (+3 = the Funky Munch Bean of box 2) |
| 150.5 s | Sparxie 60, **Yao Guang 60**, Pearl 50 |
| Daybreak tally (both squad members) | 6/16 at 90 s, **8/16** at 131.3 s (after #1), **10/16** at 148-152 s (#2) |
| Alloy Pommy Charge (action-order icon) | 23 (94 s), 46 (114 s), 112 (131 s), 35 (152 s) |

So the Hidden MMR factor is x1.3 (>= 120) in both Enhanced Basic ATKs.

## 2. Control: the normal Basic ATK "One Punch!" on the Conductor (90.5-92 s)

Numbers on screen (all CRIT), all on the Conductor. The two squad members show no number. TOTAL **18,157**.

| Number | Colour | What it is | Kernel price (see below) | Game / kernel |
|---|---|---|---|---|
| **310** (CRIT) | gold | Basic ATK, 100% ATK Imaginary (BASIC 0) | 3,018.7 | 0.1027 |
| **7,138** (CRIT) | gold, upper | Talent 40% Imaginary Elation DMG (BASIC 1), priced with her 60 Certified Banger | 68,412.3 | 0.1043 |
| **7,138** (CRIT) | gold, lower | Pearl's Elation Skill proc, 40% (4 Elation characters), priced with the attacker's Certified Banger (ledger 75), so the same size as the Talent hit | 68,412.3 | 0.1043 |
| **3,569** (CRIT) | purple | Yao Guang's Great Boon, 20%, priced with Yao Guang's 60 Certified Banger (= SW's 60, so exactly half of the 40% hits) | 34,206.1 | 0.1043 |

- **Sum** 310 + 7,138 + 7,138 + 3,569 = 18,155, against a TOTAL of 18,157. The difference is display flooring.
- **No redirect copies.** Nothing appeared on the squad members, and the four numbers account for the whole total. "DMG Taken
  Redirected" produced no visible copy here.
- **Kernel request** (scratch mirror of NouSR ff31fd2, Fribbels kernel; the base is the newest export's SW request from a trace of
  `as-user-run-node1` with Magic Time):
  - SW: not in Godmode, Certified Banger 60, Hidden MMR 82;
  - Yao Guang's `teammateCertifiedBangerStacks` 60;
  - buffs as the sim had them: Aha's Big Help, Ruinous Embers, Steadfast Safeguard RES +50%, Magic Time.
- **One common factor.** The Basic and the Elation hits share one factor (0.1027 vs 0.1043, within 1.6%; the 310 is floored). That
  identifies them. The engine's factor for the Conductor is 0.12 (Lasting Antibac 2 x 44%), so the game's Conductor numbers are
  **~0.87 of the sim's price**. Part of this depends on the assumed buff state; see section 5 for a state-independent version.
- **Great Boon pricing.** In-game, the Great Boon equals exactly half of the Talent hit. The kernel gives the same only with Yao
  Guang's Certified Banger at 60, her real value: Fribbels and NouSR price the Great Boon with her Certified Banger, and this agrees.

## 3. Test: the two Enhanced Basic ATKs (Bonus Stage: alpha-Wolf Instant)

### 3a. The Final Hits (one per use)

**#1** (Final Hit at 129.4-129.8 s; Conductor with 2 Lasting Antibac layers). Counter 543,999 -> **670,199** (+126,200) in one
step.

| Number | Where | What |
|---|---|---|
| 11,023 (CRIT, big white) | Conductor | Final Hit share (100% / 3 x 1.3) |
| 45,929 "High RES" | left squad member | Final Hit share |
| 45,929 "High RES" | right squad member | Final Hit share |
| 23,318 (appears ~0.3 s later, "High RES") | left squad member | Great Boon |

Sum 126,199 against +126,200.

**#2** (Final Hit at 148.4-148.7 s; the Conductor had 1 layer left after the Pommy's Enhanced Basic ATK at ~133 s). Counter
661,852 -> **807,117** (+145,265) in one step.

| Number | Where | What |
|---|---|---|
| 43,735 (CRIT, big) | Conductor | Final Hit share |
| 39,049 "High RES" | left member | Final Hit share |
| 39,049 "High RES" | right member | Final Hit share |
| 23,429 ("High RES", ~0.3 s later) | left member | Great Boon |

Sum 145,262 against +145,265.

**Why the three per-enemy numbers are the Final Hit and not a Talent hit:**
- **The box ratio.** In the same use, the box just before is exactly 0.9 x their sum: #1 92,594 / 102,881 = 0.90001; #2 109,651 /
  121,833 = 0.90001. A box is 90% split over all enemies and the Final Hit is 100%, so 0.9 is what the Final Hit gives. With the
  Talent's 40% x 3 it would be 0.75 (or another ratio).
- **No second set.** No second set of per-enemy numbers appears before or after them, and the counter has no room for one.
- **No Pearl proc.** Pearl's proc (40% on every standing enemy hit) does not appear at either Final Hit either.

**The sim's sum for the same Final Hit**, with and without the hit, through the kernel:
- state: Godmode; Certified Banger / Hidden MMR as read; Yao Guang 60; buffs as in section 2;
- the engine's factors: Conductor x0.12 (#1) / x0.56 (#2); members with the tally state's -75%.

| | Game | Sim without Talent hit | Sim with Talent hit (Fribbels) | Game-scaled with Talent hit |
|---|---|---|---|---|
| #1 Final Hit + Great Boon | **126,200** | 111,976 (0.89x) | 200,223 (1.59x) | ~221,000 |
| #2 Final Hit + Great Boon | **145,265** | 135,019 (0.93x) | 244,387 (1.68x) | ~258,000 |

"Game-scaled" adds the Talent hit at 40/43.3 of each enemy's observed Final Hit share. The sim without the hit is 7-11% low
(sections 4 and 5 explain most of that). The sim with the hit is 59-68% high.

### 3b. The whole of Enhanced Basic ATK #2, from the counter

The counter starts with her action at 137.4 s; the 292,749 shown before it is the Pommy's own counter. Steps were read at 10 fps.

| Part | Counter | Amount | Expected (Final Hit 100% = 121,833) |
|---|---|---|---|
| Segment 1 (34 bounces) | 0 -> 97,824 | 97,824 | 34 x 2.4% x 1.3 -> 99,416 (0.984) |
| Box 1: Big Flipping Sword (sword icon). 5 equal ticks of 21,826, then the sword's True DMG "21,825" | -> 228,778 | 109,128 + 21,825 | box 109,650 (0.995); sword = 20% of the box = 21,826 |
| Segment 2 (34) | -> 327,274 | 98,496 | 99,416 (0.991) |
| Box 2: Funky Munch Bean (one jump; Hidden MMR 131 -> 134) | -> 436,925 | 109,651 | 109,650 (1.000) |
| Segment 3 (32) | -> 530,270 | 93,345 | 32 bounces -> 93,568 (0.998) |
| Box 3: Big Flipping Sword (4 x 21,930, then 43,861 = the 5th tick + the sword's 21,930) | -> 661,852 | 109,651 + 21,930 | 109,650 (1.000) + 21,930 |
| Final Hit + Great Boon | -> 807,117 | 121,833 + 23,429 | |

- **Sum** 807,112 against 807,117. Every step is accounted for. A Talent hit anywhere in the use (another ~112k) would show.
- **Segment order** is 34 / box / 34 / box / 32 / box / Final Hit, as decoded (`Skill11_Shoot`). The segment sizes fit
  34 / 34 / 32 bounces to within 1.6% (random bounce targets).
- **Box draws:** Sword, Bean, Sword. That is consistent with SW3 (after a Bean, a Sword can come again).
- **The Sword's True DMG** is 20% of that box's total, not of the use's total.
- **Enhanced #1:** box 3 there is one jump of 92,594 = 0.9 x its Final Hit sum. That is a non-Sword box, the same pattern.

## 4. New finding: the boxes and the Great Boon carry the Hidden MMR factor during the Enhanced Basic ATK

- **Boxes.** In both uses, box / Final Hit = **0.900** at Hidden MMR 125-134, where the Final Hit has x1.3. So the box has x1.3 too.
  - The kit (`lootBox`, UNIQUE 0.3E per enemy) and Fribbels price the box with no factor, so the sim's box / Final Hit is 0.9 / 1.3 =
    0.69.
  - Assumption **SW4** ("+15% per 60 Hidden MMR covers only bounces + Final Hit, not the Talent hit or boxes") is wrong about the
    boxes, by the recording.
  - It fits the config: `_M_SilverWolf999_00_IsDuringSkill11` raises every hit through `OnBeforeHitAll` (review SWK-R7).
- **Great Boon.** It did not drop when her Certified Banger fell 90 -> 60, while the Final Hit dropped 0.850 (kernel: 0.855). So it
  is priced with Yao Guang's 60 Certified Banger, as modelled.
  - But it is **1.42x the kernel's price** (23,318 / 16,375; 23,429 / 16,537), while the members' Final Hit shares are 1.09x. The
    extra factor is 1.30 = the Hidden MMR factor.
  - So a Great Boon dealt during the Enhanced Basic ATK also gets her x1.3. NouSR books it as hers but without the factor.
- **Effect.** At Hidden MMR >= 120 the boxes are 270% -> 351% of a use's ~712%, so **+11% per Enhanced Basic ATK** (+5.7% at
  60-119). The Great Boon after each use adds ~+1.3x on a 20% hit.
  - For comparison, the Talent hit we are removing was worth +40% per enemy (+5.6% of a use on 1 enemy, +17% on 3).
  - So with the hit off, the box factor brings back about half to two thirds of the Elation anchors' lost damage.
- **Not changed here** (read-only task). Suggested follow-up:
  - apply `mmrDamageFactor` to `lootBox` inside an Enhanced Basic ATK, and to the Great Boon booked to her during one;
  - re-run PF n1 / AS n1 / MoC n2;
  - correct SW4 in `assumptions.md`.

## 5. Other things the clip settles or contradicts

- **KC3:** absent (above). It is cleanest in #2: no Pearl proc, Certified Banger 60 = Yao Guang's.
- **Conductor vs squad members (open, worth a look).** For the same Final Hit, the Conductor / member ratio is 11,023 / 45,929 =
  0.240 in game. The sim's prices for the same moment give 11,741 / 41,930 = 0.280. So, measured against the members, the
  Conductor takes **0.857x** what the sim gives.
  - #2 gives the same figure (0.934 / 1.090).
  - The control's absolute 0.87 is consistent with it.
  - The factor doesn't depend on the buff state. It sits in the Conductor's or the members' modifiers: Steadfast Safeguard read as RES
    +50%, Lasting Antibac, Ruinous Embers, the members' "High RES" label (the members show "High RES" on every Imaginary hit), or the
    "DMG Taken Redirected" effect.
  - It could explain part of the AS n1 gap.
- **Lasting Antibac (AS10 / ledger 56).** Conductor / member went from 0.2400 (#1) to 1.1200 (#2), x4.667 = 0.56 / 0.12 exactly.
  The Pommy's Enhanced Basic ATK in between removed one of the two 44% layers, as modelled.
- **Alloy Pommy (AS10).** Its Enhanced Basic ATK showed "True DMG 58,073" = 0.2 x 1.5% x 19,357,998 (the first split of 1.5% of the
  Conductor's Max HP). True DMG ignores Lasting Antibac. Its counter ended at 292,749 = 290,370 True DMG + 2,379 Quantum.
  - Charge on its icon: 112 before the Enhanced Basic ATK, 35 at 152 s. This matches "-80 per Enhanced, +1 per Punchline".
- **Daybreak tally (AS6).** Both members went 8/16 -> 10/16 across Enhanced #2. Between those readings the only other action was
  the Pommy's, on the Conductor. So the whole Enhanced Basic ATK (7 parts, dozens of hits on each member) counted as **one attack
  with Elation DMG (+2)**, as the engine counts it (`tallyAttack` once per action).
- **Hidden MMR.** 82 at 72-86 s (details screen; CRIT Rate capped, so the excess goes to CRIT DMG). 125 in #1. 131 -> 134 in #2,
  +3 at the Bean box: Punchline -> Hidden MMR, SW2.
- **Segment order:** 34 / box / 34 / box / 32 / box / Final Hit confirmed (3b).
- **KC1, KC2, KC4-KC7:** not tested. No kill-all, phase change or barrier happened during an Enhanced Basic ATK. KC2's buff
  extension needs a wipe.
- **Pearl's proc:** none at either Final Hit. Whether an Aha Instant (Pearl's Elation Skill) happened between the control Basic ATK
  and #1 was not checked.

## 6. How the numbers were produced (scratch only, nothing committed)

- **Mirror.** A private mirror of `tools/nousr` (copied `src`, junctions to `data` / `vendor` / `node_modules`) with two scratch
  vitest files:
  - `trace.test.ts`: runs a scenario through `planTeam` + `Battle` and logs SW's kernel requests, the hit lists and every
    `damageDealt`;
  - `price.test.ts`: prices edited requests with `FribbelsKernel`.
- **Scenario:** `framework/nousr/as-user-run-node1.scenario.json`, pointed at the newest export (Magic Time). The request edits are
  listed in sections 2 and 3a.
- **Frames:** ffmpeg at 10 fps (counter) and 30 fps (Final Hits). Pillow crops in a scratch venv.
