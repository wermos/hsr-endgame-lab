# Playbook: what to field in each live mode

The teams, settings, play rules and relic moves Starward recommends for the live periods. In-game checks and recordings are in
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

Full stars need 12 Cycles Used or fewer over the three nodes. Predicted: **17** (1 + 14 + 2) on your current gear, no relic moves:
still no full stars the sim trusts.

| Node | Team | Settings and play | Cycles Used | Chance per attempt | P(down) |
|---|---|---|---|---|---|
| 1 | Archer / Rin / Sparkle / Trailblazer (Remembrance) | Pick **Archer** as Nemesis; the MoC 1036 Node 1 video play (below) | 1 | 52% within 1, 96% within 2 | 0% |
| 2 | Phainon / Dan Heng PT / Sunday / **Bronya** | Dan Heng PT's Technique Bondmate: Phainon; Phainon first in the line-up | 14 | (not drawn) | 0% |
| 3 | Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 | Pearl's Technique on Silver Wolf LV.999 | 2 | 94.5% within 2 | 0% |

Bronya now beats Ruan Mei on Node 2 (14 with nobody down vs 15 with downs). **Why not the sim's 10:** Starward's expected-value pick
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

## Pure Fiction 2028 "Fiction Made Truth" (to 2027-01-11)

**Status: current.** Starward 2026-12-19 on NouSR addffec, export 2026-12-13T00-45-54 (ledger P58, supersedes P54). Only Node 1 is
anchored.

**Already banked by you:** Node 3 **40,000** (the maximum) and Node 1 **25,800** (Herta (4-star) / The Herta / Tribbie / Dan Heng
PT, Delirium), so **Prismatic (99,000) needs 33,200 on Node 2**. The best Node 1 replay prices at 26,880, inside the error bar: not
worth it.

| Node | Team | Settings and play | Points | P(down) |
|---|---|---|---|---|
| 2 | Archer / Rin / Sparkle / Trailblazer (Remembrance) | Delirium; the MoC 1036 Node 1 video play (as in MoC 1037 Node 1 above) | **37,520** (per attempt median 34,360, 5-95% 31,200-37,320) | **25%** |
| 2, alternative | Archer / Rin / Sparkle / Robin | Delirium; default play; no relic moves | 38,400 (median 34,020, 5-95% 29,400-38,760) | 97% |

Both medians clear the 33,200 you need; a worse retry costs nothing. Starward's expected-value pick is the Robin team (+2.3%, inside
the bars), but per attempt the two are even and the Trailblazer team's spread is narrower, so the plan stays as before. Node 2's down
risk with the Trailblazer comes mostly from the Corroded Axes in wave 3.

Relic move for the Trailblazer team (PF loadout only; 36,080 -> 37,520):

| Who | Slot | Relic |
|---|---|---|
| Archer | Link Rope | 20913: +15 City of Converging Stars, main Energy Regeneration Rate; HP% 3.8%, CRIT DMG 30.4%, Effect RES 4.3%, Break Effect 12.9% (unequipped; the same rope goes to Bronya in the MoC loadout). Out: 27744, +15 Tengoku@Livestream, main ATK%; ATK 59, CRIT Rate 5.8%, CRIT DMG 11.6%, Break Effect 6.4%. Archer loses the 2-piece Tengoku@Livestream; predicted screen ATK 2626 -> 2024, CRIT Rate 93.8% -> 88.0%, Energy Regen 0% -> 19.4%. |

**Herta (4-star) in the sim:** re-checked hit by hit against your 12-14 recording (ledger 206): her hits are ~10% under the game's (the
game's were all crits), not overrated; one Follow-Up loop count is still open (test plan H4). Her build is worth +0.6% at most here.

---

## Apocalyptic Shadow "Navigator's Netherveil" (to 2026-12-28)

**Status: done in game (10,243, Prismatic, banked 2026-12-18). Nothing to replay.** Starward 2026-12-18 on the calibrated engine
(NouSR c09234f, export 2026-12-13T00-45-54; ledger P56) finds at best **10,260**, 17 points above what you banked and well inside
the error bars:

| Node | Best team (sim) | Points | Per attempt (median, 5-95%) | Banked |
|---|---|---|---|---|
| 1 | Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 | 3,807 | 3,760 (3,743-3,807) | 3,747 |
| 2 | Archer / Rin / Sparkle / Hyacine, Unstoppable Momentum | 3,344 | 3,332 (1,137-3,399: wipes in at least 5% of attempts) | 3,247 |
| 3 | The Herta / Anaxa / Tribbie / Dan Heng PT, Land of Fertility, Bondmate The Herta | 3,109 | 3,029 (2,900-3,165) | 3,249 |

Runner-up 10,229: your played Node 2 team (The Herta / Anaxa / Tribbie / Hyacine with a Skill Point reserve: 3,148, median 3,013)
and your played Node 3 team (Phainon / Dan Heng PT / Sunday / Sparkle: 3,274, median 3,286). The only node where a replay might add
anything is Node 2 with the Archer team (about +85 at the median, inside Node 2's +-10% bar, and Sparkle is already in your banked
Node 3 team), so it is not worth an attempt. No relic moves. Node 2's down risk reads "n/a" (HP can go negative there); the
per-attempt range above is its clear-or-wipe measure.

**Update 2026-12-19 (statue fix, NouSR e36697a, ledger 215):** the sim counted the Speartip statues' 20% RES down twice, so it
overrated hits on them. Fixed from rec-0023's Stardeath Verdict hit by hit. Node 3 now: The Herta / Anaxa / Tribbie / Dan Heng PT
gets downed (2,789 -> 1,011 in the scenario run), so the 10,260 roster above no longer holds; your played Phainon team prices
3,265 vs the 3,249 you banked (+0.5%). The best roster is therefore your played teams (runner-up above). Banked 10,243 stands;
nothing to replay. Also 2026-12-19 (NouSR caf3d91, ledger 220): the Guide's Tenacious Resolve now counts Anaxa's applied Weaknesses,
so your Node 2 team prices 3,094 vs the 3,247 you banked (was 3,018); no change to what to field.

The rest of this section is the 2026-12-17 plan you played (ledger P55, before the calibration), kept for reference.

Predicted then **10,440** (Prismatic 10,200; error bar 10,028 to 10,852). With your banked Node 1: 3,747 + 3,241 + 3,392 = **10,380**.

| Node | Team | Settings and play | Points | Chance per attempt |
|---|---|---|---|---|
| 1 | Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 | Demon City's Collapse; Pearl's Technique on Sparxie (Trailblazer (Elation) in Sparxie's place with Empire of Wealth ties at 3,807) | 3,807 (done: 3,747) | median 3,760 |
| 2 | The Herta / Anaxa / Tribbie / Hyacine | Unstoppable Momentum; The Herta aims at the enemy with the most Interpretation; default play (no Skill Point reserve) | **3,241** | median 3,075 (5-95% 2,641-3,241) |
| 3 | Phainon / Dan Heng PT / Sunday / Sparkle | Land of Fertility; Dan Heng PT's Technique Bondmate: Phainon (enter with Phainon) | 3,392 | median 3,387 (5-95% 3,278-3,402) |

Nobody goes down on Node 3. With Node 1 banked, Prismatic needs 6,453 from Nodes 2 and 3: the medians give 6,462, so a typical
attempt makes it by a hair and a worse retry costs nothing.

Relic move (AS loadout only; kept by the benefit check, +2.3%):

| Who | Slot | Relic |
|---|---|---|
| The Herta | Head | 11000: +15 Scholar Lost in Erudition, main HP; SPD 4, CRIT Rate 2.9%, CRIT DMG 12.3%, Break Effect 16.8% (unequipped). Out: 11649, +15 Scholar Lost in Erudition, main HP; HP% 7.7%, ATK% 12.5%, CRIT Rate 2.5%, CRIT DMG 11.6%. Predicted screen: SPD 104 -> 108, ATK 3628 -> 3463. |

Runner-up: Archer / Rin / Sparkle / Hyacine on Node 2 with Phainon / Dan Heng PT / Sunday / Bronya on Node 3, 10,393. Your current
AS roster (Archer + Fu Xuan on Node 3) prices at 9,592 on current builds.

**Banked 2026-12-18 (recordings rec-0030 / rec-0041 / rec-0023): 3,747 + 3,247 + 3,249 = 10,243, Prismatic (12/12).** Both nodes were
played with the settings above; The Herta still wore Head 11649 (the move above was not made). The sim is now calibrated from these
clips (merged 2026-12-18, ledgers 211, 213, 214: Node 3 the Knight acts twice per turn; Node 2 the Guide's Atrophy hits are fixed
damage, and the sim plays for survival in Death Rattle); the 2026-12-18 Starward run at the top of this section is on it. A replay
only adds points, not stars. If you replay anyway:
- **Node 3:** never cast Phainon's Ultimate in an enemy's turn or after his own turn has ended. At 9+ Coreflame: Sunday's Skill on
  Phainon, Phainon's Skill, then the Ultimate in that same turn; Sparkle's Skill in the turn just before (Dreamdiver ends with his next
  turn). Do not hold the Ultimate for the break (holding costs points). Sim: about +44 over the recorded order. In rec-0023 the
  first Ultimate went before Sunday's Skill, so his Talent's +20% CRIT Rate was missing and 5 of its 20 hits did not crit.
- **Node 2:** keep The Herta's Head 11649 (the one you cleared with). The Head 11000 move was priced on damage alone; the game data
  (2026-12-18 calibration) shows the Guide's Atrophy hits are fixed damage that ignore DEF and shields, so the fight is decided by
  survival. With the survival play below the calibrated sim clears about 69% of attempts on 11649 and 75% on 11000, a difference 100
  attempts cannot tell apart: no reason to move it. At the counter break, The Herta's Enhanced Skill FIRST, then her Ultimate: the Ultimate's immediate action gives
  a second Enhanced Skill inside the window (rec-0041 got two; rec-0030 cast the Ultimate first, got one, and Phase 1 ran 63 AV
  longer). Before each Fragrance of Death, top everyone up with Hyacine
  (Tribbie first: in rec-0030 she entered phase 2's Fragrance on 1,198 HP, fell, and the run was lost). In Death Rattle, break the Arms
  (aim at the Arm closest to breaking: each break heals allies below 0) and heal the ally with the lowest countdown. Keep a Skill
  Point for Hyacine's Skill when an ally is below 0. In the calibrated sim heal + keep a Skill Point + aim at the Arm clears 69% of
  attempts vs 24% without them (the top-up before Fragrance of Death adds nothing on top in the sim, but costs nothing either).

---

## Relic Recon and levelling (runs 2026-12-17)

**Relic Recon (ends Wed 2026-12-23, 01:29 IST; ~120 boxes, 6 stored slots):** best target **Tribbie, all 120 boxes**, expected
gain 0.97 +- 0.15 error bars (keep any slot). Next: Hyacine 0.73, Sunday 0.72, The Herta 0.72 (+- 0.08 to 0.14), so Tribbie leads but
not by a clear margin (about 1.3 standard errors over Hyacine). The decision was planned for around 12-20; this is the number to use
unless a new export or an engine change comes first. (`framework/optimizer/runs/recon-2026-12-17.*`)

**Levelling:** nothing clearly worth levelling. The best candidate is 28100 (Body, +0 Guard of Wuthering Snow, main ATK%; HP% 3.4%,
DEF% 5.4%, SPD 2, Effect Hit Rate 3.8%; unequipped): 72% chance of being worth it, but a tiny expected gain (0.03 error bars), and it
is valued on Anaxa in a PF team this playbook doesn't field. Long shot: 8924 (Link Rope, +0 Forge of the Kalpagni Lantern, main
Energy Regeneration Rate; HP% 4.3%, ATK% 3.8%, SPD 2, CRIT Rate 2.5% at +3; unequipped), 6%. (`framework/optimizer/runs/upgrade-2026-12-17.md`)

The levelling and Recon values use each mode's current roster where Starward's pick doesn't beat it by more than the error bars
(MoC and PF here), and MoC Node 2's team (The Herta / Anaxa / Tribbie / Hyacine) is not valued because it goes down on current builds.
Farm was not rerun (your call, 2026-12-17); the last farm check is 2026-12-12.
