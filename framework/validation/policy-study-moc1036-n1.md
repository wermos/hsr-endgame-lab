# Policy study: Archer / Rin / Sparkle / Trailblazer (Remembrance) on MoC 1036 Node 1 (2026-12-07)

Question: why NouSR wipes this team on Node 1 when three creators clear it in 0 cycles with no sustain
(`showcases/archer-{6cost,5cost,3cost}-hoolay-*.md`), and how to make the sim play the way they do.

Engine: NouSR `hsr-framework` @ ea82dab plus one new policy quantity, `battle.wave` (branch `policy-study`, commit ba2961c,
not merged). Account: export 2026-12-07T04-11-37 (equipped gear). "Cycles Used" = NouSR cycle - 1 (ledger 42). Death risk =
20,000 replays with random enemy targets (seed 1), "no character downed".

## 1. Summary

The wipe has three causes. All three must be fixed before the sim clears the node the way the videos do.

1. **Policy.** The default policy is far from the creators' play.
   - Rin's Enhanced Skill alone costs wave 1 about 54 AV (203 -> 149).
   - The default policy also spends the Ultimates in wave 1, so wave 2 starts with nothing ready.
2. **Build.** The account's equipped gear cannot run the creators' opening.
   - Sparkle has no Sprightly Vonwacq 2-pc and no ERR rope. Her first turn comes after the Rebel's, and her Ultimate is not
     ready at the wave-2 start.
   - The Trailblazer wears no planar sphere, so she has no Vonwacq 2-pc and no early Mem.
   - The fix is two pieces, explained in section 3.
3. **Engine.**
   - **Summon the Pack acts every 72.2 AV in the sim. In the three videos it acts every ~95-99 AV.** This is decisive: in
     phase 2 the wolftroopers arrive 23 AV early and push Hoolay into Moon Rage.
   - A second engine gap runs the other way. Archer's Skill chain carries across the wave change in the sim, so he gets free
     Skills on Hoolay at wave-2 AV 0. The game ends his Circuit Connection when the wave is cleared.

With all three fixed (the policy below, the two-piece gear change, and the summon timer at its video speed), the sim plays
like the 6-cost video: Node 1 in **0 cycles** (wave 1 134.5 AV, wave 2 100.3 AV) with **45.7% no character downed**. The
account's current gear never clears reliably on any engine variant: the best result is 6.1% no-down at 1 Cycle Used. The
Fu Xuan line-up is safe (93-100% no-down) but takes **3 Cycles Used** (NouSR cycle 4).

## 2. Divergence analysis

### 2.1 Policy (current engine, account gear)

| Change from the default policy | Wave 1 cleared | Result |
|---|---|---|
| default (`archer_rmc` in `framework/nousr/archer-team.scenario.json`) | C2 / 202.9 AV | wipe 297.6-359.5, no-down 0.1% |
| Rin Basic only (no Enhanced Skill) | **C1 / 148.9** | wipe ~241 |
| + End Archer's chain when Mem reaches 100% (`rmc.mem_ready`) | C1 / 148.9 | wipe |
| + Ultimates held for wave 2 (`battle.wave`) | C1 / 148.9 | wipe ~265 |

- **Rin's Skill.** In the default run Rin's Enhanced Skill at 54 AV takes SP 7 -> 2. Archer's next turn (95 AV) then opens
  at 3 SP, burns to 0, and Mem's Support arrives on a 0-SP Archer, who can only use a Basic and his Ultimate (review RMC-R4).
  With Rin on Basic only, wave 1 ends at 148.9: inside cycle 1, as in the videos (134 / 140 / ~150).
- **Ultimates at the wave-2 start.** With the default policy every Ultimate is spent in wave 1. At wave-2 AV 0 the
  energies are Sparkle 87/110, Trailblazer 6/160 and Rin 5, so nobody acts until Hoolay at 56.8.
  - All three creators open wave 2 with Ultimates: Sparkle's (Dance! Dance! Dance! 24% to all), the Trailblazer's (Mem
    +40% Charge to 100%, then Lemme! Help You! on Archer at AV 0), Rin's and Archer's.
  - The policy language could not say "hold this Ultimate for wave 2". The new quantity `battle.wave` does (section 6).
- **The End trick.** "End Archer's chain when Mem is at 100% Charge" needed no new condition: `rmc.mem_ready` already
  exists. With it, Mem's Support always lands on an Archer who still has SP, and that chain has 5 fresh Skills, each with
  +50% True DMG and a guaranteed crit at E1.
- **The other "End at 8 / 5 SP" trick** (5-cost video: end the chain so Rin's turn resets Freeform) was encoded with a test
  condition `rin.next_turn_av` and gave no measurable gain. It is not committed.

### 2.2 Build (same policies, user's own pieces only)

Wave 1 with "Rin Basic only" on the current engine:

| Gear | Wave 1 |
|---|---|
| account | 148.9 |
| + Sparkle Vonwacq rope 2085 | 134.5 |
| + Trailblazer Vonwacq sphere 24372 | **95.0** |
| both | 114.7 |
| both + Archer at 107 SPD (feet 29127) | 89.6 |

- **Opening order** (5-cost video: Sparkle 36, Rebel 44, Trailblazer 45, Rin 53, Shadow 67, Archer 96):
  - Account: the Rebel at 43.0 acts before Sparkle (54.0). Her rope 4537 (Forge of the Kalpagni Lantern) breaks her
    Vonwacq pair. The Trailblazer (128 SPD) acts at ~54.7.
  - With the fix: the Trailblazer at 22.2, Sparkle at 34.2, then Archer advanced to 37.8, then the Rebel at 43.0. This is the
    6-cost video's order (Trailblazer 19.5, Sparkle 37.3, Rebel ~43).
- **Sparkle's energy decides wave 2.** With 0% ERR she has 61-91 of 110 energy at the wave-2 start. With rope 3279 (ERR,
  24.4% predicted) her Ultimate is ready at AV 0.
- **Archer's SPD does not matter.** Every one of his turns comes from an advance, as in the videos. Results with the
  creators' 105-111 SPD (feet 29127) were mixed (higher ATK, lower CRIT Rate), so the slower feet are not recommended.

### 2.3 Engine: action-by-action against the videos

Checked against the 5-cost log (frame times from `showcases/archer-5cost-hoolay-YqYgvuCGa_Y.md`), with the 6-cost and 3-cost
logs as cross-checks.

| Item | Video | Sim | Verdict |
|---|---|---|---|
| Rebel turns 1 / 2 (with Technique) | 44 (0:10) / ~101 | 43.0 / 100.5 | OK (ID1, RMC-12) |
| Time to Rock! is a single action | 6-cost 1:22 | `restarts: [skill04]`, single action | OK |
| Shadow turns | 66-67 / 110 | 66.1 / 110.1 | OK |
| Hoolay's first wave-2 turn | 57 (5-cost 2:08-2:57) | 56.8 | OK (RMC-12) |
| First wolftrooper | 10 | 9.5 | OK |
| **Summon the Pack, 2nd turn** | **96** (5-cost: Pack countdown 39 at Hoolay's 57); **~97** (6-cost 3:17); **~99** (3-cost 2:53) | **72.2** | **DISCREPANCY E1** |
| Hoolay acts at once in phase 2; Moon Rage counter resets | yes (all three) | yes | OK (MR1) |
| Mem's Support True DMG | exactly 50% of each Archer hit (6 read pairs) | 30% + A6 20%: kernel ratio with / without on Break DMG 1.5001 (E1's CRIT is gated on the same switch) | OK (RMC-11) |
| Sparkle overflow refill, Artificial Flower, Freeform once per Rin turn | yes | yes | OK (S6, S7) |
| **Archer at the wave clear** | the killing chain ends (3-cost 1:38: kill at 5 SP, no more Skills; 5-cost 2:04) | the chain goes on with up to 4 Skills on Hoolay at wave-2 AV 0 | **DISCREPANCY E2** (kit NOT MODELLED) |
| **Dance! Dance! Dance! on Mem** | Mem 72 -> 55 (5-cost 2:05), 60 -> 41 (6-cost 0:16) | Mem not advanced | **DISCREPANCY E3** (`danceDanceDance.ts` K6 note) |
| **Trailblazer Technique hit -> Archer's follow-up at each wave start** | SP 6 -> 7 at 0:09 (31,720); wave 2 1,428 hit + follow-up 93,906 (6-cost) | no hit, no follow-up | **DISCREPANCY E4** (RMC kit NOT MODELLED: no Fribbels hit) |
| **Aha's turn for a team with no Elation character** | wave 2, ~28-32 AV: 62,520 (5-cost); Aha's gauge kept across the wave change (6-cost) | not modelled (`moc202611SurvivalOfTheFittest.ts`: no Elation, no effect) | DISCREPANCY E5 (minor) |
| Archer's Technique 200% AoE | yes | not modelled | E6 (minor, kit NOT MODELLED) |
| Damage per hit | ledger 74 / 80 matched the account within 0.05% | supported Skill on Hoolay ~543k (account) vs 585-609k (creators' builds) | OK |

Measured effect of each discrepancy:
- **E1:** on the current engine, every policy-and-gear combination that clears does so only through E2. With the timer at
  105 SPD, the fixed gear clears with policies that do not need E2.
- **E2:** with the exit modelled, every earlier "clear" that relied on the extra Skills wipes. For example the Eagle build
  with P0 went from 55% to a wipe on both stages. The final policy is unaffected.
- **E3:** within 300-trial noise on the policy grid.
- **E4 and E5:** not measured (no kernel hit). They are about +1 SP and ~30-95k damage per wave for E4, and about 1% of
  Hoolay's HP for E5. Both are in the game's favour.

## 3. Recommended gear (MoC loadout; every piece is the user's own and free in this roster)

| | Piece | Replaces |
|---|---|---|
| Trailblazer (Remembrance) | **24372** Planar Sphere +15 Sprightly Vonwacq, main ATK%, HP% 8.2% / CRIT Rate 6.4% / Effect RES 4.3% / SPD 6, unequipped | empty slot (she wears no sphere) |
| Sparkle | **3279** Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate, DEF 42 / ATK% 4.3% / Effect RES 7.3% / Break Effect 18.1%, worn by Robin | 4537 Link Rope +15 Forge of the Kalpagni Lantern, main Break Effect, DEF 40 / HP% 4.3% / SPD 9 / CRIT DMG 5.8%, Sparkle |

- With these, Sparkle's 3279 completes Vonwacq 2-pc with her sphere 8321 (Sprightly Vonwacq, main HP%, Sparkle).
- Robin is not in this team, so the rope is free in the MoC loadout. The unequipped ERR Vonwacq rope 24358 is earmarked for
  Pearl (P43).
- Predicted character screens (`framework/relics/dist/predict.js`):
  - Trailblazer: SPD 128 -> **134**, ATK 1916 -> 2356, CRIT Rate 16.0% -> 22.4%, ERR 19.4% -> 24.4%.
  - Sparkle: SPD 170 -> **160**, Energy Regen 0.0% -> **24.4%**, Break Effect 70.6% -> 23.9%.
- Alternative for Sparkle: Eagle of Twilight Line 4-pc from unequipped pieces (8183 head, 6237 hands, 22913 body, 8139
  feet) plus 3279 and 8321 (SPD 145). Same result (46.6%); it adds Eagle's 25% self-advance after her Ultimate.

## 4. Best policy (scenario JSON)

Team for `framework/nousr/archer-team.scenario.json`. It needs `battle.wave` (NouSR branch `policy-study`). Line-up
Archer / Rin / Sparkle / Trailblazer: the 6-cost order. The 5-cost / 3-cost order Archer / Sparkle / Trailblazer / Rin gave
38.0% instead of 45.7%.

```json
{
 "id": "archer_rmc_video",
 "members": [
  { "key": "archer", "character": "1015", "levels": "max" },
  { "key": "rin", "character": "1508", "levels": "max" },
  { "key": "sparkle", "character": "1306", "levels": "max", "relics": ["3279", "8321", "13450", "17245", "18809", "19223"] },
  { "key": "rmc", "character": "8008", "levels": "max", "kit_options": { "support_target": "archer" },
    "relics": ["6284", "24372", "8634", "8815", "9171", "15682"] }
 ],
 "policy": [
  { "unit": "archer", "use": "ultimate" },
  { "unit": "rin", "use": "ultimate", "when": [{ "what": "battle.wave", "min": 2 }, { "what": "archer.circuit", "is": true }] },
  { "unit": "sparkle", "use": "ultimate", "when": [{ "what": "battle.wave", "min": 2 }] },
  { "unit": "sparkle", "use": "ultimate", "when": [{ "what": "battle.cycle", "max": 1 }, { "what": "battle.wave", "max": 1 }, { "what": "archer.circuit", "is": true }] },
  { "unit": "rmc", "use": "ultimate", "when": [{ "what": "battle.wave", "min": 2 }, { "what": "rmc.charge", "min": 60 }] },
  { "unit": "archer", "use": "end", "when": [{ "what": "archer.circuit", "is": true }, { "what": "rmc.mem_ready", "is": true }] },
  { "unit": "archer", "use": "skill" },
  { "unit": "archer", "use": "basic" },
  { "unit": "rin", "use": "basic" },
  { "unit": "sparkle", "use": "skill", "target": "archer", "when": [{ "what": "sparkle.free_skill", "is": true }] },
  { "unit": "sparkle", "use": "skill", "target": "archer", "when": [{ "what": "team.skill_points", "min": 3 }] },
  { "unit": "sparkle", "use": "basic" },
  { "unit": "rmc", "use": "skill", "when": [{ "what": "rmc.mem", "is": false }] },
  { "unit": "rmc", "use": "basic" }
 ]
}
```

How it was chosen:
- Grids of 864-1,152 policy variants were run for each of 5-9 gear variants, with and without the engine corrections.
- Variants covered:
  - Sparkle's Ultimate: always / once in wave 1 then hold / wave 2 only;
  - Rin's and the Trailblazer's Ultimates: always / held / Charge-gated;
  - Archer's Ultimate: any time / inside his chain;
  - six End rules;
  - targeting wolftroopers first with Rin's and the Trailblazer's Basic ATKs;
  - Rin's Skill;
  - two line-up orders.
- This policy is the simplest one that clears on both fixed-gear variants once the engine is corrected.
- **The outcome is a knife-edge.** Small changes (Archer's SPD, one Ultimate timing) flip a 0-cycle clear into a Moon Rage
  wipe, which matches the creators' near-misses (Rin on 18 HP, a Castorice save).
- Wolftroopers-first targeting and the extra End rules did not help.

## 5. Final results (death risk 20,000)

"Corrected engine" means the summon timer at SPD 105 (E1) plus Archer leaving his chain at a wave clear (E2) plus Dance!
Dance! Dance! advancing Mem (E3). These are uncommitted experiments; section 7 gives the evidence for each. "Current" means
ea82dab + `battle.wave`.

| Team / gear / policy | Engine | Wave 1 | Wave 2 (length) | NouSR cycle (Cycles Used) | No character downed |
|---|---|---|---|---|---|
| RMC, account, default | current | C2 / 202.9 | wipe | - | 0.1% |
| RMC, account, best policy (above) | current | C1 / 148.9 | wipe | - | 0.1% |
| RMC, **fixed gear**, best policy | current | C1 / 134.5 | wipe (Moon Rage) | - | 0.0% |
| RMC, account, default | corrected | C2 / 202.9 | wipe | - | 0.1% |
| RMC, account, best policy | corrected | C1 / 148.9 | wipe | - | 0.1% |
| RMC, account, best for the account gear (Archer also ends at Rin Freeform spent + Mem >= 80% + SP >= 5; all targets lowest-max-HP first) | corrected | C2 / 202.9 | C2 / 334.1 (131.2) | 2 (**1 Cycle Used**) | 6.1% (the Trailblazer is downed in the expected-value run) |
| **RMC, fixed gear, best policy** | **corrected** | **C1 / 134.5** | **C1 / 234.8 (100.3)** | **1 (0 Cycles Used)** | **45.7%** (95%: 45.0-46.4) |
| RMC, Eagle alternative, best policy | corrected | C1 / 131.7 | C1 / 231.3 (99.6) | 1 (0) | 46.6% |
| RMC, fixed gear, best policy, video line-up order | corrected | C1 / 134.5 | C1 / 234.8 | 1 (0) | 38.0% |
| Fu Xuan, account, default | current | C2 / 176.3 | C4 / 483.9 | 4 (3) | 93.1% |
| Fu Xuan, account, Rin Ult held for wave 2, no Rin Skill | current | C2 / 202.9 | C4 / 496.5 | 4 (3) | 99.8% |
| Fu Xuan, account, default | corrected | C2 / 176.3 | C4 / 503.9 | 4 (3) | 99.9% |

- **Who goes down** in the 0-cycle run:
  - Mostly the Trailblazer: 35.8%, mean lowest HP 477 of 3,139. She is hit by Hoolay's Decimation of Roaring Storms at
    wave-2 ~81 AV and by a wolftrooper's Massacre.
  - Mem: 20.5% (Mem is not a character).
  - Archer 8.8%, Rin 8.2%, Sparkle 3.9%.
- **The expected-value run clears regardless.** A down costs the "no downed characters" star, not the cycle count. So the
  user's goal of 1 Cycle Used is met whenever the 0-cycle line works.
- **With the Fu Xuan line-up, 1 Cycle Used is not reachable in the sim.** Its best is NouSR cycle 3 (2 Cycles Used), with
  Sparkle on Eagle.
- **The corrected run follows the 6-cost video closely:**

| | Sim (corrected engine) | 6-cost video |
|---|---|---|
| Trailblazer first turn | 22 | 19.5 |
| Sparkle first turn | 34 | 37 |
| Wave 1 cleared | 134.5 | ~134 |
| Wave-2 opening | Sparkle Ult + Trailblazer Ult, then Lemme!, then an Archer chain: Hoolay 100% -> 46% (3-cost: 99% -> 42%) | similar |
| Phase 1 dies | w43 | w33 |
| Hoolay's next turn | w81 | w70 |
| Pack summons 2 wolftroopers | w95 | ~97 |
| Sparkle Ult inside Archer's chain, then Lemme!, then the kill | w100 | ~101 |
| Moon Rage counter at the end | 5 attacks (4 from Hoolay, 1 from a wolftrooper): one short of Moon Rage | 4/6 |

## 6. Policy language: what was missing

- **Added: `battle.wave`**, the wave in progress (from 1; 1 for an enemy profile).
  - It is needed to hold Sparkle's, Rin's and the Trailblazer's Ultimates for the wave-2 opening, which all three videos do.
  - No existing quantity separates wave 1 from wave 2: both sit in cycle 1 (EN2).
  - Branch `policy-study` @ ba2961c (on `hsr-framework` ea82dab; not merged, not pushed): `battle.ts` `quantity()`, schema
    description, DESIGN.md "Stages".
  - Tests: a two-wave stage switches rules at the wave change, plus the profile case. 6/6 mutations caught. Typecheck clean;
    suite 192 files / 3,142 tests green; build OK.
- **Already expressible:** "End Archer's chain when Mem is at 100% Charge" is `archer.end` with `rmc.mem_ready`. "Fill Mem
  with the Ultimate" is `rmc.charge >= 60`.
- **Tried, not committed:** `<member>.next_turn_av` (AV until that member's next turn), for "end the chain when Rin acts
  soon". It made no measurable difference.
- **Not a condition, a kit question (RMC-R4 / RMC-7):** Lemme! Help You!'s target per cast. The final policy avoids the 0-SP
  case through the End rule, so no change is needed for this team.

## 7. Engine fixes needed (none committed; for the maintainer)

| Id | Fix | Evidence | Existing check | Impact |
|---|---|---|---|---|
| E1 | Summon the Pack (BattleEvent 20008) at SPD 105, not 105 x 1.32 = 138.6. **Hypothesis:** BattleEventConfig's `Speed` field is not HardLevel-scaled, while `OverrideProperty` BaseSpeed / BaseHP are (20041 and 20058 use the override). The same would apply to the Moon Rage countdown 20009 (`Speed` 105). Change in `tools/gamedata/stages/summon-events.mjs` / `interactions.mjs`. | Three videos: next Pack turn at 96 / ~97 / ~99 AV; 10,000 / 105 = 95.2 (displayed rounded up: 39 at w57, read). | none: propose **ST3** | Decisive (section 5) |
| E2 | Archer leaves Circuit Connection when the wave's last enemy dies (kit text; `archer.ts` NOT MODELLED): listen to `waveCleared` and end the chain. | 3-cost 1:38 (kill at 5 SP, chain over); 5-cost 2:04. | kit NOT MODELLED list | Large: it inflated earlier sim clears |
| E3 | Dance! Dance! Dance! advances memosprites too. | Mem 72 -> 55 (5-cost), 60 -> 41 (6-cost). | `danceDanceDance.ts` IN-GAME CHECK (K6) | Small |
| E4 | The Trailblazer Technique's 100% ATK AoE at each wave start (as a flat hit, if no kernel hit), so Archer's Talent follow-up fires. | SP 6 -> 7 at battle start (all three); wave-2 follow-up (6-cost 1:40). | RMC kit NOT MODELLED | +1 SP and 1 follow-up per wave |
| E5 | Aha's period turn for teams with no Elation character ("Let There Be Laughter"). | wave-2 Aha hits in all three videos. | `docs/elation.md` not modelled | ~1% of Hoolay's HP |

Also still open: RMC-13 (Mem at the right end of the line); DR2 (the Rebel's sweep includes Mem).

## 8. Play guide (fixed gear, line-up Archer / Rin / Sparkle / Trailblazer)

**Before the fight.**
- Equip 24372 on the Trailblazer and 3279 on Sparkle (section 3) in the MoC loadout.
- Techniques: Rin, Sparkle, Trailblazer, then enter with Archer's.

**Standing rules for the whole fight:**
- **Rin:** Basic ATK only. Never her Enhanced Skill.
- **Sparkle:** Skill on Archer every turn. Pay for it only at 3+ SP; a free Skill (Artificial Flower) is always fine.
- **Archer:** Skill until the game ends the chain (<2 SP or 5 Skills).
- **Archer, End rule:** the moment Mem shows 100% Charge, press End, whatever the SP. Mem acts next and gives Archer a fresh
  Supported chain (+50% True DMG, guaranteed crits).
- **Archer's Ultimate:** whenever it is ready, ideally inside his chain.

**Wave 1** (aim: done by ~135 AV):
1. The Trailblazer acts first (~22): Skill, which summons Mem.
2. Sparkle (~34): Skill on Archer.
3. Archer:
   - Skill once on the Rocking Rebel. Rin's Freeform refunds SP.
   - Then **use Sparkle's Ultimate** (her only one in wave 1). Mem reaches 100%: **End**.
   - Mem's Lemme! Help You!, then Archer at 11 SP: 5 Skills, Archer's Ultimate after the 3rd.
4. Take the Rebel's sweep (43). Then Rin Basic.
5. **Do not use the Trailblazer's or Rin's Ultimates in wave 1.**
6. Sparkle (~77): Skill on Archer. Kill the Rebel (before its Time to Rock! at ~101), switch to the Decaying Shadow, Archer's
   Ultimate inside the chain.
7. Keep cycling Sparkle Skill -> Archer, Rin Basic, Trailblazer Basic. The Shadow should die at ~135 (before 150).

**Wave 2, at AV 0, before anything moves** (aim: done by ~100 AV):
1. **Sparkle's Ultimate** (24% advance to everyone, +6 SP).
2. Then **the Trailblazer's Ultimate**, if Mem is at 60% or more: Mem goes to 100%, Lemme! Help You! on Archer. Archer: 5
   Skills plus his Ultimate. Hoolay should be at ~45%.
3. ~43: Sparkle Skill on Archer. **Use Rin's Ultimate inside this chain.** Phase 1 should die here, before Hoolay's own
   first turn (57). Hoolay then acts at once (phase 2).
4. Rin Basic, Trailblazer Enhanced Basic. Take Hoolay's next turn (~81; the Trailblazer is the one at risk).
5. ~100: Sparkle Skill, then **Sparkle's Ultimate inside Archer's chain**, Archer's Ultimate. Then Rin Basic, Mem's Lemme!,
   and Archer's last chain kills Hoolay right after the Pack's second summon (~95), before the new wolftroopers act.

**If it goes wrong:** count Hoolay's side's attacks. The 6th starts Moon Rage. The sim wins with 5. Reset if phase 1 is not
dead by Hoolay's first turn (57).

## 9. Predictions to record (ledger, Open predictions)

1. **Character screens with the fixed gear** (`node framework/relics/dist/predict.js --char 8008 --equip 24372`; `--char 1306
   --equip 3279`):
   - Trailblazer: SPD 134, ATK 2356, CRIT Rate 22.4%.
   - Sparkle: SPD 160, Energy Regeneration Rate 24.4%.
2. **Opening action bar:** Trailblazer 23, Sparkle 35, then the Rebel 43 (rounded up: 22.2 / 34.2 / 43.0).
3. **Wave 2:** at Hoolay's first turn, the Pack's countdown reads ~39 (the stage file says 16). This settles E1 / ST3 on
   the user's own run.
4. **Outcome:** 0 Cycles Used. The Trailblazer is the most likely down (about 1 run in 3).

Scratch files (session scratchpad, not in the repo): `policy-study/` runner `ps.py` / `pol.py` / `builds.py`, grids `p1`-`p12`,
`final_*.txt`, tracer `zz-tracer/`, experiment patch `experiments.diff`, stage `moc-1036-12-node1-x1.json`.
