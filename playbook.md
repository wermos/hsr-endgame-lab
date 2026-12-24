# Playbook: what to field

This file holds only what you still need to play for full rewards: the teams, settings, play and relic moves for each live mode
that is not yet at full stars or Prismatic. A mode drops out once it is banked.

Every number is the sim's expected value unless it says "per attempt". In-game checks and recordings are in
`framework/validation/test-plan.md`; the reasoning behind each number is in `framework/validation/ledger.md`. A relic moved here
moves only inside that mode's loadout.

---

## Memory of Chaos 1037 "Echo of Darkness"

Runs 2026-12-14 to 2027-01-25.

### The plan

Predicted total: **17 Cycles Used** (1 + 14 + 2) on your current gear, with no relic moves. Full stars need 12 or fewer, so the sim
has no full-stars plan it trusts.

| Node | Team | Settings | Cycles Used | Per attempt |
|---|---|---|---|---|
| 1 | Archer / Rin / Sparkle / Trailblazer (Remembrance) | Pick **Archer** as Nemesis; play below | 1 | 52% within 1, 96% within 2 |
| 2 | Phainon / Dan Heng PT / Sunday / **Bronya** | Dan Heng PT's Technique Bondmate: Phainon; Phainon first in the line-up | 14 | clears in 50%; median 19 when it does |
| 3 | Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 | Pearl's Technique on Silver Wolf LV.999 | 2 | 94.5% within 2 |

### Before you start: Archer's Link Rope

The plan was priced with Archer on Link Rope 27744. Since PF Node 2 he wears 20913, so swap it back for MoC Node 1.

| | Relic |
|---|---|
| Put on | 27744: +15 Tengoku@Livestream, main ATK%; ATK 59, CRIT Rate 5.8%, CRIT DMG 11.6%, Break Effect 6.4% |
| Take off | 20913: +15 City of Converging Stars, main Energy Regeneration Rate; HP% 3.8%, CRIT DMG 30.4%, Effect RES 4.3%, Break Effect 12.9% |

### Node 1: how to play

- Rin uses only her Basic ATK.
- Sparkle uses one Ultimate in wave 1, inside Archer's Skill chain. Hold the other Ultimates for wave 2.
- The Trailblazer ults in wave 2 once Mem's Charge is 60% or more.
- Archer ends his Skill chain when Mem is ready.

This is the creators' MoC 1036 Node 1 play. Only Archer works as Nemesis for this team: every other pick wipes in the sim.

### Node 2: what to expect

The 14 is the sim's best case. With crits, enemy targets and the Imprisonment after All Bows to Strife all left to chance, half of
200 simulated attempts fail and the rest take 15 to 24 (ledger 227). Bronya still beats Ruan Mei here: 14 with nobody down, against
15 with downs.

### Why not the sim's best roster

Starward's expected-value pick scores 10 (2 + 5 + 3, with relic moves): Archer / Rin / Sparkle / Robin, The Herta / Anaxa /
Tribbie / Dan Heng PT, and Elation with the Trailblazer (Elation). It doesn't hold up per attempt:

- its Node 2 team clears within 7 in only 6.5% of 200 attempts;
- its Node 1 team downs someone in 67%.

On your current gear, Herta (4-star) / The Herta / Tribbie / Dan Heng PT clears Node 2 in 9 at expected value (one down), but in
none of 200 attempts. Try it only if you have attempts to spare.

### Why the Phainon team struggles on Node 1

In wave 2 the Harbinger of Death summons 4 Juvenile Stings (1.74M HP each) and makes one character the Nemesis (Break Effect
+200%). Only the Nemesis can hit the Stings. While any Sting stands, the Harbinger has SPD +50%, acts twice a turn and adds a hit
per Sting. The Stings' attacks also bring Primordial Tide (after 4, then every 5), the top cause of downs, mostly on Sunday.

The sim aims the Nemesis at the Sting with the least HP, and Starward tries every member as the Nemesis pick:

- Picking Sunday or Ruan Mei clears faster at expected value (Ruan Mei team 16 to 12, Sparkle team 7 to 6).
- Only the Sparkle team's Sunday pick also holds up per attempt (31% beat 7, against 10% with Phainon).
- With Break DMG at x0.9 (since 2026-12-19) the Ruan Mei team now wipes on Node 1.

A Nemesis pick who is off the field during Phainon's Ultimate falls back to Phainon in the sim (test plan H37-1).

### Long shot: Phainon team on Node 1, Archer team on Node 2

This is the earlier P50 plan: Phainon / Dan Heng PT / Sunday / Bronya on Node 1 and the Archer team on Node 2. It sits on a knife
edge in the sim, which clears Node 1 in 9 only with the SPD-lowering moves below and wipes without them, so it doesn't recommend
them. For reference:

| Who | Slot | Relic |
|---|---|---|
| Phainon | Hands | 11699: +15 Sacerdos' Relived Ordeal, main ATK; ATK% 8.6%, CRIT Rate 6.1%, CRIT DMG 19.4%, Effect Hit Rate 3.8% (unequipped) |
| Phainon | Body | 16089: +15 Scholar Lost in Erudition, main CRIT Rate; HP% 7.3%, ATK% 12.0%, DEF% 5.4%, CRIT DMG 18.1% (The Herta wears it) |
| Bronya | Head | 10068: +15 Sacerdos' Relived Ordeal, main HP; ATK 21, DEF% 14.0%, SPD 4, Effect RES 11.2% (unequipped) |
| Bronya | Hands | 31653: +15 Sacerdos' Relived Ordeal, main ATK; HP 76, DEF 35, SPD 7, CRIT DMG 5.1% (unequipped) |
| Bronya | Planar Sphere | 14179: +0 Broken Keel, main Imaginary DMG Boost; ATK 16, ATK% 3.4%, SPD 2, CRIT Rate 2.9% (unequipped) |

### How fresh this is

Current, not yet validated. Starward ran 2026-12-19 on NouSR addffec (ledger P57) with export 2026-12-13T00-45-54. No recording of
this period exists yet, so the error bar is unchecked. Two enemy mechanics are not built and show as warnings in every run: the
Juvenile Stings' Meiotic Division (the data reads two ways) and the Rocking Rebel's Revelry.

---

## Relic levelling and farming

From the 2026-12-17 runs (`framework/optimizer/runs/upgrade-2026-12-17.md`).

**Nothing is clearly worth levelling.**

- Best candidate: 28100 (Body, +0 Guard of Wuthering Snow, main ATK%; HP% 3.4%, DEF% 5.4%, SPD 2, Effect Hit Rate 3.8%;
  unequipped). A 72% chance of being worth it, but the expected gain is tiny (0.03 error bars), and it is valued on Anaxa in a PF
  team you don't field.
- Long shot: 8924 (Link Rope, +0 Forge of the Kalpagni Lantern, main Energy Regeneration Rate; HP% 4.3%, ATK% 3.8%, SPD 2, CRIT
  Rate 2.5% at +3; unequipped), 6%.

These values use each mode's current roster where Starward's pick doesn't beat it by more than the error bars. MoC Node 2's team
(The Herta / Anaxa / Tribbie / Hyacine) is not valued because it goes down on current builds.

**Farming** (plan-based check, 2026-12-24 export; `framework/optimizer/runs/farm-plans-2026-12-24.md`):

- **Plan:** Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then any planar domain for
  6 weeks: +0.79 bars. Planar alone for 12 weeks is +0.72; Possession alone +0.19.
- **Which planar domain barely matters.** The value is Planar Sphere and Link Rope stats for Archer, mostly on MoC Node 1. For
  him a better piece has CRIT DMG, CRIT Rate, then ATK% lines.
- **What Possession is for:**
  - a better Ever-Glorious Magical Girl Head for Silver Wolf LV.999 (MoC Node 3): at least 7.2 SPD (her Head's), plus CRIT Rate
    or CRIT DMG rolls (worth the same per roll in the sim; it takes 2-3 extra rolls to show);
  - a Diviner of Distant Reach Hands that takes Sparkle (PF Node 2) past a step between 168.65 and 169.65 SPD (she has 166.65;
    170 on the character screen is safely past it). Her Hands has 7.5 SPD, so the new one needs about 10-10.5 (four or five SPD
    rolls). Short of the step it does nothing; CRIT DMG does not show. This step belongs to
    today's PF Node 2 stage (`framework/optimizer/runs/statsweep-2026-12-24.md`), so it may not carry to the next Pure Fiction.
