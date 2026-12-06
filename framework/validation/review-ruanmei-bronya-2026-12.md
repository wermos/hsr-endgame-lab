# Independent review: Ruan Mei (1303) and Bronya (1101), 2026-12-06

Reviewer: a fresh agent, read-only, judging the code (NouSR `hsr-framework` at aca2a57) against the game only.
Account: Ruan Mei E0, Past and Future S5; Bronya E3, But the Battle Isn't Over S1; max traces and ability levels; ability_version 0.

Sources read:
- Game text: `framework/kit-text-1303.txt`, `kit-text-1101.txt`; `node tools/gamedata/lc-text.mjs 23003 | 21025 | --set 111`.
- Ability configs: `.gamedata-stages/Config/ConfigAbility/Avatar/Avatar_RuanMei_00_Ability.json`, `Avatar_Bronya_00_Ability.json`;
  light cone / relic abilities fetched for this review with
  `node tools/gamedata/fetch.mjs --extra Config/ConfigAbility/Equip/EquipmemtAbility.json Config/ConfigAbility/Equip/RelicAbility.json`
  (`Ability23003`, `Ability21025`, `Ability51111`). Tables: `AvatarSkillConfig`, `EquipmentSkillConfig`, `RelicSetSkillConfig`, `AvatarConfigEnhanced`.
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1300/RuanMei.ts`, `1100/Bronya.ts`, `lightcone/5star/ButTheBattleIsntOver.ts`,
  `sets/relics/ThiefOfShootingMeteor.ts`, `src/data/game_data.json`.
- Code: `src/kits/ruanMei.ts`, `src/kits/bronya.ts`, `src/equipment/{butTheBattleIsntOver,pastAndFuture,thiefOfShootingMeteor}.ts`,
  the recovery-hold hook in `src/battle/enemies.ts` (`addRecoveryHold`, `recover`, `takeTurn`) and `src/engine/events.ts`; engine semantics in
  `src/engine/{timeline,modifiers}.ts`, `src/battle/battle.ts`.
- The five related test files pass (`npx vitest run` on ruanMei / bronya / recoveryHold / ruanMeiBronyaEquipment / pastAndFuture: 59 tests).

Counts: **0 blocker, 1 major, 3 minor, 7 nit.**

---

## Findings

### EQ-1 (major): Past and Future / But the Battle Isn't Over give their DMG boost at the wearer's Skill end to the top-of-order teammate, not at the next ally's turn start
- Code: `src/equipment/butTheBattleIsntOver.ts` (the `actionUsed` -> `pending` -> `turnStart` handlers), same pattern in
  `src/equipment/pastAndFuture.ts` (pre-existing, Sunday's cone; now this account's Ruan Mei cone).
- Game evidence: `Ability23003` and `Ability21025`, modifier `MEquip_*_Main`: `OnAfterSkillUse` + `ByCurrentSkillType Skill` ->
  `Retarget AllTeammate` with `ByIsTopActionDelayTarget` (excluding `ModifierOwnerEntity`, the wearer), `MaxNumber 1` -> `AddModifier MEquip_*_Sub`
  with `LifeTime` = param index 1/2 (= 1). The boost is put on immediately, on whichever teammate is first in the action order at that moment,
  and counts down at that holder's turn end.
- What the code does: marks it pending and puts it on at the next `turnStart` of an ally character (with `countApplicationTurn: true`).
- Why it matters: for Bronya the Skill's target is at 0 AV after `SetActionDelay 0`, so it is the top-of-order teammate and gets the 30% at
  once; an Ultimate that target casts in the window after Bronya's turn and before its own turn starts gets the 30% in game but not here
  (the existing IN-GAME CHECK in pastAndFuture.ts reads it the other way; the config settles it). DPS Ultimates cast right after a Bronya
  Skill are a common pattern, so this under-prices a large hit. Same for Past and Future's 32% after a Ruan Mei Skill. Recipient choice can
  also differ when the order changes between the Skill and the next ally turn.
- Fix: in the wearer's `actionUsed` (kind 'skill'), pick the ally (excluding the wearer) first in `timeline.order()` and apply the modifier
  there and then, `{ turns: 1, tick: 'turnEnd' }` (default `countApplicationTurn` false; the holder's turn is never in progress at the wearer's
  Skill). Drop `pending`. Leave an IN-GAME CHECK only for whether `AllTeammate` can pick a memosprite (the code keeps characters only).
  Update the IN-GAME CHECK lines in both files and `docs/in-game-checks.md`; rerun the P&F scenarios (Sunday teams move too).

### RM-1 (minor): the Talent's SPD also goes to memosprites / summons created later
- Code: `src/kits/ruanMei.ts` `setSpd` (only `battle.members`, at `onBattleStart`); IN-GAME CHECK line "The Talent's SPD goes to the
  other characters, not to memosprites".
- Game evidence: `Avatar_RuanMei_PassiveSkill01`, modifier `MAvatar_RuanMei_Passive`: `OnStack` -> `AddModifier AllTeammate
  MAvatar_RuanMei_Passive_SpeedUp`, and `OnListenCharacterCreate` with `ByTargetTeam TeamLight` -> the same `SpeedUp` on the created entity.
  A memosprite summoned during the battle is created on the light team, so it gets +10% SPD.
- Why it matters: any memosprite on the timeline with its own SPD acts more often in game than here (only when Ruan Mei is fielded with a
  memosprite character; major for such a team). Also: an ally revived after being downed does not get the SPD back (`setSpd` runs once).
- Fix: also apply `SPD_MODIFIER` to memosprites on the timeline at battle start and when one is added (the engine's memosprite-added /
  `unitAdded` event, owner on the party), and to a revived character; flip the IN-GAME CHECK to a config citation.

### RM-2 (minor): a Rebloom whose break is ended by a mechanic stays on the enemy and delays it at a later break
- Code: `src/kits/ruanMei.ts` NOT MODELLED item "A Rebloom enemy whose break a mechanic ends"; `toughnessRecovered` handler only clears `blocked`.
- Game evidence: `MAvatar_RuanMei_PassiveArea_Enemy` `OnEndBreak`: `TurnInsertAbility Avatar_RuanMei_TriggerImprintEffect` (the Rebloom
  Break DMG), `RemoveModifier MAvatar_RuanMei_PassiveArea_EnemyCD`, `RemoveSelfModifier`. The delay value `MDF_BreakAttackToDelay` is only set
  in the `OnCustomEvent` (break-extend) path, so a break end gives the DMG and consumes Rebloom without a delay.
- Why it matters: today `Enemies.resetToughness` -> `recover` emits `toughnessRecovered`, which unblocks the enemy, but `rebloom` keeps it;
  the next break of that enemy then gets a hold and a delay even if the Zone ended long ago (over-credit), and the DMG at the break end is missing
  (under-credit). Affects boss phase changes that reset toughness.
- Fix: in the `toughnessRecovered` listener, if `rebloom.has(enemy)` and she is alive: `dealBreak(enemy, s.rebloomBreak, THANATOPLUM_BREAK)`
  and delete it (a normal turn-start recovery only happens when no hold fired, so this path is only the mechanic one). Test with a
  `resetToughness` on a Rebloom enemy.

### BR-1 (minor): the Ultimate's CRIT DMG snapshot reads her in-battle CRIT DMG; the config reads `CriticalDamageBase`
- Code: `src/kits/bronya.ts` ultimate `snapshotCd = battle.combatStats(me).CD`; IN-GAME CHECK "reads her in-battle CRIT DMG at the cast".
- Game evidence: `Bronya_00_Skill03_Phase02`: `SetDynamicValueByProperty MDF_CriticalDamageBase ReadTarget Caster Value CriticalDamageBase`,
  then `x 0.168 + 0.216` into `MAvatar_Bronya_00_Ultra_PowerUp` (`CriticalDamageConvert`). The `...Base` property is the sheet part (base,
  traces, light cone, relics); in-battle buffs stack on other properties (compare Ruan Mei's Rebloom, which reads the total `BreakDamageAddedRatio`).
- Why it matters: a teammate's CRIT DMG buff on Bronya at the cast (Broken Keel worn by an ally, a Sparkle/Sunday-type buff) inflates every
  holder's CRIT DMG by 16.8% of it. Small (Broken Keel: +1.7% CRIT DMG to the team) but the data says otherwise than the code.
- Fix: snapshot her CRIT DMG without in-battle buffs (her own stats sheet: character + traces + light cone + relics + always-on set parts), keep
  the IN-GAME CHECK for what exactly `CriticalDamageBase` holds (relic set 2-pc CRIT DMG counts as Base).

### RM-3 (nit): Rebloom on random-target hits uses a 50% hit-chance threshold
- Code: `REBLOOM_MIN_CHANCE` in `src/kits/ruanMei.ts`. Config: `Retarget ParamEntityAttackTargetList` (every enemy the attack hit). It is a
  documented expected-value approximation; for a bounce attack the true chance an enemy was hit is 1 - (1 - 1/M)^N. Fine as long as it stays
  listed in DESIGN.md "Known approximations".

### RM-4 (nit): Candle Lights' self-cancellation uses the last-read Break Effect while Fribbels uses the current one
- Code: `ownInjected` (`candleLightsDmg(be)`) vs Fribbels `finalizeCalculations` (kernel BE now). If her BE moved since the last read (a
  teammate's BE buff given in between), the cancelled step can differ by 6%, only on her own Basic, only without Overtone. Fix if cheap: read
  `be` inside the action before her attack.

### RM-5 (nit): the recovery hook keeps a stale `held` entry if the hold's own Break DMG defeats the enemy
- Code: `Enemies.recover` (`src/battle/enemies.ts`): `rule(enemy)` (Ruan Mei deals Rebloom DMG inside it) then `this.held.set(enemy, gauge)`
  even if the enemy was defeated in the rule (the defeat path already ran `held.delete`). Harmless today (no turn follows; revive clears it)
  but `isHeld` returns true for a dead enemy. Fix: `if (!this.has(enemy)) return` after the rule.
- Otherwise the hook is behaviour-neutral for everyone else: with no rule registered `recover(…, true)` is the old path; `held` is only set by a
  rule; `takeTurn` checks `held` before Freeze; the only other `enemyTurnSkipped` listener (Phainon's Soulscorch) treats a held turn as no
  enemy action, which matches the game. Config support for the hook's reading: `OnCustomEvent` does `ModifyCurrentSkillDelayCost -1` and
  `TriggerImprintEffect` does `ModifyActionDelay AddNormalizedValue MDF_BreakAttackToDelay` (= 0.2 x total BE + 0.1, read at the trigger):
  the next turn after that share of a gauge from 0, as coded. `OnListenTurnEnd` (removal after the trigger) implies the held turn has a turn end.

### BR-2 (nit): Bronya's own Ultimate CRIT DMG uses Fribbels' live conversion, not the snapshot
- Code: `attackerState` gives `ultBuff` only (Fribbels' `BronyaCdConditional` converts her live CRIT DMG). The game snapshots (BR-1). Her own
  damage is one Basic ATK per turn: negligible. Note it in the header; no change needed.

### BR-3 (nit): documented gaps that stage content can expose
- The Skill's debuff dispel (`DispelStatus Numbers 1 Order LastAdded`) and Battlefield's DEF on the party are NOT MODELLED (listed). A stage
  whose enemies debuff allies (DEF down, Entanglement-type control on allies) would make the dispel matter; keep it on the new-reset checklist.

### EQ-2 (nit): But the Battle Isn't Over's Skill Point counter counts only ally-targeted Ultimates
- Config: `MEquip_23003_TriggerCD` is removed by the next Ultimate of any kind (`OnBeforeSkillUse`/`OnAfterSkillUse` `SkillType Ultra`), only
  the SP needs an ally target. Same 1st/3rd/5th result for Bronya (every Ultimate is on allies). Only matters for a wearer with a damaging Ultimate.
  The 1st, 3rd, 5th reading itself is confirmed by the config (no CD -> SP + CD; next Ultimate clears the CD).

### EQ-3 (nit): Thief of Shooting Meteor credits a memosprite's break to the owner's 4-piece
- Config: `Ability51111` `OnTriggerBreak` on the wearer -> `ModifySPNew AddValue 3` (not fixed, so ERR-scaled: the IN-GAME CHECK holds).
  Whether a memosprite's break fires the owner's `OnTriggerBreak` is not shown; irrelevant for Ruan Mei. Leave as IN-GAME CHECK.

---

## Checked and correct (no finding)

Ruan Mei (E0: Basic Lv6, Skill Lv10, Ult Lv10, Talent Lv10; `AvatarSkillConfig` params):
- Basic 100% ATK, 20 energy, +1 SP, toughness 30; Skill 30 energy, -1 SP; Ultimate cost 130, +5 energy (`SPBase 5`); Talent no energy.
- Overtone +32% DMG / +50% Break Efficiency, 3 turns ticking at her turn start (`RuanMei_Skill02_Area` `LifeStepMoment ModifierPhase1End`);
  Fribbels `skillOvertoneBuff` (BOOST + BREAK_EFFICIENCY_BOOST, FullTeam); the battle multiplies toughness by 1 + breakEfficiency.
- Candle Lights: live (`OnAbilityPropertyChange BreakDamageAddedRatio`), floor((BE - 120%)/10%) x 6%, cap 36%, part of `RuanMei_Skill02_DamageUp`
  (only with Overtone): teammates via `teamDmgBuff`, her own via Fribbels' finalize minus the injected cancel when Overtone is down. No double count.
- Zone: RES PEN 25%, 2 turns at her turn start; Rebloom put on every attack target (`OnListenAfterAttack`, attacker on the light team incl.
  memosprites), `EnemyCD` given together with it at application and removed at `OnEndBreak` (= `blocked` until `toughnessRecovered`), no
  lifetime, `RemoveWhenCasterDead`. Rebloom DMG 50% of her Ice Break DMG with the toughness factor ((MaxStance/30 + 2)/4 in the config).
- Talent: SPD +10% to teammates (not her: `AllTeammate`), Break DMG 120% on any light-team break incl. her own, mechanic breaks excluded.
  Kernel SPD (`teamSpdBuff`) vs timeline modifier: same convention as Robin / Sparkle / Hyacine (timeline from base SPD + modifiers), no double count.
- Traces: team BE +20% (`teamBEBuff`, FullTeam, removed at her death), Days Wane 5 energy at turn start (`OnPhase1 ModifySPNew AddValue`, ERR-scaled),
  stat traces via Fribbels. E1 via Fribbels `ultFieldActive`; E2+ refused. Technique: free Skill at battle start with its energy and Overtone.
- No buffed version exists (`AvatarConfigEnhanced` has no 1303 / 1101 row).

Bronya (E3: Basic Lv6, Skill Lv10, Ult Lv12, Talent Lv12):
- Basic 100% ATK, 20 energy, +1 SP, toughness 30, CRIT Rate 100% (config `ModifyDamageData Attacker_CriticalChance 1` on Normal; Fribbels CR +100% on BASIC).
- Talent 33% advance after the Basic (`ReduceNextActionDelay` after the hit; the engine's advance during her own action shortens her next turn).
- Skill: 30 energy, -1 SP, DMG +66% lifetime 1 (default step: covers the target's next turn, or her next turn on herself), `SetActionDelay 0`
  for another ally only; Fribbels `skillBuff` SingleTarget given only to the holder.
- E1: `ByRandomChance 0.5` unless `MAvatar_Bronya_Rank01_CoolDown`, CD lifetime 1 from the trigger: the expected-value chain (steady 1/3 SP) is exact.
- E2: `OnAfterSkillUse` of the target (any ability) -> SPD +30% lifetime 1; on herself right after the Skill. Matches.
- Ultimate: cost 120, +5 energy, ATK +59.4%, CRIT DMG 16.8% x CD + 21.6%, 2 turns, `LifeStepImmediately: true` (= `countApplicationTurn: true`),
  `ReplaceByCaster`; teammates via `ultBuff` + `teammateCDValue`, no double count with her own `ultBuff`.
- Traces: Battlefield DEF +20% 2 turns at battle start, Military Might +10% DMG while on field (removed on her `OnDestroy`); Technique ATK +15%
  2 turns, first wave only (`ByCompareWaveCount 1`). E4+ refused.

Equipment:
- But the Battle Isn't Over S1: ERR +10% (`SPRatioBase` in Fribbels' game_data), DMG +30% value from Fribbels by superimposition, SP on the
  1st/3rd/5th ally-targeted Ultimate (see EQ-1 for the DMG part's timing).
- Past and Future S5: 32% (Fribbels value); timing per EQ-1.
- Thief of Shooting Meteor: 2-pc / 4-pc BE +16% each from Fribbels (`BreakDamageAddedRatioBase`), 3 energy per break by the wearer.
