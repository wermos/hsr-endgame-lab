# AS 3023 node 2: the "~18% under-price" (CD-R1) re-checked from the recording (2026-12-08)

The question (review `review-sw4-conductor.md` CD-R1): after the Steadfast Safeguard fix (x0.5 DMG reduction, `conductor-dmg`),
the hit measured in ledger 47 ("Archer's Ultimate on the Guide in the first Fragrance of Death, 338,922") read -15.1%. Is ~18%
missing on node 2?

**Verdict.**
1. **Nothing is missing from the hit's price.** The ledger-47 hit was misidentified twice: it is Archer's **Skill** (Caladbolg II,
   2 Circuit Connection stacks), not his Ultimate, and it hit the **left Long Arm of Sorrow**, not the Guide. Priced in the clip's
   state, the sim gives 343,580 for 338,922 in game (**sim +1.4%**). The two hits before it in the same turn fit too (sim -0.9% and
   +1.6%). The old +1.8% "match" (sim Ultimate on the Guide) compared two different hits.
2. **The node 2 score gap is targeting.** The default `highest-hp` puts every single-target action on the Guide (rank first). The user
   hits the Arms (x0.5, toughness x1.0 once broken) instead of the Guide (x0.1 charging, x0.45 in Fragrance of Death). With the
   Archer / Rin / Hyacine single-target actions on an Arm, `as-user-run-node2` goes **1,265 (wipe) -> 3,042** (left Arm, as in the clip;
   right Arm 3,093). Game: 3,293.
3. **Fixed on the way (NouSR `as-n2`, data from the datamine):** the Guide's two heals, until now listed as "not run". With the
   default targeting `as-user-run-node2` no longer wipes (1,265 -> 2,857) and `herta-anaxa-as-node2` gains 524 points. They change
   nothing with Arm targeting.
4. **Still open (the remaining -6%):** both Fragrance of Death phases last ~1.7x longer in the sim than in the clip (section 5).

## 1. The hit, from the frames (recording `2026.12.05 - 06.23.45.29`, frames in scratch only: they show the UID)

| Clip time | Remaining AV | Event | TOTAL DAMAGE |
|---|---|---|---|
| 2:10.5-2:15.5 | 1896 (104 used) | Rin's Ultimate (banner "An Gal Ta Ki Gal Šè"); all four allies in HP Overload (red negative HP, Death Rattle countdown 3) | 115,580 |
| 2:16.5 | 1896 | Allies healed +1,329 / +1,728 / ... (30% of Max HP each: an Arm broken in Fragrance of Death, section 4) | |
| 2:19.5 | 1882 | Sparkle's Skill (Dreamdiver) on Archer | |
| 2:26 | 1882 | Archer Skill 1 (enters Circuit Connection), SP 4 -> 2 | **148,242** |
| 2:30-2:32 | 1882 | Rin's Freeform Tohsaka Style (joint follow-up); a "Break" popup on the left Arm | 372,878 |
| 2:36-2:38 | 1882 | Archer Skill 2 (1 stack), SP 6 -> 4 | **240,521** |
| 2:40-2:41 | 1882 | Archer Skill 3 (2 stacks), SP 4 -> 2, E1 +2 SP | **338,922** |
| 2:45 / 2:49 | 1882 | Archer Skills 4 and 5 (2 stacks, the cap) | **338,922 / 338,922** |

- All five are "Caladbolg II: Fake Spiral Sword" (kit text `kit-text-1015.txt`: the Skill; the Ultimate is "Unlimited Blade Works").
  Skills 3, 4 and 5 deal exactly the same, so the state is stable from Skill 3 on. Archer's Ultimate came earlier (1:47-1:51).
- **The target is the left Arm (401207604, Wind / Imaginary).** At 2:25 the reticle is on the left Arm, whose bar shows four Weakness
  icons (Ice, Wind, Quantum, Imaginary) and ~65% Toughness, while the Guide's bar shows only Ice / Quantum: the right Arm is broken and
  lends its Weakness, the left one is not broken yet. At 2:34 the same Arm has an empty Toughness bar (broken by the joint follow-up).
  The battle-start Technique hit confirms the sides: left 16,323 / Guide 1,756 = 9.30, the left Arm's Quantum RES 0.2 gives 9.29.
- **The state** (zoomed HUD, scratch): Fragrance of Death active (its counter icon 96% -> 76% over these hits), Steadfast on the Guide (its Arms
  keep their own 50% super armor), Rin's Ultimate cast at 2:10 (DMG taken +20% on every enemy for 3 of each enemy's turns), Sparkle's Skill buff on Archer.
- **The step between Skill 2 and 3.** Kernel prices step x1.332 from 1 to 2 stacks; the game steps x1.409 (and x1.6225 from Skill 1 to 2,
  kernel x1.663 with the break). The extra x1.058 matches Tengoku@Livestream's +32% CRIT DMG (kernel x1.0555) arriving **after**
  Skill 2's hit: Skill 2 is the one that took the turn's Skill Point use to 4. It was not active at Skill 1 (an older trigger had run
  out). NouSR applies it at the consumption, so Skill 2 gets it. Figment +1 (x1.061) was ruled out: it would make Skill 2 / Skill 1
  too high. Left as an IN-GAME CHECK (section 6), no engine change: the set's config (`Equip37.json` `MRelic_324_Main`,
  OnListenBpChange) adds the buff at the Skill Point change, so the timing is the client's, not the data's.

## 2. The re-priced hits

NouSR `as-n2` with the clip's targeting (`enemy_target` on the left Arm; scratch `n2-L.scenario.json`). In its first Fragrance of Death
(302.3 AV) the sim's turn has the same shape: Sparkle's Skill, Archer Skill 1, the joint follow-up, Skills 2-5, on the left Arm with
the right one broken. Its kernel requests (scratch trace) show the same enemy state: toughness 180, RES 0.2 with the lent Quantum
Weakness (`elementalWeak` true), broken from Skill 2, super armor -50%, no Tenacious Resolve (4 Weakness types: 0.2 - 4 x 0.05 = 0).
Two inputs differ from the clip; their kernel factors are exact (separate multipliers):

| | Rin's Ult debuff | Tengoku +32% | sim (kernel) | x Rin (1.1143) x Tengoku off (0.9474) | game | game / sim |
|---|---|---|---|---|---|---|
| Skill 1 (unbroken, 0 stacks) | sim: expired on this Arm | sim: on | 139,194 | **146,944** | 148,242 | **+0.9%** |
| Skill 2 (broken, 1 stack) | | | 231,498 | **244,389** | 240,521 | **-1.6%** |
| Skill 3 (broken, 2 stacks) | | game: on from here | 308,336 | **343,579** (Rin only) | 338,922 | **-1.4%** |

Without the two state corrections the three ratios are 1.105 / 1.097 / 1.099: one common factor (a DMG-taken-type one, not a DMG% one,
since it does not depend on the stacks). Rin's +20% gives x1.114 on this bucket. A missing Hyacine LC (+16% DMG) would give 1.080 /
1.053 / ~1.04 and break the uniformity.

**One reading this rests on: the lent Weakness's RES.** The left Arm's Quantum RES is 0.2 in its MonsterConfig; Fribbels prices any
`elementalWeak` hit at RES 0 (`calculateContext.ts`: `enemyDamageResistance = enemyElementalWeak ? 0 : enemyResistance`), and NouSR
sets `elementalWeak` from the live Weakness list, lent Weakness included. If the game kept RES 0.2 on a lent Weakness, the three hits
would be +17 to +20% above the sim with no candidate for the difference. With RES 0 they fit within 1.6%. So the recording supports
"a lent Weakness prices at RES 0" (assumption AS10, section 6). It matters only for hits on an Arm whose Weakness is lent (Archer and
Rin on the left Arm here).

## 3. Why the score gap is targeting

`highest-hp` (`src/battle/enemies.ts`) is rank first: the Guide (LittleBoss) always beats the Arms (minions), whatever their shared HP.
On this stage that is the worst target:
- charging: the Guide takes x0.1 (`MCommon_Monster_AllDamageReduce` 0.9) and x0.5 (Steadfast); an Arm takes x0.5 (its own
  `MinionsSuperArmor`, SkillEX01[0], config chain checked: `-1443370927` = SkillEX01[0] -> `MDF_MinionsSuperArmor_AllDamageReduce`
  -> `MDF_AllDamageReduce` StackProperty AllDamageReduce);
- Fragrance of Death: the Guide x0.5 x0.9 (unbroken), an Arm x0.5 x1.0 once broken; every Arm break also costs the Guide 210 Toughness
  and 3% Max HP (and, in Fragrance of Death, heals the team).

| `as-user-run-node2` (game 3,293, Guide dead at 707 AV) | `conductor-dmg` fac7ba6 | `as-n2` (heals) |
|---|---|---|
| default `highest-hp` (the Guide) | 1,265 (63.3%, 4 downed) | **2,857** (dead 1,142.2 AV, 0 downed) |
| Archer / Rin / Hyacine on the left Arm (the clip) | 3,042 (dead 957.6 AV) | 3,042 (957.6) |
| on the right Arm | 3,093 (906.8 AV) | 3,093 (906.8) |

**Recommendation (not made here: the scenario is in the main checkout):** give `as-user-run-node2` the clip's targeting
(`"enemy_target": "the-long-arms-of-sorrow-401207604"` on Archer's, Rin's and Hyacine's enemy-targeted rules) and re-anchor node 2 on it
(-7.6%). Every other node 2 scenario (`*-as-node2`) uses the default and is priced on the wrong target: the Starward / optimizer runs
must search the targeting there (CLAUDE.md working agreement "targeting default is an assumption to measure"). Keep node 2 out of
roster decisions until then.

## 4. Fix: the Guide's heals as data (NouSR `as-n2` 5d5858c; `conductor-dmg` fac7ba6 merged b871c97; docs 412bbf3)

Both were in the stage's "not run" note. Config (`Monster_W4_Pollux_00_Ability_IF.json`, datamine 957e082):
- **Fragrance of Death's counter heal.** `_Strengthen` adds `_Strengthen_Shield` with `MDF_ShieldAttack_HealRatio` = #748314410, which
  the Guide config reads as **SkillP03[1] = 0.3** (hash checked: `MDF_ShieldAttack_HealRatio` = 1633951709, the hash the heal reads).
  `_Strengthen_Shield` OnListenAfterBeingHitAll (the Guide or `CasterSummonedMinions` hit) records the energy bar at the attack's first
  hit, and HealHP AllLightTeam HealByTargetMaxHP (bar before - bar now) x the ratio at the attack's end (the hit that empties it heals
  its share at once). Whole counter: 30% of each ally's Max HP.
- **An Arm broken in Fragrance of Death.** `_Link` (added by `Skill05_Phase02`, Fragrance of Death; removed when the Guide's break
  ends) runs `_SkillP01_Insert02_Phase02` on the Arm's break (the charging `_Reflex` runs `_Insert01`, which has no heal). It
  retargets AllLightTeam: HealHP HealByTargetMaxHP #-1192650092 = the Arm's **SkillP01[3] = 0.3** for an ally with
  `_NegativeBlood_Target_Display` (HP Overload), else #-696162367 = **SkillP01[2] = 0.15**; then the Toughness and HP cost. The clip shows
  it at 2:16.5: +1,329 on Archer = 0.3 x 4,432.

Changes (generic fields, generator-read; no bespoke code):
- `src/stage/interactions.ts`: `charge-state.counter_heal` -> `counterHeal`; `part-broken.state_heal` / `state_heal_overloaded` ->
  `stateHeal { other, overloaded }` (both or neither); reading lines.
- `src/battle/enemyMechanics.ts`: the counter keeps the share it lost since the last heal (capped at what was left); `counterHeals()` at
  each attack's end and after each action heals every standing ally share x ratio x its Max HP; the part-break cost after the action
  first heals every standing ally when the summoner is in its charge state (below 0 HP: `overloaded`).
- `tools/gamedata/stages/interactions.mjs` (P('SkillP03', 1), P('SkillP01', 2 / 3), sources), `data/stages/as-3023-4-node2.json`
  regenerated (only this file changes; `build-stages.mjs --check` all ok).
- Tests: `src/battle/linkedParts.test.ts` +5 (counter heal 120 / 120 / 60 = 0.3 of Max HP with the cap; none without the field; part
  heal 15% / 30% overloaded; none while charging), `src/stage/stage.test.ts` +1 (parser, pair rule) and the generated values.
  **Mutations 9/9 caught** (scratch `asn2/mutate.py`: no cap, ratio ignored, default when absent, branches swapped, heal while
  charging, overload test, parser x2, generator index).
- Typecheck clean; `npm run build` OK; full suite **197 files / 3,239 tests green** (after the fac7ba6 merge).
- Before / after, all 41 framework scenarios (fac7ba6 build vs `as-n2`, scratch `asn2/resB` / `resA`): **3 move, 38 identical**.

  | Scenario | fac7ba6 | `as-n2` |
  |---|---|---|
  | as-user-run-node2 (archer_hyacine) | 1,265 (63.3%, 4 downed) | **2,857** (dead 1,142.2 AV, 0 downed) |
  | herta-anaxa-as-node2 | 2,129 (dead 1,870.3 AV, 1 downed) | **2,653** (1,346.9 AV, 0 downed) |
  | elation-team-as-node2 | 3,400 (599.2 AV) | 3,400 (599.2 AV; damage -0.4%) |

  `run.cjs --check` against the main checkout's stored results gives the same three (the other 38 match).

## 5. The rest of the node 2 recording (Arm targeting, `as-n2`)

| | Game (ledger 46, AV used) | Sim, left Arm |
|---|---|---|
| Fragrance of Death 1 | 97-104 to 320 (~216 AV) | 117.7 to 486.8 (369 AV) |
| Broken to phase 2 | 320-420 | 486.8-537.6 |
| Phase 2 charging | 420-487 (67) | 537.6-604.5 (67) |
| Fragrance of Death 2 | 487-656 (169) | 604.5-906.8 (302) |
| Broken to death | 656-707 (51) | 906.8-957.6 (51) |

- The charging phases and the break windows now match; **both Fragrance of Death phases are ~1.7-1.8x longer in the sim.** The single
  hits match (section 2; Skill 3's 338,922 shows again at 538 AV in phase 2, the same state), so the gap is in how many hits fit in.
- **Fragrance of Death 1:** the sim's team enters it in HP Overload (Archer -2,111 / 4,432 at 117.7 AV; game: also overloaded, -538)
  and stays there to 214 AV, dealing -90% (Death Rattle). In the clip Rin's Ultimate broke an Arm right after the state started, and
  that heal (+30%) lifted everyone out at once. In the sim the left Arm breaks in the action that fills the gauge (still charging: no
  heal, as in the data) and the next break comes at 260 AV. This is the policy's timing (when Rin's Ultimate lands), not a rule.
- **Fragrance of Death 2:** allies are healthy in the sim; the clip shows bigger action totals (joint follow-ups of 600,877 / 656,926
  vs the sim's ~400,000). Not explained here: next candidates are the joint follow-up's targets and Rin's Gem count, the Arms' state
  after the first Guide break (CD-R2 controller: the Arms' super armor comes back only at the Guide's break end with
  `MCommon_SuperArmor_IF`), and the action economy (Archer turns per 100 AV).

## 6. For the ledger / assumptions (not edited here)

- **Ledger 47 correction:** the "per-hit ✅" compared the sim's Ultimate on the Guide with the game's Skill (2 stacks) on the left Arm.
  Re-priced: sim 343,580 vs 338,922 (+1.4%), with Skills 1-2 at +0.9% / -1.6% (section 2). CD-R1 closed: no missing node 2 DMG source.
  Ledger 56's "306,836 / 345,190 / 383,544" were also Guide prices of that Ultimate.
- **Prediction / IN-GAME CHECK TG1 (Tengoku timing):** in an Archer turn where Tengoku is not up, the Skill whose Skill Point cost takes
  the turn's total to 3 or more does NOT get the +32%; the next Skill does (recording: 240,521 -> 338,922, x1.409 vs x1.332). Check: a
  turn starting with Tengoku off, Skills 1-3 on one broken target; predicted Skill 2 / Skill 1 = kernel x1.497 (no break change), Skill
  3 / Skill 2 = x1.406.
- **Assumption AS10 (lent Weakness RES):** a Weakness lent by `weakness-from-summons` prices at RES 0 for that element (Fribbels' rule),
  although the unit's MonsterConfig RES is 0.2. Supported by the three hits above (RES 0.2 would leave +17 to +20%). Check: one Archer
  Skill on the left Arm with the right Arm broken (Quantum lent) vs one with it not broken (no Quantum weakness), same buffs.
- **Lead (Tengoku who counts):** `MRelic_324_Main` OnListenBpChange tests `ParamEntity == ModifierOwnerEntity`: only the wearer's own
  Skill Point use counts. `src/equipment/tengokuLivestream.ts` counts anyone's (its IN-GAME CHECK). Unchanged here.
- **Scenario:** `as-user-run-node2` should carry the clip's targeting (section 3); node 2 anchor bar to re-set from it.
- **Assumptions AS5 / AS9:** AS9 (Tenacious Resolve count, lent Weakness included) is consistent with the clip (4 types on the Arm: x1.0
  fits); AS5 (charging pace) now fits with Arm targeting (67 AV in both phases).

## Files

- NouSR worktree `HSR-wt/nousr-asn2` (next to the repo), branch `as-n2` (from `conductor-dmg`: 5d5858c heals, b871c97 merge
  of fac7ba6, 412bbf3 docs: in-game-checks entries, Tengoku header note, DESIGN). Not merged, not pushed.
- Scratch (`scratchpad/asn2/`): `STATUS.md`, `n2trace.test.ts.keep` (kernel-request trace harness), `n2*.scenario.json`, `mutate.py`,
  frames `fr/` (UID visible: never commit).
