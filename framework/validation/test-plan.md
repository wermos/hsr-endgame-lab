# In-game test plan: what's left to do

Only open items. Finished sessions and settled questions are in `completed-tests.md`; results are in `ledger.md`.

Every item is a **falsifiable prediction** written down before you look, or a **recording** that settles an open
assumption (IDs refer to `assumptions.md` and `tools/nousr/docs/in-game-checks.md`). Any miss is investigated before
anything built on it is trusted.

General: record with Win + Alt + R, auto-battle off, techniques used unless stated. You don't need to narrate; I read
the frames. Every new recording is also scanned for the open checks listed under each session and in "Not urgent".

The predictions below come from the final runs of 2026-12-07 (`framework/optimizer/runs/starward-*.log`; ledger P40–P42,
row 95): final engine, export 2026-12-07T04-11-37. **No relic changes are recommended in any mode**, so play on the
loadouts as they are.

---

## Session J: Memory of Chaos 1036, Node 1 (prediction P42)
**Budget:** Node 2 took 1 cycle and Node 3 took 10, so Node 1 must use **1 cycle** for full stars (≤12 in all). The sim
doesn't get there with any line-up, so this session is part attempt, part measurement. Record each attempt through the
results screen ("Cycles Used"), or up to where you give up.

**J1a, Archer / Rin Tohsaka / Sparkle / Fu Xuan (current MoC relics). Do this first: it anchors the Archer team.**
The sim: cleared, nobody downed, **3 Cycles Used** (483.9 AV); with Hyacine instead of Fu Xuan also 3 (550.5 AV). The
range is 2–4, because the Archer team has no anchor yet. The sim was 1 cycle slow on both Elation (Node 2) and The Herta (Node 3), and in
your J1 runs the game cleared wave 1 at ~58 AV vs the sim's 95. If the Archer team is slow in the sim the same way,
1 cycle is possible but not likely.

**J1b, Archer / Sparkle / Robin / Rin (line-up in that order, slot 1 = leftmost), reset as you like.** Your two runs
reached wave 2 inside cycle 1, so this team is fast enough; it dies. Rin went down in wave 2 both times. Since the
enemy-action fixes (ledger 81, 88), the sim wipes this team in wave 2: Hoolay acts twice per turn and the wolftroopers
join from the wave start, so it rates survival at about 0%. Any run that gets deep into wave 2 is worth keeping, because it
measures how far off that is. Dropping Rin for a sustain is worse in the sim (Archer / Sparkle / Robin / Fu Xuan: 9).

What I read from either video:
- **MR6:** if Hoolay is broken when the 6th enemy attack lands, does the Moon Rage banner still come, and does Hoolay act
  at once? The data says yes to both.
- **FV2:** does the Decaying Shadow's attack Imprison anyone (20% chance, 50% delay)? Not modelled.

## Session I: Pure Fiction 2028 (prediction P40; don't look it up first)
PF nodes can be replayed; your best score per node counts. Recommended roster: **103,300** in all (Prismatic 99,000).

**I2, Node 2: Archer / Rin Tohsaka / Sparkle / Robin, Cacophony "Delirium", current relics. The cheapest check of
the whole PF model: do this one first.** Record through the score screen. (The Sparkle relic A/B of the old plan is
gone: the final run no longer wants those moves.)

**I3, Node 1: The Herta / Herta / Tribbie / Hyacine, Cacophony "Delirium"**, current relics; The Herta aims her
Enhanced Skill at the enemy with the most Interpretation. The sim assumes Herta (4-star) at level 80 on The Birth of the
Self; yours was 70, so level her first or tell me you didn't. Record through the score screen.

**I4, Node 3: Elation** (Sparxie / Yao Guang / Pearl / Silver Wolf LV.999), Cacophony **"Euphoria"**, Pearl's
Technique on **Silver Wolf LV.999**: the 40,000 cap, as on Node 1 in I1.
Alternative to I3 + I4: keep I1's 40,000 on Node 1 and play The Herta's team on Node 3 instead (the sim: 24,360, total
about 101,280, also Prismatic). The recommended layout is about 2,000 higher because The Herta's team scores more on Node 1.

## Session K: Apocalyptic Shadow "Navigator's Netherveil" (prediction P41)
Recommended roster: **10,352** (Prismatic 10,200); the current roster is 9,506. Node 1 is done (K3: Elation + Magic Time,
3,747; the sim now 3,741). Record each node **from the start through the score screen**. Besides the score, I read the
boss mechanics off the video, so these clips are the anchors that narrow each node's error bar.

**K1, Node 2 (Guide of Withering and Decay): the widest bar (±10%), so the most valuable clip.**
1. The Herta / Anaxa / Tribbie / Hyacine, Finality's Axiom **"Unstoppable Momentum"**, current relics. The Herta aims
   her Enhanced Skill at **the Guide** (the boss's main body in the middle; the two Long Arms of Sorrow flank it and share its HP).
2. **Save Skill Points for The Herta:** Anaxa uses his Skill only at **2+ SP**, Tribbie only at **3+ SP** (Basic ATK
   otherwise). The sim picks this play here.
3. What I read: the first hit on the Guide **before any Arm is broken** and a hit **after both Arms are broken**
   (Tenacious Resolve, AS9); the Frenzy icon about 400 AV into a phase (AS8); whether Anaxa's Sublimation blocks the
   Guide's out-of-turn actions (AN-C6).

**K2, Node 3 (Silver Knight of Virtuous Gallantry): no anchor at all yet.**
1. Phainon / Dan Heng PT / Sunday / Sparkle, **"Land of Fertility"**, current relics. Use Dan Heng PT's Technique with
   **Phainon as the overworld leader** when the fight starts, so Phainon is his Bondmate from the first turn (the sim: about
   140 points more than with Sunday or Sparkle leading).
2. Let it play out; I read the Knight's first turns, which statues he summons and when, the Speartip blast when one dies,
   and which statue gets marked Soulfreed (AS11). Also: Phainon's E1 kill speed-up during the transformation (PH-C) and
   whether a statue that leaves with its summoner counts as a kill (PH-E).

## Session H: kit checks from the FiniteHSR comparison and Herta's review
Why each check matters and what each outcome means: `review-finitehsr-2026-12.md` section 5 (TH-*) and
`review-herta-1013.md` (HE*). Any fight works unless stated: these settle how a kit works, not a stage score. Play manually;
**pause on the frames named below** (or just record and I will step through the video).

**H1, The Herta's Enhanced Skill on a crowd (TH-A). Highest value: it confirms the fix that changed PF results.**
1. Pick a fight with **5 enemies** standing (a Calyx, a Cavern wave or a PF node). Team: The Herta + Anaxa (2 Erudition)
   + any two.
2. Build up Interpretation for a turn or two, then have The Herta use her Ultimate (it gives Inspiration).
3. On her next turn she uses **Hear Me Out**: aim at the **leftmost** enemy (an edge), so two enemies are 3+ places away.
4. Record the whole Skill. I need the damage numbers on every enemy: the bounce hits (small, equal) and the final hit
   (big). **Expected:** the final hit on the far right enemies is also big (the bonus reaches every enemy).
   I3 (The Herta on a PF node) may already show this: aim at an edge enemy once there.

**H2, Message needs two Erudition (TH-B). Cheap: one action.**
1. Team: The Herta with **no other Erudition** (e.g. The Herta, Tribbie, Hyacine, Robin). Any fight, one enemy is fine.
2. Before her first action, screenshot the target's Interpretation count. Use one **Basic ATK** on it, then screenshot the
   count again. **Expected:** +1 (the gate holds). +4 would mean Message works with one Erudition.

**H4, Herta (4-star) in Pure Fiction (HE9, HE1, HE2).** Comes free with I3 if you record the whole node.
1. I am looking for one moment: an ally **kills an enemy that was above 50% HP** while a **reinforcement spawns** at the
   same time. **Expected:** Herta still makes her Follow-Up (HE9; if she doesn't, reinforcements cancel her triggers).
2. From the same video: count Herta's Follow-Up hits when several enemies drop under 50% at once (HE1: one hit per enemy)
   and note her Energy before and after one Follow-Up (HE2: +5 per hit).

**H5, Silver Wolf LV.999's Enhanced Basic: is there a Talent 40% Elation hit? (KC3, review-sw-kill-turn.md SWK-R1). High
value: it decides whether the sim's Elation anchors (PF n1, AS n1, MoC n2) match.** The config has no such hit in the Enhanced Basic; Fribbels
adds one. One fight, one recording; steps in the chat of 2026-12-07 (control: her normal Basic ATK with Certified Banger shows a
separate ~40% Elation number; test: the same enemy hit by her Enhanced Basic; look for the same extra number at the end).

## Not urgent
- **RV1, Strong Reverberation** (the Aurumaton Spectral Envoy, MoC 1036 Node 3): next time an ally gets it, does that
  ally lose a whole turn or only get pushed back 70%, and does the Envoy's Heaven's Fall land before that ally's turn?
  Ally crowd control is not modelled.
- **Robin E2 (P39):** only if you take E2 some day. Not worth the tokens this period (ledger 95).
