# Recording `Honkai  Star Rail 2026.12.07 - 23.58.06.02.mp4`: test plan H2 (TH-B) and H1 (TH-A, TH-C)

Read 2026-12-08 (frames in the agent scratchpad, not committed). 2560x1600, 60 fps, 5:27. Pure Fiction "Fiction Made Truth (IV)"
**node 2** (datamine `pf-2028-4-node2`), two attempts:

- **0:00-0:58, H2:** Robin / The Herta / Hyacine / Tribbie (one Erudition). Wave 1, five enemies.
- **1:24-5:27, H1:** Anaxa / The Herta / Hyacine / Tribbie (two Erudition). Wave 2 (Moonlit Pegasus): two Enhanced Skills,
  at 4:36 (aimed at the Pegasus, middle) and at **5:05 (aimed at the leftmost enemy, after her Ultimate at 4:44)**.

"read" = a number on screen; "inferred" = worked out, with the reason. Damage numbers on screen are floored (inferred: every
extrapolation below lands at the top of its +-0.5 band; with flooring all fall inside).

## Verdicts

| Check | Verdict | Evidence |
|---|---|---|
| **TH-B** (Message needs 2 Erudition) | **Holds: +1, not +4** | Basic ATK on the middle enemy: 29 -> 30 (read, 0:46.8-0:47.4, target panel). Two non-Erudition AoE attacks before it also gave +1 only |
| **TH-A** (bonus on the final hit for every enemy, 3+ places away included) | **Supported; flat 40% ruled out. The size is not pinned exactly** | 5:05: the two enemies 3 and 4 places from the target each took 53,657 on the final hit. A flat 40% would need them to take 2.5x the Pegasus's damage per % ATK. Every calibration in the clip puts them at 0.74-0.87x. With the bonus (148%) the ratio is 0.69x. Details below |
| **TH-C** (reset, then +1) | **Holds as built** | 5:05 target: 2 -> **15 -> 16 -> 17** before the first hit (read, 60 fps). After the Skill: **20**. Message's +3 went to the target because the enemy with more stacks died on the final hit. 4:36 target (the Pegasus, 42): -> 15 -> 17, then 35 after (Message +3, plus a dead enemy's 15 stacks transferred) |
| Bounce pattern | **As built** (`theHertaSkillPlan`: wave k hits every enemy within k places) | 4:36, middle target: waves of 1 / 3 / 5 enemies. 5:05, edge target: 1 / 2 / 3. Every wave's numbers add up to the counter step |

## H2 (TH-B): one Erudition, Basic ATK

Wave 1 enemies, left to right, with their Interpretation (read from the enemy markers):

| Time | Event | Counts | Ungated Message would give |
|---|---|---|---|
| 0:16 | after the opening AoE | 2 / 2 / **27** / 2 / 2 | 28 on the middle enemy |
| 0:42 | after Tribbie's Ultimate and Little Ica's attack (two AoE attacks, neither Erudition) | 4 / 4 / **29** / 4 / 4 | 31 (+1 per attack from Message) |
| 0:46.8 -> 0:47.4 | **The Herta's Basic ATK** (Did You Get It, 19,830 CRIT) on the middle enemy | target panel **29 -> 30** | 33 (+1 Aloofly, +1 +2 Message) |
| 0:53-0:57 | after an enemy turn, next turn Robin | 4 / 4 / **30** / 4 / 4 | |

Every ally attack adds exactly 1 (Aloofly Honest) and nothing else, so `STACKS_NEED_TWO_ERUDITION = true` is confirmed. The 8,723
after the Basic is an extra-damage number. It is not an attack and adds no stack.

**Side observation (the wave-start 25 stacks):** in wave 1 the 25 went to the **middle** enemy, the Furbo Journalist (position 3 of 5;
the highest-HP minion; the Fictional Ensemble is off the field). The stage rule in the kit gives them to the highest rank, then the first
in line. With five minions that is position 1 (Furiae Philosopher). This is one sample for the "random, prioritizing Elite" IN-GAME
CHECK in `theHerta.ts`. The Talent text says random. The result agrees with the profile-mode K2 "middle enemy". It could equally be the
highest Max HP.

## H1 (TH-A, TH-C): two Erudition, Hear Me Out at the leftmost enemy (5:05)

The Herta is E2 (E1 included), Lv10 abilities: bounces 80%, final hit 40% + N x 8% on the target and 40% + N x 4% on the others,
doubled with 2 Erudition. N = 2 (target) + 50% x 23 (most stacks among the target and its neighbour) = **13.5**, so no +50% Ice DMG.
NouSR's plan (`theHertaSkillPlan`, target 0, 5 enemies, counted 13.5, doubled) gives a target final of **256%** and **148%** for
every other enemy. Each enemy's "unit" (damage per 80%) is taken from its own bounce hits, the way ledger 1 / 22 priced them. All hits
shown were CRITs.

Line-up left to right: Memory Zone Meme "Heartbreaker" (target; Safeguard), a Frozen enemy (23 stacks), Moonlit Pegasus (42),
Juvenile Sting, Juvenile Sting.

| Enemy (places from target) | Bounces read | Final: kit multiple, sim from the bounce unit | Final read |
|---|---|---|---|
| Heartbreaker (0, target) | 13,832 x 3 | 256% -> 44,262-44,265 | ~44,264 (partly hidden) |
| Frozen enemy (1) | 59,113 x 2 | 148% -> 109,359-109,360 | "1093.." (partly hidden; it died from this hit) |
| Moonlit Pegasus (2) | 42,142 x 1 | 148% -> 77,963 | **77,963** (exact) |
| Juvenile Sting (3) | none | 148% x its own unit (not measurable) | **53,657 CRIT** |
| Juvenile Sting (4) | none | same | **53,657 CRIT** |

Counter steps (read): 13,832 -> 86,779 -> 201,868 -> **1,090,323**. Each wave matches its hits to within 2.

The final step of +888,455 is made up of:
- Herta finals: 44,264 + 109,360 + 77,963 + 2 x 53,657.
- Tribbie's Zone: 5 x 23,029, one instance per enemy hit, all on the highest-HP enemy (the Pegasus).
- Break 1,066 on the Heartbreaker (Frozen).
- **True DMG 433,335**: Pure Fiction's Boss -3% Max HP per kill, for the Frozen enemy. 3% x 1,444,452 x 10 (wave-2 HP x10) = 433,335.6.

The sum is **888,444-888,448 vs 888,455 shown**. The same +-11 residual turns up in the 4:36 Skill, so a small item is still
unidentified (0.001%).

**What the far-enemy number means.** The two Stings show the same number, so they were in the same state. Their damage per % ATK
cannot be read from this Skill (they took no bounce). Relative to the Pegasus (same Ice RES 20%, same level, both unbroken):

| Hypothesis for the far final | Sting unit / Pegasus unit needed at 5:05 |
|---|---|
| **148% (TH-A, as built)** | **0.69** |
| 64% (bonus from their own ~3 stacks; already rejected for the Pegasus and the Frozen enemy, whose own stacks would give 376% / 232%) | 1.59 |
| 40% (no bonus beyond the bounce range) | **2.55** |

What the clip shows for the same pair:

1. **4:36 Enhanced Skill** (same wave, Pegasus aimed, N = 42 + 21 = 63, so the +50% applies to the whole attack). The Stings next to it
   took bounces: Sting 33,804 vs Pegasus 39,005, so **Sting/Pegasus = 0.867**. That is 1.3 / 1.5: the Pegasus carries two extra
   10% DMG-taken layers (the sparkle "2" status). Inferred: Entomon Eulogy's `Monster_SW_Boss_00_DamageTakenUp`; fresh Stings have none.
2. **4:52 Entomon Eulogy death blast** (one Wind hit on every enemy): Pegasus 10,636, Sting 7,878, so **0.741**.
3. At 5:05, after two more Sting deaths (4:52, 4:54) and reinforcements, 0.69 is the continuation of 0.87 -> 0.74. The remaining 7%
   fits one more DMG-taken layer on the Pegasus. 2.55 would need the Stings to take 2.5x the boss's damage, and no source in the
   clip or the data gives that. The Sting's configs have no DMG reduction or DMG-taken modifier besides DamageTakenUp; nor does the
   Pegasus's (`Monster_W4_Unicorn_00_Ability.json`).
4. Aha Instant at 5:15 (same multiplier on every enemy hit): Heartbreaker 5,054, Stings 15,794. Converted to The Herta's hit, this
   puts the Sting final at roughly 90-140% of ATK, depending on the Aha hit's element. That is far from 40%.

So the far enemies carry the bonus (TH-A). The exact 148% is not anchored: the Stings' unit at 5:05 is inferred at about 0.69x the
Pegasus's, against 0.74x seen 13 s earlier. A tight check needs a Hear Me Out where the far enemies took a bounce in a recent action of
the same state. Alternatively, record 3+ enemies of one type where the edge one is aimed and a same-type enemy is 1 and 3 places away.

**4:36 Skill, hit by hit** (a second confirmation of the N >= 42 path, like ledger 22). Line-up: Heartbreaker / Frozen-look enemy (14)
/ **Pegasus (42, target)** / Sting / Sting.
- Bounces: Pegasus 39,005 x 3; neighbours 65,453 and 33,804 x 2; the outer two 16,122 and 8,606 x 1. Counter steps 39,005 -> 177,269
  -> 340,262 (each wave matches to within 3).
- Finals at 1048% / 544%: the near and far Sting both **229,872** (33,804 x 6.8); 445,085 (65,453 x 6.8); 109,631 (16,122 x 6.8).
- The step to 2,390,474 closes with the Pegasus 510,966 (39,005 x 13.1), 5 x 18,288 Tribbie Zone and True DMG 433,335 (a kill),
  again +11.
- The far Sting's wave-3 bounce was a **non-crit 8,606** against its crit 33,804. Inferred: crit multiplier 3.928, i.e. The Herta's
  in-combat CRIT DMG is about 293% (character screen 149.7% + Message 80% + about 63% from team buffs) and her CRIT Rate is below
  100% (1 non-crit in about 22 hits).

## TH-C detail

- 5:05, target panel at 60 fps: 2 -> **15** (reset, E1) -> **16** (two frames: the Skill's +1) -> **17**. The 17 shows about 0.25 s
  before the first damage number, so Aloofly's +1 lands before the first hit, as the config's `OnBeforeHit` says. NouSR adds it after
  the action, which changes nothing because N is read first. After the Skill: **20**. The Frozen enemy (23 + 1 = 24, more than the
  target) died on the final hit. Message then went to the most-stacked LIVING hit enemy below 42, the target: +1 +2. The kit does the
  same: `battle.enemies.ids` drops a dead enemy at once, and its 24 stacks transfer to the Pegasus, capped at 42, so they are lost.
- 4:36, Pegasus panel: 42 -> 15 -> 17 -> **35**. Inferred: Message +3 (17 -> 20), plus the transfer of the 14 + 1 = 15 stacks of the
  enemy killed by the final hit (the highest rank left = the Pegasus): 35. This matches the kit's transfer rule (highest rank, capped
  at 42). It is the first in-game sample for the transfer IN-GAME CHECK in `theHerta.ts`.

## Other open checks this clip bears on

- **DP1 (death blasts use the dying enemy's own Max HP), possible sim error in PF.** The Entomon Eulogy blast at 4:52 hit the
  Pegasus for **10,636**. That equals 50% x 39,394 (the Sting's **base** Max HP) x DEF 0.5 x RES 0.8 x unbroken 0.9 x DMG taken 1.5 =
  10,636.4. The Sting hit was 7,878 = 19,697 x 0.400; the Frozen ones 14,181 x 2. With the PF wave-2 HP x10 (393,940), every blast would
  be about 10x what was seen. NouSR's `deathBlast` uses `enemies.maxHp(enemy)`, which is the PF-scaled HP (wave 1 x5, wave 2 x10:
  stored result max_hp 227,610 = 45,522 x 5). So in Pure Fiction the sim's death blasts are probably 5-10x too strong. The second
  blast (4:54): 14,969 x 2. **Worth a ledger row and a look before trusting PF wave 1-2 chain kills.**
- **PF Boss -3% per kill:** shown in game as a "True DMG" number of 433,335 = 3% of the Pegasus's x10 Max HP (twice at 4:53-4:54,
  once at 4:37, once at 5:10). This matches `src/modes/pureFiction.ts` and the wave-2 HP x10, and it counts in the on-screen
  damage counter.
- **Tribbie's Zone:** 5 Additional DMG instances when 5 enemies are hit, all on the highest-HP enemy (the Pegasus), as the text says.
- **AN2 (Sublimation, no RES change), weakly consistent:** at 5:05 the Frozen enemy (Ice RES 0 if it is a Heartbreaker, broken)
  vs the Pegasus (Ice RES 20%, unbroken) ratio is 1.403 against 1.389 predicted with no RES change. This is not a clean check: the
  Frozen enemy's identity is inferred.
- Test plan "Not urgent" (RV1 Strong Reverberation, Robin E2) and H4 / H5: not in this clip.
