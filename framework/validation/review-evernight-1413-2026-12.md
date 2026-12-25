# Independent review: Evernight (1413) and Evey (memosprite 11413)

Reviewer: fresh agent, 2026-12-11. Read-only review of NouSR branch `kit-evernight` at `970b111` (worktree
`.work/wt-nousr-kit-evernight`), files `src/kits/evernight.ts`, `data/levels/1413.json` (and, for the mutation check, the kit's tests
`src/kits/evernight.test.ts`, `src/kernel/fribbels/evernight.integration.test.ts`).
I formed the reading from the game text and data first (sections "Sources" and "Reading" were written before opening the kit) and did
not read the author's ledger rows, assumptions entries, status file or commit messages. The kit's header was read with the code, after.

Account note: the newest export (2026-12-10T15-43-36) has no Evernight, so no current recommendation or anchor depends on this kit.
Severities below grade the effect on Evernight's own numbers when she is fielded.

## Sources

- Text: `node tools/gamedata/kit-text.mjs 1413` (from `tools/nousr`, `.gamedata-merged`).
- Tables (`.gamedata-merged`): AvatarSkillConfig 1413xx, AvatarServantSkillConfig 11413xx, AvatarServantConfig 11413,
  AvatarRankConfig 141301-141306, AvatarSkillTreeConfig 1413001-1413302, AvatarConfig 1413 SkillList.
- Ability configs (`.gamedata-full/Config/`): `ConfigAbility/Avatar/Avatar_Evernight_00_Ability.json`,
  `ConfigAbility/Servant/Servant_EvernightServant_00_Ability.json`; parameter maps `ConfigCharacter/Avatar/Avatar_Evernight_00_Config.json`
  and `ConfigCharacter/Servant/Servant_EvernightServant_00_Config.json` (`DynamicValues.Floats` ReadInfo). PostfixExpr decoded with the
  opcodes used in earlier reviews (00 push fixed, 01 push dynamic, 02 +, 03 -, 04 *, 05 /, 0x10 call, 0x11 end); dynamic keys named by
  the game's string hash (`gameHash`, `tools/gamedata/stages/interactions.mjs`), e.g. `_Partner_Count_Show` 1934422157, `_Partner_Count`
  -1127599183, `_Evernight_00_Extra_Energy` -1276824278, `Init_Count` -9651508, `SkillRank_Rank06_P1_Ratio` 870904436, and the call in the
  E6 refund is `floor`.
- Fribbels: `vendor/hsr-optimizer/src/lib/conditionals/character/1400/Evernight.ts`; `lib/optimization/rotation/comboStateTransform.ts`
  (which containers run for the primary character).

Numbers (max traces; E0 levels Basic 6, Skill 10, Ultimate 10, Talent 10, memosprite skills 6, memosprite talents 6):
- Basic 141301 Lv6 [0.5] (Lv7 0.55 at E3), SPBase 20, +1 SP, stance [30,0,0].
- Skill 141302 Lv10 [0.24 CD share, 2 turns, 2 Memoria, 0.5 heal, 12 Memoria in Darkest Riddle, 0.1 HP cost], SPBase 30, no `BPNeed`
  (absent, as for Arlan's 100802; 110 of 130 BPSkill rows have `BPNeed` > 0). 141309 (Skill21, the "Evey present" mapping) has the same
  row with param 0 = 0.4 at Lv10, but `Avatar_Evernight_00_Skill21_Phase02` reads every parameter through the Skill02 keys
  (ReadInfo TriggerKey `Skill02`), so 141309's numbers are not used.
- Ultimate 141303 Lv10 [2.0 Evey Max HP, 2 Charges, 0.6 DMG, 0.3 vulnerability], SPNeed 240, SPBase 5, stance [0,90,0].
- Talent 141304 Lv10 [2 Memoria, 0.6 CD, 2 turns, SPD 160, HP 0.5, threshold 16, 0.05 (not read by either ability file)].
- Evey: Skill01 1141301 Lv6 [0.5, 0.1 per 4, 4, +1], SPBase 20, stance [30,0,0], 6 hits split 0.1 x5 + 0.5, each `SPHitRatio` 1;
  Dream 1141307 Lv6 [0.12, 0.06, 16], SPBase 10, stance [90,60,0], `SPHitRatio` 1 on the primary hit only; Solitude 1141303 Lv6
  [0.5 DMG, 3 AggroAddedRatio]; Parting 1141306 [0.1, 0.01, 40]. AvatarServantConfig: SpeedBase 160 (no inherit), HPInherit 0.5, Aggro 125.
- Traces: B1 [0.35 CR, 0.05 HP cost, 0.15 CD, 2 turns]; B2 [1 Memoria at start, 70 energy, 1 Memoria, 5 energy]; B3 [0.05, 0.15, 0.5,
  0.65]. Eidolons: E1 [1.2, 1.25, 1.3, 1.5]; E2 [2 Memoria per gain, 2 Charges, 0.4 CD]; E3 Skill +2 (141302 and 141309), Basic +1,
  memosprite talents +1; E4 [0.25, 0.25]; E5 Ultimate +2, Talent +2, memosprite skills +1; E6 [0.3 refund, 0.2 RES PEN].

## Reading (written before the code)

- Memoria lives on Evernight (`_Partner_Count_Show`) and on Evey (`_Partner_Count`); `MServant_EvernightServant_00_Sync` copies Evey's
  count to hers on every change; a new Evey starts from hers (`Init_Count`). Every gain adds `_Evernight_00_Extra_Energy` (E2: 2).
- Talent (`MAvatar_Evernight_00_HPChange`, on her and on each Evey): any HP decrease that is not a heal and arrives while
  `MDF_Check_isAttack` < 1 gives +2 Memoria and adds `HPChange_Trigger` (CD +60%, 2 turns, to her and Evey). `isAttack` is set only by
  `OnAfterBeingHitAll` after the first HP loss of a received attack and cleared after the attack, so self-inflicted losses (Skill 10%,
  A2 5%, the Dream's 100%) each count, and a received attack counts once. It needs an actual HP decrease (`ByCompareParamValue Less 0`):
  a loss fully absorbed by a shield does not count; `LoseHPByRatio Floor 1` at 1 HP changes nothing and does not count.
- A2: `PointB1_Aura` (her) / `PointB1_Servant` (Evey), `OnBeforeSkillUse` of the owner: that unit loses 5% current HP, both get CD +15%
  for 2 turns; CR +35% (`PointB1_Crit`) on her at start and on each Evey at creation. A4: `OnListenBeforeSkillUse` of her or any entity
  in `ServantEntityList` (all ally servants: the file's own alias `Evernight_00_Servant` has to filter it down to Evey): +1 Memoria,
  +5 energy; wave 1 entry +1 Memoria, +70 energy.
- Per action at E0: Basic +3, Skill +7 (A4 1, A2 2, its 10% 2, +2) or +19 in Darkest Riddle, Ultimate +3, Evey's skill +4 (A4 1, A2 2
  before the hit, +1 after), Dream: A4 1 + A2 2 before the hit (counted in it), then 0, E6 refund floor(0.3 M) + Extra, A2 +1 SP, then
  Evey's 100% loss triggers the Talent (+2 and CD on her) before `TryKill` removes Evey after the action.
- Skill: lose 10% current HP, summon Evey if absent (else heal it 50%), +2 Memoria, A6 count, +12 in Darkest Riddle, energy (AddRatio 1),
  `MAvatar_Evernight_00_Skill02_Buff` (LifeTime 2, `LifeStepMoment ModifierPhase1End`: counts down at the start of her turns): every
  ally memosprite gets `CriticalDamageConvert` = her `CriticalDamageBase` x (0.24 + a runtime value, hash 1271095401, likely an ode
  add-on), refreshed live on her CD changes; plus `CriticalDamageBase` = A6 value snapshotted at the Skill (Memory-path characters alive,
  memosprites excluded).
- Ultimate: `UltraMode` (both +60% DMG, all enemies +30% DMG taken, `EnduranceLogicOnly` on her) and the Charges are added before
  `Avatar_Evernight_00_Skill03_Servant_Damage` (Evey's `Ultra` hit, 200% of Evey's Max HP, stance 90 each), energy 5 x ERR from
  `Skill03_Phase02_Charge`. Charges: `UltraMode_Energy` count += 2 (+2 at E2) (added to the remainder when re-cast); each Dream adds
  `UltraMode_Energy_Cost`, spent `OnListenAfterSkillUse`; at 0, `UltraMode_Energy_0` ends the state at her next `OnListenTurnBegin`.
  The state lasts until the Charges are spent, however many turns that takes.
- 16 Memoria (`Passive_Endurance_Control`): dispel `STAT_CTRL` / `DisableAction` on her, make her CC-immune (`EnduranceLogicOnly`),
  add `MServant_EvernightServant_00_TriggerNormal` to Evey: control skill becomes Dream (Skill11) unless she or Evey is CC'd, and
  `SetActionDelay 0` (or `ModifyCurrentSkillDelayCost -1` inside Evey's own action phase). Evey is always CC-immune
  (`InsertControl` `EnduranceLogicOnly`, text "immune to Crowd Control debuffs"). So once the Dream is readied neither unit can be CC'd.
- Dream: per Memoria held 12% (primary, stance 90) and 6% (others, stance 60) of Evey's Max HP, no cap on Memoria for damage;
  Parting layer = min(M, 40); SPD +10% +1%/layer on her (`SpeedAddedRatio`), removed at her `OnPhase1`; the layer is reset to 0 at each
  Evey creation, so any other disappearance gives 10%.
- E1: `Attacker_BaseDamageMultiRatio` on hits by any ally servant, by alive enemies clamped 1..4. E4: `StanceBreakAddedRatio` 0.25 on
  every ally servant, 0.5 on Evey. E6: RES PEN +20% all allies; refund `floor(M x 0.3) + Extra`.

## Findings

| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |
|---|---|---|---|---|---|---|
| 1 | Skill Point cost of the Skill | 141302 has no `BPNeed` key (Arlan's HP-cost Skill 100802 is the other such row); other Skills carry `BPNeed` 1 | `evernight.ts:428-436` spends none | right (data) | Info | EV-1 as written |
| 2 | Skill order and Memoria | `Skill02_Phase02` / `Skill21_Phase02`: 10% current HP, summon or heal 50%, +2, A6 count, +12 in Darkest Riddle, energy, buff; A2 / A4 before it (OnBefore*) | `evernight.ts:282-295, 428-436`: A2, A4, 10%, heal / summon, +2, +12, +30, buff: +7 / +19 | right | - | EV-2 |
| 3 | Skill buff: CRIT DMG share for memosprites | `Skill02_Buff`: `CriticalDamageConvert` = her `CriticalDamageBase` x (0.24 + runtime value 1271095401), live via `OnAbilityPropertyChange`; all ally servants | Evey: Fribbels' dynamic `skillMemoCdBuff` (her kernel CD minus unconvertible). Teammates: `evernightCombatCD` = `stats.critDmg` + E2 + `modifiers.critDmgBase(me)` (`evernight.ts:404-408`) | right for Evey; teammate path approximate: CD buffs on her that no module records as `critDmgBase` (light cone passives, teammates' buffs) are missed | Low | - |
| 4 | Skill buff duration | LifeTime 2, `LifeStepMoment ModifierPhase1End` (start of her turn) | `tick: 'turnStart'`, 2 turns (`evernight.ts:385`) | right (test catches M4) | - | - |
| 5 | Skill level not followed | Only param 0 (0.12 at Lv1 .. 0.24 Lv10, 0.264 Lv12) scales; Fribbels' fixed 0.24 / 0.264 equal the max levels at E0 / E3+ | `levelsModelled` omits `skill`; run warns below max | right at max traces; matters only for a Skill below Lv10 (E0) / Lv12 (E3+), where the share is over-stated by 0.24 - Lv value (Lv9: 0.225, -6% of that buff). If ever followed, use 141302's row, not 141309's (not read by the game, see Sources) | Info | - |
| 6 | Talent: self-inflicted HP losses count | `HPChange` OnHPChange: decrease, not heal, `isAttack` < 1; `isAttack` only set inside a received attack | `hpLost` with `cause 'consume'` (`evernight.ts:270-273`); party floors consume at 1 HP (`party.ts:462`) so 1 HP gives nothing, as `Floor 1` | right (test catches M1) | - | EV-2 |
| 7 | Talent: received attack absorbed by a shield | Needs an HP decrease (`ByCompareParamValue Less 0`) | `allyHit` with `damage > 0` before shields (`evernight.ts:276-279`); documented NOT MODELLED | wrong (documented): over-counts Memoria and the CD buff with a shielder | Low (Medium with a shield sustain) | - |
| 8 | Talent once per received attack, per target | `isAttack` latch per entity | one `allyHit` per unit per attack, at the hit chance | right | - | - |
| 9 | Dream's own HP loss triggers the Talent | Dream: `_Partner_Count` = 0, E6 refund, A2 SP, `LoseHPByRatio` 1 on Evey (no floor; `SetDieImmediately false`) -> Evey's `HPChange` +2 to her count and CD buff; Evey killed `OnListenAfterAction` | `evernight.ts:358-367`: reset, refund, SP, Charge, `talentTrigger()`, then remove | right (test catches M8) | - | EV-3 as written |
| 10 | Evey's memosprite skill | 0.5 + 0.1 x floor(M/4) of Evey's Max HP, M read at the hit (after A4 +1 and A2's +2), toughness 30, +20 energy (SPHitRatio sums to 1), +1 Memoria after | `evernight.ts:339-346` | right (test catches M2) | - | EV-4 |
| 11 | Dream damage, toughness, energy, SP, E6 | 12% / 6% x M (uncapped), stance 90 / 60, SPBase 10 on the primary hit only, `ModifyTeamBoostPoint` +1 (A2), refund `floor(M x 0.3)` + Extra | AoE 6% x M + single 6% x M on the primary, toughness 60 + 30, +10, +1 SP, `Math.floor` (`evernight.ts:348-368`) | right. The header's "UNVERIFIED rounding, the config's operator is unnamed" can be closed: the call's hash is the game hash of `floor` | Info | - |
| 12 | 16 Memoria: Evey acts at once, next action Dream | `TriggerNormal` OnStack: `SetActionDelay 0`, or `ModifyCurrentSkillDelayCost -1` in Evey's own action | `timeline.advance(evey, 1)` (`evernight.ts:242-247`); the timeline resets the actor's gauge before `takeTurn` (`timeline.ts:446-451`), so an advance during Evey's own action survives it and Evey acts again next, matching the data | right. Test gap: M3 (threshold 17) survives because the tests jump 14 -> 17; add a case that lands on exactly 16 | Low (test) | - |
| 13 | Crowd Control and the Dream | Evey always CC-immune; she is dispelled and CC-immune from 16 Memoria and in Darkest Riddle; so a readied Dream cannot be blocked by CC | `eveyTurn` requires `!isImprisoned(me) && !isImprisoned(evey)` (`evernight.ts:372`). The engine's Monte Carlo `ally-cc` can Imprison memosprites (`battle.ts:1490-1513`), and Evey has 4x aggro, so in `ally-cc` runs Evey loses turns and Dreams are skipped although the game makes both impossible | wrong / missing (immunity documented NOT MODELLED; the gate is active code) | Medium (`ally-cc` Monte Carlo only, e.g. the Decaying Shadow stage) | When a CC-immunity primitive exists: Evey always, Evernight at >= 16 Memoria and in Darkest Riddle, plus the dispel at 16. Until then drop the Imprisonment gate on the Dream and keep the Imprisonment off Evey |
| 14 | Ultimate | `UltraMode` and Charges before Evey's `Ultra` hit (200% of Evey's Max HP, stance 90 each), +5 x ERR, re-cast adds 2 (+2 E2) Charges | `evernight.ts:441-451` | right (test catches M7) | - | EV-5 |
| 15 | A4's energy on her own Ultimate | `OnListenBeforeSkillUse` vs the 240 being paid: order not in the data we read | given after the cost (`ultA4Pending`) | unverified | Info | EV-10 as written |
| 16 | The Ultimate's hit is not an Evey ability use | `Skill03_Servant_Damage` is a `TriggerAbility` on Evey inside her Ultimate, not a skill use | no A2 / A4 for Evey on it | right by reading (unverified) | Info | Fold into EV-2: Ultimate +3 Memoria (not +6) with Evey on the field |
| 17 | Darkest Riddle end | Ends at her turn start once the Charges are 0, however long that takes | `evernight.ts:388-395, 363` | right (test catches M5) | - | - |
| 18 | Evey stats | SPD 160 no inherit, Max HP 50% (HPInherit, live), aggro 125 x (1 + 3), acts at once on summon (BattleCry `SetActionDelay 0`) | `evernight.ts:299-317`; Max HP fixed at summon (documented) | right; Max HP not live (Low; pricing uses Fribbels' Evey HP, so only Evey's survival is affected) | Low | EV-6 |
| 19 | Parting SPD | 10% + 1% x min(M, 40), layer reset at creation, removed at her `OnPhase1` | `evernight.ts:319-328`, `turnStart` removal | right | - | EV-3 |
| 20 | A2 | CR +35% both permanent; acting unit pays 5%; both CD +15% 2 turns | `evernight.ts:282-288`, CR injected when the CD part is off | right (test catches M10) | - | EV-7 |
| 21 | A4 | All ally servants (`ServantEntityList`) and her; start +70 / +1 (wave 1) | `evernight.ts:289-294, 522-525` | right (test catches M9) | - | - |
| 22 | A4 / A2 and ability uses outside actions | `OnListenBeforeSkillUse` sees every ability use | listens to `actionStarted` only | missing for memosprite abilities used outside an action: A4 should also take the integration branch's `AbilityUse` event (other ally memosprites' out-of-turn abilities). Evey has no out-of-turn ability; Evernight's Technique has no entry attack, so `techniqueEntry` needs nothing | Low | - |
| 23 | A6 | Snapshot at the Skill / Technique, Memory characters alive; Fribbels applies it always (mutual container) | injected difference on MEMO hits (`evernight.ts:378-401`); the MEMO filter reaches Evey's ULT \| MEMO hit (P2) | right | - | EV-9 |
| 24 | E1 | x1.5 / 1.3 / 1.25 / 1.2 by alive enemies 1 / 2 / 3 / >= 4, all ally servants | Fribbels `e1FinalDmg`: P3 gives 1.5 / 1.3 / 1.25 / 1.2 / 1.2 at 1-5 enemies on MEMO_SKILL and ULT, Basic x1 | right (Computed) | - | - |
| 25 | E2 | +2 on each gain (separately on the Skill's 2 and 12, on the E6 refund), +2 Charges, CD +40% both | `gainMemoria`, Ultimate, `e2CdBuff`, `combatCritDmg` | right | - | - |
| 26 | E4 Weakness Break Efficiency | `StanceBreakAddedRatio` 0.25 on every ally servant, 0.5 on Evey | The engine scales toughness by the kernel's `stats.breakEfficiency` (`battle.ts:1757`), which is the PRIMARY entity's stat (`fribbelsKernel.ts:175`, Evernight's). Fribbels' own 0.25 + 0.25 for memosprites (precompute and mutual both run for the primary, `comboStateTransform.ts:157-161`) never reaches it; the kit's injection gives Evey's hits 0.25 (P1: 0 / 0 / 0.25). Evey gets 0.25 of its 0.5; teammates' memosprites get nothing | wrong | Low (E4+ only) | - |
| 27 | E6 | RES PEN +20% all allies | `e6ResPen` | right | - | - |
| 28 | Technique | Wave 1: Skill buff (2 turns, A6) and +1 Memoria | `evernight.ts:526-529` | right | - | - |
| 29 | Per-unit Talent switch and the conversion | Talent CD on her and on Evey separately; the conversion reads her CD | `talentMemoCdBuff` follows the dealer; on Evey's hit the switch also moves her CD that feeds the conversion (P4: x1.164 with the conversion on vs x1.150 without) | approximate: when only one of the two holds the Talent buff, Evey's conversion is off by 0.24 x 60% CD | Low | - |
| 30 | Level table `data/levels/1413.json` | Rows, max tree levels and eidolon adds as in Sources (memosprite skills at E5, memosprite talents at E3, 141309 at E3) | same | right. With LevelView giving true in-game levels, `ratio` / `delta` are against the maximum for her eidolon (`levels.ts:180-189`), so E3 / E5 numbers are not double-applied | - | - |
| 31 | Expected-value Memoria at the threshold | Integer gains in game | chance-weighted enemy-hit gains make Memoria fractional; the 16 test runs on the expected value | engine-wide approximation (F15) | Info | - |
| 32 | Dream `TriggerDeathrattle` +10 energy | `OnTriggerDeathrattle` while the Dream's hits resolve; meaning not settled by the data | not modelled | unverified | Info | EV-8 as written |
| 33 | Evey's target | `MAvatar_Evernight_00_ServantTarget` is set only by her Basic ATK; Evey's skill prefers it | battle primary (documented) | approximation | Info | - |
| 34 | HP lost to enemy DoT / non-attack damage | Counts in game (no attack latch) | not modelled (documented) | missing | Info | - |

## Probes and mutations

Probes (Computed; scratch test through the real Fribbels kernel, run with a scratch vitest config rooted at the worktree; nothing in
the repo changed, `git status` shows only the worktree's own untracked status file):
- P1: `stats.breakEfficiency` for 1413 at E0 / E4 with `e4Buffs` / E4 with the kit's injected 0.25: 0 / 0 / 0.25 (finding 26).
- P2: a MEMO-filtered CRIT DMG -50% moves Evey's ULT hit and MEMO_SKILL hit by the same x0.8748 (finding 23).
- P3: E1 ratios at 1-5 enemies as in finding 24.
- P4: finding 29.
- Engine reading for finding 12 (`timeline.ts:446-451`) and 13 (`battle.ts:1490-1513`) is read from code.

Mutations (scratch copy of the kit and its unit tests, imports pointed at the worktree; the worktree file never touched): **10 / 11 caught**.
M1 self-cost Talent dropped: caught (18 failures). M2 per 5 Memoria: caught. M3 Dream threshold 17: **survived**. M4 Skill buff ticks at
turn end: caught. M5 Dream spends no Charge: caught. M6 E6 refund rounded: caught. M7 Darkest Riddle set after the Ultimate's hit:
caught. M8 Dream's Talent trigger dropped: caught. M9 A4 skips teammates' memosprites: caught. M10 A2 cost buffs only the actor:
caught. M11 Evey not advanced on summon: caught. The kit's own tests pass unmodified (42 / 42, unit + integration).

## Summary

Counts: High 0, Medium 1 (13), Low 7 (3, 7, 12 test gap, 18, 22, 26, 29), Info 9 (1, 5, 11, 15, 16, 31, 32, 33, 34); the other
findings are right with no severity. The kit follows the ability configs closely, including the non-obvious parts (self-inflicted HP
losses feeding the Talent, A2 / A4 gains counted in the hit, the Dream's own HP loss, Charges that last until spent).

Fix list for the author / lead (each with a test or an assumptions entry): drop the Imprisonment gate on the Dream and keep Imprisonment
off Evey until a CC-immunity primitive exists (13); give memosprite Break Efficiency a path the engine reads (26: Evey 0.5, other ally
memosprites 0.25); a test landing on exactly 16 Memoria (12); count only HP actually lost for the Talent once shields are in the team (7);
A4 on `AbilityUse` (22); close the "unverified rounding" note (11).

Proposed in-game checks for the test plan (beyond EV-1 to EV-10, which stay as written):
- EV-11 (fold into EV-2): with Evey on the field, cast the Ultimate and read the Memoria counter: +3 (A2 cost +2, A4 +1), not +6
  (no A2 / A4 for Evey's Ultimate hit).
- EV-12 (if an Imprisoning or Freezing enemy is ever fought with her): at 16+ Memoria Evernight shows no CC debuff and Evey still uses
  the Dream; Evey is never Imprisoned.
