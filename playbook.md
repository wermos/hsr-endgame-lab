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

**Node 1 is banked at 1 Cycle Used** (2026-12-24, first attempt; ledger 231). Full stars need 12 or fewer in all, so Nodes 2 and 3
together need 11 or fewer. The sim has no plan that does that reliably.

| Node | Team | Settings | Cycles Used | Per attempt |
|---|---|---|---|---|
| 1 | Archer / Rin / Sparkle / Trailblazer (Remembrance) | banked | **1** | done |
| 2 | Phainon / Dan Heng PT / Sunday / **Bronya** | Dan Heng PT's Technique Bondmate: Phainon; Phainon first in the line-up; Bronya's Link Rope below | 14 | clears in 63.5%; within 16 in 20.5% |
| 3 | Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 | Pearl's Technique on Silver Wolf LV.999 | 2 | 94.5% within 2 |

Predicted total: **17 Cycles Used** (1 + 14 + 2).

The relics of Archer, Rin, Sparkle and the Trailblazer are now locked to Node 1: moving them would reset it.

### Before Node 2: Bronya's Link Rope

Bronya has no Link Rope, so she also has no planar set bonus. Put this on her:

| | Relic |
|---|---|
| Put on | 14634: +15 Broken Keel, main Energy Regeneration Rate; DEF% 18.3%, CRIT DMG 5.8%, Effect Hit Rate 4.3%, Effect RES 7.7% (unequipped) |

What it does:
- With her Broken Keel Planar Sphere it completes the pair. Her Effect RES goes from 14.3% to 32.0%, past the 30% the set needs to
  give every ally CRIT DMG +10%.
- Energy Regeneration Rate goes from 10% to 29.4%.
- The team's chance to clear Node 2 in one attempt goes from 50% to 63.5% (200 simulated attempts each).

Any Energy Regeneration Rate rope helps (58-63.5% in the same test). City of Converging Stars 20913 ties with it but has no set
partner on her.

### Bronya's light cone: keep But the Battle Isn't Over

With the rope on, her signature cone gives the best chance per attempt of the seven light cones the sim models that are free in
this roster:

| Light cone | Clears | Within 16 | Within 18 |
|---|---|---|---|
| **But the Battle Isn't Over (S1)** | **63.5%** | **20.5%** | **38%** |
| Past and Future (S5) | 59.5% | 14% | 29.5% |
| Memories of the Past (S3) | 57.5% | 11% | 25.5% |
| If Time Were a Flower (S1) | 57.5% | 14.5% | 29.5% |
| Meshing Cogs (S5) | 57% | 16% | 32.5% |
| Flowing Nightglow (S1) | 55.5% | 16.5% | 31.5% |
| Dance! Dance! Dance! (S1) | 49.5% | 17% | 34% |

Four of the others clear in 12 at expected value, but that is the sim's best case. Per attempt none of them beats her signature
cone; most of the gaps are inside the noise of 200 attempts.

### Node 2: what to expect

The 14 is the sim's best case. With crits, enemy targets and the Imprisonment after All Bows to Strife all left to chance, 36.5% of
200 simulated attempts fail even with the new rope, and the clears take 13 to 26 (median 18).

The Phainon team never clears Node 2 in 9 or fewer, so it cannot reach full stars (1 + 9 + 2 = 12).

### Node 2 for full stars: The Herta's team (long shot)

Herta (4-star) / The Herta / Tribbie / Dan Heng PT can, with one relic move:

| Who | Takes | Instead of |
|---|---|---|
| Herta (4-star) | Head 13235: Warrior Goddess of Sun and Thunder, HP main; HP% 4.3%, DEF% 5.4%, SPD 9, CRIT Rate 9.0% (Hyacine's; Hyacine is not in this MoC) | Head 5468: The Ashblazing Grand Duke, HP main; HP% 3.8%, CRIT Rate 8.4%, CRIT DMG 12.9%, Effect Hit Rate 8.2% |

- Settings: The Herta aims at the most stacks; Dan Heng PT's Technique Bondmate is The Herta; The Herta first in the line-up.
- Per attempt: clears within 9 in **3.5%** (7 of 200 simulated attempts, 95% about 1.7-7%); the other attempts fail.
- On current gear it was 0 of 200.

Node 3 stays Elation (2 in 94.5% of attempts).

### How fresh this is

Node 1's prediction held on its first recording (sim 1 Cycle Used, 52% per attempt; game 1). Nodes 2 and 3 are unchecked: Starward
ran on NouSR bd63626 with export 2026-12-24T01-34-35 (2026-12-25, Node 1 banked); the Bronya tests are in ledger 232, the run
priced by attempts in ledger 233. That run picked another Link Rope for Bronya on its own (Sprightly Vonwacq 23393, Yao Guang's),
as good as Broken Keel 14634 within the noise; 14634 needs no swap, so it stays.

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
