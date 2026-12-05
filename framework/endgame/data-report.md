# Endgame stage data: report (stream A, 2026-12-04)

The real enemy data of the current endgame stages, as NouSR stage files. Everything is generated from the datamine
**DimbreathBot/TurnBasedGameData @ 957e082 (game 4.7.0)**; nothing is typed in by hand except the turn patterns read
from the monsters' AI files (`rotations.mjs`, each with its reasoning and a confidence label).

## Files

| What | Path |
|---|---|
| Fetch (the one download helper) | `tools/nousr/tools/gamedata/fetch.mjs <commit> --stages` / `--extra <datamine paths>` |
| Period ids (dates, stages, Tierce) | `tools/nousr/tools/gamedata/stages/periods.mjs` |
| Generator | `tools/nousr/tools/gamedata/stages/build-stages.mjs` (`--check` runs the cross-checks below) |
| Table loading + stat formula | `tools/nousr/tools/gamedata/stages/data.mjs` |
| Hand-read turn patterns | `tools/nousr/tools/gamedata/stages/rotations.mjs` |
| Automatic AI walker (flag state machines) | `tools/nousr/tools/gamedata/stages/ai-rotation.mjs` |
| AI file to pseudo-code | `tools/nousr/tools/gamedata/stages/ai-outline.mjs <Config/ConfigAI/...json>` |
| Per-stage dump (stats, skills with numbers, AI outline) | `tools/nousr/tools/gamedata/stages/dump.mjs <StageID>` |
| Tables in this report | `tools/nousr/tools/gamedata/stages/report-tables.mjs` |
| Output (12 stages) | `tools/nousr/data/stages/{moc-1036-12-node1..3, moc-1037-12-node1..3, pf-2028-4-node1..3, as-3023-4-node1..3}.json` |
| Extra datamine files | `tools/nousr/.gamedata-stages/` (`ExcelOutput/` 52 tables, `Config/ConfigAI/` 36 AI files, `Config/ConfigGlobalModifier/GlobalModifier_Common_Gluttony.json`, 3 ability files; see `SOURCE.txt`) |

Run (PowerShell, from `tools/nousr`):
```
$env:Path += ";$env:APPDATA\fnm\aliases\default"; node tools/gamedata/stages/build-stages.mjs --check
```

## Stage file format additions (beyond the spec)
Per enemy (all NouSR enemy-profile v1 fields are present: `level, atk, spd, hp, toughness, res, control_res, attacks[], pattern[]`):
- `monster_id, rank, def, weaknesses[], res_by_element{}, debuff_res{}, effect_res, max_phase, summons[], mechanics[], passives[], notes, source{tables, ratios, ai}`.
- `opening[]`: actions used once before `pattern` repeats. `extra_actions {skill: [skills]}`: after that skill the enemy acts again at once. `conditional {skill: {else, when}}`: the AI swaps in `else` when the condition fails. `rotation {confidence, phases[], notes, source}`.
- `voracity_pattern` on summons that only sometimes carry Voracity (`[1,0]` = every other one, in summon order).
- Attacks: `target` can also be `none` (a turn without damage: charge, summon, buff; `kind` says which), `sweep` (3 consecutive allies, same multiplier), `multi` (`targets` locked-on allies) and `distribute` (total multiplier split over all allies). Each of the last three carries a schema-valid `nousr_fallback` (blast / bounce / aoe) so stream B can run them today. `params` and `text` hold the raw skill numbers and the game text with numbers filled in.
- Stage level: `cycles.limit_scope, cycles.targets`, `weakness_hint` (the stage's recommended weaknesses), `period_buff`, `voracity`, `pf`, `as`.

## How each number was obtained (sources)
- **HP / ATK / DEF / SPD / toughness** = `MonsterTemplateConfig.{HP,Attack,Defence,Speed,Stance}Base` × `MonsterConfig.*ModifyRatio` × `EliteGroup.*Ratio` (the stage's `StageConfig.EliteGroup`; Pure Fiction: `StageInfiniteMonsterGroup.EliteGroup` = 57) × `HardLevelGroup.*Ratio` (`StageConfig.HardLevelGroup` + `Level`). Same formula as `moc-enemies.mjs`. Every enemy's `source.ratios` lists all four factors.
- **Toughness** is in internal units (bar × 3), the unit Fribbels and the enemy-profile schema use.
- **Weaknesses** = `MonsterConfig.StanceWeakList`; **RES** = `MonsterConfig.DamageTypeResistance` (an element not listed = 0); `res` (the scalar) = the lowest non-weak RES.
- **Control RES / debuff RES** = `MonsterConfig.DebuffResist` (`STAT_CTRL` → `control_res`).
- **Effect RES** = `MonsterTemplateConfig.StatusResistanceBase` + `HardLevelGroup.StatusResistance`. *Inferred sum* (Elites 30%, bosses 40%, minions 20% at these levels).
- **Skills** = `MonsterConfig.SkillList` → `MonsterSkillConfig` (`SkillName`, `SkillTag` → target, `ParamList[0]` → multiplier, `ParamList[1]` → blast adjacent multiplier, `SPHitBase` → energy, `SkillDesc` with params filled in), with `MonsterConfig.OverrideSkillParams` applied (the Conductor's Innovative Bleach).
- **Turn patterns** = the monster's AI file (`MonsterTemplateConfig.AIPath` or `MonsterConfig.OverrideAIPath`, fetched into `.gamedata-stages/Config/ConfigAI/`), or `AISkillSequence` for sequence-AI minions.
- **Waves** = `StageConfig.MonsterList`; PF spawn queues = `StageInfiniteGroup` → `StageInfiniteWaveConfig` → `StageInfiniteMonsterGroup`.
- **Cycle limits / objectives** = `ChallengeMazeConfig.ChallengeCountDown` (floor 12: 30), `ChallengeMazeTierce` field `GNOOAGPBNLD` (Starward: 45; obfuscated field name, identified by matching the recording), `ChallengeTargetConfig` (floor 10/20 cycles left, Starward 15/30), `ChallengeStoryMazeExtra.TurnLimit` (PF 4: 4 cycles), `ChallengeStoryTargetConfig` / `ChallengeBossTargetConfig` (score targets).
- **Period buffs** = `MazeBuff` (name, text, params); Voracity = `StageInvasionConfig`, `StageMonsterInvasionParam`, `MazeBuff 3034011-3`, decoded rules from `GlobalModifier_Common_Gluttony.json`.

## Verification
`build-stages.mjs --check` — all 22 checks pass:
- **MoC 12 Node 3 vs README table**: Winged Serpent HP 4,301,624 / SPD 158.4 / toughness 480 (160 bar); Spectral Envoy 3,226,218 / 158.4 / 300 (100); Judge of Oblivion 7,258,991 / 198.0 / 360 (120); ATK 625.5, DEF 1150. Nodes 1 and 2: all six HPs match too. *Caveat*: the README table came from the same formula (`lineup2.py`, Python), so this checks the two implementations against each other, not against the game.
- **Against the in-game recording (ledger row 13)**: Starward cycle pool **45** (ChallengeMazeTierce 5513); objectives **15 / 30 cycles left** (ChallengeTargetConfig 601/602); **Voracity Corrosion level 3** on stage 30126123 (StageInvasionConfig InvasionID 3); **"Aha's Big Help" Lv.3** is MazeBuff 3034013, the ally buff of Voracity level 3 stages (ATK +300, DEF +240, Max HP +600, SPD +12, CRIT DMG +30%: matches README/EG2 exactly); wave 1 = **Winged Serpent 4063010 + Spectral Envoy 2013020**. All five match.
- Not yet checked against the game: any HP (only a kill timing or an HP-bar read could), summon HP, effect RES, PF level 85.

## Voracity Corrosion (decoded from game data — replaces the community reading in EG1)
Which enemies: `StageInvasionConfig`. MoC 1036 Node 3 (level 3): **Judge of Oblivion, Winged Serpent, and every other summoned Pheasant** (`[1,0]`; the Spectral Envoy is *not* corroded). Also level 3: MoC 1037 Node 3 (King Pom-Pom; Alloy Pommy `[1,0,0,1]`), AS node 1 (Daybreak Squadron Blazeweaver `[1,0]`, Azurewing, Cinderborne `[0,1]`; not Dawnlance), PF Starward (Comediologist `[1,0]`, Security Doggo `[1,0]`; summoned/respawning units).

Parameters (`StageMonsterInvasionParam`, mapped to `MDF_Param1..5` by `ChallengePeakBattle_GluttonyAbility_LV*` in `BattleEventAbility_ChallengePeakBattle.json`; the hashes in the modifier were matched to names with the game's string hash):

| Level | p1 die once suppressed ≥ | p2 revive Max HP × | p3 extra loss ratio | p4 extra loss (Elation) | p5 revive Max HP × (multi-phase) |
|---|---|---|---|---|---|
| 1 | 0.40 | 0.20 | 1 | 1 | 0.40 |
| 2 | 0.40 | 0.40 | 1 | 1 | 0.72 |
| 3 | 0.60 | 0.80 | 1 | 3 | 1.44 |
| 4 | 0.77 | 1.20 | 1 | 3 | 1.80 |

Rules (modifier `MCommon_Gluttony_LV3`, decoded expression by expression):
1. HP is locked: the first killing blow leaves it alive; it revives **after the attack/action ends** (callbacks `OnAfterBeingAttackedEnd`, `OnListenAfterAction`, its turn start), so the rest of that action's damage is wasted.
2. Revive: `BaseHP` re-initialised to `BaseHP × p2` (and HP bonuses scaled the same way), then healed 100%. **p5 replaces p2 when the monster has more than one phase** — the Judge of Oblivion (2 phases) revives at **144%** of its Max HP, the Serpent and Pheasants at 80%.
3. After the revive, a hit of `d` removes `d + min(d × p3, HP_before × p3/(1+p3))`; the extra part is added to "dirty" (suppressed) Max HP. Level 3: **200% removal for normal damage, 400% for Elation damage**; suppression = 50% / 75% of the HP lost. (Agrees with the community reading.)
4. While suppression < p1, a further killing blow re-locks it and heals it to full again after the action; once suppression ≥ p1 (Max HP effectively below 40% at level 3) the lock is gone and it dies.
5. Only in its last phase (`ByCompareMonsterPhase == MaxMonsterPhase`).
- *Not decoded*: the lock threshold (`MDF_LockHPRatio`); whether the step-4 heal is capped at the suppressed Max HP (assumed yes: the game shows it as unrecoverable HP).
- Worked example (Winged Serpent, level 3, normal damage only): 4.30M to the first revive, then Max HP 3.44M; the damage needed after the revive is 0.6 × 3.44M = 2.06M to reach 60% suppression (each point of damage suppresses one point), and by then HP is 3.44M − 2 × 2.06M < 0, so it was re-healed once on the way (to 3.44M × (1 − suppression)). Total ≈ 4.30M + 2.6M ≈ **6.9M effective HP vs 4.30M nominal** (stream B's sim should reproduce this; my arithmetic is a hand estimate).

## Current-period rules recorded in the files
- **MoC 1036 "Survival of the Fittest"** (MazeBuff 3030149, BattleEvent 30149): Ult → +5 Punchline; each cycle start Aha takes an extra turn at a fixed 20 Punchline (not consumed).
- **MoC 1037 "Echo of Darkness"** (MazeBuff 3030150, BattleEvent 30150): Basic ATK DMG +50%; each Basic ATK adds 1 hit to "Memory Turbulence" (max 15); each cycle start every hit deals 1 True DMG instance to a random enemy. Params `[0.5, 1, 15, 0.12, 0.02, 0.012]`: the last three (True DMG size) have no text: not decoded.
- **PF 2028 "Fiction Made Truth"** (game text, `pf.rules` / `pf.grit`): non-Boss enemies respawn; each non-Boss kill lowers the Boss's HP; killing the Boss clears the wave; points from kills and from DMG to the Boss; kills give 50% Energy. Grit: Punchline Acquisition (+2 Grit per Punchline gained), Concordant Truce (on Aha Instant: 15 Imaginary Elation hits on random enemies; each kill +1 Punchline), Surging Grit (Aha extra turn at fixed 20 Punchline with Elation Skill DMG at 50%; enemies take +50% DMG; Aha SPD +40). Cacophony choices: Euphoria / Delirium / Riddle Fanatic. 4 cycles per node (stage 4). Targets 40k/50k/60k; Starward 60k/75k/90k (+99k special). Waves: 3 per node, ≤ 5 enemies on the field (`MaxTeammateCount`), spawn queues of 30/41/41 units.
- **AS 3023 "Navigator's Netherveil"** (MazeBuff 3110018, bound by the stages): breaking a Steadfast Safeguard enemy dispels control debuffs on allies and activates all their Ultimates; enemies take +25% Skill DMG and +15% Elation DMG. Steadfast Safeguard (boss trait SkillEX01, params `[0.5, 1, 1.5]`): DMG taken greatly reduced until Broken; when Broken it is delayed further and takes more DMG. Score (game text): defeated boss = 100% of the HP part + points for remaining action value; otherwise % of HP removed. Targets 4000/5200/6600 (Starward 6000/7800/9900, 10200 special). Finality's Axiom choices per node are in `as.finality_axiom_choices`.

## Rotation confidence (what the patterns are worth)
- **decoded** — the AI is a plain state machine (or a fixed `AISkillSequence`); only the starting state (flag 1) is assumed.
- **inferred** — read by hand; parts depend on modifiers set by ability files (lock-ons, extra actions, counters), filled in from the skill text. Named in `rotation.notes`.
- **partial** — usable approximation; real behaviour has state the sim can't see (Yabuli's ceremony, the Silver Knight's stances).
- **auto** — walked by `ai-rotation.mjs` without hand review (MoC 1037, AS node 1/2 minions, some PF units). Branch conditions are not evaluated; modifier-only decisions are skipped. For the AS bosses the auto walk is per phase and hand notes are added.

MoC 1036 (all 3 nodes): 8 decoded, 5 inferred, 1 partial; AS: hand notes on all bosses; PF: 24 decoded (sequence AIs), 11 auto; MoC 1037: 4 decoded, 11 auto.

## Boss phases (decoded 2026-12-05, `tools/gamedata/stages/phases.mjs`; every multi-phase monster, no per-boss code)
Each multi-phase enemy now has `phases: [{phase, hp_ratio, hp_ratio_source, opening, pattern, acts?, enter?}]`. Sources (all fetched into `.gamedata-stages/`, SOURCE.txt):
- **Max HP per phase** = listed HP x `PhaseMaxHPRatio` of the character config's `PhaseList` (MonsterTemplateConfig.JsonConfig); left out = 1; a dynamic value resolves through the config's `DynamicValues.Floats[hash].ReadInfo` to a skill parameter (0-based index; checked: Yabuli's 70% barrier threshold and 30% HP lock, the Judge's 50% DMG reduction come out right the same way).
- **Trigger**: a modifier callback `OnLimboWaitHeal` (HP reached 0, the unit waits in limbo) that runs `SetMonsterPhase` Inc and inserts the phase-change ability (`TurnInsertAbility`, priority MonsterChangePhase) = after the action that did it.
- **The change**: `GlobalTaskListTemplate.json` `Monster_ChangePhase` = ExitBreakState, `SetHP` ratio 1 (full HP of the new phase's Max HP), `ResetStance` (full bar). Plus, read per boss from the inserted ability: `SetActionDelay` 0 (acts at once; the game names the same task "ActionImmediately" elsewhere), `DispelStatus` on itself, `ForceKill` of `CasterSummonedMinions`, own skills inserted, `AIFlag` reset.
- **Voracity** (`MCommon_Gluttony_LV3`): the HP lock is set only when `ByCompareMonsterPhase == MaxMonsterPhase` (OnStack and OnMonsterPhaseChanged), so a two-phase corroded boss goes phase 1 -> phase 2 (full) -> Voracity revive (p5 = x1.44 of phase 2's Max HP) -> suppression. The Judge gets the phase controller in MoC (it is added unless the template is 4064013/4064014 or the RLBoss flag is set).

| Boss | Phase 2 Max HP | Entry | Phase 2 turns |
|---|---|---|---|
| Hoolay (MoC 1036 n1) | x1 | acts at once, dispel | same 4-turn loop (AIFlag 1; the old "phase 2" loop was Moon Rage) |
| Yabuli (n2) | **x2** (PassiveSkill01 param 5) = 10.21M | acts at once, dispel, All Are Within Me at once | skill01, skill02, skill03; phase 1 takes no turns (SPD 0 "ceremony") |
| Judge of Oblivion (n3) | x1 | acts at once, dispel, Pheasants killed | Clamps, summon, then Clamps (literal AI reading, IN-GAME CHECK) |
| Giver / Savage God / King Pom-Pom (MoC 1037) | x1 | acts at once, dispel | auto walk per phase |
| AS Conductor / Guide of Withering and Decay / Silver Knight | x1.2 / x1 / x1 | acts at once (+ dispel on 1 and 3) | auto walk / hand notes per phase |

**Recording check (Yabuli, 21.56.14.24, 4:30-5:30):** the boss bar shows its HP %. Between 68% and 44% one action's on-screen total grew from 330,005 to 2,787,362: 2.457M for 24% = **10.2M** phase-2 Max HP; 62% -> 50% for 1.195M gives 9.96M. Agrees with x2 (10.21M). Not modelled and visible in the same clip: each Frenzied Beast's Seed Germ defeated lowers Yabuli's HP ("... is defeated, the HP of Blood of the Fallen God: Yabuli is reduced"; PassiveSkill01 param 0 = 0.08 is the likely share), and the Blood-Brain Barrier (inserted after 70%, HP locked at 30%, came at ~38% in the clip).

## Enemy mechanics (decoded 2026-12-05, `tools/gamedata/stages/interactions.mjs`; engine primitives in `src/stage/interactions.ts`)
Stage enemies now carry `interactions`: generic primitives, hand-read STRUCTURE per monster template (like `rotations.mjs`, each entry with `source` + reasoning), every NUMBER a reference to the monster's own skill parameters (or BattleEventConfig) resolved per stage. Dynamic-value names in the ability files were recovered by hashing candidate names with the game's 32-bit string hash (`h1 = h2 = 5381; h = h*33 ^ char` over even/odd characters; `h1 + h2 * 1566083941`), e.g. `MDF_LockHPValue` = 1444339308, `ChargeRatioSum` = 569713144; postfix opcodes: 0 = constant, 1 = dynamic value, 2 + 3 - 4 x 5 /, 0x11 return.

| Primitive | Meaning (engine) | Decoded instances |
|---|---|---|
| `summon-defeated` | a summon of the listed kinds defeated by damage costs its summoner `hp_loss` x Max HP (a barrier first) and/or `toughness` (a break without attacker: base 25% delay) | Yabuli: Seed Germ -2% (W5_Witch_00 SpecialPassive OnBeforeDying LoseHPByRatio, MDF_LoseHPRatio = PassiveSkill03[3]); Judge: 180 per Pheasant (Serpent_01 Summon_Deathrattle -> SummonDeathrattle DamageStance Skill02[2] x count; not while broken) |
| `super-armor` | DMG x(1 - r) unbroken; on break +delay, -x% Max HP, DMG taken +y% while broken | Judge "Expedite Verdict" (Serpent_01 Passive/_Sub/_Sub2 = PassiveSkillInitiate [0.5, 2, 0.5, 0.2]) |
| `barrier` | per phase: HP floor until it lands; after the action crossing `threshold`: shield of `shield` x Max HP, hits x(1 - reduction) except Elation, no Toughness loss; its end: -`break_hp_loss` x (1 - share the timer finished) Max HP (min 1 HP), + delay; optional timer battle event | Yabuli "Blood-Brain Barrier" (Fallen_00 Heal/Phase2 -> LockHP / HardLockHP, FallenPart_00_SpecialShield, BattleEvent 20062 "Homeostatic Imbalance" BrokenEffect): phase 1 [0.7, 0.3, 0.65, 0.75, 0.35, delay 0, timer SPD 66, 5% + 10%/Germ], phase 2 [0.7, 0.3, 0.65, 0.75, 0.35, delay 1.0, SPD 40, 2.5% + 5%/Germ] |
| `summon-timer` | a battle event of the enemy: acts at once (and on its phase change), brings `count` of its summons per turn | Yabuli "Lysisgenesis" (BattleEvent 20041, BaseSpeed 100, HardLevel -> x1.32 = 132; 2 Germs per turn) |
| `linked-summons` | summons on the field from its appearance, `before` / `after` it in the line; `shared_hp`: a hit on one is priced against the summon and takes the summoner's HP, it never dies of damage and leaves with the summoner | Guide: both Long Arms (SkillP01 OnStart SummonMonster {SummonID0} BeforeCaster / {SummonID1} AfterCaster, `DefineHPSharedGroup`; places and the shared group read by the generator from the ability file) |
| `part-broken` (on a summon) | its Weakness Break, while its summoner is not broken, costs the summoner `toughness` (through Toughness Protection) and `hp_loss` x Max HP (min 1 HP), after the action | Long Arms: 210 / 3% (SkillP01[0] / [1], named by the Arms' config DynamicValues #-451571518 / #175956013) |
| `weakness-from-summons` | its own Weakness is `own`; a broken summon lends its listed Weakness to it and its other summons until the break ends | Guide: own [] (_SkillP01_WeaknessControl OnStack StackWeakness []); the generator checks each Arm's lent list (_Part01 / _Part02_Weakness) = its listed Weakness |
| `super-armor` + `follows_summoner` | reduction while the SUMMONER is unbroken; broken with it (no Break DMG) and +DMG taken until its break ends | Long Arms: 50% / +100% (SkillEX01[0] / [1], #-1443370927 / #1832842276) |
| `charge-state` | while charging: DMG x(1 - `dmg_reduction`), Toughness Protection; allies' HP loss fills a gauge by `fill` x share of Max HP lost; full -> after the action: protections off, own gauge set to `action_delay` full gauges, a counter of `counter` x Max HP lowered by DMG on it and its linked summons; at 0 or on a break in the state: Weakness Broken (no Break DMG) and -`empty_hp_loss` x Max HP after the action; recharges from 0 when the break ends; protections back only at a phase change | Guide "Fragrance of Death": [0.9 (SkillP03[4]), 0.2 (SkillP02[2]), 0.3 (SkillP03[0]), 0.15 (SkillP03[3]), 2 (Skill05[2])] |
| `note` (`modelled: false`) | decoded, not run: a run warning | the Guide's ally-side effects (Atrophy DMG by the target's Max HP, ThirstBlood DoT, HP Overload / Death Rattle, the Arms' 600 retaliation, heals in FoD, its extra action, +SPD in FoD); the Judge's Shield reaction; Yabuli's ceremony advance |

**Recording check (`21.56.14.24`, boss bar):** a mark at 70% on both of Yabuli's bars (HardLockHP UI MarkRatio = the threshold); the barrier came at 68% (phase 1) and 38% (phase 2, one action from 74%), consistent with "after the crossing action, HP held at 30%"; its phase-2 end took HP from 38% to 3% (35% = PassiveSkill02[3]); the game message "Frenzied Beast's Seed Germ is defeated, the HP of Yabuli is reduced" appears.

**Guide of Withering and Decay (AS node 2), first reading (superseded by the next paragraph and ledger 47):** its two Long Arms (PolluxPart, `LockHP` at ~0: they cannot die) stand from the start; the Guide has `MCommon_Monster_AllDamageReduce` + `Monster_Common_WeakControl` (Toughness Protection) and no Weakness of its own (`_SkillP01_WeaknessControl`); an Arm's break: Guide loses Toughness and a share of Max HP (`_SkillP01_Insert01_Phase02`: DamageStance ForceStanceDamage + LoseHPByRatio Floor 1; Death Blooms params [210, 0.03, ...] look like 210 Toughness / 3%) and the Arm's Weakness is attached to the other enemies until it recovers (`OnListenBreak` -> `_Part01/_Part02_Weakness`); "Fragrance of Death" (`_Strengthen`) removes the reduction and protection, and its dispel force-breaks the Guide (`_Strengthen_BreakMark` DamageStance = current Toughness). The sim's stage has no Arms on the field (they are not summoned by an attack), so none of this can run yet; the sim currently lets the Guide be broken by its listed weaknesses.

**Guide, decoded further (2026-12-05, ledger 46; `Monster_W4_Pollux_00_Ability_IF`, recording `2026.12.05 - 06.23.45.29`):** Steadfast Safeguard = SkillEX01 [Common_Defence 0.5, WeaknessDMGUpRatio 1.0, BreakDelay 1.5] (the names the config passes to the SuperArmorController; in-game text "50% less DMG ... receives 100% more", fixed in the AS module). SkillP01 OnStart: summons both Arms, `MCommon_Monster_AllDamageReduce` = SkillP03[4] = **0.9** and `Monster_Common_WeakControl` (Toughness Protection) on the Guide, `BloodPool`. `MMonster_W4_Pollux_00_IF_Status` OnListenHPChange: an ally losing HP adds HP lost / its Max HP x SkillP02[2] (0.2) to the gauge (cap 1); full -> after the turn, Skill05 (Fragrance of Death). `_Strengthen` OnCreate: removes the reduction and protection, adds `_Strengthen_Shield` = SkillP03[0] (0.3) x Max HP, lowered by every hit on the Guide or its summons (a counter: HP drops as well); at 0: allies healed (share x SkillP03[1]), `Stun_Insert` LoseHPByRatio SkillP03[3] (0.15) x Max HP, `_Strengthen_BreakMark` DamageStance = current Toughness (forced break). OnBeingBreak while BloodPool also goes straight to the broken state. After the break: BloodPool again (the gauge restarts at 0). Arms (`PolluxPart` IF): `_Status` LockHP (never die); a break inserts DamageStance #-451571518 (read 210) and LoseHPByRatio #175956013 (read 0.03, Death Blooms params) on the Guide; `_SkillP01_WeaknessControl` lends the broken Arm's Weakness (L: Wind/Imaginary, R: Ice/Quantum) to the Guide and the other Arm until it recovers. **Clip timeline:** phase 1 gauge full at ~97 AV, FoD to 320 AV (HP 86 -> 51%), cleared -> 51 -> 34%, broken to phase 2 at 420 AV; phase 2 gauge full at 487 AV, FoD to 656 AV (87 -> 47%), cleared, dead at 707 AV. Modelled since ledger 47 (the primitives above); AS4.

**Guide, modelled (2026-12-05, ledger 47):** `linked-summons` + `weakness-from-summons` + `charge-state` on the Guide, `part-broken` + `super-armor` (follows_summoner) on each Arm, all numbers from the data (above). New finding while decoding: `DefineHPSharedGroup MainTarget=Caster SubTargets=CasterSummonedMinions` in SkillP01 = the Arms share the Guide's HP, so the clip's "HP 99 -> 87% before Fragrance of Death" is consistent with hits on the Arms (x0.5) rather than on the 90%-reduced Guide. The frame grid `anch/as/t5_02.png` also shows the banner "Ally target has accumulated 'HP Overload', reducing their DMG dealt and Weakness Break Efficiency!" (the SkillP01 Death Rattle state, not modelled). Sim vs clip (AV): gauge full 299.6 vs ~97-104; FoD 299.6-486.8 vs 104-320; broken 486.8-537.6 vs 320-420; phase 2 charge 537.6-722.2 vs 420-487; FoD 722.2-973.6 vs 487-656; broken 973.6-1,024.5 (dead) vs 656-707. The charging phases are the gap: the sim's allies lose ~1/3 of the HP the game's do (its enemy attacks are ATK multiples only; Atrophy DMG etc. not run). Archer's Ultimate in the first FoD: sim 338,422 vs the clip's 338,922 (frame at 75% HP).

## Enemy pressure (2026-12-05, ledger 48; engine: tools/nousr DESIGN.md "Stages", "Enemy pressure")
The enemies' own order and what their attacks do to allies, as data (every number a skill parameter of the monster, `P(key, i)` in
`rotations.mjs` resolved by `build-stages.mjs`; checks in `build-stages --check` "recording (ledger 48)"):

| Field | Meaning | Instances |
|---|---|---|
| `extra_turns` | after that skill, n more actions at once, each the NEXT of its own order | decoded for ANY monster by `tools/gamedata/stages/extra-actions.mjs` (OneMoreCount its abilities set; "holds OneMore" branch read as true when its passive adds OneMorePerTurn): Judge Glower 2; Judge Name the Culprit 1 (footage, EP5) |
| `lock_on` | `{count, attack, last, spd_pct}` -> its next `count` attacks, one per turn, SPD up until the last; a break / phase change ends it | Judge Glower: Teethgrind, Teethgrind, Saw (Skill03[2] = 3), SPD +Skill03[0] 50% |
| `shield_toughness` | that attack on a shielded ally costs the enemy n Toughness instead (floor 1) | Judge Teethgrind / Saw 180 (Skill01[1] / Skill04[1]) |
| `per_turn` | an extra action every turn | Guide Skill01 (footage 0:35-0:37) |
| attack `random_targets`, `main_target_multiplier`, `max_hp_ratio`, `adjacent_max_hp_ratio`, `max_hp_ratio_in_state`, `dot` | N random allies; an AoE's main target (by aggro); DMG by the target's Max HP; only in the charge state; an ally DoT | Guide Skill03 (3 x 30%), Skill05 (120%), Skill06 (80%), Skill01/02 FoD +15%, ThirstBlood 0.8 x ATK x (1 + HP%); Judge Decapitation 1400% / 450% |
| interaction `retaliation` | flat DMG per ally attack on it / its linked summons (`while: charging`) | Guide: Arms 600 (SkillP04[0]) |
| interaction `negative-hp` | allies go below 0 HP; Death Rattle -90% DMG / -50% Break Efficiency; down at its 3rd turn | Guide SkillP01 [2, 0.9, 0.5] |
| `charge-state.enter_attack` | the attack used on entering the state | Guide Skill05 |

Anchors after it: AS n2 3,170 (was 2,975; game 3,293), MoC n3 Phainon 994 AV NouSR cycle 8 (game 10), AS n1 / MoC n2 unchanged.

## Not modelled / open (for stream B and the user)
1. **Phase changes**: decoded (section above). Yabuli's barrier / Seed Germs and the Judge's super armor / Pheasant Toughness: modelled ("Enemy mechanics"). The Guide's Arms / Fragrance of Death: modelled (ledger 47; its ally-side effects are not). Still open: Hoolay's Irate Toughness loss (not decoded), MoC 1037 bosses (not reviewed); whether the Judge ever uses Name the Culprit in phase 2.
1b. **Yabuli's Seed Germs (2026-12-05, ledger 45):** Germ Skill02 "Feedforward Control Operation" is `HealHP HealByTargetMaxHP` on its target (the clip shows Yabuli +2% three times) and "Yabuli is attacked -> all other enemy targets' actions advance and they lock on to the attacker" (`Monster_W5_Fallen_00_AttackOrder`): neither is modelled (both would slow the player). `Monster_W5_Fallen_00_DamageTakenUp` (All-Type DMG taken up, LifeTime 2) is in Yabuli's file but nothing fetched applies it.
2. **Summon timing and count**: Judge summons Pheasants only while its side has < 5 units (read as 2 per summon, inferred from params); Hoolay's "Summon the Pack" and Yabuli's "Lysisgenesis" are separate Action Order units (their SPD is not in these tables); Noontide Gryphon summons an Eagle with Heralding the Dawn.
3. **Summon HP/ATK scaling**: summons are scaled with the stage's EliteGroup and level like the stage's own enemies (e.g. Pheasant 672,129 HP). **IN-GAME CHECK**: a Pheasant's HP bar.
4. **Counters and charges**: Winged Serpent's Torque Counter (AoE 150% each time it is hit while Whirl > 0, once per acting unit's turn; Whirl 0 cancels the Vortex); Decaying Shadow's bounce count (9 minus hits taken while charging; file says 9); Rocking Rebel's charge is cancelled by every Aha Instant (this period: every cycle start).
5. **Crowd control / debuffs on allies** (Reverberation, Terror Grip, Corrosion "HP conversion", Atrophy DoT, Death Rattle): listed in `mechanics`, multipliers in `params`, not modelled.
6. **Energy on hit**: `SPHitBase`; whether it is per hit or per attack for multi-hit skills is not checked.
7. **PF**: Grit gauge size, Grit per kill, Surging Grit duration, points per kill / per Boss HP, the wave ability params (`[0.05, 9]`, `[0.12, 42]`) and `MaxMonsterCount` (25 / 45 vs queues of 30 / 41) are in ability files not decoded. PF stage level is **85** in StageConfig (IN-GAME CHECK). No turn limit found for the PF Starward node. The "Fictional Ensemble" (first in every wave-1 queue, 87,543 HP, no toughness value) is unexplained.
8. **AS**: the action-value timer size and the points scale; which Finality's Axiom list belongs to which node (read as BuffList1/2/3 = node 1/2/3).
9. **Recording vs data (worth a look)**: ledger row 17 says Hemotort Spew "hits all allies"; the data says Spew is a **Blast** (300% main / 250% adjacent), so with 4 allies it hits 2–3. Row 17 also calls the 3:25 all-ally damage "stage Hemotort Vortex, not an enemy ability"; the Serpent's **Torque Counter** is an AoE enemy counter during the player's turn. If 3:25 was Torque Counter, PH4 ("+1 Coreflame per enemy ability") predicts a gain there, but the footage showed none — either it wasn't Torque Counter, or counters don't count. Suggest re-watching 3:25 for the attack name.
10. Effect RES formula (base + level) is inferred; Hoolay and Yabuli show 30% / 40%.

Suggested ledger/assumption entries (not edited — other owners): ledger row "MoC 12 Node 3 stage data vs recording: 5/5 match"; assumptions: EG1 now decoded from data (keep the lock threshold and heal cap open); EG4 partially closed (stats exact; phase triggers, summon timing open); new IN-GAME CHECKs for Pheasant HP, PF level, Spew target count.

## Per-stage tables
Generated by `report-tables.mjs` (HP, ATK, DEF, SPD after scaling; toughness internal (bar); RES of non-weak elements in %; **VC** = Voracity Corrosion carrier, with the summon pattern).

### Memory of Chaos 1036 "Survival of the Fittest" (current), floor 12 + Starward

#### moc-1036-12-node1 - Survival of the Fittest - floor 12 node 1: Borisin Warhead: Hoolay
Lv95; cycles limit 30 (floor 12 regular: 30 cycles shared by nodes 1 and 2 (ChallengeMazeConfig 5512 ChallengeCountDown). In Starward the same stage counts against the 45-cycle pool (see node 3).); waves: W1 Rocking Rebel + Decaying Shadow; W2 Borisin Warhead: Hoolay

| Enemy (MonsterID) | Rank | HP | ATK | DEF | SPD | Tough (bar) | Weak | RES non-weak | Eff RES | Ctrl RES | Rotation (conf.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rocking Rebel (5013010) | Elite | 4,085,146 | 625.51 | 1,150 | 174.24 | 360 (120) | Phys/Fire/Wind | Ice 20, Ltng 20, Qnt 20, Imag 20 | 30% | 0% | skill01 skill03 skill04 skill02 skill05 (decoded) |
| Decaying Shadow (800304016) | Elite | 3,404,289 | 625.51 | 1,150 | 227.04 | 300 (100) | Fire/Ltng/Wind | Phys 20, Ice 20, Qnt 20, Imag 20 | 30% | 0% | skill01 / skill02 skill03 skill05 skill04 skill03 (decoded) |
| Borisin Warhead: Hoolay (2034010) | LittleBoss, 2 ph | 6,241,196 | 625.51 | 1,150 | 264 | 720 (240) | Phys/Fire/Wind | Ice 20, Ltng 20, Qnt 20, Imag 20 | 30% | 0% | skill01 skill02 skill01 skill03 (inferred) |
| Sableclaw Wolftrooper (203201003) | MinionLv2 | 453,905 | 417.01 | 1,150 | 158.4 | 90 (30) | Fire/Imag | Phys 20, Ice 20, Ltng 20, Wind 20, Qnt 20 | 20% | 0% | skill01 (decoded) |
| Eclipse Wolftrooper (203202004) | MinionLv2 | 453,905 | 417.01 | 1,150 | 158.4 | 90 (30) | Phys/Wind | Fire 20, Ice 20, Ltng 20, Qnt 20, Imag 20 | 20% | 0% | skill01 (decoded) |

Attacks (multiplier x ATK, energy to the target):
- Rocking Rebel: skill01 Sweep the Left! [sweep 3] 280% E10; skill02 Sweep the Right! [sweep 3] 280% E10; skill03 Performance Rehearsal [none] charging; skill04 Time to Rock! [aoe] 500% E20; skill05 Get Hyped! [none] enhance
- Decaying Shadow: skill01  [none] enhance; skill02 Fleeting Gilded Spikes [single] 300% E10; skill03 Fleeting Punishment [single] 500% E15; skill05 Binding of the Golden Age [none] charging; skill04 Liberation of the Golden Age [bounce x9] 225% E5; skill06 Liberation of the Golden Age [bounce x1] 0% E0
- Borisin Warhead: Hoolay: skill01 Broken Blades as Fang [single] 200% E10; skill02 Severed Iron as Claws [blast] 180%/150% E15; skill04 Barrenness of Earth Gouged [none] impair; skill03 Decimation of Roaring Storms [aoe] 200% E15; skill05 Lupine Chase Calls Bloody Gleam [single] 500% E15
- Sableclaw Wolftrooper: skill01 Massacre [blast] 180%/180% E10
- Eclipse Wolftrooper: skill01 Gnaw [single] 280% E10

#### moc-1036-12-node2 - Survival of the Fittest - floor 12 node 2: Blood of the Fallen God: Yabuli
Lv95; cycles limit 30 (floor 12 regular: 30 cycles shared by nodes 1 and 2 (ChallengeMazeConfig 5512 ChallengeCountDown). In Starward the same stage counts against the 45-cycle pool (see node 3).); waves: W1 Moonlit Pegasus + Noontide Gryphon; W2 Blood of the Fallen God: Yabuli

| Enemy (MonsterID) | Rank | HP | ATK | DEF | SPD | Tough (bar) | Weak | RES non-weak | Eff RES | Ctrl RES | Rotation (conf.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Moonlit Pegasus (402302001) | Elite | 3,631,240 | 625.51 | 1,150 | 132 | 480 (160) | Fire/Qnt/Imag | Phys 20, Ice 20, Ltng 20, Wind 20 | 30% | 0% | skill01 skill03 skill04 skill01 skill02 (decoded) |
| Noontide Gryphon (402301001) | Elite | 4,085,145 | 625.51 | 1,150 | 158.4 | 480 (160) | Phys/Qnt/Imag | Fire 20, Ice 20, Ltng 20, Wind 20 | 30% | 0% | skill01 skill02 skill01 skill03 skill04 (decoded) |
| Meteoric Eagle (402201001) | MinionLv2 | 680,858 | 625.51 | 1,150 | 132 | 90 (30) | Wind/Qnt/Imag | Phys 20, Fire 20, Ice 20, Ltng 20 | 30% | 0% | skill01 (inferred) |
| Blood of the Fallen God: Yabuli (5034010) | LittleBoss, 2 ph | 5,106,433 | 625.51 | 1,150 | 237.6 | 1,080 (360) | Ice/Qnt/Imag | Phys 20, Fire 20, Ltng 20, Wind 20 | 40% | 100% | skill01 skill02 skill03 (partial) |
| Frenzied Beast's Seed Germ (503201002) | MinionLv2 | 1,361,715 | 625.51 | 1,150 | 174.24 | 90 (30) | Fire/Wind/Imag | Phys 20, Ice 20, Ltng 20, Qnt 20 | 20% | 0% | skill02 skill01 (inferred) |

Attacks (multiplier x ATK, energy to the target):
- Moonlit Pegasus: skill01 Creating Moonlight [single] 300% E5; skill02 Triple Waning Moon [sweep 3] 260% E10; skill03 Double Waxing Moon [none] charging; skill04 Sixfold Plenilune [multi 2] 450% E20
- Noontide Gryphon: skill01 Through the Darkness [single] 300% E5; skill02 Heralding the Dawn [sweep 3] 260% E10; skill03 Light the Future [none] charging; skill04 Praise Aquila [blast] 400%/300% E20
- Meteoric Eagle: skill01 Pierce the Night Sky [single] 200% E5; skill02 Shine Like Meteors [none] support
- Blood of the Fallen God: Yabuli: skill01 Mark of Predation [single] 500% E10; skill02 Howl of Hunger [aoe] 180% E10; skill03 Macroecosystem [none] enhance; skill04 All Are Within Me [aoe] 500% E20
- Frenzied Beast's Seed Germ: skill01 Nip It in the Bud [single] 200% E10; skill02 Feedforward Control Operation [none] support

#### moc-1036-12-node3 - Survival of the Fittest - Starward (node 3): Ichor Memosprite: Judge of Oblivion
Lv95; cycles limit 45 (Starward: 45 cycles shared by nodes 1, 2 and 3 (ChallengeMazeTierce 5513 field GNOOAGPBNLD; obfuscated name, read as the cycle pool: matches the recording's 45)); waves: W1 Ichor Memosprite: Winged Serpent + Aurumaton Spectral Envoy; W2 Ichor Memosprite: Judge of Oblivion

| Enemy (MonsterID) | Rank | HP | ATK | DEF | SPD | Tough (bar) | Weak | RES non-weak | Eff RES | Ctrl RES | Rotation (conf.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Ichor Memosprite: Winged Serpent (4063010) **VC** | Elite | 4,301,624 | 625.51 | 1,150 | 158.4 | 480 (160) | Phys/Fire/Ice | Ltng 20, Wind 20, Qnt 20, Imag 20 | 30% | 0% | skill02 skill03 skill04 skill01 skill03 skill04 (decoded) |
| Aurumaton Spectral Envoy (2013020) | Elite | 3,226,218 | 625.51 | 1,150 | 158.4 | 300 (100) | Phys/Ltng/Imag | Fire 20, Ice 20, Wind 20, Qnt 20 | 30% | 0% | skill01 skill02 skill02 skill03 (decoded) |
| Ichor Memosprite: Judge of Oblivion (4064010) **VC** | LittleBoss, 2 ph | 7,258,991 | 625.51 | 1,150 | 198 | 360 (120) | Phys/Ice/Imag | Fire 20, Ltng 20, Wind 20, Qnt 20 | 40% | 50% | skill03 skill04 skill02 skill02 skill05 (+extra {"skill03":["skill01"]}) (inferred) |
| Ichor Memosprite: Pheasant (4062010) **VC [1,0]** | MinionLv2 | 672,129 | 625.51 | 1,150 | 132 | 90 (30) | Phys/Fire | Ice 20, Ltng 20, Wind 20, Qnt 20, Imag 20 | 20% | 0% | skill02 skill01 (inferred) |

Attacks (multiplier x ATK, energy to the target):
- Ichor Memosprite: Winged Serpent: skill01 Hemotort Whip [single] 350% E10; skill02 Hemotort Spew [blast] 300%/250% E10; skill03 Menacing Warning [none] charging; skill04 Hemotort Vortex [aoe] 350% E10; skill05 Torque Counter [aoe] 150% E5
- Aurumaton Spectral Envoy: skill01 Adjudicate [single] 300% E10; skill02 Subdue [single] 360% E10; skill03 Revert Yin and Yang [aoe] 300% E10; skill04 Heaven's Fall [single] 400% E20; skill06 Heaven's Fall [single] 400% E10
- Ichor Memosprite: Judge of Oblivion: skill01 Hemotort Teethgrind [single] 450% E10; skill02 Execution in Place [none] summon; skill03 Hemotort Glower [none] lock-on; skill04 Hemotort Saw [single] 600% E15; skill05 Hemotort Clamps [aoe] 400% E10; skill06 Name the Culprit [none] charging; skill07 Hemotort Decapitation [aoe] 450% E15
- Ichor Memosprite: Pheasant: skill01 Hemotort Graze [single] 280% E10; skill02 Hemotort Resonance [none] enhance

### Apocalyptic Shadow 3023 "Navigator's Netherveil" (current), difficulty 4 + Starward

#### as-3023-4-node1 - Navigator's Netherveil - difficulty 4 node 1: The Long-Suffering Conductor
Lv90; cycles limit - (Apocalyptic Shadow uses an action-value timer (ScoringGroup 902 "Remaining Action Value", display Countdown); its size is in StrongChallenge_Scoring_Ability_0002 (not decoded).); waves: W1 The Long-Suffering Conductor

| Enemy (MonsterID) | Rank | HP | ATK | DEF | SPD | Tough (bar) | Weak | RES non-weak | Eff RES | Ctrl RES | Rotation (conf.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| The Long-Suffering Conductor (501402404) | LittleBoss, 2 ph | 19,357,998 | 662.78 | 1,100 | 176.88 | 1,200 (400) | Phys/Fire/Qnt/Imag | Ice 60, Ltng 60, Wind 60 | 40% | 50% | skill01 skill03 / skill01 skill02 (auto) |
| Daybreak Squadron: Blazeweaver (5013052) **VC [1,0]** | Elite | 3,145,675 | 552.32 | 1,100 | 158.4 | 480 (160) | Phys/Qnt/Imag | Fire 80, Ice 60, Ltng 60, Wind 60 | 30% | 0% | skill02 skill03 / skill04 (auto) |
| Daybreak Squadron: Cinderborne (5013072) **VC [0,1]** | Elite | 3,145,675 | 552.32 | 1,100 | 158.4 | 480 (160) | Fire/Qnt/Imag | Phys 80, Ice 60, Ltng 60, Wind 60 | 30% | 0% | skill02 skill03 / skill04 (auto) |
| Daybreak Squadron: Azurewing (5013042) **VC** | Elite | 2,661,725 | 552.32 | 1,100 | 158.4 | 480 (160) | Phys/Fire/Imag | Ice 60, Ltng 60, Wind 60, Qnt 80 | 30% | 0% | skill02 skill03 / skill04 (auto) |
| Daybreak Squadron: Dawnlance (5013062) | Elite | 2,661,725 | 552.32 | 1,100 | 158.4 | 480 (160) | Phys/Fire/Qnt | Ice 60, Ltng 60, Wind 60, Imag 80 | 30% | 0% | skill02 skill03 / skill04 (auto) |

Attacks (multiplier x ATK, energy to the target):
- The Long-Suffering Conductor: skill01 Soulmend Shears [single] 300% E10; skill03 High-Temp Sterilization Mode [none] enhance; skill02 Zero-Blind-Spot Cleanse [aoe] 300% E10; skill04 Potent Foam Soap [aoe] 150% E10; skill05 Duty Prep in Progress... [none] charging; skill06 Saturation Cleaning! [aoe] 500% E15
- Daybreak Squadron: Blazeweaver: skill01 Daybreak Blade [single] 400% E10; skill02 Daybreak Flywheel [blast] 600%/300% E5; skill03 Daybreak Will [none] enhance; skill04 Shadow Dance of the Daybreak Blade [single] 800% E10; skill05 Daybreak Dispersal [none] others
- Daybreak Squadron: Cinderborne: skill01 Daybreak Blade [single] 400% E10; skill02 Daybreak Flywheel [blast] 600%/300% E5; skill03 Daybreak Will [none] enhance; skill04 Shadow Dance of the Daybreak Blade [single] 800% E10; skill05 Daybreak Dispersal [none] others
- Daybreak Squadron: Azurewing: skill01 Daybreak Blade [single] 400% E10; skill02 Daybreak Flywheel [blast] 500%/300% E5; skill03 Daybreak Will [none] enhance; skill04 Shadow Dance of the Daybreak Blade [single] 800% E10; skill05 Daybreak Dispersal [none] others
- Daybreak Squadron: Dawnlance: skill01 Daybreak Blade [single] 400% E10; skill02 Daybreak Flywheel [blast] 500%/300% E5; skill03 Daybreak Will [none] enhance; skill04 Shadow Dance of the Daybreak Blade [single] 800% E10; skill05 Daybreak Dispersal [none] others

#### as-3023-4-node2 - Navigator's Netherveil - difficulty 4 node 2: Guide of Withering and Decay
Lv90; cycles limit - (Apocalyptic Shadow uses an action-value timer (ScoringGroup 902 "Remaining Action Value", display Countdown); its size is in StrongChallenge_Scoring_Ability_0002 (not decoded).); waves: W1 Guide of Withering and Decay

| Enemy (MonsterID) | Rank | HP | ATK | DEF | SPD | Tough (bar) | Weak | RES non-weak | Eff RES | Ctrl RES | Rotation (conf.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Guide of Withering and Decay (401403604) | LittleBoss, 2 ph | 29,696,933 | 662.78 | 1,100 | 190.08 | 2,400 (800) | Ice/Wind/Qnt/Imag | Phys 20, Fire 20, Ltng 20 | 40% | 50% | skill03 skill02 (auto) |
| The Long Arms of Sorrow (401207604) | MinionLv2 | 593,939 | 662.78 | 1,100 | 158.4 | 180 (60) | Wind/Imag | Phys 20, Fire 20, Ice 20, Ltng 20, Qnt 20 | 40% | 50% | skill01 (auto) |
| The Long Arms of Sorrow (401207704) | MinionLv2 | 593,939 | 662.78 | 1,100 | 158.4 | 180 (60) | Ice/Qnt | Phys 20, Fire 20, Ltng 20, Wind 20, Imag 20 | 40% | 50% | skill01 (auto) |

Attacks (multiplier x ATK, energy to the target):
- Guide of Withering and Decay: skill01 To Stay the Fallen [single] 400% E5; skill02 To Bury the Slumbered [distribute] 1200% E5; skill03 To Mourn the Departing [aoe] 30% E5; skill04 Bitterness Delivers Belated Evil News [none] support; skill05 To Die in Aromatic Pain [none] enhance; skill06 Death Wishes For More Death [aoe] 80% E5
- The Long Arms of Sorrow: skill01 The Living Shan't Flee [single] 300% E5; skill02 The Dead Shan't Avoid [blast] 300%/150% E5
- The Long Arms of Sorrow: skill01 The Living Shan't Flee [single] 300% E5; skill02 The Dead Shan't Avoid [blast] 300%/150% E5

#### as-3023-4-node3 - Navigator's Netherveil - Starward (node 3): Silver Knight of Virtuous Gallantry
Lv90; cycles limit - (Apocalyptic Shadow uses an action-value timer (ScoringGroup 902 "Remaining Action Value", display Countdown); its size is in StrongChallenge_Scoring_Ability_0002 (not decoded).); waves: W1 Silver Knight of Virtuous Gallantry

| Enemy (MonsterID) | Rank | HP | ATK | DEF | SPD | Tough (bar) | Weak | RES non-weak | Eff RES | Ctrl RES | Rotation (conf.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Silver Knight of Virtuous Gallantry (302401304) | LittleBoss, 2 ph | 13,198,637 | 662.78 | 1,100 | 138.6 | 810 (270) | Phys/Fire/Ice/Imag | Ltng 60, Wind 40, Qnt 40 | 40% | 100% | skill11 skill14 skill14 skill01 skill14 skill01 skill01 (partial) |
| The Honored (3021022) | Minion | 844,713 | 662.78 | 1,100 | 118.8 | 90 (30) | Phys/Fire/Ice/Imag | Ltng 20, Wind 20, Qnt 20 | 40% | 0% | skill01 (decoded) |
| Speartip (3021032) | Minion | 791,918 | 662.78 | 1,100 | 132 | 90 (30) | Phys/Fire/Imag | Ice 20, Ltng 20, Wind 20, Qnt 20 | 40% | 0% | skill01 (decoded) |
| The Shield (3021042) | Minion | 950,302 | 662.78 | 1,100 | 118.8 | 90 (30) | - | Phys 20, Fire 20, Ice 20, Ltng 20, Wind 20, Qnt 20, Imag 20 | 40% | 0% | skill01 (decoded) |

Attacks (multiplier x ATK, energy to the target):
- Silver Knight of Virtuous Gallantry: skill01 Piety [single] 360% E15; skill02 Imbue Devotion [blast] 350%/250% E10; skill03  [none] summon; skill04  [none] enhance; skill05 Hymn of Gorgeous Courage [aoe] 450% E10; skill06  [none] enhance; skill07  [none] summon; skill08  [none] summon; skill11 Lance's Summon [none] summon; skill12 Shield's Summon [none] summon; skill13 Honored Multitudes [none] summon; skill14 Sweeping Lance [aoe] 1000% E40; skill15 Shield's Retribution [none] enhance; skill09 Strength of Honor [none] enhance; skill16 Soul Regained [none] enhance; skill10 Undeniable Fate [aoe] 320% E15
- The Honored: skill01 Honors of the Red Queen [none] enhance
- Speartip: skill01 So Cometh Beauty's Knight [aoe] 120% E10
- The Shield: skill01 Diadem of the Stale [none] defense

### Pure Fiction 2028 "Fiction Made Truth" (current), stage 4 + Starward

PF lists every unit of the spawn queues; the per-wave boss is the unit StageConfig lists alone in waves 2 and 3 (and the boss-rank unit of wave 1). Enemy stats use EliteGroup 57 (ATK x0.7).

#### pf-2028-4-node1 - Fiction Made Truth - stage 4 node 1: Gepard
Lv85; cycles limit 4 (per node (ChallengeStoryMazeExtra 20284 TurnLimit)); waves: W1 Aggressive Reading Material + Furiae Warrior + Furbo Journalist + Aggressive Reading Material + Furiae Warrior; W2 Aurumaton Spectral Envoy; W3 Gepard

| Enemy (MonsterID) | Rank | HP | ATK | DEF | SPD | Tough (bar) | Weak | RES non-weak | Eff RES | Ctrl RES | Rotation (conf.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Fictional Ensemble (8003060) | Elite | 87,543 | 425.29 | 1,050 | 99.6 | - (-) | - | Phys 20, Fire 20, Ice 20, Ltng 20, Wind 20, Qnt 20, Imag 20 | 10% | 0% | skill01 (decoded) |
| Aggressive Reading Material (5012030) | MinionLv2 | 43,771 | 425.29 | 1,050 | 120 | 90 (30) | Phys/Fire/Ltng | Ice 20, Wind 20, Qnt 20, Imag 20 | 20% | 0% | skill01 (decoded) |
| Furiae Warrior (4012010) | MinionLv2 | 45,522 | 425.29 | 1,050 | 120 | 90 (30) | Ltng/Qnt/Imag | Phys 20, Fire 20, Ice 20, Wind 20 | 30% | 0% | skill01 (auto) |
| Furbo Journalist (501211002) | MinionLv2 | 105,051 | 425.29 | 1,050 | 120 | 90 (30) | Ltng/Qnt/Imag | Phys 20, Fire 20, Ice 20, Wind 20 | 30% | 0% | skill01 (decoded) |
| Entranced Ingenium: Illumination Dragonfish (2012010) | MinionLv2 | 26,263 | 425.29 | 1,050 | 120 | 60 (20) | Phys/Ltng/Imag | Fire 20, Ice 20, Wind 20, Qnt 20 | 20% | 0% | skill01 (decoded) |
| Servant of Tides (4052010) | MinionLv2 | 56,903 | 425.29 | 1,050 | 172.8 | 120 (40) | Phys/Ltng/Wind | Fire 20, Ice 20, Qnt 20, Imag 20 | 30% | 0% | skill01 (decoded) |
| Aurumaton Spectral Envoy (201302012) | Elite | 1,444,452 | 425.29 | 1,050 | 144 | 300 (100) | Phys/Ltng/Imag | Fire 20, Ice 20, Wind 20, Qnt 20 | 30% | 0% | skill01 (decoded) |
| Silvermane Cannoneer (1002030) | MinionLv2 | 36,768 | 425.29 | 1,050 | 120 | 90 (30) | Phys/Ice/Imag | Fire 20, Ltng 20, Wind 20, Qnt 20 | 20% | 0% | skill01 (auto) |
| Assistant Graffiti: Slacker (5012040) | MinionLv2 | 43,771 | 425.29 | 1,050 | 172.8 | 90 (30) | Ltng/Wind | Phys 20, Fire 20, Ice 80, Qnt 20, Imag 20 | 30% | 0% | skill01 (decoded) |
| Gepard (100402014) | LittleBoss | 1,444,452 | 425.29 | 1,050 | 144 | 300 (100) | Phys/Ltng/Imag | Fire 20, Ice 40, Wind 20, Qnt 20 | 30% | 50% | skill01 skill02 skill03 skill04 (decoded) |
| Silvermane Gunner (1002050) | MinionLv2 | 19,259 | 425.29 | 1,050 | 120 | 60 (20) | Phys/Ice | Fire 20, Ltng 20, Wind 20, Qnt 20, Imag 20 | 20% | 0% | skill02 (decoded) |

Attacks (multiplier x ATK, energy to the target):
- Fictional Ensemble: skill01  [single] 0% E10
- Aggressive Reading Material: skill01 Read Or Die! [single] 250% E10
- Furiae Warrior: skill01 Collision of the Third Orbit [single] 300% E15
- Furbo Journalist: skill01 Capture [single] 280% E10
- Entranced Ingenium: Illumination Dragonfish: skill01 Nightly Luminosity [aoe] 150% E5
- Servant of Tides: skill01 Undine's Fluttering Hem [aoe] 180% E10
- Aurumaton Spectral Envoy: skill01 Adjudicate [single] 300% E10; skill02 Subdue [single] 360% E10; skill03 Revert Yin and Yang [aoe] 300% E10; skill04 Heaven's Fall [single] 400% E20; skill06 Heaven's Fall [single] 400% E10
- Silvermane Cannoneer: skill01 Barrage [blast] 130%/100% E10; skill02 Covering Support [none] support
- Assistant Graffiti: Slacker: skill01 Go On, Delay More! [single] 200% E10
- Gepard: skill01 Fist of Conviction [single] 300% E10; skill02 Smite of Frost [single] 450% E15; skill03 Garrison Aura Field [none] defense; skill04 Frigid Waterfall [aoe] 350% E15; skill12 Siege Support [none] summon
- Silvermane Gunner: skill02 Piercing Grenade [single] 300% E10

#### pf-2028-4-node2 - Fiction Made Truth - stage 4 node 2: Cocolia
Lv85; cycles limit 4 (per node (ChallengeStoryMazeExtra 20284 TurnLimit)); waves: W1 Furiae Philosopher + Meteoric Eagle + Furbo Journalist + Furiae Philosopher + Meteoric Eagle; W2 Moonlit Pegasus; W3 Cocolia

| Enemy (MonsterID) | Rank | HP | ATK | DEF | SPD | Tough (bar) | Weak | RES non-weak | Eff RES | Ctrl RES | Rotation (conf.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Fictional Ensemble (8003060) | Elite | 87,543 | 425.29 | 1,050 | 99.6 | - (-) | - | Phys 20, Fire 20, Ice 20, Ltng 20, Wind 20, Qnt 20, Imag 20 | 10% | 0% | skill01 (decoded) |
| Furiae Philosopher (4012020) | MinionLv2 | 45,522 | 425.29 | 1,050 | 120 | 90 (30) | Fire/Ice/Imag | Phys 20, Ltng 20, Wind 20, Qnt 20 | 30% | 0% | skill01 (auto) |
| Meteoric Eagle (4022010) | MinionLv2 | 52,526 | 425.29 | 1,050 | 120 | 90 (30) | Wind/Qnt/Imag | Phys 20, Fire 20, Ice 20, Ltng 20 | 30% | 0% | skill01 (auto) |
| Furbo Journalist (501211002) | MinionLv2 | 105,051 | 425.29 | 1,050 | 120 | 90 (30) | Ltng/Qnt/Imag | Phys 20, Fire 20, Ice 20, Wind 20 | 30% | 0% | skill01 (decoded) |
| Memory Zone Meme "Heartbreaker" (3012020) | MinionLv2 | 24,512 | 425.29 | 1,050 | 120 | 60 (20) | Fire/Ice/Ltng | Phys 20, Wind 20, Qnt 20, Imag 20 | 20% | 0% | skill03 (decoded) |
| Juvenile Sting (8022010) | MinionLv2 | 39,394 | 425.29 | 1,050 | 172.8 | 90 (30) | Qnt/Imag | Phys 20, Fire 20, Ice 20, Ltng 20, Wind 20 | 30% | 0% | skill01 (decoded) |
| Moonlit Pegasus (402302002) | Elite | 1,444,452 | 425.29 | 1,050 | 120 | 480 (160) | Fire/Qnt/Imag | Phys 20, Ice 20, Ltng 20, Wind 20 | 30% | 0% | skill01 skill03 skill04 skill01 skill02 (auto) |
| Everwinter Shadewalker (1022010) | MinionLv2 | 26,263 | 425.29 | 1,050 | 120 | 60 (20) | Phys/Fire/Qnt | Ice 40, Ltng 20, Wind 20, Imag 20 | 20% | 0% | skill01 (decoded) |
| Black Tide's Corroded Axe (4032030) | MinionLv2 | 59,529 | 425.29 | 1,050 | 120 | 120 (40) | Phys/Ltng/Qnt | Fire 20, Ice 20, Wind 20, Imag 20 | 30% | 0% | skill01 (decoded) |
| Cocolia (100401012) | LittleBoss | 1,444,453 | 425.29 | 1,050 | 144 | 360 (120) | Fire/Ltng/Qnt | Phys 40, Ice 60, Wind 40, Imag 20 | 40% | 50% | skill06 skill06 skill02 skill04 skill05 skill03 (auto) |
| Ice Edge (1002011) | MinionLv2 | 13,131 | 425.29 | 1,050 | 120 | 60 (20) | Fire/Ltng | Phys 20, Ice 20, Wind 20, Qnt 20, Imag 20 | 30% | 0% | skill04 (decoded) |
| Ice Edge (1002012) | MinionLv2 | 13,131 | 425.29 | 1,050 | 120 | 60 (20) | Fire/Qnt | Phys 20, Ice 20, Ltng 20, Wind 20, Imag 20 | 30% | 0% | skill04 (decoded) |

Attacks (multiplier x ATK, energy to the target):
- Fictional Ensemble: skill01  [single] 0% E10
- Furiae Philosopher: skill01 Just War [none] enhance; skill02 War, Father of All [single] 300% E15
- Meteoric Eagle: skill01 Pierce the Night Sky [single] 200% E5; skill02 Shine Like Meteors [none] support
- Furbo Journalist: skill01 Capture [single] 280% E10
- Memory Zone Meme "Heartbreaker": skill03 Structural Deviation [single] 300% E10
- Juvenile Sting: skill01 Wingflap [single] 200% E10; skill02 Meiotic Division [none] summon; skill03  [single] 200% E10
- Moonlit Pegasus: skill01 Creating Moonlight [single] 300% E5; skill02 Triple Waning Moon [sweep 3] 260% E10; skill03 Double Waxing Moon [none] charging; skill04 Sixfold Plenilune [aoe] 450% E20
- Everwinter Shadewalker: skill01 Frost Crush [single] 300% E15
- Black Tide's Corroded Axe: skill01 Wrathful Blazing Axe [single] 300% E10; skill02 Fire of Vengeance [distribute] 1400% E10
- Cocolia: skill06 Chill of Bone-Piercing Coagulation [single] 300% E10; skill02 Omen of Everlasting Freeze [none] summon; skill03 Punishment of Endless Winter [aoe] 500% E20; skill04 Hoarfrost of Eternal Isolation [none] impair; skill05 Wrath of Winterland Saints [none] charging; skill07  [none] others
- Ice Edge: skill04 Icy Wind [aoe] 200% E10
- Ice Edge: skill04 Icy Wind [aoe] 200% E10

#### pf-2028-4-node3 - Fiction Made Truth - Starward (node 3): Paramount Bliss Inverted: Illwish Archlotus
Lv85; cycles limit - (not found in the tables for the Starward node (ChallengeStoryMazeTierce has no turn-limit field we can identify)); waves: W1 Autonomous Wand + Security Doggo + Furbo Journalist + Autonomous Wand + Security Doggo; W2 Noontide Gryphon; W3 Paramount Bliss Inverted: Illwish Archlotus

| Enemy (MonsterID) | Rank | HP | ATK | DEF | SPD | Tough (bar) | Weak | RES non-weak | Eff RES | Ctrl RES | Rotation (conf.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Fictional Ensemble (8003060) | Elite | 87,543 | 425.29 | 1,050 | 99.6 | - (-) | - | Phys 20, Fire 20, Ice 20, Ltng 20, Wind 20, Qnt 20, Imag 20 | 10% | 0% | skill01 (decoded) |
| Autonomous Wand (5012010) | MinionLv2 | 43,771 | 425.29 | 1,050 | 172.8 | 90 (30) | Phys/Imag | Fire 20, Ice 20, Ltng 20, Wind 20, Qnt 20 | 30% | 0% | skill01 (auto) |
| Security Doggo (5012020) | MinionLv2 | 39,394 | 425.29 | 1,050 | 172.8 | 90 (30) | Ice/Imag | Phys 20, Fire 20, Ltng 20, Wind 20, Qnt 20 | 30% | 0% | skill01 (auto) |
| Furbo Journalist (501211002) | MinionLv2 | 105,051 | 425.29 | 1,050 | 120 | 90 (30) | Ltng/Qnt/Imag | Phys 20, Fire 20, Ice 20, Wind 20 | 30% | 0% | skill01 (decoded) |
| Aggressive Reading Material (5012030) | MinionLv2 | 43,771 | 425.29 | 1,050 | 120 | 90 (30) | Phys/Fire/Ltng | Ice 20, Wind 20, Qnt 20, Imag 20 | 20% | 0% | skill01 (decoded) |
| Abundance Sprite: Wooden Lupus (202205004) | MinionLv2 | 35,017 | 425.29 | 1,050 | 120 | 90 (30) | Fire/Wind/Imag | Phys 20, Ice 20, Ltng 20, Qnt 20 | 20% | 0% | skill01 (decoded) |
| Shadow Jackhyena (2022051) | MinionLv2 | 35,017 | 425.29 | 1,050 | 120 | 60 (20) | Fire/Wind/Imag | Phys 20, Ice 20, Ltng 20, Qnt 20 | 20% | 0% | skill01 (decoded) |
| Noontide Gryphon (402301002) | Elite | 1,444,453 | 425.29 | 1,050 | 144 | 480 (160) | Phys/Qnt/Imag | Fire 20, Ice 20, Ltng 20, Wind 20 | 30% | 0% | skill01 skill02 skill01 skill03 skill04 (auto) |
| Meteoric Eagle (4022010) | MinionLv2 | 52,526 | 425.29 | 1,050 | 120 | 90 (30) | Wind/Qnt/Imag | Phys 20, Fire 20, Ice 20, Ltng 20 | 30% | 0% | skill01 (auto) |
| Illwish Lotus (5022010) | MinionLv2 | 63,031 | 425.29 | 1,050 | 180 | 90 (30) | Fire/Ice/Imag | Phys 20, Ltng 20, Wind 20, Qnt 20 | 20% | 0% | skill01 (decoded) |
| Comediologist (8012040) | MinionLv2 | 52,526 | 425.29 | 1,050 | 200.4 | 90 (30) | Phys/Fire/Imag | Ice 20, Ltng 20, Wind 20, Qnt 20 | 20% | 0% | skill01 (decoded) |
| Paramount Bliss Inverted: Illwish Archlotus (5024014) | LittleBoss | 1,444,452 | 425.29 | 1,050 | 172.8 | 600 (200) | Phys/Ltng/Imag | Fire 40, Ice 40, Wind 40, Qnt 40 | 40% | 50% | skill01 skill04 skill01 skill05 skill06 (auto) |

Attacks (multiplier x ATK, energy to the target):
- Fictional Ensemble: skill01  [single] 0% E10
- Autonomous Wand: skill01 Crackle Shot [single] 200% E10; skill02 Happiness Charm [none] enhance
- Security Doggo: skill01 Arrest [single] 250% E10; skill02 Guard [none] enhance
- Furbo Journalist: skill01 Capture [single] 280% E10
- Aggressive Reading Material: skill01 Read Or Die! [single] 250% E10
- Abundance Sprite: Wooden Lupus: skill01 Wolf Predation [single] 200% E10; skill02 Rallying Howl [none] summon
- Shadow Jackhyena: skill01 Wolf Predation [single] 200% E10
- Noontide Gryphon: skill01 Through the Darkness [single] 300% E5; skill02 Heralding the Dawn [sweep 3] 260% E10; skill03 Light the Future [none] charging; skill04 Praise Aquila [blast] 400%/300% E20
- Meteoric Eagle: skill01 Pierce the Night Sky [single] 200% E5; skill02 Shine Like Meteors [none] support
- Illwish Lotus: skill01 First Bloom [none] support
- Comediologist: skill01 Punchline Analysis [single] 200% E5
- Paramount Bliss Inverted: Illwish Archlotus: skill01 Rift Pistil [single] 400% E15; skill03 Siphon Woe [aoe] 20% E10; skill04 Illwish Spray [none] impair; skill05 Incipient Bloom [none] charging; skill06 Euphoric Embrace [aoe] 600% E20

### Memory of Chaos 1037 "Echo of Darkness" (next, from 2026-12-14), floor 12 + Starward (rotations mostly auto)

#### moc-1037-12-node1 - Echo of Darkness - floor 12 node 1: Harbinger of Death: Swarm Nightmare
Lv95; cycles limit 30 (floor 12 regular: 30 cycles shared by nodes 1 and 2 (ChallengeMazeConfig 5612 ChallengeCountDown). In Starward the same stage counts against the 45-cycle pool (see node 3).); waves: W1 Rocking Rebel + Dark Sun Gryphon; W2 Harbinger of Death: Swarm Nightmare

| Enemy (MonsterID) | Rank | HP | ATK | DEF | SPD | Tough (bar) | Weak | RES non-weak | Eff RES | Ctrl RES | Rotation (conf.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rocking Rebel (5013010) | Elite | 4,462,237 | 625.51 | 1,150 | 174.24 | 360 (120) | Phys/Fire/Wind | Ice 20, Ltng 20, Qnt 20, Imag 20 | 30% | 0% | skill01 skill03 skill04 skill02 skill05 (decoded) |
| Dark Sun Gryphon (4033030) | Elite | 3,718,531 | 625.51 | 1,150 | 190.08 | 480 (160) | Phys/Fire/Qnt | Ice 20, Ltng 20, Wind 20, Imag 20 | 30% | 0% | skill01 skill01 (auto) |
| Archer of the Dark Sun (403205002) | MinionLv2 | 743,706 | 625.51 | 1,150 | 204.6 | 90 (30) | Phys/Ice/Qnt | Fire 20, Ltng 20, Wind 20, Imag 20 | 30% | 0% | skill01 (decoded) |
| Harbinger of Death: Swarm Nightmare (3024030) | LittleBoss | 19,832,163 | 625.51 | 1,150 | 190.08 | 600 (200) | Phys/Fire/Wind | Ice 20, Ltng 20, Qnt 20, Imag 20 | 40% | 50% | skill01pre skill04 / skill03 skill06 skill01 skill02 (auto) |
| Juvenile Sting (8022012) | MinionLv2 | 1,735,314 | 625.51 | 1,150 | 174.24 | 180 (60) | Qnt/Imag | Phys 20, Fire 20, Ice 20, Ltng 20, Wind 20 | 30% | 0% | skill01 (decoded) |

Attacks (multiplier x ATK, energy to the target):
- Rocking Rebel: skill01 Sweep the Left! [sweep 3] 280% E10; skill02 Sweep the Right! [sweep 3] 280% E10; skill03 Performance Rehearsal [none] charging; skill04 Time to Rock! [aoe] 500% E20; skill05 Get Hyped! [none] enhance
- Dark Sun Gryphon: skill01 Blacklight Emission [aoe] 300% E10; skill02 Icon of Evernight [none] summon; skill03 Prophecy of the Eclipse [none] charging; skill04 Carol of Heat Death [aoe] 450% E10
- Archer of the Dark Sun: skill01 Arrow of the Foul Tide [aoe] 250% E10
- Harbinger of Death: Swarm Nightmare: skill01 Malignform Elytra [single] 240% E10; skill02 Rapacious Appendages [blast] 240%/180% E10; skill03 Encroach, Mangle, Sate [single] 300% E10; skill04 Rend, Putrefy, Engorge [none] enhance; skill05 Primordial Tide, Swarm of Death [aoe] 300% E10; skill06 Primal Hunger [none] support; skill01pre  [single] 0% E10
- Juvenile Sting: skill01 Wingflap [single] 200% E10; skill02 Meiotic Division [none] summon; skill03  [single] 200% E10

#### moc-1037-12-node2 - Echo of Darkness - floor 12 node 2: The Giver, Master of Legions, Lance of Fury
Lv95; cycles limit 30 (floor 12 regular: 30 cycles shared by nodes 1 and 2 (ChallengeMazeConfig 5612 ChallengeCountDown). In Starward the same stage counts against the 45-cycle pool (see node 3).); waves: W1 Furiae Praetor + God-Devourer Offspring; W2 The Giver, Master of Legions, Lance of Fury

| Enemy (MonsterID) | Rank | HP | ATK | DEF | SPD | Tough (bar) | Weak | RES non-weak | Eff RES | Ctrl RES | Rotation (conf.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Furiae Praetor (4013010) | Elite | 4,650,782 | 625.51 | 1,150 | 174.24 | 480 (160) | Ice/Ltng/Qnt | Phys 20, Fire 20, Wind 20, Imag 20 | 30% | 0% | skill01 skill05 skill02 skill03 skill04 (auto) |
| Furiae Warrior (4012010) | MinionLv2 | 671,780 | 625.51 | 1,150 | 132 | 90 (30) | Ltng/Qnt/Imag | Phys 20, Fire 20, Ice 20, Wind 20 | 30% | 0% | skill01 (auto) |
| God-Devourer Offspring (5023020) | Elite | 4,134,028 | 625.51 | 1,150 | 158.4 | 540 (180) | Fire/Ltng/Imag | Phys 20, Ice 20, Wind 20, Qnt 20 | 30% | 0% | skill01 skill04 (auto) |
| The Giver, Master of Legions, Lance of Fury (4014020) | LittleBoss, 2 ph | 15,502,607 | 625.51 | 1,150 | 79.2 | - (-) | - | Phys 20, Fire 20, Ice 20, Ltng 20, Wind 20, Qnt 20, Imag 20 | 40% | 50% | skill01 (auto) |
| Savage God, Mad King, Incarnation of Strife (4014012) | LittleBoss, 2 ph | 15,502,607 | 625.51 | 1,150 | 158.4 | 720 (240) | Ice/Ltng/Qnt | Phys 20, Fire 20, Wind 20, Imag 20 | 40% | 50% | skill12 skill13 skill14 skill05 skill06 skill11 (auto) |
| Conquer or Be Conquered (4012060) | MinionLv2 | 1,356,478 | 625.51 | 1,150 | 132 | 240 (80) | Ltng/Qnt/Imag | Phys 20, Fire 20, Ice 20, Wind 20 | 40% | 100% |  (decoded) |

Attacks (multiplier x ATK, energy to the target):
- Furiae Praetor: skill01 From Skyveil to Dawn [sweep 3] 280% E10; skill02 From Dawn to Skyveil [sweep 3] 280% E10; skill03 Resembling Furious Lion [none] charging; skill04 Drowned in the Crimson Sea [distribute] 1200% E20; skill05 Rise from the Grave [none] summon
- Furiae Warrior: skill01 Collision of the Third Orbit [single] 300% E15
- God-Devourer Offspring: skill01 Rite of Gorging [single] 200% E10; skill02 Feast of the Living Offering [none] impair; skill04 Banquet of Beasts [aoe] 240% E5
- The Giver, Master of Legions, Lance of Fury: skill01 The Vanquished Behold Woe [none] impair; skill02 Glory to All Honorable Dead [none] impair; skill03 Fury Falls, and All Bows to Strife [aoe] 90% E20; skill04 The Fallen Feeds My Might [none] enhance
- Savage God, Mad King, Incarnation of Strife: skill01 Lightning Spear of the Firmament [single] 220% E10; skill11 Worldsplitting Spine [blast] 160%/140% E10; skill02 Hewing of the River of Souls [single] 260% E15; skill12 Survivors Unto Dead Waters [single] 280% E15; skill03 Unceasing Flames of War [aoe] 160% E10; skill13 Pyre of High Graves [aoe] 0% E10; skill04 Sky-Piercing Lance [bounce x1] 90% E5; skill14 Ruination of Night and Light [bounce x1] 0% E5; skill05 Calamity Eternal [none] enhance; skill06 All Realms Leveled, All Legions to Dust [distribute] 1400% E15
- Conquer or Be Conquered: 

#### moc-1037-12-node3 - Echo of Darkness - Starward (node 3): Alloy Mechatron: King Pom-Pom
Lv95; cycles limit 45 (Starward: 45 cycles shared by nodes 1, 2 and 3 (ChallengeMazeTierce 5613 field GNOOAGPBNLD; obfuscated name, read as the cycle pool: matches the recording's 45)); waves: W1 Joy Ascendant + "Present Inebriated in Revelry"; W2 Alloy Mechatron: King Pom-Pom

| Enemy (MonsterID) | Rank | HP | ATK | DEF | SPD | Tough (bar) | Weak | RES non-weak | Eff RES | Ctrl RES | Rotation (conf.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Joy Ascendant (5023010) | Elite | 2,618,684 | 750.61 | 1,150 | 190.08 | 420 (140) | Fire/Ltng/Imag | Phys 20, Ice 20, Wind 20, Qnt 20 | 30% | 0% | skill01 skill02 skill02 skill03 / skill04 skill01 skill02 skill03 (auto) |
| "Present Inebriated in Revelry" (3003050) | Elite | 5,237,367 | 750.61 | 1,150 | 158.4 | 300 (100) | Phys/Fire/Imag | Ice 20, Ltng 20, Wind 20, Qnt 20 | 30% | 0% | skill02 / skill02 (auto) |
| Alloy Mechatron: King Pom-Pom (5014020) **VC** | LittleBoss, 2 ph | 16,366,772 | 750.61 | 1,150 | 158.4 | 720 (240) | Fire/Ltng/Imag | Phys 20, Ice 20, Wind 20, Qnt 20 | 40% | 50% | skill01 skill03 / skill01 skill02 (auto) |
| "Alloy Pommy" (5012120) **VC [1,0,0,1]** | MinionLv2 | 1,309,342 | 750.61 | 1,150 | 211.2 | 180 (60) | Fire/Ltng/Imag | Phys 20, Ice 20, Wind 20, Qnt 20 | 30% | 0% | skill01 skill02 (auto) |

Attacks (multiplier x ATK, energy to the target):
- Joy Ascendant: skill01 Rapturous Exhalation [single] 350% E10; skill02 Jubilation [bounce x1] 300% E5; skill03 Blossoming Smile [none] charging; skill04 Euphoric Spiral [none] impair
- "Present Inebriated in Revelry": skill01 Precious Blood Shed For You [none] impair; skill02 Feast That Is Set For You [none] impair; skill03  [single] 100% E15; skill04 A Cup Runneth Over For You [none] charging; skill05 Wash Away All Sins For You [aoe] 125% E15; skill07  [single] 120% E15
- Alloy Mechatron: King Pom-Pom: skill01 Soulmend Shears [single] 300% E10; skill03 High-Temp Sterilization Mode [none] enhance; skill02 Zero-Blind-Spot Cleanse [aoe] 300% E10; skill04 Potent Foam Soap [aoe] 150% E10; skill05 Duty Prep in Progress... [none] charging; skill06 Saturation Cleaning! [aoe] 500% E15
- "Alloy Pommy": skill01 Housecleaning [single] 300% E10; skill02 Dirt Water Slinging [none] impair
