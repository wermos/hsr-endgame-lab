# Set ceiling 2026-12-12 (PROVISIONAL: the engine is still changing)

Made by `node dist/optimize.js --set-ceiling all --starward-runs runs/starward-moc-1036-12.json,runs/starward-as-3023-4.json,runs/starward-pf-2028-4.json` (framework/optimizer/setceiling.ts; method in its header). Export: `archive_output-2026-12-10T15-43-36.json`.

**How to read:** each character keeps its exact pieces; only the set ids change (relabel), so a gain is purely the set bonus, simulated on the node(s) where the Starward runs field the character. Gains in error-bar units (bars: MoC AV/100 over the team's bar, PF/AS relative points over the bar) +- the standard error over the paired enemy-HP scales; `*` = passes the benefit check (mean > 2 SE and >= 1% of the roster), `~` = significant but under 1%, `SPD-` = lowers the character-screen SPD (not counted, OP2). **total** = sum over modes of the counted gains (floored at 0: loadouts let a mode keep its old set). **owned** = the account's own pieces of that set (any main stat, no less flat SPD, best by the sim-derived proxy, not worn by another member of the mode's roster), simulated as a real build. **TP** = expected Trailblaze Power until every slot that needs it has a drop of the set (any main stat) at least as good by the sim-derived proxy and with no less flat SPD (in brackets: the proxy alone, without the SPD floor); levelling not counted; `>=` = a slot had no qualifying drop in the sample (rule-of-three bound).

Rosters: **MOC moc-1036-12** n1 archer_rmc, n2 elation, n3 herta_dhpt (current builds); **AS as-3023-4** n1 elation_emc, n2 herta_anaxa, n3 phainon_dhpt_sunday_sparkle (recommended builds); **PF pf-2028-4** n1 herta_anaxa, n2 archer_fuxuan, n3 elation (current builds).

Sets simulated: 22 relic, 16 planar (those with a NouSR module). Not modelled, so never suggested: Passerby of Wandering Cloud, Knight of Purity Palace, Hunter of Glacial Forest, Champion of Streetwise Boxing, Firesmith of Lava-Forging, Band of Sizzling Thunder, Wastelander of Banditry Desert, Prisoner in Deep Confinement, Iron Cavalry Against the Scourge, As Navigator Isee Sees It, Divine-Querying Master Smith, The Edacious Heretic, Space Sealing Station, Belobog of the Architects, Celestial Differentiator, Talia: Kingdom of Banditry, Firmament Frontline: Glamoth, Penacony, Land of the Dreams, Duran, Dynasty of Running Wolves, Forge of the Kalpagni Lantern, Revelry by the Sea, City of Converging Stars, Fallen Star Anchorage, Cosmic Life Sciences Institute, God's Moment of Joy, Subspace ASC Center.

**Limits:** a relabel keeps the worn stats, so a set whose bonus wants other stats is undervalued until a rebuild; the best of many options is biased up (winner's curse; ~5% of no-effect options pass by chance), so a farm verdict near the bar deserves a re-check; costs use the proxy only to judge "at least as good" (every gain is a sim); other members' pieces are not rearranged; nodes with downed allies are not valued (value.ts F-09).

## Summary

| character | nodes | relic verdict | planar verdict | best combined ceiling |
|---|---|---|---|---|
| Archer | MOC n1, PF n2 | keep | keep | - |
| Rin Tohsaka | MOC n1, PF n2 | keep | keep | - |
| Sparkle | MOC n1, AS n3, PF n2 | keep | keep | - |
| Trailblazer | MOC n1 | keep | keep | - |
| Sparxie | MOC n2, PF n3 | keep | keep | - |
| Yao Guang | MOC n2, AS n1, PF n3 | keep | keep | - |
| Pearl | MOC n2, AS n1, PF n3 | keep | keep | - |
| Silver Wolf LV.999 | MOC n2, AS n1, PF n3 | keep | keep | - |
| The Herta | MOC n3, AS n2, PF n1 | keep | keep | - |
| Anaxa | MOC n3, AS n2, PF n1 | keep | re-equip owned Sprightly Vonwacq (+0.26 bars) | - |
| Tribbie | MOC n3, AS n2, PF n1 | keep | keep | - |
| Dan Heng • Permansor Terrae | MOC n3, AS n3 | keep | keep (Fleet of the Ageless +0.59 bars is not counted: "no bonus" does as well, so the gain is from dropping the current set, not from its bonus) | - |
| Hyacine | AS n2, PF n1 | keep | keep | - |
| Phainon | AS n3 | keep | keep | - |
| Sunday | AS n3 | keep | keep | - |
| Fu Xuan | PF n2 | keep | keep | - |

## Archer (MOC n1 archer_rmc, PF n2 archer_fuxuan)

Worn: relic Genius of Brilliant Stars (4); planar Tengoku@Livestream (2)

- 28959 Head +15 Genius of Brilliant Stars, main HP · ATK% 3.4%, DEF% 16.2%, CRIT Rate 8.4%, CRIT DMG 11.0% · Archer
- 28979 Hands +15 Genius of Brilliant Stars, main ATK · ATK% 3.4%, CRIT Rate 9.0%, CRIT DMG 12.3%, Break Effect 12.9% · Archer
- 30918 Body +15 Genius of Brilliant Stars, main CRIT Rate · HP 42, HP% 12.0%, Break Effect 5.1%, CRIT DMG 16.8% · Archer
- 29384 Feet +15 Genius of Brilliant Stars, main ATK% · ATK 59, Effect Hit Rate 3.4%, Break Effect 11.0%, CRIT Rate 5.5% · Archer
- 29820 Planar Sphere +15 Tengoku@Livestream, main Quantum DMG Boost · ATK% 8.2%, CRIT DMG 11.0%, Effect RES 4.3%, HP 110 · Archer
- 27744 Link Rope +15 Tengoku@Livestream, main ATK% · ATK 59, CRIT Rate 5.8%, CRIT DMG 11.6%, Break Effect 6.4% · Archer

**Relic verdict:** keep. Highest relic ceiling: Scholar Lost in Erudition (4): MOC n1 not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build), PF n2 -0.15 +- 0.14

**Planar verdict:** keep. Highest planar ceiling: Rutilant Arena: MOC n1 not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build), PF n2 -0.06 +- 0.02

| relic option | MOC n1 | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Genius of Brilliant Stars (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.69 +- 0.01 | +0.00 | - | - |
| Scholar Lost in Erudition (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.15 +- 0.14 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) / +0.05 +- 0.02) | 851 (proxy only 851) at Path of Uncertainty |
| Poet of Mourning Collapse (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.16 +- 0.07 SPD- | +0.00 | yes: +0.00 (not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) / -0.72 +- 0.15 SPD-) | 1,915 (proxy only 1,915) at Path of Aria |
| The Ashblazing Grand Duke (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.42 +- 0.17 | +0.00 |  |  |
| Wavestrider Captain (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.44 +- 0.18 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) / -0.67 +- 0.02) | owned (0 TP) |
| The Ashblazing Grand Duke (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.44 +- 0.15 | +0.00 |  |  |
| Genius of Brilliant Stars (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.45 +- 0.16 | +0.00 |  |  |
| Poet of Mourning Collapse (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.45 +- 0.16 | +0.00 |  |  |
| The Wind-Soaring Valorous (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.55 +- 0.16 | +0.00 |  |  |
| Ever-Glorious Magical Girl (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.59 +- 0.14 | +0.00 |  |  |
| Wavestrider Captain (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.59 +- 0.14 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n1 | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Tengoku@Livestream (2) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.61 +- 0.13 | +0.00 | - | - |
| Rutilant Arena | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.06 +- 0.02 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) / -0.61 +- 0.08) | owned (0 TP) |
| The Wondrous BananAmusement Park | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.33 +- 0.16 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) / -0.72 +- 0.05) | owned (0 TP) |
| Inert Salsotto | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.44 +- 0.15 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) / -0.67 +- 0.08) | 1,136 (proxy only 1,136) at Permafrost |
| Izumo Gensei and Takama Divine Realm | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.45 +- 0.16 | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.48 +- 0.16 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.54 +- 0.13 | +0.00 |  |  |
| Punklorde Stage Zero | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.58 +- 0.13 | +0.00 |  |  |
| Sprightly Vonwacq | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.58 +- 0.12 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Rin Tohsaka (MOC n1 archer_rmc, PF n2 archer_fuxuan)

Worn: relic Eagle of Twilight Line (4); planar no bonus

- 8183 Head +15 Eagle of Twilight Line, main HP · HP% 7.7%, ATK% 8.2%, SPD 4, Break Effect 11.0% · Rin Tohsaka
- 6240 Hands +15 Eagle of Twilight Line, main ATK · DEF 40, ATK% 3.8%, SPD 4, CRIT Rate 9.0% · Rin Tohsaka
- 22906 Body +15 Eagle of Twilight Line, main ATK% · ATK 21, CRIT Rate 9.0%, Effect RES 7.3%, SPD 4 · Rin Tohsaka
- 8139 Feet +15 Eagle of Twilight Line, main SPD · HP 110, ATK 33, CRIT DMG 5.1%, Effect RES 8.2% · Rin Tohsaka
- 23413 Planar Sphere +15 Sprightly Vonwacq, main Quantum DMG Boost · HP% 10.8%, DEF% 9.1%, CRIT DMG 12.3%, HP 33 · Rin Tohsaka
- 7871 Link Rope +15 Giant Tree of Rapt Brooding, main Energy Regeneration Rate · SPD 9, Effect RES 3.8%, Break Effect 11.6%, ATK% 3.8% · Rin Tohsaka

**Relic verdict:** keep. Highest relic ceiling: Hero of Triumphant Song (4): MOC n1 not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build), PF n2 +0.05 +- 0.06

**Planar verdict:** keep. Highest planar ceiling: Lushaka, the Sunken Seas: MOC n1 not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build), PF n2 +0.06 +- 0.01~

| relic option | MOC n1 | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Eagle of Twilight Line (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 +- 0.07 | +0.00 | - | - |
| Hero of Triumphant Song (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.05 +- 0.06 | +0.00 | no (missing Head, Hands, Body, Feet) | 45,098 (proxy only 0) at Path of Aria |
| Musketeer of Wild Wheat (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.05 +- 0.06 | +0.00 |  |  |
| The Wind-Soaring Valorous (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.05 +- 0.06 | +0.00 |  |  |
| Hero of Triumphant Song (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.05 +- 0.06 | +0.00 |  |  |
| Wavestrider Captain (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.04 +- 0.05 | +0.00 | no (missing Head, Hands, Body) | 45,021 (proxy only 0) at Path of Thundersurge |
| The Ashblazing Grand Duke (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.04 +- 0.05 | +0.00 | no (missing Head, Hands, Feet) | 45,098 (proxy only 0) at Path of Darkness |
| Ever-Glorious Magical Girl (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.04 +- 0.05 | +0.00 |  |  |
| The Ashblazing Grand Duke (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.04 +- 0.05 | +0.00 |  |  |
| Wavestrider Captain (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.04 +- 0.05 | +0.00 |  |  |
| Ever-Glorious Magical Girl (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.04 +- 0.05 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n1 | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: no bonus | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 +- 0.00 | +0.00 | - | - |
| Lushaka, the Sunken Seas | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.06 +- 0.01~ | +0.06 | no (missing Link Rope) | 3,047,623 (proxy only 3,255) at Famished Worker |
| Fleet of the Ageless | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.03 +- 0.01~ | +0.03 | no (missing Link Rope) | 3,047,623 (proxy only 3,745) at Untoppled Walls |
| Inert Salsotto | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.01 +- 0.00~ | +0.01 | no (missing Link Rope) | 3,047,623 (proxy only 3,745) at Permafrost |
| Rutilant Arena | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.01 +- 0.00~ | +0.01 |  |  |
| Amphoreus, The Eternal Land | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.01 +- 0.00~ | +0.01 |  |  |
| Tengoku@Livestream | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 +- 0.00 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 +- 0.00 | +0.00 |  |  |
| The Wondrous BananAmusement Park | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 +- 0.00 | +0.00 |  |  |
(8 more options with lower totals in the JSON.)


## Sparkle (MOC n1 archer_rmc, AS n3 phainon_dhpt_sunday_sparkle, PF n2 archer_fuxuan)

Worn: relic Sacerdos' Relived Ordeal (2) + Diviner of Distant Reach (2); planar Sprightly Vonwacq (2)

- 3342 Head +15 Sacerdos' Relived Ordeal, main HP · DEF 57, ATK% 4.3%, DEF% 4.8%, SPD 6 · Sparkle
- 18809 Hands +15 Diviner of Distant Reach, main ATK · DEF 40, SPD 7, CRIT Rate 3.2%, Effect RES 6.9% · Sparkle
- 19223 Body +15 Diviner of Distant Reach, main CRIT DMG · DEF 16, HP% 7.7%, SPD 7, DEF% 8.6% · Sparkle
- 17245 Feet +15 Sacerdos' Relived Ordeal, main SPD · DEF 19, CRIT Rate 8.0%, Break Effect 5.8%, CRIT DMG 18.1% · Sparkle
- 8321 Planar Sphere +15 Sprightly Vonwacq, main HP% · HP 67, ATK 16, DEF% 9.1%, SPD 7 · Sparkle
- 3279 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · DEF 42, ATK% 4.3%, Effect RES 7.3%, Break Effect 18.1% · Sparkle

**Relic verdict:** keep. Highest relic ceiling: Sacerdos' Relived Ordeal (4): MOC n1 not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build), AS n3 +0.05 +- 0.04 SPD-, PF n2 +0.10 +- 0.02~ SPD-

**Planar verdict:** keep. Highest planar ceiling: Lushaka, the Sunken Seas: MOC n1 not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build), AS n3 +0.02 +- 0.05, PF n2 -0.20 +- 0.10

| relic option | MOC n1 | AS n3 | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Sacerdos' Relived Ordeal (2) + Diviner of Distant Reach (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 SPD- | -0.50 +- 0.13 SPD- | +0.00 | - | - |
| Sacerdos' Relived Ordeal (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.05 +- 0.04 SPD- | +0.10 +- 0.02~ SPD- | +0.00 | no (missing Body) | 39,579 (proxy only 39,579) at Path of Uncertainty |
| Messenger Traversing Hackerspace (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.03 +- 0.02 SPD- | -0.02 +- 0.01 SPD- | +0.00 | no (missing Hands, Body, Feet) | 62,183 (proxy only 768) at Path of Elixir Seekers |
| Musketeer of Wild Wheat (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 SPD- | -0.02 +- 0.01 SPD- | +0.00 | no (missing Head, Hands, Body, Feet) | 62,183 (proxy only 768) at Path of Drifting |
| Warrior Goddess of Sun and Thunder (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 SPD- | -0.02 +- 0.01 SPD- | +0.00 |  |  |
| Diviner of Distant Reach (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 SPD- | -0.02 +- 0.01 SPD- | +0.00 |  |  |
| Dreamlit Actor (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 SPD- | -0.02 +- 0.01 SPD- | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 SPD- | -0.02 +- 0.01 SPD- | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 SPD- | -0.02 +- 0.01 SPD- | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 SPD- | -0.02 +- 0.01 SPD- | +0.00 |  |  |
| Diviner of Distant Reach (2) probe | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 SPD- | -0.02 +- 0.01 SPD- | +0.00 |  |  |
(34 more options with lower totals in the JSON.)

| planar option | MOC n1 | AS n3 | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 | -0.57 +- 0.14 | +0.00 | - | - |
| Lushaka, the Sunken Seas | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.02 +- 0.05 | -0.20 +- 0.10 | +0.00 | yes: +0.05 (not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) / -0.04 +- 0.03 / +0.05 +- 0.02~) | owned (0 TP) |
| Broken Keel | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.03 +- 0.05 | -0.36 +- 0.17 | +0.00 | no (missing Planar Sphere) | 4,635 (proxy only 4,635) at Fruit of Evil |
| Giant Tree of Rapt Brooding | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 | -0.35 +- 0.16 | +0.00 | no (missing Planar Sphere) | 13,781 (proxy only 0) at Unceasing Strife |
| Bone Collection's Serene Demesne | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.03 +- 0.03 | -0.55 +- 0.15 | +0.00 |  |  |
| The Wondrous BananAmusement Park | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.03 +- 0.03 | -0.56 +- 0.15 | +0.00 |  |  |
| Tengoku@Livestream | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.03 +- 0.03 | -0.56 +- 0.15 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 | -0.55 +- 0.15 | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | -0.04 +- 0.02 | -0.57 +- 0.14 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Trailblazer (MOC n1 archer_rmc)

Worn: relic Hero of Triumphant Song (4); planar Sprightly Vonwacq (2)

- 9171 Head +15 Hero of Triumphant Song, main HP · ATK% 3.4%, DEF% 9.1%, CRIT Rate 5.5%, CRIT DMG 18.1% · Trailblazer
- 8634 Hands +15 Hero of Triumphant Song, main ATK · HP 33, DEF 57, CRIT DMG 24.6%, Effect RES 3.8% · Trailblazer
- 15682 Body +15 Hero of Triumphant Song, main CRIT DMG · ATK 38, ATK% 12.9%, CRIT Rate 5.5%, Effect Hit Rate 3.8% · Trailblazer
- 8815 Feet +15 Hero of Triumphant Song, main SPD · ATK% 3.8%, DEF% 13.5%, Effect Hit Rate 12.9%, Break Effect 6.4% · Trailblazer
- 24372 Planar Sphere +15 Sprightly Vonwacq, main ATK% · HP% 8.2%, CRIT Rate 6.4%, Effect RES 4.3%, SPD 6 · Trailblazer
- 6284 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · HP 84, ATK 33, DEF 33, Effect RES 7.7% · Trailblazer

**Relic verdict:** keep. Highest relic ceiling: Musketeer of Wild Wheat (4): MOC n1 not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build)

**Planar verdict:** keep. Highest planar ceiling: Fleet of the Ageless: MOC n1 not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build)

| relic option | MOC n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Hero of Triumphant Song (4) | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 | - | - |
| Musketeer of Wild Wheat (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 | no (missing Feet) | 12,806 (proxy only 12,738) at Path of Drifting |
| Guard of Wuthering Snow (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 | no (missing Feet) | 12,806 (proxy only 12,738) at Path of Providence |
| Genius of Brilliant Stars (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 | yes: +0.00 (not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build)) | 10,884 (proxy only 10,884) at Path of Providence |
| Eagle of Twilight Line (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 |  |  |
| Thief of Shooting Meteor (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 |  |  |
| Longevous Disciple (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 |  |  |
| Messenger Traversing Hackerspace (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 |  |  |
| The Ashblazing Grand Duke (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 |  |  |
| Pioneer Diver of Dead Waters (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 |  |  |
| Watchmaker, Master of Dream Machinations (4) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 | - | - |
| Fleet of the Ageless | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 | no (missing Planar Sphere) | 28,100 (proxy only 0) at Untoppled Walls |
| Pan-Cosmic Commercial Enterprise | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 | no (missing Planar Sphere) | 28,100 (proxy only 77) at Gentle Words |
| Inert Salsotto | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 | no (missing Planar Sphere) | 28,100 (proxy only 0) at Permafrost |
| Rutilant Arena | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 |  |  |
| Broken Keel | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 |  |  |
| Lushaka, the Sunken Seas | not allowed (not valued: MOC n1 archer_rmc (Archer, Rin Tohsaka, Sparkle, Trailblazer): 4 allies downed at enemy HP x1 on this build) | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Sparxie (MOC n2 elation, PF n3 elation)

Worn: relic Ever-Glorious Magical Girl (4); planar Tengoku@Livestream (2)

- 21401 Head +15 Ever-Glorious Magical Girl, main HP · HP% 12.0%, SPD 2, CRIT DMG 18.1%, Break Effect 10.3% · Sparxie
- 22500 Hands +15 Ever-Glorious Magical Girl, main ATK · DEF 38, ATK% 8.2%, SPD 7, CRIT Rate 5.8% · Sparxie
- 18977 Body +15 Ever-Glorious Magical Girl, main CRIT Rate · DEF 59, ATK% 7.3%, SPD 4, HP 33 · Sparxie
- 18689 Feet +15 Ever-Glorious Magical Girl, main SPD · ATK 61, DEF 35, CRIT DMG 11.6%, ATK% 3.8% · Sparxie
- 27111 Planar Sphere +15 Tengoku@Livestream, main ATK% · DEF% 15.1%, CRIT DMG 5.1%, Break Effect 11.0%, CRIT Rate 5.8% · Sparxie
- 25608 Link Rope +15 Tengoku@Livestream, main ATK% · HP 33, DEF% 14.5%, CRIT DMG 11.0%, CRIT Rate 6.1% · Sparxie

**Relic verdict:** keep. Highest relic ceiling: Genius of Brilliant Stars (4): MOC n2 -0.03 +- 0.03, PF n3 -0.01 +- 0.01

**Planar verdict:** keep. Highest planar ceiling: Izumo Gensei and Takama Divine Realm: MOC n2 +0.00 +- 0.00~, PF n3 +0.01 +- 0.00

| relic option | MOC n2 | PF n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Ever-Glorious Magical Girl (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.09 +- 0.05 | -0.03 +- 0.01 | +0.00 | - | - |
| Genius of Brilliant Stars (4) | -0.03 +- 0.03 | -0.01 +- 0.01 | +0.00 | no (missing Hands, Body) | 16,328 (proxy only 16,328) at Path of Providence |
| Pioneer Diver of Dead Waters (4) | -0.03 +- 0.03 | -0.01 +- 0.01 | +0.00 | no (missing Head, Hands, Body) | 16,334 (proxy only 16,334) at Path of Dreamdive |
| Diviner of Distant Reach (4) | -0.03 +- 0.04 | -0.02 +- 0.01 | +0.00 | no (missing Hands, Body) | 16,328 (proxy only 16,328) at Path of Possession |
| Scholar Lost in Erudition (4) | -0.04 +- 0.04 | -0.01 +- 0.01 | +0.00 |  |  |
| World-Remaking Deliverer (4) | -0.04 +- 0.04 | -0.01 +- 0.01 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | -0.04 +- 0.04 | -0.01 +- 0.01 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | -0.04 +- 0.04 | -0.01 +- 0.01 | +0.00 |  |  |
| The Wind-Soaring Valorous (4) | -0.04 +- 0.04 | -0.01 +- 0.01 | +0.00 |  |  |
| Poet of Mourning Collapse (4) | -0.05 +- 0.04 SPD- | -0.00 +- 0.01 SPD- | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | -0.04 +- 0.04 | -0.02 +- 0.02 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n2 | PF n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Tengoku@Livestream (2) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.04 +- 0.04 | -0.01 +- 0.01 | +0.00 | - | - |
| Izumo Gensei and Takama Divine Realm | +0.00 +- 0.00~ | +0.01 +- 0.00 | +0.00 | yes: +0.00 (-0.03 +- 0.03 / -0.08 +- 0.01) | 4,273 (proxy only 4,273) at To Sweet Dreams |
| Punklorde Stage Zero | +0.00 +- 0.00 | -0.00 +- 0.01 | +0.00 | yes: +0.00 (-0.09 +- 0.06 / -0.07 +- 0.01) | 5,466 (proxy only 5,466) at Gilded Recollection |
| Sigonia, the Unclaimed Desolation | -0.03 +- 0.03 | +0.01 +- 0.00 | +0.00 | yes: +0.00 (-0.02 +- 0.03 / -0.07 +- 0.02) | owned (0 TP) |
| Inert Salsotto | -0.03 +- 0.03 | -0.01 +- 0.01 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -0.03 +- 0.03 | -0.01 +- 0.01 | +0.00 |  |  |
| Sprightly Vonwacq | -0.03 +- 0.04 | -0.01 +- 0.02 | +0.00 |  |  |
| Rutilant Arena | -0.03 +- 0.03 | -0.01 +- 0.01 | +0.00 |  |  |
| Lushaka, the Sunken Seas | -0.03 +- 0.04 | -0.01 +- 0.01 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Yao Guang (MOC n2 elation, AS n1 elation_emc, PF n3 elation)

Worn: relic Diviner of Distant Reach (4); planar Sprightly Vonwacq (2)

- 25265 Head +15 Diviner of Distant Reach, main HP · DEF 21, CRIT DMG 29.1%, Effect RES 3.8%, Break Effect 11.0% · Yao Guang
- 24113 Hands +15 Diviner of Distant Reach, main ATK · DEF 16, HP% 4.3%, SPD 11, Effect RES 7.7% · Yao Guang
- 25381 Body +15 Diviner of Distant Reach, main CRIT Rate · ATK 21, SPD 6, CRIT DMG 5.8%, Effect RES 11.2% · Yao Guang
- 17911 Feet +15 Diviner of Distant Reach, main SPD · HP 33, DEF 55, ATK% 3.4%, CRIT DMG 23.3% · Yao Guang
- 23653 Planar Sphere +15 Sprightly Vonwacq, main ATK% · DEF% 4.8%, Effect Hit Rate 3.4%, Break Effect 18.1%, SPD 7 · Yao Guang
- 23393 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · SPD 7, CRIT DMG 11.0%, Effect RES 8.2%, HP 38 · Yao Guang

**Relic verdict:** keep. Highest relic ceiling: Messenger Traversing Hackerspace (4): MOC n2 +0.12 +- 0.07, AS n1 +0.03 +- 0.02, PF n3 -0.03 +- 0.02

**Planar verdict:** keep. Highest planar ceiling: Punklorde Stage Zero: MOC n2 +0.10 +- 0.07, AS n1 +0.01 +- 0.02, PF n3 -0.03 +- 0.01

| relic option | MOC n2 | AS n1 | PF n3 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Diviner of Distant Reach (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.22 +- 0.07 SPD- | -0.02 +- 0.02 SPD- | -0.06 +- 0.01 SPD- | +0.00 | - | - |
| Messenger Traversing Hackerspace (4) | +0.12 +- 0.07 | +0.03 +- 0.02 | -0.03 +- 0.02 | +0.00 | no (missing Hands, Body, Feet) | 166,298 (proxy only 165,884) at Path of Elixir Seekers |
| Ever-Glorious Magical Girl (4) | -0.17 +- 0.06 SPD- | +0.00 +- 0.00 SPD- | -0.02 +- 0.02 SPD- | +0.00 | no (missing Hands, Body) | >=101,783 (proxy only 101,783) at Path of Possession |
| Eagle of Twilight Line (4) | -0.18 +- 0.03 SPD- | -0.00 +- 0.00 SPD- | -0.03 +- 0.01 SPD- | +0.00 | no (missing Hands, Body) | >=101,783 (proxy only 101,783) at Path of Gelid Wind |
| Pioneer Diver of Dead Waters (4) | -0.17 +- 0.05 SPD- | -0.02 +- 0.02 SPD- | -0.04 +- 0.03 SPD- | +0.00 |  |  |
| Scholar Lost in Erudition (4) | -0.17 +- 0.05 SPD- | -0.02 +- 0.02 SPD- | -0.05 +- 0.01 SPD- | +0.00 |  |  |
| World-Remaking Deliverer (4) | -0.17 +- 0.05 SPD- | -0.02 +- 0.02 SPD- | -0.05 +- 0.01 SPD- | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | -0.17 +- 0.05 SPD- | -0.02 +- 0.02 SPD- | -0.05 +- 0.01 SPD- | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | -0.17 +- 0.05 SPD- | -0.02 +- 0.02 SPD- | -0.05 +- 0.01 SPD- | +0.00 |  |  |
| Genius of Brilliant Stars (4) | -0.17 +- 0.05 SPD- | -0.02 +- 0.02 SPD- | -0.06 +- 0.01 SPD- | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | -0.17 +- 0.06 | -0.03 +- 0.03 | -0.07 +- 0.02 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n2 | AS n1 | PF n3 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.04 +- 0.08 | -0.02 +- 0.01 | -0.06 +- 0.01 | +0.00 | - | - |
| Punklorde Stage Zero | +0.10 +- 0.07 | +0.01 +- 0.02 | -0.03 +- 0.01 | +0.00 | no (missing Planar Sphere, Link Rope) | 8,795 (proxy only 6,820) at Gilded Recollection |
| Broken Keel | +0.10 +- 0.07 | +0.00 +- 0.02 | -0.03 +- 0.01 | +0.00 | no (missing Planar Sphere, Link Rope) | 8,795 (proxy only 6,820) at Fruit of Evil |
| Sigonia, the Unclaimed Desolation | +0.00 +- 0.07 | -0.00 +- 0.01 | -0.02 +- 0.01 | +0.00 | no (missing Planar Sphere, Link Rope) | 8,795 (proxy only 6,820) at To Sweet Dreams |
| Izumo Gensei and Takama Divine Realm | +0.00 +- 0.07 | -0.00 +- 0.01 | -0.02 +- 0.01 | +0.00 |  |  |
| Rutilant Arena | +0.00 +- 0.07 | -0.01 +- 0.01 | -0.04 +- 0.01 | +0.00 |  |  |
| Inert Salsotto | +0.00 +- 0.07 | -0.01 +- 0.01 | -0.04 +- 0.01 | +0.00 |  |  |
| Amphoreus, The Eternal Land | +0.00 +- 0.07 | -0.01 +- 0.01 | -0.04 +- 0.01 | +0.00 |  |  |
| Lushaka, the Sunken Seas | -0.03 +- 0.08 | -0.02 +- 0.01 | -0.04 +- 0.02 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Pearl (MOC n2 elation, AS n1 elation_emc, PF n3 elation)

Worn: relic Dreamlit Actor (4); planar no bonus

- 29766 Head +15 Dreamlit Actor, main HP · DEF% 4.8%, SPD 4, CRIT Rate 6.1%, Break Effect 18.7% · Pearl
- 29611 Hands +15 Dreamlit Actor, main ATK · ATK% 10.3%, DEF% 5.4%, Break Effect 5.1%, SPD 6 · Pearl
- 29639 Body +15 Dreamlit Actor, main DEF% · HP 67, HP% 3.8%, SPD 6, Break Effect 19.4% · Pearl
- 29682 Feet +15 Dreamlit Actor, main SPD · HP 67, DEF% 10.8%, Effect RES 10.8%, Effect Hit Rate 3.8% · Pearl
- 23353 Planar Sphere +15 Sprightly Vonwacq, main DEF% · HP 71, DEF 40, SPD 5, Effect RES 11.2% · Pearl
- 14634 Link Rope +15 Broken Keel, main Energy Regeneration Rate · DEF% 18.3%, CRIT DMG 5.8%, Effect Hit Rate 4.3%, Effect RES 7.7% · Pearl

**Relic verdict:** keep. Highest relic ceiling: Messenger Traversing Hackerspace (4): MOC n2 +0.14 +- 0.07, AS n1 -0.05 +- 0.03, PF n3 +0.01 +- 0.01

**Planar verdict:** keep. Highest planar ceiling: Broken Keel: MOC n2 +0.08 +- 0.02~, AS n1 +0.02 +- 0.03, PF n3 +0.01 +- 0.01

| relic option | MOC n2 | AS n1 | PF n3 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Dreamlit Actor (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.17 +- 0.06 SPD- | -0.08 +- 0.03 SPD- | -0.03 +- 0.02 SPD- | +0.00 | - | - |
| Messenger Traversing Hackerspace (4) | +0.14 +- 0.07 | -0.05 +- 0.03 | +0.01 +- 0.01 | +0.00 | no (missing Hands, Body, Feet) | 41,312 (proxy only 0) at Path of Elixir Seekers |
| Warrior Goddess of Sun and Thunder (4) | -0.10 +- 0.04 | -0.05 +- 0.03 | +0.01 +- 0.01 | +0.00 | no (missing Body, Head, Hands) | 9,576 (proxy only 6,443) at Path of Thundersurge |
| Eagle of Twilight Line (4) | -0.10 +- 0.05 SPD- | -0.07 +- 0.03 SPD- | -0.01 +- 0.01 SPD- | +0.00 | no (missing Hands, Body) | 9,540 (proxy only 6,443) at Path of Gelid Wind |
| Sacerdos' Relived Ordeal (4) | -0.15 +- 0.06 | -0.07 +- 0.03 | -0.01 +- 0.01 | +0.00 |  |  |
| Watchmaker, Master of Dream Machinations (4) | -0.17 +- 0.06 SPD- | -0.08 +- 0.03 SPD- | -0.01 +- 0.01 SPD- | +0.00 |  |  |
| Thief of Shooting Meteor (4) | -0.17 +- 0.06 SPD- | -0.08 +- 0.03 SPD- | -0.03 +- 0.01 SPD- | +0.00 |  |  |
| Diviner of Distant Reach (4) | -0.17 +- 0.06 | -0.08 +- 0.03 | -0.03 +- 0.01 | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | -0.17 +- 0.06 | -0.08 +- 0.03 | -0.03 +- 0.01 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | -0.17 +- 0.06 | -0.08 +- 0.03 | -0.03 +- 0.01 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | -0.17 +- 0.06 | -0.08 +- 0.03 | -0.03 +- 0.01 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n2 | AS n1 | PF n3 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: no bonus | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | - | - |
| Broken Keel | +0.08 +- 0.02~ | +0.02 +- 0.03 | +0.01 +- 0.01 | +0.08 | no (missing Planar Sphere) | 6,729 (proxy only 0) at Fruit of Evil |
| Giant Tree of Rapt Brooding | +0.02 +- 0.02 | +0.00 +- 0.00 | +0.03 +- 0.01~ | +0.03 | no (missing Planar Sphere) | 1,408 (proxy only 0) at Unceasing Strife |
| Sprightly Vonwacq | +0.01 +- 0.01 | +0.00 +- 0.00 | +0.02 +- 0.01~ | +0.02 | yes: +0.03 (+0.02 +- 0.02 / +0.00 +- 0.00 / +0.03 +- 0.01~) | owned (0 TP) |
| Punklorde Stage Zero | +0.00 +- 0.00~ | +0.00 +- 0.00 | -0.00 +- 0.01 | +0.00 |  |  |
| The Wondrous BananAmusement Park | +0.00 +- 0.00~ | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 |  |  |
| Tengoku@Livestream | +0.00 +- 0.00~ | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 |  |  |
| Lushaka, the Sunken Seas | +0.02 +- 0.02 | +0.00 +- 0.00 | +0.01 +- 0.00 | +0.00 |  |  |
| Fleet of the Ageless | +0.02 +- 0.02 | +0.00 +- 0.00 | +0.01 +- 0.00 | +0.00 |  |  |
(8 more options with lower totals in the JSON.)


## Silver Wolf LV.999 (MOC n2 elation, AS n1 elation_emc, PF n3 elation)

Worn: relic Ever-Glorious Magical Girl (4); planar Punklorde Stage Zero (2)

- 22548 Head +15 Ever-Glorious Magical Girl, main HP · HP% 6.9%, SPD 7, CRIT DMG 5.1%, DEF 40 · Silver Wolf LV.999
- 19296 Hands +15 Ever-Glorious Magical Girl, main ATK · ATK% 4.3%, CRIT Rate 11.6%, CRIT DMG 18.7%, Effect RES 3.8% · Silver Wolf LV.999
- 20426 Body +15 Ever-Glorious Magical Girl, main CRIT Rate · ATK% 7.7%, SPD 7, CRIT DMG 12.3%, Effect Hit Rate 7.7% · Silver Wolf LV.999
- 20427 Feet +15 Ever-Glorious Magical Girl, main SPD · DEF 16, CRIT Rate 5.5%, CRIT DMG 23.9%, Effect Hit Rate 7.3% · Silver Wolf LV.999
- 23301 Planar Sphere +15 Punklorde Stage Zero, main HP% · DEF 16, CRIT DMG 12.9%, Effect Hit Rate 3.8%, SPD 8 · Silver Wolf LV.999
- 20886 Link Rope +15 Punklorde Stage Zero, main DEF% · SPD 9, CRIT Rate 3.2%, Break Effect 11.0%, Effect RES 3.8% · Silver Wolf LV.999

**Relic verdict:** keep. Highest relic ceiling: Genius of Brilliant Stars (4): MOC n2 -0.09 +- 0.05, AS n1 -0.05 +- 0.03, PF n3 -0.06 +- 0.01

**Planar verdict:** keep. Highest planar ceiling: Sigonia, the Unclaimed Desolation: MOC n2 -0.07 +- 0.05, AS n1 -0.07 +- 0.03, PF n3 +0.01 +- 0.00

| relic option | MOC n2 | AS n1 | PF n3 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Ever-Glorious Magical Girl (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.23 +- 0.05 | -0.08 +- 0.03 | -0.09 +- 0.01 | +0.00 | - | - |
| Genius of Brilliant Stars (4) | -0.09 +- 0.05 | -0.05 +- 0.03 | -0.06 +- 0.01 | +0.00 | no (missing Head, Body) | 483,505 (proxy only 423,991) at Path of Providence |
| Diviner of Distant Reach (4) | -0.12 +- 0.05 | -0.07 +- 0.03 | -0.06 +- 0.02 | +0.00 | no (missing Body) | 426,034 (proxy only 394,131) at Path of Possession |
| Pioneer Diver of Dead Waters (4) | -0.17 +- 0.06 | -0.08 +- 0.03 | -0.06 +- 0.01 | +0.00 | no (missing Head, Body) | 426,034 (proxy only 394,131) at Path of Dreamdive |
| Scholar Lost in Erudition (4) | -0.17 +- 0.06 | -0.08 +- 0.03 | -0.07 +- 0.01 | +0.00 |  |  |
| Poet of Mourning Collapse (4) | -0.12 +- 0.06 SPD- | -0.08 +- 0.03 SPD- | -0.11 +- 0.01 SPD- | +0.00 |  |  |
| World-Remaking Deliverer (4) | -0.17 +- 0.06 | -0.08 +- 0.03 | -0.08 +- 0.01 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | -0.17 +- 0.06 | -0.08 +- 0.03 | -0.08 +- 0.01 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | -0.17 +- 0.06 | -0.08 +- 0.03 | -0.08 +- 0.01 | +0.00 |  |  |
| Wavestrider Captain (4) | -0.17 +- 0.06 | -0.08 +- 0.03 | -0.08 +- 0.01 | +0.00 |  |  |
| Wavestrider Captain (2) probe | -0.17 +- 0.06 | -0.08 +- 0.03 | -0.08 +- 0.01 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n2 | AS n1 | PF n3 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Punklorde Stage Zero (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.17 +- 0.06 | -0.07 +- 0.03 | -0.06 +- 0.02 | +0.00 | - | - |
| Sigonia, the Unclaimed Desolation | -0.07 +- 0.05 | -0.07 +- 0.03 | +0.01 +- 0.00 | +0.00 | no (missing Planar Sphere, Link Rope) | 59,418 (proxy only 16,141) at To Sweet Dreams |
| Giant Tree of Rapt Brooding | -0.06 +- 0.03 | -0.07 +- 0.03 | -0.03 +- 0.01 | +0.00 | no (missing Planar Sphere, Link Rope) | 59,418 (proxy only 16,141) at Unceasing Strife |
| Izumo Gensei and Takama Divine Realm | -0.09 +- 0.06 | -0.05 +- 0.03 | -0.01 +- 0.00 | +0.00 | no (missing Planar Sphere, Link Rope) | 59,418 (proxy only 16,141) at To Sweet Dreams |
| Sprightly Vonwacq | -0.17 +- 0.06 | -0.00 +- 0.00 | -0.04 +- 0.01 | +0.00 |  |  |
| Rutilant Arena | -0.13 +- 0.05 | -0.07 +- 0.03 | -0.01 +- 0.01 | +0.00 |  |  |
| Inert Salsotto | -0.13 +- 0.05 | -0.07 +- 0.03 | -0.01 +- 0.01 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -0.13 +- 0.05 | -0.07 +- 0.03 | -0.01 +- 0.01 | +0.00 |  |  |
| The Wondrous BananAmusement Park | -0.13 +- 0.05 | -0.07 +- 0.03 | -0.01 +- 0.01 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## The Herta (MOC n3 herta_dhpt, AS n2 herta_anaxa, PF n1 herta_anaxa)

Worn: relic Scholar Lost in Erudition (4); planar Izumo Gensei and Takama Divine Realm (2)

- 11649 Head +15 Scholar Lost in Erudition, main HP · HP% 7.7%, ATK% 12.5%, CRIT Rate 2.5%, CRIT DMG 11.6% · The Herta
- 5364 Hands +15 Scholar Lost in Erudition, main ATK · HP 42, ATK% 3.8%, CRIT Rate 8.7%, CRIT DMG 18.1% · The Herta
- 16089 Body +15 Scholar Lost in Erudition, main CRIT Rate · HP% 7.3%, ATK% 12.0%, DEF% 5.4%, CRIT DMG 18.1% · The Herta
- 16004 Feet +15 Scholar Lost in Erudition, main ATK% · HP 42, ATK 38, CRIT Rate 8.7%, CRIT DMG 11.6% · The Herta
- 7269 Planar Sphere +15 Izumo Gensei and Takama Divine Realm, main Ice DMG Boost · ATK 19, CRIT Rate 5.8%, CRIT DMG 23.3%, Effect RES 3.8% · The Herta
- 8198 Link Rope +15 Izumo Gensei and Takama Divine Realm, main ATK% · CRIT Rate 2.5%, CRIT DMG 16.8%, Effect Hit Rate 7.7%, Effect RES 7.7% · The Herta

**Relic verdict:** keep. Highest relic ceiling: Longevous Disciple (4): MOC n3 -0.22 +- 0.14, AS n2 +0.01 +- 0.02, PF n1 -0.05 +- 0.02

**Planar verdict:** keep. Highest planar ceiling: Sigonia, the Unclaimed Desolation: MOC n3 -0.09 +- 0.12, AS n2 -0.10 +- 0.03, PF n1 +0.00 +- 0.00

| relic option | MOC n3 | AS n2 | PF n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Scholar Lost in Erudition (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -3.55 +- 3.19 | -0.10 +- 0.03 | -0.09 +- 0.06 | +0.00 | - | - |
| Longevous Disciple (4) | -0.22 +- 0.14 | +0.01 +- 0.02 | -0.05 +- 0.02 | +0.00 | yes: +0.00 (-8.67 +- 3.61 / -0.15 +- 0.03 / -0.28 +- 0.03) | 1,482 (proxy only 1,482) at Path of Elixir Seekers |
| The Wind-Soaring Valorous (4) | -0.08 +- 0.18 | -0.08 +- 0.04 | -0.11 +- 0.05 | +0.00 | yes: +0.00 (-12.23 +- 4.25 / -0.16 +- 0.03 / -0.09 +- 0.02) | owned (0 TP) |
| Poet of Mourning Collapse (4) | -0.00 +- 0.15 SPD- | -0.08 +- 0.04 SPD- | -0.20 +- 0.06 SPD- | +0.00 | yes: +0.00 (-37.91 +- 0.67 SPD- / -0.11 +- 0.03 SPD- / -0.29 +- 0.03) | 11,345 (proxy only 11,345) at Path of Aria |
| Pioneer Diver of Dead Waters (4) | -0.18 +- 0.19 | -0.05 +- 0.03 | -0.12 +- 0.09 | +0.00 |  |  |
| World-Remaking Deliverer (4) | -0.16 +- 0.15 | -0.08 +- 0.03 | -0.14 +- 0.06 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | -0.16 +- 0.15 | -0.08 +- 0.03 | -0.14 +- 0.06 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | -0.16 +- 0.15 | -0.08 +- 0.03 | -0.14 +- 0.06 | +0.00 |  |  |
| Genius of Brilliant Stars (4) | -0.23 +- 0.15 | -0.05 +- 0.03 | -0.14 +- 0.06 | +0.00 |  |  |
| Hero of Triumphant Song (4) | -0.23 +- 0.13 | -0.10 +- 0.03 | -0.14 +- 0.09 | +0.00 |  |  |
| Musketeer of Wild Wheat (2) probe | -0.23 +- 0.13 | -0.10 +- 0.03 | -0.14 +- 0.09 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n3 | AS n2 | PF n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Izumo Gensei and Takama Divine Realm (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.32 +- 0.14 | -0.10 +- 0.03 | -0.19 +- 0.08 | +0.00 | - | - |
| Sigonia, the Unclaimed Desolation | -0.09 +- 0.12 | -0.10 +- 0.03 | +0.00 +- 0.00 | +0.00 | yes: +0.00 (-0.41 +- 0.21 / -0.07 +- 0.03 / -0.14 +- 0.04) | owned (0 TP) |
| Inert Salsotto | -0.10 +- 0.18 | -0.05 +- 0.03 | -0.09 +- 0.06 | +0.00 | yes: +0.00 (-0.48 +- 0.17 / -0.08 +- 0.04 / -0.10 +- 0.07) | owned (0 TP) |
| Rutilant Arena | -0.18 +- 0.20 | -0.02 +- 0.02 | -0.05 +- 0.02 | +0.00 | yes: +0.00 (-31.97 +- 2.21 / -0.12 +- 0.03 / -0.26 +- 0.02) | 452 (proxy only 452) at Fruit of Evil |
| Bone Collection's Serene Demesne | -0.32 +- 0.14 | -0.00 +- 0.03 | -0.10 +- 0.08 | +0.00 |  |  |
| Fleet of the Ageless | -0.32 +- 0.14 | -0.00 +- 0.03 | -0.19 +- 0.08 | +0.00 |  |  |
| Punklorde Stage Zero | -0.32 +- 0.14 | -0.10 +- 0.03 | -0.13 +- 0.04 | +0.00 |  |  |
| Arcadia of Woven Dreams | -0.32 +- 0.14 | -0.10 +- 0.03 | -0.14 +- 0.04 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -0.40 +- 0.25 | -0.07 +- 0.03 | -0.09 +- 0.06 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Anaxa (MOC n3 herta_dhpt, AS n2 herta_anaxa, PF n1 herta_anaxa)

Worn: relic Eagle of Twilight Line (4); planar Izumo Gensei and Takama Divine Realm (2)

- 6192 Head +15 Eagle of Twilight Line, main HP · SPD 6, CRIT Rate 5.8%, Effect RES 8.2%, Break Effect 5.8% · Anaxa
- 14577 Hands +15 Eagle of Twilight Line, main ATK · ATK% 11.6%, DEF% 4.3%, Effect RES 3.4%, SPD 7 · Anaxa
- 22875 Body +15 Eagle of Twilight Line, main CRIT Rate · CRIT DMG 18.1%, Effect RES 8.2%, Break Effect 5.1%, ATK 40 · Anaxa
- 8307 Feet +15 Eagle of Twilight Line, main SPD · HP 33, DEF% 4.8%, CRIT Rate 8.4%, Break Effect 16.8% · Anaxa
- 6008 Planar Sphere +15 Izumo Gensei and Takama Divine Realm, main Wind DMG Boost · ATK 21, SPD 4, CRIT DMG 22.0%, Effect Hit Rate 4.3% · Anaxa
- 5993 Link Rope +15 Izumo Gensei and Takama Divine Realm, main Energy Regeneration Rate · HP% 7.7%, SPD 6, CRIT Rate 5.8%, CRIT DMG 6.4% · Anaxa

**Relic verdict:** keep. Highest relic ceiling: Messenger Traversing Hackerspace (4): MOC n3 +0.21 +- 0.15, AS n2 +0.03 +- 0.03, PF n1 -0.00 +- 0.03

**Planar verdict:** re-equip owned Sprightly Vonwacq (+0.26 bars). Highest planar ceiling: Lushaka, the Sunken Seas: MOC n3 +0.36 +- 0.13~, AS n2 +0.01 +- 0.01, PF n1 +0.04 +- 0.02~

Owned pieces for Sprightly Vonwacq:
- MOC: 8888 Planar Sphere +15 Sprightly Vonwacq, main HP% · ATK% 4.3%, SPD 5, CRIT DMG 21.3%, Break Effect 5.8% · unequipped
- MOC: 24358 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · SPD 6, CRIT DMG 5.1%, Effect RES 12.0%, HP% 4.3% · unequipped
- AS: 24372 Planar Sphere +15 Sprightly Vonwacq, main ATK% · HP% 8.2%, CRIT Rate 6.4%, Effect RES 4.3%, SPD 6 · Trailblazer
- AS: 24358 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · SPD 6, CRIT DMG 5.1%, Effect RES 12.0%, HP% 4.3% · unequipped
- PF: 8888 Planar Sphere +15 Sprightly Vonwacq, main HP% · ATK% 4.3%, SPD 5, CRIT DMG 21.3%, Break Effect 5.8% · unequipped
- PF: 24358 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · SPD 6, CRIT DMG 5.1%, Effect RES 12.0%, HP% 4.3% · unequipped

| relic option | MOC n3 | AS n2 | PF n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Eagle of Twilight Line (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -2.76 +- 2.93 | +0.01 +- 0.03 | +0.00 +- 0.03 | +0.00 | - | - |
| Messenger Traversing Hackerspace (4) | +0.21 +- 0.15 | +0.03 +- 0.03 | -0.00 +- 0.03 | +0.00 | no (missing Hands, Feet) | 62,077 (proxy only 2,882) at Path of Elixir Seekers |
| Sacerdos' Relived Ordeal (4) | +0.21 +- 0.15 | +0.03 +- 0.03 | -0.00 +- 0.03 | +0.00 | no (missing Head) | 64,890 (proxy only 0) at Path of Uncertainty |
| Warrior Goddess of Sun and Thunder (4) | +0.21 +- 0.15 | +0.03 +- 0.03 | -0.00 +- 0.03 | +0.00 | no (missing Head, Hands) | 64,330 (proxy only 2,872) at Path of Thundersurge |
| Dreamlit Actor (4) | +0.21 +- 0.15 | +0.03 +- 0.03 | -0.00 +- 0.03 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | +0.21 +- 0.15 | +0.03 +- 0.03 | -0.00 +- 0.03 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | +0.21 +- 0.15 | +0.03 +- 0.03 | -0.00 +- 0.03 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | +0.21 +- 0.15 | +0.03 +- 0.03 | -0.00 +- 0.03 | +0.00 |  |  |
| Diviner of Distant Reach (2) probe | +0.21 +- 0.15 | +0.03 +- 0.03 | -0.00 +- 0.03 | +0.00 |  |  |
| Dreamlit Actor (2) probe | +0.21 +- 0.15 | +0.03 +- 0.03 | -0.00 +- 0.03 | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | +0.20 +- 0.19 | +0.03 +- 0.03 | +0.00 +- 0.03 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n3 | AS n2 | PF n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Izumo Gensei and Takama Divine Realm (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.02 +- 0.18 | -0.02 +- 0.02 | -0.03 +- 0.02 | +0.00 | - | - |
| Lushaka, the Sunken Seas | +0.36 +- 0.13~ | +0.01 +- 0.01 | +0.04 +- 0.02~ | +0.40 | yes: +0.08 (-0.18 +- 0.15 / -0.17 +- 0.03 / +0.08 +- 0.03~) | 7,262 (proxy only 0) at Famished Worker |
| Sprightly Vonwacq | -0.13 +- 0.19 | +0.05 +- 0.03 | +0.16 +- 0.04~ | +0.16 | yes: +0.26 (-0.20 +- 0.16 / +0.10 +- 0.02* / +0.16 +- 0.04~) | 2,061 (proxy only 0) at Smelted Heart |
| Fleet of the Ageless | +0.25 +- 0.15 | +0.01 +- 0.01 | +0.00 +- 0.01 | +0.00 | no (missing Planar Sphere, Link Rope) | 10,112 (proxy only 467) at Untoppled Walls |
| Pan-Cosmic Commercial Enterprise | +0.08 +- 0.18 | -0.02 +- 0.02 | -0.03 +- 0.02 | +0.00 |  |  |
| Amphoreus, The Eternal Land | +0.02 +- 0.14 | -0.02 +- 0.02 | -0.01 +- 0.01 | +0.00 |  |  |
| Rutilant Arena | +0.01 +- 0.15 | -0.02 +- 0.02 | -0.01 +- 0.01 | +0.00 |  |  |
| Bone Collection's Serene Demesne | +0.02 +- 0.18 | -0.01 +- 0.02 | -0.03 +- 0.02 | +0.00 |  |  |
| The Wondrous BananAmusement Park | +0.03 +- 0.17 | -0.02 +- 0.02 | -0.03 +- 0.02 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Tribbie (MOC n3 herta_dhpt, AS n2 herta_anaxa, PF n1 herta_anaxa)

Worn: relic Poet of Mourning Collapse (4); planar Bone Collection's Serene Demesne (2)

- 15833 Head +15 Poet of Mourning Collapse, main HP · HP% 11.6%, CRIT Rate 6.4%, CRIT DMG 11.6%, Effect Hit Rate 7.7% · Tribbie
- 15558 Hands +15 Poet of Mourning Collapse, main ATK · CRIT Rate 9.3%, CRIT DMG 6.4%, Effect Hit Rate 12.0%, Effect RES 3.4% · Tribbie
- 15818 Body +15 Poet of Mourning Collapse, main CRIT Rate · HP% 7.7%, ATK% 8.6%, DEF% 10.2%, CRIT DMG 17.4% · Tribbie
- 9170 Feet +15 Poet of Mourning Collapse, main HP% · ATK 71, DEF 16, CRIT Rate 3.2%, CRIT DMG 10.3% · Tribbie
- 16614 Planar Sphere +15 Bone Collection's Serene Demesne, main HP% · ATK 16, DEF 38, CRIT DMG 18.1%, Effect Hit Rate 6.9% · Tribbie
- 6675 Link Rope +15 Bone Collection's Serene Demesne, main Energy Regeneration Rate · ATK 57, DEF 55, HP% 4.3%, CRIT DMG 12.9% · Tribbie

**Relic verdict:** keep. Highest relic ceiling: Eagle of Twilight Line (4): MOC n3 -0.13 +- 0.18, AS n2 +0.05 +- 0.01~, PF n1 +0.09 +- 0.03~

**Planar verdict:** keep. Highest planar ceiling: Lushaka, the Sunken Seas: MOC n3 +0.21 +- 0.20, AS n2 +0.02 +- 0.01, PF n1 +0.04 +- 0.03

| relic option | MOC n3 | AS n2 | PF n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Poet of Mourning Collapse (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.20 +- 0.24 | -0.09 +- 0.04 | -0.01 +- 0.03 | +0.00 | - | - |
| Eagle of Twilight Line (4) | -0.13 +- 0.18 | +0.05 +- 0.01~ | +0.09 +- 0.03~ | +0.14 | yes: +0.05 (-6.69 +- 4.25 / +0.05 +- 0.02~ / -0.18 +- 0.03) | 7,789 (proxy only 7,789) at Path of Gelid Wind |
| Scholar Lost in Erudition (4) | +0.25 +- 0.23 | -0.07 +- 0.05 | -0.01 +- 0.03 | +0.00 | yes: +0.00 (-5.72 +- 3.61 / -0.10 +- 0.02 / -0.06 +- 0.06) | 724 (proxy only 724) at Path of Uncertainty |
| The Wind-Soaring Valorous (4) | +0.25 +- 0.23 | -0.07 +- 0.05 | -0.01 +- 0.03 | +0.00 | yes: +0.00 (-0.65 +- 0.18 / -0.07 +- 0.04 / -0.17 +- 0.05) | 577 (proxy only 577) at Path of Cavalier |
| Guard of Wuthering Snow (4) | +0.20 +- 0.24 | -0.04 +- 0.04 | -0.01 +- 0.03 | +0.00 |  |  |
| World-Remaking Deliverer (4) | +0.23 +- 0.24 | -0.07 +- 0.05 | -0.01 +- 0.03 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | +0.23 +- 0.24 | -0.07 +- 0.05 | -0.01 +- 0.03 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | +0.23 +- 0.24 | -0.07 +- 0.05 | -0.01 +- 0.03 | +0.00 |  |  |
| Longevous Disciple (4) | +0.21 +- 0.24 | -0.08 +- 0.02 | +0.01 +- 0.03 | +0.00 |  |  |
| Genius of Brilliant Stars (4) | +0.23 +- 0.24 | -0.08 +- 0.02 | -0.01 +- 0.03 | +0.00 |  |  |
| Guard of Wuthering Snow (2) probe | +0.20 +- 0.24 | -0.09 +- 0.04 | -0.01 +- 0.03 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n3 | AS n2 | PF n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Bone Collection's Serene Demesne (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.01 +- 0.20 | -0.03 +- 0.02 | -0.03 +- 0.02 | +0.00 | - | - |
| Lushaka, the Sunken Seas | +0.21 +- 0.20 | +0.02 +- 0.01 | +0.04 +- 0.03 | +0.00 | yes: +0.00 (+0.04 +- 0.17 / -0.04 +- 0.04 / +0.03 +- 0.03) | owned (0 TP) |
| Giant Tree of Rapt Brooding | +0.28 +- 0.18 | -0.04 +- 0.04 | +0.01 +- 0.03 | +0.00 | yes: +0.00 (+0.23 +- 0.21 / -0.08 +- 0.03 / -0.05 +- 0.07) | owned (0 TP) |
| Sprightly Vonwacq | -0.01 +- 0.27 | -0.00 +- 0.02 | +0.04 +- 0.03 | +0.00 | yes: +0.00 (-0.16 +- 0.31 / -0.06 +- 0.01 / +0.02 +- 0.03) | owned (0 TP) |
| Sigonia, the Unclaimed Desolation | -0.01 +- 0.20 | -0.03 +- 0.02 | -0.00 +- 0.00 | +0.00 |  |  |
| Arcadia of Woven Dreams | -0.01 +- 0.20 | -0.02 +- 0.02 | -0.03 +- 0.02 | +0.00 |  |  |
| Rutilant Arena | -0.01 +- 0.20 | -0.02 +- 0.02 | -0.03 +- 0.02 | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | -0.01 +- 0.20 | -0.03 +- 0.02 | -0.03 +- 0.02 | +0.00 |  |  |
| Broken Keel | -0.01 +- 0.20 | -0.03 +- 0.02 | -0.03 +- 0.02 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Dan Heng • Permansor Terrae (MOC n3 herta_dhpt, AS n3 phainon_dhpt_sunday_sparkle)

Worn: relic Self-Enshrouded Recluse (4); planar Lushaka, the Sunken Seas (2)

- 11591 Head +15 Self-Enshrouded Recluse, main HP · ATK 16, ATK% 19.8%, DEF% 4.3%, CRIT Rate 2.9% · Dan Heng • Permansor Terrae
- 11574 Hands +15 Self-Enshrouded Recluse, main ATK · ATK% 8.6%, SPD 4, CRIT Rate 5.5%, Effect Hit Rate 7.7% · Dan Heng • Permansor Terrae
- 11587 Body +15 Self-Enshrouded Recluse, main ATK% · ATK 38, DEF% 4.8%, SPD 4, Effect RES 11.2% · Dan Heng • Permansor Terrae
- 11974 Feet +15 Self-Enshrouded Recluse, main SPD · ATK 38, DEF 52, HP% 4.3%, ATK% 12.0% · Dan Heng • Permansor Terrae
- 10697 Planar Sphere +15 Lushaka, the Sunken Seas, main ATK% · HP% 3.8%, SPD 7, CRIT Rate 5.8%, Effect Hit Rate 8.6% · Dan Heng • Permansor Terrae
- 9891 Link Rope +15 Lushaka, the Sunken Seas, main ATK% · HP 71, SPD 10, Effect RES 7.3%, Break Effect 5.1% · Dan Heng • Permansor Terrae

**Relic verdict:** keep. Highest relic ceiling: Thief of Shooting Meteor (4): MOC n3 +0.09 +- 0.18, AS n3 +0.00 +- 0.00

**Planar verdict:** keep (Fleet of the Ageless +0.59 bars is not counted: "no bonus" does as well, so the gain is from dropping the current set, not from its bonus). Highest planar ceiling: Fleet of the Ageless: MOC n3 +0.59 +- 0.12*, AS n3 +0.00 +- 0.00

| relic option | MOC n3 | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Self-Enshrouded Recluse (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.16 +- 0.12 | -0.03 +- 0.03 | +0.00 | - | - |
| Thief of Shooting Meteor (4) | +0.09 +- 0.18 | +0.00 +- 0.00 | +0.00 | no (missing Hands) | 34,893 (proxy only 1,200) at Path of Jabbing Punch |
| Poet of Mourning Collapse (4) | +0.07 +- 0.15 SPD- | -0.03 +- 0.03 SPD- | +0.00 | no (missing Hands, Feet) | 34,886 (proxy only 0) at Path of Aria |
| Messenger Traversing Hackerspace (4) | +0.00 +- 0.20 | -0.03 +- 0.03 | +0.00 | no (missing Hands, Body, Feet) | 34,893 (proxy only 1,200) at Path of Elixir Seekers |
| Sacerdos' Relived Ordeal (4) | +0.00 +- 0.20 | -0.03 +- 0.03 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (4) | +0.00 +- 0.20 | -0.03 +- 0.03 | +0.00 |  |  |
| Dreamlit Actor (4) | +0.00 +- 0.20 | -0.03 +- 0.03 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | +0.00 +- 0.20 | -0.03 +- 0.03 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | +0.00 +- 0.20 | -0.03 +- 0.03 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | +0.00 +- 0.20 | -0.03 +- 0.03 | +0.00 |  |  |
| Diviner of Distant Reach (2) probe | +0.00 +- 0.20 | -0.03 +- 0.03 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n3 | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Lushaka, the Sunken Seas (2) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.33 +- 0.15~ | +0.00 +- 0.00 | +0.33 | - | - |
| Fleet of the Ageless | +0.59 +- 0.12* | +0.00 +- 0.00 | +0.59 | no (missing Planar Sphere, Link Rope) | 195,139 (proxy only 0) at Untoppled Walls |
| Izumo Gensei and Takama Divine Realm | +0.49 +- 0.18* | +0.00 +- 0.00 | +0.49 | no (missing Planar Sphere, Link Rope) | 195,139 (proxy only 0) at To Sweet Dreams |
| Pan-Cosmic Commercial Enterprise | +0.45 +- 0.17~ | +0.00 +- 0.00 | +0.45 | no (missing Planar Sphere, Link Rope) | 195,139 (proxy only 87) at Gentle Words |
| The Wondrous BananAmusement Park | +0.44 +- 0.17~ | +0.00 +- 0.00 | +0.44 |  |  |
| Inert Salsotto | +0.42 +- 0.17~ | +0.00 +- 0.00 | +0.42 |  |  |
| Rutilant Arena | +0.42 +- 0.17~ | +0.00 +- 0.00 | +0.42 |  |  |
| Amphoreus, The Eternal Land | +0.42 +- 0.17~ | +0.00 +- 0.00 | +0.42 |  |  |
| Sigonia, the Unclaimed Desolation | +0.42 +- 0.17~ | +0.00 +- 0.00 | +0.42 |  |  |
(7 more options with lower totals in the JSON.)


## Hyacine (AS n2 herta_anaxa, PF n1 herta_anaxa)

Worn: relic Warrior Goddess of Sun and Thunder (4); planar no bonus

- 13235 Head +15 Warrior Goddess of Sun and Thunder, main HP · HP% 4.3%, DEF% 5.4%, SPD 9, CRIT Rate 9.0% · Hyacine
- 16447 Hands +15 Warrior Goddess of Sun and Thunder, main ATK · HP 71, ATK% 4.3%, SPD 2, CRIT DMG 22.0% · Hyacine
- 16467 Body +15 Warrior Goddess of Sun and Thunder, main Outgoing Healing Boost · HP 114, CRIT DMG 11.0%, Break Effect 11.6%, HP% 3.4% · Hyacine
- 25752 Feet +0 Warrior Goddess of Sun and Thunder, main SPD · HP 38, HP% 4.3%, DEF% 4.3%, CRIT DMG 5.8% · Hyacine
- 19606 Planar Sphere +15 Giant Tree of Rapt Brooding, main HP% · DEF 19, CRIT DMG 23.9%, Effect Hit Rate 7.3%, HP 42 · Hyacine
- 27793 Link Rope +15 Tengoku@Livestream, main ATK% · HP 38, DEF 57, SPD 6, CRIT Rate 5.8% · Hyacine

**Relic verdict:** keep. Highest relic ceiling: Thief of Shooting Meteor (4): AS n2 -0.03 +- 0.02 SPD-, PF n1 +0.04 +- 0.02~ SPD-

**Planar verdict:** keep. Highest planar ceiling: Amphoreus, The Eternal Land: AS n2 +0.06 +- 0.03~, PF n1 +0.08 +- 0.02~

| relic option | AS n2 | PF n1 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Warrior Goddess of Sun and Thunder (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.03 +- 0.02 SPD- | -0.02 +- 0.03 SPD- | +0.00 | - | - |
| Thief of Shooting Meteor (4) | -0.03 +- 0.02 SPD- | +0.04 +- 0.02~ SPD- | +0.00 | no (missing Head) | 33,862 (proxy only 33,862) at Path of Jabbing Punch |
| World-Remaking Deliverer (4) | +0.01 +- 0.03 SPD- | -0.01 +- 0.07 SPD- | +0.00 | no (missing Head, Feet) | 153,161 (proxy only 10,891) at Path of Hidden Salvation |
| Hero of Triumphant Song (4) | +0.02 +- 0.02 SPD- | -0.02 +- 0.08 SPD- | +0.00 | no (missing Head) | 153,161 (proxy only 10,884) at Path of Aria |
| Eagle of Twilight Line (2) probe | -0.03 +- 0.02 SPD- | +0.00 +- 0.03 SPD- | +0.00 |  |  |
| Watchmaker, Master of Dream Machinations (4) | -0.03 +- 0.02 SPD- | -0.01 +- 0.03 SPD- | +0.00 |  |  |
| Wavestrider Captain (4) | -0.04 +- 0.03 SPD- | +0.00 +- 0.03 SPD- | +0.00 |  |  |
| Ever-Glorious Magical Girl (4) | -0.04 +- 0.03 SPD- | +0.00 +- 0.03 SPD- | +0.00 |  |  |
| Wavestrider Captain (2) probe | -0.04 +- 0.03 SPD- | +0.00 +- 0.03 SPD- | +0.00 |  |  |
| Ever-Glorious Magical Girl (2) probe | -0.04 +- 0.03 SPD- | +0.00 +- 0.03 SPD- | +0.00 |  |  |
| Longevous Disciple (4) | -0.05 +- 0.03 SPD- | +0.00 +- 0.03 SPD- | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | AS n2 | PF n1 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: no bonus | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | - | - |
| Amphoreus, The Eternal Land | +0.06 +- 0.03~ | +0.08 +- 0.02~ | +0.14 | no (missing Link Rope) | 2,434 (proxy only 958) at Within the West Wind |
| Bone Collection's Serene Demesne | +0.08 +- 0.02~ | +0.04 +- 0.02~ | +0.12 | no (missing Link Rope) | 3,426 (proxy only 0) at Unceasing Strife |
| Sprightly Vonwacq | -0.07 +- 0.03 | +0.10 +- 0.02~ | +0.10 | yes: +0.06 (+0.02 +- 0.03 / +0.06 +- 0.03~) | owned (0 TP) |
| Fleet of the Ageless | +0.09 +- 0.03~ | +0.03 +- 0.02 | +0.09 |  |  |
| Giant Tree of Rapt Brooding | +0.05 +- 0.02~ | +0.06 +- 0.03 | +0.05 |  |  |
| Broken Keel | +0.00 +- 0.00~ | +0.01 +- 0.00 | +0.00 |  |  |
| Tengoku@Livestream | +0.00 +- 0.00~ | +0.01 +- 0.00 | +0.00 |  |  |
| Lushaka, the Sunken Seas | +0.04 +- 0.02 | +0.06 +- 0.04 | +0.00 |  |  |
(8 more options with lower totals in the JSON.)


## Phainon (AS n3 phainon_dhpt_sunday_sparkle)

Worn: relic Wavestrider Captain (4); planar Arcadia of Woven Dreams (2)

- 13234 Head +15 Wavestrider Captain, main HP · DEF 21, SPD 2, CRIT Rate 11.3%, CRIT DMG 11.6% · Phainon
- 12430 Hands +15 Wavestrider Captain, main ATK · ATK% 3.8%, CRIT Rate 2.9%, CRIT DMG 17.4%, Break Effect 15.5% · Phainon
- 12800 Body +15 Wavestrider Captain, main CRIT Rate · ATK 55, ATK% 3.4%, DEF% 4.8%, CRIT DMG 22.6% · Phainon
- 12799 Feet +15 Wavestrider Captain, main ATK% · HP 67, DEF 55, CRIT Rate 2.9%, CRIT DMG 18.7% · Phainon
- 13805 Planar Sphere +15 Arcadia of Woven Dreams, main Physical DMG Boost · ATK 42, HP% 8.6%, CRIT Rate 6.4%, CRIT DMG 12.9% · Phainon
- 12236 Link Rope +15 Arcadia of Woven Dreams, main ATK% · HP% 3.8%, CRIT Rate 2.5%, CRIT DMG 24.6%, Effect RES 7.7% · Phainon

**Relic verdict:** keep. Highest relic ceiling: The Ashblazing Grand Duke (4): AS n3 +0.00 +- 0.00

**Planar verdict:** keep. Highest planar ceiling: Inert Salsotto: AS n3 +0.00 +- 0.00

| relic option | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Wavestrider Captain (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.13 +- 0.04 | +0.00 | - | - |
| The Ashblazing Grand Duke (4) | +0.00 +- 0.00 | +0.00 | yes: +0.00 (-1.44 +- 0.06) | owned (0 TP) |
| Scholar Lost in Erudition (4) | +0.00 +- 0.00 | +0.00 | yes: +0.00 (-1.49 +- 0.09) | owned (0 TP) |
| The Wind-Soaring Valorous (4) | -0.02 +- 0.02 | +0.00 | yes: +0.00 (-1.40 +- 0.10) | owned (0 TP) |
| Genius of Brilliant Stars (4) | -0.03 +- 0.03 | +0.00 |  |  |
| Eagle of Twilight Line (4) | -0.06 +- 0.04 | +0.00 |  |  |
| Longevous Disciple (4) | -0.07 +- 0.04 | +0.00 |  |  |
| Pioneer Diver of Dead Waters (4) | -0.07 +- 0.04 | +0.00 |  |  |
| World-Remaking Deliverer (4) | -0.07 +- 0.04 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | -0.07 +- 0.04 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | -0.07 +- 0.04 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Arcadia of Woven Dreams (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.07 +- 0.04 | +0.00 | - | - |
| Inert Salsotto | +0.00 +- 0.00 | +0.00 | yes: +0.00 (-0.32 +- 0.06) | owned (0 TP) |
| Rutilant Arena | +0.00 +- 0.00 | +0.00 | yes: +0.00 (-0.41 +- 0.03) | owned (0 TP) |
| Sigonia, the Unclaimed Desolation | +0.00 +- 0.00 | +0.00 | yes: +0.00 (-0.23 +- 0.02) | owned (0 TP) |
| The Wondrous BananAmusement Park | +0.00 +- 0.00 | +0.00 |  |  |
| Bone Collection's Serene Demesne | +0.00 +- 0.00 | +0.00 |  |  |
| Amphoreus, The Eternal Land | +0.00 +- 0.00 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | -0.03 +- 0.03 | +0.00 |  |  |
| Tengoku@Livestream | -0.03 +- 0.03 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Sunday (AS n3 phainon_dhpt_sunday_sparkle)

Worn: relic Sacerdos' Relived Ordeal (4); planar Lushaka, the Sunken Seas (2)

- 11740 Head +15 Sacerdos' Relived Ordeal, main HP · HP% 7.3%, CRIT Rate 2.9%, CRIT DMG 17.4%, Effect Hit Rate 7.7% · Sunday
- 5242 Hands +15 Sacerdos' Relived Ordeal, main ATK · DEF% 9.7%, SPD 4, CRIT DMG 11.0%, Break Effect 12.3% · Sunday
- 10888 Body +15 Sacerdos' Relived Ordeal, main CRIT DMG · HP% 3.4%, DEF% 21.6%, SPD 4, CRIT Rate 5.8% · Sunday
- 10084 Feet +15 Sacerdos' Relived Ordeal, main SPD · HP 42, ATK% 15.1%, Effect Hit Rate 8.6%, Effect RES 3.8% · Sunday
- 9789 Planar Sphere +15 Lushaka, the Sunken Seas, main DEF% · ATK 19, DEF 57, CRIT DMG 18.1%, Break Effect 11.6% · Sunday
- 15862 Link Rope +15 Lushaka, the Sunken Seas, main Energy Regeneration Rate · DEF 21, CRIT Rate 2.5%, CRIT DMG 16.8%, Effect Hit Rate 11.6% · Sunday

**Relic verdict:** keep. Highest relic ceiling: Eagle of Twilight Line (4): AS n3 -0.03 +- 0.04 SPD-

**Planar verdict:** keep. Highest planar ceiling: Giant Tree of Rapt Brooding: AS n3 +0.00 +- 0.00~

| relic option | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sacerdos' Relived Ordeal (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.13 +- 0.03 SPD- | +0.00 | - | - |
| Eagle of Twilight Line (4) | -0.03 +- 0.04 SPD- | +0.00 | no (missing Hands) | 1,424 (proxy only 1,424) at Path of Gelid Wind |
| Messenger Traversing Hackerspace (4) | -0.06 +- 0.04 | +0.00 | no (missing Hands, Body, Feet) | 2,807 (proxy only 2,718) at Path of Elixir Seekers |
| Musketeer of Wild Wheat (4) | -0.06 +- 0.04 | +0.00 | no (missing Hands, Feet) | 2,362 (proxy only 2,362) at Path of Drifting |
| Warrior Goddess of Sun and Thunder (4) | -0.06 +- 0.04 | +0.00 |  |  |
| Diviner of Distant Reach (4) | -0.06 +- 0.04 | +0.00 |  |  |
| Dreamlit Actor (4) | -0.06 +- 0.04 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | -0.06 +- 0.04 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | -0.06 +- 0.04 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | -0.06 +- 0.04 | +0.00 |  |  |
| Diviner of Distant Reach (2) probe | -0.06 +- 0.04 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Lushaka, the Sunken Seas (2) | 0 | 0 | worn | - |
| no bonus (reference) | +0.00 +- 0.00 | +0.00 | - | - |
| Giant Tree of Rapt Brooding | +0.00 +- 0.00~ | +0.00 | yes: +0.00 (+0.02 +- 0.01) | owned (0 TP) |
| Sprightly Vonwacq | +0.01 +- 0.01 | +0.00 | yes: +0.00 (-0.15 +- 0.06) | owned (0 TP) |
| Fleet of the Ageless | +0.00 +- 0.00 | +0.00 | yes: +0.00 (+0.00 +- 0.00~) | owned (0 TP) |
| Pan-Cosmic Commercial Enterprise | +0.00 +- 0.00 | +0.00 |  |  |
| Inert Salsotto | +0.00 +- 0.00 | +0.00 |  |  |
| Rutilant Arena | +0.00 +- 0.00 | +0.00 |  |  |
| Broken Keel | +0.00 +- 0.00 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | +0.00 +- 0.00 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Fu Xuan (PF n2 archer_fuxuan)

Worn: relic Warrior Goddess of Sun and Thunder (4); planar Broken Keel (2)

- 16511 Head +15 Warrior Goddess of Sun and Thunder, main HP · DEF 21, HP% 8.2%, SPD 6, Effect RES 7.7% · Fu Xuan
- 26104 Hands +15 Warrior Goddess of Sun and Thunder, main ATK · HP% 12.5%, SPD 7, CRIT Rate 2.5%, HP 42 · Fu Xuan
- 13045 Body +15 Warrior Goddess of Sun and Thunder, main HP% · DEF% 8.6%, SPD 4, CRIT DMG 10.3%, Effect RES 8.6% · Fu Xuan
- 16520 Feet +15 Warrior Goddess of Sun and Thunder, main HP% · ATK% 6.9%, DEF% 15.6%, CRIT DMG 5.8%, SPD 4 · Fu Xuan
- 2334 Planar Sphere +15 Broken Keel, main HP% · ATK% 7.3%, DEF% 9.1%, SPD 4, Effect RES 8.2% · Fu Xuan
- 13738 Link Rope +15 Broken Keel, main Energy Regeneration Rate · HP 80, DEF 40, SPD 4, Effect Hit Rate 7.7% · Fu Xuan

**Relic verdict:** keep. Highest relic ceiling: Eagle of Twilight Line (4): PF n2 +0.01 +- 0.03 SPD-

**Planar verdict:** keep. Highest planar ceiling: Lushaka, the Sunken Seas: PF n2 +0.00 +- 0.00

| relic option | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Warrior Goddess of Sun and Thunder (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.51 +- 0.12 SPD- | +0.00 | - | - |
| Eagle of Twilight Line (4) | +0.01 +- 0.03 SPD- | +0.00 | no (missing Head, Hands) | 11,032 (proxy only 11,032) at Path of Gelid Wind |
| Poet of Mourning Collapse (4) | -0.05 +- 0.04 SPD- | +0.00 | no (missing Head, Hands) | 11,032 (proxy only 11,032) at Path of Aria |
| Musketeer of Wild Wheat (4) | -0.06 +- 0.01 | +0.00 | no (missing Head, Hands) | 11,032 (proxy only 11,032) at Path of Drifting |
| Messenger Traversing Hackerspace (4) | -0.06 +- 0.01 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (4) | -0.06 +- 0.01 | +0.00 |  |  |
| Diviner of Distant Reach (4) | -0.06 +- 0.01 | +0.00 |  |  |
| Dreamlit Actor (4) | -0.06 +- 0.01 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | -0.06 +- 0.01 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | -0.06 +- 0.01 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | -0.06 +- 0.01 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Broken Keel (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.27 +- 0.16 | +0.00 | - | - |
| Lushaka, the Sunken Seas | +0.00 +- 0.00 | +0.00 | yes: +0.00 (+0.03 +- 0.03) | owned (0 TP) |
| Giant Tree of Rapt Brooding | -0.13 +- 0.07 | +0.00 | no (missing Planar Sphere, Link Rope) | 1,197 (proxy only 1,168) at Unceasing Strife |
| Fleet of the Ageless | -0.13 +- 0.12 | +0.00 | no (missing Planar Sphere, Link Rope) | 1,197 (proxy only 1,168) at Untoppled Walls |
| Pan-Cosmic Commercial Enterprise | -0.27 +- 0.16 | +0.00 |  |  |
| Inert Salsotto | -0.27 +- 0.16 | +0.00 |  |  |
| Rutilant Arena | -0.27 +- 0.16 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | -0.27 +- 0.16 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | -0.27 +- 0.16 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


Compute: 29276 sims, 11.7 min on 10 workers.
