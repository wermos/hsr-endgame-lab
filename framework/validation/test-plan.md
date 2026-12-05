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

## Not urgent
- Silver Wolf LV.999's loot-box odds **below full SP** (12 boxes so far: 7 Kaboom, 3 Bean, 2 Sword) and her Technique box.
