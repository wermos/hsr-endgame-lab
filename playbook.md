# Playbook: what to field in each live mode

Only what you still need to play for full rewards: the teams, settings, play rules and relic moves Starward recommends for a live
mode not yet at full stars / Prismatic (a mode drops out once it is banked). In-game checks and recordings are in
`framework/validation/test-plan.md`; why the numbers are what they are is in `framework/validation/ledger.md`. Every score here
is the sim's expected value with its error bar. **Status** under each mode says how fresh the run is; a stale one is marked.

Relics are listed as the game shows them (`node framework/relics/show.mjs <uid>`). A relic moved here moves only inside that
mode's loadout: other modes keep theirs.

---

## Memory of Chaos 1037 "Echo of Darkness" (2026-12-14 to 2027-01-25)

**Status: current, not yet validated.** Starward 2026-12-19 on NouSR addffec (ledger P57, supersedes P53), export
2026-12-13T00-45-54, with survival-aware play and the line-up search. No recording of this period yet, so the error bar is not
validated. Not built, each a warning in every run: the Juvenile Stings' Meiotic Division (the data reads two ways) and the Rocking
Rebel's Revelry.

**Archer's Link Rope:** this plan was priced with Archer on 27744 (+15 Tengoku@Livestream, main ATK%; ATK 59, CRIT Rate 5.8%,
CRIT DMG 11.6%, Break Effect 6.4%). Since PF Node 2 (export 2026-12-20) he wears 20913 (+15 City of Converging Stars, main Energy
Regeneration Rate; HP% 3.8%, CRIT DMG 30.4%, Effect RES 4.3%, Break Effect 12.9%): put 27744 back on him for MoC Node 1 (the plan was
not priced on 20913).

Full stars need 12 Cycles Used or fewer over the three nodes. Predicted: **17** (1 + 14 + 2) on your current gear, no relic moves:
still no full stars the sim trusts.

| Node | Team | Settings and play | Cycles Used | Chance per attempt | P(down) |
|---|---|---|---|---|---|
| 1 | Archer / Rin / Sparkle / Trailblazer (Remembrance) | Pick **Archer** as Nemesis; the MoC 1036 Node 1 video play (below) | 1 | 52% within 1, 96% within 2 | 0% |
| 2 | Phainon / Dan Heng PT / Sunday / **Bronya** | Dan Heng PT's Technique Bondmate: Phainon; Phainon first in the line-up | 14 | clears in 50% (median 19 when it does; none within 14) | 0% at expected value |
| 3 | Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 | Pearl's Technique on Silver Wolf LV.999 | 2 | 94.5% within 2 | 0% |

Bronya now beats Ruan Mei on Node 2 (14 with nobody down vs 15 with downs). Node 2's 14 is the expected-value run, its best case: with
crits, enemy targets and Imprisonment drawn, half of 200 attempts fail and the rest take 15-24 (ledger 227); plan on retries. **Why not the sim's 10:** Starward's expected-value pick
(Archer / Rin / Sparkle / Robin, The Herta / Anaxa / Tribbie / Dan Heng PT, Elation with the Trailblazer (Elation): 2 + 5 + 3 with
relic moves) clears Node 2 within 7 in only 6.5% of 200 drawn attempts, and Node 1 downs someone in 67%. On your current gear
Herta (4-star) / The Herta / Tribbie / Dan Heng PT clears Node 2 in 9 at expected value (one down) but in none of 200 drawn
attempts. Worth a try in game only if you have attempts to spare: a retry that does worse costs nothing.

Node 1's play: Rin uses only her Basic ATK; one Sparkle Ultimate in wave 1 inside Archer's Skill chain, the other Ultimates held
for wave 2 (the Trailblazer's when Mem's Charge is 60% or more); Archer ends his chain when Mem is ready. A retry that does worse
costs nothing (the game asks whether to keep the old result). No relic moves.

**Why the Phainon team struggles on Node 1** (numbers from the 2026-12-17 run; with Break DMG at x0.9 the Ruan Mei team now wipes there): in wave 2 the Harbinger of Death summons 4 Juvenile Stings (1.74M HP each) and makes
one character the Nemesis (Break Effect +200%). Only the Nemesis can hit the Stings, and while any stands the Harbinger has SPD +50%,
two actions a turn and an extra hit per Sting; the Stings' attacks bring Primordial Tide (after 4, then every 5; top cause of downs: on Sunday). The sim
aims the Nemesis at the Sting with the least HP. The game lets you pick the Nemesis, and Starward now tries every member: for the
Archer team only Archer works (any other pick wipes); for the Phainon teams picking Sunday or Ruan Mei clears Node 1 faster at
expected value (Ruan Mei team 16 -> 12, Sparkle team 7 -> 6), but only the Sparkle team's Sunday pick also holds up over 150 random
attempts (31% beat 7 vs 10% with Phainon). Picks of off-field teammates during Phainon's Ultimate fall back to Phainon in the sim
(test plan H37-1).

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

## Relic Recon and levelling (runs 2026-12-17)

**Relic Recon (ends Wed 2026-12-23, 01:29 IST; ~120 boxes, 6 stored slots):** best target **Tribbie, all 120 boxes**, expected
gain 0.97 +- 0.15 error bars (keep any slot). Next: Hyacine 0.73, Sunday 0.72, The Herta 0.72 (+- 0.08 to 0.14), so Tribbie leads but
not by a clear margin (about 1.3 standard errors over Hyacine). The decision was planned for around 12-20; this is the number to use
unless a new export or an engine change comes first. (`framework/optimizer/runs/recon-2026-12-17.*`)

**Levelling:** nothing clearly worth levelling. The best candidate is 28100 (Body, +0 Guard of Wuthering Snow, main ATK%; HP% 3.4%,
DEF% 5.4%, SPD 2, Effect Hit Rate 3.8%; unequipped): 72% chance of being worth it, but a tiny expected gain (0.03 error bars), and it
is valued on Anaxa in a PF team you don't field. Long shot: 8924 (Link Rope, +0 Forge of the Kalpagni Lantern, main
Energy Regeneration Rate; HP% 4.3%, ATK% 3.8%, SPD 2, CRIT Rate 2.5% at +3; unequipped), 6%. (`framework/optimizer/runs/upgrade-2026-12-17.md`)

The levelling and Recon values use each mode's current roster where Starward's pick doesn't beat it by more than the error bars
(MoC and PF here), and MoC Node 2's team (The Herta / Anaxa / Tribbie / Hyacine) is not valued because it goes down on current builds.
Farm was not rerun (your call, 2026-12-17); the last farm check is 2026-12-12.
