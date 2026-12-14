# In-game test plan: what's left to do

Only open items. Finished sessions and settled questions are in `completed-tests.md`; results are in `ledger.md`.

Every item is a **falsifiable prediction** written down before you look, or a **recording** that settles an open
assumption (IDs refer to `assumptions.md` and `tools/nousr/docs/in-game-checks.md`). Any miss is investigated before
anything built on it is trusted.

General: record with ShadowPlay (the user's recorder; Windows' Win + Alt + R or OBS as fallbacks), auto-battle off, techniques used unless stated. You don't need to narrate or pause: I step through the
recording frame by frame (the game's pause screen hides the battle, so pausing shows nothing). Anything that needs a tap (an
enemy's Weakness list, a buff icon, the Action Order) is done while the game waits for your input on your own turn. Every new recording is also scanned for the open checks listed under each session and in "Not urgent".

The predictions below come from the runs of 2026-12-08 (`framework/optimizer/runs/starward-*.log`; ledger P45, P46,
P48, rows 100-110): engine NouSR 8d16338, export 2026-12-07T04-11-37. **No relic changes are recommended in PF or AS.** MoC
Node 1 needs two relic moves (J1). Since then (2026-12-08 / 09) the engine took the Phainon, The Herta / Dan Heng PT, Fu Xuan
(Skill at Matrix turns left <= 1), Pheasant and memosprite kill-energy fixes (ledger 116-125). A rerun on NouSR 2bf378e
(2026-12-09, everything except farming) landed: same rosters, PF 102,540 (was 101,604), AS 10,424 (was 10,412); numbers below
updated. A second rerun on NouSR f71d758 (Moon Rage pack timer, the MoC period's Laughter for every team, Phainon Lows;
ledger 139) changed no PF or AS number and no roster. P46 (Session J) does not move.

---

## Session J: Memory of Chaos 1036, Node 1: open video items
Node 1 is banked at 0 Cycles Used (2026-12-10, J1-c gear; Starward 0 + 1 + 10 = 11, full stars). The plan, the J1 / J1-b / J1-c
gear tables, the play rules and the 0-cycle odds moved to `completed-tests.md` (Session J); play J1-c as written there for any new
Node 1 recording.

What I read from any Node 1 video:
- **ST3 (Summon the Pack's speed):** at Hoolay's **first wave-2 turn** (~57 AV into wave 2) the **Summon the Pack** entry in
  the action order should show **~39** AV (SPD 105, unscaled; ~16 would mean the old scaled speed). (The Moon Rage countdown
  half is settled: 96, ledger 127.) Also where the Pack's entry moves when Moon Rage starts (ledger 128).
- **MR6:** if Hoolay is broken when the 6th enemy attack lands, does the Moon Rage banner still come? (FV2 settled 2026-12-09: the Shadow
  Imprisons; ledger 146.) **MR2 (half settled):** Hoolay's own attacks gave +2 Irate each (clip 12.10 01.38: 3 -> 5 -> 7); does a
  wolftrooper's attack also add one? (MR3 settled from the same clip: `completed-tests.md`.)
- **KE2 (memosprite kill energy, ledger 125):** a Mem hit (Baddies! Trouble!, or Mem's half of the Enhanced Basic) that defeats an
  enemy RMC's own hits had not: RMC's Energy should rise by Mem's skill energy **plus 10 x (1 + ERR)** for the kill (without the
  kill credit, only the skill energy). Her Energy before / after in the recording is enough.
- **RMC-EB:** RMC's Energy across one Enhanced Basic ATK: expected **+30** once (not +60). **RMC-E4M** only matters at E4.

## Session K: Apocalyptic Shadow "Navigator's Netherveil" (prediction P45)
Recommended roster: **10,424** (Prismatic 10,200; rerun 2026-12-09). Node 1 is done (K3: Sparxie team + Magic Time, 3,747); the sim
now slightly prefers **EMC in Sparxie's place with Demon City's Collapse (3,806 vs 3,760)**: inside the bar, either is fine.
Record each node **from the start through the score screen**.

**K1, Node 2 (Guide of Withering and Decay): now the most valuable clip.** The node 2 model is unsupported since the
Steadfast fix (ledger 105: ~18% of damage missing; investigation `as-n2-gap.md`).
1. The Herta / Anaxa / Tribbie / Hyacine, Finality's Axiom **"Unstoppable Momentum"**, current relics. The Herta aims at
   **the Guide**. Anaxa's Skill only at **2+ SP**, Tribbie's only at **3+ SP**.
2. What I read: hits on the Guide before / after the Arms break (AS9), the Frenzy icon (AS8), Anaxa's Sublimation vs the
   Guide's out-of-turn actions (AN-C6).

**K2, Node 3 (Silver Knight): no anchor yet.** Phainon / Dan Heng PT / Sunday / Sparkle, **"Land of Fertility"**, Dan Heng
PT's Technique with **Phainon leading**. I read the Knight's first turns and statues (AS11) and PH-C / PH-E. (DH-IG2 and PH-SD
were answered from the 2026-12-07 Phainon clip: `completed-tests.md`.)
**P49 / PH-H (Phainon's countdown, ledger P49):** right after his Ultimate (E1, Thus Burns the Dawn, no kill during the
transformation) the final-hit entry in the action order should read **142.9 AV** (0.66 x 106 SPD; 161.2 would mean base SPD 94).

## Session H: kit checks from the FiniteHSR comparison and Herta's review
Why each check matters and what each outcome means: `review-finitehsr-2026-12.md` section 5 (TH-*) and
`review-herta-1013.md` (HE*). Any fight works unless stated: these settle how a kit works, not a stage score. Play manually
and just record: I step through the video for the moments named below.

**H4, Herta (4-star) in Pure Fiction (HE9, HE1, HE2, HE3).** Needs Herta (4-star) fielded in PF (the 2026-12-12 I3 clip had Dan Heng PT); TH-D settled (`completed-tests.md`).
1. I am looking for one moment: an ally **kills an enemy that was above 50% HP** while a **reinforcement spawns** at the
   same time. **Expected:** Herta still makes her Follow-Up (HE9; if she doesn't, reinforcements cancel her triggers).
2. From the same video: count Herta's Follow-Up hits when several enemies drop under 50% at once (HE1: one hit per enemy)
   and note her Energy before and after one Follow-Up (HE2: +5 per hit).
3. **HE3 (E6):** Herta's own Skill fills her Energy and she casts her Ultimate at once (before the next unit's turn): is the ATK
   buff icon still there on her next turn? **Expected:** gone (NouSR).
4. **TH-T / TH-R (fixed 2026-12-08, ledger 124):** when an enemy carrying Interpretation dies, its stacks move one at a time to
   the highest-rank enemy below 42, ties by current HP (an elite already at 42 does not take them). Any PF frame of The Herta where a stacked
   minion dies next to an elite shows it.

## Session L: recordings that settle today's open points (2026-12-09; all optional, none blocks a decision)
Each is one replay you can record whenever convenient; what to look at is listed so a plain recording is enough.

**L1, PF 2028 Node 1, Elation (the I1 line-up and play).** Bullets 1-3 of the old list were answered from I1 itself (2026-12-13:
`completed-tests.md`, "Answered from existing recordings"); a new recording is only needed for the two below, and only with an
Action Order tap on your turn right after Pearl's Ultimate. Record through the score screen (ledger 140, 144; job elation-pf-n1): the sim is
~55-80 AV slower than your I1 run (sim 370 AV, cycle 4; your ~290-300, cycle 3; faster than every random-target run). The
"Punchline 4 -> 24" of row 144 is settled: it is Welcome to the Cosmic City's +20 after Silver Wolf LV.999's Ultimate (I1 3:36-3:37).
- **Silver Wolf LV.999's Technique box at the wave-2 and wave-3 entries** (built: ledger 148; always a Bean in the data): only the
  box's name is missing. I1 showed the damage (1:50: 525,546; 2:49: 129,411) and +3 Punchline each time (a Bean, inferred).
- **Pearl's Ultimate:** where Silver Wolf LV.999 sits in the Action Order right after it (does she also get pushed forward 30%,
  on top of her extra turn? `in-game-checks.md`).

**L2, MoC 1036 Node 3, The Herta / Anaxa / Tribbie / Dan Heng PT (the J3 line-up)** (ledger 138, 142): settles why the sim
ends wave 1 a cycle early (the wave-1 anchor is a known failure; the clear's 11 = 11 is not promoted until wave 1 matches).
- **Dan Heng PT's first turn: use his Basic ATK, not his Skill** (J3 used the Skill at SP 3; the sim uses the Basic). With the
  sim's play the two runs can be compared turn by turn.
- **Anaxa's implanted Weaknesses** (modelled since ledger 149; J3 at 425 s showed the Judge's phase change removes them: fixed on
  branch j3-wave2-decode; this checks the model further): after each Anaxa Skill, a screenshot of the target's
  Weakness icons (tap the enemy), and any break by an element the enemy is not innately weak to (J3: Tribbie's Quantum Basic broke
  the Envoy at 93.5 s).
- **Strong Reverberation** (RV1 below; modelled in the drawn runs since ledger 184): rec-2038 showed the 70% push-back and that
  Firewall's dispel keeps it; still open: with no dispel, does the ally's next turn pass without an action, and does the Envoy's
  Heaven's Fall land first?
- **The Serpent's revive:** after the green +3,441,299 revive heal, is there a second heal (a second HP lock) before it dies?
  (sim: yes, at ~267 AV; J3 showed none, but an animation may have hidden it).
- **Phase 2 (jobs j3-wave2-decode / j3-phase2-decode; the sim's phase 2 matches yours once the start state matches, until one
  Pheasant death it misses):** after the Judge's first summon in phase 2, every Pheasant death (from the recording): the banner "defeated the
  summon ... reducing its Toughness", any green revive heal (+537,703 first; a second, smaller ~+268,852 would be a re-lock), and
  whether Aha's Laughter hit that Pheasant between its revive and its death. J3 at 518-522 s: The Herta's Enhanced Skill defeated
  one 56 AV after its revive; the sim re-locks it instead, so its first break comes a Judge turn late.
- **The Herta at "Phase II":** a screenshot of the four Energy rings when the phase changes, her Interpretation stacks (tap her
  buff icon before her first phase-2 action), and the target of each Enhanced Skill on the unbroken Judge (J3's unbroken one at
  518-522 s did 38% more than the sim's; broken ones agree within 3-7%).
- Optional, for the play guide (ledger 141): Anaxa's Skill only when SP >= 2 (otherwise Basic). Sim: 9 Cycles Used against the
  default play's 10 (your J3: 10). Only if you want to test it; you already have full stars.

**L3, MoC 1036 Node 2, Elation (your banked line-up), recorded at 60 fps** (job elation-moc-n2): the sim clears in cycle 3
(your 1 Cycle Used = cycle 2) even with your recorded play order. The biggest unexplained piece is how Silver Wolf LV.999's
Enhanced Basic ATK splits between Yabuli and the Seed Germs.
- **Wave 2, Silver Wolf's first Enhanced Basic ATK with Yabuli and 2 Seed Germs on the field** (I step through it frame by frame). Yabuli's and
  each germ's HP before and after, and the big number on each target. The sim (uniform random bounces, as the game config says)
  puts about 1/3 of the damage on Yabuli; recording 21.56 suggests 49%. **Soon: the most useful Elation MoC recording.**
- In the same run, every "Depredate Evolution" heal (amount, which germ, when), and whether the other enemies' actions advance
  when Yabuli is attacked (not modelled in the sim).

## Not urgent
- **EL-W1b, Aha after a late wave 1:** an Elation MoC run where wave 1 ends at least 15 AV after Aha's turn (e.g. Silver Wolf
  LV.999 finishes it at ~83 AV): Aha's first place in the wave-2 Action Order. The sim (Aha keeps its gauge) puts Aha before
  everyone at ~50 AV into wave 2. Settles EL-W1 (recording 21.56's wave 1 ended too early to tell).
- **EL-W1 / EL-L1 / EL-L2, Aha (job hoolay-gaps):** in any MoC run with a wave change while Aha is on the bar: Aha's place in the
  Action Order just before and just after the change (kept, or back to a full turn?). In a team with no Elation character, a
  "Let There Be Laughter" turn: one ally's Energy before and after (count the hits on them), and the Trailblazer (Remembrance)'s
  Energy when Mem is hit and she is not.
- **IG-AHA1 Aha Instant vs a boss phase change (ledger 114):** in any Elation run where an Aha Instant empties a boss's HP bar BEFORE its last Elation Skill: after the bar refills, do the remaining Elation Skills fire before the boss's Phase II entrance (banner, buffs, actions)? K3 showed the case where the last Skill emptied it (the boss waited for the Instant).
- **TH-A, a clean confirmation (optional; ledger 99 already supports it):** in any Hear Me Out on 4-5 enemies aimed at an
  edge, one where the far enemies (3+ places from the target) also took at least one bounce hit, so their final hit can be
  compared with their own bounce. Any recording of The Herta in PF / MoC may contain one; just mention it.
- **RV1, Strong Reverberation** (the Aurumaton Spectral Envoy, MoC 1036 Node 3): next time an ally gets it with no Firewall
  that wave, does that ally lose a whole turn on top of the 70% push-back (rec-2038 showed the push-back, kept after Firewall's
  dispel), and does the Envoy's Heaven's Fall land before that ally's turn? Modelled since ledger 184 (NouSR pf-cc), drawn runs
  only (user 2026-12-14); RV2-RV4 / RV-PF in `tools/nousr/docs/in-game-checks.md`.
- **PF 2028 enemy readings (ledgers 184-189; ids in `tools/nousr/docs/in-game-checks.md`), from any PF run of this period:**
  Node 1: a Reading Material's Book-Smart icon across an Elation character's multi-hit attack and after a Truce (BKS1-BKS3), the
  DEF-down icon and its turn count after a Dragonfish's Nightly Luminosity (ED1), the Envoy's Lock On after a Warrior's Strong
  Reverberation (RV-PF). Node 2: after Cocolia's Freeze, how many turns the ally loses and where it lands in the Action Order
  (FZ1); one hit on the Heartbreaker before and after its break (SFG1, ~4.2x expected); a Corroded Axe's action right after a
  kill and after a break between the kill and its turn (BF1, BF3). Node 3: the Archlotus' Wicked Grin stacks and a Puppet's
  turns (HP1-HP5).
- **Kit checks the planned recordings may answer for free** (ids in `tools/nousr/docs/in-game-checks.md`): J1-alt FX-IG1 (only
  the +50 energy on the recast is left: a Fu Xuan Skill on the turn her Matrix ends; the Matrix half is settled); K1 AN-C1 (no extra Skill right
  after Anaxa's first Skill on an enemy with fewer than 5 Types), AN-C4 (energy +30 x ERR per Skill), HY-C1 (Little Ica's Talent
  stacks after Hyacine's first Skill, Technique off: 3), TB-C2 (optional: two DIFFERENT allies' Ultimates queued back to back, the second tapped during the first's animation, before Tribbie's follow-up has fired: two follow-ups, as the text, the sim and the user's experience say, or one, as a data pre-check `AbilityOwnerInsertUnusedCount 1` hints; not in J3 or PF 2028 n2, ledger 159); K2
  SU-IG1.
- **Robin E2 (P39):** only if you take E2 some day. Not worth the tokens this period (ledger 95).
- **PF7, Concordant Truce (ledger 117):** which enemy debuffs its hit takes (Woe's Whisper, Ink Splash, Mushy Shroomy's Elation
  Vulnerability): a legible Concordant Truce hit on a known enemy with and without Woe's Whisper (an Elation PF clip; the I4 clip had none legible).
- **PF-T1, Concordant Truce on a dying enemy (ledger 177):** in any Elation PF clip at 60 fps, an Aha Instant where a Truce hit kills
  an enemy: does a later Truce hit still land on it (its bar at 0, a popup on it)? The data says no (each hit picks among enemies
  above 0 HP); I1 0:42 seemed to show 1-2 hits on the Furbo after its bar emptied.
- **PH-SD2, Phainon targeted by a non-character action (assumptions PH-SD2):** if a memosprite's or a follow-up's buff / heal
  reaches Phainon without picking him, his Coreflame before and after it (+0 or +1?).
- **PF-GRIT, Grit per Top Loot Box (job elation-pf-n1):** in any PF fight with Silver Wolf LV.999 in Godmode, before Surging Grit,
  watch the Grit Value and its popups across a few Zone boxes: a Bean box should show "Punchline Acquisition +2" and Grit +2,
  a Sword or Kaboom box +0. The fix (not merged yet) counts Grit per Bean chance.
- **JL1, the Judge's lock-on SPD (job j3-wave2-decode):** in any MoC 1036 Node 3 run, on your first turn after Hemotort Glower (the game waits
  for your input) tap the Action Order to show action values: the AV gap to the Judge's next entry, and again after its Teethgrind turn. Sim (stage
  data, SPD +50%): ~34 AV each; J3 suggests ~51 (no SPD-up). Settles whether the lock-on SPD applies.
- **JP1, Pheasant deaths vs the Judge's Toughness (same run as JL1; ledger 89 TL2):** when the banner "defeated the summon of
  'Ichor Memosprite: Judge of Oblivion,' reducing its Toughness" appears, from the recording before and after: how many Pheasants are left, and
  the Judge's toughness bar. Sim: 60 off the bar per death; a Voracity revive (+537,703) is not a death. J3's deaths at 355.8 s did
  not break the Judge where the sim's do.
- **TG1-U, does an Ultimate restart Tengoku's count? (optional; assumptions AR7b, ledger 159):** an Archer turn that starts with
  Tengoku off (the fight's first chain, or after a one-Skill turn), with an Ultimate (Sparkle's is easiest) cast between his Skill 1
  and Skill 2 and no Joint ATK between them; damage popups on one target. Skill 2 / Skill 1 about x1.62: no restart (as NouSR);
  about x1.53: a restart. None of the existing recordings has such a turn (their Ultimates come before Skill 1 or with the buff on).
- **FS4, Radiant Crown across Rin's Joint ATK (Flickering Stars, assumptions FS4; ledger 158):** Archer from 5 SP, Rin wearing
  Flickering Stars without the crown: Skill 1, Rin's Joint ATK, Skill 2. Does the crown appear at Skill 2 or at Skill 3? Tengoku's
  count restarts at that Joint ATK (TG1, settled from the AS node 2 recording); the crown resets on the turn end, which the Joint ATK
  may also trigger. Look in an existing recording first if Rin wore Flickering Stars in one.
- **SW-IG1 / SW-IG4, original Silver Wolf (review 2026-12-09; needed before Starward prices her at the next reset):** SW-IG1: have
  her hit one enemy three times before it takes 4 turns (Basic, Skill, Basic) and open its status list after each attack. The data
  predicts a Bug type it did not have each time (1, 2, then all 3 different). SW-IG4: with a character whose Type the target is
  already weak to in the leftmost slot, use her Skill: which Weakness appears (another member's Type, or none)? And with a team
  whose every Type the target already has: is any Weakness implanted? Optional SW-IG3: after her Ultimate, is the DEF -45% icon
  already gone when the enemy's 3rd turn begins, before it acts?
- **BR-CD (Bronya):** only if you field Bronya: her Ultimate's CRIT DMG buff counts in-battle CRIT DMG buffs (Broken Keel).
- **RMC-SE (AS boss-break Energy refill):** whether RMC's Talent counts Energy that the AS boss break refills. Any AS clip with
  RMC on the team and a boss break shows it.
