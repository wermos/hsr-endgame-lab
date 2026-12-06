# In-game test plan: what's left to do

Only open items. Finished sessions and settled questions are in `completed-tests.md`; results are in `ledger.md`.

Every item is a **falsifiable prediction** written down before you look, or a **recording** that settles an open
assumption (IDs refer to `assumptions.md`). Any miss is investigated before anything built on it is trusted.

General: record with Win + Alt + R, auto-battle off, techniques used unless stated. You don't need to narrate; I read
the frames.

---

## Session I: Pure Fiction 2028 (predictions P29–P31 in `ledger.md`; don't look them up first)
From the final PF run (`framework/optimizer/runs/starward-pf-2028-4.log`, 2026-12-06: fixed engine, new export, expected
scoring, every relic move through the benefit check). PF nodes can be replayed; your best score per node counts.

**I1, Node 1: Elation.** Sparxie / Yao Guang / Pearl / Silver Wolf LV.999, Cacophony **"Euphoria"**, Pearl's Technique on
**Silver Wolf LV.999** (have SW as the active character when the fight starts). Current relics. Record through the score screen.

**I2, Node 2: Archer + Robin, with an A/B on Sparkle. Do this one first: it is the cheapest check of the whole PF model.**
1. Archer / Rin Tohsaka / Sparkle / Robin, Cacophony **"Delirium"**, **current relics**. Record through the score screen.
2. In the **PF loadout**, give Sparkle these two pieces, then screenshot Sparkle's character screen:
   - Hands **22154**: Ever-Glorious Magical Girl, +15, main ATK; subs HP% 3.8%, DEF% 4.8%, CRIT DMG 17.4%, SPD 7
     (unequipped). Replaces her Sacerdos' Relived Ordeal Hands 11699.
   - Planar Sphere **9892**: Lushaka, the Sunken Seas, +15, main HP%; subs HP 76, DEF 35, SPD 6, CRIT DMG 6.4% (now on
     Ruan Mei, who is not in the PF roster). Replaces her Lushaka Sphere 14266, so the Lushaka 2-piece stays.
3. Replay Node 2, same team and Cacophony. Record through the score screen.

**I3, Node 3: The Herta's team.** The Herta / Anaxa / Tribbie / Hyacine, Cacophony **"Delirium"**, current relics; The Herta
aims her Enhanced Skill at the enemy with the most Interpretation (her usual play). Record through the score screen.
Optional A/B (it also tests the new Herta kit): the same with **Herta** instead of Anaxa, Herta on **The Birth of the Self**
(the sim assumes level 80; yours is 70, so level it first or tell me you didn't).
Optional second A/B (tests Dan Heng PT's Technique): The Herta / Herta / Tribbie / **Dan Heng PT** instead of Hyacine, with
**Herta (4-star) as the overworld leader** when the fight starts and Dan Heng PT's Technique used (the leader becomes his
Bondmate). The sim: Anaxa line-up 24,080, Herta + Hyacine 24,200, Herta + Dan Heng PT 24,600 (The Herta leading 24,360): all within
2%, so pick whichever you like if you only do one.

## Session J: Memory of Chaos 1036 (predictions P32–P34 and P38 in `ledger.md`)
From the final MoC run (`framework/optimizer/runs/starward-moc-1036-12.log`). Record each node through the results screen
("Cycles Used").

**J1, Node 1: Archer + Robin, with the relic moves (MoC loadout).** Budget (2026-12-07): Node 2 took 1 and Node 3 took 10 Cycles Used, so Node 1 may use **1 cycle** for full stars (≤12). In the **MoC loadout**:
- Rin Tohsaka: Link Rope back to **27793**: Tengoku@Livestream, +15, main ATK%; subs HP 38, DEF 57, SPD 6, CRIT Rate 5.8%
  (now on Silver Wolf, who is not in the MoC roster). Replaces her Sprightly Vonwacq ERR Rope 24358.
- Sparkle, all four unequipped (her Sacerdos' Relived Ordeal 4-piece becomes a 2-piece, and her Lushaka 2-piece is broken:
  the sim trades both set bonuses for SPD 170):
  - Hands **18809**: Diviner of Distant Reach, +15, main ATK; subs DEF 40, SPD 7, CRIT Rate 3.2%, Effect RES 6.9%
    (replaces Sacerdos Hands 11699).
  - Body **19223**: Diviner of Distant Reach, +15, main CRIT DMG; subs DEF 16, HP% 7.7%, SPD 7, DEF% 8.6% (replaces
    Sacerdos Body 17456).
  - Planar Sphere **8321**: Sprightly Vonwacq, +15, main HP%; subs HP 67, ATK 16, DEF% 9.1%, SPD 7 (replaces Lushaka
    Sphere 14266).
  - Link Rope **4537**: Forge of the Kalpagni Lantern, +15, main Break Effect; subs DEF 40, HP% 4.3%, SPD 9, CRIT DMG 5.8%
    (replaces Lushaka Rope 11483).
Screenshot Rin's and Sparkle's character screens, then play **in the line-up order Archer / Sparkle / Robin / Rin** (slot 1 = leftmost; Archer / Robin / Sparkle / Rin is the same).
The sim: same 243.9 AV clear, no one downed 97.0% vs 95.1% in Archer / Rin / Sparkle / Robin. The opening sweep hits slots 2-4 (you saw
it), so Archer (lowest HP) stays in slot 1 out of it, and Rin at the end of the line has only one neighbour for Hoolay's blasts. What I
read off the video (P38, DR3): **when wave 1 dies relative to the Rocking Rebel's "Time to Rock!"** (the sim kills wave 1 at 95 AV, before
it; in your practice run it landed) and whether the Decaying Shadow acts twice on its first turn.
Optional A/B: one run on current relics first (the sim says the moves are what get Node 1 done in the first cycle).

**J2, Node 2: Elation.** Sparxie / Yao Guang / Pearl / Silver Wolf LV.999, Pearl's Technique on **Yao Guang**. Current relics.

**J3, Node 3: The Herta + Dan Heng PT, with an A/B on his Technique.** The Herta / Anaxa / Tribbie / Dan Heng PT, **current
relics** (no Head swap any more: after the kit fixes the sim no longer wants it). The Herta aims her Enhanced Skill as you usually do
(most stacks and the boss are equal in the sim).
1. Use Dan Heng PT's Technique with **The Herta as the overworld leader** when the fight starts (the leader becomes his Bondmate).
   The sim: 10 cycles; with Anaxa leading 11–12.
2. Optional: replay **without** his Technique (anyone leads). The sim: 12.

## Session K: Apocalyptic Shadow "Navigator's Netherveil" (predictions P35–P37 in `ledger.md`)
From the final AS run (`framework/optimizer/runs/starward-as-3023-4.log`, 2026-12-06; per-node error bars). **No relic
changes** (AS loadout as it is). Record each node **from the start through the score screen**; besides the score I read
the boss mechanics off the video, so these clips are the anchors that narrow each node's error bar. Order = value.

**K1, Node 2 (Guide of Withering and Decay): the widest bar (±10%), so the most valuable clip.**
1. The Herta / Anaxa / Tribbie / Hyacine, Finality's Axiom **"Unstoppable Momentum"**. The Herta aims her Enhanced Skill
   at **the Guide** (the boss's main body in the middle; the two Long Arms of Sorrow flank it and share its HP), even when an
   Arm has more Interpretation. The sim scores both aims the same (3,030), so this is for a like-for-like comparison.
2. A/B: replay with **"Innervation"** (the sim: 2,844, about 6% below Momentum, inside this node's ±10% bar).
3. What I read from the video, so let it play out: the first hit on the Guide **before any Arm is broken** and a hit
   **after both Arms are broken** (Tenacious Resolve, AS9); the Frenzy icon on the enemies about 400 AV into a phase
   (AS8: the HUD's remaining-AV counter shows when).

**K2, Node 3 (Silver Knight of Virtuous Gallantry): no anchor at all yet.**
1. Phainon / Dan Heng PT / Sunday / Sparkle, **"Land of Fertility"**. Use Dan Heng PT's Technique with **Phainon as the
   overworld leader** when the fight starts, so Phainon is his Bondmate from the first turn (the sim: about 140 points more than
   with Sunday or Sparkle leading).
2. Let it play out; I read his first turns, which statues he summons and when, the Speartip blast when one dies, and which
   statue gets marked Soulfreed (AS11).

**K3, Node 1 (The Long-Suffering Conductor): already within 0.7%; a second clip confirms the Alloy Pommy.**
1. Pearl / Yao Guang / Sparxie / Silver Wolf LV.999, Pearl's Technique on **Silver Wolf LV.999**. Finality's Axiom:
   **"Magic Time"** or **"Demon City's Collapse"** (the sim has them 3 points apart: pick either; say which).
2. I read the Pommy's first turn and how much of the Conductor's Toughness bar its Enhanced Basic ATK removes (AS10), and
   whether Aha's Big Help is in the battle's buff list (AS7).

## Session H: kit checks from the FiniteHSR comparison and Herta's review
Why each check matters and what each outcome means: `review-finitehsr-2026-12.md` section 5 (TH-*, PH-*) and
`review-herta-1013.md` (HE*). Any fight works unless stated: these settle how a kit works, not a stage score. Play manually;
**pause on the frames named below** (or just record and I will step through the video).

**H1, The Herta's Enhanced Skill on a crowd (TH-A, TH-C). Highest value: it confirms the fix that changed PF results.**
1. Pick a fight with **5 enemies** standing (a Calyx, a Cavern wave or a PF node). Team: The Herta + Anaxa (2 Erudition)
   + any two.
2. Build up Interpretation for a turn or two, then have The Herta use her Ultimate (it gives Inspiration).
3. On her next turn she uses **Hear Me Out**: aim at the **leftmost** enemy (an edge), so two enemies are 3+ places away.
4. Record the whole Skill. I need the damage numbers on every enemy: the bounce hits (small, equal) and the final hit
   (big). **Expected:** the final hit on the far right enemies is also big (the bonus reaches every enemy).
5. Right after the Skill, **before anyone else acts**, open the enemy info of the enemy she aimed at and screenshot its
   Interpretation count. **Expected:** 16 plus whatever later hits added (your The Herta is E2, so E1 applies), not 15.

**H2, Message needs two Erudition (TH-B). Cheap: one action.**
1. Team: The Herta with **no other Erudition** (e.g. The Herta, Tribbie, Hyacine, Robin). Any fight, one enemy is fine.
2. Before her first action, screenshot the target's Interpretation count. Use one **Basic ATK** on it, then screenshot the
   count again. **Expected:** +1 (the gate holds). +4 would mean Message works with one Erudition.

**H3, Khaslana's first turn and the team's gauges (PH-A, PH-B).** Phainon team, any fight with enemies that act often.
1. Just **before** Phainon's Ultimate, screenshot the action bar (everyone's position).
2. Record from the Ultimate to the final hit (Stardeath Verdict). **Expected:** Khaslana's first extra turn comes right
   after the Ultimate, with **no enemy turn in between**; between later Khaslana turns, count the enemy turns.
3. Right **after** the final hit, screenshot the action bar again: are the teammates where they were (paused) or moved on?

**H4, Herta (4-star) in Pure Fiction (HE9, HE1, HE2).** Only if you play Herta: The Herta / Herta / Tribbie / (Hyacine or
Dan Heng PT), any PF node.
1. Record the whole node.
2. I am looking for one moment: an ally **kills an enemy that was above 50% HP** while a **reinforcement spawns** at the
   same time. **Expected:** Herta still makes her Follow-Up (HE9; if she doesn't, reinforcements cancel her triggers).
3. From the same video: count Herta's Follow-Up hits when several enemies drop under 50% at once (HE1: one hit per enemy)
   and note her Energy before and after one Follow-Up (HE2: +5 per hit).

## Not urgent
- ~~Silver Wolf LV.999's loot-box odds below full SP and her Technique box~~: settled by the config and the I1 video (ledger 73).
