# Phainon kit for NouSR — design notes

Sources: game text (`tools/nousr/.gamedata`, datamine 957e082, 4.7.0; dump in `kit-text-1408.txt`), Fribbels
`conditionals/character/1400/Phainon.ts`, and the account's own recording (2026-12-04, MoC-style stage with the
"Aha's Big Help" special mechanic; team Phainon E1 / Sunday / Sparkle / DHPT).

## What the recording settled

| Question | Answer (evidence) |
|---|---|
| How long is the transformation? | **One countdown at `ratio × Phainon's base SPD (94)`**, the 8 extra turns spaced evenly inside it (1/8 each; **corrected 2026-12-06 from the ability config: the first at once, then every 1/7, the final hit at 7/7**, see "Timing from the ability config" below). E0 ratio 60% → 177 AV; E1 66% → 161 AV (+1.5% per kill, max 84%). Recording: cycle counter 44 → 43 exactly once between the Ult (~1:02) and the final hit (2:22); ~6–7 Khaslana entries queued before one cycle marker; Fandom/guides describe the same "8 extra turns, each 1/8 of the duration". SPD substats do **not** shorten it (base SPD only). **Superseded 2026-12-08 (user decision, review PH-H):** "base SPD" is Phainon's `BaseSpeed` property, 94 + Thus Burns the Dawn's `AbilityProperty BaseSpeed` 12 = 106 when he wears it (the account's Phainon does, S1): E1 0.66 × 106 = 69.96 SPD → 142.9 AV; E0 157.2 AV; 161 / 177 AV only without the light cone. The recording's single cycle boundary fits both. |
| Do teammates leave? (except the Souldragon when Phainon is its Bondmate) | Yes, they are off the timeline; enemies keep acting (Adjudicate, Subdue, Revert Yin and Yang + Extra Action, Hemotort Whip seen during the transformation). |
| Does Khaslana keep buffs? | **Yes, all of them** (24 buffs on the details screen at 1:10–1:20): The Beatified CRIT DMG +90.2% (Sunday), Cipher + Nocturne ATK +45% (Sparkle), Hymn ×3, Sacerdos' Relived Ordeal ×2, Benison of Paper and Rites +80%, Lushaka ×3, Self-Enshrouded Recluse, DHPT shield + The Sorrowing Body CR +20%, Bide in Flames +45%, Pyric Corpus CD +30%, E1 CD +50%, Wavestrider ATK +48%, Arcadia +36%, Divine Vessel ATK +80% / HP +270%. FiniteHSR's buff-less Khaslana is wrong. |
| Buff durations during the transformation | IN-GAME CHECK: durations shown (e.g. Wavestrider "1 turn remaining", E1 "3 turns") — whether they count down on Khaslana's extra turns. |

Damage seen (for later checks against Fribbels): Creation: Bloodthorn Ferry 84,267 main / 28,089 adjacent (1:48);
Stardeath Verdict action totals 1,393,223 (1:26) and 1,460,637 (2:06); final hit 1,078,624 CRIT (2:22).

## Model

- Ult (12 Coreflame): suspend all allies (`Timeline.suspend`), add a countdown unit with SPD `ratio × 94`, gauge full;
  queue Khaslana's 8 extra turns at `k/8` of its duration. Enemies keep their gauges.
  **Superseded 2026-12-06 (ledger 61):** the 8 turns fall at `k/7` for k = 0..7 (the first at once, the final hit at the
- **2026-12-07 (ledger 93, from the recordings and `MAvatar_Phainon_00_Ultra_ActionBarManager`):** the transformation sends away the teammates and *their battle events* (`.WithBattleEvent`), not Phainon's own. Dan Heng PT's Souldragon is the Bondmate's battle event, so with Phainon as the Bondmate it keeps acting during the transformation with its gauge running: about 3 actions per transformation, shielding Khaslana, advanced 15% by each Khaslana attack (Sylvanity). With another Bondmate it departs with that teammate (PH-D).
- **E1 kills during the transformation** speed up the running countdown at once (`M_Phainon_00_Rank01` rewrites every live countdown event's `BaseSpeed`: ratio = 66% + 1.5% per kill). Only kills with a killer count (PH-E). The 84% cap is the text's; the config has none (PH-C).
  full countdown); the kit runs one countdown unit at `7 × ratio × 94` advanced 100% when it appears. Total length unchanged.
- **2026-12-08 (review `validation/review-phainon-1408-2026-12-08.md`; NouSR branch phainon-106):** the countdown runs at
  `7 × ratio × BaseSpeed` with BaseSpeed read from the member's base SPD (character + light cone `BaseSpeed`, Fribbels' `baseSPD`),
  106 with Thus Burns the Dawn (PH-H, user decision). Khaslana's split hits (final hit, Stardeath's 450%) deal 60 / n toughness per
  enemy (`HitSplitRatio` 1 / targets) and the Counter's 4 bounces 30 each (PH-F); advances on him while transformed go to the next
  countdown event and delays are lost (PH-R8: Eagle of Twilight Line's 25% on the Ultimate is lost); Bide in Flames' +45% is
  injected (Fribbels only applied it with an Abundance / Preservation / Hyacine teammate, PH-R11); the Technique's 25 energy is fixed
  (PH-R10).
- Last extra turn: final hit 960% (1056% at Lv12) ATK split over all enemies, then resume allies; +15% SPD to all for 1
  turn; +3 Coreflame (A2) and overflow; Shine with Valor +50% ATK (stacks 2).
- Each extra turn: Creation: Bloodthorn Ferry (+2 Scourge, 250%/75% blast), Calamity: Soulscorch Edict (+Scourge per
  enemy, forces all enemies to act, Counter), or Foundation: Stardeath Verdict (consume up to 4 Scourge, 4 × 45% per
  Scourge bounce + 450% AoE at 4). Policy-driven, Fribbels prices each hit.
- Coreflame: +2 Skill, +1 when targeted by any ability (ally or enemy), +1 on ally energy regen (A4), +1 at battle
  start (A2; E6 +6), cap 12 + 3 overflow.

## Timing from the ability config (2026-12-06, ledger 61)

Decoded from `Avatar_Phainon_00_Skill03_Phase02` and `Avatar_Phainon_00_Skill03_BattleEvent` (`node tools/gamedata/fetch.mjs --extra
Config/ConfigAbility/Avatar/Avatar_Phainon_00_Ability.json`, datamine 957e082; `validation/review-finitehsr-2026-12.md` section 3):

- The Ultimate creates `BE_Count` = `Skill03[3]` = 8 battle events (EventID 11408) in one loop, each with base SPD
  `BE_Speed` = `CDF_SpeedConvertRatio` (0.6; E1 0.66 + 0.015 per kill, max 0.84) × Phainon's `BaseSpeed` property (94;
  **2026-12-08:** 106 with Thus Burns the Dawn, whose +12 is an `AbilityProperty BaseSpeed`, PH-H).
- Each event sets its own delay: `SetActionDelay NormalizedValue = BE_Index / max(1, BE_Count − 1)`. The review read the
  hash 696029444 in this formula as an unknown term X; it is the string hash of `max`, the function that opcode 0x10 calls
  (the same pattern is `HP / max(1, MaxHP)` in the Voracity configs). So event k acts at k/7 of the countdown: event 0 at
  once, event 7 (`BE_Index >= BE_Count − 1`) at the full countdown (161 AV at E1, 177 AV at E0 at BaseSpeed 94; 142.9 / 157.2 AV
  at 106, with the light cone: 2026-12-08).
- Events 0–6 insert an action for Phainon (`TurnInsertAction`, Khaslana's extra turn); event 7 inserts the final hit.
- Before 2026-12-06 the kit had the turns at k/8 (k = 1..8): the first extra turn ~20 AV (E1) after the Ultimate, giving the
  enemies that time to act first. IN-GAME CHECK PH-A (assumptions): no enemy acts between the Ultimate and the first extra
  turn; the gaps between extra turns are ~23 AV (E1), not ~20. PH-B: whether teammates' gauges are frozen while they depart
  (the kit: frozen; FiniteHSR: time passes for them).

## Kits needed before Phainon's team runs

Sunday and DHPT exist in NouSR. **Sparkle does not** — her kit is needed for this team (and the Archer team).
