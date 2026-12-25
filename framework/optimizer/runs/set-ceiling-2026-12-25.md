# Set ceiling 2026-12-25 (PROVISIONAL: the engine is still changing)

Made by `node dist/optimize.js --set-ceiling all --starward-runs runs/starward-moc-1037-12.json --workers 4 --out runs/set-ceiling-2026-12-25` (framework/optimizer/setceiling.ts; method in its header). Export: `archive_output-2026-12-24T01-34-35.json`.

**How to read:** each character keeps its exact pieces; only the set ids change (relabel), so a gain is purely the set bonus, simulated on the node(s) where the Starward runs field the character. Gains in error-bar units (bars: MoC AV/100 over the team's bar, PF/AS relative points over the bar) +- the standard error over the paired enemy-HP scales; `*` = passes the benefit check (mean > 2 SE and >= 1% of the roster), `~` = significant but under 1%, `SPD-` = lowers the character-screen SPD (not counted, OP2). **total** = sum over modes of the counted gains (floored at 0: loadouts let a mode keep its old set). **owned** = the account's own pieces of that set (any main stat, no less flat SPD, best by the sim-derived proxy, not worn by another member of the mode's roster), simulated as a real build. **TP** = expected Trailblaze Power until every slot that needs it has a drop of the set (any main stat) at least as good by the sim-derived proxy and with no less flat SPD (in brackets: the proxy alone, without the SPD floor); levelling not counted; `>=` = a slot had no qualifying drop in the sample (rule-of-three bound).

Rosters: **MOC moc-1037-12** n1 archer_rmc, n2 phainon_dhpt_sunday_bronya, n3 elation (current builds).

Sets simulated: 23 relic, 16 planar (those with a NouSR module). Not modelled, so never suggested: Passerby of Wandering Cloud, Knight of Purity Palace, Hunter of Glacial Forest, Champion of Streetwise Boxing, Firesmith of Lava-Forging, Band of Sizzling Thunder, Wastelander of Banditry Desert, Prisoner in Deep Confinement, Iron Cavalry Against the Scourge, Divine-Querying Master Smith, The Edacious Heretic, Space Sealing Station, Belobog of the Architects, Celestial Differentiator, Talia: Kingdom of Banditry, Firmament Frontline: Glamoth, Penacony, Land of the Dreams, Duran, Dynasty of Running Wolves, Forge of the Kalpagni Lantern, Revelry by the Sea, City of Converging Stars, Fallen Star Anchorage, Cosmic Life Sciences Institute, God's Moment of Joy, Subspace ASC Center.

**Limits:** a relabel keeps the worn stats, so a set whose bonus wants other stats is undervalued until a rebuild; the best of many options is biased up (winner's curse; ~5% of no-effect options pass by chance), so a farm verdict near the bar deserves a re-check; costs use the proxy only to judge "at least as good" (every gain is a sim); other members' pieces are not rearranged; nodes with downed allies are not valued (value.ts F-09).

## Summary

| character | nodes | relic verdict | planar verdict | best combined ceiling |
|---|---|---|---|---|
| Archer | MOC n1 | farm As Navigator Isee Sees It (4) at Path of Insight (~15,453 TP for +0.41 bars, 0.03 per 1,000 TP) | keep | - |
| Rin Tohsaka | MOC n1 | keep | keep | - |
| Sparkle | MOC n1 | keep | keep | - |
| Trailblazer | MOC n1 | farm World-Remaking Deliverer (4) at Path of Hidden Salvation (~4,637 TP for +0.48 bars, 0.10 per 1,000 TP) | keep | - |
| Phainon | MOC n2 | keep | keep | - |
| Dan Heng • Permansor Terrae | MOC n2 | keep | keep | - |
| Sunday | MOC n2 | keep | keep | - |
| Sparxie | MOC n3 | keep | keep | - |
| Yao Guang | MOC n3 | keep | keep | - |
| Pearl | MOC n3 | keep | keep | - |
| Silver Wolf LV.999 | MOC n3 | keep | keep | - |

## Archer (MOC n1 archer_rmc)

Worn: relic Genius of Brilliant Stars (4); planar Tengoku@Livestream (2)

- 28959 Head +15 Genius of Brilliant Stars, main HP · ATK% 3.4%, DEF% 16.2%, CRIT Rate 8.4%, CRIT DMG 11.0% · Archer
- 28979 Hands +15 Genius of Brilliant Stars, main ATK · ATK% 3.4%, CRIT Rate 9.0%, CRIT DMG 12.3%, Break Effect 12.9% · Archer
- 30918 Body +15 Genius of Brilliant Stars, main CRIT Rate · HP 42, HP% 12.0%, Break Effect 5.1%, CRIT DMG 16.8% · Archer
- 28966 Feet +15 Genius of Brilliant Stars, main SPD · DEF 33, Effect RES 3.8%, Break Effect 11.6%, CRIT Rate 8.4% · Archer
- 29820 Planar Sphere +15 Tengoku@Livestream, main Quantum DMG Boost · ATK% 8.2%, CRIT DMG 11.0%, Effect RES 4.3%, HP 110 · Archer
- 27744 Link Rope +15 Tengoku@Livestream, main ATK% · ATK 59, CRIT Rate 5.8%, CRIT DMG 11.6%, Break Effect 6.4% · Archer

**Relic verdict:** farm As Navigator Isee Sees It (4) at Path of Insight (~15,453 TP for +0.41 bars, 0.03 per 1,000 TP). Highest relic ceiling: As Navigator Isee Sees It (4): MOC n1 +0.41 +- 0.12*

**Planar verdict:** keep. Highest planar ceiling: Rutilant Arena: MOC n1 +0.06 +- 0.06

Farm plan for As Navigator Isee Sees It (4) (reference build: MOC; q = chance a drop of that set and slot is at least as good by the proxy with no less flat SPD, over its main stats): Head As Navigator Isee Sees It at Path of Insight: q 0.037 (proxy only 0.037), mostly main HP; Hands As Navigator Isee Sees It at Path of Insight: q 0.027 (proxy only 0.027), mostly main ATK; Body As Navigator Isee Sees It at Path of Insight: q 0.046 (proxy only 0.046), mostly main CRIT Rate; Feet As Navigator Isee Sees It at Path of Insight: q 0.012 (proxy only 0.369), mostly main SPD

| relic option | MOC n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Genius of Brilliant Stars (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.10 +- 0.06 | +0.00 | - | - |
| As Navigator Isee Sees It (4) | +0.41 +- 0.12* | +0.41 | no (missing Head, Hands, Body, Feet) | 15,453 (proxy only 8,164) at Path of Insight |
| Guard of Wuthering Snow (4) | +0.01 +- 0.08 | +0.00 | no (missing Feet) | 15,453 (proxy only 8,164) at Path of Providence |
| Scholar Lost in Erudition (4) | -0.06 +- 0.06 | +0.00 | no (missing Feet) | 13,803 (proxy only 4,118) at Path of Uncertainty |
| Wavestrider Captain (4) | -0.06 +- 0.06 | +0.00 |  |  |
| Poet of Mourning Collapse (4) | -0.06 +- 0.06 SPD- | +0.00 |  |  |
| The Wind-Soaring Valorous (4) | -0.06 +- 0.06 | +0.00 |  |  |
| The Ashblazing Grand Duke (4) | -0.06 +- 0.06 | +0.00 |  |  |
| Genius of Brilliant Stars (2) probe | -0.06 +- 0.06 | +0.00 |  |  |
| Poet of Mourning Collapse (2) probe | -0.06 +- 0.06 | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | -0.06 +- 0.06 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Tengoku@Livestream (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.06 +- 0.06 | +0.00 | - | - |
| Rutilant Arena | +0.06 +- 0.06 | +0.00 | yes: +0.00 (-29.00 +- 11.14) | 2,762 (proxy only 2,762) at Fruit of Evil |
| Giant Tree of Rapt Brooding | -0.06 +- 0.06 | +0.00 | yes: +0.00 (-1.22 +- 0.12) | 2,762 (proxy only 2,762) at Unceasing Strife |
| Arcadia of Woven Dreams | -0.06 +- 0.06 | +0.00 | yes: +0.00 (-0.17 +- 0.07) | 1,143 (proxy only 1,143) at Moonlit Blood |
| Broken Keel | -0.06 +- 0.06 | +0.00 |  |  |
| Bone Collection's Serene Demesne | -0.06 +- 0.06 | +0.00 |  |  |
| Punklorde Stage Zero | -0.06 +- 0.06 | +0.00 |  |  |
| Inert Salsotto | -0.06 +- 0.06 | +0.00 |  |  |
| The Wondrous BananAmusement Park | -0.06 +- 0.06 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Rin Tohsaka (MOC n1 archer_rmc)

Worn: relic Eagle of Twilight Line (4); planar no bonus

- 8183 Head +15 Eagle of Twilight Line, main HP · HP% 7.7%, ATK% 8.2%, SPD 4, Break Effect 11.0% · Rin Tohsaka
- 6240 Hands +15 Eagle of Twilight Line, main ATK · DEF 40, ATK% 3.8%, SPD 4, CRIT Rate 9.0% · Rin Tohsaka
- 22906 Body +15 Eagle of Twilight Line, main ATK% · ATK 21, CRIT Rate 9.0%, Effect RES 7.3%, SPD 4 · Rin Tohsaka
- 8139 Feet +15 Eagle of Twilight Line, main SPD · HP 110, ATK 33, CRIT DMG 5.1%, Effect RES 8.2% · Rin Tohsaka
- 23413 Planar Sphere +15 Sprightly Vonwacq, main Quantum DMG Boost · HP% 10.8%, DEF% 9.1%, CRIT DMG 12.3%, HP 33 · Rin Tohsaka
- 7871 Link Rope +15 Giant Tree of Rapt Brooding, main Energy Regeneration Rate · SPD 9, Effect RES 3.8%, Break Effect 11.6%, ATK% 3.8% · Rin Tohsaka

**Relic verdict:** keep. Highest relic ceiling: Scholar Lost in Erudition (4): MOC n1 +0.06 +- 0.06

**Planar verdict:** keep. Highest planar ceiling: Pan-Cosmic Commercial Enterprise: MOC n1 +0.00 +- 0.00~

| relic option | MOC n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Eagle of Twilight Line (4) | 0 | 0 | worn | - |
| no bonus (reference) | +0.06 +- 0.06 | +0.00 | - | - |
| Scholar Lost in Erudition (4) | +0.06 +- 0.06 | +0.00 | no (missing Hands, Body, Feet) | 4,142 (proxy only 2,566) at Path of Uncertainty |
| Diviner of Distant Reach (4) | +0.06 +- 0.06 | +0.00 | yes: +0.00 (+0.06 +- 0.06) | 3,849 (proxy only 2,566) at Path of Possession |
| The Wind-Soaring Valorous (4) | +0.06 +- 0.06 | +0.00 | no (missing Hands, Body, Feet) | 4,142 (proxy only 2,972) at Path of Cavalier |
| Pioneer Diver of Dead Waters (4) | +0.06 +- 0.06 | +0.00 |  |  |
| Genius of Brilliant Stars (4) | +0.06 +- 0.06 | +0.00 |  |  |
| World-Remaking Deliverer (4) | +0.06 +- 0.06 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | +0.06 +- 0.06 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | +0.06 +- 0.06 | +0.00 |  |  |
| Longevous Disciple (4) | +0.06 +- 0.06 | +0.00 |  |  |
| The Ashblazing Grand Duke (4) | +0.06 +- 0.06 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: no bonus | 0 | 0 | worn | - |
| no bonus (reference) | +0.00 +- 0.00 | +0.00 | - | - |
| Pan-Cosmic Commercial Enterprise | +0.00 +- 0.00~ | +0.00 | no (missing Link Rope) | 507,937 (proxy only 253,968) at Gentle Words |
| Lushaka, the Sunken Seas | +0.06 +- 0.08 | +0.00 | no (missing Link Rope) | 507,937 (proxy only 253,968) at Famished Worker |
| Sprightly Vonwacq | +0.02 +- 0.09 | +0.00 | no (missing Link Rope) | 507,937 (proxy only 253,968) at Smelted Heart |
| Broken Keel | +0.00 +- 0.00 | +0.00 |  |  |
| Bone Collection's Serene Demesne | +0.00 +- 0.00 | +0.00 |  |  |
| Giant Tree of Rapt Brooding | +0.00 +- 0.00 | +0.00 |  |  |
| Punklorde Stage Zero | +0.00 +- 0.00 | +0.00 |  |  |
| Inert Salsotto | -0.00 +- 0.00 | +0.00 |  |  |
(8 more options with lower totals in the JSON.)


## Sparkle (MOC n1 archer_rmc)

Worn: relic Sacerdos' Relived Ordeal (2) + Diviner of Distant Reach (2); planar Sprightly Vonwacq (2)

- 3342 Head +15 Sacerdos' Relived Ordeal, main HP · DEF 57, ATK% 4.3%, DEF% 4.8%, SPD 6 · Sparkle
- 18809 Hands +15 Diviner of Distant Reach, main ATK · DEF 40, SPD 7, CRIT Rate 3.2%, Effect RES 6.9% · Sparkle
- 19223 Body +15 Diviner of Distant Reach, main CRIT DMG · DEF 16, HP% 7.7%, SPD 7, DEF% 8.6% · Sparkle
- 17245 Feet +15 Sacerdos' Relived Ordeal, main SPD · DEF 19, CRIT Rate 8.0%, Break Effect 5.8%, CRIT DMG 18.1% · Sparkle
- 8321 Planar Sphere +15 Sprightly Vonwacq, main HP% · HP 67, ATK 16, DEF% 9.1%, SPD 7 · Sparkle
- 3279 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · DEF 42, ATK% 4.3%, Effect RES 7.3%, Break Effect 18.1% · Sparkle

**Relic verdict:** keep. Highest relic ceiling: Eagle of Twilight Line (4): MOC n1 +0.19 +- 0.03~ SPD-

**Planar verdict:** keep. Highest planar ceiling: Giant Tree of Rapt Brooding: MOC n1 -37.25 +- 14.71

| relic option | MOC n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sacerdos' Relived Ordeal (2) + Diviner of Distant Reach (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.14 +- 0.01 SPD- | +0.00 | - | - |
| Eagle of Twilight Line (4) | +0.19 +- 0.03~ SPD- | +0.00 | no (missing Hands, Body) | 11,345 (proxy only 11,345) at Path of Gelid Wind |
| Poet of Mourning Collapse (4) | +0.08 +- 0.06 SPD- | +0.00 | no (missing Head, Hands, Body, Feet) | 11,774 (proxy only 11,774) at Path of Aria |
| Wavestrider Captain (4) | -0.14 +- 0.01 SPD- | +0.00 | no (missing Head, Hands, Body) | 11,745 (proxy only 11,745) at Path of Thundersurge |
| Ever-Glorious Magical Girl (4) | -0.14 +- 0.01 SPD- | +0.00 |  |  |
| Wavestrider Captain (2) probe | -0.14 +- 0.01 SPD- | +0.00 |  |  |
| Ever-Glorious Magical Girl (2) probe | -0.14 +- 0.01 SPD- | +0.00 |  |  |
| Watchmaker, Master of Dream Machinations (4) | -0.14 +- 0.01 SPD- | +0.00 |  |  |
| Guard of Wuthering Snow (4) | -0.14 +- 0.01 SPD- | +0.00 |  |  |
| Genius of Brilliant Stars (4) | -0.14 +- 0.01 SPD- | +0.00 |  |  |
| Thief of Shooting Meteor (4) | -0.14 +- 0.01 SPD- | +0.00 |  |  |
(36 more options with lower totals in the JSON.)

| planar option | MOC n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | worn | - |
| no bonus (reference) | -80.81 +- 10.23 | +0.00 | - | - |
| Giant Tree of Rapt Brooding | -37.25 +- 14.71 | +0.00 | no (missing Planar Sphere) | 5,074 (proxy only 5,074) at Unceasing Strife |
| Lushaka, the Sunken Seas | -48.57 +- 15.41 | +0.00 | yes: +0.00 (-9.43 +- 9.28) | owned (0 TP) |
| Broken Keel | -57.89 +- 14.52 | +0.00 | no (missing Planar Sphere) | 5,074 (proxy only 5,074) at Fruit of Evil |
| Fleet of the Ageless | -59.30 +- 14.90 | +0.00 |  |  |
| Bone Collection's Serene Demesne | -68.64 +- 13.06 | +0.00 |  |  |
| The Wondrous BananAmusement Park | -70.06 +- 13.34 | +0.00 |  |  |
| Tengoku@Livestream | -70.06 +- 13.34 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | -80.80 +- 10.23 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Trailblazer (MOC n1 archer_rmc)

Worn: relic Hero of Triumphant Song (4); planar Sprightly Vonwacq (2)

- 9171 Head +15 Hero of Triumphant Song, main HP · ATK% 3.4%, DEF% 9.1%, CRIT Rate 5.5%, CRIT DMG 18.1% · Trailblazer
- 8634 Hands +15 Hero of Triumphant Song, main ATK · HP 33, DEF 57, CRIT DMG 24.6%, Effect RES 3.8% · Trailblazer
- 15682 Body +15 Hero of Triumphant Song, main CRIT DMG · ATK 38, ATK% 12.9%, CRIT Rate 5.5%, Effect Hit Rate 3.8% · Trailblazer
- 8815 Feet +15 Hero of Triumphant Song, main SPD · ATK% 3.8%, DEF% 13.5%, Effect Hit Rate 12.9%, Break Effect 6.4% · Trailblazer
- 24372 Planar Sphere +15 Sprightly Vonwacq, main ATK% · HP% 8.2%, CRIT Rate 6.4%, Effect RES 4.3%, SPD 6 · Trailblazer
- 6284 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · HP 84, ATK 33, DEF 33, Effect RES 7.7% · Trailblazer

**Relic verdict:** farm World-Remaking Deliverer (4) at Path of Hidden Salvation (~4,637 TP for +0.48 bars, 0.10 per 1,000 TP). Highest relic ceiling: World-Remaking Deliverer (4): MOC n1 +0.48 +- 0.06*

**Planar verdict:** keep. Highest planar ceiling: Tengoku@Livestream: MOC n1 -0.17 +- 0.06

Farm plan for World-Remaking Deliverer (4) (reference build: MOC; q = chance a drop of that set and slot is at least as good by the proxy with no less flat SPD, over its main stats): Feet World-Remaking Deliverer at Path of Hidden Salvation (an owned piece is as good by the proxy but carries less SPD): q 0.033 (proxy only 0.446), mostly main SPD

| relic option | MOC n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Hero of Triumphant Song (4) | 0 | 0 | worn | - |
| no bonus (reference) | +0.06 +- 0.06 | +0.00 | - | - |
| World-Remaking Deliverer (4) | +0.48 +- 0.06* | +0.48 | no (missing Feet) | 4,637 (proxy only 0) at Path of Hidden Salvation |
| Wavestrider Captain (4) | +0.12 +- 0.08 | +0.00 | yes: +0.00 (-0.06 +- 0.06) | owned (0 TP) |
| Ever-Glorious Magical Girl (4) | +0.12 +- 0.08 | +0.00 | no (missing Feet) | 4,637 (proxy only 0) at Path of Possession |
| Wavestrider Captain (2) probe | +0.12 +- 0.08 | +0.00 |  |  |
| Ever-Glorious Magical Girl (2) probe | +0.12 +- 0.08 | +0.00 |  |  |
| The Wind-Soaring Valorous (4) | +0.06 +- 0.06 | +0.00 |  |  |
| Scholar Lost in Erudition (4) | +0.06 +- 0.06 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | +0.06 +- 0.06 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | +0.06 +- 0.06 | +0.00 |  |  |
| Longevous Disciple (4) | +0.06 +- 0.06 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.17 +- 0.06 | +0.00 | - | - |
| Tengoku@Livestream | -0.17 +- 0.06 | +0.00 | no (missing Planar Sphere) | 9,200 (proxy only 8,396) at Within the West Wind |
| Fleet of the Ageless | -0.17 +- 0.06 | +0.00 | no (missing Planar Sphere) | 9,200 (proxy only 8,396) at Untoppled Walls |
| Inert Salsotto | -0.17 +- 0.06 | +0.00 | no (missing Planar Sphere) | 9,200 (proxy only 8,396) at Permafrost |
| Rutilant Arena | -0.17 +- 0.06 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | -0.17 +- 0.06 | +0.00 |  |  |
| Arcadia of Woven Dreams | -0.17 +- 0.06 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | -0.17 +- 0.06 | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | -0.17 +- 0.06 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Phainon (MOC n2 phainon_dhpt_sunday_bronya)

Worn: relic Wavestrider Captain (4); planar Arcadia of Woven Dreams (2)

- 13234 Head +15 Wavestrider Captain, main HP · DEF 21, SPD 2, CRIT Rate 11.3%, CRIT DMG 11.6% · Phainon
- 12430 Hands +15 Wavestrider Captain, main ATK · ATK% 3.8%, CRIT Rate 2.9%, CRIT DMG 17.4%, Break Effect 15.5% · Phainon
- 12800 Body +15 Wavestrider Captain, main CRIT Rate · ATK 55, ATK% 3.4%, DEF% 4.8%, CRIT DMG 22.6% · Phainon
- 12799 Feet +15 Wavestrider Captain, main ATK% · HP 67, DEF 55, CRIT Rate 2.9%, CRIT DMG 18.7% · Phainon
- 13805 Planar Sphere +15 Arcadia of Woven Dreams, main Physical DMG Boost · ATK 42, HP% 8.6%, CRIT Rate 6.4%, CRIT DMG 12.9% · Phainon
- 12236 Link Rope +15 Arcadia of Woven Dreams, main ATK% · HP% 3.8%, CRIT Rate 2.5%, CRIT DMG 24.6%, Effect RES 7.7% · Phainon

**Relic verdict:** keep. Highest relic ceiling: Genius of Brilliant Stars (4): MOC n2 +0.40 +- 0.33

**Planar verdict:** keep. Highest planar ceiling: The Wondrous BananAmusement Park: MOC n2 +0.33 +- 0.33

| relic option | MOC n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Wavestrider Captain (4) | 0 | 0 | worn | - |
| no bonus (reference) | -2.07 +- 0.80 | +0.00 | - | - |
| Genius of Brilliant Stars (4) | +0.40 +- 0.33 | +0.00 | yes: +0.00 (-9.61 +- 0.39) | 305,249 (proxy only 12,425) at Path of Providence |
| Scholar Lost in Erudition (4) | -0.93 +- 0.45 | +0.00 | yes: +0.00 (-1.26 +- 0.42) | 304,798 (proxy only 3,338) at Path of Uncertainty |
| Poet of Mourning Collapse (4) | -1.02 +- 0.32 SPD- | +0.00 | no (missing Head) | 305,262 (proxy only 13,132) at Path of Aria |
| The Wind-Soaring Valorous (4) | -1.48 +- 0.78 | +0.00 |  |  |
| As Navigator Isee Sees It (4) | -1.66 +- 0.77 | +0.00 |  |  |
| World-Remaking Deliverer (4) | -1.79 +- 0.69 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | -1.79 +- 0.69 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | -1.79 +- 0.69 | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | -1.83 +- 0.52 | +0.00 |  |  |
| Thief of Shooting Meteor (4) | -1.91 +- 0.74 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Arcadia of Woven Dreams (2) | 0 | 0 | worn | - |
| no bonus (reference) | -1.99 +- 0.60 | +0.00 | - | - |
| The Wondrous BananAmusement Park | +0.33 +- 0.33 | +0.00 | yes: +0.00 (-5.31 +- 0.46) | 46,845 (proxy only 46,845) at Famished Worker |
| Sigonia, the Unclaimed Desolation | +0.08 +- 0.04 | +0.00 | yes: +0.00 (-1.47 +- 0.70) | 46,845 (proxy only 46,845) at To Sweet Dreams |
| Rutilant Arena | +0.00 +- 0.00 | +0.00 | yes: +0.00 (-5.30 +- 0.56) | 46,845 (proxy only 46,845) at Fruit of Evil |
| Tengoku@Livestream | -1.25 +- 0.70 | +0.00 |  |  |
| Inert Salsotto | -1.26 +- 0.46 | +0.00 |  |  |
| Bone Collection's Serene Demesne | -1.27 +- 0.47 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | -1.35 +- 0.70 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -1.44 +- 0.61 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Dan Heng • Permansor Terrae (MOC n2 phainon_dhpt_sunday_bronya)

Worn: relic Self-Enshrouded Recluse (4); planar Lushaka, the Sunken Seas (2)

- 11591 Head +15 Self-Enshrouded Recluse, main HP · ATK 16, ATK% 19.8%, DEF% 4.3%, CRIT Rate 2.9% · Dan Heng • Permansor Terrae
- 11574 Hands +15 Self-Enshrouded Recluse, main ATK · ATK% 8.6%, SPD 4, CRIT Rate 5.5%, Effect Hit Rate 7.7% · Dan Heng • Permansor Terrae
- 11587 Body +15 Self-Enshrouded Recluse, main ATK% · ATK 38, DEF% 4.8%, SPD 4, Effect RES 11.2% · Dan Heng • Permansor Terrae
- 11974 Feet +15 Self-Enshrouded Recluse, main SPD · ATK 38, DEF 52, HP% 4.3%, ATK% 12.0% · Dan Heng • Permansor Terrae
- 10697 Planar Sphere +15 Lushaka, the Sunken Seas, main ATK% · HP% 3.8%, SPD 7, CRIT Rate 5.8%, Effect Hit Rate 8.6% · Dan Heng • Permansor Terrae
- 9891 Link Rope +15 Lushaka, the Sunken Seas, main ATK% · HP 71, SPD 10, Effect RES 7.3%, Break Effect 5.1% · Dan Heng • Permansor Terrae

**Relic verdict:** keep. Highest relic ceiling: Poet of Mourning Collapse (4): MOC n2 -0.62 +- 0.47 SPD-

**Planar verdict:** keep. Highest planar ceiling: Fleet of the Ageless: MOC n2 -0.88 +- 0.39

| relic option | MOC n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Self-Enshrouded Recluse (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.99 +- 0.59 | +0.00 | - | - |
| Poet of Mourning Collapse (4) | -0.62 +- 0.47 SPD- | +0.00 | no (missing Hands, Feet) | 33,302 (proxy only 33,302) at Path of Aria |
| The Ashblazing Grand Duke (4) | -0.87 +- 0.44 | +0.00 | no (missing Hands, Feet) | 33,302 (proxy only 33,302) at Path of Darkness |
| Eagle of Twilight Line (4) | -0.95 +- 0.36 | +0.00 | yes: +0.00 (-66.46 +- 1.92) | 33,213 (proxy only 33,213) at Path of Gelid Wind |
| Diviner of Distant Reach (4) | -0.97 +- 0.59 | +0.00 |  |  |
| Messenger Traversing Hackerspace (4) | -0.99 +- 0.59 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (4) | -0.99 +- 0.59 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (4) | -0.99 +- 0.59 | +0.00 |  |  |
| Dreamlit Actor (4) | -0.99 +- 0.59 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | -0.99 +- 0.59 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | -0.99 +- 0.59 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Lushaka, the Sunken Seas (2) | 0 | 0 | worn | - |
| no bonus (reference) | -1.44 +- 0.33 | +0.00 | - | - |
| Fleet of the Ageless | -0.88 +- 0.39 | +0.00 | no (missing Planar Sphere, Link Rope) | 69,584 (proxy only 69,584) at Untoppled Walls |
| Izumo Gensei and Takama Divine Realm | -1.13 +- 0.44 | +0.00 | no (missing Planar Sphere, Link Rope) | 69,584 (proxy only 69,584) at To Sweet Dreams |
| The Wondrous BananAmusement Park | -1.42 +- 0.74 | +0.00 | no (missing Planar Sphere, Link Rope) | 69,584 (proxy only 69,584) at Famished Worker |
| Pan-Cosmic Commercial Enterprise | -1.44 +- 0.33 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | -1.44 +- 0.33 | +0.00 |  |  |
| Inert Salsotto | -1.44 +- 0.33 | +0.00 |  |  |
| Rutilant Arena | -1.44 +- 0.33 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -1.44 +- 0.33 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Sunday (MOC n2 phainon_dhpt_sunday_bronya)

Worn: relic Sacerdos' Relived Ordeal (4); planar Lushaka, the Sunken Seas (2)

- 11740 Head +15 Sacerdos' Relived Ordeal, main HP · HP% 7.3%, CRIT Rate 2.9%, CRIT DMG 17.4%, Effect Hit Rate 7.7% · Sunday
- 5242 Hands +15 Sacerdos' Relived Ordeal, main ATK · DEF% 9.7%, SPD 4, CRIT DMG 11.0%, Break Effect 12.3% · Sunday
- 10888 Body +15 Sacerdos' Relived Ordeal, main CRIT DMG · HP% 3.4%, DEF% 21.6%, SPD 4, CRIT Rate 5.8% · Sunday
- 10084 Feet +15 Sacerdos' Relived Ordeal, main SPD · HP 42, ATK% 15.1%, Effect Hit Rate 8.6%, Effect RES 3.8% · Sunday
- 9789 Planar Sphere +15 Lushaka, the Sunken Seas, main DEF% · ATK 19, DEF 57, CRIT DMG 18.1%, Break Effect 11.6% · Sunday
- 15862 Link Rope +15 Lushaka, the Sunken Seas, main Energy Regeneration Rate · DEF 21, CRIT Rate 2.5%, CRIT DMG 16.8%, Effect Hit Rate 11.6% · Sunday

**Relic verdict:** keep. Highest relic ceiling: Poet of Mourning Collapse (4): MOC n2 -1.35 +- 0.39 SPD-

**Planar verdict:** keep. Highest planar ceiling: Giant Tree of Rapt Brooding: MOC n2 +0.34 +- 0.76

| relic option | MOC n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sacerdos' Relived Ordeal (4) | 0 | 0 | worn | - |
| no bonus (reference) | -4.26 +- 0.65 SPD- | +0.00 | - | - |
| Poet of Mourning Collapse (4) | -1.35 +- 0.39 SPD- | +0.00 | no (missing Hands, Feet) | 8,004 (proxy only 7,994) at Path of Aria |
| Musketeer of Wild Wheat (4) | -1.35 +- 0.70 | +0.00 | no (missing Hands, Feet) | 8,004 (proxy only 7,994) at Path of Drifting |
| Warrior Goddess of Sun and Thunder (4) | -1.35 +- 0.70 | +0.00 | yes: +0.00 (-2.76 +- 0.64) | 7,451 (proxy only 7,451) at Path of Thundersurge |
| Diviner of Distant Reach (4) | -1.35 +- 0.70 | +0.00 |  |  |
| Dreamlit Actor (4) | -1.35 +- 0.70 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | -1.35 +- 0.70 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | -1.35 +- 0.70 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | -1.35 +- 0.70 | +0.00 |  |  |
| Diviner of Distant Reach (2) probe | -1.35 +- 0.70 | +0.00 |  |  |
| Dreamlit Actor (2) probe | -1.35 +- 0.70 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Lushaka, the Sunken Seas (2) | 0 | 0 | worn | - |
| no bonus (reference) | -1.98 +- 1.00 | +0.00 | - | - |
| Giant Tree of Rapt Brooding | +0.34 +- 0.76 | +0.00 | yes: +0.00 (-0.74 +- 0.69) | owned (0 TP) |
| Fleet of the Ageless | -1.47 +- 0.41 | +0.00 | yes: +0.00 (-1.57 +- 0.32) | 452 (proxy only 452) at Untoppled Walls |
| Broken Keel | -1.50 +- 0.50 | +0.00 | yes: +0.00 (-2.79 +- 0.14) | owned (0 TP) |
| Pan-Cosmic Commercial Enterprise | -1.98 +- 1.00 | +0.00 |  |  |
| Inert Salsotto | -1.98 +- 1.00 | +0.00 |  |  |
| Rutilant Arena | -1.98 +- 1.00 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | -1.98 +- 1.00 | +0.00 |  |  |
| Bone Collection's Serene Demesne | -1.98 +- 1.00 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Sparxie (MOC n3 elation)

Worn: relic Ever-Glorious Magical Girl (4); planar Tengoku@Livestream (2)

- 21401 Head +15 Ever-Glorious Magical Girl, main HP · HP% 12.0%, SPD 2, CRIT DMG 18.1%, Break Effect 10.3% · Sparxie
- 22500 Hands +15 Ever-Glorious Magical Girl, main ATK · DEF 38, ATK% 8.2%, SPD 7, CRIT Rate 5.8% · Sparxie
- 18977 Body +15 Ever-Glorious Magical Girl, main CRIT Rate · DEF 59, ATK% 7.3%, SPD 4, HP 33 · Sparxie
- 18943 Feet +15 Ever-Glorious Magical Girl, main SPD · HP 76, ATK% 4.3%, CRIT DMG 23.3%, Effect Hit Rate 3.4% · Sparxie
- 27111 Planar Sphere +15 Tengoku@Livestream, main ATK% · DEF% 15.1%, CRIT DMG 5.1%, Break Effect 11.0%, CRIT Rate 5.8% · Sparxie
- 25608 Link Rope +15 Tengoku@Livestream, main ATK% · HP 33, DEF% 14.5%, CRIT DMG 11.0%, CRIT Rate 6.1% · Sparxie

**Relic verdict:** keep. Highest relic ceiling: Longevous Disciple (4): MOC n3 +0.01 +- 0.03

**Planar verdict:** keep. Highest planar ceiling: Izumo Gensei and Takama Divine Realm: MOC n3 +0.03 +- 0.03

| relic option | MOC n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Ever-Glorious Magical Girl (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.06 +- 0.03 | +0.00 | - | - |
| Longevous Disciple (4) | +0.01 +- 0.03 | +0.00 | no (missing Hands, Body, Feet) | >=110,061 (proxy only 43,006) at Path of Elixir Seekers |
| Pioneer Diver of Dead Waters (4) | -0.02 +- 0.01 | +0.00 | no (missing Head, Hands, Body) | >=110,061 (proxy only 43,006) at Path of Dreamdive |
| Wavestrider Captain (4) | -0.03 +- 0.01 | +0.00 | no (missing Hands, Body) | >=110,053 (proxy only 43,000) at Path of Thundersurge |
| The Wind-Soaring Valorous (4) | -0.03 +- 0.01 | +0.00 |  |  |
| Diviner of Distant Reach (4) | -0.03 +- 0.04 | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | -0.04 +- 0.04 | +0.00 |  |  |
| Messenger Traversing Hackerspace (4) | -0.05 +- 0.03 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (4) | -0.05 +- 0.03 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (4) | -0.05 +- 0.03 | +0.00 |  |  |
| Dreamlit Actor (4) | -0.05 +- 0.03 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Tengoku@Livestream (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.05 +- 0.03 | +0.00 | - | - |
| Izumo Gensei and Takama Divine Realm | +0.03 +- 0.03 | +0.00 | yes: +0.00 (-0.00 +- 0.01) | 3,117 (proxy only 3,117) at To Sweet Dreams |
| Punklorde Stage Zero | +0.01 +- 0.03 | +0.00 | yes: +0.00 (-0.07 +- 0.03) | 3,781 (proxy only 3,781) at Gilded Recollection |
| The Wondrous BananAmusement Park | -0.02 +- 0.01 | +0.00 | yes: +0.00 (-0.07 +- 0.03) | 3,781 (proxy only 3,781) at Famished Worker |
| Inert Salsotto | -0.02 +- 0.01 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -0.02 +- 0.01 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | -0.02 +- 0.01 | +0.00 |  |  |
| Rutilant Arena | -0.02 +- 0.01 | +0.00 |  |  |
| Broken Keel | -0.03 +- 0.01 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Yao Guang (MOC n3 elation)

Worn: relic Diviner of Distant Reach (4); planar Sprightly Vonwacq (2)

- 25145 Head +15 Diviner of Distant Reach, main HP · ATK% 8.2%, SPD 7, Break Effect 10.3%, HP% 3.8% · Yao Guang
- 24113 Hands +15 Diviner of Distant Reach, main ATK · DEF 16, HP% 4.3%, SPD 11, Effect RES 7.7% · Yao Guang
- 25381 Body +15 Diviner of Distant Reach, main CRIT Rate · ATK 21, SPD 6, CRIT DMG 5.8%, Effect RES 11.2% · Yao Guang
- 17911 Feet +15 Diviner of Distant Reach, main SPD · HP 33, DEF 55, ATK% 3.4%, CRIT DMG 23.3% · Yao Guang
- 23653 Planar Sphere +15 Sprightly Vonwacq, main ATK% · DEF% 4.8%, Effect Hit Rate 3.4%, Break Effect 18.1%, SPD 7 · Yao Guang
- 23393 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · SPD 7, CRIT DMG 11.0%, Effect RES 8.2%, HP 38 · Yao Guang

**Relic verdict:** keep. Highest relic ceiling: Eagle of Twilight Line (4): MOC n3 +0.02 +- 0.05 SPD-

**Planar verdict:** keep. Highest planar ceiling: Lushaka, the Sunken Seas: MOC n3 -0.04 +- 0.04

| relic option | MOC n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Diviner of Distant Reach (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.05 +- 0.04 SPD- | +0.00 | - | - |
| Eagle of Twilight Line (4) | +0.02 +- 0.05 SPD- | +0.00 | no (missing Head, Hands, Body) | 344,527 (proxy only 129,356) at Path of Gelid Wind |
| Ever-Glorious Magical Girl (4) | -0.03 +- 0.04 SPD- | +0.00 | no (missing Hands, Body, Feet) | 344,521 (proxy only 129,356) at Path of Possession |
| Genius of Brilliant Stars (4) | -0.03 +- 0.04 SPD- | +0.00 | no (missing Head, Hands, Body) | 344,527 (proxy only 129,356) at Path of Providence |
| The Wind-Soaring Valorous (4) | -0.03 +- 0.04 SPD- | +0.00 |  |  |
| Wavestrider Captain (4) | -0.03 +- 0.04 SPD- | +0.00 |  |  |
| Wavestrider Captain (2) probe | -0.03 +- 0.04 SPD- | +0.00 |  |  |
| Ever-Glorious Magical Girl (2) probe | -0.03 +- 0.04 SPD- | +0.00 |  |  |
| Pioneer Diver of Dead Waters (4) | -0.05 +- 0.04 SPD- | +0.00 |  |  |
| Longevous Disciple (4) | -0.05 +- 0.04 SPD- | +0.00 |  |  |
| Scholar Lost in Erudition (4) | -0.05 +- 0.04 SPD- | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.08 +- 0.04 | +0.00 | - | - |
| Lushaka, the Sunken Seas | -0.04 +- 0.04 | +0.00 | yes: +0.00 (-0.03 +- 0.04) | owned (0 TP) |
| Broken Keel | -0.04 +- 0.04 | +0.00 | no (missing Planar Sphere, Link Rope) | 6,362 (proxy only 0) at Fruit of Evil |
| Punklorde Stage Zero | -0.04 +- 0.04 | +0.00 | no (missing Planar Sphere, Link Rope) | 6,362 (proxy only 0) at Gilded Recollection |
| Sigonia, the Unclaimed Desolation | -0.04 +- 0.04 | +0.00 |  |  |
| Rutilant Arena | -0.04 +- 0.04 | +0.00 |  |  |
| Inert Salsotto | -0.04 +- 0.04 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -0.04 +- 0.04 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | -0.04 +- 0.04 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Pearl (MOC n3 elation)

Worn: relic Dreamlit Actor (4); planar Sprightly Vonwacq (2)

- 29766 Head +15 Dreamlit Actor, main HP · DEF% 4.8%, SPD 4, CRIT Rate 6.1%, Break Effect 18.7% · Pearl
- 29611 Hands +15 Dreamlit Actor, main ATK · ATK% 10.3%, DEF% 5.4%, Break Effect 5.1%, SPD 6 · Pearl
- 29639 Body +15 Dreamlit Actor, main DEF% · HP 67, HP% 3.8%, SPD 6, Break Effect 19.4% · Pearl
- 29682 Feet +15 Dreamlit Actor, main SPD · HP 67, DEF% 10.8%, Effect RES 10.8%, Effect Hit Rate 3.8% · Pearl
- 23353 Planar Sphere +15 Sprightly Vonwacq, main DEF% · HP 71, DEF 40, SPD 5, Effect RES 11.2% · Pearl
- 24358 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · SPD 6, CRIT DMG 5.1%, Effect RES 12.0%, HP% 4.3% · Pearl

**Relic verdict:** keep. Highest relic ceiling: Messenger Traversing Hackerspace (4): MOC n3 -0.02 +- 0.04

**Planar verdict:** keep. Highest planar ceiling: Broken Keel: MOC n3 +0.09 +- 0.04~

| relic option | MOC n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Dreamlit Actor (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.08 +- 0.03 SPD- | +0.00 | - | - |
| Messenger Traversing Hackerspace (4) | -0.02 +- 0.04 | +0.00 | no (missing Hands, Body, Feet) | 100,004 (proxy only 0) at Path of Elixir Seekers |
| Warrior Goddess of Sun and Thunder (4) | -0.03 +- 0.04 | +0.00 | no (missing Body) | 100,004 (proxy only 0) at Path of Thundersurge |
| Messenger Traversing Hackerspace (2) probe | -0.05 +- 0.04 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | -0.05 +- 0.04 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | -0.05 +- 0.04 | +0.00 |  |  |
| Diviner of Distant Reach (2) probe | -0.05 +- 0.04 | +0.00 |  |  |
| Dreamlit Actor (2) probe | -0.05 +- 0.04 | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | -0.05 +- 0.04 | +0.00 | no (missing Head, Hands, Feet) | 100,004 (proxy only 0) at Path of Drifting |
| Diviner of Distant Reach (4) | -0.05 +- 0.04 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (4) | -0.05 +- 0.03 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | worn | - |
| no bonus (reference) | +0.02 +- 0.03 | +0.00 | - | - |
| Broken Keel | +0.09 +- 0.04~ | +0.09 | no (missing Planar Sphere, Link Rope) | 447,468 (proxy only 0) at Fruit of Evil |
| Lushaka, the Sunken Seas | +0.04 +- 0.04 | +0.00 | yes: +0.00 (+0.00 +- 0.05) | 447,468 (proxy only 0) at Famished Worker |
| Fleet of the Ageless | +0.04 +- 0.04 | +0.00 | no (missing Planar Sphere, Link Rope) | 447,468 (proxy only 1,570) at Untoppled Walls |
| Izumo Gensei and Takama Divine Realm | +0.02 +- 0.03 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | +0.02 +- 0.03 | +0.00 |  |  |
| Inert Salsotto | +0.02 +- 0.03 | +0.00 |  |  |
| Rutilant Arena | +0.02 +- 0.03 | +0.00 |  |  |
| Amphoreus, The Eternal Land | +0.02 +- 0.03 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Silver Wolf LV.999 (MOC n3 elation)

Worn: relic Ever-Glorious Magical Girl (4); planar Punklorde Stage Zero (2)

- 22548 Head +15 Ever-Glorious Magical Girl, main HP · HP% 6.9%, SPD 7, CRIT DMG 5.1%, DEF 40 · Silver Wolf LV.999
- 19296 Hands +15 Ever-Glorious Magical Girl, main ATK · ATK% 4.3%, CRIT Rate 11.6%, CRIT DMG 18.7%, Effect RES 3.8% · Silver Wolf LV.999
- 20426 Body +15 Ever-Glorious Magical Girl, main CRIT Rate · ATK% 7.7%, SPD 7, CRIT DMG 12.3%, Effect Hit Rate 7.7% · Silver Wolf LV.999
- 20427 Feet +15 Ever-Glorious Magical Girl, main SPD · DEF 16, CRIT Rate 5.5%, CRIT DMG 23.9%, Effect Hit Rate 7.3% · Silver Wolf LV.999
- 23301 Planar Sphere +15 Punklorde Stage Zero, main HP% · DEF 16, CRIT DMG 12.9%, Effect Hit Rate 3.8%, SPD 8 · Silver Wolf LV.999
- 20886 Link Rope +15 Punklorde Stage Zero, main DEF% · SPD 9, CRIT Rate 3.2%, Break Effect 11.0%, Effect RES 3.8% · Silver Wolf LV.999

**Relic verdict:** keep. Highest relic ceiling: As Navigator Isee Sees It (4): MOC n3 -0.02 +- 0.05

**Planar verdict:** keep. Highest planar ceiling: Sigonia, the Unclaimed Desolation: MOC n3 +0.01 +- 0.05

| relic option | MOC n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Ever-Glorious Magical Girl (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.02 +- 0.05 | +0.00 | - | - |
| As Navigator Isee Sees It (4) | -0.02 +- 0.05 | +0.00 | no (missing Head, Hands, Body, Feet) | 599,061 (proxy only 545,065) at Path of Insight |
| Pioneer Diver of Dead Waters (2) probe | -0.02 +- 0.05 | +0.00 |  |  |
| Hero of Triumphant Song (4) | -0.02 +- 0.05 | +0.00 | no (missing Head, Body, Feet) | 599,061 (proxy only 545,065) at Path of Aria |
| Musketeer of Wild Wheat (2) probe | -0.02 +- 0.05 | +0.00 |  |  |
| The Wind-Soaring Valorous (2) probe | -0.02 +- 0.05 | +0.00 |  |  |
| Hero of Triumphant Song (2) probe | -0.02 +- 0.05 | +0.00 |  |  |
| As Navigator Isee Sees It (2) probe | -0.02 +- 0.05 | +0.00 |  |  |
| Guard of Wuthering Snow (4) | -0.02 +- 0.05 | +0.00 | no (missing Head, Body, Feet) | 599,061 (proxy only 545,065) at Path of Providence |
| Guard of Wuthering Snow (2) probe | -0.02 +- 0.05 | +0.00 |  |  |
| Eagle of Twilight Line (4) | -0.02 +- 0.05 | +0.00 |  |  |
(35 more options with lower totals in the JSON.)

| planar option | MOC n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Punklorde Stage Zero (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.05 +- 0.04 | +0.00 | - | - |
| Sigonia, the Unclaimed Desolation | +0.01 +- 0.05 | +0.00 | no (missing Planar Sphere, Link Rope) | 106,875 (proxy only 8,200) at To Sweet Dreams |
| Giant Tree of Rapt Brooding | +0.01 +- 0.03 | +0.00 | no (missing Planar Sphere, Link Rope) | 106,875 (proxy only 8,896) at Unceasing Strife |
| Izumo Gensei and Takama Divine Realm | -0.05 +- 0.03 | +0.00 | no (missing Planar Sphere, Link Rope) | 106,875 (proxy only 8,200) at To Sweet Dreams |
| Pan-Cosmic Commercial Enterprise | -0.05 +- 0.04 | +0.00 |  |  |
| Sprightly Vonwacq | -0.05 +- 0.04 | +0.00 |  |  |
| Bone Collection's Serene Demesne | -0.05 +- 0.04 | +0.00 |  |  |
| Arcadia of Woven Dreams | -0.05 +- 0.04 | +0.00 |  |  |
| Rutilant Arena | -0.05 +- 0.03 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


Compute: 16198 sims, 21.5 min on 4 workers.


## Top 4 options by attempts (user 2026-12-25)

The best-case (EV) price above plays every hit at its average and every target by aggro. Here the run's top 4 options by account value are checked on 200 seeded attempts (crits, enemy targets, allies' targets and Imprisonment drawn), each on the mode where it counts most: the relabelled pieces against the current build, the expected best of 3 attempts (MoC AV to clear, a failed attempt counting the window, PF / AS uncapped points), in error-bar units with its paired SE; "worth it" = gain > 2 x SE and >= 1% of the roster.

| Character | Option | Mode | EV account value | By attempts |
|---|---|---|---:|---|
| Trailblazer | World-Remaking Deliverer (4) | MOC | +0.48 | +0.09 +- 0.03 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 333 AV): not clearly better |
| Archer | As Navigator Isee Sees It (4) | MOC | +0.41 | +0.22 +- 0.04 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 320 AV): not clearly better |
| Pearl | Broken Keel | MOC | +0.09 | +0.03 +- 0.02 bars by attempts (best of 3, 200 seeds; elation 439 -> 432 AV): not clearly better |
| Rin Tohsaka | Pan-Cosmic Commercial Enterprise | MOC | +0.00 | +0.00 +- 0.00 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 342 AV): not clearly better |