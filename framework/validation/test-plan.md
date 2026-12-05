# In-game test plan: what's left to do

Only open items. Finished sessions and settled questions are in `completed-tests.md`; results are in `ledger.md`.

Every item is a **falsifiable prediction** written down before you look, or a **recording** that settles an open
assumption (IDs refer to `assumptions.md`). Any miss is investigated before anything built on it is trusted.

General: record with Win + Alt + R, auto-battle off, techniques used unless stated. You don't need to narrate; I read
the frames.

---

## Session G: the 2026-12 recommendations (predictions P20–P26 in `ledger.md`)
Each step checks one prediction written before you play. Predicted numbers are in the ledger; please don't look them
up first. PF and MoC nodes can be replayed, so a bad run costs nothing.

**G1, PF A/B (P22, P23): the cheapest check of the whole PF model. Do this first.**
1. PF 2028, Node 1: field Archer / Rin / Sparkle / Robin on **current relics**, Cacophony **"Delirium"**. Record the
   whole fight through the score screen (score + anyone downed).
2. In the PF loadout, give Rin Planar Sphere **23413** (Sprightly Vonwacq, Quantum DMG, now +15) and Link Rope
   **24358** (Sprightly Vonwacq, ERR, now on original Silver Wolf). Screenshot Rin's character screen (P23).
3. Replay Node 1, same team, same Cacophony. Record through the score screen.

**G2, PF Node 3 A/B (P24, P25).** Tribbie and Hyacine keep their current relics (their moves were withdrawn).
1. PF Node 3: The Herta / Anaxa / Tribbie / Hyacine, Cacophony **"Delirium"**, Anaxa on his current Izumo rope. Record
   through the score screen.
2. In the PF loadout: Anaxa Link Rope → **27793** (Rin's old rope, so do G1 first). Screenshot his character screen (P24).
3. Replay Node 3, same team and Cacophony. Record through the score screen.
3. Node 2 (Elation, Cacophony "Euphoria", Pearl's technique on Sparxie): play it as usual; a recording is welcome but
   optional. Write down the total score.

**G3, MoC 1036 (P20, P21).** Record each node through the results screen ("Cycles Used").
1. Node 1: Archer / Rin / Sparkle / **Robin**, current relics (MoC loadout).
2. Node 3: The Herta / Anaxa / Tribbie / **Dan Heng PT**, current relics.

**G4, AS 3023 (P26): current relics (AS loadout).** Record each node from the start through the score screen. The user
keeps Elation on Node 1 (proven 3,747); the sim rates that layout equal to its first pick (10,384 vs 10,427, well inside
the bar). Node 1 and Node 3 boss traits were only partly modelled when this was written (traits:
`framework/endgame/as-3022-boss-traits.md`), so these clips are anchors.
1. Node 1 (The Long-Suffering Conductor): Pearl / Yao Guang / Sparxie / Silver Wolf LV.999, **"Magic Time"**, Pearl's
   Technique on **Silver Wolf LV.999**.
2. Node 2 (Guide of Withering and Decay): The Herta / Anaxa / Tribbie / Hyacine. A/B: one run with **"Unstoppable
   Momentum"**, one with **"Innervation"** (the sim's edge for Momentum is one step, a break window arriving earlier).
3. Node 3 (Silver Knight of Virtuous Gallantry): Phainon / Dan Heng PT / Sunday / Sparkle, **"Land of Fertility"**.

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
- Silver Wolf LV.999's loot-box odds **below full SP** (12 boxes so far: 7 Kaboom, 3 Bean, 2 Sword) and her Technique box.
