# Independent review: Trailblazer (Remembrance) (8008), Mem, Fly Into a Pink Tomorrow (22006), Hero of Triumphant Song (123)

Reviewed 2026-12-07: NouSR branch `rmc-kit` (b20d6d5, eda6c2e, fbb072c on `hsr-framework` @ da64313), worktree `HSR-wt/nousr-rmc`, read-only.
Files: `src/kits/trailblazerRemembrance.ts` (+ unit test), `src/kernel/fribbels/trailblazerRemembrance.integration.test.ts`,
`src/equipment/flyIntoAPinkTomorrow.ts`, `src/equipment/heroOfTriumphantSong.ts` (+ tests), `schema/kit-options/8008.schema.json`,
`AttackSpec.dealtBy` (`src/battle/battle.ts`, `src/engine/events.ts`, `src/battle/killEnergy.test.ts`).

Sources: `kit-text.mjs 8008`, `lc-text.mjs 22006`; `.gamedata-merged` AvatarSkillConfig / AvatarServantSkillConfig / AvatarServantConfig /
AvatarSkillTreeConfig / AvatarRankConfig rows for 8008 / 18007; the decoded configs `.gamedata-full/Config/ConfigAbility/Avatar/
Avatar_PlayerBoy_30_Ability.json`, `ConfigAbility/Servant/Servant_PlayerBoyServant_30_Ability.json`, their ConfigCharacter files
(`Avatar_PlayerBoy_30_Config.json`, `Servant_PlayerBoyServant_30_Config.json`), `ConfigAbility/Equip/Equip37.json` (`MEquip_22006_*`),
`Equip30.json` (`MRelic_123_*`); Fribbels `conditionals/character/8000/TrailblazerRemembrance.ts`, `lightcone/4star/FlyIntoAPinkTomorrow.ts`,
`sets/relics/HeroOfTriumphantSong.ts`, `optimization/engine/damage/damageCalculator.ts`. PostfixExpr opcodes read as: `01 i` push dynamic i,
`00 i` push fixed i, `02` add, `03` subtract, `04` multiply, `05` divide, `10 n` call with n arguments, `11` return.

## The question behind the review: is the kit why Archer / Rin / Sparkle / RMC is slow on MoC 1036 node 1?

No, from what I could check. I ran the other agent's scratch scenario (`HSR-wt/scratch-rmc/rmc-node1.scenario.json`, copied to my scratch
folder) on the worktree's `dist/cli.js` (built 18:33 from b20d6d5 + eda6c2e; fbb072c only edits a comment). The run writes nothing to the
worktree. Result: wave 1 is cleared at 203 AV, and the team is wiped at 278.7 to 305.7 AV. Archer deals 92.0% of the damage, Rin 7.5% and
RMC 0.5%. What RMC is meant to add does show up in Archer's hits:
- Mem on the field (team CRIT DMG): Archer's capped Skill hit on the same enemy goes from 311,031 (#5, #6, #8) to 350,214 (#19 to #21), x1.126.
- Mem's Support after Lemme! Help You! (#22): Archer's Ultimate goes from 417,800 (#7) to 743,838 (#24), x1.78 (= 1.5 True DMG x 1.126
  CRIT DMG x E1's CRIT Rate). His capped Skill on the Decaying Shadow (which takes -10% DMG) is 464,558, x1.327 against 350,214
  (1.5 x 0.9 = 1.35).
- Mem's Charge works: first summon at AV 54 (93%), Lemme! Help You! at AV 95 (Archer's energy fills the Charge), Baddies! Trouble! at 171.9
  (95 + 10,000/130), the Ultimate's +40% at 128.5, the next Lemme! Help You! at 202.9.

So the gap to a 0-cycle clear (under 150 AV for both waves) is far larger than anything below could close. Look at Archer / Rin / Sparkle,
the enemies and the turn economy instead. The findings below are real but small.

## Findings

### RMC-R1 (minor): the Enhanced Basic ATK deals her part first, not Mem's
- Evidence: `Avatar_PlayerBoy_30_Ability.json` `Avatar_PlayerBoy_30_Skill11_Phase01` starts both halves with `TriggerParallelAbility`.
  Her half (`Avatar_PlayerBoy_30_Skill11_Phase02`) waits `WaitParallelTimeStamp` 1, then 2.83, then deals `DamageByAttackProperty`. Mem's
  half (`Servant_PlayerBoyServant_30_Ability.json` `Servant_PlayerBoyServant_30_Skill11_Together`) waits `WaitParallelTimeStamp` 2.833,
  then deals its hit. Hers lands 0.003 s earlier.
- Code: `trailblazerRemembrance.ts` deals Mem's `dealtBy: mem` attack first. The header and docs/in-game-checks.md RMC-4 call this
  "Mem's part is dealt first" and leave it as an IN-GAME CHECK, but the config settles it the other way.
- Effect: (a) Hero of Triumphant Song: her half gets the +30% CRIT DMG from Mem's attack in the same action only when the set's buff is
  not already up from an earlier Mem attack (it usually is: it lasts 2 turns and Mem attacks on most turns). (b) Kill credit: if her half
  kills an enemy, she gets the 10 kill energy (x ERR), and it feeds the Talent's tally. In the kit, Mem's half lands first and takes that
  kill, which gives no energy. Small either way.
- Fix: deal her half (BASIC hit 0) before Mem's (hit 1), cite the two timestamps, and drop RMC-4 from the IN-GAME CHECK list, or keep it
  only as a confirmation.

### RMC-R2 (minor): a Mem that is already at 100% Charge is not moved to the front again when it gains more Charge
- Evidence: `Servant_PlayerBoyServant_30_Ability.json` `MServant_PlayerBoyServant_30_Passive` `OnDynamicValueChange` on `CurEnergy`
  (hash 582796324) runs on every change. If `CurEnergy` > max (1283247492), it is set back to max. Then, if `CurEnergy` == max, the
  same callback runs `SetActionDelay 0` and `AddModifier M_PlayerBoyServant_30_EnableSkill`, with no check that Mem was already ready.
  So any Charge gain while Mem holds 100% (any 10 energy through the Talent, Petite Parable, E4, the Skill) puts Mem back at the front.
- Code: `addCharge` returns early when `before >= MAX_CHARGE`, so it advances Mem only on the change that reaches 100%.
- Effect: the two readings differ only when a ready Mem's gauge has moved since it reached 100%. In this engine that happens at the
  Memory of Chaos wave change (`Timeline.resetGauges` sets every gauge back to full). Say Charge reaches 100% from the last hits of wave 1:
  in the kit, Mem then waits a full gauge (about 77 AV at SPD 130) before Lemme! Help You!. In the game, the first ally action of wave 2
  (which regenerates energy) moves it to the front again. That delays Archer's 100% advance and Mem's Support by up to about 77 AV.
  This is the kit being too slow, at wave transitions only.
- Fix: in `addCharge`, after clamping, advance Mem whenever Charge ends at 100% and `n > 0`, even if it was already 100%. Add a test: a
  ready Mem, `timeline.resetGauges()`, then 10 ally energy puts Mem's gauge at 0.

### RMC-R3 (minor): the team CRIT DMG leaves out Hero of Triumphant Song's +30% on Mem, although the config settles that it counts
- Evidence: `MServant_PlayerBoyServant_30_Passive` `OnAbilityPropertyChange` `Property: "CriticalDamageBase"` re-adds
  `MServant_PlayerBoyServant_30_CritDmgUp` to every ally. That modifier's `OnStack` reads Mem's live `CriticalDamageBase`
  (`SetDynamicValueByProperty`) and stacks `CriticalDamageConvert` = 0.132 x it + 0.264 (opcodes `AQABAQQBAgIR`). `Equip30.json`
  `MRelic_123_Sub3` stacks `CriticalDamageBase` +0.30 on the memosprite (and on the wearer) after each Mem attack, for 2 turns. Almost
  every ally CRIT DMG buff in the datamine also stacks `CriticalDamageBase` (298 uses, against 42 of `CriticalDamageConvert`).
- Code: `teammateState` gives `memCDValue: self.stats.critDmg`, her out-of-combat sheet. The header lists the +30% as NOT MODELLED with
  an IN-GAME CHECK (RMC-2, second half), but the config already answers it. For her own and Mem's hits, Fribbels' dynamic conditional
  already uses Mem's live CRIT DMG minus the unconvertible part, so only teammates miss it.
- Effect: while Mem holds the set's buff (most of the time with HoTS 4-piece), every teammate is priced 0.132 x 0.30 = 3.96% CRIT DMG
  short. That is about 1% of Archer's damage at his CRIT DMG. The kit is slightly too weak.
- Fix: in `memCritDmg()`, add 0.30 while `modifiers.has(memId(me), HOTS_CD_MODIFIER)` is true. This reads a timeline modifier, not her
  equipment, so it does not break K4. A more general route would let the set module report a "memosprite CRIT DMG" quantity. Turn
  RMC-2's second half from an open question into a confirmation.

### RMC-R4 (minor): `support_target` is fixed, so Lemme! Help You! can spend a Support turn on an advanced turn with no Skill Points
- Evidence: game text 1800707: "Advances the action of one designated ally by 100%... lasting for 3 turn(s)". Config `Skill11` of the
  servant: `TargetInfo: FriendSelect`, so the player picks the target each time. `M_PlayerBoyServant_30_EnableSkill` triggers when Charge
  reaches 100%, so the timing is forced but the target is chosen at that moment.
- Code: one static target per scenario (the schema's `support_target`), with a downed fallback.
- Effect, seen in the run: at AV 95 Mem's Lemme! Help You! (#22) comes right after Archer's Circuit Connection has emptied the Skill
  Points (0 SP). The 100% advance gives Archer a Basic ATK (#23), and that turn uses up 1 of the Support's 3 turns. A player could aim it
  elsewhere, or would have kept SP for it. This is a policy question, not a kit bug, but it costs the team some value.
- Fix: let the option be a short conditional list, e.g. `[{ "target": "archer", "when": [{ "what": "team.skill_points", "min": 2 }] },
  { "target": "rmc" }]`, using the same `when` grammar as the policy, or expose a kit quantity the policy can read. At the least, record
  the choice in the run's notes.

### RMC-R5 (nit): E2 counts summons and leaves out memosprite follow-ups
- Evidence: config `M_PlayerBoy_30_Rank02` listens to both `OnListenBeforeSkillUse` and `OnListenInsertAbilityStart`, for `ServantEntityList
  - Caster.GetServant` on TeamLight. Game text: "When ally memosprites (aside from Mem) take action".
- Code: the `actionStarted` listener returns early for `kind === 'followUp'` before the E2 check, so follow-ups that are actions in this
  engine never count. It also tests `owner !== undefined`, which summons have too (SummonSpec `owner`), not `battle.isMemosprite(actor)`.
- Effect: none for this team (no other memosprite). It matters for, e.g., an E2+ RMC with Castorice or Aglaea.
- Fix: run E4's early return only for E4, and use `battle.isMemosprite(actor) && actor !== mem` for E2.

### RMC-R6 (nit): the A6 bonus is not floored
- Evidence: `TServant_PlayerBoyServant_30_RefreshDamagePercentage`: `_maxSP = max(0, floor((MaxSP - 100) / 10))`, then +min(`_maxSP` x
  0.02, 0.2) (opcodes `AQAAAAEBAQIBAwMBBAUQARACEQ==`, `AQABAQECBAEDEAIR`; PointB3 params [100, 10, 0.02, 0.2]).
- Code: Fribbels' `min(0.20, max((baseEnergy - 100) / 10, 0) * 2 * 0.01)` has no floor.
- Effect: none for Archer (220: capped at 20% either way). A holder with 135 Max Energy gets 7% instead of 6%.
- Fix: none needed now. Note it in the header, and inject a correction if a holder whose Max Energy is not a round 10 is ever used.

### RMC-R7 (nit): the Technique's damage is not modelled
- Evidence: `MAvatar_PlayerBoy_30_Maze_Damage` (`OnEnterBattle`, current wave only): `DamageByAttackProperty` on all enemies, 100% ATK
  (SkillMaze param 2 = 1). The kit header already lists it as NOT MODELLED.
- Effect: one 100% ATK hit from a support build on wave 1. Negligible.
- Fix: none needed. If wanted, an attack at battle start, priced like her Basic ATK hit at scaling 1.0 with toughness 0.

### RMC-R8 (minor): test gaps (would a wrong number pass?)
- The team CRIT DMG is tested only as switches (`teamCdBuff`, `memCDValue: 1.5`). No real-kernel test checks that a teammate gets
  0.132 x CD + 0.264 at E3+ (or 0.12 / 0.24 at E0). A kernel teammate-eidolon slip would pass.
- E4's +6% True DMG for a 0-Max-Energy holder is tested only as a switch. E1 is tested only as "greater than 1.5".
- No test pins that a Mem that reaches 100% during its own Baddies! Trouble! acts again at once, i.e. its gauge is 0 after its turn ends.
  The config does this through `ModifyCurrentSkillDelayCost 0` + `SetActionDelay 0`, and the engine gets it only because the turn start
  refills the gauge before the kit acts.
- The light cone's team DMG +16% is tested only as a switch.
- Fix: add real-kernel ratios for the team CRIT DMG (E6, `memCDValue` 2: +52.8% CRIT DMG on a teammate) and E4 (+6% on a teammate with 0
  Max Energy: x1.36 against x1.30), plus the gauge test above and the R2 test.

## Checked and found right

- Every multiplier at E6 with max traces, against the skill tables: Basic 110% (800801 Lv7); Enhanced Basic 132% + 132% (800808 Lv7
  [1.32, 1.32, 0.1]); Ultimate 264% to all from Mem (800803 Lv12 [2.64, 0.4]); Skill heal 66% (800802 / 800809 Lv12); Mem HP 86% + 688,
  SPD 130 with no inheritance (800804 Lv12 [130, 0.86, 10, 688]; AvatarServantConfig 18007 `SpeedInherit 0`); Baddies! Trouble! 4 x 39.6%
  + 99% (1800701 Lv7 [0.396, 4, 0.99]); Support True DMG 30% for 3 turns with a 100% advance (1800707 Lv7 [0.3, 3, 1]); team CRIT DMG
  13.2% + 26.4% (1800703 Lv7); summon +50% (1800705), No... Regrets 25% (1800706); traces B1 [0.3, 0.4], B2 [0.05], B3 [100, 10, 0.02,
  0.2], Epic max 2 (PointSpecial1); eidolons E1 0.1, E2 [8, 1], E4 [0.03, 0.06], E6 FixedCriticalChance 1; E3 / E5 level lists.
- Toughness: Basic 30; Enhanced Basic 30 per enemy split 15 / 15 (`StanceValue` / 2 in both halves); Ultimate 60 to all (`Ultra_Stance` =
  ShowStanceList[1]); bounces 15 each and the AoE 30.
- Energy: Basic 20, Enhanced 30 (via `SPHitRatio`), summoning Skill 30 after the summon (`ModifySPNew` after `TryCreateServant`), healing
  Skill 30 (`SPHitRatio` on `HealHP`), Ultimate +5 after the 40% Charge and before the hit (`Skill03_Phase02_Charge`, triggered first by
  Mem's `Skill03_Phase02`), Mem's skills 10 each (Baddies! Trouble! spreads it as 1/5 per hit, the same total).
- The Talent's Charge: the halo `MAvatar_PlayerBoy_30_Halo_ListenSPChange` on every light-team unit counts positive `_spDelta` only while
  Mem is alive, snaps by adsorption, then adds `floor(TeamAddSP / 10)` % and keeps the remainder (`AQABAQECBRABEQ==`, `AAABAAEBBAMR`); the
  tally is set to 0 in `PlayerBoy_30_TryCreateServant`. All energy in this team reaches `energyGained` (kits, kills, enemy hits).
- 100% Charge: `SetActionDelay 0` (an advance, not an extra turn); in Mem's own turn `ModifyCurrentSkillDelayCost 0` (the engine
  reproduces this: Mem acts again at once). Lemme! Help You! sets Charge to 0 first, advances only a target other than Mem, adds the buff,
  then gives energy. Petite Parable's +5% comes before the hits. E4 listens to `OnListenBeforeSkillUse` on members with servants and `MaxSP
  <= 0`, so Mem's own actions count.
- Epic only after an Ultimate (`OnAfterSkillUse`, `Ultra`, PointSpecial1), max 2, used up by the Enhanced Basic, which needs Mem on the
  field. Rhapsode's Scepter is first wave only; the first-summon +40% removes itself. The Technique's 50% delay is current wave only.
- Mem's Support pricing: True DMG = `Result_FinalDamageBase` x (0.30 + A6 + E4) per hit (`OnAfterHitAll`, `ByBaseDamage`); Fribbels'
  `TRUE_DMG_MODIFIER` is a separate x(1 + m), shown as x1.5 for Archer in the integration test and in the run. E1 copies it to the holder's
  memosprite or memomaster.
- Her Ultimate is Mem's attack (`SkillActualAttacker: Servant`): `dealtBy`, no kill energy, Hero of Triumphant Song triggered.
  `dealtBy` changes no number for other kits.
- Fly Into a Pink Tomorrow: CRIT DMG 24% at S5 is a basic stat (in `stats.critDmg`). The team's +16% (`MEquip_22006_Halo`,
  `AllDamageTypeAddedRatio`, all allies including memosprites) is Fribbels' FullTeam BOOST, an additive DMG%. The +100% on `Skill11` goes
  to "Caster + CasterServant", and the module's injected DMG% for Mem's hit is right; plain Basic ATK unboosted. The team's +16% ending
  when she is downed fits a halo sub-modifier of hers.
- Hero of Triumphant Song: 2-piece ATK 12%. 4-piece SPD +6% (`SpeedAddedRatio`) from Mem's creation to its death; CRIT DMG +30% on the
  attacking hit (`ModifyDamageData` when Mem does not hold `_Sub3`) and then `_Sub3` on Mem and the wearer, `LifeTime` 2 (SkillRelic 123_4
  [0.06, 0.3, 2]).
- Kit option schema: finite domain (member keys), computed default, downed fallback.
