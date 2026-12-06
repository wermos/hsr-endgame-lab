# Independent review: inherited kits B (Dan Heng • Permansor Terrae 1414, Sunday 1313, Fu Xuan 1208)

Reviewer: fresh agent, 2026-12-06. Read-only review of `tools/nousr` at commit `2342571` (the kits came from upstream NouSR and had
not had this project's review). Code was judged against the game's text and data and against Fribbels' character files; the code's
comments were checked rather than trusted. Nothing was fixed; `dist/` was not touched; the tree was clean before and after the
mutation runs (`git -C tools/nousr status` empty).

Sources, in order of weight:
1. **Decoded ability configs** (new for these three), datamine 957e082 (game 4.7.0):
   `Config/ConfigAbility/Avatar/Avatar_{DanHengPT_00,Sunday_10,FuXuan_00}_Ability.json` and the matching
   `Config/ConfigCharacter/Avatar/*_Config.json`. Fetch: `node tools/gamedata/fetch.mjs --extra <those 6 paths>` (for this review
   they were downloaded at the same commit into a scratch folder, so `.gamedata-stages/` was not changed). Read with the method of
   `review-finitehsr-2026-12.md` (dynamic-value hashes; names recovered by hashing the strings in the file; `Stance_All` hashes to
   1182064154).
2. Kit text: `node tools/gamedata/kit-text.mjs 1414|1313|1208 .gamedata-merged`; `AvatarSkillConfig` rows (ParamList, ShowStanceList).
3. Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/{1400/PermansorTerrae,1300/Sunday,1200/FuXuan}.ts`,
   `rotation/comboStateTransform.ts` (teammate initialisation order).

Account context (newest export, max traces and ability levels by the project rule): all three are at low eidolons, so the E2+
branches were checked against the text only, not in depth. All three are in current recommendations: DHPT in the MoC node 3 Herta
team (P34) and the Phainon team (P36, AS node 3); Sunday in the Phainon team; Fu Xuan in the Archer team (P26, AS node 1).

Severity: **wrong** (code contradicts text/data), **missing** (the text has it, the code skips it), **unverified** (a reading that
needs a recording), **nit**. Impact is for endgame (MoC / PF / AS).

---

## 1. Dan Heng • Permansor Terrae (1414), `src/kits/danHengPT.ts`

Numbers checked and correct (text Lv6/10 rows, Lv7/12 for E3/E5): energy 135; Basic 100% ATK, +20, +1 SP, 30 toughness; Skill
-1 SP, +30, shield 20% ATK + 400 for 3 turns; Ultimate 300% ATK AoE, 60 toughness, +5, shield 20% + 400; Talent Souldragon SPD 165,
shield 10% + 200; enhanced Follow-Up 80% ATK AoE and Bondmate Additional 80% of the Bondmate's ATK for 2 actions; Sublimity shield
5% + 100 to the lowest-shield ally and 40% Bondmate Additional on the highest-HP enemy (data: `@AllEnemy.SortByHP.Reverse`,
`IncludeLimbo`); Sylvanity 40% start advance (data: wave 1 only), +6 energy and Souldragon +15% per Bondmate attack; shield cap
300% of the Skill's shield at his current ATK (data: `StackShield` `MaxStack` = (ATK x 0.2 + 400) x 3). Moving the Souldragon to a
new Bondmate keeps its gauge (data: `ChangeBattleEventOwner`; a Skill on the current Bondmate neither moves nor recreates it):
the kit's IN-GAME CHECK at `danHengPT.ts:287-291` is **confirmed by the data**. Fribbels' kernel use is right: the Bondmate's
`bondmate` / `sourceAtk` / `e1ResPen` / `e4DmgReduction` / `e6Buffs` switches go only to the Bondmate, his own hits need no
switches (Fribbels has no self-buffs), and the E6 Vulnerability injection for non-Bondmates is consistent with Fribbels' gating.

### Findings

| ID | Sev. | Where | Game text / data | Code | Matters | Suggested fix |
|---|---|---|---|---|---|---|
| DH-1 | **missing** | `danHengPT.ts:64-69`, `:424-427` | Technique: "gains Bondmate ... At the start of the next battle, automatically uses Skill 1 time on the character with Bondmate without consuming any Skill Points." Data (`MAvatar_DanHengPT_00_Maze`): `OnEnterBattle` (priority -55) sets the Skill's SP cost x 0 and queues `TurnInsertAction` of `ControlSkill02`, auto-cast on the ally carrying `StageAbility_MazeCommon_EnterBattle_MarkTeamLeader` (the team leader = the character controlled when the battle starts); the Skill phase then removes the Maze modifier and restores the cost. | Not modelled: the battle starts with no Bondmate; DHPT spends his first turn and 1 SP on the Skill; the Souldragon and the Bondmate's ATK buff start one DHPT turn late. | **High** wherever techniques are on (all current scenarios). Herta MoC node 3 (P34): The Herta's first actions lack +15% of his ATK and the Souldragon's first action (60.6 AV after start, Sylvanity-advanced by every Herta attack) comes a DHPT turn late; the team loses 1 SP and a DHPT turn (Basic: +1 SP, +20 energy). Phainon team (P36): same, plus Coreflame from the free Skill. | See "What a correct Technique model must do" below. |
| DH-2 | **wrong** | `danHengPT.ts:282-285` (`addSummon` owner = DHPT); interacts with `sunday.ts:221-225` | Data: the Souldragon is battle event 11414 created with `SpecifyCaster` = the Skill's target, and `ChangeBattleEventOwner` hands it to each new Bondmate: it is **the Bondmate's** summon ("summons Souldragon **for them**"). Sunday's Skill places the target's servants and battle events right after the target (`SetActionDelayNearTarget` on `GetServantAndDummyCharacter`, and a dedicated preshow `MAvatar_Sunday_10_Skill02_PreshowForLongling`, "Longling" = Souldragon). DHPT's Bondmate modifier also sets the Bondmate's AI tag `HadServant`. | Owner is DHPT, so `battle.summonsOf(bondmate)` is empty: Sunday's Skill on the Bondmate does **not** pull the Souldragon; Sunday's Skill on DHPT **does** (wrong both ways). Pricing is right: Fribbels sets `hasSummons` for the Bondmate (`PermansorTerrae.ts:293-295`, run before Sunday's mutual effects in `comboStateTransform.ts:150-160`), so the Bondmate gets Sunday's +50%. | **Medium-high for the Phainon team** (Sunday Skills Phainon, the Bondmate, almost every turn): each Skill should give an extra Souldragon action (all-ally shields, Sublimity; while enhanced, the 80% ATK AoE Follow-Up + 80% of Phainon's ATK Additional + 40% Sublimity hit, and a Coreflame per PH3). Nothing else on the roster pulls summons. | **[Design · small]** for Smitty's engine: let a summon declare the member it is attached to (e.g. `SummonSpec.attachedTo`, updated on a Bondmate change) and have Sunday advance `summonsAttachedTo(ally)`, or let the kit re-register the summon under the Bondmate. Keep removal on DHPT's knockdown. Pin with a DHPT + Sunday test. |
| DH-3 | **wrong** | `danHengPT.ts:382`, `:227-230` | Data (`Skill03_Phase02`): every Ultimate does `DanHengPT_Passive_Count = Passive_Count + 2` (+2 more at E2; `DanHengPT_Passive_MaxCount` 99) on DHPT, whether or not a Souldragon exists; each enhanced action takes 1 off. | `enhancedLeft = 2` (set, not added), only `if (hasDragon())`, and reset to 0 when the Souldragon is removed. | Low: a second Ultimate before both enhanced actions are used loses actions (Souldragon at 165 SPD, Sylvanity advances: uncommon but possible with energy from Sunday's Ult or E2); an Ultimate before the first Skill (possible only with high start energy) loses its 2 actions. Mutation DH-M5 (`=` to `+=`) **survived**: no test. | `enhancedLeft += ENHANCED_ACTIONS (+E2)` regardless of the Souldragon; keep it while DHPT stands. Add a test of two Ultimates in a row. |
| DH-4 | **wrong** | `danHengPT.ts:351-353`, `:411` | Empyreanity ("increases ATK for the target who has become Bondmate by 15% of DHPT's ATK"). Data: `MAvatar_DanHengPT_00_PassiveModifier` re-applies `PointB1_AddAttackRatio` to the Bondmate on **every change** of DHPT's `AttackDelta` / `AttackAddedRatio`, value 0.15 x (his ATK - his converted ATK), granted as `AttackConvert`; removed when the Bondmate changes. | A snapshot of his ATK when the Skill is used (`sourceAtk = currentAtk`); the kit's own IN-GAME CHECK says "read as a snapshot". The data settles it: **live**. | Low for current teams (nothing buffs DHPT's ATK mid-fight in the Herta or Phainon teams); medium with team ATK buffers (Robin, Bronya) or ATK buffs that expire. | Pass his live `combatStats(me).ATK` (minus converted ATK, which he has none of) as `sourceAtk` on every Bondmate request, as Sunday's kit does for The Beatified's CRIT DMG. Retire the IN-GAME CHECK to the ledger. |
| DH-5 | confirmed (was unverified) | `danHengPT.ts:59-62`, `:111`; test `danHengPT.test.ts:588` | Souldragon Follow-Up toughness. Data: `PassiveSkill01` sets `DanHengPT_Stance_All` = `Stance_All` of the Talent row (`ShowStanceList` [0, **60**, 0]); `BE_InsertAttack_Phase02` deals 4 AoE hits each with that `StanceValue` and `HitSplitRatio` 0.25 = **60 per enemy**. The Ultimate reads `Stance_All` the same way (its row: 60). | 60 (text). Fribbels has `toughnessDmg(10)` = 30 internal. | The kit is right and Fribbels is wrong; NouSR supplies toughness itself, so Fribbels' 30 is never used. Matters for break timing in PF / MoC with Physical-weak enemies (an enhanced Souldragon action breaks like an AoE Ultimate). | Keep 60; replace the IN-GAME CHECK with a ledger row citing the data. The pin of Fribbels' 10 (`danHengPT.integration.test.ts:374`) is fine as a drift alarm. |
| DH-6 | missing (documented) | header `:74`; `selfEnshroudedRecluse.ts` NOT MODELLED | Self-Enshrouded Recluse 2-pc "+10% Shield Effect", 4-pc "+12%". | His shields ignore Shield Effect (22% smaller at 4-pc, and so is the stack cap if the game scales it). | Survival only (HP lost, downs in long AS / MoC fights); also shortens the SER 4-pc +15% CRIT DMG window slightly. Relevant whenever he wears the set (the standard build and Fribbels' preset do). | Pass a Shield Effect multiplier from the set module to the kit's `shieldAmount` (and test whether the cap scales: IN-GAME CHECK DH-IG6). |
| DH-7 | unverified | `danHengPT.ts:310-316` | Sylvanity. Data: the Bondmate's modifier `OnBeforeAttack` (per attack, **before** it): `ModifySPNew` +6 to DHPT and `ReduceActionDelay` 15% on the Souldragon. | Once per action, after it (`actionUsed`), only if an enemy was hit. | Low: differs for an action holding two attacks (twice in game) and for energy read inside the attack (e.g. DHPT reaching 135 mid-attack does not change anything, since the Ultimate window is after the action anyway). | Leave; note "per attack" in the comment. |
| DH-8 | nit | `danHengPT.ts:256-278` | Data order inside an enhanced Souldragon action: dispel, **shields (incl. Sublimity's)**, 4 Follow-Up hits, Bondmate Additional, (Cyrene's extra), Sublimity's Additional. Unenhanced: dispel, shields. | Damage first, then shields. | Only the SER 4-pc CRIT DMG on those hits when an ally had no DHPT shield yet (rare). | Move `shieldAll`/Sublimity before the damage. |
| DH-9 | nit | `danHengPT.ts:265` | The Bondmate Additional multiple is its own Ultimate parameter (index 7, `Skill03_InsertOwnerDamagePercentage`), not the Follow-Up's (index 1). | Uses `s.followUp` (index 1 ratio). | None at max levels (both 0.8 / 0.88); a different level curve would show at lower levels only. | Use `lv.ratio('ult', '141403', 7)`. |
| DH-10 | missing (low) | `danHengPT.ts:211` | Talent / Skill / Ultimate shields go to `@AllLightTeam` (memosprites included, as for Fu Xuan's modifiers); the dispel to `@AllTeamMember`. | Characters only. | Low: no memosprite in his current teams. | Include memosprites when one of his teams has one. |
| DH-11 | missing (low) | `danHengPT.ts:342-344` | Skill target `FriendSelect` (servants forbidden): he can make himself the Bondmate; the Technique does when he is the leader. | Throws. | Low, except as a Technique edge case (DH-1). | Keep the error, but make the Technique option refuse his own key at load. |
| DH-12 | nit | header `:76-84` | Cyrene's "80% of the Bondmate's Shield Effect" (kit: AMBIGUOUS). Data: `SetDynamicValueByShield` on the Bondmate, then `DamageValue` = ratio x that shield: flat damage = 80% (88%) of **the Bondmate's current shield amount**. | Not modelled. | None for the account (no Cyrene). | Resolve the note from the data when Cyrene matters. |

### What a correct Technique model must do (for the agent implementing DH-1)

1. **Who holds Bondmate at battle start:** the team leader at the moment the battle starts (data: the auto-cast target is the ally
   marked `EnterBattle_MarkTeamLeader`; text: Bondmate "transfers to the current active character" when switching). The player
   chooses this, so it is a **kit option** with a finite domain (a team member key; K27), e.g. `technique_bondmate`. A sensible
   default is lineup slot 1 (the leader on entering) with `kit-option-default-used`. DHPT himself is a legal game choice but the kit
   cannot price a self-Bondmate (DH-11): refuse it at load (`exclude_self`) until that is modelled.
2. **The free Skill is the real Skill** (same `Skill02_Phase02`): Bondmate set, Empyreanity ATK (live, DH-4), shields to all allies
   (20% ATK + 400, stacking rules as usual), the Souldragon created with a full gauge (first action at 10000/165 = 60.6 AV unless
   advanced), and **+30 energy** (`ModifySPNew AddRatio 1`, ERR-scaled). **No Skill Point** is spent (cost multiplied by 0), so
   nothing that counts consumed SP may fire. It is not a Bondmate attack (no Sylvanity).
3. **Timing:** it is an inserted action (`TurnInsertAction`) queued during `OnEnterBattle`, so it runs after all battle-start
   effects (Sylvanity's 40% advance, Sunday's Exalted Sweep, Fu Xuan's Technique Matrix are `OnEnterBattle` callbacks) and before
   the first regular turn. In NouSR: run it after every member's `onBattleStart` (not inside DHPT's own, which runs in lineup order
   and could precede a teammate's battle-start buffs on him), e.g. via the timeline's extra-turn queue at AV 0. Its order against
   other inserted battle-start actions (Yao Guang's Technique Skill) and against a leader's technique attack is unknown: IN-GAME CHECK
   DH-IG1. Whether it is logged as an action is a design choice (Yao Guang's is not); it should still reach listeners that react to
   "uses Skill" / "ability on an ally" (equipment), because in game it is a Skill.
4. **Once per battle**, wave 1 only (the Maze modifier removes itself in the Skill), honouring the per-member `technique` switch (K31).
5. **The Daze:** "Dazed enemies will not actively attack" is an overworld effect (10 s on the map). It has **no in-battle effect**
   (MoC / PF / AS enemies do not roam), so nothing is modelled for it; say so in the header instead of "not modelled".

### Proposed IN-GAME CHECKs (DHPT)

- **DH-IG1 Technique.** Any battle (MoC node with techniques). Use DHPT's Technique, switch to the carry (e.g. The Herta), enter the
  battle by walking into the enemy (no attacking technique). Record from the loading screen: SP counter before and after DHPT's
  automatic Skill (unchanged?), whose portrait gets the Bondmate mark, DHPT's energy bar (half + 30 x ERR?), the Souldragon's place
  on the action bar, and whether the Skill happens before or after other battle-start effects (Yao Guang's / Hyacine's Technique if
  fielded).
- **DH-IG2 Souldragon belongs to the Bondmate.** Team with DHPT + Sunday. DHPT Skill on X. Then Sunday Skill on X: record the action
  bar (does the Souldragon jump to right after X?). Next, Sunday Skill on DHPT: does the Souldragon move?
- **DH-IG3 Ultimate stacking.** DHPT Skill on X; build DHPT to 135 energy, Ultimate; before the Souldragon acts, refill him (Sunday's
  Ultimate on DHPT gives at least 40) and Ultimate again. Record the number shown on the Souldragon's action-bar icon (2 or 3/4?)
  and count the enhanced Follow-Ups that follow.
- **DH-IG4 Empyreanity is live.** DHPT Skill on Archer; pause, open Archer's in-battle stats, note ATK. Then a team ATK buff that
  reaches DHPT (Robin's Ultimate), pause again: Archer's ATK should rise by Robin's buff on Archer **plus** 15% of DHPT's ATK gain.
- **DH-IG5 Follow-Up toughness (optional; the data already says 60).** On a Physical-weak enemy, watch the toughness bar: an enhanced
  Souldragon action should take as much as DHPT's Ultimate (twice his Basic ATK).
- **DH-IG6 Shield amount with SER.** Pause after DHPT's first Skill and read an ally's shield value; compare with 0.2 x ATK + 400 and
  with x1.22 (4-pc). Repeat until the cap (four Skills) to see whether the cap scales too.

### Proposed rows for `assumptions.md` (DHPT)

| # | Assumption | Impact | How to check |
|---|---|---|---|
| DH-A1 | Technique free Skill: target = leader (kit option), no SP, +30 energy, after battle-start callbacks, before the first turn | High (techniques on everywhere) | DH-IG1 |
| DH-A2 | The Souldragon is the Bondmate's summon: Sunday's Skill on the Bondmate pulls it (data: `ChangeBattleEventOwner`, Sunday's Longling preshow) | Medium-high (Phainon team) | DH-IG2 |
| DH-A3 | Enhanced Souldragon actions add up across Ultimates (data: `Passive_Count + 2`) | Low | DH-IG3 |
| DH-A4 | Empyreanity follows his live ATK (data: `OnAbilityPropertyChange`) | Low-medium | DH-IG4 |
| DH-A5 | Shields ignore Shield Effect (SER) | Survival only | DH-IG6 |
| DH-A6 | Sylvanity once per Bondmate action, after it (data: per attack, before) | Low | — |

---

## 2. Sunday (1313), `src/kits/sunday.ts`

Numbers checked and correct (Lv6/10): energy 130; Basic 100%, +20, +1 SP, 30 toughness; Skill -1 SP, +30, DMG +30% (+50% more with a
summon) for 2 turns, immediate action except Harmony (data: `SetActionDelay 0` unless Shaman), +1 SP on The Beatified (data:
`ModifyTeamBoostPoint +1` if the target holds `Skill03_Link`); Talent CRIT Rate +20% for 3 turns; Ultimate costs 130, +5, target
regenerates 20% of Max Energy, at least 40 (data: `FixedAddValue`: **not** ERR-scaled, as the kit has it); The Beatified CRIT DMG
30% of his CRIT DMG + 12%, counted down **at the start of his turns** (data: `Link_ForCaster` `LifeStepMoment: ModifierPhase1End`,
LifeTime 3; the kit's IN-GAME CHECK is confirmed), only the latest target, dispelled when he is downed; Exalted Sweep +25 at battle
start (data: `AddValue`, wave 1 only, so ERR-scaled as the kit has it). Fribbels use is right: every switch is per attacker and live,
`teammateCDValue` is his live CRIT DMG, the Skill's `hasSummons` comes from Fribbels' own config (correct for the DHPT Bondmate, see
DH-2), and E1's DEF PEN gating on `skillDmgBuff` matches Fribbels.

### Findings

| ID | Sev. | Where | Game text / data | Code | Matters | Suggested fix |
|---|---|---|---|---|---|---|
| SU-1 | **wrong** | `sunday.ts:221-225` | Same as DH-2: "Enables one designated ally character **and their summon** to immediately take action"; data puts the target's servants and battle events (the Souldragon included) right after the target. | Advances `summonsOf(ally)` + memosprites; DHPT's Souldragon is registered under DHPT, so it is missed for the Bondmate and wrongly pulled for DHPT. | Medium-high (Phainon team). | Fix through DH-2's engine change. |
| SU-2 | unverified | `sunday.ts:144-148`, `:290` | The Beatified reads Sunday's `CriticalDamageBase` live (`OnAbilityPropertyChange`) and grants `CriticalDamageConvert`. Whether teammates' in-combat CRIT DMG buffs on Sunday (SER 4-pc +15% from DHPT's shield, Broken Keel +10%, Fu Xuan's Knowledge at E1) land in `CriticalDamageBase` is not in the data we hold. | `combatStats(me).CD`: every buff the kernel knows on him, re-read at turn starts, after actions and at the Ultimate. | Low-medium: in the Phainon team, SER's +15% on Sunday is +4.5% CRIT DMG on Phainon if the game does not count it. | IN-GAME CHECK SU-IG1; if the game excludes teammate buffs, read his CRIT DMG without teammate states. |
| SU-3 | **wrong** (low) | `sunday.ts:241-254`; test `sunday.test.ts:408` pins the code | Technique ("the first time Sunday uses an ability on an ally target"). Data: in the Ultimate the Technique branch (`MazeBuff_ForCaster`) is **not** gated by "target is not Sunday", so an Ultimate on himself spends the Technique on himself. | Only an Ultimate on another ally spends it; the test asserts a self-Ultimate does not. | Low (a policy rarely opens with a self-Ultimate). | Move `giveTechnique(ally)` out of `if (ally !== me)`; fix the test. |
| SU-4 | nit | `sunday.ts:99-104`, `:278-281` | Data: "has a summon" is a live count of the target's servants and battle events. | A hard-coded copy of Fribbels' summon-declaring characters, used only for the level delta (0 at max levels). Fribbels itself treats DHPT as always having a summon (Souldragon entity), so Sunday's Skill on DHPT is priced with +50% the game would not give (the Souldragon is the Bondmate's). | Very low (Sunday rarely Skills DHPT; delta is 0 at max). | Derive from Fribbels' entity declarations or drop; note the DHPT case. |
| SU-5 | missing (engine-wide) | header `:52` | Haven in Palm dispels 1 debuff from the Skill's target. | Not modelled: allies never carry debuffs in NouSR. | Low-medium on real stages with ally debuffs / CC (an engine-wide gap, also Fu Xuan's Liuren, DHPT's dispel). | Track with the engine's ally-debuff work. |
| SU-6 | nit | `sunday.ts:211` | Skill `FriendSelect`; the ability starts with an empty "target is Sunday" check, so a self-Skill may be possible. | Refuses himself. | None in practice. | Leave. |
| SU-7 | test gap | `sunday.test.ts:368` | Exalted Sweep 25. | Test asserts `>= 25`: mutation 25 -> 20 **survived** (SU-M6). | Test quality. | Pin `25 x his ERR` exactly. |

### Proposed IN-GAME CHECKs (Sunday)

- **SU-IG1 The Beatified's source CRIT DMG.** Phainon team. Pause before Sunday's Ultimate and note Sunday's in-battle CRIT DMG with
  and without a DHPT shield on him (SER 4-pc +15%). Ultimate on Phainon; pause and read Phainon's CRIT DMG gain: is it 30% of
  Sunday's CRIT DMG including the +15% or excluding it (difference 4.5%)?
- **SU-IG2 Technique on a self-Ultimate.** Use Sunday's Technique, enter battle with Sunday's Ultimate available (Sunday's Ultimate on
  himself as his first ability), then Skill an ally: does the ally show the Technique's 50% DMG buff icon?
- DH-IG2 covers the Souldragon pull.

### Proposed rows for `assumptions.md` (Sunday)

| # | Assumption | Impact | How to check |
|---|---|---|---|
| SU-A1 | The Beatified scales on his CRIT DMG including teammates' in-combat buffs on him | Low-medium | SU-IG1 |
| SU-A2 | A self-Ultimate does not spend the Technique (data says it does) | Low | SU-IG2 |
| SU-A3 | Skill DMG (2) and Talent (3) count on the target's turn ends, cast turn not counted (data: default lifetime) | Medium | already covered by `sunday.integration.test.ts:342`; record once |

---

## 3. Fu Xuan (1208), `src/kits/fuXuan.ts`

Numbers checked and correct (Lv6/10): energy 135; Basic 50% Max HP, +20, +1 SP, 30 toughness; Skill -1 SP, +30, Matrix 3 turns,
65% of teammates' DMG before shields (data: `HitDamageSplit` on `@AllTeammateWithUnselectable`, memosprites included); Knowledge Max HP
+6% of her Max HP and CRIT Rate +12% (+30% CRIT DMG at E1); Ultimate 100% Max HP AoE, 60 toughness, +5, +1 HP Restore count (max 2);
Talent 18% less DMG for all allies including herself and allies created later (data: `AllDamageReduce` on `@AllTeamMember`,
`OnListenCharacterCreate`), removed when she falls; HP Restore at 50% or less, 90% of missing HP, not on a killing blow; Taiyi +20 only
when the Matrix is **already** up (data: `ByIsContainModifier ListenLifeTime` checked before the Matrix is re-added: the kit's
IN-GAME CHECK is confirmed); Dunjia heals all other allies 5% Max HP + 133. Knowledge HP = 0.06 x (Max HP - HPConvert) (data:
`JianZhi`), i.e. her Max HP before her own Knowledge, which agrees with DESIGN.md's settled row. Fribbels use is right
(`skillActive` live, `teammateHPValue` = her Max HP before Knowledge, her own Knowledge via Fribbels' conversion; DMG_RED parts are
EHP-only in Fribbels and handled in the party).

### Findings

| ID | Sev. | Where | Game text / data | Code | Matters | Suggested fix |
|---|---|---|---|---|---|---|
| FX-1 | **wrong (likely)** | `fuXuan.ts:210-213`; test `fuXuan.test.ts:176` pins the code | Matrix "for 3 turn(s)". Data: `ListenLifeTime` has **no** `LifeStepMoment` (the default), whereas Sunday's Beatified explicitly sets `ModifierPhase1End` to count at turn start; its `OnPhase2` (turn-end) hook flags the AI to recast when 2 turns are left. Read: counted at **her turn ends**, the cast turn not counted (the engine's default rule for `turnEnd`). | Counted at her turn starts: cast on turn 1, removed at the start of turn 4, so a Skill / Basic / Basic / Skill rotation never gets Taiyi (the test asserts this pattern). With turn-end counting the Matrix is still up on turn 4 (1 left) and the recast gets +20 energy. Coverage between turns is the same either way. | **Medium** for the Archer team: about 20 energy per 3 of her turns (+15%), so her Ultimate (heal, HP Restore count, Dunjia, AoE) comes sooner; the policy may also stop recasting early. Technique Matrix (2 turns, applied at battle entry, outside her turn): up through her 2nd turn instead of gone at its start. | IN-GAME CHECK FX-IG1, then `tick: 'turnEnd'` for both (mutation FX-M5 shows two tests pin the current reading; they would change). |
| FX-2 | **wrong** | `fuXuan.ts:321`; test `fuXuan.test.ts:429` pins the code | Data (`Skill03_Phase02`): after the Ultimate adds the count it checks HP <= 50% and queues HP Restore at once; also checked at battle entry. | A count gained while already at or under 50% waits for her next HP loss. | Low-medium survival (AS bosses' big hits): the game heals right after the Ultimate. | Run the restore check after adding the count. |
| FX-3 | **wrong** | `fuXuan.ts:258-266` | Data (`ExChangeHP`): HP Restore is a `TurnInsertAbility` (priority `AvatarHealSelf`) queued on the HP change; it runs **after the current action** and re-checks HP <= 50% then (if healed above, the count is kept). Aborted while she is CC'd. | Heals inside the `hpLost` event, mid-attack. | Low-medium, optimistic: in a multi-hit or AoE+follow-up enemy action, later hits of the same action land on a healed Fu Xuan; in game a lethal later hit kills her (killing blow: no restore). | Queue the restore to the end of the enemy action (the battle's post-action hook) and re-check the threshold. |
| FX-4 | unverified | header `:58-60`; DESIGN.md row "HP Restore ... Outgoing Healing Boost: No" | Data: HP Restore is `HealHP` with `HealByTargetLostHP`, the same task type as ordinary heals, which normally carries Outgoing Healing Boost. | No OHB. | Low: +10% restore with Warrior Goddess 2-pc / OHB rope. | IN-GAME CHECK FX-IG3. |
| FX-5 | nit | `fuXuan.ts:311-328` | Data: Dunjia's heal comes **before** the Ultimate's damage. | Damage first, then heal. | Low: with Warrior Goddess 4-pc, Gentle Rain (team CRIT DMG +15%) from this heal would already cover her own Ultimate hit in game. | Heal first. |
| FX-6 | nit | `fuXuan.ts:219-223` | Data: Knowledge's HP is computed in `JianZhi` `OnStack`, i.e. when the Matrix is (re)applied. | Also refreshed at each of her turn starts. | Very low (her Max HP rarely changes mid-Matrix). | Snapshot at activation only. |
| FX-7 | missing (engine-wide) | header `:72` | Liuren: allies resist the enemy's CC once per Matrix. | Not modelled: allies are never CC'd in NouSR. | Medium on stages with ally CC (some AS / MoC bosses); engine-wide gap. | With the engine's ally-CC work. |

### Proposed IN-GAME CHECKs (Fu Xuan)

- **FX-IG1 Matrix countdown and Taiyi.** Archer team, any battle, techniques off for Fu Xuan. Her turn 1: Skill (note energy before
  and after: +30 x ERR). Turns 2 and 3: Basic. At the start of turn 4, before acting, pause: is the Matrix still shown (buff icon /
  turn count 1)? Then Skill and note the energy gain: +50 x ERR (Taiyi) or +30 x ERR.
- **FX-IG2 HP Restore after the Ultimate.** Let her HP Restore trigger once (count 0), let enemies take her under 50% again, then use her
  Ultimate: does she heal right after the Ultimate (before anyone else acts)?
- **FX-IG3 HP Restore and Outgoing Healing Boost.** Note her HP and Max HP just before a restore and just after: is the heal 90% of
  missing HP, or 90% x (1 + her OHB)?
- **FX-IG4 HP Restore timing.** Against a multi-hit enemy attack that takes her across 50%: does the heal pop between hits or after
  the attack?

### Proposed rows for `assumptions.md` (Fu Xuan)

| # | Assumption | Impact | How to check |
|---|---|---|---|
| FX-A1 | Matrix counts at her turn starts (data suggests turn ends, cast turn not counted) | Medium (Taiyi energy) | FX-IG1 |
| FX-A2 | HP Restore heals instantly mid-attack; a count gained under 50% waits (data: inserted after the action; checked right after the Ultimate) | Low-medium (survival) | FX-IG2, FX-IG4 |
| FX-A3 | HP Restore without Outgoing Healing Boost | Low | FX-IG3 |

---

## Hard-coded numbers and NOT MODELLED lists

- Every constant in the three kits traces to the kit text or a table row, except: the Fribbels summon list in `sunday.ts:104` (a copy
  of Fribbels, SU-4) and `RESTORE_START 1` / `RESTORE_MAX 2` (text: "1 trigger count by default ... a maximum of 2"). No unsourced number.
- NOT MODELLED, judged: DHPT Technique (**high**, DH-1); SER Shield Effect (survival, DH-6); dispel / Haven in Palm / Liuren (engine has
  no ally debuffs or CC: low now, medium on real CC stages); DHPT self-Bondmate (low); Cyrene's extra (none for the account); Fu Xuan's
  memosprite Knowledge (none in her team); Fu Xuan's Technique Barrier and entry Attack (low: the Attack's damage only); HP Restore OHB
  (low, FX-4); Sunday's static "has a summon" (very low).

## Tests: do they pin the game?

The kit tests pin text numbers with a fake kernel (shield 0.2 x 3000 + 400 = 1000, 80% Follow-Up, 60 toughness, 40-energy floor,
6-energy Sylvanity, 65% split, 50% HP line), and the integration tests compare with Fribbels. Where a test pins a reading the data
contradicts (FX-1 `fuXuan.test.ts:176`, FX-2 `:429`, SU-3 `sunday.test.ts:408`), it restates the code. Mutations (`npx vitest run
src/kits/<file>.test.ts`, file restored byte for byte after each, tree clean afterwards):

| Mutation | Result |
|---|---|
| DH-M1 Follow-Up toughness 60 -> 30 | killed |
| DH-M2 Sylvanity energy 6 -> 5 | killed |
| DH-M3 shield cap 300% -> 400% | killed |
| DH-M4 Sublimity Additional 40% -> 50% | killed |
| DH-M5 Ultimate enhancement `=` -> `+=` | **survived** (no test of two Ultimates; DH-3) |
| DH-M6 Empyreanity source ATK -> 0 | killed |
| SU-M1 Rest Day's Longing 40 -> 30 | killed |
| SU-M2 The Beatified counted at turn end | killed |
| SU-M3 no SP refund on The Beatified | killed |
| SU-M4 Harmony target advanced too | killed |
| SU-M5 Ultimate energy ERR-scaled | killed |
| SU-M6 Exalted Sweep 25 -> 20 | **survived** (`>= 25` assertion; SU-7) |
| FX-M1 Taiyi without the Matrix | killed |
| FX-M2 HP Restore line 50% -> 60% | killed |
| FX-M3 Matrix share 65% -> 60% | killed |
| FX-M4 Knowledge from Max HP including her own Knowledge | killed |
| FX-M5 Matrix counted at turn end | killed (by the tests that pin the reading FX-1 questions) |
| FX-M6 Technique Matrix 2 -> 3 turns | killed |

16 of 18 killed. Missing tests: two DHPT Ultimates in a row (DH-3), Sunday's Skill pulling the Bondmate's Souldragon (DH-2), the
exact Exalted Sweep amount (SU-7), Fu Xuan's restore right after the Ultimate (FX-2, once fixed).
