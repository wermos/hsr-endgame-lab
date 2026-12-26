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
| 3 | Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 | Pearl's Technique on Silver Wolf LV.999 (Yao Guang works as well) | 2 | 94.5% within 2 |

Predicted total: **17 Cycles Used** (1 + 14 + 2).

Rechecked on 2026-12-26 with the faster engine and the one decision rule: same plan (ledger 240).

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

From the 2026-12-26 runs over the long-term basket: live MoC 1037, plus MoC 1036 and AS 3023 standing in for future periods
(`framework/optimizer/runs/upgrade-2026-12-26.md`, `farm-plans-2026-12-26.md`, `set-ceiling-2026-12-26.md`). Every verdict was
checked on 200 drawn attempts.

**Nothing to level or farm for MoC 1037.**

### Levelling

- **Nothing for the current teams.** The EV price likes several pieces for Bronya (Sacerdos' Relived Ordeal Head 16656, Diviner
  of Distant Reach Hands 22007 and Body 22546, Sprightly Vonwacq Planar Sphere 23570), but by attempts none is clearly better
  than what she wears.
- **15212** (Link Rope, +0 Broken Keel, main ATK%; SPD 2, CRIT DMG 5.1%, Effect RES 3.4%, Break Effect 5.8%; unequipped): by
  attempts its likely +15 result is clearly worse than Bronya's rope. Don't level it.
- **Sprightly Vonwacq ropes** 23443, 31869 and 30130 (all +0, main ATK%, unequipped): not clearly better anywhere. Don't level
  them.

### Anaxa on The Herta's team: no relic change

The value check found gains for Anaxa on MoC 1036 Node 3 (The Herta, Anaxa, Tribbie, Dan Heng PT), a past period standing in
for future ones: a Diviner of Distant Reach Body instead of his CRIT Rate Body 22875, and his Sprightly Vonwacq planars instead
of Izumo Gensei and Takama Divine Realm. Don't take them: they come mostly from the sim's default play, not from the relics:

- **The default play has Anaxa use his Skill whenever there is a Skill Point.** His extra turns (the Eagle of Twilight Line
  4-piece) then spend points The Herta, who does about 75% of the damage, needs for her Enhanced Skill. A weaker Anaxa wastes
  fewer points, so the team clears faster.
- **Played better, his current build wins.** With his Skill kept for 2 or more Skill Points (a Basic ATK otherwise), the sim
  clears that node in 10 cycles instead of 13 on his current relics, ahead of every relic swap. With that play the Sprightly
  Vonwacq swap is a toss-up (it clears a little more often, but a cycle later).
- **That node is decided by survival.** The team goes down in about 40% of drawn attempts (Anaxa most often), so anything that
  shortens the fight looks like a relic gain there.

When you play The Herta with Anaxa: give The Herta the Skill Points, and let Anaxa Basic ATK at 1 point.

### Farming

- **Best plan by the model:** Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 3 weeks, then Smelted
  Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks, +2.32 bars.
- **By attempts it isn't worth it.** Only Anaxa's part holds (+0.40 bars), and that is the play effect above. The farmed build
  for Dan Heng PT, priced at +0.88 by the model, makes the same Node 3 fail: it trades his ATK% main stats for SPD, and his shield
  scales with ATK. Skip farming.
- **Set checks:** everyone keeps their sets. The EV's picks (Archer in As Navigator Isee Sees It, the Trailblazer and The Herta
  in World-Remaking Deliverer, Dan Heng PT and Tribbie in Eagle of Twilight Line, Sprightly Vonwacq for Dan Heng PT and Bronya)
  are not clearly better by attempts; Anaxa's Sprightly Vonwacq is the toss-up above.

### What the checks can't see yet

- Node 2's EV runs jitter by about 100 AV, so small relic gains there don't show.
- The relic screens price stats on runs where nobody goes down, so a shield or heal stat (Dan Heng PT's ATK) looks almost
  worthless to them. The attempts catch this for the candidates they check, not for the rest.
