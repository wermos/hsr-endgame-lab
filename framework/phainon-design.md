# Phainon kit for NouSR — design notes

Sources: game text (`tools/nousr/.gamedata`, datamine 957e082, 4.7.0; dump in `phainon-kit-text.txt`), Fribbels
`conditionals/character/1400/Phainon.ts`, and the account's own recording (2026-12-04, MoC-style stage with the
"Aha's Big Help" special mechanic; team Phainon E1 / Sunday / Sparkle / DHPT).

## What the recording settled

| Question | Answer (evidence) |
|---|---|
| How long is the transformation? | **One countdown at `ratio × Phainon's base SPD (94)`**, the 8 extra turns spaced evenly inside it (1/8 each). E0 ratio 60% → 177 AV; E1 66% → 161 AV (+1.5% per kill, max 84%). Recording: cycle counter 44 → 43 exactly once between the Ult (~1:02) and the final hit (2:22); ~6–7 Khaslana entries queued before one cycle marker; Fandom/guides describe the same "8 extra turns, each 1/8 of the duration". SPD substats do **not** shorten it (base SPD only). |
| Do teammates leave? | Yes, they are off the timeline; enemies keep acting (Adjudicate, Subdue, Revert Yin and Yang + Extra Action, Hemotort Whip seen during the transformation). |
| Does Khaslana keep buffs? | **Yes, all of them** (24 buffs on the details screen at 1:10–1:20): The Beatified CRIT DMG +90.2% (Sunday), Cipher + Nocturne ATK +45% (Sparkle), Hymn ×3, Sacerdos' Relived Ordeal ×2, Benison of Paper and Rites +80%, Lushaka ×3, Self-Enshrouded Recluse, DHPT shield + The Sorrowing Body CR +20%, Bide in Flames +45%, Pyric Corpus CD +30%, E1 CD +50%, Wavestrider ATK +48%, Arcadia +36%, Divine Vessel ATK +80% / HP +270%. FiniteHSR's buff-less Khaslana is wrong. |
| Buff durations during the transformation | IN-GAME CHECK: durations shown (e.g. Wavestrider "1 turn remaining", E1 "3 turns") — whether they count down on Khaslana's extra turns. |

Damage seen (for later checks against Fribbels): Creation: Bloodthorn Ferry 84,267 main / 28,089 adjacent (1:48);
Stardeath Verdict action totals 1,393,223 (1:26) and 1,460,637 (2:06); final hit 1,078,624 CRIT (2:22).

## Model

- Ult (12 Coreflame): suspend all allies (`Timeline.suspend`), add a countdown unit with SPD `ratio × 94`, gauge full;
  queue Khaslana's 8 extra turns at `k/8` of its duration. Enemies keep their gauges.
- Last extra turn: final hit 960% (1056% at Lv12) ATK split over all enemies, then resume allies; +15% SPD to all for 1
  turn; +3 Coreflame (A2) and overflow; Shine with Valor +50% ATK (stacks 2).
- Each extra turn: Creation: Bloodthorn Ferry (+2 Scourge, 250%/75% blast), Calamity: Soulscorch Edict (+Scourge per
  enemy, forces all enemies to act, Counter), or Foundation: Stardeath Verdict (consume up to 4 Scourge, 4 × 45% per
  Scourge bounce + 450% AoE at 4). Policy-driven, Fribbels prices each hit.
- Coreflame: +2 Skill, +1 when targeted by any ability (ally or enemy), +1 on ally energy regen (A4), +1 at battle
  start (A2; E6 +6), cap 12 + 3 overflow.

## Kits needed before Phainon's team runs

Sunday and DHPT exist in NouSR. **Sparkle does not** — her kit is needed for this team (and the Archer team).
