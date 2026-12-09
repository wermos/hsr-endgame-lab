# Recording checks TG1 and TH-E1 from existing recordings (2026-12-09, ledger 158, 159)

Question (user, 2026-12-09): two test-plan items, TG1 (Tengoku@Livestream's timing) and TH-E1 (The Herta's Energy between two
Ultimates), asked for new recordings. Recordings we already have should answer them. Answer both from those recordings, and ask for a
new one only for what they cannot show.

Labels: **Observed** = read off the user's recordings (not in the repo; frames in the git-ignored `.work/frames/recording-checks/`,
they show the UID). **Computed** = NouSR (hsr-framework 07e96c2 unless noted) or arithmetic. **Data** = the datamine config.

## 1. TG1: Tengoku@Livestream's +32% CRIT DMG

### Verdict

1. **The buff comes at the Skill Point change that takes the count to 3, before that action's hit.** NouSR already models this
   timing, and one recording confirms it.
2. **The count restarts when a follow-up is inserted inside the turn.** This explains the AS node 2 data point (ledger 106) without
   any change to the timing. NouSR did not model the restart. It does now, on NouSR branch `recording-checks` 341327a (not merged).
3. **TG1 needs no new recording.** One part is still open: does an Ultimate, or a memosprite's inserted action, restart the count
   too? It is in section 1.4 and is not urgent.

### 1.1 The clean turn: recording 2026.12.08 20.04.39 (MoC 1036 Node 1, Hoolay timeline), 0:36-0:46

Archer's second turn of the fight (Observed):
- Mem's "Lemme! Help You!" at 0:34-0:36 gives Archer his turn, at SP 9.
- His first turn (0:16-0:33) had one Skill, 2 SP, so Tengoku was not triggered.
- Three Skills follow on the Decaying Shadow (unbroken), with nothing inserted between them.
- Rin Tohsaka's Joint ATK comes only after Skill 3 (0:45), his Ultimate at 0:49.

Every hit crit. Mem's support adds True DMG equal to 50% of each hit (shown on top of the number, and included in TOTAL DAMAGE).

| Skill | Video | Stacks | SP | Popup (CRIT) | True DMG | TOTAL DAMAGE |
|---|---|---|---|---|---|---|
| 1 | 0:39.8-0:40.2 | 0 | 9 -> 7 | **148,300** (one digit hidden by the True DMG number; = 222,450 / 1.5) | 74,150 | 222,450 |
| 2 | 0:42.3-0:42.7 | 1 | 7 -> 5 | **240,495** | 120,247 | 360,743 |
| 3 | 0:44.8-0:45.2 | 2 | 5 -> 3 (+2 E1) | **324,210** | 162,105 | 486,315 |

How the state was checked (Observed):
- Archer's buff row: at Skill 1's cast one CRIT DMG icon refreshes (Rin's Talent, from his own Skill Point use). At **Skill 2's
  cast two CRIT DMG icons light up together**: Rin's refresh and a new one. The new one is Tengoku, and it appears before the hit.
- Sparkle's Ultimate came at 0:20, before all three Skills, so Cipher is up throughout and every hit crits.

The ratios against NouSR (Computed). The P46 scenario `archer-lc-moc12-node1` (team archer_rmc_p46) has the same wave-1 state at
37.78 AV: Cipher, Figment 3, Guardian, Rin's Talent CRIT DMG and Sparkle's Skill all on, enemy unbroken. The prices are Archer's
kernel requests, crit price = expected x (1 + CD) / (1 + min(CR, 1) x CD):

| | Skill 1 | Skill 2 | Skill 3 | Skill 2 / Skill 1 | Skill 3 / Skill 2 |
|---|---|---|---|---|---|
| Game | 148,300 | 240,495 | 324,210 | **1.6217** | **1.3481** |
| NouSR (buff from Skill 2, at its Skill Point change) | 253,028 | 409,818 | 552,472 | **1.6197** | **1.3481** |
| Buff one Skill later (Skill 3) | 253,028 | 388,135 | 552,472 | 1.5340 | 1.4234 |

- The NouSR timing fits both ratios within 0.12%.
- The other reading misses them by 5.4% and 5.6%, in opposite directions.
- No break or buff change rescues the other reading:
  - With a break at Skill 2, the stack step that the Skill 3 / Skill 2 ratio implies would need Tengoku < 1 (or CRIT DMG ~1,165%).
  - With Tengoku at Skill 3, the implied factor is 0.97 < 1.

The absolute numbers differ from the sim's because the sim's target is the Rocking Rebel, not the Shadow. The ratios cancel every
common factor.

### 1.2 Why the AS node 2 turn looked different: the count restarts at the Joint ATK

AS node 2 recording 06.23.45.29 (as-n2-gap.md section 1), in order:
1. Skill 1 (SP 4 -> 2).
2. **Rin's Joint ATK** (2:30-2:32; it triggers at 3 SP or less).
3. Skill 2 (6 -> 4).
4. Skill 3 (4 -> 2).

The game priced Skill 3 with Tengoku and Skill 2 without it.

**Data:** the set's config `MRelic_324_Main` (`Config/ConfigAbility/Equip/Equip37.json`) has two callbacks:
- `OnListenBpChange`: only the wearer's own Skill Point consumption counts (`ParamEntity` = `ModifierOwnerEntity`, change < 0, flag
  >= 1). It adds to `_BPCount_Sum`, and at >= 3 it adds `MRelic_324_Sub` (the CRIT DMG) at once and sets the flag to 0.
- `OnListenTurnPhase1Begin`: sets the flag to 1 and `_BPCount_Sum` to 0.

So the count lives from one turn-phase start to the next. Read with the Joint ATK as a new phase start, the AS turn gives:
- Skill 1: count 2.
- Joint ATK: count reset.
- Skill 2: count 2.
- Skill 3: count 4, so the buff lands at Skill 3's Skill Point change, before its hit.

That is exactly the state as-n2-gap.md fitted: Skill 1 and 2 without Tengoku, Skill 3 with it, all three within 1.6%. The Node 1 turn
in 1.1 has no insert between Skills 1 and 2, so the buff comes at Skill 2. The two recordings agree.

FS4 (Rin's light cone 23061, Radiant Crown) is the same question, but that config resets on `OnListenTurnEnd`, a different event.
That an inserted Joint ATK starts a turn phase makes it likely that it also ends one, i.e. FS4's "the tally runs on" may be wrong. Not
changed: it is a lead, not an observation.

### 1.3 Engine fix (NouSR branch `recording-checks`, commit 341327a on 07e96c2; not merged)

- `src/equipment/tengokuLivestream.ts`: a `followUp` action started inside a turn restarts the count, and the trigger can fire
  again.
- Two tests (`tengokuLivestream.test.ts`), both failing before the fix:
  - 2, follow-up, 2 does not trigger;
  - 2, follow-up, 2 + 2 does.
- The header records the settled timing and the open part. A `docs/in-game-checks.md` entry was added.
- Suite: 3,464 passed. Build clean. Typecheck in the plain clone: 310 errors, all from the vendored optimizer's path resolution
  (`vendor/`, `src/kernel/fribbels/*`), none in the changed files. This is an environment issue of the fresh clone; the lead should
  re-run it on the main checkout.
- The moves on the stored results are in section 3.

Not changed (a data read, a separate decision): the config counts only the wearer's own Skill Points. The module counts anyone's
(its "by anyone" IN-GAME CHECK). For Archer this changes nothing in his own turns. It matters when someone else spends 3 or more in
a turn: Rin's Enhanced Skill in her own turn triggers Archer's Tengoku in the sim but not in the data.

### 1.4 What is still open

Does an Ultimate, or a memosprite's inserted action, restart the count too (the same `OnListenTurnPhase1Begin`)? The sim does not
restart it.

Checked: none of the existing clips has one between two of the wearer's Skills, with Tengoku off and no Joint ATK. In P46 attempt 2
(07.50), Sparkle's mid-chain Ultimate follows a Joint ATK that already restarted the count, so it cannot separate the two.

A clip that answers it: an Archer turn that starts without Tengoku, with an Ultimate between Skill 1 and Skill 2 and no Joint ATK in
between. Then compare Skill 2 / Skill 1: x1.62 means no restart, x1.53 means a restart. Low priority: the P46 plan casts Sparkle's
Ultimate before Archer's first Skill.

## 2. TH-E1: The Herta's Energy between her two wave-2 Ultimates (J3, recording 2026.12.07 01.44.18.52, 340-389 s)

### Verdict

**Answered by the recording, to about +-4 Energy per reading. TH-E1 needs no new recording.** Every source the sim uses shows up in
game with the sim's size:
- +5 for the Ultimate;
- 3 per target hit (15 on 5 targets, 9 on the 3-target floor) for every ally attack, her own included;
- +30 for the Skill;
- +10 per kill.

The rest of the climb (~+30 over 358-363 s) came from the Judge's attacks that hit her (the Saw on her shield and the Clamps AoE), plus
an Aha / follow-up hit. The sim spreads enemy-hit Energy as an expected share (~2 per enemy action). That is a modelling
approximation, not a missing source.

### 2.1 Method

The Herta's Ultimate icon (slot 2) fills like water: a horizontal level with a bright blue rim along the filled part.

A scratch reader (python, raw RGB from ffmpeg, no libraries) found, per frame at 2-4 fps:
- the water's top row (light-blue rows across the circle);
- the rim's top on the left side;
- the circle's bottom.

The icon has two sizes:
- **in her own turn:** diameter ~131 px, bottom at y 191.5 of the crop;
- **otherwise:** diameter ~111.5 px, bottom at y 197.5.

Fill fraction = (bottom - water top) / diameter.

**Calibration and the mapping.** Fill is linear in the level's height, not in the filled area:
- Right after the first Ultimate (346.5-347.5 s) the level is at 0.08-0.10, then 0.15-0.19 at 348 s. In Energy (x 220) that is ~20
  then ~37. That fits 5 (Ultimate) + 15 (her own Ultimate hit, 5 targets), then + 15 (Tribbie's follow-up). An area mapping reads
  10 then 25, which no combination of sources gives.
- The four single-target ally attacks at 371-384 s step the level by 8-11 Energy each (+9 expected).
- Full (the glowing ring) at 387 s, right after her Enhanced Skill: 185 + 30 + 9 > 220.

Precision: the water's edge varies 2-4 px from frame to frame (her icon art inside the water, the hand over the left rim). That is
+-2-3% of the diameter, **+-4 to +-6 Energy per reading**. Steps of 9 resolve; steps of 2-3 (an enemy-hit share) do not.

### 2.2 Readings vs the sim's sources

| Video s | Event (j3-wave2-decode table) | Level | Energy read (x 220) | Sources summed |
|---|---|---|---|---|
| 342-346 | Ultimate (+5); its hits on 5 targets (+15); Tribbie's follow-up (+15) | 0.09 (347) / 0.17 (348) | 20 / 37 | 5, 20, **35** |
| 350-354 | Enhanced Skill (the Ultimate's action): +30, own hits +15, Pheasant kill(s) +10 each | 0.21 (351, still rising) -> 0.34 -> **0.41 (354)** | 46 -> 74 -> **90** | 35 + 30 + 15 + **10 (one kill)** = 90 |
| 355.8 | Souldragon (an ally attack, 3-target floor) | 0.45-0.48 (356-358) | 99-106 | 99 |
| 357-363 | Aha Laughter (its AoE also shows -1 on allies); an ally follow-up labelled "Pursuer" (359); the Judge's Saw on The Herta's shield (358-359, banner) and Hemotort Clamps on all four allies (360-361) | 0.565 (360) -> 0.625 (363) | 124 -> 138 | +9 (an ally attack) + ~20-25 from enemy hits on her (sim: an expected ~2 per enemy action) |
| 366-369 | Tribbie's Ultimate (2 enemies left: 3-target floor) | 0.655 (371-372) | 144 | +9 |
| 371-379 | Anaxa Basic, Anaxa Ultimate, Tribbie's follow-up | 0.69 (373.5) / 0.74 (377) / 0.78 (381) | 152 / 163 / 172 | +9 each |
| 383-384 | Dan Heng PT Basic | 0.82 (383) | 180 | +9 |
| ~385 | (a Souldragon hit or an animation step) | 0.84 (386) | 185 | |
| 386-388 | Enhanced Skill (natural): +30, own hits +9 | full (387) | 220 | 185 + 39 > 220, so full before her 2nd Ultimate (389) |

From the Ultimate's 5 back to 220 she gained ~215 + ~5 overflow. That matches "J3 regained ~215 in ~56 AV" (test-plan), now
measured source by source.

The one source the sim prices differently is Energy from enemy hits aimed at her:
- the game gives the target a full share;
- the sim gives every ally an expected share.

That belongs to the existing enemy-targeting approximation (the random-target replays price its spread), not to TH-E1.

## 3. Moves of the engine fix on the stored results

**Computed:** `node framework/nousr/run.cjs --check` on NouSR 341327a, with the account export 2026-12-07T04-11-37 and the anchor
export 2026-12-04T20-38-19. 6 of 42 scenarios differ, all of them Archer teams in which a Joint ATK falls between two of his Skills
while Tengoku is off.

| Scenario | Effect |
|---|---|
| `archer-team` | Damage -14k to -16k per run (24-53M), **under 0.07%**. archer_rmc is unchanged in damage (another field differs) |
| `bronya-team`, `ruanmei-team` | Same, under 0.07% |
| `archer-team-pf-node1/2/3` | -15k damage each (~0.05%). **PF points unchanged** (25,640 / 25,600 / 24,720) |

Unchanged:
- every anchor scenario: P46 `archer-lc-moc12-node1` (cleared in cycle 1), `as-user-run-node2` 3,042, the AS / MoC Archer runs;
- every non-Archer team.

No decision moves. The stored results were not regenerated: that is the lead's step after a merge.

## 4. Proposed test-plan / assumption edits (for the lead)

- **TG1:** remove the open item. Settled: the buff comes at the Skill Point change, and the count restarts at an inserted follow-up.
  Keep one optional line ("an Ultimate between Archer's Skill 1 and Skill 2, no Joint ATK, Tengoku off: Skill 2 / Skill 1 = x1.62 no
  restart, x1.53 restart").
- **AR7** (Tengoku counts anyone's SP; Archer's turn is one turn): split it.
  - Data: only the wearer's own Skill Points count.
  - Recordings: the count restarts at an inserted follow-up.
  - Archer's turn stays one turn only while nothing is inserted.
- **TH-E1:** remove it (answered, +-4 to 6 Energy per reading, sources as modelled).
- **FS1:** lower to Low. The "applies at the Skill Point change, before the hit" mechanism is now seen for Tengoku, whose config adds
  its buff the same way, synchronously inside `OnListenBpChange`. Rin's Enhanced Skill pays its points before its first hit (data
  read, review-lc-23061 item 6). Keep it as an optional confirmation.
- **FS4:** raise to Medium, with a pointer to 1.2. Tengoku's count restarts at the Joint ATK. Radiant Crown resets on
  `OnListenTurnEnd`, and if the Joint ATK is a turn phase it may end one too. The check as written (Archer from 5 SP, Skill 1, Joint
  ATK, Skill 2: crown at Skill 2 or Skill 3?) stays.

## 5. Follow-ups (2026-12-10): an Ultimate inside the chain, who counts for Tengoku, Tribbie's queued follow-up (TB-C2)

All from existing recordings. Frames are in the git-ignored `.work/frames/recording-checks/` only (they show the UID).

### 5.1 Does an Ultimate restart Tengoku's count? No recording can show it

**Verdict: unanswerable from the existing recordings.** The sim keeps "no restart" and a test now pins it (NouSR f0cd30a).

What would answer it: an Archer turn that starts with Tengoku off, with an Ultimate between Skill 1 and Skill 2 and no Joint ATK
between them. Then Skill 2 / Skill 1 is about x1.62 if there is no restart and x1.53 if there is one (section 1.4).

Why no recording has one:
- Tengoku lasts 3 of Archer's turns, and every Archer turn with 2 or more Skills triggers it again. So his turn starts with it off only
  at the fight's first chain, or after a one-Skill turn.
- In every such turn on record, the Ultimates come before Skill 1 (Sparkle's, then sometimes Rin's or the Trailblazer's):
  - MoC 1036 Node 1, 2026-12-08 20.04 (section 1.1);
  - the four P46 attempts of 2026-12-09: 07.44, 07.50 (incl. its turn 2 after a one-Skill turn, 34-40 s: x1.6217 / x1.3481, the
    buff at Skill 2), 07.55 and 08.24;
  - the Archer run 2026-12-09 01.37.54 (Sparkle's Ultimate 23-26 s, Skills at 164,778 / 267,217);
  - AS node 2, 06.23.45.29 (no Ultimate in the first chain).
- The mid-chain Ultimates on record come when the buff is already on, so they show nothing:
  - Archer's own, after Skill 3-4: 07.44 at 1:22-1:39, 08.24 at about 2:32 and 3:28, 01.37.54 at 41-43 s;
  - Sparkle's in 07.50 wave 2: after a Joint ATK that had already restarted the count.

Scanned: the four attempts in full at 0.5-1 fps; 07.50 and 06.23.45.29 in the chains in detail.

### 5.2 Tengoku counts only the wearer's own Skill Points (settled)

**Verdict: wearer only.** The config says so, and the AS node 2 recording agrees. The sim now counts only the wearer's own Skill
Points (NouSR bf630a0).

**Data.** `MRelic_324_Main` `OnListenBpChange` counts a change only when `ParamEntity` = `ModifierOwnerEntity` (section 1.2).

**Recording 2026.12.05 06.23.45.29 (AS node 2), in order:**
1. **0:49-0:50.** Archer's talent follow-up (SP 5 -> 6). Archer's buff row then holds 5 icons: Guardian, Rin's Talent CRIT DMG, and
   three team buffs.
2. **0:52-0:58.** Rin's Enhanced Skill ("Bounce", her own turn): SP 6 -> 2 (4 consumed), Gem 35 -> 47.
   - Rin's row gains her Talent buff, and Sparkle's row gains its talent stacks.
   - **Archer's row is unchanged from 56.0 to 58.5 s** (2 fps strip). Every later buff on him shows as a new icon pushed in at the
     left: 59 s (enemy turn), 63.5 s (Sparkle's Skill), 76 s (Rin's Talent at his Skill 1).
   - Under "anyone counts" Tengoku's +32% would have been added here, for 3 of his turns.
   - Archer takes no turn before 1:10 (battle start 0:32; his only action is the talent follow-up).
3. **1:15-1:28.** Archer's first chain, from 9 SP:
   - Skill 1 at 76.5 s: one "CRIT DMG Boost" label (Rin's Talent).
   - **Skill 2 at 83.5-84 s: two "CRIT DMG Boost" labels at once.**
   - Skill 3 at 86.5 s: one label.

**Method check.** The same two-label / two-icon pop shows at Skill 2 in P46 attempt 4 (08.24, 29.0 s). Section 1.1 established that
the buff lands at Skill 2 there. So Tengoku shows as its own HUD icon and label when it is added, and in AS n2 it was added at Skill 2,
not at Rin's spend.

**The damage ratio does not decide it.**
- TOTAL DAMAGE: Skill 1 132,701 (130,706 + Break 1,995), Skill 2 188,460, Skill 3 247,859; then Rin's Joint ATK 229,085 and Skill 4
  275,399.
- Ratios: Skill 2 / Skill 1 = x1.442, Skill 3 / Skill 2 = x1.315.
- Skill 1 hit the right Arm (401207704: Ice / Quantum, 2 Weakness types, so Tenacious Resolve -10%) and broke it. Skills 2 and 3 hit
  the left Arm (4 types with the lent ones, Tenacious Resolve 0, unbroken).
- With the stack step implied by Skill 3 / Skill 2 (x1.460 for 0 -> 1 stack) and Tenacious Resolve, the model gives Skill 2 / Skill 1
  = x1.62 (anyone) or x1.71 (wearer only). Both are far above the game's x1.442. Skill 1 on the right Arm is 12-19% above what the
  model gives relative to Skill 2.
- That gap is open (a lead for the node 2 stage model: Tenacious Resolve on an Arm, or the right Arm's state), not evidence for either
  reading.

**What changes.**
- Only the wearer's own consumption counts: a teammate's spend never triggers the wearer's buff.
- Rin's Enhanced Skill no longer gives Archer Tengoku. Archer's 2 Skills no longer give Rin hers, if she wears it.
- Moves on the stored results, against the 341327a build (`run.cjs --check`; 4 of 82 team runs change, all others identical):

  | Scenario / team | 341327a | bf630a0 |
  |---|---|---|
  | `archer-team-moc12-node2` archer_fuxuan | 63,051,611, cleared in cycle 10 | **53,132,417, not cleared** (all four downed in cycles 9-10) |
  | `archer-team-moc12-node2` archer_hyacine | 61,089,274, cycle 11 | 61,074,490, cycle 11 |
  | `archer-team-moc12-node2` archer_robin | 31,800,011, not cleared | 31,780,912, not cleared |
  | `as-user-run-node2` archer_hyacine (anchor) | 41,212,324, 3,042 | 41,205,148, **3,042** (score unchanged) |

- The Fu Xuan line is a threshold case: the clear in cycle 10 came just before the team went down in the old run. It is not in
  Starward's banked MoC plan (Node 2 = Elation).
- P46, the PF points, the other AS scores and every non-Archer team are unchanged.

### 5.3 TB-C2: does a second ally Ultimate while Tribbie's follow-up is queued give a second follow-up? No recording shows it

**Verdict: unanswerable from the existing recordings.** The sim's one-follow-up-per-Ultimate is neither confirmed nor refuted.

What it needs: two different allies (neither has triggered her talent since her own last Ultimate) casting Ultimates back to back,
the second queued before her follow-up for the first one runs. Then count her follow-ups.

What the recordings show:
- **Every ally Ultimate is followed by its own talent follow-up before the next ally acts.** None has two allies' Ultimates back to
  back.
- **J3 (2026.12.07 01.44.18.52, MoC n3)**, from the wave 1, wave 2 and phase 2 decodes:
  - Anaxa 37-39 -> follow-up 40-41;
  - Dan Heng PT 47-49 -> 52;
  - The Herta 67-72 -> 73-74;
  - Anaxa 122-127 -> 128-129;
  - Dan Heng PT 153-155 -> 157;
  - Dan Heng PT 228-231 -> 232-233;
  - Anaxa 241-243 -> 244-245 (after Tribbie's own Ultimate at 236-239);
  - The Herta 262-265 -> 266-267;
  - wave 2 at 288-298, 334-336, 342-346, 371-379 and 389-393;
  - phase 2 at 434-448, 455-465 and 698-703;
  - two phase 2 stretches are decoded only in summary (580-616, 667-695). In both, the allies' Ultimates are separated by other
    actions (a Basic ATK, Anaxa's Skill), so neither is a TB-C2 case.
- **PF 2028 node 2 (2026.12.07 23.58.06.02)**, scanned in full at 0.5 fps, the Ultimate stretches at 2 fps:
  - H2 (Robin / The Herta / Hyacine / Tribbie): Hyacine 31.5-34 -> follow-up 35.5-37. The wings at 20.5-22 are Robin's Skill (Pinion's
    Aria), not her Ultimate.
  - H1 (Anaxa / The Herta / Hyacine / Tribbie): Hyacine 106-108 -> 109-110; Anaxa 117-121 -> 122-123; The Herta 203-206 -> 207.5;
    Hyacine 261.5-265 -> 265.5-267.
- **No other recording has Tribbie:** 01.37.54 and the MoC attempts are the Archer team; 23.48.25 is the Elation team.

**The fix, if a recording shows 1 follow-up (described, not built).** In `src/kits/tribbie.ts`:
- Today she performs the follow-up synchronously inside the ally's `actionUsed` (`talentFollowUp()` at once).
- The data reading (`TurnInsertAbility Avatar_Tribbie_00_Insert`, `PreCheck AbilityOwnerInsertUnusedCount 1`, the ally's tag removed
  first) needs a "queued insert pending" state:
  - a `pending` flag set when the insert is queued and cleared when her follow-up starts;
  - a second ally Ultimate while `pending` still adds that ally to `talentUsedBy` (the tag is spent) but queues nothing.
- That needs the engine to let the next queued Ultimate run before the inserted follow-up. Today the follow-up runs inside the first
  Ultimate's reaction, so a second Ultimate can never see it pending. So it is an engine change (an insert queue with the game's
  ordering: Ultimates queued by the player before inserts), not a kit-only one.
- Size: kit ~15 lines plus tests. The engine's insert queue is the larger part: the timeline's action ordering, every kit that inserts
  follow-ups from `actionUsed`, an estimated 100-200 lines and a full-suite re-baseline.
- Recommend: only after a TB-C2 recording shows 1.

### 5.4 Proposed edits (for the lead)

- **AR7:** the wearer-only half is now settled and built (bf630a0). Keep only "an Ultimate / memosprite insert restarts the count?"
  open, with 5.1's reason that no recording has it.
- **TG1 optional line** (section 4): add "no existing recording can show it (5.1)".
- **TB-C2 / TB2:** keep. Add "not in J3 or PF 2028 n2 (5.3); needs a staged recording: two allies with full energy, the second
  Ultimate tapped during the first's animation".
- **Starward:** if Archer + Fu Xuan on MoC Node 2 matters for a later period, re-run after the merge (5.2 table).
- **Stage model lead (AS node 2):** the first chain's Skill 1 on the right Arm is 12-19% above the model relative to Skill 2 on the left
  Arm (5.2). Candidates: Tenacious Resolve on an Arm with 2 Weakness types, the right Arm's state before its break.
