# In-game test plan: what's left to do

Only open items. Finished sessions and settled questions are in `completed-tests.md`; results are in `ledger.md`. What to field
in each mode (teams, settings, relic moves) is in `playbook.md` at the top of the project.

Every item is a **falsifiable prediction** written down before you look, or a **recording** that settles an open
assumption (IDs refer to `assumptions.md` and `tools/nousr/docs/in-game-checks.md`). Any miss is investigated before
anything built on it is trusted.

General: record with ShadowPlay (the user's recorder; Windows' Win + Alt + R or OBS as fallbacks), auto-battle off, techniques used unless stated. You don't need to narrate or pause: I step through the
recording frame by frame (the game's pause screen hides the battle, so pausing shows nothing). Anything that needs a tap (an
enemy's Weakness list, a buff icon, the Action Order) is done while the game waits for your input on your own turn. Every new recording is also scanned for the open checks listed under each session and in "Not urgent".

**Live periods (2026-12-14):** Memory of Chaos 1037 "Echo of Darkness" (2026-12-14 to 2027-01-25, Session M), Apocalyptic Shadow
"Navigator's Netherveil" (to 2026-12-28, Session K), Pure Fiction 2028 "Fiction Made Truth" (to 2027-01-11, L1 and the PF items in
"Not urgent"). MoC 1036 "Survival of the Fittest" ended at the reset (banked 0 + 1 + 10 = 11, full stars): its Session J / L2 / L3
items and the checks only its enemies could answer moved to `completed-tests.md` ("Closed at the MoC reset"); kit checks that any fight
can answer stayed here.

What to field: `playbook.md`. PF from Starward 2026-12-14 (ledger P51: one relic move for Archer on Node 2); AS from the runs of
2026-12-08 / 09 / 10 (ledger P45, 152, 161; no relic changes; rerun pending).

---

## Session M: Memory of Chaos 1037 "Echo of Darkness" (new period, 2026-12-14)
**What to field: `playbook.md` (MoC 1037).** Starward 2026-12-14 with Node 2's The Giver / Savage God built (branch reset-moc-1037,
not merged yet): **9 Cycles Used** (Phainon / Dan Heng PT / Sunday / Bronya 6, Archer / Rin / Sparkle / Trailblazer (Remembrance) 1,
Elation 2) after three relic moves; Node 2 carries a 20% chance of someone going down. The error bar (6 to 10) is not validated: no
recording of this period exists yet.

**M0, any attempt is useful.** Record each node's first attempt from the start through the score screen, even a failed one: the
first recordings anchor the period (the cycle count per node, who goes down, the turn order).

**The period buff, Memory Turbulence** (all nodes; your team's Basic ATK DMG +50%, each Basic ATK adds a hit (max 15), and at each
cycle start every hit deals True DMG to a random enemy):
- **MT1, a hit's size:** the data reads 12% of a minion's Max HP, 2% of an elite's, 1.2% of a boss's. On Node 1 one hit on the
  Harbinger of Death should read **237,985** (19,832,163 x 1.2%).
- **MT2, the wave change:** use some Basic ATKs just before wave 1 ends: do the hits land when wave 2 starts, or only at the next
  cycle start? (sim: the next cycle start; the count carries over).
- **MT3, cycle 1:** no hits at the battle start; cycle 1's Basic ATKs fire at the start of cycle 2.

**Node 1** (Rocking Rebel, Dark Sun Gryphon with its Archers, Harbinger of Death: Swarm Nightmare):
- **E37-7:** the Harbinger's opening attack (the data reads 240% ATK): its number on one ally.
- **The Gryphon's Archers (not built):** do they attack right after each Gryphon attack, or on their own turns (the sim)? The
  Action Order after a Gryphon turn shows it.
- **Not built, worth a look when they happen:** Corrosion / Carol of Heat Death, the Harbinger's Juvenile Stings, Nemesis, Mortal
  Instinct and Whirling Carapace, the Rebel cancelling an Aha Instant.
- **BR-CD (Bronya, now in the Node 1 candidate team):** her Ultimate's CRIT DMG buff counts in-battle CRIT DMG buffs (Broken Keel):
  her buff's size on an ally's buff list right after her Ultimate.

**Node 2** (Furiae Praetor, God-Devourer Offspring, The Giver, Master of Legions, Lance of Fury and Savage God, Mad King,
Incarnation of Strife), **the most useful recording of the period** (its boss was built from the data on 2026-12-14; ids in
`tools/nousr/docs/in-game-checks.md` "MoC 1037"):
- **G37-1 / G37-2 / G37-3, The Giver's turns:** it can never be targeted and is not on the Action Order (the sim). Its first action
  should come right after the Savage God's first turn, then after every 2nd Savage God turn in phase 1 and every turn in phase 2.
- **The shared HP bar:** emptying it in phase 1 should send both bosses to phase 2 at full HP and Toughness (no HP lost from the
  Conquers); in phase 2 it ends the wave.
- **G37-4 / G37-5, Conquer or Be Conquered:** where the Conquers stand, and whether killing one takes 13.5% of The Giver's Max HP
  off the shared bar (the sim; a kill can start the phase change). Each Conquer should take double damage from its paired character.
- **G37-6 / G37-7, Fury Falls, and All Bows to Strife:** after The Giver absorbs the Conquers left, each character's damage taken
  vs their Max HP (sim, DEF ignored: 120% with all 4 Conquers absorbed, 75% with 3, 60% with 2, 45% with 1, 30% with none), and who
  gets Imprisoned (only characters still holding Fear).
- **E37-3, the Savage God's phase-2 order** (E37-1 / E37-2 settled from the data), and **G37-9:** the Praetor's Rise from the Grave
  summons 2 Furiae Warriors.
- **G37-8, the "distribute" attacks** of the Praetor and the Savage God: the total split over the units hit (now on every stage).
- **Not built:** Titanic Corpus / Glory / Charge, Conquered (the heal cut), the Offspring's Devour: what they do when they happen.
- **KE2 / RMC-EB (Trailblazer (Remembrance), in the Node 2 candidate team; ledger 125):** a Mem hit (Baddies! Trouble!, or Mem's half
  of the Enhanced Basic) that defeats an enemy: RMC's Energy should rise by Mem's skill energy **plus 10 x (1 + ERR)** for the kill.
  Across one Enhanced Basic ATK: **+30** once (not +60). Her Energy before / after is enough. **RMC-E4M** only matters at E4.

**Node 3** (Joy Ascendant, the Present, Alloy Mechatron: King Pom-Pom):
- **E37-4, the Present:** how many actions per turn, and whether it uses its DoT attack when none of your team has a DoT (the sim
  always does).
- **E37-5 / E37-6, King Pom-Pom:** the Enforcer's first turn (the sim: after 0.55 of a turn), and the ally Alloy Pommy's Enhanced
  attack on a King Pom-Pom without a Quantum Weakness: its Toughness bar should not move.
- **Not built:** Joy Ascendant splitting into Preludes and Finales, the Present's Carousal DoT and its detonation.

## Session K: Apocalyptic Shadow "Navigator's Netherveil" (prediction P45; ends 2026-12-28)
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

**H4, Herta (4-star) in Pure Fiction (HE1, HE3, HE9 left).** The 2026-12-14 PF Node 1 recording (rec-0933, ledgers 203 / 205)
settled HE2 (+5 Energy per Follow-Up loop, as the sim) and showed that an action's TOTAL DAMAGE counter includes War Armor's
self-hit and the Concordant Truce hits inside the action. It also showed the sim overrates Herta (Skill ~+42% per hit, Follow-Ups
~3x in wave 1); she is in no recommended team, so these are model checks, not advice. TH-D settled (`completed-tests.md`).
1. **HE1 / HE9, the Follow-Up trigger (most useful):** one ally action that **kills two enemies that were both clearly above 50%
   HP**, with no reinforcement arriving. Count Herta's Follow-Up hit sets and note her Energy (Ultimate button) before and after:
   two loops (+10 Energy, two sets of hits) is the data reading the sim uses; one loop (+5) is what rec-0933 showed when The
   Herta's Enhanced Skill killed both Furiae Warriors at once. (HE9's half is settled: a reinforcement spawning does not cancel the
   Follow-Up.)
2. **HE3 (E6):** Herta's own Skill fills her Energy and she casts her Ultimate at once (before the next unit's turn): is the ATK
   buff icon still there on her next turn? **Expected:** gone (NouSR). Needs a tap on her buff list on her next turn.
3. **TH-T / TH-R (fixed 2026-12-08, ledger 124):** when an enemy carrying Interpretation dies, its stacks move one at a time to
   the highest-rank enemy below 42, ties by current HP (an elite already at 42 does not take them). The stacks show only on The
   Herta's own turns, so this needs a single death between two of her turns with no other hit in between (rec-0933 had none).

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
- **RV1, Strong Reverberation** (MoC 1036 Node 3's Envoy is gone; PF 2028 Node 1's Furiae Warriors also inflict it): next time an ally gets it with no Firewall
  that wave, does that ally lose a whole turn on top of the 70% push-back (rec-2038 showed the push-back, kept after Firewall's
  dispel), and does the Envoy's Heaven's Fall land before that ally's turn? Modelled since ledger 184 (NouSR pf-cc), drawn runs
  only (user 2026-12-14); RV2-RV4 / RV-PF in `tools/nousr/docs/in-game-checks.md`.
- **PF 2028 enemy readings (ledgers 184-189; ids in `tools/nousr/docs/in-game-checks.md`), from any PF run of this period**
  (rec-0933, ledger 203: BKS1 supports, a Reading Material took half a Furiae Warrior's hit; RV-PF one supporting sample, the
  Envoy locked onto Dan Heng PT 6 s after his Strong Reverberation; ED1 seen, its value and turns not read):
  Node 1: a Reading Material's Book-Smart icon across an Elation character's multi-hit attack and after a Truce (BKS1-BKS3), the
  DEF-down icon and its turn count after a Dragonfish's Nightly Luminosity (ED1), the Envoy's Lock On after a Warrior's Strong
  Reverberation (RV-PF). Node 2: after Cocolia's Freeze, how many turns the ally loses and where it lands in the Action Order
  (FZ1); one hit on the Heartbreaker before and after its break (SFG1, ~4.2x expected); a Corroded Axe's action right after a
  kill and after a break between the kill and its turn (BF1, BF3). Node 3: the Archlotus' Wicked Grin stacks and a Puppet's
  turns (HP1-HP5).
- **Kit checks the planned recordings may answer for free** (ids in `tools/nousr/docs/in-game-checks.md`): FX-IG1 (any Fu Xuan fight; only
  the +50 energy on the recast is left: a Fu Xuan Skill on the turn her Matrix ends; the Matrix half is settled); K1 AN-C1 (no extra Skill right
  after Anaxa's first Skill on an enemy with fewer than 5 Types), AN-C4 (energy +30 x ERR per Skill), HY-C1 (Little Ica's Talent
  stacks after Hyacine's first Skill, Technique off: 3), TB-C2 (optional: two DIFFERENT allies' Ultimates queued back to back, the second tapped during the first's animation, before Tribbie's follow-up has fired: two follow-ups, as the text, the sim and the user's experience say, or one, as a data pre-check `AbilityOwnerInsertUnusedCount 1` hints; not in J3 or PF 2028 n2, ledger 159); K2
  SU-IG1.
- **AN-IMP, Anaxa's implanted Weaknesses (modelled since ledger 149; AN-R2 settled, ledger 191):** in any Anaxa fight, after each
  Anaxa Skill, the target's Weakness icons (tap the enemy), and any break by an element the enemy is not innately weak to; at the
  battle start, the Type his Technique implanted (the character you entered with, AN-R2).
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
- **TG1-U, does an Ultimate restart Tengoku's count? (optional; assumptions AR7b, ledger 159):** an Archer turn that starts with
  Tengoku off (the fight's first chain, or after a one-Skill turn), with an Ultimate (Sparkle's is easiest) cast between his Skill 1
  and Skill 2 and no Joint ATK between them; damage popups on one target. Skill 2 / Skill 1 about x1.62: no restart (as NouSR);
  about x1.53: a restart. None of the existing recordings has such a turn (their Ultimates come before Skill 1 or with the buff on).
- **FS4, Radiant Crown across Rin's Joint ATK (Flickering Stars, assumptions FS4; ledger 158):** Archer from 5 SP, Rin wearing
  Flickering Stars without the crown: Skill 1, Rin's Joint ATK, Skill 2. Does the crown appear at Skill 2 or at Skill 3? Tengoku's
  count restarts at that Joint ATK (TG1, settled from the AS node 2 recording); the crown resets on the turn end, which the Joint ATK
  may also trigger. Look in an existing recording first if Rin wore Flickering Stars in one.
- **SW-IG1 / SW-IG4, original Silver Wolf (review 2026-12-09; needed before Starward prices her; not a candidate at the MoC 1037 reset: her light cone
  Before the Tutorial Mission Starts has no module and her Skill's Weakness implant is not built):** SW-IG1: have
  her hit one enemy three times before it takes 4 turns (Basic, Skill, Basic) and open its status list after each attack. The data
  predicts a Bug type it did not have each time (1, 2, then all 3 different). SW-IG4: with a character whose Type the target is
  already weak to in the leftmost slot, use her Skill: which Weakness appears (another member's Type, or none)? And with a team
  whose every Type the target already has: is any Weakness implanted? Optional SW-IG3: after her Ultimate, is the DEF -45% icon
  already gone when the enemy's 3rd turn begins, before it acts?
- **RMC-SE (AS boss-break Energy refill):** whether RMC's Talent counts Energy that the AS boss break refills. Any AS clip with
  RMC on the team and a boss break shows it.
