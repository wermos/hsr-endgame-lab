# CLAUDE.md "Current state" to 2026-12-26 (verbatim)

Moved from CLAUDE.md on 2026-12-26 (maintenance plan 2.9). History; the live state is in CLAUDE.md, `playbook.md` and the ledger.

## Current state (2026-12-20)
- **MoC 1037 "Echo of Darkness" (2026-12-14 to 2027-01-25; prediction P57 on NouSR addffec, supersedes P53):** every enemy mechanic
  built (not run, warnings: Meiotic Division H37-5, Revelry); Nemesis pick and line-up lead are searched settings. No trusted
  full-stars plan: Archer / Rin / Sparkle / RMC (Archer as Nemesis, n1_video; 52% within 1 per attempt) 1, Phainon / Dan Heng PT /
  Sunday / Bronya 14 (Bronya now ahead of Ruan Mei), Elation 2 = 17 on current gear (`playbook.md`). **Node 1 banked 2026-12-24 at 1,
  first attempt (rec-2346, ledger 231: held-out pass; MT1-MT3 / H37-1 settled; H37-5 no split seen, matching neither data reading).**
  Bronya had no Link Rope: wear Broken Keel 14634, Node 2 clears 50% -> 63.5% per attempt; her signature cone is the best of 7 (ledger
  232). Priced by attempts (ledger 233): the run found a rope on its own; The Herta's team with Herta on Head 13235 clears Node 2
  within 9 in 3.5% per attempt (the only full-stars path; playbook). Starward's EV
  pick (2 + 5 + 3 = 10 with moves) is not trusted: its Node 2 The Herta team clears within 7 in 6.5% of drawn attempts. Since
  ledger 221 War Armor's fixed self-hit speeds Node 2 (Furiae Praetor / Warrior) and Break x0.9 downs Phainon / Ruan Mei on Node 1
  (bisected, P57). Error bar unvalidated (test-plan Session M). Original Silver Wolf not a candidate yet (light cone 22000, Skill implant).
- **PF 2028 (to 2027-01-11): banked 2026-12-20, 25,800 + 33,840 + 40,000 = 99,640, Prismatic** (ledger 223, P58 observed): Node 2
  Archer / Rin / Sparkle / RMC, Delirium, n1_video, Archer on Link Rope 20913 (rec-0151): 33,840 vs EV 37,520, seed rank 81 / 200
  (median 34,360, 5-95% 31,200-37,320): held-out pass. Nothing left to play; out of the playbook (user 2026-12-20).
- **AS "Navigator's Netherveil" (to 2026-12-28; prediction P56 on the calibrated engine, supersedes P55):** Sparxie team (Demon City's Collapse; banked 3,747) /
  The Herta / Anaxa / Tribbie / Hyacine 3,241 with The Herta's Head 11000 / Phainon / DHPT / Sunday / Sparkle 3,392 = 10,440 (10,380
  with Node 1 banked; Prismatic 10,200). **Banked 2026-12-18: 3,747 + 3,247 + 3,249 = 10,243, Prismatic** (ledger 210; The Herta wore Head 11649).
  Both calibrations merged 2026-12-18 (NouSR c09234f): Node 3 sim 3,274 vs game 3,249 (ledger 211 / 213: the Knight's extra action, an
  enemy turn's last action sets its next turn; statue field damage still high); Node 2 (ledger 214): Atrophy DMG is fixed damage, Glass
  Ball Max HP, survival-aware play (Starward default): The Herta team EV 3,018 vs game 3,247, clears 69% of drawn runs (P(down) ~31%).
  Starward AS rerun on c09234f (P56, supersedes P55): best 10,260 (Sparxie team / Archer / Rin / Sparkle / Hyacine / The Herta /
  Anaxa / Tribbie / DHPT), runner-up 10,229 (the played teams): within the bars of the banked 10,243; nothing to replay, no relic moves.
  Statue-field fix 2026-12-19 (NouSR e36697a, ledger 215): the statues' RES down was counted twice; The Herta / Anaxa on Node 3 now
  gets downed (2,789 -> 1,011), so P56's best roster no longer holds (its Node 3 team); the played teams stand (Phainon n3 anchor +0.5%).
- Hit pricing 2026-12-19 (ledgers 216-219; registry `framework/validation/recordings.md`, AGENTS.md V7): every readable hit of the
  AS n2, PF n1 and MoC 1036 n1 / n3 recordings priced on e36697a, tagged held-out / in-sample. Built (user: data-backed only, NouSR caf3d91,
  ledger 220): Tenacious Resolve counts applied Weaknesses (AS n2 The Herta anchor -7.1% -> -4.7%). Not built, written up for later
  in `framework/validation/fixes-pending-2026-12.md` (F1-F15): Concordant Truce x1.31 and Truce hits gated by War Armor / Book-Smart, War
  Armor's self-hit is fixed damage, Sparkle's Skill share leaves out Mem's buff (Archer ~2.3% high), Lushaka's +12% ATK follows the
  line-up's first slot (scenarios' order is a setting), Break DMG x0.9, the phase-2 unbroken Judge x10/9.
  Built the same day (user: build what the data and recordings support; NouSR addffec, ledger 221): F1, F3, F6-F8, F5's debuffs, F12
  as the Starward setting `lead=<member>` (Lushaka wearers). The Truce's attacker level: built 2026-12-20 (ledger 224, below). Moved: PF The Herta / Anaxa n3 18,320 -> 15,800 (Book-Smart), Phainon team PF n2
  22,000 -> 24,080, Archer / Rin / Sparkle / RMC -2.2% damage (MoC 1036 n1 still C1); every anchor inside its bar.
- Optimizer chain 2026-12-17 (ledger 209; farm skipped by the user): Recon best Tribbie 120 boxes 0.97 +- 0.15 bars (Hyacine / Sunday /
  The Herta ~0.72); nothing clearly worth levelling (best 28100, E[gain] 0.03 bars). Resets at 04:00 CST = 01:30 IST.
- Engine: NouSR bd63626 (2026-12-23; ledger 227): adds Passkey (20013), Memories of the Past (21004), Meshing Cogs (20012); no stored
  result moved; none beats the cone it would replace. Before that: NouSR fed7df3 (ledger 226): Make the World Clamor (21013). Before that: NouSR 3fabff3 (2026-12-20; ledger 224, user): the Concordant Truce at the stage's level (85; PF-T2 settled by rec-0151's 21
  hits to the unit), cut by an unbroken Safeguard (x0.4) and raised by a broken one (+0.5) and by Juvenile Sting's Entomon Eulogy layers
  (now also on PF Node 2's Sting 8022010); SFG1 settled by data (a DMG reduction). The Moonlit Pegasus has no DMG-taken passive (data).
  PF stored results moved (Node 2 down: Heartbreakers x0.4); PF 2028 is banked, no decision moved. Suite 3,883 green.
  Before that: NouSR addffec (2026-12-19; ledger 221): fixes backed by data and recordings: Sparkle's Skill share leaves out Convert-type
  CRIT DMG (Mem's buff; 978cc2e), Break DMG x0.9 (bc5c01c), Concordant Truce cut by War Armor / Book-Smart, taking a War Armor layer
  and the registered enemy debuffs (Tribbie's Zone, Woe's Whisper), War Armor's self-hit fixed damage (addffec). Suite 3,878 green.
  Starward MoC / PF rerun on it (P57 / P58). Before that: NouSR caf3d91 (2026-12-19; ledger 220): Tenacious Resolve counts Anaxa's applied Weaknesses (data `ByHasStanceWeak`).
  Suite 3,871 green. Before that: NouSR e36697a (2026-12-19; ledger 215): a set Weakness's RES down no longer stacks on the kernel's RES 0 for a weak enemy
  (AS Node 3 statues; the per-hit Stardeath Verdict ratios now equal rec-0023's). Suite 3,870 green. Before that: NouSR c09234f (2026-12-18; ledger 213 / 214): merges as-n3-followups (an enemy's next turn follows its turn's last action's
  DelayRatio) and as-n2-calib (the Guide's Fragrance of Death turns, fixed Atrophy DMG, Death Rattle ends at 0 HP, Tribbie's Glass Ball
  battle Max HP, survival-aware policy pieces). Suite 3,869 green. Before that: NouSR fdd960b (2026-12-18; ledger 211): merges as-n3-calib (AS Node 3: the Knight's per-turn extra action, statue Weakness by place,
  taunt-summons, enemy self-shields; `--enemy-log`). Suite 3,843 green. Before that: NouSR a2af05e (2026-12-17; ledger 208): merges perf-pass (Fribbels pin 96abed7, patch F7; optimizer early stopping B, A1 opt-in,
  parallel checks) and nemesis-pick (player picks, `teams[].picks`). Suite 3,833 green. Before that: NouSR f097dd5 (2026-12-14; ledger 207): merges moc1037-gaps (every MoC 1037 enemy mechanic; the Rocking Rebel also moved
  MoC 1036 Node 1). Suite 3,816 green. Before that: NouSR 74da511 (2026-12-14; ledger 204): merges reset-moc-1037 (MoC 1037 period module and stages; Node 2's The Giver /
  Savage God / Conquer or Be Conquered on new generic pieces: untargetable holder, turn link, paired / absorbed summons; the
  Distribute split on every stage, which moved two AS Node 2 non-anchor results). Suite 3,765 green. Before that: NouSR cde1bc3 (2026-12-14; ledger 184-199): merges pf-cc (Strong Reverberation + the Envoy's lock and Cocolia's Freeze
  in the drawn runs only, Archlotus Happiness / Puppet in EV), pf-dmg WITHOUT the AS n2 Fragrance of Death (Book-Smart, Safeguard,
  the Corroded Axe's Bitter Fracture, Frost Crush delay, enemy debuffs on allies; the Fragrance build 1c4a3eb waits on NouSR
  branch pf-dmg) and loose-ends (AN-R2: Anaxa's Technique implants the team leader's Type; The Herta's hit counts include enemies
  her action defeats; retaliation once per game attack; Sparxie / SW LV.999 Technique damage; enter-battle effects on later
  enemies; `--log` any count). Suite 3,734 green. Before that: NouSR 927ac78 (2026-12-13, on a835bf7 below: Genius of Brilliant Stars prices an applied Quantum Weakness 1a97fc0
  (ledger 167); Sunday's summon pull re-applied ac7851e (DH-IG2 settled); the Furiae Philosopher's War Armor and PF 2028 n3's
  Fatal Mockery / Laughter's End / the Wand's charm d71b947 (170-174); recheck-fixes dee9954: Hoolay's rage loop by phase,
  Phainon's Coreflame by the skill's game selection, Truce hits on enemies above 0 HP (175-177); pf-n2-gaps 0faf314: Living
  Eternal Flame, War Armor Energy on a killing attack, undecoded enemy passives as run warnings (179-180); 2da74e1: the collab characters' target-selection rows (182); 927ac78: Living Eternal Flame's SPD reaches the kernel (183). Suite 3,634 green.)
  Before that: NouSR a835bf7 (= 5335048 re-signed as d7bbe46, plus a32755f: the kernel id renamed to the re-signed vendor commit d782c9b,
  no number moved; plus the setting-mc merge abc96c0: crits and enemies' targets of allies drawn in the opt-in Monte Carlo, EV path
  unchanged, ledger 162; plus a835bf7 (= 08c6551 signed): the Decaying Shadow's Imprisonment of allies, drawn in the Monte Carlo
  (`--random-draw ally-cc`), EV run unchanged (ledger 162); Punchline and Certified Banger reach Fribbels uncapped: the game has no cap, Fribbels' UI sliders clamped them at 100 / 200 (ledger 160); Tengoku@Livestream counts only the wearer's own Skill Points and restarts at an inserted follow-up, settled from recordings (ledgers 158, 159); Grit counts a chance-weighted Punchline gain as its share (ledger 153); a dispelling phase change removes
  Anaxa's implants (155); Anaxa's implanted Weaknesses count for toughness (ledger 149); SW LV.999's Technique box at every wave
  entry (148); policy quantity `acted_this_turn`, Monte Carlo draws the Top Loot Box effect (ledger 144); opt-in Monte Carlo over random enemy targets `nousr run --random <n>`, EV path unchanged (ledger 140); hoolay-gaps: Moon Rage pack timer, the MoC period's Laughter / +5 Punchline for every team, Aha keeps
  its gauge at the MoC wave change (ledgers 135-137); Phainon Low / Info triage PH-L (134); memosprite kill energy (125), light
  cones 23046 / 23061 (120), as-n2, review triage, fail-fast, re-review fixes (116, 119, 124), Concordant Truce order (117),
  Pheasant AI (122); Sunday's summon pull 1f47b19 held for the DH-IG2 clip). Suite 3,481 green. On f71d758 the default play
  gives Phainon MoC n3 10 (= game, promoted: ledger 141 / 145) and The Herta + DHPT n3 11 (= game, kept a gap: its wave 1 ends a
  cycle early, wave-1 anchor KNOWN-FAIL; causes decoded in ledger 142). In-flight: `.work/STATUS.md`.
- Kits: 28 character kits registered (reviewed-current / reviewed-stale / upstream-only counts: kit-status.md; 5 went stale on
  2026-12-08 through the re-review fixes) and
  69 light cone / relic modules (Make the World Clamor 21013, ledger 226; Passkey 20013, Memories of the Past 21004, Meshing Cogs 20012,
  ledger 227; all 2026-12-23); which commit each review covered, what changed since, open checks and anchors:
  `framework/validation/kit-status.md` (S5). Elation path: `src/battle/elation.ts`, `docs/elation.md`, `elation-checklist.md`.
- Anchors (error bars in `framework/optimizer/objective.ts`): AS n1 Elation +-5% (sim ~3,766 vs game 3,747); AS n2 archer_hyacine
  +-10% (-8.0% with the recording's targeting and survival play, ledger 106 / 214; The Herta team rec-0041 -4.7% on caf3d91, ledger 220); AS n3 Phainon team +-5%
  validated (-0.8%, ledger 213; +0.5% on e36697a, ledger 215; anchor a pass since 2026-12-20, in-sample: rec-0023 fed 211 / 213 / 215, ledger 225); MoC Phainon n3 [-2, +1] cycles (sim 9 vs game 10 / 11 since PH-SD on 0faf314: known failure, user 2026-12-13, ledger 176 / 181; the user's runs may not be the best play), Elation n2 [-2, 0], The Herta + DHPT
  n3 [-3, +1] (sim 13 vs game 11 on c09234f, widened by the spread rule: user 2026-12-18, ledger 213; its wave 1 now = the recording); PF n1 Elation [-16%, +28%] (widened 2026-12-20 by the spread rule on 3fabff3, ledger 225) (EV clears in cycle 3 = game, clear anchor promoted, C3 325.8 AV on 3fabff3 (342.2 before the Truce's level 85) vs game ~290-300 still a gap; ledger 153 / 160 / 198 / 224); PF n1 Herta (4-star) / The Herta / Tribbie / DHPT (Delirium) +-5% (points: sim 25,680 vs game 25,800 on addffec (25,760 on cde1bc3), recording rec-0933, ledger 203); bars include the random-target spread (ledger 143 / 145); other teams nominal. Default targeting prices AS n2 on the Guide: Starward's AS n2
  values: the targeting search (ledger 132) found the default best or tied on every clearing team (Arm play within the
  bar; roster unchanged).
- (MoC 1036 ended 2026-12-14; history.) MoC 1036 Node 1: Archer / Rin / Sparkle / RMC clears in 0 Cycles Used with two relic moves and the creators' play order (P46;
  re-run after EA-8, still 0). New (2026-12-10, ledger 162): with Rin in a 4-piece Eagle of Twilight Line from relics no
  cleared node uses (22906 / 8183 / 6240 / 8139) the same play reaches 0 Cycles Used in ~29% of attempts vs 13% on J1's gear
  (1,000 runs each): test plan J1-b (J1 kept). J1-c (Starward's chance search): J1-b + Rin's Rope 7871 (ERR) 38.9%; the Eagle advance
  carries it, Sparkle's SPD buys nothing (wave 2 restarts the cycle; test plan "Why it works"). Relics of a cleared MoC node can't move to another node (user: it resets that node). **Banked in game: Node 1 = 0 (2026-12-10, J1-c gear + Archer's Body 30918 + Sparkle's Head 3342, sim 44.1% per attempt, 27.0% with Imprisonment drawn; Starward 34 remaining, new record)**, Node 2 = 1 (Elation), Node 3 = 10 (The Herta / Anaxa / Tribbie / DHPT, J3; the Phainon n3 runs were tests, his team
  shares Sparkle with Node 1): 0 + 1 + 10 = 11, full stars. Test plan Session J.
- Starward 2026-12-10 on NouSR 5335048 + export 2026-12-10T02-04-25 (chain11, ledger 161; Starward only, user): MoC banked
  (0 + 1 + 10 = 11; generic search 17); PF The Herta / Anaxa / Tribbie / DHPT, Archer + RMC, Elation 99,000 (P(no down) 67%; Archer +
  Robin fell with the export's re-equipped Sparkle / Robin; all within bars); AS same roster 10,443. chain10 (07e96c2): ledger 157.
- Runs 2026-12-09 on NouSR fdd43c5 (chain9, ledger 152, replacing 139; farm not rerun; `framework/optimizer/runs/*-2026-12-09.*`,
  `starward-*` superseded by chain10): MoC banked (P46 is the plan: 0 + 1 + 10 = 11); PF The Herta / Anaxa / Tribbie / DHPT on Node 1,
  Archer + Robin, Elation (101,904; P(no down) 52%: Archer + Robin n2 48%); AS EMC team / The Herta + Anaxa / Phainon (10,441); no
  relic moves, no relic clearly worth levelling (best 37%); Recon best 0.375 +- 0.08 bars (The Herta 120 boxes; was 0.99 Tribbie /
  Sparkle: unstable, re-check before ~12-20); set ceiling: keep every set. Farm (2026-12-08): planar Smelted Heart (tiny).
- Standards (user, 2026-12-08): adopted S1 (`framework/check.mjs`), S3 (anchors as checks, incl. showcase clears), S5, S7
  (`failure-classes.md`), S8 (area prefix in commit subjects), S9 (`framework/validation/briefs/`), S10, S11, this split; S2 (CI)
  left out for now; S6 waits for a reset; S13 later (`framework/endgame/standards-proposals-2026-12.md`).
- In-game sessions left: `framework/validation/test-plan.md` (done: `completed-tests.md`). History: the ledger and
  `framework/archive/CLAUDE-2026-12-05-before-condense.md`.

# CLAUDE.md "Account" and "Deadlines and open items" before the 2026-12-26 cut (verbatim)

## Account (old)
- Sparkle is the buffed version (ability_version 1). Archer E1, Rin E0, Phainon E1, The Herta E2.
- Generalist supports also owned: Ruan Mei, Bronya, original Silver Wolf (1006, ability_version 1 = Nova Flare buffed). Ruan Mei
  and Bronya kits exist and are reviewed (`ruanMei.ts`, `bronya.ts`; kit-status; ledger 71 / 119), with scenarios
  `ruanmei-team` / `bronya-team` (each in Robin's slot of the Archer team), but neither is in Starward's default candidates
  (`framework/optimizer/starward.ts`), so the roster search never fields them. Original Silver Wolf has an upstream kit (`silverWolf.ts`, buffed version; kit-status
  "upstream-only"), not in the candidates either.
- Scenarios follow the newest export (`"account": "../../archive_output-*.json"`); anchors of recorded runs stay pinned to their
  recording's export (2026-12-04T20-38-19, ledger 50; J3 2026-12-07T04-11-37). A new export moves results: `run.cjs --check`.
- AS period id: the live "Navigator's Netherveil" is datamine group 3022 (11-16 -> 12-28); our `as-3023-*` files come from
  3023 (identical stages and buffs). Fix the label at the next reset (`new-reset.md`).

## Deadlines and open items (old)
- Speed and maintainability plan (2026-12-25, ledger 236): `framework/maintenance-plan-2026-12.md`. Decisions 2.1-2.11 wait for
  the user; the roadmap's exact items (3.x) need none. Engine plug-in mechanics (3.3) are due before MoC 1038 (~2027-01-25).
- Deferred decision (user, 2026-12-09): score Archer + Hyacine on AS n2 with the recorded left-Arm play (3,227, clears under
  every buff, anchored) instead of the default Guide play (3,361, clears only with Unstoppable Momentum, unrecorded)? Recommended:
  Arm play; needs a per-team targeting setting in Starward. No effect on today's roster (ledger 132).
- Open: DH-IG2 clip (Sunday fix); the AS n2 targeting search; F-11 convergence run; PV-4r; retaliation per game attack
  (Herta-1013 #26).
- History scrubbed (2026-12-10, user): the home path (a personal name) in 5 file versions of the unpushed main commits (F-01's
  `upgrade-2026-12-06.*`, `conductor-dmg-gap.md`, the 348777e crash log) was removed before the next push.
- Signed commits (2026-12-10, user): SSH signing (`gpg.format ssh`, `commit.gpgsign true`) in main, NouSR and the vendor fork;
  every own commit of the three was re-signed, so EVERY commit hash in this file, the ledger and result files dated before
  2026-12-10 is pre-signing (e.g. NouSR 5335048 = d7bbe46): old -> new for all three repos in
  `framework/validation/history-rewrite-2026-12-10.md`. The user force-pushes the three repos once.
