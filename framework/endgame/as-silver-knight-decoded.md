# Silver Knight of Virtuous Gallantry (AS 3022/3023 node 3, MonsterConfig 302401304, HardLevel 4): decoded spec

Files (tools/nousr/.gamedata-stages/Config/): `ConfigAbility/Monster/Monster_W2_Argenti_00_Ability_IF.json` (= IF),
`..._IFEX.json` (= IFEX), `Monster_W2_ArgentiTotem_00_Ability_IF.json` (= TOTEM, holds Totem_00/01/02),
`ConfigAI/Monster_W2_Argenti_00_AI_IF.json` (= AI), `ConfigCharacter/Monster/Monster_W2_Argenti_00_Config_IF.json` (= CFG),
`Monster_W2_ArgentiTotem_0{0,1,2}_Config_IF.json`, `ConfigGlobalModifier/GlobalModifier_Common_Specific.json`,
`ExcelOutput/MonsterStatusConfig.json`; `.gamedata/MonsterSkillConfig.json`, `MonsterConfig.json`, `MonsterTemplateConfig.json`.
Params (MonsterSkillConfig 3024013xx): Skill01 [3.6]; Skill02 [3.5, 2.5]; Skill05 [4.5] DR 1.25; Skill11 [0.25, 0.5, 0.7, 0.75] DR 1.5;
Skill12 [0.5, 0.7, 0.75, 1] DR 1.75; Skill13 [0.75, 1, 1.25, 1.25] DR 1.5; Skill14 [10] DR 1.6; Skill15 [1] DR 1.75; Skill09 [] DR 1.5;
Skill16 [0.08]; Skill17 [0.05, 0.1]; Skill10 [3.2, 1] DR 1.25; SkillP02 [0.2]; SkillEX01 [0.5, 1, 1.5]; SkillEX02 [0.05, 0.1, 0.1];
SkillEX04 [0.05, 0.03]; SkillEX05 [40, 20, 4, 0.1]. (DR = MonsterSkillConfig DelayRatio.)

Summons (MonsterConfig CustomValues): SummonID01 = 3021022 The Honored (Totem_01 config), SummonID02 = 3021032 Speartip (Totem_00),
SummonID03 = 3021042 The Shield (Totem_02). Stage stats: Honored HP 844,713 SPD 118.8; Speartip HP 791,918 SPD 132; Shield HP 950,302
SPD 118.8; all Toughness 90 (30 bar), Minion, AI `Monster_Common_SequenceThree_AI` (Skill01 every turn).

## 1. AI (AI file, two nested AIStepper groups per phase, keyed SAIFlag then AIFlag; CFG CustomValues AIFlag 1, SAIFlag 1)
"add OneMore" in a decision = global modifier `OneMore` (LifeTime 1, flag OneMore): the skill is an extra action, the next decision
runs at once in the same turn. Count condition "5 alive" = `ByCompareTargetCount AllDarkTeam AliveOnly >= 5` (boss + 4 statues).

Phase 1 (starts SAIFlag 1; IF Passive01 OnStart `SetActionDelay` SkillP02[0] = **0.2**: first turn after 0.2 gauge, not the
template's InitialDelayRatio 1):
- Lance (SAIFlag 1): AIFlag 1: Skill11 -> 2: Skill14 (always) -> 11: 5 alive ? Skill14 : Skill11 -> 12: Skill01 -> 21: 5 alive ?
  Skill14 : Skill11 -> 22: Skill01 -> 31: [OneMore] Skill16 (Skill01 if only the boss is alive), SAIFlag 2, AIFlag 1.
- Shield (SAIFlag 2): AIFlag 1: [OneMore] Skill12 -> 2: Skill15 -> 11: Skill02 -> 12: Skill05 -> 21: Skill02 -> 22: Skill05 -> 31:
  [OneMore] Skill16 (Skill01 if alone), SAIFlag 1, AIFlag 9 -> (Lance) 9: [OneMore] Skill11 -> 2: Skill14 ...
- Turns, phase 1: T1 Skill11 | T2 Skill14 | T3 Skill14/11 | T4 Skill01 | T5 Skill14/11 | T6 Skill01 | T7 Skill16 + Skill12 + Skill15
  | T8 Skill02 | T9 Skill05 | T10 Skill02 | T11 Skill05 | T12 Skill16 + Skill11 + Skill14 | T13 = AIFlag 11 ... (loop).
Phase 2 (IF Passive02 OnLimboWaitHeal sets AIFlag 1, **SAIFlag 3**; PhaseChange_Insert SetActionDelay 0: acts at once):
- Honored (SAIFlag >= 3): 1: [OneMore] Skill13 -> 2: if NOT holding OneMore: Skill09 (AIFlag 3, AccumulateFlag 1) else Skill01 (AIFlag
  stays 2) -> 3: [OneMore] Skill10 -> 31: [OneMore] Skill16 (Skill01 if alone); SAIFlag 3 -> 2 (else -> 1).
- Phase-2 cycle: Honored -> Shield -> Lance -> Honored ... (Lance's 31 sets SAIFlag 3 in phase 2; Shield's 31 sets 1).
- Reading (IN-GAME CHECK): the follow-up of Skill13 still holds OneMore, so T1 = Skill13 + Skill01, T2 = Skill09, T3 = Skill10 +
  Skill16 + Skill12 + Skill15. (Other reading: T1 = Skill13 + Skill09.)
- Skill17 and IF_TransferEnhance: never used by the AI. Skill21-24 / IF_Skill05: the Skill10 body (see 5).
- Break (IF Passive01 `MMonster_W2_Argenti_00_IF_AIController` OnBeingBreak): AIFlag 1; SAIFlag >= 2 -> 1 (Lance), 1 -> 2 (Shield).
- Turn start, Lance (`_PowerCollecterController` OnPhase1, SAIFlag 1 and AIFlag != 31): if any unit holds Soulfreed, insert
  Skill16_Phase01_Insert = Collect_Power only (no kill).
Phase change (IF Passive02 OnLimboWaitHeal): Argenti_KillAllMonsters (statues: dispel, remove Initiate + Soulfreed, ForceKill: no
death rattles, no rewards), dispel self, phase +1, then PhaseChange_Insert (Monster_ChangePhase, SetActionDelay 0, AIFlag 1).

## 2. Statues
- Template `Argenti_SummonAllMonsters` (IF GlobalTemplates): 4 x SummonMonster `SummonMonsterID` First/Last by side, DelayRatio01..04;
  then Summon01..04 position markers. Callers (random 50/50 between two permutations of the 4 delays):
  Skill11 -> SummonID02 Speartip, delays Skill11[0..3] {0.25, 0.5, 0.7, 0.75}; Skill12 -> SummonID03 Shield, {0.5, 0.7, 0.75, 1};
  Skill13 -> SummonID01 Honored, {0.75, 1, 1.25, 1.25}. Field: 4 statues + boss.
- `Argenti_AddWeaknessToAllSummons` (Skill11, Skill13): SwordBase clears every Weakness; positions 1/3 (Sword01/03): Physical +
  Imaginary, positions 2/4: Fire + Ice; each with RES -0.2 to those Types (so 0% from the base 20%).
- Speartip (Totem_00) turn, Skill01 [1.2, 2.5]: not Soulfreed: every ally once 120% Physical; Soulfreed: every ally 125% + AoE 125%
  (= 250%). Death rattle (killed with HP 0; `_Initiate` OnDeathrattle -> SkillP01_Insert) SkillP01 [0.2, 30, 0.4, 60]: Physical DMG to
  `AllTeammate` (its own side: the boss and the other statues), FormulaType ByMaxHP (read: % of the Speartip's Max HP): 20% and
  Toughness 30 each; Soulfreed: 40% (0.3 + 0.7 splits) and Toughness 60.
- The Shield (Totem_02) turn, Skill01 [0.15, 0.25, 0.5]: Shield on itself = 15% of its Max HP (25% Soulfreed), no lifetime.
  Skill15 (boss, Shield's Retribution): each Shield (position k) taunts the ally at team position k (k 4 = last; random if empty):
  `MCommon_CTRL_Taunt_ArgentiTotem_02_IF` LifeTime -1, RemoveWhenCasterDead ("Can only select %CasterName as the target"), and the Shield
  gets ONLY the taunted ally's Type as Weakness with that RES -20% (`WeaknessChange0N`); also its self-shield. Shield base Weakness: none.
  Death rattle SkillP01 [0.1]: every ALLY gets a Shield of 10% of its own Max HP for 2 turns (stacks onto an existing one).
- The Honored (Totem_01, `Power_Mute`): its turn Skill01: boss gains PowerUpDark (+1 layer) and Wreath (FlowerPower +1, max 4), then
  it removes its Soulfreed and ForceKills itself (no death rattle). Killed by an ally (death rattle): Power_Trigger -> if Soulfreed,
  Soul Enhancement on the allies (see 5).

## 3. Boss rules while statues stand
- Toughness Protection with 4 Speartips: Skill11 adds `MMonster_W2_Argenti_00_IF_Protect`; while AllDarkTeam alive == 5 it holds
  `MMonster__W2_Argenti_00_IF_NoWeakness` (MuteBreak + StackWeakness Protected all Types; DEF +MDF_DefenceAddedRatio, never set = 0).
  The first time the count drops below 5 (any unit's death, an attack leaving a unit at 0 HP, after a skill) both are removed for good
  (Protect removes itself) until the next Skill11. Only Skill11 adds it.
- Untargetable (Medal of Elegance, phase 2): Skill09 adds `Skill09_IF_BOSS_Modifier` only if it has teammates: RemoveEntityFromTeamFormation
  until its next turn start (OnPhase1) or until no teammate is left (OnListenCharacterDie). Text 230240137: "Cannot be selected before
  the next action or before all summons have been defeated."
- DamageSplit (`WMMonster_..._DamageSplit_Boss/_Ohters`, 20% / 80% to the caster): defined, never added: NOT active.
- After a break (`MMonster_W2_Argenti_00_IF_Boss_Enhance`): at the end of the attack that broke it, Argenti_KillAllMonsters (statues
  removed without rewards). Stance states and Skill09 effects are removed OnBeingBreak.
- Steadfast (IFEX EX01: SuperArmorController SkillEX01) also given to every summoned unit of rank >= 4 (none: statues are Minions).

## 4. Stances (IFEX EX02_StateController, OnBeforeSkillUse; values via CFG: -87239671 = SkillEX02[2], 547263190 = [1], 1794227472 = [0])
- Skill11 -> Chivalric Wrath (`EX02_DefendState`): AllDamageReduce **0.10**.
- Skill12 -> Golden Harvest (`EX02_AttackState`): AllDamageTypeAddedRatio **+0.10**, SpeedAddedRatio **+0.05**.
- Skill13 -> Medal of Elegance (`EX02_UltraState`): no stat; removed after its next attack or a break (display of Wreath count).
- Each new stance skill removes the others; Skill16 removes all; OnBeingBreak removes it. The 3-turn counter is display only.

## 5. Soulfreed (IFEX EX_PowerController, IF / TOTEM)
- `MDF_IF_BOSS_AllPowerFlag` (statues marked per PowerAdd): 1 at the start; with EX03 (`ExtraEnhanceController`, HardLevel >= 3, active):
  +3 when phase 2 starts (-> 4 = every statue: "Turn Back the Tide"); the HP <= 50% branches set it to itself (no change).
- PowerAdd (Skill11, Skill12, and Skill14 when Sword_FirstFlag == 0: every Skill14 after the first one following a Skill12/13; the
  flag starts 1): AllPowerFlag times, a random Minion without it (ordered by ActionDelay, highest first, take 1) gets
  `MMonster_W2_Argenti_00_IF_Power` (MDF_LightPowerUp Skill17[0] **0.05**, MDF_DamageAddedRatio Skill17[1] **0.10**: its DMG +10%).
  PowerAddMax (Skill13): every summon gets it.
- A Soulfreed statue defeated by the allies: Soul Enhancement (`EX_PowerUpLight`) on every ally, +1 layer, DMG dealt **+5% per layer**,
  no max layer, RemoveWhenCasterDead (read: lasts until the boss dies; IN-GAME CHECK).
- Collect_Power (Skill16, and the Lance turn-start insert): per Soulfreed statue the boss gains Regain Enhancement (`EX_PowerUpDark`)
  **+8% DMG per layer** (Skill16[0]), removed OnPhase2 (end of its turn), and the statue loses Soulfreed. Skill16 then ForceKills all.
- Wreath: Undeniable Fate (Skill10) = 320% AoE (0.2 + 0.8 splits of Skill10[0]) + 100% x Wreath (Skill21..24: 1..4 extra hit groups
  totalling Skill10[1] x n); Wreath reset after it or on a break.

## 6. Stellar Aegis (IFEX EX04, HardLevel >= 4)
- `EX_EnemyCount` (MDF_ShowValue1 = SkillEX04[0] 0.05, ShowValue2 = SkillEX04[1] 0.03) recomputed on every dark unit's creation / death:
  `_TeamNumber` (hash 585044325) = alive count of the boss's `AllTeammate` (the boss excluded); if >= 1, `EX_EnemyCount_Sub` with
  Layer = _TeamNumber (MaxLayer 5) on AllDarkTeamWithAllDarkTeamUnselectable: AllDamageTypeAddedRatio MDF_DamageAddRatio (= ShowValue2)
  **0.03 x layer** (DMG dealt), AllDamageReduce MDF_TokenDMGRduceRatio (= ShowValue1) **0.05 x layer** (DMG taken).
  Status text 230240139 confirms (+#1 dealt, -#2 received). The audit row B3 has the two numbers swapped.

## 7. Other speed factors
- Skill14 Sweeping Lance: 4 loops x each ally once at Skill14[0]/16 = 62.5% (250% per ally), independent of statue count.
- First turn 0.2 gauge (SkillP02); phase 2 acts at once; every OneMore chain is one turn (AS timer counts actions).
- SoftFrenzy (IFEX EX01) is A1 (main thread).
