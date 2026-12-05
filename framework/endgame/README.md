# Endgame data (researched 2026-12-04, game 4.7)

Sources: local datamine `tools/nousr/.gamedata` [DM], Fandom wiki (transcribes game text) [W], game8 [G8], Prydwen.
nanoka.cc and hsr.hakush.in were unreachable (Cloudflare 522 / DNS failure).

## Scripts (from `tools/nousr`)
- `node tools/gamedata/stages/periods.mjs` — the MoC / PF / AS periods in the datamine with dates and stage ids.
  MoC "Survival of the Fittest" = group **1036**; Starward Node 3 stage = **30126123**. Next MoC "Echo of Darkness" =
  group **1037**, Starward stage **30127123**.
- `node tools/gamedata/stages/dump.mjs <StageID>` — one stage's enemies: stats, skills with numbers, AI outline.
- `node tools/gamedata/stages/build-stages.mjs --check` — the stage files (`data/stages/`), see `data-report.md`.
Formula: stat = MonsterTemplateConfig base × MonsterConfig ratio × EliteGroup ratio × HardLevelGroup(level) ratio
(same as NouSR's `tools/gamedata/moc-enemies.mjs`). The MoC 12 table below came from the first, Python implementation
(`framework/archive/endgame-py/lineup2.py`); `build-stages.mjs --check` cross-checks against it.
A new period: `new-reset.md`.

## Current modes
| Mode | Period | Dates (UTC+8) | Key rule |
|---|---|---|---|
| Memory of Chaos | Survival of the Fittest (group 1036) | 2026-11-02 → 12-14 | Ally Ult → +5 Punchline; each cycle start Aha extra turn at fixed 20 Punchline (no consumption) |
| MoC (next) | Echo of Darkness (1037) | 12-14 → 2027-01-25 | (community summary) Basic ATK DMG +50%; Basic ATKs stack hits (max 15) that deal True DMG each cycle |
| Pure Fiction | Fiction Made Truth (2028) | 11-30 → 2027-01-11 | Punchline → Grit; Surging Grit: Aha extra turn at 20, enemies +50% DMG taken, Aha SPD +40 |
| Apocalyptic Shadow | Navigator's Netherveil (3023) | 11-16 → 12-28 | Breaking Steadfast Safeguard activates all allies' Ults; Skill DMG taken +25%, Elation DMG taken +15% |
| Anomaly Arbitration | Hidden Stage | 11-11 → 12-23 06:00 | Knights Lv95 (6 cycles), King Lv100; harsh per-knight traits |

## MoC 12 "Survival of the Fittest" (Lv95, ATK 625.5, DEF 1150; Starward: 45 cycles over 3 nodes)
| Node | Wave | Enemy | HP | SPD | Tough | Weak |
|---|---|---|---|---|---|---|
| 1 (Fire/Wind) | 1 | Rocking Rebel | 4,085,146 | 174.2 | 120 | Phys/Fire/Wind |
| | 1 | Decaying Shadow | 3,404,289 | 227.0 | 100 | Fire/Lightning/Wind |
| | 2 | Borisin Warhead: Hoolay | 6,241,196 | 264.0 | 240 | Phys/Fire/Wind |
| 2 (Quantum/Imaginary) | 1 | Moonlit Pegasus | 3,631,240 | 132.0 | 160 | Fire/Quantum/Imaginary |
| | 1 | Noontide Gryphon | 4,085,145 | 158.4 | 160 | Phys/Quantum/Imaginary |
| | 2 | Blood of the Fallen God: Yabuli | 5,106,433 | 237.6 | 360 | Ice/Quantum/Imaginary |
| 3 Starward (Physical) | 1 | Ichor Memosprite: Winged Serpent | 4,301,624 | 158.4 | 160 | Phys/Fire/Ice |
| | 1 | Aurumaton Spectral Envoy | 3,226,218 | 158.4 | 100 | Phys/Lightning/Imaginary |
| | 2 | Ichor Memosprite: Judge of Oblivion | 7,258,991 | 198.0 | 120 | Phys/Ice/Imaginary |
Node 3 has **Voracity Corrosion Level 3** (Serpent, Judge, every other summoned Pheasant). Prydwen (Dec 3): typical
Stage 12 clears ≈ 9–11 cycles over all three nodes. The user's Phainon recording (2026-12-04) was **this Node 3**.

## Voracity Corrosion [W, community reading]
First fatal hit → revives at full HP with Max HP × (L1 20% / L2 40% / L3 80% / L4 120%; bosses L2 72%, L3 144%,
L4 180%); while revived, damage removes 200% of its value (Elation DMG 400%) and Max HP shrinks by 50% (Elation 75%)
of HP lost, until Max HP is below 60/60/40/23% → then it can die. L≥2: revive after the current action (rest of that
action wasted). **Aha's Big Help Lv.3** (4.6 event reward, active only in corroded stages): all allies ATK +300, DEF
+240, Max HP +600, SPD +12, CRIT DMG +30%.

PF / AS / AA lineups, boss traits, scoring and the next MoC's lineup: see the research report summary in this
conversation's record (to be expanded into scenario files when the endgame sims are built).
