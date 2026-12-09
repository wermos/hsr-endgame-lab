# Recording checks TG1 and TH-E1 from existing recordings (2026-12-09, ledger #?)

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
