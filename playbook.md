# Playbook: what to field in each live mode

The teams, settings, play rules and relic moves Starward recommends for the live periods. In-game checks and recordings are in
`framework/validation/test-plan.md`; why the numbers are what they are is in `framework/validation/ledger.md`. Every score here
is the sim's expected value with its error bar. **Status** under each mode says how fresh the run is; a stale one is marked.

Relics are listed as the game shows them (`node framework/relics/show.mjs <uid>`). A relic moved here moves only inside that
mode's loadout: other modes keep theirs.

---

## Memory of Chaos 1037 "Echo of Darkness" (2026-12-14 to 2027-01-25)

**Status: current, not yet validated.** Starward 2026-12-14 with every enemy mechanic of the period built (NouSR 8a2eea0, merged as
f097dd5; ledger P52, supersedes P50), export 2026-12-13T00-45-54. No recording of this period yet, so the error bar is not
validated. Not built, each a warning in every run: the Juvenile Stings' Meiotic Division (the data reads two ways) and the Rocking
Rebel's Revelry.

Full stars need 12 Cycles Used or fewer over the three nodes. Predicted: **17** (1 + 14 + 2) on your current gear: no full stars in
the sim. The earlier 9 (P50) came from a build that never summoned the Harbinger's Stings.

| Node | Team | Settings and play | Cycles Used | Chance per attempt | P(down) |
|---|---|---|---|---|---|
| 1 | Archer / Rin / Sparkle / Trailblazer (Remembrance) | The MoC 1036 Node 1 video play (below) | 1 | 62.5% within 1, 93% within 2 | 0% |
| 2 | Phainon / Dan Heng PT / Sunday / Ruan Mei | Dan Heng PT's Technique Bondmate: Phainon (enter with Phainon) | 14 | (not drawn) | **100%** (someone goes down in every replay; the expected-value run clears) |
| 3 | Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 | Pearl's Technique on Silver Wolf LV.999 | 2 | 94.5% within 2 | 0% |

Node 1's play: Rin uses only her Basic ATK; one Sparkle Ultimate in wave 1 inside Archer's Skill chain, the other Ultimates held
for wave 2 (the Trailblazer's when Mem's Charge is 60% or more); Archer ends his chain when Mem is ready. A retry that does worse
costs nothing (the game asks whether to keep the old result). No relic moves.

**Why the Phainon team struggles on Node 1:** in wave 2 the Harbinger of Death summons 4 Juvenile Stings (1.74M HP each) and makes
one character the Nemesis (Break Effect +200%). Only the Nemesis can hit the Stings, and while any stands the Harbinger has SPD +50%,
two actions a turn and an extra hit per Sting; the Stings' attacks bring Primordial Tide (after 4, then every 5; top cause of downs: on Sunday). The sim
makes the first-slot character the Nemesis and aims it at the Sting with the least HP; the game lets you pick (the Stings are weak to
Quantum and Imaginary). Which pick is best is not searched yet (planned after the speed-up work lands).

Worth trying in game (a knife edge in the sim): P50's plan, Phainon / Dan Heng PT / Sunday / Bronya on Node 1 and the Archer team on
Node 2. The sim clears Node 1 in 9 only with SPD-lowering moves and wipes without them, so it recommends none of them. For reference:

| Who | Slot | Relic |
|---|---|---|
| Phainon | Hands | 11699: +15 Sacerdos' Relived Ordeal, main ATK; ATK% 8.6%, CRIT Rate 6.1%, CRIT DMG 19.4%, Effect Hit Rate 3.8% (unequipped) |
| Phainon | Body | 16089: +15 Scholar Lost in Erudition, main CRIT Rate; HP% 7.3%, ATK% 12.0%, DEF% 5.4%, CRIT DMG 18.1% (The Herta wears it) |
| Bronya | Head | 10068: +15 Sacerdos' Relived Ordeal, main HP; ATK 21, DEF% 14.0%, SPD 4, Effect RES 11.2% (unequipped) |
| Bronya | Hands | 31653: +15 Sacerdos' Relived Ordeal, main ATK; HP 76, DEF 35, SPD 7, CRIT DMG 5.1% (unequipped) |
| Bronya | Planar Sphere | 14179: +0 Broken Keel, main Imaginary DMG Boost; ATK 16, ATK% 3.4%, SPD 2, CRIT Rate 2.9% (unequipped) |

---

## Pure Fiction 2028 "Fiction Made Truth" (to 2027-01-11)

**Status: current.** Starward 2026-12-14 on NouSR 74da511 (with the 2026-12-14 PF enemy update), export 2026-12-13T00-45-54
(ledger P51). The bar is wide (98,427 to 114,690 for the recommended roster) and only Node 1 is anchored.

**Already banked by you:** Node 3 **40,000** (the maximum) and Node 1 **25,800** (Herta (4-star) / The Herta / Tribbie / Dan Heng
PT, Delirium), so **Prismatic (99,000) needs 33,200 on Node 2**. Replaying Node 1 with Anaxa in Herta's place is worth ~160
points in the sim (25,960): not worth it.

| Node | Team | Settings and play | Points | P(down) |
|---|---|---|---|---|
| 1 | The Herta / Anaxa / Tribbie / Dan Heng PT | Delirium; The Herta aims at the enemy with the most Interpretation; Dan Heng PT's Technique Bondmate: The Herta; default play | 25,960 (banked 25,800 with Herta) | 0% |
| 2 | Archer / Rin / Sparkle / Trailblazer (Remembrance) | Delirium; the MoC 1036 Node 1 video play (as in MoC 1037 Node 1 above) | **37,840** (per attempt median 34,320, 5-95% 30,800-37,520) | **25%** |
| 3 | Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 | Euphoria; Pearl's Technique on Silver Wolf LV.999 | 40,000 (banked) | 0% |

Node 2's down risk comes mostly from the Corroded Axes in wave 3 (top cause: a Corroded Axe's attack on the Trailblazer in cycle 4).
Its median attempt (34,320) clears the 33,200 you need; a worse retry costs nothing.

Relic move (PF loadout only; gain +1.4% on Node 2, 36,280 -> 37,840):

| Who | Slot | Relic |
|---|---|---|
| Archer | Link Rope | 20913: +15 City of Converging Stars, main Energy Regeneration Rate; HP% 3.8%, CRIT DMG 30.4%, Effect RES 4.3%, Break Effect 12.9% (unequipped; the same rope goes to Bronya in the MoC loadout). Out: 27744, +15 Tengoku@Livestream, main ATK%; ATK 59, CRIT Rate 5.8%, CRIT DMG 11.6%, Break Effect 6.4%. Archer loses the 2-piece Tengoku@Livestream; predicted screen ATK 2626 -> 2024, CRIT Rate 93.8% -> 88.0%, Energy Regen 0% -> 19.4%. |

Runner-up: Archer / Rin / Sparkle / Robin on Node 2, 35,440 (P(down) 31%). Your current PF roster (Archer + Fu Xuan / The Herta +
Anaxa / Elation) prices at ~92,000.

**Herta (4-star) in the sim:** re-checked hit by hit against your 12-14 recording (ledger 206): her hits are ~10% under the game's (the
game's were all crits), not overrated; one Follow-Up loop count is still open (test plan H4). Her build is worth +0.6% at most here.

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
