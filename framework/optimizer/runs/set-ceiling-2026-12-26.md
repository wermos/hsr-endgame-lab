# Set ceiling 2026-12-26 (PROVISIONAL: the engine is still changing)

Made by `node dist/optimize.js --set-ceiling all --workers 8` (framework/optimizer/setceiling.ts; method in its header). Export: `archive_output-2026-12-24T01-34-35.json`.

**How to read:** each character keeps its exact pieces; only the set ids change (relabel), so a gain is purely the set bonus, simulated on the node(s) where the Starward runs field the character. Gains in error-bar units (bars: MoC AV/100 over the team's bar, PF/AS relative points over the bar) +- the standard error over the paired enemy-HP scales; `*` = passes the benefit check (mean > 2 SE and >= 1% of the roster), `~` = significant but under 1%, `SPD-` = lowers the character-screen SPD (not counted: the SPD-lowering rule). **total** = sum over modes of the counted gains (floored at 0: loadouts let a mode keep its old set). **owned** = the account's own pieces of that set (any main stat, no less flat SPD, best by the sim-derived proxy, not worn by another member of the mode's roster), simulated as a real build. **TP** = expected Trailblaze Power until every slot that needs it has a drop of the set (any main stat) at least as good by the sim-derived proxy and with no less flat SPD (in brackets: the proxy alone, without the SPD floor); levelling not counted; `>=` = a slot had no qualifying drop in the sample (rule-of-three bound).

Rosters: **MOC 1037** (moc-1037-12) n1 archer_rmc, n2 phainon_dhpt_sunday_bronya, n3 elation (recommended builds); **MOC 1036** (moc-1036-12) n1 archer_rmc, n2 elation, n3 herta_dhpt (worn now builds); **AS 3023** (as-3023-4) n1 elation, n2 archer_hyacine, n3 herta_dhpt (worn now builds).

Sets simulated: 23 relic, 16 planar (those with a NouSR module). Not modelled, so never suggested: Passerby of Wandering Cloud, Knight of Purity Palace, Hunter of Glacial Forest, Champion of Streetwise Boxing, Firesmith of Lava-Forging, Band of Sizzling Thunder, Wastelander of Banditry Desert, Prisoner in Deep Confinement, Iron Cavalry Against the Scourge, Divine-Querying Master Smith, The Edacious Heretic, Space Sealing Station, Belobog of the Architects, Celestial Differentiator, Talia: Kingdom of Banditry, Firmament Frontline: Glamoth, Penacony, Land of the Dreams, Duran, Dynasty of Running Wolves, Forge of the Kalpagni Lantern, Revelry by the Sea, City of Converging Stars, Fallen Star Anchorage, Cosmic Life Sciences Institute, God's Moment of Joy, Subspace ASC Center.

**Limits:** a relabel keeps the worn stats, so a set whose bonus wants other stats is undervalued until a rebuild; the best of many options is biased up (winner's curse; ~5% of no-effect options pass by chance), so the EV verdict only screens and each farm / re-equip verdict is decided on seeded attempts (maintenance plan 2.1; one that is not clearly better falls back to re-equip or keep); costs use the proxy only to judge "at least as good" (every gain is a sim); other members' pieces are not rearranged; the EV screen leaves out nodes with downed allies (value.ts F-09), the attempts draw the downs.

## Summary

| character | nodes | relic verdict | planar verdict | best combined ceiling |
|---|---|---|---|---|
| Archer | MOC 1037 n1, MOC 1036 n1, AS 3023 n2 | keep (EV said farm As Navigator Isee Sees It (4); by attempts: +0.01 +- 0.01 bars by attempts (best of 3, 200 seeds; archer_hyacine 3355 -> 3366 pts): not clearly better) | keep | - |
| Rin Tohsaka | MOC 1037 n1, MOC 1036 n1, AS 3023 n2 | keep | keep | - |
| Sparkle | MOC 1037 n1, MOC 1036 n1, AS 3023 n2 | keep | keep | - |
| Trailblazer | MOC 1037 n1, MOC 1036 n1 | keep (EV said farm World-Remaking Deliverer (4); by attempts: +0.09 +- 0.03 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 333 AV): not clearly better) | keep | - |
| Phainon | MOC 1037 n2 | keep | keep | - |
| Dan Heng • Permansor Terrae | MOC 1037 n2, MOC 1036 n3, AS 3023 n3 | keep (EV said farm Eagle of Twilight Line (4); by attempts: -0.16 +- 0.39 bars by attempts (best of 3, 200 seeds; phainon_dhpt_sunday_bronya 1928 -> 1944 AV): not clearly better) | keep (EV said farm Sprightly Vonwacq; by attempts: -0.26 +- 0.15 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1466 AV): not clearly better) | Eagle of Twilight Line (4) + Sprightly Vonwacq: +0.58 bars (+0.77 +- 0.42 / +0.58 +- 0.10* / -0.14 +- 0.08), ~61,309 TP |
| Sunday | MOC 1037 n2 | keep | keep | - |
| Bronya | MOC 1037 n2 | keep | keep (EV said farm Sprightly Vonwacq; by attempts: -0.63 +- 0.43 bars by attempts (best of 3, 200 seeds; phainon_dhpt_sunday_bronya 1928 -> 1991 AV): not clearly better) | - |
| Sparxie | MOC 1037 n3, MOC 1036 n2, AS 3023 n1 | keep | keep | - |
| Yao Guang | MOC 1037 n3, MOC 1036 n2, AS 3023 n1 | keep | keep | - |
| Pearl | MOC 1037 n3, MOC 1036 n2, AS 3023 n1 | keep | keep | - |
| Silver Wolf LV.999 | MOC 1037 n3, MOC 1036 n2, AS 3023 n1 | keep | keep | - |
| The Herta | MOC 1036 n3, AS 3023 n3 | keep (EV said farm World-Remaking Deliverer (4); by attempts: -0.62 +- 0.15 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1576 AV): clearly worse) | keep (Sigonia, the Unclaimed Desolation +0.33 bars is not counted: "no bonus" does as well, so the gain is from dropping the current set, not from its bonus) | - |
| Anaxa | MOC 1036 n3, AS 3023 n3 | keep (Genius of Brilliant Stars (4) +0.56 bars is not counted: "no bonus" does as well, so the gain is from dropping the current set, not from its bonus) | re-equip owned Sprightly Vonwacq (by attempts: +0.43 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1259 AV): worth it); EV said farm Lushaka, the Sunken Seas, by attempts +0.08 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1364 AV): not clearly better | - |
| Tribbie | MOC 1036 n3, AS 3023 n3 | keep (EV said farm Eagle of Twilight Line (4); by attempts: -0.01 +- 0.15 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1393 AV): not clearly better) | keep (EV said re-equip Giant Tree of Rapt Brooding; by attempts: -0.47 +- 0.18 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1531 AV): clearly worse) | Eagle of Twilight Line (4) + Giant Tree of Rapt Brooding: +0.56 bars (+0.56 +- 0.12* / -0.10 +- 0.07), ~0 TP |
| Hyacine | AS 3023 n2 | keep | keep | - |

## Archer (MOC 1037 n1 archer_rmc, MOC 1036 n1 archer_rmc, AS 3023 n2 archer_hyacine)

Worn: relic Genius of Brilliant Stars (4); planar Tengoku@Livestream (2)

- 28959 Head +15 Genius of Brilliant Stars, main HP · ATK% 3.4%, DEF% 16.2%, CRIT Rate 8.4%, CRIT DMG 11.0% · Archer
- 28979 Hands +15 Genius of Brilliant Stars, main ATK · ATK% 3.4%, CRIT Rate 9.0%, CRIT DMG 12.3%, Break Effect 12.9% · Archer
- 30918 Body +15 Genius of Brilliant Stars, main CRIT Rate · HP 42, HP% 12.0%, Break Effect 5.1%, CRIT DMG 16.8% · Archer
- 28966 Feet +15 Genius of Brilliant Stars, main SPD · DEF 33, Effect RES 3.8%, Break Effect 11.6%, CRIT Rate 8.4% · Archer
- 29820 Planar Sphere +15 Tengoku@Livestream, main Quantum DMG Boost · ATK% 8.2%, CRIT DMG 11.0%, Effect RES 4.3%, HP 110 · Archer
- 27744 Link Rope +15 Tengoku@Livestream, main ATK% · ATK 59, CRIT Rate 5.8%, CRIT DMG 11.6%, Break Effect 6.4% · Archer

**Relic verdict:** keep (EV said farm As Navigator Isee Sees It (4); by attempts: +0.01 +- 0.01 bars by attempts (best of 3, 200 seeds; archer_hyacine 3355 -> 3366 pts): not clearly better). Highest relic ceiling: As Navigator Isee Sees It (4): MOC 1037 n1 +0.41 +- 0.12*, MOC 1036 n1 -16.84 +- 16.84, AS 3023 n2 +0.50 +- 0.32

**Planar verdict:** keep. Highest planar ceiling: Rutilant Arena: MOC 1037 n1 +0.06 +- 0.06, MOC 1036 n1 -17.64 +- 10.83, AS 3023 n2 +0.24 +- 0.25

| relic option | MOC 1037 n1 | MOC 1036 n1 | AS 3023 n2 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Genius of Brilliant Stars (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.10 +- 0.06 | -37.15 +- 9.36 | +0.37 +- 0.33 | +0.00 | - | - |
| As Navigator Isee Sees It (4) | +0.41 +- 0.12* | -16.84 +- 16.84 | +0.50 +- 0.32 | +0.41 | no (missing Head, Hands, Body, Feet) | 15,453 (proxy only 8,164) at Path of Insight |
| Scholar Lost in Erudition (4) | -0.06 +- 0.06 | -8.30 +- 8.30 | -0.68 +- 0.34 | +0.00 | no (missing Feet) | 13,803 (proxy only 4,118) at Path of Uncertainty |
| Wavestrider Captain (4) | -0.06 +- 0.06 | -8.37 +- 8.37 | -0.75 +- 0.62 | +0.00 | yes: +0.00 (-23.79 +- 11.11 / -47.63 +- 1.33 / +0.33 +- 0.32) | 15,453 (proxy only 8,164) at Path of Thundersurge |
| The Wind-Soaring Valorous (4) | -0.06 +- 0.06 | -9.38 +- 9.38 | -0.72 +- 0.36 | +0.00 |  |  |
| Poet of Mourning Collapse (4) | -0.06 +- 0.06 SPD- | -27.00 +- 11.07 SPD- | +0.33 +- 0.32 SPD- | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | -0.06 +- 0.06 | -27.32 +- 11.20 | +0.15 +- 0.43 | +0.00 |  |  |
| Hero of Triumphant Song (4) | -0.07 +- 0.06 | -27.32 +- 11.20 | +0.15 +- 0.43 | +0.00 |  |  |
| Musketeer of Wild Wheat (2) probe | -0.07 +- 0.06 | -27.32 +- 11.20 | +0.15 +- 0.43 | +0.00 |  |  |
| The Wind-Soaring Valorous (2) probe | -0.07 +- 0.06 | -27.32 +- 11.20 | +0.15 +- 0.43 | +0.00 |  |  |
| Hero of Triumphant Song (2) probe | -0.07 +- 0.06 | -27.32 +- 11.20 | +0.15 +- 0.43 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC 1037 n1 | MOC 1036 n1 | AS 3023 n2 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Tengoku@Livestream (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.06 +- 0.06 | -36.82 +- 9.28 | -0.77 +- 0.62 | +0.00 | - | - |
| Rutilant Arena | +0.06 +- 0.06 | -17.64 +- 10.83 | +0.24 +- 0.25 | +0.00 | yes: +0.00 (-29.00 +- 11.14 / -75.44 +- 3.27 / +0.19 +- 0.31) | 6,431 (proxy only 6,431) at Fruit of Evil |
| Arcadia of Woven Dreams | -0.06 +- 0.06 | -18.67 +- 11.44 | -0.74 +- 0.50 | +0.00 | yes: +0.00 (-0.17 +- 0.07 / -48.33 +- 0.52 / -0.75 +- 0.61) | 1,143 (proxy only 1,143) at Moonlit Blood |
| Inert Salsotto | -0.06 +- 0.06 | -27.09 +- 11.11 | +0.09 +- 0.09 | +0.00 | yes: +0.00 (-0.58 +- 0.06 / -48.55 +- 12.63 / -0.63 +- 0.55) | 6,431 (proxy only 6,431) at Permafrost |
| Izumo Gensei and Takama Divine Realm | -0.06 +- 0.06 | -27.06 +- 11.10 | -0.75 +- 0.62 | +0.00 |  |  |
| The Wondrous BananAmusement Park | -0.06 +- 0.06 | -26.98 +- 11.06 | -0.89 +- 0.50 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | -0.06 +- 0.06 | -27.23 +- 11.16 | -0.74 +- 0.50 | +0.00 |  |  |
| Fleet of the Ageless | -0.06 +- 0.06 | -27.25 +- 11.17 | -0.74 +- 0.61 | +0.00 |  |  |
| Sprightly Vonwacq | -0.13 +- 0.07 | -36.16 +- 9.13 | -0.05 +- 0.01 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Rin Tohsaka (MOC 1037 n1 archer_rmc, MOC 1036 n1 archer_rmc, AS 3023 n2 archer_hyacine)

Worn: relic Eagle of Twilight Line (4); planar no bonus

- 8183 Head +15 Eagle of Twilight Line, main HP · HP% 7.7%, ATK% 8.2%, SPD 4, Break Effect 11.0% · Rin Tohsaka
- 6240 Hands +15 Eagle of Twilight Line, main ATK · DEF 40, ATK% 3.8%, SPD 4, CRIT Rate 9.0% · Rin Tohsaka
- 22906 Body +15 Eagle of Twilight Line, main ATK% · ATK 21, CRIT Rate 9.0%, Effect RES 7.3%, SPD 4 · Rin Tohsaka
- 8139 Feet +15 Eagle of Twilight Line, main SPD · HP 110, ATK 33, CRIT DMG 5.1%, Effect RES 8.2% · Rin Tohsaka
- 23413 Planar Sphere +15 Sprightly Vonwacq, main Quantum DMG Boost · HP% 10.8%, DEF% 9.1%, CRIT DMG 12.3%, HP 33 · Rin Tohsaka
- 7871 Link Rope +15 Giant Tree of Rapt Brooding, main Energy Regeneration Rate · SPD 9, Effect RES 3.8%, Break Effect 11.6%, ATK% 3.8% · Rin Tohsaka

**Relic verdict:** keep. Highest relic ceiling: The Wind-Soaring Valorous (4): MOC 1037 n1 +0.06 +- 0.06, MOC 1036 n1 -17.84 +- 11.06, AS 3023 n2 +0.51 +- 0.32

**Planar verdict:** keep. Highest planar ceiling: Inert Salsotto: MOC 1037 n1 -0.00 +- 0.00, MOC 1036 n1 +0.00 +- 0.00~, AS 3023 n2 +0.24 +- 0.25

| relic option | MOC 1037 n1 | MOC 1036 n1 | AS 3023 n2 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Eagle of Twilight Line (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.06 +- 0.06 | -17.89 +- 11.08 | +0.51 +- 0.32 | +0.00 | - | - |
| The Wind-Soaring Valorous (4) | +0.06 +- 0.06 | -17.84 +- 11.06 | +0.51 +- 0.32 | +0.00 | no (missing Hands, Body, Feet) | 78,095 (proxy only 1,006) at Path of Cavalier |
| Scholar Lost in Erudition (4) | +0.06 +- 0.06 | -17.85 +- 11.06 | +0.51 +- 0.32 | +0.00 | no (missing Hands, Body, Feet) | 77,981 (proxy only 0) at Path of Uncertainty |
| The Ashblazing Grand Duke (4) | +0.06 +- 0.06 | -17.86 +- 11.06 | +0.50 +- 0.32 | +0.00 | no (missing Head, Hands, Feet) | 78,095 (proxy only 0) at Path of Darkness |
| The Ashblazing Grand Duke (2) probe | +0.06 +- 0.06 | -17.86 +- 11.06 | +0.50 +- 0.32 | +0.00 |  |  |
| Self-Enshrouded Recluse (4) | +0.06 +- 0.06 | -17.89 +- 11.08 | +0.51 +- 0.32 | +0.00 |  |  |
| Eagle of Twilight Line (2) probe | +0.06 +- 0.06 | -17.89 +- 11.08 | +0.51 +- 0.32 | +0.00 |  |  |
| Self-Enshrouded Recluse (2) probe | +0.06 +- 0.06 | -17.89 +- 11.08 | +0.51 +- 0.32 | +0.00 |  |  |
| Longevous Disciple (2) probe | +0.06 +- 0.06 | -17.89 +- 11.08 | +0.50 +- 0.32 | +0.00 |  |  |
| Guard of Wuthering Snow (2) probe | +0.06 +- 0.06 | -17.89 +- 11.08 | +0.50 +- 0.32 | +0.00 |  |  |
| Guard of Wuthering Snow (4) | +0.06 +- 0.06 | -17.89 +- 11.08 | +0.48 +- 0.32 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC 1037 n1 | MOC 1036 n1 | AS 3023 n2 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: no bonus | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | - | - |
| Inert Salsotto | -0.00 +- 0.00 | +0.00 +- 0.00~ | +0.24 +- 0.25 | +0.00 | no (missing Link Rope) | 609,527 (proxy only 9,778) at Permafrost |
| Rutilant Arena | -0.00 +- 0.00 | +0.00 +- 0.00~ | +0.24 +- 0.25 | +0.00 | no (missing Link Rope) | 609,527 (proxy only 9,778) at Fruit of Evil |
| Amphoreus, The Eternal Land | -0.00 +- 0.00 | +0.00 +- 0.00~ | +0.24 +- 0.25 | +0.00 | no (missing Link Rope) | 609,527 (proxy only 9,778) at Within the West Wind |
| Pan-Cosmic Commercial Enterprise | +0.00 +- 0.00~ | +0.00 +- 0.00~ | +0.00 +- 0.00 | +0.00 |  |  |
| Giant Tree of Rapt Brooding | +0.00 +- 0.00 | +0.00 +- 0.00~ | +0.03 +- 0.03 | +0.00 |  |  |
| Lushaka, the Sunken Seas | +0.06 +- 0.08 | +0.00 +- 0.00 | +0.52 +- 0.32 | +0.00 |  |  |
| Sprightly Vonwacq | +0.02 +- 0.09 | +0.00 +- 0.00 | +0.49 +- 0.32 | +0.00 |  |  |
| Fleet of the Ageless | -0.00 +- 0.05 | +0.00 +- 0.00 | +0.50 +- 0.32 | +0.00 |  |  |
(8 more options with lower totals in the JSON.)


## Sparkle (MOC 1037 n1 archer_rmc, MOC 1036 n1 archer_rmc, AS 3023 n2 archer_hyacine)

Worn: relic Sacerdos' Relived Ordeal (2) + Diviner of Distant Reach (2); planar Sprightly Vonwacq (2)

- 3342 Head +15 Sacerdos' Relived Ordeal, main HP · DEF 57, ATK% 4.3%, DEF% 4.8%, SPD 6 · Sparkle
- 18809 Hands +15 Diviner of Distant Reach, main ATK · DEF 40, SPD 7, CRIT Rate 3.2%, Effect RES 6.9% · Sparkle
- 19223 Body +15 Diviner of Distant Reach, main CRIT DMG · DEF 16, HP% 7.7%, SPD 7, DEF% 8.6% · Sparkle
- 17245 Feet +15 Sacerdos' Relived Ordeal, main SPD · DEF 19, CRIT Rate 8.0%, Break Effect 5.8%, CRIT DMG 18.1% · Sparkle
- 8321 Planar Sphere +15 Sprightly Vonwacq, main HP% · HP 67, ATK 16, DEF% 9.1%, SPD 7 · Sparkle
- 3279 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · DEF 42, ATK% 4.3%, Effect RES 7.3%, Break Effect 18.1% · Sparkle

**Relic verdict:** keep. Highest relic ceiling: Eagle of Twilight Line (4): MOC 1037 n1 +0.19 +- 0.03~ SPD-, MOC 1036 n1 +0.13 +- 0.00~ SPD-, AS 3023 n2 +0.51 +- 0.31 SPD-

**Planar verdict:** keep. Highest planar ceiling: Giant Tree of Rapt Brooding: MOC 1037 n1 -37.25 +- 14.71, MOC 1036 n1 -0.55 +- 0.10, AS 3023 n2 +0.43 +- 0.32

| relic option | MOC 1037 n1 | MOC 1036 n1 | AS 3023 n2 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Sacerdos' Relived Ordeal (2) + Diviner of Distant Reach (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.14 +- 0.01 SPD- | -0.16 +- 0.00 SPD- | +0.46 +- 0.33 SPD- | +0.00 | - | - |
| Eagle of Twilight Line (4) | +0.19 +- 0.03~ SPD- | +0.13 +- 0.00~ SPD- | +0.51 +- 0.31 SPD- | +0.00 | no (missing Hands, Body, Head) | 11,097 (proxy only 9,483) at Path of Gelid Wind |
| Guard of Wuthering Snow (4) | -0.14 +- 0.01 SPD- | -0.16 +- 0.00 SPD- | +0.49 +- 0.32 SPD- | +0.00 | no (missing Head, Hands, Body, Feet) | 11,127 (proxy only 9,527) at Path of Providence |
| Genius of Brilliant Stars (4) | -0.14 +- 0.01 SPD- | -0.16 +- 0.00 SPD- | +0.46 +- 0.33 SPD- | +0.00 | no (missing Hands, Body) | 10,651 (proxy only 8,882) at Path of Providence |
| Thief of Shooting Meteor (4) | -0.14 +- 0.01 SPD- | -0.16 +- 0.00 SPD- | +0.46 +- 0.33 SPD- | +0.00 |  |  |
| Longevous Disciple (4) | -0.14 +- 0.01 SPD- | -0.16 +- 0.00 SPD- | +0.46 +- 0.33 SPD- | +0.00 |  |  |
| The Ashblazing Grand Duke (4) | -0.14 +- 0.01 SPD- | -0.16 +- 0.00 SPD- | +0.46 +- 0.33 SPD- | +0.00 |  |  |
| Pioneer Diver of Dead Waters (4) | -0.14 +- 0.01 SPD- | -0.16 +- 0.00 SPD- | +0.46 +- 0.33 SPD- | +0.00 |  |  |
| The Wind-Soaring Valorous (4) | -0.14 +- 0.01 SPD- | -0.16 +- 0.00 SPD- | +0.46 +- 0.33 SPD- | +0.00 |  |  |
| Scholar Lost in Erudition (4) | -0.14 +- 0.01 SPD- | -0.16 +- 0.00 SPD- | +0.46 +- 0.33 SPD- | +0.00 |  |  |
| Hero of Triumphant Song (4) | -0.14 +- 0.01 SPD- | -0.16 +- 0.00 SPD- | +0.46 +- 0.33 SPD- | +0.00 |  |  |
(36 more options with lower totals in the JSON.)

| planar option | MOC 1037 n1 | MOC 1036 n1 | AS 3023 n2 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -80.81 +- 10.23 | -42.34 +- 17.23 | +0.46 +- 0.32 | +0.00 | - | - |
| Giant Tree of Rapt Brooding | -37.25 +- 14.71 | -0.55 +- 0.10 | +0.43 +- 0.32 | +0.00 | no (missing Planar Sphere) | 5,590 (proxy only 5,590) at Unceasing Strife |
| Lushaka, the Sunken Seas | -48.57 +- 15.41 | -17.02 +- 16.80 | +0.48 +- 0.32 | +0.00 | yes: +0.00 (-9.43 +- 9.28 / -13.50 +- 12.99 / +0.42 +- 0.32) | owned (0 TP) |
| Broken Keel | -57.89 +- 14.52 | -27.53 +- 16.73 | +0.47 +- 0.32 | +0.00 | no (missing Planar Sphere) | 5,041 (proxy only 5,041) at Fruit of Evil |
| Fleet of the Ageless | -59.30 +- 14.90 | -28.62 +- 17.41 | +0.40 +- 0.32 | +0.00 |  |  |
| Bone Collection's Serene Demesne | -68.64 +- 13.06 | -28.65 +- 17.44 | +0.40 +- 0.32 | +0.00 |  |  |
| The Wondrous BananAmusement Park | -70.06 +- 13.34 | -28.68 +- 17.45 | +0.46 +- 0.32 | +0.00 |  |  |
| Tengoku@Livestream | -70.06 +- 13.34 | -28.68 +- 17.45 | +0.46 +- 0.32 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | -80.80 +- 10.23 | -42.30 +- 17.21 | +0.46 +- 0.32 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Trailblazer (MOC 1037 n1 archer_rmc, MOC 1036 n1 archer_rmc)

Worn: relic Hero of Triumphant Song (4); planar Sprightly Vonwacq (2)

- 9171 Head +15 Hero of Triumphant Song, main HP · ATK% 3.4%, DEF% 9.1%, CRIT Rate 5.5%, CRIT DMG 18.1% · Trailblazer
- 8634 Hands +15 Hero of Triumphant Song, main ATK · HP 33, DEF 57, CRIT DMG 24.6%, Effect RES 3.8% · Trailblazer
- 15682 Body +15 Hero of Triumphant Song, main CRIT DMG · ATK 38, ATK% 12.9%, CRIT Rate 5.5%, Effect Hit Rate 3.8% · Trailblazer
- 8815 Feet +15 Hero of Triumphant Song, main SPD · ATK% 3.8%, DEF% 13.5%, Effect Hit Rate 12.9%, Break Effect 6.4% · Trailblazer
- 24372 Planar Sphere +15 Sprightly Vonwacq, main ATK% · HP% 8.2%, CRIT Rate 6.4%, Effect RES 4.3%, SPD 6 · Trailblazer
- 6284 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · HP 84, ATK 33, DEF 33, Effect RES 7.7% · Trailblazer

**Relic verdict:** keep (EV said farm World-Remaking Deliverer (4); by attempts: +0.09 +- 0.03 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 333 AV): not clearly better). Highest relic ceiling: World-Remaking Deliverer (4): MOC 1037 n1 +0.48 +- 0.06*, MOC 1036 n1 -14.27 +- 14.27

**Planar verdict:** keep. Highest planar ceiling: Fleet of the Ageless: MOC 1037 n1 -0.17 +- 0.06, MOC 1036 n1 -63.90 +- 2.22

| relic option | MOC 1037 n1 | MOC 1036 n1 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Hero of Triumphant Song (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.06 +- 0.06 | +0.00 +- 0.00 | +0.00 | - | - |
| World-Remaking Deliverer (4) | +0.48 +- 0.06* | -14.27 +- 14.27 | +0.48 | no (missing Feet) | 4,637 (proxy only 0) at Path of Hidden Salvation |
| Wavestrider Captain (4) | +0.12 +- 0.08 | +0.00 +- 0.00 | +0.00 | yes: +0.00 (-0.06 +- 0.06 / -0.00 +- 0.00) | owned (0 TP) |
| Ever-Glorious Magical Girl (4) | +0.12 +- 0.08 | +0.00 +- 0.00 | +0.00 | no (missing Feet) | 4,637 (proxy only 0) at Path of Possession |
| Wavestrider Captain (2) probe | +0.12 +- 0.08 | +0.00 +- 0.00 | +0.00 |  |  |
| Ever-Glorious Magical Girl (2) probe | +0.12 +- 0.08 | +0.00 +- 0.00 | +0.00 |  |  |
| The Wind-Soaring Valorous (4) | +0.06 +- 0.06 | +0.00 +- 0.00 | +0.00 |  |  |
| Scholar Lost in Erudition (4) | +0.06 +- 0.06 | +0.00 +- 0.00 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | +0.06 +- 0.06 | +0.00 +- 0.00 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | +0.06 +- 0.06 | +0.00 +- 0.00 | +0.00 |  |  |
| Longevous Disciple (4) | +0.06 +- 0.06 | +0.00 +- 0.00 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC 1037 n1 | MOC 1036 n1 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.17 +- 0.06 | -65.02 +- 1.92 | +0.00 | - | - |
| Fleet of the Ageless | -0.17 +- 0.06 | -63.90 +- 2.22 | +0.00 | no (missing Planar Sphere) | 9,200 (proxy only 8,396) at Untoppled Walls |
| Tengoku@Livestream | -0.17 +- 0.06 | -64.93 +- 1.92 | +0.00 | no (missing Planar Sphere) | 9,200 (proxy only 8,396) at Within the West Wind |
| Inert Salsotto | -0.17 +- 0.06 | -64.96 +- 1.92 | +0.00 | no (missing Planar Sphere) | 9,200 (proxy only 8,396) at Permafrost |
| Rutilant Arena | -0.17 +- 0.06 | -64.96 +- 1.92 | +0.00 |  |  |
| Arcadia of Woven Dreams | -0.17 +- 0.06 | -64.99 +- 1.92 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | -0.17 +- 0.06 | -64.99 +- 1.92 | +0.00 |  |  |
| Giant Tree of Rapt Brooding | -0.17 +- 0.06 | -64.99 +- 1.92 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | -0.17 +- 0.06 | -65.00 +- 1.92 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Phainon (MOC 1037 n2 phainon_dhpt_sunday_bronya)

Worn: relic Wavestrider Captain (4); planar Arcadia of Woven Dreams (2)

- 13234 Head +15 Wavestrider Captain, main HP · DEF 21, SPD 2, CRIT Rate 11.3%, CRIT DMG 11.6% · Phainon
- 12430 Hands +15 Wavestrider Captain, main ATK · ATK% 3.8%, CRIT Rate 2.9%, CRIT DMG 17.4%, Break Effect 15.5% · Phainon
- 12800 Body +15 Wavestrider Captain, main CRIT Rate · ATK 55, ATK% 3.4%, DEF% 4.8%, CRIT DMG 22.6% · Phainon
- 12799 Feet +15 Wavestrider Captain, main ATK% · HP 67, DEF 55, CRIT Rate 2.9%, CRIT DMG 18.7% · Phainon
- 13805 Planar Sphere +15 Arcadia of Woven Dreams, main Physical DMG Boost · ATK 42, HP% 8.6%, CRIT Rate 6.4%, CRIT DMG 12.9% · Phainon
- 12236 Link Rope +15 Arcadia of Woven Dreams, main ATK% · HP% 3.8%, CRIT Rate 2.5%, CRIT DMG 24.6%, Effect RES 7.7% · Phainon

**Relic verdict:** keep. Highest relic ceiling: Genius of Brilliant Stars (4): MOC 1037 n2 +0.29 +- 0.34

**Planar verdict:** keep. Highest planar ceiling: Sigonia, the Unclaimed Desolation: MOC 1037 n2 +0.07 +- 0.03~

| relic option | MOC 1037 n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Wavestrider Captain (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.89 +- 0.39 | +0.00 | - | - |
| Genius of Brilliant Stars (4) | +0.29 +- 0.34 | +0.00 | yes: +0.00 (-3.54 +- 0.88) | >=181,507 (proxy only 138,528) at Path of Providence |
| As Navigator Isee Sees It (4) | -0.12 +- 0.20 | +0.00 | no (missing Head, Hands, Body, Feet) | >=181,514 (proxy only 138,631) at Path of Insight |
| Scholar Lost in Erudition (4) | -0.15 +- 0.18 | +0.00 | yes: +0.00 (-1.11 +- 0.71) | >=101,587 (proxy only 0) at Path of Uncertainty |
| The Wind-Soaring Valorous (4) | -0.19 +- 0.07 | +0.00 |  |  |
| Poet of Mourning Collapse (4) | -0.37 +- 0.62 SPD- | +0.00 |  |  |
| Pioneer Diver of Dead Waters (4) | -0.44 +- 0.27 | +0.00 |  |  |
| World-Remaking Deliverer (4) | -0.57 +- 0.20 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | -0.57 +- 0.20 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | -0.57 +- 0.20 | +0.00 |  |  |
| The Ashblazing Grand Duke (4) | -0.59 +- 0.35 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC 1037 n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Arcadia of Woven Dreams (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.87 +- 0.35 | +0.00 | - | - |
| Sigonia, the Unclaimed Desolation | +0.07 +- 0.03~ | +0.07 | yes: +0.00 (-0.43 +- 0.25) | 18,116 (proxy only 18,116) at To Sweet Dreams |
| The Wondrous BananAmusement Park | +0.00 +- 0.00~ | +0.00 | yes: +0.00 (-5.50 +- 0.12) | 18,116 (proxy only 18,116) at Famished Worker |
| Rutilant Arena | +0.04 +- 0.20 | +0.00 | yes: +0.00 (-6.00 +- 0.24) | 18,116 (proxy only 18,116) at Fruit of Evil |
| Bone Collection's Serene Demesne | -0.12 +- 0.07 | +0.00 |  |  |
| Inert Salsotto | -0.12 +- 0.07 | +0.00 |  |  |
| Tengoku@Livestream | -0.16 +- 0.08 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -0.16 +- 0.08 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | -0.52 +- 0.28 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Dan Heng • Permansor Terrae (MOC 1037 n2 phainon_dhpt_sunday_bronya, MOC 1036 n3 herta_dhpt, AS 3023 n3 herta_dhpt)

Worn: relic Self-Enshrouded Recluse (4); planar Lushaka, the Sunken Seas (2)

- 11591 Head +15 Self-Enshrouded Recluse, main HP · ATK 16, ATK% 19.8%, DEF% 4.3%, CRIT Rate 2.9% · Dan Heng • Permansor Terrae
- 11574 Hands +15 Self-Enshrouded Recluse, main ATK · ATK% 8.6%, SPD 4, CRIT Rate 5.5%, Effect Hit Rate 7.7% · Dan Heng • Permansor Terrae
- 11587 Body +15 Self-Enshrouded Recluse, main ATK% · ATK 38, DEF% 4.8%, SPD 4, Effect RES 11.2% · Dan Heng • Permansor Terrae
- 11974 Feet +15 Self-Enshrouded Recluse, main SPD · ATK 38, DEF 52, HP% 4.3%, ATK% 12.0% · Dan Heng • Permansor Terrae
- 10697 Planar Sphere +15 Lushaka, the Sunken Seas, main ATK% · HP% 3.8%, SPD 7, CRIT Rate 5.8%, Effect Hit Rate 8.6% · Dan Heng • Permansor Terrae
- 9891 Link Rope +15 Lushaka, the Sunken Seas, main ATK% · HP 71, SPD 10, Effect RES 7.3%, Break Effect 5.1% · Dan Heng • Permansor Terrae

**Relic verdict:** keep (EV said farm Eagle of Twilight Line (4); by attempts: -0.16 +- 0.39 bars by attempts (best of 3, 200 seeds; phainon_dhpt_sunday_bronya 1928 -> 1944 AV): not clearly better). Highest relic ceiling: Eagle of Twilight Line (4): MOC 1037 n2 +0.74 +- 0.39, MOC 1036 n3 +0.61 +- 0.09*, AS 3023 n3 -0.11 +- 0.03

**Planar verdict:** keep (EV said farm Sprightly Vonwacq; by attempts: -0.26 +- 0.15 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1466 AV): not clearly better). Highest planar ceiling: Sprightly Vonwacq: MOC 1037 n2 +0.54 +- 0.51, MOC 1036 n3 +0.67 +- 0.10*, AS 3023 n3 -0.23 +- 0.07

| relic option | MOC 1037 n2 | MOC 1036 n3 | AS 3023 n3 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Self-Enshrouded Recluse (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.12 +- 0.07 | +0.13 +- 0.08 | -0.11 +- 0.09 | +0.00 | - | - |
| Eagle of Twilight Line (4) | +0.74 +- 0.39 | +0.61 +- 0.09* | -0.11 +- 0.03 | +0.61 | no (missing Hands) | 1,772 (proxy only 0) at Path of Gelid Wind |
| Messenger Traversing Hackerspace (2) + Sacerdos' Relived Ordeal (2) | +0.61 +- 0.35 | +0.59 +- 0.04* | -0.10 +- 0.07 | +0.59 | no (missing Body) | 1,258 (proxy only 1,258) at Path of Elixir Seekers |
| Messenger Traversing Hackerspace (2) + Warrior Goddess of Sun and Thunder (2) | +0.61 +- 0.35 | +0.59 +- 0.04* | -0.10 +- 0.07 | +0.59 | no (missing Body) | 1,258 (proxy only 1,258) at Path of Elixir Seekers |
| Sacerdos' Relived Ordeal (2) + Warrior Goddess of Sun and Thunder (2) | +0.61 +- 0.35 | +0.59 +- 0.04* | -0.10 +- 0.07 | +0.59 |  |  |
| Musketeer of Wild Wheat (4) | -0.09 +- 0.07 | +0.48 +- 0.08* | -0.13 +- 0.05 | +0.48 |  |  |
| Messenger Traversing Hackerspace (4) | -0.12 +- 0.07 | +0.48 +- 0.09* | -0.14 +- 0.08 | +0.48 |  |  |
| Sacerdos' Relived Ordeal (4) | -0.12 +- 0.07 | +0.48 +- 0.09* | -0.14 +- 0.08 | +0.48 |  |  |
| Warrior Goddess of Sun and Thunder (4) | -0.12 +- 0.07 | +0.48 +- 0.09* | -0.14 +- 0.08 | +0.48 |  |  |
| Dreamlit Actor (4) | -0.12 +- 0.07 | +0.48 +- 0.09* | -0.14 +- 0.08 | +0.48 |  |  |
| Messenger Traversing Hackerspace (2) probe | -0.12 +- 0.07 | +0.48 +- 0.09* | -0.14 +- 0.08 | +0.48 |  |  |
(38 more options with lower totals in the JSON.)

| planar option | MOC 1037 n2 | MOC 1036 n3 | AS 3023 n3 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Lushaka, the Sunken Seas (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.45 +- 0.18 | +0.16 +- 0.07* | -0.17 +- 0.05 | +0.16 | - | - |
| Sprightly Vonwacq | +0.54 +- 0.51 | +0.67 +- 0.10* | -0.23 +- 0.07 | +0.67 | no (missing Planar Sphere, Link Rope) | 59,537 (proxy only 0) at Smelted Heart |
| Giant Tree of Rapt Brooding | -0.45 +- 0.18 | +0.51 +- 0.06* | -0.12 +- 0.06 | +0.51 | no (missing Planar Sphere, Link Rope) | 59,537 (proxy only 800) at Unceasing Strife |
| Fleet of the Ageless | -0.19 +- 0.21 | +0.20 +- 0.06* | -0.05 +- 0.05 | +0.20 | no (missing Planar Sphere, Link Rope) | 59,537 (proxy only 800) at Untoppled Walls |
| Izumo Gensei and Takama Divine Realm | -0.45 +- 0.18 | +0.17 +- 0.08* | -0.03 +- 0.06 | +0.17 |  |  |
| Tengoku@Livestream | -0.45 +- 0.18 | +0.16 +- 0.07* | -0.17 +- 0.05 | +0.16 |  |  |
| Sigonia, the Unclaimed Desolation | -0.45 +- 0.18 | +0.16 +- 0.07* | -0.08 +- 0.10 | +0.16 |  |  |
| Arcadia of Woven Dreams | -0.45 +- 0.18 | +0.16 +- 0.07* | -0.17 +- 0.05 | +0.16 |  |  |
| Broken Keel | -0.45 +- 0.18 | +0.16 +- 0.07* | -0.17 +- 0.05 | +0.16 |  |  |
(7 more options with lower totals in the JSON.)


## Sunday (MOC 1037 n2 phainon_dhpt_sunday_bronya)

Worn: relic Sacerdos' Relived Ordeal (4); planar Lushaka, the Sunken Seas (2)

- 11740 Head +15 Sacerdos' Relived Ordeal, main HP · HP% 7.3%, CRIT Rate 2.9%, CRIT DMG 17.4%, Effect Hit Rate 7.7% · Sunday
- 5242 Hands +15 Sacerdos' Relived Ordeal, main ATK · DEF% 9.7%, SPD 4, CRIT DMG 11.0%, Break Effect 12.3% · Sunday
- 10888 Body +15 Sacerdos' Relived Ordeal, main CRIT DMG · HP% 3.4%, DEF% 21.6%, SPD 4, CRIT Rate 5.8% · Sunday
- 10084 Feet +15 Sacerdos' Relived Ordeal, main SPD · HP 42, ATK% 15.1%, Effect Hit Rate 8.6%, Effect RES 3.8% · Sunday
- 9789 Planar Sphere +15 Lushaka, the Sunken Seas, main DEF% · ATK 19, DEF 57, CRIT DMG 18.1%, Break Effect 11.6% · Sunday
- 15862 Link Rope +15 Lushaka, the Sunken Seas, main Energy Regeneration Rate · DEF 21, CRIT Rate 2.5%, CRIT DMG 16.8%, Effect Hit Rate 11.6% · Sunday

**Relic verdict:** keep. Highest relic ceiling: Wavestrider Captain (4): MOC 1037 n2 +0.05 +- 0.24 SPD-

**Planar verdict:** keep. Highest planar ceiling: Broken Keel: MOC 1037 n2 -0.20 +- 1.20

| relic option | MOC 1037 n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sacerdos' Relived Ordeal (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.17 +- 0.24 SPD- | +0.00 | - | - |
| Wavestrider Captain (4) | +0.05 +- 0.24 SPD- | +0.00 | no (missing Hands, Body) | 4,853 (proxy only 4,845) at Path of Thundersurge |
| Ever-Glorious Magical Girl (4) | +0.05 +- 0.24 SPD- | +0.00 | no (missing Body, Feet) | 4,443 (proxy only 4,443) at Path of Possession |
| Wavestrider Captain (2) probe | +0.05 +- 0.24 SPD- | +0.00 |  |  |
| Ever-Glorious Magical Girl (2) probe | +0.05 +- 0.24 SPD- | +0.00 |  |  |
| Watchmaker, Master of Dream Machinations (4) | -0.17 +- 0.24 SPD- | +0.00 | no (missing Hands, Body) | 4,853 (proxy only 4,845) at Path of Dreamdive |
| Guard of Wuthering Snow (4) | -0.17 +- 0.24 SPD- | +0.00 |  |  |
| Genius of Brilliant Stars (4) | -0.17 +- 0.24 SPD- | +0.00 |  |  |
| Thief of Shooting Meteor (4) | -0.17 +- 0.24 SPD- | +0.00 |  |  |
| Longevous Disciple (4) | -0.17 +- 0.24 SPD- | +0.00 |  |  |
| The Ashblazing Grand Duke (4) | -0.17 +- 0.24 SPD- | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC 1037 n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Lushaka, the Sunken Seas (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.62 +- 1.14 | +0.00 | - | - |
| Broken Keel | -0.20 +- 1.20 | +0.00 | yes: +0.00 (-0.55 +- 0.59) | owned (0 TP) |
| Fleet of the Ageless | -0.29 +- 1.20 | +0.00 | yes: +0.00 (-0.69 +- 0.71) | 526 (proxy only 526) at Untoppled Walls |
| Sigonia, the Unclaimed Desolation | -0.38 +- 1.11 | +0.00 | yes: +0.00 (-1.09 +- 0.08) | owned (0 TP) |
| Giant Tree of Rapt Brooding | -0.57 +- 0.06 | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | -0.62 +- 1.14 | +0.00 |  |  |
| Inert Salsotto | -0.62 +- 1.14 | +0.00 |  |  |
| Rutilant Arena | -0.62 +- 1.14 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | -0.62 +- 1.14 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Bronya (MOC 1037 n2 phainon_dhpt_sunday_bronya)

Worn: relic Sacerdos' Relived Ordeal (4); planar no bonus

- 10972 Head +15 Sacerdos' Relived Ordeal, main HP · DEF 59, HP% 3.4%, ATK% 7.7%, CRIT DMG 11.0% · Bronya
- 10287 Hands +15 Sacerdos' Relived Ordeal, main ATK · HP 76, HP% 6.9%, CRIT DMG 18.7%, Effect Hit Rate 3.4% · Bronya
- 3371 Body +15 Sacerdos' Relived Ordeal, main CRIT DMG · HP 76, ATK 38, HP% 8.2%, Effect Hit Rate 12.9% · Bronya
- 13379 Feet +15 Sacerdos' Relived Ordeal, main SPD · HP 84, HP% 11.6%, ATK% 6.9%, Effect RES 4.3% · Bronya
- 15171 Planar Sphere +15 Broken Keel, main Quantum DMG Boost · DEF% 9.1%, CRIT Rate 11.0%, CRIT DMG 12.3%, Effect Hit Rate 4.3% · Bronya
- 20913 Link Rope +15 City of Converging Stars, main Energy Regeneration Rate · HP% 3.8%, CRIT DMG 30.4%, Effect RES 4.3%, Break Effect 12.9% · unequipped

**Relic verdict:** keep. Highest relic ceiling: Messenger Traversing Hackerspace (4): MOC 1037 n2 +0.17 +- 0.06~

**Planar verdict:** keep (EV said farm Sprightly Vonwacq; by attempts: -0.63 +- 0.43 bars by attempts (best of 3, 200 seeds; phainon_dhpt_sunday_bronya 1928 -> 1991 AV): not clearly better). Highest planar ceiling: Sprightly Vonwacq: MOC 1037 n2 +0.81 +- 0.41*

| relic option | MOC 1037 n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sacerdos' Relived Ordeal (4) | 0 | 0 | worn | - |
| no bonus (reference) | -1.72 +- 0.62 SPD- | +0.00 | - | - |
| Messenger Traversing Hackerspace (4) | +0.17 +- 0.06~ | +0.17 | no (missing Feet) | 2,416 (proxy only 2,416) at Path of Elixir Seekers |
| Poet of Mourning Collapse (4) | +1.06 +- 0.62 SPD- | +0.00 | no (missing Feet) | 2,288 (proxy only 2,288) at Path of Aria |
| Musketeer of Wild Wheat (4) | -0.19 +- 0.07 | +0.00 | no (missing Feet) | 2,288 (proxy only 2,288) at Path of Drifting |
| Warrior Goddess of Sun and Thunder (4) | -0.19 +- 0.07 | +0.00 |  |  |
| Diviner of Distant Reach (4) | -0.19 +- 0.07 | +0.00 |  |  |
| Dreamlit Actor (4) | -0.19 +- 0.07 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | -0.19 +- 0.07 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | -0.19 +- 0.07 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | -0.19 +- 0.07 | +0.00 |  |  |
| Diviner of Distant Reach (2) probe | -0.19 +- 0.07 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC 1037 n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: no bonus | 0 | 0 | worn | - |
| no bonus (reference) | +0.00 +- 0.00 | +0.00 | - | - |
| Sprightly Vonwacq | +0.81 +- 0.41* | +0.81 | yes: +0.00 (+0.17 +- 0.85) | owned (0 TP) |
| The Wondrous BananAmusement Park | +0.00 +- 0.00~ | +0.00 | yes: +0.00 (+0.95 +- 0.69) | owned (0 TP) |
| Tengoku@Livestream | +0.00 +- 0.00~ | +0.00 | yes: +0.00 (+0.42 +- 0.44) | owned (0 TP) |
| Izumo Gensei and Takama Divine Realm | +0.00 +- 0.00~ | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | +0.00 +- 0.00~ | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | +0.00 +- 0.00~ | +0.00 |  |  |
| Fleet of the Ageless | +0.48 +- 0.41 | +0.00 |  |  |
| Giant Tree of Rapt Brooding | +0.12 +- 0.39 | +0.00 |  |  |
(8 more options with lower totals in the JSON.)


## Sparxie (MOC 1037 n3 elation, MOC 1036 n2 elation, AS 3023 n1 elation)

Worn: relic Ever-Glorious Magical Girl (4); planar Tengoku@Livestream (2)

- 21401 Head +15 Ever-Glorious Magical Girl, main HP · HP% 12.0%, SPD 2, CRIT DMG 18.1%, Break Effect 10.3% · Sparxie
- 22500 Hands +15 Ever-Glorious Magical Girl, main ATK · DEF 38, ATK% 8.2%, SPD 7, CRIT Rate 5.8% · Sparxie
- 18977 Body +15 Ever-Glorious Magical Girl, main CRIT Rate · DEF 59, ATK% 7.3%, SPD 4, HP 33 · Sparxie
- 18943 Feet +15 Ever-Glorious Magical Girl, main SPD · HP 76, ATK% 4.3%, CRIT DMG 23.3%, Effect Hit Rate 3.4% · Sparxie
- 27111 Planar Sphere +15 Tengoku@Livestream, main ATK% · DEF% 15.1%, CRIT DMG 5.1%, Break Effect 11.0%, CRIT Rate 5.8% · Sparxie
- 25608 Link Rope +15 Tengoku@Livestream, main ATK% · HP 33, DEF% 14.5%, CRIT DMG 11.0%, CRIT Rate 6.1% · Sparxie

**Relic verdict:** keep. Highest relic ceiling: Longevous Disciple (4): MOC 1037 n3 +0.01 +- 0.03, MOC 1036 n2 -0.01 +- 0.03, AS 3023 n1 +0.00 +- 0.00

**Planar verdict:** keep. Highest planar ceiling: Izumo Gensei and Takama Divine Realm: MOC 1037 n3 +0.03 +- 0.03, MOC 1036 n2 +0.00 +- 0.00, AS 3023 n1 +0.00 +- 0.00

| relic option | MOC 1037 n3 | MOC 1036 n2 | AS 3023 n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Ever-Glorious Magical Girl (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.06 +- 0.03 | -0.03 +- 0.03 | -0.04 +- 0.02 | +0.00 | - | - |
| Longevous Disciple (4) | +0.01 +- 0.03 | -0.01 +- 0.03 | +0.00 +- 0.00 | +0.00 | no (missing Hands, Body, Feet) | >=105,303 (proxy only 9,031) at Path of Elixir Seekers |
| Eagle of Twilight Line (4) | -0.05 +- 0.04 | +0.02 +- 0.02 | +0.00 +- 0.00 | +0.00 | no (missing Hands) | 314,377 (proxy only 0) at Path of Gelid Wind |
| Wavestrider Captain (4) | -0.03 +- 0.01 | -0.00 +- 0.03 | -0.01 +- 0.01 | +0.00 | no (missing Hands, Body) | 314,368 (proxy only 0) at Path of Thundersurge |
| Pioneer Diver of Dead Waters (4) | -0.02 +- 0.01 | -0.02 +- 0.02 | +0.00 +- 0.00 | +0.00 |  |  |
| The Wind-Soaring Valorous (4) | -0.03 +- 0.01 | -0.00 +- 0.03 | -0.02 +- 0.02 | +0.00 |  |  |
| Genius of Brilliant Stars (4) | -0.05 +- 0.03 | -0.00 +- 0.04 | +0.00 +- 0.00 | +0.00 |  |  |
| Diviner of Distant Reach (4) | -0.03 +- 0.04 | -0.02 +- 0.03 | -0.02 +- 0.02 | +0.00 |  |  |
| Scholar Lost in Erudition (4) | -0.05 +- 0.03 | -0.00 +- 0.03 | -0.02 +- 0.02 | +0.00 |  |  |
| World-Remaking Deliverer (4) | -0.05 +- 0.03 | -0.00 +- 0.03 | -0.02 +- 0.02 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | -0.05 +- 0.03 | -0.00 +- 0.03 | -0.02 +- 0.02 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC 1037 n3 | MOC 1036 n2 | AS 3023 n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Tengoku@Livestream (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.05 +- 0.03 | -0.02 +- 0.03 | -0.02 +- 0.02 | +0.00 | - | - |
| Izumo Gensei and Takama Divine Realm | +0.03 +- 0.03 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | yes: +0.00 (-0.00 +- 0.00 / -0.02 +- 0.03 / -0.04 +- 0.02) | owned (0 TP) |
| Punklorde Stage Zero | +0.01 +- 0.03 | -0.02 +- 0.02 | +0.00 +- 0.00 | +0.00 | yes: +0.00 (-0.07 +- 0.03 / -0.00 +- 0.03 / -0.02 +- 0.01) | 2,753 (proxy only 2,753) at Gilded Recollection |
| Inert Salsotto | -0.02 +- 0.01 | -0.02 +- 0.02 | +0.00 +- 0.00 | +0.00 | yes: +0.00 (-0.07 +- 0.03 / +0.04 +- 0.06 / -0.02 +- 0.01) | owned (0 TP) |
| Amphoreus, The Eternal Land | -0.02 +- 0.01 | -0.02 +- 0.02 | +0.00 +- 0.00 | +0.00 |  |  |
| Rutilant Arena | -0.02 +- 0.01 | -0.02 +- 0.02 | +0.00 +- 0.00 | +0.00 |  |  |
| The Wondrous BananAmusement Park | -0.02 +- 0.01 | -0.01 +- 0.03 | -0.02 +- 0.02 | +0.00 |  |  |
| Broken Keel | -0.03 +- 0.01 | -0.01 +- 0.03 | -0.02 +- 0.02 | +0.00 |  |  |
| Lushaka, the Sunken Seas | -0.05 +- 0.03 | -0.01 +- 0.03 | +0.00 +- 0.00 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Yao Guang (MOC 1037 n3 elation, MOC 1036 n2 elation, AS 3023 n1 elation)

Worn: relic Diviner of Distant Reach (4); planar Sprightly Vonwacq (2)

- 25145 Head +15 Diviner of Distant Reach, main HP · ATK% 8.2%, SPD 7, Break Effect 10.3%, HP% 3.8% · Yao Guang
- 24113 Hands +15 Diviner of Distant Reach, main ATK · DEF 16, HP% 4.3%, SPD 11, Effect RES 7.7% · Yao Guang
- 25381 Body +15 Diviner of Distant Reach, main CRIT Rate · ATK 21, SPD 6, CRIT DMG 5.8%, Effect RES 11.2% · Yao Guang
- 17911 Feet +15 Diviner of Distant Reach, main SPD · HP 33, DEF 55, ATK% 3.4%, CRIT DMG 23.3% · Yao Guang
- 23653 Planar Sphere +15 Sprightly Vonwacq, main ATK% · DEF% 4.8%, Effect Hit Rate 3.4%, Break Effect 18.1%, SPD 7 · Yao Guang
- 23393 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · SPD 7, CRIT DMG 11.0%, Effect RES 8.2%, HP 38 · Yao Guang

**Relic verdict:** keep. Highest relic ceiling: Messenger Traversing Hackerspace (4): MOC 1037 n3 -0.05 +- 0.03, MOC 1036 n2 -0.00 +- 0.03, AS 3023 n1 -0.01 +- 0.01

**Planar verdict:** keep. Highest planar ceiling: Punklorde Stage Zero: MOC 1037 n3 -0.04 +- 0.04, MOC 1036 n2 -0.11 +- 0.02, AS 3023 n1 -0.03 +- 0.02

| relic option | MOC 1037 n3 | MOC 1036 n2 | AS 3023 n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Diviner of Distant Reach (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.05 +- 0.04 SPD- | -0.27 +- 0.02 SPD- | -0.07 +- 0.02 SPD- | +0.00 | - | - |
| Messenger Traversing Hackerspace (4) | -0.05 +- 0.03 | -0.00 +- 0.03 | -0.01 +- 0.01 | +0.00 | no (missing Head, Hands, Body, Feet) | 310,302 (proxy only 77,139) at Path of Elixir Seekers |
| Eagle of Twilight Line (4) | +0.02 +- 0.05 SPD- | -0.05 +- 0.04 SPD- | -0.06 +- 0.02 SPD- | +0.00 | no (missing Head, Hands, Body) | 322,310 (proxy only 85,396) at Path of Gelid Wind |
| Musketeer of Wild Wheat (4) | -0.07 +- 0.03 | -0.00 +- 0.02 | -0.07 +- 0.02 | +0.00 | no (missing Head, Hands, Feet) | 310,302 (proxy only 77,139) at Path of Drifting |
| Sacerdos' Relived Ordeal (4) | -0.07 +- 0.03 | -0.00 +- 0.02 | -0.07 +- 0.02 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (4) | -0.07 +- 0.03 | -0.00 +- 0.02 | -0.07 +- 0.02 | +0.00 |  |  |
| Dreamlit Actor (4) | -0.07 +- 0.03 | -0.00 +- 0.02 | -0.07 +- 0.02 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | -0.07 +- 0.03 | -0.00 +- 0.02 | -0.07 +- 0.02 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | -0.07 +- 0.03 | -0.00 +- 0.02 | -0.07 +- 0.02 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | -0.07 +- 0.03 | -0.00 +- 0.02 | -0.07 +- 0.02 | +0.00 |  |  |
| Diviner of Distant Reach (2) probe | -0.07 +- 0.03 | -0.00 +- 0.02 | -0.07 +- 0.02 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC 1037 n3 | MOC 1036 n2 | AS 3023 n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.08 +- 0.04 | -0.20 +- 0.05 | -0.04 +- 0.02 | +0.00 | - | - |
| Punklorde Stage Zero | -0.04 +- 0.04 | -0.11 +- 0.02 | -0.03 +- 0.02 | +0.00 | no (missing Planar Sphere, Link Rope) | 55,837 (proxy only 55,837) at Gilded Recollection |
| Broken Keel | -0.04 +- 0.04 | -0.13 +- 0.05 | -0.02 +- 0.02 | +0.00 | no (missing Planar Sphere, Link Rope) | 55,837 (proxy only 55,837) at Fruit of Evil |
| Sigonia, the Unclaimed Desolation | -0.04 +- 0.04 | -0.16 +- 0.04 | -0.03 +- 0.02 | +0.00 | no (missing Planar Sphere, Link Rope) | 55,837 (proxy only 55,837) at To Sweet Dreams |
| Izumo Gensei and Takama Divine Realm | -0.04 +- 0.04 | -0.16 +- 0.04 | -0.03 +- 0.02 | +0.00 |  |  |
| Giant Tree of Rapt Brooding | -0.05 +- 0.04 | -0.17 +- 0.04 | -0.03 +- 0.02 | +0.00 |  |  |
| Rutilant Arena | -0.04 +- 0.04 | -0.18 +- 0.05 | -0.03 +- 0.02 | +0.00 |  |  |
| Inert Salsotto | -0.04 +- 0.04 | -0.18 +- 0.05 | -0.03 +- 0.02 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -0.04 +- 0.04 | -0.18 +- 0.05 | -0.03 +- 0.02 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Pearl (MOC 1037 n3 elation, MOC 1036 n2 elation, AS 3023 n1 elation)

Worn: relic Dreamlit Actor (4); planar Sprightly Vonwacq (2)

- 29766 Head +15 Dreamlit Actor, main HP · DEF% 4.8%, SPD 4, CRIT Rate 6.1%, Break Effect 18.7% · Pearl
- 29611 Hands +15 Dreamlit Actor, main ATK · ATK% 10.3%, DEF% 5.4%, Break Effect 5.1%, SPD 6 · Pearl
- 29639 Body +15 Dreamlit Actor, main DEF% · HP 67, HP% 3.8%, SPD 6, Break Effect 19.4% · Pearl
- 29682 Feet +15 Dreamlit Actor, main SPD · HP 67, DEF% 10.8%, Effect RES 10.8%, Effect Hit Rate 3.8% · Pearl
- 23353 Planar Sphere +15 Sprightly Vonwacq, main DEF% · HP 71, DEF 40, SPD 5, Effect RES 11.2% · Pearl
- 24358 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · SPD 6, CRIT DMG 5.1%, Effect RES 12.0%, HP% 4.3% · Pearl

**Relic verdict:** keep. Highest relic ceiling: Warrior Goddess of Sun and Thunder (4): MOC 1037 n3 -0.03 +- 0.04, MOC 1036 n2 -0.00 +- 0.03, AS 3023 n1 -0.02 +- 0.02

**Planar verdict:** keep. Highest planar ceiling: Broken Keel: MOC 1037 n3 +0.09 +- 0.04~, MOC 1036 n2 +0.08 +- 0.03~, AS 3023 n1 -0.01 +- 0.01

| relic option | MOC 1037 n3 | MOC 1036 n2 | AS 3023 n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Dreamlit Actor (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.08 +- 0.03 SPD- | -0.02 +- 0.03 SPD- | -0.06 +- 0.02 SPD- | +0.00 | - | - |
| Warrior Goddess of Sun and Thunder (4) | -0.03 +- 0.04 | -0.00 +- 0.03 | -0.02 +- 0.02 | +0.00 | no (missing Body) | 5,013 (proxy only 0) at Path of Thundersurge |
| Messenger Traversing Hackerspace (4) | -0.02 +- 0.04 | -0.00 +- 0.03 | -0.04 +- 0.02 | +0.00 | no (missing Hands, Body, Feet) | 7,169 (proxy only 4,461) at Path of Elixir Seekers |
| Eagle of Twilight Line (4) | -0.05 +- 0.03 SPD- | -0.02 +- 0.03 SPD- | +0.00 +- 0.00 SPD- | +0.00 | no (missing Body, Hands) | 5,281 (proxy only 5,281) at Path of Gelid Wind |
| Sacerdos' Relived Ordeal (4) | -0.05 +- 0.03 | -0.01 +- 0.03 | -0.05 +- 0.03 | +0.00 |  |  |
| Diviner of Distant Reach (4) | -0.05 +- 0.04 | -0.01 +- 0.02 | -0.07 +- 0.03 | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | -0.05 +- 0.04 | -0.02 +- 0.03 | -0.07 +- 0.03 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | -0.05 +- 0.04 | -0.02 +- 0.03 | -0.07 +- 0.03 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | -0.05 +- 0.04 | -0.02 +- 0.03 | -0.07 +- 0.03 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | -0.05 +- 0.04 | -0.02 +- 0.03 | -0.07 +- 0.03 | +0.00 |  |  |
| Diviner of Distant Reach (2) probe | -0.05 +- 0.04 | -0.02 +- 0.03 | -0.07 +- 0.03 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC 1037 n3 | MOC 1036 n2 | AS 3023 n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.02 +- 0.03 | +0.00 +- 0.00 | -0.02 +- 0.01 | +0.00 | - | - |
| Broken Keel | +0.09 +- 0.04~ | +0.08 +- 0.03~ | -0.01 +- 0.01 | +0.18 | no (missing Planar Sphere, Link Rope) | 53,504 (proxy only 53,504) at Fruit of Evil |
| Izumo Gensei and Takama Divine Realm | +0.02 +- 0.03 | +0.00 +- 0.00~ | -0.02 +- 0.01 | +0.00 | no (missing Planar Sphere, Link Rope) | 21,662 (proxy only 19,950) at To Sweet Dreams |
| Inert Salsotto | +0.02 +- 0.03 | +0.00 +- 0.00~ | -0.02 +- 0.01 | +0.00 | no (missing Planar Sphere, Link Rope) | 21,662 (proxy only 19,950) at Permafrost |
| Rutilant Arena | +0.02 +- 0.03 | +0.00 +- 0.00~ | -0.02 +- 0.01 | +0.00 |  |  |
| Amphoreus, The Eternal Land | +0.02 +- 0.03 | +0.00 +- 0.00~ | -0.02 +- 0.01 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | +0.02 +- 0.03 | +0.00 +- 0.00~ | -0.02 +- 0.01 | +0.00 |  |  |
| Punklorde Stage Zero | +0.02 +- 0.03 | +0.00 +- 0.00~ | -0.02 +- 0.01 | +0.00 |  |  |
| The Wondrous BananAmusement Park | +0.02 +- 0.03 | +0.00 +- 0.00~ | -0.02 +- 0.01 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Silver Wolf LV.999 (MOC 1037 n3 elation, MOC 1036 n2 elation, AS 3023 n1 elation)

Worn: relic Ever-Glorious Magical Girl (4); planar Punklorde Stage Zero (2)

- 22548 Head +15 Ever-Glorious Magical Girl, main HP · HP% 6.9%, SPD 7, CRIT DMG 5.1%, DEF 40 · Silver Wolf LV.999
- 19296 Hands +15 Ever-Glorious Magical Girl, main ATK · ATK% 4.3%, CRIT Rate 11.6%, CRIT DMG 18.7%, Effect RES 3.8% · Silver Wolf LV.999
- 20426 Body +15 Ever-Glorious Magical Girl, main CRIT Rate · ATK% 7.7%, SPD 7, CRIT DMG 12.3%, Effect Hit Rate 7.7% · Silver Wolf LV.999
- 20427 Feet +15 Ever-Glorious Magical Girl, main SPD · DEF 16, CRIT Rate 5.5%, CRIT DMG 23.9%, Effect Hit Rate 7.3% · Silver Wolf LV.999
- 23301 Planar Sphere +15 Punklorde Stage Zero, main HP% · DEF 16, CRIT DMG 12.9%, Effect Hit Rate 3.8%, SPD 8 · Silver Wolf LV.999
- 20886 Link Rope +15 Punklorde Stage Zero, main DEF% · SPD 9, CRIT Rate 3.2%, Break Effect 11.0%, Effect RES 3.8% · Silver Wolf LV.999

**Relic verdict:** keep. Highest relic ceiling: Genius of Brilliant Stars (4): MOC 1037 n3 -0.07 +- 0.03, MOC 1036 n2 -0.03 +- 0.03, AS 3023 n1 -0.02 +- 0.02

**Planar verdict:** keep. Highest planar ceiling: Sigonia, the Unclaimed Desolation: MOC 1037 n3 +0.01 +- 0.05, MOC 1036 n2 +0.04 +- 0.03, AS 3023 n1 -0.05 +- 0.03

| relic option | MOC 1037 n3 | MOC 1036 n2 | AS 3023 n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Ever-Glorious Magical Girl (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.02 +- 0.05 | -0.04 +- 0.04 | -0.12 +- 0.00 | +0.00 | - | - |
| Genius of Brilliant Stars (4) | -0.07 +- 0.03 | -0.03 +- 0.03 | -0.02 +- 0.02 | +0.00 | no (missing Head, Body) | 8,573 (proxy only 8,573) at Path of Providence |
| As Navigator Isee Sees It (4) | -0.02 +- 0.05 | -0.04 +- 0.04 | -0.12 +- 0.00 | +0.00 | no (missing Head, Hands, Body, Feet) | 362,117 (proxy only 360,860) at Path of Insight |
| Hero of Triumphant Song (4) | -0.02 +- 0.05 | -0.04 +- 0.04 | -0.12 +- 0.00 | +0.00 | no (missing Head, Body, Feet) | 362,117 (proxy only 360,860) at Path of Aria |
| Musketeer of Wild Wheat (2) probe | -0.02 +- 0.05 | -0.04 +- 0.04 | -0.12 +- 0.00 | +0.00 |  |  |
| The Wind-Soaring Valorous (2) probe | -0.02 +- 0.05 | -0.04 +- 0.04 | -0.12 +- 0.00 | +0.00 |  |  |
| Hero of Triumphant Song (2) probe | -0.02 +- 0.05 | -0.04 +- 0.04 | -0.12 +- 0.00 | +0.00 |  |  |
| As Navigator Isee Sees It (2) probe | -0.02 +- 0.05 | -0.04 +- 0.04 | -0.12 +- 0.00 | +0.00 |  |  |
| Pioneer Diver of Dead Waters (2) probe | -0.02 +- 0.05 | -0.04 +- 0.04 | -0.12 +- 0.00 | +0.00 |  |  |
| Guard of Wuthering Snow (4) | -0.02 +- 0.05 | -0.04 +- 0.04 | -0.12 +- 0.00 | +0.00 |  |  |
| Guard of Wuthering Snow (2) probe | -0.02 +- 0.05 | -0.04 +- 0.04 | -0.12 +- 0.00 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC 1037 n3 | MOC 1036 n2 | AS 3023 n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Punklorde Stage Zero (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.05 +- 0.04 | -0.02 +- 0.03 | -0.05 +- 0.03 | +0.00 | - | - |
| Sigonia, the Unclaimed Desolation | +0.01 +- 0.05 | +0.04 +- 0.03 | -0.05 +- 0.03 | +0.00 | no (missing Planar Sphere, Link Rope) | 83,028 (proxy only 23,088) at To Sweet Dreams |
| Izumo Gensei and Takama Divine Realm | -0.05 +- 0.03 | -0.00 +- 0.03 | -0.02 +- 0.02 | +0.00 | no (missing Planar Sphere, Link Rope) | 83,028 (proxy only 23,549) at To Sweet Dreams |
| Rutilant Arena | -0.05 +- 0.03 | -0.00 +- 0.02 | -0.05 +- 0.03 | +0.00 | no (missing Planar Sphere, Link Rope) | 83,028 (proxy only 23,549) at Fruit of Evil |
| Inert Salsotto | -0.05 +- 0.03 | -0.00 +- 0.02 | -0.05 +- 0.03 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -0.05 +- 0.03 | -0.00 +- 0.02 | -0.05 +- 0.03 | +0.00 |  |  |
| The Wondrous BananAmusement Park | -0.05 +- 0.03 | -0.00 +- 0.02 | -0.05 +- 0.03 | +0.00 |  |  |
| Tengoku@Livestream | -0.05 +- 0.03 | -0.00 +- 0.02 | -0.05 +- 0.03 | +0.00 |  |  |
| Broken Keel | -0.06 +- 0.03 | -0.00 +- 0.02 | -0.05 +- 0.03 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## The Herta (MOC 1036 n3 herta_dhpt, AS 3023 n3 herta_dhpt)

Worn: relic Scholar Lost in Erudition (4); planar Izumo Gensei and Takama Divine Realm (2)

- 11649 Head +15 Scholar Lost in Erudition, main HP · HP% 7.7%, ATK% 12.5%, CRIT Rate 2.5%, CRIT DMG 11.6% · The Herta
- 5364 Hands +15 Scholar Lost in Erudition, main ATK · HP 42, ATK% 3.8%, CRIT Rate 8.7%, CRIT DMG 18.1% · The Herta
- 16089 Body +15 Scholar Lost in Erudition, main CRIT Rate · HP% 7.3%, ATK% 12.0%, DEF% 5.4%, CRIT DMG 18.1% · The Herta
- 16004 Feet +15 Scholar Lost in Erudition, main ATK% · HP 42, ATK 38, CRIT Rate 8.7%, CRIT DMG 11.6% · The Herta
- 7269 Planar Sphere +15 Izumo Gensei and Takama Divine Realm, main Ice DMG Boost · ATK 19, CRIT Rate 5.8%, CRIT DMG 23.3%, Effect RES 3.8% · The Herta
- 8198 Link Rope +15 Izumo Gensei and Takama Divine Realm, main ATK% · CRIT Rate 2.5%, CRIT DMG 16.8%, Effect Hit Rate 7.7%, Effect RES 7.7% · The Herta

**Relic verdict:** keep (EV said farm World-Remaking Deliverer (4); by attempts: -0.62 +- 0.15 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1576 AV): clearly worse). Highest relic ceiling: World-Remaking Deliverer (4): MOC 1036 n3 +0.31 +- 0.11*, AS 3023 n3 -0.14 +- 0.13

**Planar verdict:** keep (Sigonia, the Unclaimed Desolation +0.33 bars is not counted: "no bonus" does as well, so the gain is from dropping the current set, not from its bonus). Highest planar ceiling: Sigonia, the Unclaimed Desolation: MOC 1036 n3 +0.33 +- 0.09*, AS 3023 n3 -0.05 +- 0.10

| relic option | MOC 1036 n3 | AS 3023 n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Scholar Lost in Erudition (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.07 +- 0.12 | -0.25 +- 0.07 | +0.00 | - | - |
| Pioneer Diver of Dead Waters (2) probe | +0.31 +- 0.09* | -0.19 +- 0.09 | +0.31 |  |  |
| World-Remaking Deliverer (4) | +0.31 +- 0.11* | -0.14 +- 0.13 | +0.31 | yes: +0.00 (-1.32 +- 0.11 / -1.32 +- 0.08) | owned (0 TP) |
| Scholar Lost in Erudition (2) probe | +0.31 +- 0.11* | -0.14 +- 0.13 | +0.31 |  |  |
| World-Remaking Deliverer (2) probe | +0.31 +- 0.11* | -0.14 +- 0.13 | +0.31 |  |  |
| Ever-Glorious Magical Girl (4) | +0.27 +- 0.10* | -0.17 +- 0.11 | +0.27 | yes: +0.00 (-0.96 +- 0.10 / -0.75 +- 0.03) | owned (0 TP) |
| Wavestrider Captain (2) probe | +0.27 +- 0.10* | -0.17 +- 0.11 | +0.27 |  |  |
| Ever-Glorious Magical Girl (2) probe | +0.27 +- 0.10* | -0.17 +- 0.11 | +0.27 |  |  |
| Genius of Brilliant Stars (4) | +0.14 +- 0.10 | -0.04 +- 0.09 | +0.00 | yes: +0.00 (-0.82 +- 0.07 / -0.58 +- 0.08) | owned (0 TP) |
| Hero of Triumphant Song (4) | +0.27 +- 0.14 | -0.20 +- 0.10 | +0.00 |  |  |
| Musketeer of Wild Wheat (2) probe | +0.27 +- 0.14 | -0.20 +- 0.10 | +0.00 |  |  |
(38 more options with lower totals in the JSON.)

| planar option | MOC 1036 n3 | AS 3023 n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Izumo Gensei and Takama Divine Realm (2) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.29 +- 0.11* | -0.18 +- 0.03 | +0.29 | - | - |
| Sigonia, the Unclaimed Desolation | +0.33 +- 0.09* | -0.05 +- 0.10 | +0.33 | yes: +0.00 (-0.46 +- 0.09 / -0.15 +- 0.10) | owned (0 TP) |
| Fleet of the Ageless | +0.30 +- 0.11* | -0.17 +- 0.04 | +0.30 | yes: +0.00 (-0.72 +- 0.10 / -0.68 +- 0.09) | 279 (proxy only 279) at Untoppled Walls |
| Bone Collection's Serene Demesne | +0.30 +- 0.11* | -0.17 +- 0.04 | +0.30 | yes: +0.00 (-0.81 +- 0.07 / -0.70 +- 0.06) | owned (0 TP) |
| Broken Keel | +0.29 +- 0.11* | -0.18 +- 0.03 | +0.29 |  |  |
| Arcadia of Woven Dreams | +0.29 +- 0.11* | -0.18 +- 0.03 | +0.29 |  |  |
| Punklorde Stage Zero | +0.29 +- 0.11* | -0.18 +- 0.03 | +0.29 |  |  |
| Giant Tree of Rapt Brooding | +0.21 +- 0.09* | -0.12 +- 0.09 | +0.21 |  |  |
| Rutilant Arena | +0.07 +- 0.06 | -0.02 +- 0.07 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Anaxa (MOC 1036 n3 herta_dhpt, AS 3023 n3 herta_dhpt)

Worn: relic Eagle of Twilight Line (4); planar Izumo Gensei and Takama Divine Realm (2)

- 6192 Head +15 Eagle of Twilight Line, main HP · SPD 6, CRIT Rate 5.8%, Effect RES 8.2%, Break Effect 5.8% · Anaxa
- 14577 Hands +15 Eagle of Twilight Line, main ATK · ATK% 11.6%, DEF% 4.3%, Effect RES 3.4%, SPD 7 · Anaxa
- 22875 Body +15 Eagle of Twilight Line, main CRIT Rate · CRIT DMG 18.1%, Effect RES 8.2%, Break Effect 5.1%, ATK 40 · Anaxa
- 8307 Feet +15 Eagle of Twilight Line, main SPD · HP 33, DEF% 4.8%, CRIT Rate 8.4%, Break Effect 16.8% · Anaxa
- 6008 Planar Sphere +15 Izumo Gensei and Takama Divine Realm, main Wind DMG Boost · ATK 21, SPD 4, CRIT DMG 22.0%, Effect Hit Rate 4.3% · Anaxa
- 5993 Link Rope +15 Izumo Gensei and Takama Divine Realm, main Energy Regeneration Rate · HP% 7.7%, SPD 6, CRIT Rate 5.8%, CRIT DMG 6.4% · Anaxa

**Relic verdict:** keep (Genius of Brilliant Stars (4) +0.56 bars is not counted: "no bonus" does as well, so the gain is from dropping the current set, not from its bonus). Highest relic ceiling: Genius of Brilliant Stars (4): MOC 1036 n3 +0.56 +- 0.10*, AS 3023 n3 -0.16 +- 0.09

**Planar verdict:** re-equip owned Sprightly Vonwacq (by attempts: +0.43 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1259 AV): worth it); EV said farm Lushaka, the Sunken Seas, by attempts +0.08 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1364 AV): not clearly better. Highest planar ceiling: Lushaka, the Sunken Seas: MOC 1036 n3 +0.70 +- 0.08*, AS 3023 n3 +0.09 +- 0.07

Owned pieces for Sprightly Vonwacq:
- MOC 1036: 8888 Planar Sphere +15 Sprightly Vonwacq, main HP% · ATK% 4.3%, SPD 5, CRIT DMG 21.3%, Break Effect 5.8% · unequipped
- MOC 1036: 31885 Link Rope +15 Sprightly Vonwacq, main HP% · HP 33, SPD 7, Break Effect 18.1%, CRIT Rate 2.9% · unequipped
- AS 3023: 24372 Planar Sphere +15 Sprightly Vonwacq, main ATK% · HP% 8.2%, CRIT Rate 6.4%, Effect RES 4.3%, SPD 6 · Trailblazer
- AS 3023: 31885 Link Rope +15 Sprightly Vonwacq, main HP% · HP 33, SPD 7, Break Effect 18.1%, CRIT Rate 2.9% · unequipped

| relic option | MOC 1036 n3 | AS 3023 n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Eagle of Twilight Line (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.49 +- 0.09* | -0.18 +- 0.09 | +0.49 | - | - |
| Genius of Brilliant Stars (4) | +0.56 +- 0.10* | -0.16 +- 0.09 | +0.56 | no (missing Hands) | 61,954 (proxy only 0) at Path of Providence |
| Pioneer Diver of Dead Waters (4) | +0.51 +- 0.10* | -0.14 +- 0.08 | +0.51 | no (missing Head, Hands) | 70,007 (proxy only 1,940) at Path of Dreamdive |
| Watchmaker, Master of Dream Machinations (4) | +0.49 +- 0.09* | -0.18 +- 0.09 | +0.49 | no (missing Head, Hands) | 70,007 (proxy only 1,940) at Path of Dreamdive |
| Thief of Shooting Meteor (2) probe | +0.49 +- 0.09* | -0.18 +- 0.09 | +0.49 |  |  |
| Watchmaker, Master of Dream Machinations (2) probe | +0.49 +- 0.09* | -0.18 +- 0.09 | +0.49 |  |  |
| Thief of Shooting Meteor (2) + Guard of Wuthering Snow (2) | +0.49 +- 0.09* | -0.18 +- 0.09 | +0.49 |  |  |
| Watchmaker, Master of Dream Machinations (2) + Guard of Wuthering Snow (2) | +0.49 +- 0.09* | -0.18 +- 0.09 | +0.49 |  |  |
| Guard of Wuthering Snow (4) | +0.49 +- 0.09* | -0.18 +- 0.09 | +0.49 |  |  |
| The Ashblazing Grand Duke (4) | +0.49 +- 0.09* | -0.18 +- 0.09 | +0.49 |  |  |
| Self-Enshrouded Recluse (4) | +0.49 +- 0.09* | -0.18 +- 0.09 | +0.49 |  |  |
(38 more options with lower totals in the JSON.)

| planar option | MOC 1036 n3 | AS 3023 n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Izumo Gensei and Takama Divine Realm (2) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.07 +- 0.07 | -0.10 +- 0.05 | +0.00 | - | - |
| Lushaka, the Sunken Seas | +0.70 +- 0.08* | +0.09 +- 0.07 | +0.70 | yes: +0.32 (+0.32 +- 0.11* / -0.06 +- 0.04) | owned (0 TP) |
| Sprightly Vonwacq | +0.65 +- 0.09* | -0.19 +- 0.07 | +0.65 | yes: +0.51 (+0.51 +- 0.09* / -0.15 +- 0.09) | 7,027 (proxy only 0) at Smelted Heart |
| Giant Tree of Rapt Brooding | +0.41 +- 0.06* | +0.01 +- 0.02 | +0.41 | no (missing Planar Sphere, Link Rope) | 7,596 (proxy only 388) at Unceasing Strife |
| Inert Salsotto | +0.02 +- 0.05 | +0.03 +- 0.03 | +0.00 |  |  |
| Rutilant Arena | +0.01 +- 0.02 | +0.03 +- 0.03 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | +0.03 +- 0.05 | -0.03 +- 0.06 | +0.00 |  |  |
| Amphoreus, The Eternal Land | +0.01 +- 0.05 | -0.03 +- 0.06 | +0.00 |  |  |
| Fleet of the Ageless | -0.07 +- 0.05 | +0.00 +- 0.06 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Tribbie (MOC 1036 n3 herta_dhpt, AS 3023 n3 herta_dhpt)

Worn: relic Poet of Mourning Collapse (4); planar Bone Collection's Serene Demesne (2)

- 15833 Head +15 Poet of Mourning Collapse, main HP · HP% 11.6%, CRIT Rate 6.4%, CRIT DMG 11.6%, Effect Hit Rate 7.7% · Tribbie
- 15558 Hands +15 Poet of Mourning Collapse, main ATK · CRIT Rate 9.3%, CRIT DMG 6.4%, Effect Hit Rate 12.0%, Effect RES 3.4% · Tribbie
- 15818 Body +15 Poet of Mourning Collapse, main CRIT Rate · HP% 7.7%, ATK% 8.6%, DEF% 10.2%, CRIT DMG 17.4% · Tribbie
- 9170 Feet +15 Poet of Mourning Collapse, main HP% · ATK 71, DEF 16, CRIT Rate 3.2%, CRIT DMG 10.3% · Tribbie
- 16614 Planar Sphere +15 Bone Collection's Serene Demesne, main HP% · ATK 16, DEF 38, CRIT DMG 18.1%, Effect Hit Rate 6.9% · Tribbie
- 6675 Link Rope +15 Bone Collection's Serene Demesne, main Energy Regeneration Rate · ATK 57, DEF 55, HP% 4.3%, CRIT DMG 12.9% · Tribbie

**Relic verdict:** keep (EV said farm Eagle of Twilight Line (4); by attempts: -0.01 +- 0.15 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1393 AV): not clearly better). Highest relic ceiling: Eagle of Twilight Line (4): MOC 1036 n3 +0.51 +- 0.08*, AS 3023 n3 -0.05 +- 0.02

**Planar verdict:** keep (EV said re-equip Giant Tree of Rapt Brooding; by attempts: -0.47 +- 0.18 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1531 AV): clearly worse). Highest planar ceiling: Giant Tree of Rapt Brooding: MOC 1036 n3 +0.23 +- 0.08*, AS 3023 n3 -0.05 +- 0.10

| relic option | MOC 1036 n3 | AS 3023 n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Poet of Mourning Collapse (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.12 +- 0.10 | -0.07 +- 0.08 | +0.00 | - | - |
| Eagle of Twilight Line (4) | +0.51 +- 0.08* | -0.05 +- 0.02 | +0.51 | yes: +0.00 (+0.16 +- 0.09 / -0.16 +- 0.07) | owned (0 TP) |
| Genius of Brilliant Stars (4) | +0.21 +- 0.11 | -0.09 +- 0.10 | +0.00 | yes: +0.00 (+0.29 +- 0.17 / -0.13 +- 0.11) | owned (0 TP) |
| Guard of Wuthering Snow (4) | +0.17 +- 0.09 | -0.07 +- 0.08 | +0.00 | yes: +0.00 (+0.14 +- 0.13 / -0.15 +- 0.10) | 984 (proxy only 984) at Path of Providence |
| Guard of Wuthering Snow (2) probe | +0.17 +- 0.09 | -0.07 +- 0.08 | +0.00 |  |  |
| Longevous Disciple (4) | +0.19 +- 0.11 | -0.08 +- 0.10 | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | +0.18 +- 0.12 | -0.11 +- 0.03 | +0.00 |  |  |
| Messenger Traversing Hackerspace (4) | +0.18 +- 0.12 | -0.11 +- 0.03 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (4) | +0.18 +- 0.12 | -0.11 +- 0.03 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (4) | +0.18 +- 0.12 | -0.11 +- 0.03 | +0.00 |  |  |
| Diviner of Distant Reach (4) | +0.18 +- 0.12 | -0.11 +- 0.03 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC 1036 n3 | AS 3023 n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Bone Collection's Serene Demesne (2) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.09 +- 0.10 | +0.06 +- 0.06 | +0.00 | - | - |
| Giant Tree of Rapt Brooding | +0.23 +- 0.08* | -0.05 +- 0.10 | +0.23 | yes: +0.58 (+0.58 +- 0.12* / -0.08 +- 0.05) | owned (0 TP) |
| Sigonia, the Unclaimed Desolation | +0.05 +- 0.07 | +0.00 +- 0.04 | +0.00 | yes: +0.35 (+0.35 +- 0.11* / -0.07 +- 0.02) | 568 (proxy only 568) at To Sweet Dreams |
| Lushaka, the Sunken Seas | -0.03 +- 0.04 | +0.05 +- 0.06 | +0.00 | yes: +0.57 (+0.57 +- 0.07* / +0.05 +- 0.06) | 4,940 (proxy only 4,940) at Famished Worker |
| Fleet of the Ageless | +0.02 +- 0.05 | +0.00 +- 0.04 | +0.00 |  |  |
| The Wondrous BananAmusement Park | +0.02 +- 0.05 | +0.00 +- 0.04 | +0.00 |  |  |
| Tengoku@Livestream | +0.02 +- 0.05 | +0.00 +- 0.04 | +0.00 |  |  |
| Sprightly Vonwacq | -0.07 +- 0.10 | +0.07 +- 0.06 | +0.00 |  |  |
| Rutilant Arena | -0.07 +- 0.10 | +0.06 +- 0.06 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Hyacine (AS 3023 n2 archer_hyacine)

Worn: relic Warrior Goddess of Sun and Thunder (4); planar no bonus

- 13235 Head +15 Warrior Goddess of Sun and Thunder, main HP · HP% 4.3%, DEF% 5.4%, SPD 9, CRIT Rate 9.0% · Hyacine
- 16447 Hands +15 Warrior Goddess of Sun and Thunder, main ATK · HP 71, ATK% 4.3%, SPD 2, CRIT DMG 22.0% · Hyacine
- 16467 Body +15 Warrior Goddess of Sun and Thunder, main Outgoing Healing Boost · HP 114, CRIT DMG 11.0%, Break Effect 11.6%, HP% 3.4% · Hyacine
- 25752 Feet +0 Warrior Goddess of Sun and Thunder, main SPD · HP 38, HP% 4.3%, DEF% 4.3%, CRIT DMG 5.8% · Hyacine
- 19606 Planar Sphere +15 Giant Tree of Rapt Brooding, main HP% · DEF 19, CRIT DMG 23.9%, Effect Hit Rate 7.3%, HP 42 · Hyacine
- 27793 Link Rope +15 Tengoku@Livestream, main ATK% · HP 38, DEF 57, SPD 6, CRIT Rate 5.8% · Hyacine

**Relic verdict:** keep. Highest relic ceiling: World-Remaking Deliverer (4): AS 3023 n2 +0.54 +- 0.32 SPD-

**Planar verdict:** keep. Highest planar ceiling: Amphoreus, The Eternal Land: AS 3023 n2 +0.01 +- 0.01~

| relic option | AS 3023 n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Warrior Goddess of Sun and Thunder (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.19 +- 0.08 SPD- | +0.00 | - | - |
| World-Remaking Deliverer (4) | +0.54 +- 0.32 SPD- | +0.00 | no (missing Head, Feet) | 76,973 (proxy only 0) at Path of Hidden Salvation |
| Poet of Mourning Collapse (4) | +0.40 +- 0.29 SPD- | +0.00 | no (missing Head) | 76,883 (proxy only 0) at Path of Aria |
| Guard of Wuthering Snow (4) | +0.30 +- 0.29 SPD- | +0.00 | no (missing Head) | 76,357 (proxy only 0) at Path of Providence |
| Messenger Traversing Hackerspace (4) | +0.28 +- 0.25 | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | +0.25 +- 0.25 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (4) | +0.25 +- 0.25 | +0.00 |  |  |
| Diviner of Distant Reach (4) | +0.25 +- 0.25 | +0.00 |  |  |
| Dreamlit Actor (4) | +0.25 +- 0.25 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | +0.25 +- 0.25 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | +0.25 +- 0.25 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | AS 3023 n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: no bonus | 0 | 0 | worn | - |
| no bonus (reference) | +0.00 +- 0.00 | +0.00 | - | - |
| Amphoreus, The Eternal Land | +0.01 +- 0.01~ | +0.01 | no (missing Link Rope) | 3,829 (proxy only 1,315) at Within the West Wind |
| Fleet of the Ageless | +0.50 +- 0.32 | +0.00 | no (missing Link Rope) | 3,829 (proxy only 1,315) at Untoppled Walls |
| Lushaka, the Sunken Seas | +0.48 +- 0.32 | +0.00 | yes: +0.00 (+0.47 +- 0.32) | 3,829 (proxy only 1,315) at Famished Worker |
| Sprightly Vonwacq | +0.48 +- 0.32 | +0.00 |  |  |
| Giant Tree of Rapt Brooding | +0.38 +- 0.32 | +0.00 |  |  |
| Bone Collection's Serene Demesne | +0.07 +- 0.05 | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | +0.00 +- 0.00 | +0.00 |  |  |
| Inert Salsotto | +0.00 +- 0.00 | +0.00 |  |  |
(8 more options with lower totals in the JSON.)


Compute: 37348 sims, 4.1 min on 8 workers.


## Top 5 options by attempts (user 2026-12-25)

The best-case (EV) price above plays every hit at its average and every target by aggro. Here the run's top 5 options by account value are checked on 200 seeded attempts (crits, enemy targets, allies' targets and Imprisonment drawn), each on the mode where it counts most: the relabelled pieces against the current build, the expected best of 3 attempts (MoC AV to clear, a failed attempt counting the window, PF / AS uncapped points), in error-bar units with its paired SE; "worth it" = gain > 2 x SE and >= 1% of the roster.

| Character | Option | Mode | EV account value | By attempts |
|---|---|---|---:|---|
| Bronya | Sprightly Vonwacq | MOC 1037 | +0.81 | -0.63 +- 0.43 bars by attempts (best of 3, 200 seeds; phainon_dhpt_sunday_bronya 1928 -> 1991 AV): not clearly better |
| Anaxa | Lushaka, the Sunken Seas | MOC 1036 | +0.70 | +0.08 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1364 AV): not clearly better |
| Dan Heng • Permansor Terrae | Sprightly Vonwacq | MOC 1036 | +0.67 | -0.26 +- 0.15 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1466 AV): not clearly better |
| Anaxa | Sprightly Vonwacq | MOC 1036 | +0.65 | +0.23 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1319 AV): not clearly better |
| Dan Heng • Permansor Terrae | Eagle of Twilight Line (4) | MOC 1037 | +0.61 | -0.16 +- 0.39 bars by attempts (best of 3, 200 seeds; phainon_dhpt_sunday_bronya 1928 -> 1944 AV): not clearly better |