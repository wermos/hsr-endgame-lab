# Playbook: what to field in each live mode

The teams, settings, play rules and relic moves Starward recommends for the live periods. In-game checks and recordings are in
`framework/validation/test-plan.md`; why the numbers are what they are is in `framework/validation/ledger.md`. Every score here
is the sim's expected value with its error bar. **Status** under each mode says how fresh the run is; a stale one is marked.

Relics are listed as the game shows them (`node framework/relics/show.mjs <uid>`). A relic moved here moves only inside that
mode's loadout: other modes keep theirs.

---

## Memory of Chaos 1037 "Echo of Darkness" (2026-12-14 to 2027-01-25)

**Status: provisional, don't bank on it yet.** First Starward run, 2026-12-14, engine job reset-moc-1037 (unmerged), export
2026-12-13T00-45-54. Node 2's boss (The Giver / Savage God: shared HP, untargetable phases, Conquer or Be Conquered) is not built
yet: in the sim wave 2 is The Giver alone, so Node 2 is likely easier in the sim than in the game. It is being built now and this
section is redone after it. The error bar (9 to 13 Cycles Used) is not validated: no recording of this period yet.

Full stars need 12 Cycles Used or fewer over the three nodes. Predicted: **12** (7 + 3 + 2); 13 on your current gear.

| Node | Team | Settings and play | Cycles Used | Chance per attempt |
|---|---|---|---|---|
| 1 | Phainon / Dan Heng PT / Sunday / Bronya | Dan Heng PT's Technique Bondmate: Phainon (enter with Phainon) | 7 | 47.5% within 7, 85.5% within 8 |
| 2 | Archer / Rin / Sparkle / Trailblazer (Remembrance) | The MoC 1036 Node 1 video play (below) | 3 | 100% |
| 3 | Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 | Pearl's Technique on Silver Wolf LV.999 | 2 | 81.5% |

Nobody goes down in the sim on any node. Node 2's play: Rin uses only her Basic ATK; one Sparkle Ultimate in wave 1 inside Archer's
Skill chain, the other Ultimates held for wave 2 (the Trailblazer's when Mem's Charge is 60% or more); Archer ends his chain when
Mem is ready.

Relic moves (provisional, wait for the Node 2 rerun before moving them):

| Who | Slot | Relic |
|---|---|---|
| Sunday | Head | 13235: +15 Warrior Goddess of Sun and Thunder, main HP; HP% 4.3%, DEF% 5.4%, SPD 9, CRIT Rate 9.0% (Hyacine wears it now). Sunday drops from 4-piece to 3-piece Sacerdos' Relived Ordeal; the search kept the move anyway. |
| Bronya | Link Rope (empty now) | 20913: +15 City of Converging Stars, main Energy Regeneration Rate; HP% 3.8%, CRIT DMG 30.4%, Effect RES 4.3%, Break Effect 12.9% (unequipped) |

Runner-up, also 12: Phainon / Dan Heng PT / Sunday / Bronya 6, Archer / Rin / Sparkle / Robin 4, Elation 2. Your current MoC roster (Archer +
Fu Xuan / Elation / The Herta + Anaxa) fails Node 3 in the sim.

---

## Pure Fiction 2028 "Fiction Made Truth" (to 2027-01-11)

**Status: stale.** Starward 2026-12-12 on the engine before the 2026-12-14 update (Strong Reverberation, Cocolia's Freeze,
Book-Smart, Safeguard, the Corroded Axe's Bitter Fracture and enemy debuffs on your team were not built yet; tests of that update
raised Archer's Node 2 down chance from ~44% to ~69%), on export 2026-12-10T15-43-36 (older than your newest). Rerun before
relying on it.

Predicted **101,817** (Prismatic 99,000; error bar 94,759 to 112,938). Your current roster on current gear: ~93,800.

| Node | Team | Settings and play | Points | P(down) |
|---|---|---|---|---|
| 1 | The Herta / Anaxa / Tribbie / Dan Heng PT | Delirium; The Herta aims at the enemy with the most Interpretation; Dan Heng PT's Technique Bondmate: The Herta; default play | 26,280 | 0% |
| 2 | Archer / Rin / Sparkle / Trailblazer (Remembrance) | Delirium; the MoC 1036 Node 1 video play (as in MoC 1037 Node 2 above) | 36,840 | 19.1% |
| 3 | Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 | Euphoria; Pearl's Technique on Sparxie | 38,760 | 0% |

Chance of nobody going down: 81%. The gain over your current roster was inside the error bars, so this was never a firm
recommendation. Node 1 is a near tie: Herta (4-star) in Anaxa's place scores about the same (26,120 with Dan Heng PT on the old
engine). Your 2026-12-14 run with Herta (4-star) / The Herta / Tribbie / Dan Heng PT (Delirium, The Herta entering) scored **25,800**;
the current engine gives 25,760 (now an anchor, ledger 203). Herta's own relics are worth at most +0.6% there: no move for her.

Relic moves: **none** (on the 12-10 export).

---

## Apocalyptic Shadow "Navigator's Netherveil" (to 2026-12-28)

**Status: stale.** Starward 2026-12-12 on the engine before the 2026-12-14 update, on export 2026-12-10T15-43-36. The AS Node 2
Fragrance of Death build is held back (your decision 2026-12-14). Node 1 is already done (3,747 with the Sparxie team and Magic Time).

Predicted **10,371** (Prismatic 10,200; error bar 9,965 to 10,777).

| Node | Team | Settings and play | Points |
|---|---|---|---|
| 1 | Trailblazer (Elation) / Yao Guang / Pearl / Silver Wolf LV.999 | Demon City's Collapse | 3,806 (Sparxie team with Magic Time 3,760: inside the bar, either is fine; done) |
| 2 | The Herta / Anaxa / Tribbie / Hyacine | Unstoppable Momentum; The Herta aims at the enemy with the most Interpretation; Anaxa's Skill only at 2+ SP, Tribbie's only at 3+ SP | 3,157 |
| 3 | Phainon / Dan Heng PT / Sunday / Sparkle | Land of Fertility; Dan Heng PT's Technique Bondmate: Phainon (enter with Phainon) | 3,408 |

Nobody goes down on Nodes 1 and 3 (Node 2 isn't measured: its sim lets HP go negative). Relic moves: **none** (on the 12-10 export).
