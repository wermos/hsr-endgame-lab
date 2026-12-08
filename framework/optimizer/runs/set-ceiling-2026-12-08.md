# Set ceiling 2026-12-08 (PROVISIONAL: the engine is still changing)

Made by `node dist/optimize.js --set-ceiling all --workers 10` (framework/optimizer/setceiling.ts; method in its header). Export: `archive_output-2026-12-07T04-11-37.json`.

**How to read:** each character keeps its exact pieces; only the set ids change (relabel), so a gain is purely the set bonus, simulated on the node(s) where the Starward runs field the character. Gains in error-bar units (bars: MoC AV/100 over the team's bar, PF/AS relative points over the bar) +- the standard error over the paired enemy-HP scales; `*` = passes the benefit check (mean > 2 SE and >= 1% of the roster), `~` = significant but under 1%, `SPD-` = lowers the character-screen SPD (not counted, OP2). **total** = sum over modes of the counted gains (floored at 0: loadouts let a mode keep its old set). **owned** = the account's own pieces of that set (any main stat, no less flat SPD, best by the sim-derived proxy, not worn by another member of the mode's roster), simulated as a real build. **TP** = expected Trailblaze Power until every slot that needs it has a drop of the set (any main stat) at least as good by the sim-derived proxy and with no less flat SPD (in brackets: the proxy alone, without the SPD floor); levelling not counted; `>=` = a slot had no qualifying drop in the sample (rule-of-three bound).

Rosters: **MOC moc-1036-12** n1 archer_fuxuan, n2 elation, n3 herta_anaxa (current builds); **PF pf-2028-4** n1 herta_herta_dhpt, n2 archer_robin, n3 elation (recommended builds); **AS as-3023-4** n1 elation_emc, n2 herta_anaxa, n3 phainon_dhpt_sunday_sparkle (recommended builds).

Sets simulated: 22 relic, 16 planar (those with a NouSR module). Not modelled, so never suggested: Passerby of Wandering Cloud, Knight of Purity Palace, Hunter of Glacial Forest, Champion of Streetwise Boxing, Firesmith of Lava-Forging, Band of Sizzling Thunder, Wastelander of Banditry Desert, Prisoner in Deep Confinement, Iron Cavalry Against the Scourge, As Navigator Isee Sees It, Divine-Querying Master Smith, The Edacious Heretic, Space Sealing Station, Belobog of the Architects, Celestial Differentiator, Talia: Kingdom of Banditry, Firmament Frontline: Glamoth, Penacony, Land of the Dreams, Duran, Dynasty of Running Wolves, Forge of the Kalpagni Lantern, Revelry by the Sea, City of Converging Stars, Fallen Star Anchorage, Cosmic Life Sciences Institute, God's Moment of Joy, Subspace ASC Center.

**Limits:** a relabel keeps the worn stats, so a set whose bonus wants other stats is undervalued until a rebuild; the best of many options is biased up (winner's curse; ~5% of no-effect options pass by chance), so a farm verdict near the bar deserves a re-check; costs use the proxy only to judge "at least as good" (every gain is a sim); other members' pieces are not rearranged; nodes with downed allies are not valued (value.ts F-09).

## Summary

| character | nodes | relic verdict | planar verdict | best combined ceiling |
|---|---|---|---|---|
| Archer | MOC n1, PF n2 | keep | keep | - |
| Rin Tohsaka | MOC n1, PF n2 | keep | keep | - |
| Sparkle | MOC n1, PF n2, AS n3 | keep | keep | - |
| Fu Xuan | MOC n1 | keep | keep | - |
| Sparxie | MOC n2, PF n3 | keep | keep | - |
| Yao Guang | MOC n2, PF n3, AS n1 | keep | keep | - |
| Pearl | MOC n2, PF n3, AS n1 | keep | re-equip owned Sprightly Vonwacq (+0.21 bars) | - |
| Silver Wolf LV.999 | MOC n2, PF n3, AS n1 | keep | keep | - |
| The Herta | MOC n3, PF n1, AS n2 | keep | keep | - |
| Anaxa | MOC n3, AS n2 | keep | keep | - |
| Tribbie | MOC n3, PF n1, AS n2 | keep | keep | - |
| Hyacine | MOC n3, AS n2 | keep | keep | - |
| Herta | PF n1 | keep | keep | - |
| Dan Heng • Permansor Terrae | PF n1, AS n3 | keep | keep | - |
| Robin | PF n2 | keep | keep | - |
| Phainon | AS n3 | keep | keep | - |
| Sunday | AS n3 | keep | keep | - |

## Archer (MOC n1 archer_fuxuan, PF n2 archer_robin)

Worn: relic Genius of Brilliant Stars (4); planar Tengoku@Livestream (2)

- 28959 Head +15 Genius of Brilliant Stars, main HP · ATK% 3.4%, DEF% 16.2%, CRIT Rate 8.4%, CRIT DMG 11.0% · Archer
- 28979 Hands +15 Genius of Brilliant Stars, main ATK · ATK% 3.4%, CRIT Rate 9.0%, CRIT DMG 12.3%, Break Effect 12.9% · Archer
- 28470 Body +15 Genius of Brilliant Stars, main CRIT Rate · DEF 33, ATK% 15.1%, SPD 2, DEF% 4.3% · Archer
- 28966 Feet +15 Genius of Brilliant Stars, main SPD · DEF 33, Effect RES 3.8%, Break Effect 11.6%, CRIT Rate 8.4% · Archer
- 29820 Planar Sphere +15 Tengoku@Livestream, main Quantum DMG Boost · ATK% 8.2%, CRIT DMG 11.0%, Effect RES 4.3%, HP 110 · Archer
- 27744 Link Rope +15 Tengoku@Livestream, main ATK% · ATK 59, CRIT Rate 5.8%, CRIT DMG 11.6%, Break Effect 6.4% · Archer

**Relic verdict:** keep. Highest relic ceiling: Wavestrider Captain (4): MOC n1 -0.11 +- 0.11, PF n2 +0.06 +- 0.12

**Planar verdict:** keep. Highest planar ceiling: Rutilant Arena: MOC n1 -0.24 +- 0.15, PF n2 +0.11 +- 0.11

| relic option | MOC n1 | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Genius of Brilliant Stars (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.56 +- 0.03 | +0.15 +- 0.11 | +0.00 | - | - |
| Wavestrider Captain (4) | -0.11 +- 0.11 | +0.06 +- 0.12 | +0.00 | yes: +0.00 (-28.68 +- 10.46 / -1.74 +- 0.13) | owned (0 TP) |
| Scholar Lost in Erudition (4) | -0.22 +- 0.15 | +0.07 +- 0.13 | +0.00 | no (missing Feet) | 2,000 (proxy only 0) at Path of Uncertainty |
| Poet of Mourning Collapse (4) | -0.36 +- 0.15 SPD- | +0.14 +- 0.12 SPD- | +0.00 | no (missing Feet) | 2,000 (proxy only 0) at Path of Aria |
| Genius of Brilliant Stars (2) probe | -0.36 +- 0.15 | +0.14 +- 0.12 | +0.00 |  |  |
| Poet of Mourning Collapse (2) probe | -0.36 +- 0.15 | +0.14 +- 0.12 | +0.00 |  |  |
| Pioneer Diver of Dead Waters (2) probe | -0.38 +- 0.14 | +0.15 +- 0.12 | +0.00 |  |  |
| The Wind-Soaring Valorous (4) | -0.35 +- 0.16 | +0.09 +- 0.12 | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | -0.45 +- 0.12 | +0.16 +- 0.12 | +0.00 |  |  |
| Hero of Triumphant Song (4) | -0.45 +- 0.12 | +0.16 +- 0.12 | +0.00 |  |  |
| Musketeer of Wild Wheat (2) probe | -0.45 +- 0.12 | +0.16 +- 0.12 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n1 | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Tengoku@Livestream (2) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.45 +- 0.12 | +0.07 +- 0.16 | +0.00 | - | - |
| Rutilant Arena | -0.24 +- 0.15 | +0.11 +- 0.11 | +0.00 | yes: +0.00 (-1.79 +- 0.14 / -0.61 +- 0.14) | owned (0 TP) |
| Izumo Gensei and Takama Divine Realm | -0.35 +- 0.16 | +0.15 +- 0.12 | +0.00 | yes: +0.00 (-1.24 +- 0.14 / -0.79 +- 0.17) | owned (0 TP) |
| The Wondrous BananAmusement Park | -0.36 +- 0.15 | +0.13 +- 0.12 | +0.00 | yes: +0.00 (-1.92 +- 0.13 / -0.73 +- 0.16) | owned (0 TP) |
| Amphoreus, The Eternal Land | -0.45 +- 0.12 | +0.18 +- 0.11 | +0.00 |  |  |
| Fleet of the Ageless | -0.45 +- 0.12 | +0.10 +- 0.12 | +0.00 |  |  |
| Punklorde Stage Zero | -0.45 +- 0.12 | +0.08 +- 0.12 | +0.00 |  |  |
| Broken Keel | -0.45 +- 0.12 | +0.07 +- 0.16 | +0.00 |  |  |
| Bone Collection's Serene Demesne | -0.45 +- 0.12 | +0.07 +- 0.16 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Rin Tohsaka (MOC n1 archer_fuxuan, PF n2 archer_robin)

Worn: relic Genius of Brilliant Stars (4); planar no bonus

- 28203 Head +15 Genius of Brilliant Stars, main HP · ATK% 7.7%, SPD 6, CRIT Rate 5.5%, Break Effect 11.6% · Rin Tohsaka
- 28181 Hands +15 Genius of Brilliant Stars, main ATK · ATK% 12.5%, DEF% 9.1%, SPD 2, CRIT DMG 12.3% · Rin Tohsaka
- 27592 Body +15 Genius of Brilliant Stars, main CRIT Rate · Effect Hit Rate 3.8%, Effect RES 8.2%, Break Effect 11.0%, ATK 59 · Rin Tohsaka
- 28136 Feet +15 Genius of Brilliant Stars, main SPD · ATK 76, DEF 16, Effect Hit Rate 3.4%, HP% 8.2% · Rin Tohsaka
- 23413 Planar Sphere +15 Sprightly Vonwacq, main Quantum DMG Boost · HP% 10.8%, DEF% 9.1%, CRIT DMG 12.3%, HP 33 · Rin Tohsaka
- 27793 Link Rope +15 Tengoku@Livestream, main ATK% · HP 38, DEF 57, SPD 6, CRIT Rate 5.8% · Rin Tohsaka

**Relic verdict:** keep. Highest relic ceiling: Longevous Disciple (4): MOC n1 +0.00 +- 0.00, PF n2 +0.00 +- 0.00

**Planar verdict:** keep. Highest planar ceiling: Broken Keel: MOC n1 +0.00 +- 0.00, PF n2 +0.00 +- 0.00

| relic option | MOC n1 | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Genius of Brilliant Stars (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.07 +- 0.13 | -0.03 +- 0.02 | +0.00 | - | - |
| Longevous Disciple (4) | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | no (missing Head, Feet) | 5,233 (proxy only 4,382) at Path of Elixir Seekers |
| The Wind-Soaring Valorous (4) | -0.00 +- 0.00 | -0.04 +- 0.04 | +0.00 | no (missing Head, Feet) | 114,670 (proxy only 3,690) at Path of Cavalier |
| Pioneer Diver of Dead Waters (2) probe | -0.07 +- 0.13 | -0.01 +- 0.01 | +0.00 |  |  |
| Scholar Lost in Erudition (4) | +0.01 +- 0.01 | -0.09 +- 0.06 | +0.00 | no (missing Head, Feet) | 101,629 (proxy only 0) at Path of Uncertainty |
| Ever-Glorious Magical Girl (4) | -0.07 +- 0.13 | -0.01 +- 0.01 | +0.00 |  |  |
| Wavestrider Captain (2) probe | -0.07 +- 0.13 | -0.01 +- 0.01 | +0.00 |  |  |
| Ever-Glorious Magical Girl (2) probe | -0.07 +- 0.13 | -0.01 +- 0.01 | +0.00 |  |  |
| The Ashblazing Grand Duke (4) | -0.08 +- 0.13 | -0.01 +- 0.01 | +0.00 |  |  |
| The Ashblazing Grand Duke (2) probe | -0.08 +- 0.13 | -0.01 +- 0.01 | +0.00 |  |  |
| Genius of Brilliant Stars (2) probe | -0.08 +- 0.13 | -0.01 +- 0.01 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n1 | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: no bonus | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | - | - |
| Broken Keel | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | no (missing Link Rope) | 70,330 (proxy only 0) at Fruit of Evil |
| Bone Collection's Serene Demesne | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | no (missing Link Rope) | 70,330 (proxy only 0) at Unceasing Strife |
| Arcadia of Woven Dreams | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | no (missing Link Rope) | 70,361 (proxy only 1,500) at Moonlit Blood |
| Punklorde Stage Zero | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | -0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | -0.00 +- 0.00 | -0.00 +- 0.00 | +0.00 |  |  |
| The Wondrous BananAmusement Park | +0.00 +- 0.00 | -0.05 +- 0.05 | +0.00 |  |  |
| Inert Salsotto | +0.01 +- 0.01 | -0.12 +- 0.07 | +0.00 |  |  |
(8 more options with lower totals in the JSON.)


## Sparkle (MOC n1 archer_fuxuan, PF n2 archer_robin, AS n3 phainon_dhpt_sunday_sparkle)

Worn: relic Sacerdos' Relived Ordeal (2) + Diviner of Distant Reach (2); planar no bonus

- 13450 Head +15 Sacerdos' Relived Ordeal, main HP · ATK% 8.2%, CRIT Rate 5.8%, CRIT DMG 11.6%, Effect RES 8.2% · Sparkle
- 18809 Hands +15 Diviner of Distant Reach, main ATK · DEF 40, SPD 7, CRIT Rate 3.2%, Effect RES 6.9% · Sparkle
- 19223 Body +15 Diviner of Distant Reach, main CRIT DMG · DEF 16, HP% 7.7%, SPD 7, DEF% 8.6% · Sparkle
- 17245 Feet +15 Sacerdos' Relived Ordeal, main SPD · DEF 19, CRIT Rate 8.0%, Break Effect 5.8%, CRIT DMG 18.1% · Sparkle
- 8321 Planar Sphere +15 Sprightly Vonwacq, main HP% · HP 67, ATK 16, DEF% 9.1%, SPD 7 · Sparkle
- 4537 Link Rope +15 Forge of the Kalpagni Lantern, main Break Effect · DEF 40, HP% 4.3%, SPD 9, CRIT DMG 5.8% · Sparkle

**Relic verdict:** keep. Highest relic ceiling: Sacerdos' Relived Ordeal (4): MOC n1 +0.12 +- 0.15 SPD-, PF n2 +0.25 +- 0.18 SPD-, AS n3 +0.02 +- 0.03 SPD-

**Planar verdict:** keep. Highest planar ceiling: Lushaka, the Sunken Seas: MOC n1 +0.09 +- 0.04~, PF n2 -0.47 +- 0.18, AS n3 -0.01 +- 0.03

| relic option | MOC n1 | PF n2 | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Sacerdos' Relived Ordeal (2) + Diviner of Distant Reach (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.38 +- 0.02 SPD- | +0.18 +- 0.12 SPD- | -0.00 +- 0.00 SPD- | +0.00 | - | - |
| Sacerdos' Relived Ordeal (4) | +0.12 +- 0.15 SPD- | +0.25 +- 0.18 SPD- | +0.02 +- 0.03 SPD- | +0.00 | no (missing Body) | 304,883 (proxy only 0) at Path of Uncertainty |
| Eagle of Twilight Line (4) | +0.10 +- 0.01~ SPD- | -0.18 +- 0.15 SPD- | +0.04 +- 0.02 SPD- | +0.00 | no (missing Hands, Body) | 52,738 (proxy only 52,630) at Path of Gelid Wind |
| Guard of Wuthering Snow (4) | -0.38 +- 0.02 SPD- | +0.18 +- 0.12 SPD- | -0.00 +- 0.00 SPD- | +0.00 | no (missing Hands, Body, Feet) | 304,884 (proxy only 0) at Path of Providence |
| Genius of Brilliant Stars (4) | -0.38 +- 0.02 SPD- | +0.18 +- 0.12 SPD- | -0.00 +- 0.00 SPD- | +0.00 |  |  |
| Thief of Shooting Meteor (4) | -0.38 +- 0.02 SPD- | +0.18 +- 0.12 SPD- | -0.00 +- 0.00 SPD- | +0.00 |  |  |
| Longevous Disciple (4) | -0.38 +- 0.02 SPD- | +0.18 +- 0.12 SPD- | -0.00 +- 0.00 SPD- | +0.00 |  |  |
| The Ashblazing Grand Duke (4) | -0.38 +- 0.02 SPD- | +0.18 +- 0.12 SPD- | -0.00 +- 0.00 SPD- | +0.00 |  |  |
| Pioneer Diver of Dead Waters (4) | -0.38 +- 0.02 SPD- | +0.18 +- 0.12 SPD- | -0.00 +- 0.00 SPD- | +0.00 |  |  |
| The Wind-Soaring Valorous (4) | -0.38 +- 0.02 SPD- | +0.18 +- 0.12 SPD- | -0.00 +- 0.00 SPD- | +0.00 |  |  |
| Scholar Lost in Erudition (4) | -0.38 +- 0.02 SPD- | +0.18 +- 0.12 SPD- | -0.00 +- 0.00 SPD- | +0.00 |  |  |
(34 more options with lower totals in the JSON.)

| planar option | MOC n1 | PF n2 | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: no bonus | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | - | - |
| Lushaka, the Sunken Seas | +0.09 +- 0.04~ | -0.47 +- 0.18 | -0.01 +- 0.03 | +0.09 | no (missing Planar Sphere, Link Rope) | 4,761 (proxy only 4,287) at Famished Worker |
| Giant Tree of Rapt Brooding | +0.11 +- 0.06 | +0.03 +- 0.01~ | +0.00 +- 0.00 | +0.03 | no (missing Planar Sphere, Link Rope) | 30,829 (proxy only 0) at Unceasing Strife |
| Pan-Cosmic Commercial Enterprise | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | no (missing Planar Sphere, Link Rope) | 31,422 (proxy only 30,416) at Gentle Words |
| Inert Salsotto | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 |  |  |
| Rutilant Arena | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 |  |  |
| Arcadia of Woven Dreams | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 |  |  |
| Amphoreus, The Eternal Land | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 |  |  |
(8 more options with lower totals in the JSON.)


## Fu Xuan (MOC n1 archer_fuxuan)

Worn: relic Warrior Goddess of Sun and Thunder (4); planar Broken Keel (2)

- 16511 Head +15 Warrior Goddess of Sun and Thunder, main HP · DEF 21, HP% 8.2%, SPD 6, Effect RES 7.7% · Fu Xuan
- 26104 Hands +15 Warrior Goddess of Sun and Thunder, main ATK · HP% 12.5%, SPD 7, CRIT Rate 2.5%, HP 42 · Fu Xuan
- 13045 Body +15 Warrior Goddess of Sun and Thunder, main HP% · DEF% 8.6%, SPD 4, CRIT DMG 10.3%, Effect RES 8.6% · Fu Xuan
- 16520 Feet +15 Warrior Goddess of Sun and Thunder, main HP% · ATK% 6.9%, DEF% 15.6%, CRIT DMG 5.8%, SPD 4 · Fu Xuan
- 2334 Planar Sphere +15 Broken Keel, main HP% · ATK% 7.3%, DEF% 9.1%, SPD 4, Effect RES 8.2% · Fu Xuan
- 13738 Link Rope +15 Broken Keel, main Energy Regeneration Rate · HP 80, DEF 40, SPD 4, Effect Hit Rate 7.7% · Fu Xuan

**Relic verdict:** keep. Highest relic ceiling: Pioneer Diver of Dead Waters (4): MOC n1 -0.12 +- 0.12 SPD-

**Planar verdict:** keep. Highest planar ceiling: Lushaka, the Sunken Seas: MOC n1 -0.01 +- 0.01

| relic option | MOC n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Warrior Goddess of Sun and Thunder (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.12 +- 0.12 SPD- | +0.00 | - | - |
| Pioneer Diver of Dead Waters (4) | -0.12 +- 0.12 SPD- | +0.00 | no (missing Head, Hands, Body) | 131,309 (proxy only 377) at Path of Dreamdive |
| Genius of Brilliant Stars (2) probe | -0.12 +- 0.12 SPD- | +0.00 |  |  |
| Poet of Mourning Collapse (2) probe | -0.12 +- 0.12 SPD- | +0.00 |  |  |
| World-Remaking Deliverer (4) | -0.12 +- 0.12 SPD- | +0.00 | no (missing Head, Hands, Body, Feet) | 131,309 (proxy only 377) at Path of Hidden Salvation |
| Scholar Lost in Erudition (2) probe | -0.12 +- 0.12 SPD- | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | -0.12 +- 0.12 SPD- | +0.00 |  |  |
| Pioneer Diver of Dead Waters (2) probe | -0.12 +- 0.12 SPD- | +0.00 |  |  |
| The Wind-Soaring Valorous (4) | -0.12 +- 0.12 SPD- | +0.00 | no (missing Head, Hands, Body) | 131,309 (proxy only 362) at Path of Cavalier |
| Longevous Disciple (2) probe | -0.12 +- 0.12 SPD- | +0.00 |  |  |
| Wavestrider Captain (4) | -0.12 +- 0.12 SPD- | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Broken Keel (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.13 +- 0.11 | +0.00 | - | - |
| Lushaka, the Sunken Seas | -0.01 +- 0.01 | +0.00 | yes: +0.00 (-0.01 +- 0.01) | 104,279 (proxy only 0) at Famished Worker |
| Fleet of the Ageless | -0.11 +- 0.11 | +0.00 | no (missing Planar Sphere, Link Rope) | 104,279 (proxy only 1,834) at Untoppled Walls |
| Tengoku@Livestream | -0.13 +- 0.11 | +0.00 | no (missing Planar Sphere, Link Rope) | 104,279 (proxy only 1,834) at Within the West Wind |
| Bone Collection's Serene Demesne | -0.13 +- 0.11 | +0.00 |  |  |
| Inert Salsotto | -0.13 +- 0.11 | +0.00 |  |  |
| Rutilant Arena | -0.13 +- 0.11 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -0.13 +- 0.11 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | -0.13 +- 0.11 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Sparxie (MOC n2 elation, PF n3 elation)

Worn: relic Ever-Glorious Magical Girl (4); planar Tengoku@Livestream (2)

- 21401 Head +15 Ever-Glorious Magical Girl, main HP · HP% 12.0%, SPD 2, CRIT DMG 18.1%, Break Effect 10.3% · Sparxie
- 22500 Hands +15 Ever-Glorious Magical Girl, main ATK · DEF 38, ATK% 8.2%, SPD 7, CRIT Rate 5.8% · Sparxie
- 18977 Body +15 Ever-Glorious Magical Girl, main CRIT Rate · DEF 59, ATK% 7.3%, SPD 4, HP 33 · Sparxie
- 18689 Feet +15 Ever-Glorious Magical Girl, main SPD · ATK 61, DEF 35, CRIT DMG 11.6%, ATK% 3.8% · Sparxie
- 27111 Planar Sphere +15 Tengoku@Livestream, main ATK% · DEF% 15.1%, CRIT DMG 5.1%, Break Effect 11.0%, CRIT Rate 5.8% · Sparxie
- 25608 Link Rope +15 Tengoku@Livestream, main ATK% · HP 33, DEF% 14.5%, CRIT DMG 11.0%, CRIT Rate 6.1% · Sparxie

**Relic verdict:** keep. Highest relic ceiling: Pioneer Diver of Dead Waters (4): MOC n2 -0.02 +- 0.01, PF n3 -0.02 +- 0.03

**Planar verdict:** keep. Highest planar ceiling: Sigonia, the Unclaimed Desolation: MOC n2 -0.00 +- 0.00, PF n3 +0.01 +- 0.00~

| relic option | MOC n2 | PF n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Ever-Glorious Magical Girl (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.07 +- 0.04 | -0.07 +- 0.04 | +0.00 | - | - |
| Pioneer Diver of Dead Waters (4) | -0.02 +- 0.01 | -0.02 +- 0.03 | +0.00 | no (missing Head, Hands, Body) | 166,720 (proxy only 0) at Path of Dreamdive |
| Longevous Disciple (4) | -0.03 +- 0.01 | -0.03 +- 0.02 | +0.00 | no (missing Hands, Body, Feet) | 187,277 (proxy only 1,773) at Path of Elixir Seekers |
| Wavestrider Captain (4) | -0.03 +- 0.01 | -0.03 +- 0.07 | +0.00 | no (missing Hands, Body) | 187,239 (proxy only 0) at Path of Thundersurge |
| The Wind-Soaring Valorous (4) | -0.02 +- 0.01 | -0.05 +- 0.05 | +0.00 |  |  |
| Scholar Lost in Erudition (4) | -0.03 +- 0.01 | -0.05 +- 0.05 | +0.00 |  |  |
| World-Remaking Deliverer (4) | -0.03 +- 0.01 | -0.05 +- 0.05 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | -0.03 +- 0.01 | -0.05 +- 0.05 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | -0.03 +- 0.01 | -0.05 +- 0.05 | +0.00 |  |  |
| Genius of Brilliant Stars (4) | -0.02 +- 0.01 | -0.06 +- 0.05 | +0.00 |  |  |
| Wavestrider Captain (2) probe | -0.04 +- 0.01 | -0.04 +- 0.04 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n2 | PF n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Tengoku@Livestream (2) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.01 +- 0.01 | -0.01 +- 0.03 | +0.00 | - | - |
| Sigonia, the Unclaimed Desolation | -0.00 +- 0.00 | +0.01 +- 0.00~ | +0.01 | yes: +0.00 (-0.04 +- 0.01 / -0.01 +- 0.09) | 2,493 (proxy only 2,493) at To Sweet Dreams |
| Izumo Gensei and Takama Divine Realm | +0.00 +- 0.00~ | +0.01 +- 0.00~ | +0.01 | yes: +0.00 (-0.02 +- 0.01 / -0.01 +- 0.03) | owned (0 TP) |
| Punklorde Stage Zero | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | yes: +0.00 (-0.07 +- 0.04 / -0.07 +- 0.03) | 1,894 (proxy only 1,894) at Gilded Recollection |
| Bone Collection's Serene Demesne | -0.01 +- 0.01 | -0.01 +- 0.03 | +0.00 |  |  |
| Arcadia of Woven Dreams | -0.01 +- 0.01 | -0.01 +- 0.03 | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | -0.01 +- 0.01 | -0.01 +- 0.04 | +0.00 |  |  |
| Rutilant Arena | -0.02 +- 0.01 | -0.01 +- 0.03 | +0.00 |  |  |
| Inert Salsotto | -0.02 +- 0.01 | -0.01 +- 0.03 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Yao Guang (MOC n2 elation, PF n3 elation, AS n1 elation_emc)

Worn: relic Diviner of Distant Reach (4); planar Sprightly Vonwacq (2)

- 25265 Head +15 Diviner of Distant Reach, main HP · DEF 21, CRIT DMG 29.1%, Effect RES 3.8%, Break Effect 11.0% · Yao Guang
- 24113 Hands +15 Diviner of Distant Reach, main ATK · DEF 16, HP% 4.3%, SPD 11, Effect RES 7.7% · Yao Guang
- 25381 Body +15 Diviner of Distant Reach, main CRIT Rate · ATK 21, SPD 6, CRIT DMG 5.8%, Effect RES 11.2% · Yao Guang
- 17911 Feet +15 Diviner of Distant Reach, main SPD · HP 33, DEF 55, ATK% 3.4%, CRIT DMG 23.3% · Yao Guang
- 23653 Planar Sphere +15 Sprightly Vonwacq, main ATK% · DEF% 4.8%, Effect Hit Rate 3.4%, Break Effect 18.1%, SPD 7 · Yao Guang
- 23393 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · SPD 7, CRIT DMG 11.0%, Effect RES 8.2%, HP 38 · Yao Guang

**Relic verdict:** keep. Highest relic ceiling: Messenger Traversing Hackerspace (4): MOC n2 -0.03 +- 0.03, PF n3 -0.05 +- 0.04, AS n1 +0.03 +- 0.02

**Planar verdict:** keep. Highest planar ceiling: Broken Keel: MOC n2 +0.05 +- 0.09, PF n3 -0.01 +- 0.07, AS n1 +0.00 +- 0.02

| relic option | MOC n2 | PF n3 | AS n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Diviner of Distant Reach (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.16 +- 0.02 SPD- | -0.12 +- 0.02 SPD- | -0.02 +- 0.02 SPD- | +0.00 | - | - |
| Messenger Traversing Hackerspace (4) | -0.03 +- 0.03 | -0.05 +- 0.04 | +0.03 +- 0.02 | +0.00 | no (missing Hands, Body, Feet) | >=101,766 (proxy only 101,766) at Path of Elixir Seekers |
| Ever-Glorious Magical Girl (4) | -0.16 +- 0.02 SPD- | -0.08 +- 0.04 SPD- | +0.00 +- 0.00 SPD- | +0.00 | no (missing Hands, Body) | >=101,760 (proxy only 101,760) at Path of Possession |
| Thief of Shooting Meteor (4) | -0.16 +- 0.02 SPD- | -0.08 +- 0.04 SPD- | -0.02 +- 0.02 SPD- | +0.00 | no (missing Hands) | >=101,760 (proxy only 101,760) at Path of Jabbing Punch |
| Eagle of Twilight Line (4) | -0.16 +- 0.02 SPD- | -0.10 +- 0.02 SPD- | -0.00 +- 0.00 SPD- | +0.00 |  |  |
| Longevous Disciple (4) | -0.16 +- 0.02 SPD- | -0.08 +- 0.05 SPD- | -0.02 +- 0.02 SPD- | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | -0.16 +- 0.05 | -0.09 +- 0.06 | -0.02 +- 0.02 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (4) | -0.16 +- 0.05 | -0.09 +- 0.06 | -0.02 +- 0.02 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (4) | -0.16 +- 0.05 | -0.09 +- 0.06 | -0.02 +- 0.02 | +0.00 |  |  |
| Dreamlit Actor (4) | -0.16 +- 0.05 | -0.09 +- 0.06 | -0.02 +- 0.02 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | -0.16 +- 0.05 | -0.09 +- 0.06 | -0.02 +- 0.02 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n2 | PF n3 | AS n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.09 +- 0.10 | +0.00 +- 0.09 | -0.02 +- 0.01 | +0.00 | - | - |
| Broken Keel | +0.05 +- 0.09 | -0.01 +- 0.07 | +0.00 +- 0.02 | +0.00 | no (missing Planar Sphere, Link Rope) | 82,737 (proxy only 82,713) at Fruit of Evil |
| Punklorde Stage Zero | +0.00 +- 0.12 | -0.04 +- 0.07 | +0.00 +- 0.02 | +0.00 | no (missing Planar Sphere, Link Rope) | 82,737 (proxy only 82,713) at Gilded Recollection |
| Lushaka, the Sunken Seas | -0.09 +- 0.10 | +0.02 +- 0.12 | -0.02 +- 0.01 | +0.00 | no (missing Planar Sphere, Link Rope) | 132,671 (proxy only 57,502) at Famished Worker |
| Pan-Cosmic Commercial Enterprise | -0.09 +- 0.10 | +0.00 +- 0.09 | -0.02 +- 0.01 | +0.00 |  |  |
| Bone Collection's Serene Demesne | -0.09 +- 0.10 | +0.00 +- 0.09 | -0.02 +- 0.01 | +0.00 |  |  |
| Arcadia of Woven Dreams | -0.09 +- 0.10 | +0.00 +- 0.09 | -0.02 +- 0.01 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | -0.09 +- 0.10 | -0.04 +- 0.07 | -0.02 +- 0.01 | +0.00 |  |  |
| The Wondrous BananAmusement Park | -0.09 +- 0.10 | -0.03 +- 0.06 | -0.02 +- 0.01 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Pearl (MOC n2 elation, PF n3 elation, AS n1 elation_emc)

Worn: relic Dreamlit Actor (4); planar no bonus

- 29766 Head +15 Dreamlit Actor, main HP · DEF% 4.8%, SPD 4, CRIT Rate 6.1%, Break Effect 18.7% · Pearl
- 29611 Hands +15 Dreamlit Actor, main ATK · ATK% 10.3%, DEF% 5.4%, Break Effect 5.1%, SPD 6 · Pearl
- 29639 Body +15 Dreamlit Actor, main DEF% · HP 67, HP% 3.8%, SPD 6, Break Effect 19.4% · Pearl
- 29682 Feet +15 Dreamlit Actor, main SPD · HP 67, DEF% 10.8%, Effect RES 10.8%, Effect Hit Rate 3.8% · Pearl
- 23353 Planar Sphere +15 Sprightly Vonwacq, main DEF% · HP 71, DEF 40, SPD 5, Effect RES 11.2% · Pearl
- 14634 Link Rope +15 Broken Keel, main Energy Regeneration Rate · DEF% 18.3%, CRIT DMG 5.8%, Effect Hit Rate 4.3%, Effect RES 7.7% · Pearl

**Relic verdict:** keep. Highest relic ceiling: Warrior Goddess of Sun and Thunder (4): MOC n2 -0.05 +- 0.02, PF n3 -0.00 +- 0.03, AS n1 -0.05 +- 0.03

**Planar verdict:** re-equip owned Sprightly Vonwacq (+0.21 bars). Highest planar ceiling: Sprightly Vonwacq: MOC n2 +0.00 +- 0.00, PF n3 +0.17 +- 0.06~, AS n1 +0.00 +- 0.00

Owned pieces for Sprightly Vonwacq:
- MOC: 3279 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · DEF 42, ATK% 4.3%, Effect RES 7.3%, Break Effect 18.1% · Robin
- PF: 2112 Link Rope +15 Sprightly Vonwacq, main ATK% · HP% 11.2%, SPD 4, CRIT Rate 2.5%, CRIT DMG 12.9% · Serval
- AS: 24358 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · SPD 6, CRIT DMG 5.1%, Effect RES 12.0%, HP% 4.3% · unequipped

| relic option | MOC n2 | PF n3 | AS n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Dreamlit Actor (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.20 +- 0.04 SPD- | -0.05 +- 0.05 SPD- | -0.08 +- 0.03 SPD- | +0.00 | - | - |
| Warrior Goddess of Sun and Thunder (4) | -0.05 +- 0.02 | -0.00 +- 0.03 | -0.05 +- 0.03 | +0.00 | no (missing Head, Hands, Body) | 9,554 (proxy only 1,634) at Path of Thundersurge |
| Messenger Traversing Hackerspace (4) | -0.03 +- 0.02 | -0.07 +- 0.07 | -0.05 +- 0.03 | +0.00 | no (missing Hands, Body, Feet) | 79,597 (proxy only 0) at Path of Elixir Seekers |
| Eagle of Twilight Line (4) | -0.18 +- 0.03 SPD- | +0.07 +- 0.06 SPD- | -0.07 +- 0.03 SPD- | +0.00 | no (missing Hands, Body) | 9,554 (proxy only 0) at Path of Gelid Wind |
| Sacerdos' Relived Ordeal (4) | -0.10 +- 0.04 | -0.06 +- 0.04 | -0.07 +- 0.03 | +0.00 |  |  |
| Musketeer of Wild Wheat (4) | -0.15 +- 0.05 | -0.08 +- 0.03 | -0.07 +- 0.03 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | -0.15 +- 0.05 | -0.08 +- 0.03 | -0.07 +- 0.03 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | -0.15 +- 0.05 | -0.08 +- 0.03 | -0.07 +- 0.03 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | -0.15 +- 0.05 | -0.08 +- 0.03 | -0.07 +- 0.03 | +0.00 |  |  |
| Diviner of Distant Reach (2) probe | -0.15 +- 0.05 | -0.08 +- 0.03 | -0.07 +- 0.03 | +0.00 |  |  |
| Dreamlit Actor (2) probe | -0.15 +- 0.05 | -0.08 +- 0.03 | -0.07 +- 0.03 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n2 | PF n3 | AS n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: no bonus | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 | - | - |
| Sprightly Vonwacq | +0.00 +- 0.00 | +0.17 +- 0.06~ | +0.00 +- 0.00 | +0.17 | yes: +0.21 (-0.00 +- 0.00 / +0.21 +- 0.04* / +0.00 +- 0.00) | owned (0 TP) |
| Broken Keel | +0.03 +- 0.01~ | +0.07 +- 0.03~ | +0.02 +- 0.03 | +0.10 | no (missing Planar Sphere) | 5,975 (proxy only 3,640) at Fruit of Evil |
| Fleet of the Ageless | +0.00 +- 0.00~ | +0.01 +- 0.00~ | +0.00 +- 0.00 | +0.01 | no (missing Planar Sphere) | 5,975 (proxy only 3,640) at Untoppled Walls |
| Giant Tree of Rapt Brooding | +0.00 +- 0.00~ | +0.06 +- 0.04 | +0.00 +- 0.00 | +0.00 |  |  |
| Lushaka, the Sunken Seas | +0.00 +- 0.00~ | -0.00 +- 0.01 | +0.00 +- 0.00 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | +0.00 +- 0.00~ | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 |  |  |
| Inert Salsotto | +0.00 +- 0.00~ | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 |  |  |
| Rutilant Arena | +0.00 +- 0.00~ | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 |  |  |
(8 more options with lower totals in the JSON.)


## Silver Wolf LV.999 (MOC n2 elation, PF n3 elation, AS n1 elation_emc)

Worn: relic Ever-Glorious Magical Girl (4); planar Punklorde Stage Zero (2)

- 22548 Head +15 Ever-Glorious Magical Girl, main HP · HP% 6.9%, SPD 7, CRIT DMG 5.1%, DEF 40 · Silver Wolf LV.999
- 19296 Hands +15 Ever-Glorious Magical Girl, main ATK · ATK% 4.3%, CRIT Rate 11.6%, CRIT DMG 18.7%, Effect RES 3.8% · Silver Wolf LV.999
- 20426 Body +15 Ever-Glorious Magical Girl, main CRIT Rate · ATK% 7.7%, SPD 7, CRIT DMG 12.3%, Effect Hit Rate 7.7% · Silver Wolf LV.999
- 20427 Feet +15 Ever-Glorious Magical Girl, main SPD · DEF 16, CRIT Rate 5.5%, CRIT DMG 23.9%, Effect Hit Rate 7.3% · Silver Wolf LV.999
- 23301 Planar Sphere +15 Punklorde Stage Zero, main HP% · DEF 16, CRIT DMG 12.9%, Effect Hit Rate 3.8%, SPD 8 · Silver Wolf LV.999
- 20886 Link Rope +15 Punklorde Stage Zero, main DEF% · SPD 9, CRIT Rate 3.2%, Break Effect 11.0%, Effect RES 3.8% · Silver Wolf LV.999

**Relic verdict:** keep. Highest relic ceiling: Genius of Brilliant Stars (4): MOC n2 -0.07 +- 0.04, PF n3 -0.10 +- 0.03, AS n1 -0.05 +- 0.03

**Planar verdict:** keep. Highest planar ceiling: Tengoku@Livestream: MOC n2 -0.04 +- 0.01, PF n3 +0.04 +- 0.03, AS n1 -0.07 +- 0.03

| relic option | MOC n2 | PF n3 | AS n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Ever-Glorious Magical Girl (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.17 +- 0.05 | -0.17 +- 0.04 | -0.08 +- 0.03 | +0.00 | - | - |
| Genius of Brilliant Stars (4) | -0.07 +- 0.04 | -0.10 +- 0.03 | -0.05 +- 0.03 | +0.00 | no (missing Head, Body) | 373,699 (proxy only 314,274) at Path of Providence |
| Diviner of Distant Reach (4) | -0.12 +- 0.04 | -0.09 +- 0.03 | -0.07 +- 0.03 | +0.00 | no (missing Body) | 373,699 (proxy only 314,274) at Path of Possession |
| The Wind-Soaring Valorous (4) | -0.14 +- 0.05 | -0.14 +- 0.03 | -0.08 +- 0.03 | +0.00 | no (missing Head, Body, Feet) | 373,699 (proxy only 314,275) at Path of Cavalier |
| Longevous Disciple (4) | -0.15 +- 0.05 | -0.13 +- 0.03 | -0.08 +- 0.03 | +0.00 |  |  |
| Scholar Lost in Erudition (4) | -0.14 +- 0.05 | -0.14 +- 0.03 | -0.08 +- 0.03 | +0.00 |  |  |
| World-Remaking Deliverer (4) | -0.14 +- 0.05 | -0.14 +- 0.03 | -0.08 +- 0.03 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | -0.14 +- 0.05 | -0.14 +- 0.03 | -0.08 +- 0.03 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | -0.14 +- 0.05 | -0.14 +- 0.03 | -0.08 +- 0.03 | +0.00 |  |  |
| Wavestrider Captain (4) | -0.14 +- 0.05 | -0.14 +- 0.03 | -0.08 +- 0.03 | +0.00 |  |  |
| Wavestrider Captain (2) probe | -0.14 +- 0.05 | -0.14 +- 0.03 | -0.08 +- 0.03 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n2 | PF n3 | AS n1 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Punklorde Stage Zero (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.16 +- 0.05 | -0.08 +- 0.02 | -0.07 +- 0.03 | +0.00 | - | - |
| Tengoku@Livestream | -0.04 +- 0.01 | +0.04 +- 0.03 | -0.07 +- 0.03 | +0.00 | no (missing Planar Sphere, Link Rope) | 48,539 (proxy only 18,071) at Within the West Wind |
| Sigonia, the Unclaimed Desolation | -0.05 +- 0.02 | +0.01 +- 0.05 | -0.07 +- 0.03 | +0.00 | no (missing Planar Sphere, Link Rope) | 48,539 (proxy only 18,071) at To Sweet Dreams |
| Izumo Gensei and Takama Divine Realm | -0.09 +- 0.04 | -0.03 +- 0.05 | -0.05 +- 0.03 | +0.00 | no (missing Planar Sphere, Link Rope) | 48,539 (proxy only 12,579) at To Sweet Dreams |
| Sprightly Vonwacq | -0.16 +- 0.05 | -0.08 +- 0.02 | -0.00 +- 0.00 | +0.00 |  |  |
| Giant Tree of Rapt Brooding | -0.11 +- 0.05 | -0.08 +- 0.02 | -0.07 +- 0.03 | +0.00 |  |  |
| Rutilant Arena | -0.14 +- 0.04 | -0.07 +- 0.05 | -0.07 +- 0.03 | +0.00 |  |  |
| Inert Salsotto | -0.14 +- 0.04 | -0.07 +- 0.05 | -0.07 +- 0.03 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -0.14 +- 0.04 | -0.07 +- 0.05 | -0.07 +- 0.03 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## The Herta (MOC n3 herta_anaxa, PF n1 herta_herta_dhpt, AS n2 herta_anaxa)

Worn: relic Scholar Lost in Erudition (4); planar Izumo Gensei and Takama Divine Realm (2)

- 11649 Head +15 Scholar Lost in Erudition, main HP · HP% 7.7%, ATK% 12.5%, CRIT Rate 2.5%, CRIT DMG 11.6% · The Herta
- 5364 Hands +15 Scholar Lost in Erudition, main ATK · HP 42, ATK% 3.8%, CRIT Rate 8.7%, CRIT DMG 18.1% · The Herta
- 16089 Body +15 Scholar Lost in Erudition, main CRIT Rate · HP% 7.3%, ATK% 12.0%, DEF% 5.4%, CRIT DMG 18.1% · The Herta
- 16004 Feet +15 Scholar Lost in Erudition, main ATK% · HP 42, ATK 38, CRIT Rate 8.7%, CRIT DMG 11.6% · The Herta
- 7269 Planar Sphere +15 Izumo Gensei and Takama Divine Realm, main Ice DMG Boost · ATK 19, CRIT Rate 5.8%, CRIT DMG 23.3%, Effect RES 3.8% · The Herta
- 8198 Link Rope +15 Izumo Gensei and Takama Divine Realm, main ATK% · CRIT Rate 2.5%, CRIT DMG 16.8%, Effect Hit Rate 7.7%, Effect RES 7.7% · The Herta

**Relic verdict:** keep. Highest relic ceiling: Longevous Disciple (4): MOC n3 not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build), PF n1 +0.08 +- 0.05, AS n2 -0.10 +- 0.04

**Planar verdict:** keep. Highest planar ceiling: Rutilant Arena: MOC n3 not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build), PF n1 +0.04 +- 0.05, AS n2 -0.04 +- 0.03

| relic option | MOC n3 | PF n1 | AS n2 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Scholar Lost in Erudition (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.05 +- 0.05 | -0.14 +- 0.02 | +0.00 | - | - |
| Longevous Disciple (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.08 +- 0.05 | -0.10 +- 0.04 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) / -0.33 +- 0.04 / -0.37 +- 0.04) | 905 (proxy only 905) at Path of Elixir Seekers |
| The Wind-Soaring Valorous (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.09 +- 0.06 | -0.12 +- 0.03 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) / -0.23 +- 0.05 / -0.17 +- 0.01) | 905 (proxy only 905) at Path of Cavalier |
| Genius of Brilliant Stars (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.06 | -0.08 +- 0.03 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) / -0.29 +- 0.04 / -0.20 +- 0.01) | 821 (proxy only 821) at Path of Providence |
| Pioneer Diver of Dead Waters (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.04 +- 0.09 | -0.05 +- 0.03 | +0.00 |  |  |
| Wavestrider Captain (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.02 +- 0.06 | -0.11 +- 0.04 | +0.00 |  |  |
| Ever-Glorious Magical Girl (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.02 +- 0.06 | -0.14 +- 0.03 | +0.00 |  |  |
| Wavestrider Captain (2) probe | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.02 +- 0.06 | -0.14 +- 0.03 | +0.00 |  |  |
| Ever-Glorious Magical Girl (2) probe | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.02 +- 0.06 | -0.14 +- 0.03 | +0.00 |  |  |
| World-Remaking Deliverer (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.03 +- 0.08 | -0.12 +- 0.04 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.03 +- 0.08 | -0.12 +- 0.04 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n3 | PF n1 | AS n2 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Izumo Gensei and Takama Divine Realm (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.04 +- 0.08 | -0.17 +- 0.02 | +0.00 | - | - |
| Rutilant Arena | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.05 | -0.04 +- 0.03 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) / -0.31 +- 0.04 / -0.24 +- 0.02) | 367 (proxy only 367) at Fruit of Evil |
| Amphoreus, The Eternal Land | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.01 +- 0.05 | -0.08 +- 0.04 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) / -0.19 +- 0.04 / -0.22 +- 0.01) | 307 (proxy only 307) at Within the West Wind |
| Sigonia, the Unclaimed Desolation | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.07 | -0.12 +- 0.04 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) / -0.18 +- 0.07 / -0.17 +- 0.01) | owned (0 TP) |
| The Wondrous BananAmusement Park | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.00 +- 0.05 | -0.12 +- 0.04 | +0.00 |  |  |
| Tengoku@Livestream | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.00 +- 0.05 | -0.12 +- 0.04 | +0.00 |  |  |
| Inert Salsotto | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.06 +- 0.05 | -0.08 +- 0.04 | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.03 +- 0.09 | -0.14 +- 0.03 | +0.00 |  |  |
| Arcadia of Woven Dreams | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.04 +- 0.08 | -0.14 +- 0.03 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Anaxa (MOC n3 herta_anaxa, AS n2 herta_anaxa)

Worn: relic Eagle of Twilight Line (4); planar Izumo Gensei and Takama Divine Realm (2)

- 6192 Head +15 Eagle of Twilight Line, main HP · SPD 6, CRIT Rate 5.8%, Effect RES 8.2%, Break Effect 5.8% · Anaxa
- 14577 Hands +15 Eagle of Twilight Line, main ATK · ATK% 11.6%, DEF% 4.3%, Effect RES 3.4%, SPD 7 · Anaxa
- 22875 Body +15 Eagle of Twilight Line, main CRIT Rate · CRIT DMG 18.1%, Effect RES 8.2%, Break Effect 5.1%, ATK 40 · Anaxa
- 8307 Feet +15 Eagle of Twilight Line, main SPD · HP 33, DEF% 4.8%, CRIT Rate 8.4%, Break Effect 16.8% · Anaxa
- 6008 Planar Sphere +15 Izumo Gensei and Takama Divine Realm, main Wind DMG Boost · ATK 21, SPD 4, CRIT DMG 22.0%, Effect Hit Rate 4.3% · Anaxa
- 5993 Link Rope +15 Izumo Gensei and Takama Divine Realm, main Energy Regeneration Rate · HP% 7.7%, SPD 6, CRIT Rate 5.8%, CRIT DMG 6.4% · Anaxa

**Relic verdict:** keep. Highest relic ceiling: Genius of Brilliant Stars (4): MOC n3 not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build), AS n2 +0.04 +- 0.01~

**Planar verdict:** keep. Highest planar ceiling: Lushaka, the Sunken Seas: MOC n3 not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build), AS n2 +0.03 +- 0.01~

| relic option | MOC n3 | AS n2 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Eagle of Twilight Line (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.01~ | +0.04 | - | - |
| Genius of Brilliant Stars (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.01~ | +0.04 | no (missing Head, Hands) | 6,888 (proxy only 5,040) at Path of Providence |
| Thief of Shooting Meteor (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.01~ | +0.04 | no (missing Head, Hands) | 6,888 (proxy only 5,040) at Path of Jabbing Punch |
| The Ashblazing Grand Duke (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.01~ | +0.04 | no (missing Head, Hands, Feet) | 7,079 (proxy only 5,294) at Path of Darkness |
| Pioneer Diver of Dead Waters (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.01~ | +0.04 |  |  |
| Watchmaker, Master of Dream Machinations (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.01~ | +0.04 |  |  |
| The Wind-Soaring Valorous (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.01~ | +0.04 |  |  |
| Scholar Lost in Erudition (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.01~ | +0.04 |  |  |
| Hero of Triumphant Song (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.01~ | +0.04 |  |  |
| Wavestrider Captain (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.01~ | +0.04 |  |  |
| World-Remaking Deliverer (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.01~ | +0.04 |  |  |
(36 more options with lower totals in the JSON.)

| planar option | MOC n3 | AS n2 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Izumo Gensei and Takama Divine Realm (2) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.03 +- 0.03 | +0.00 | - | - |
| Lushaka, the Sunken Seas | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.03 +- 0.01~ | +0.03 | no (missing Link Rope) | 51,655 (proxy only 46,176) at Famished Worker |
| Fleet of the Ageless | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.01 +- 0.01 | +0.00 | no (missing Planar Sphere, Link Rope) | 51,667 (proxy only 46,185) at Untoppled Walls |
| Rutilant Arena | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.01 +- 0.01 | +0.00 | no (missing Planar Sphere, Link Rope) | 6,370 (proxy only 942) at Fruit of Evil |
| Sprightly Vonwacq | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.01 +- 0.01 | +0.00 |  |  |
| Inert Salsotto | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.03 +- 0.02 | +0.00 |  |  |
| Amphoreus, The Eternal Land | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.03 +- 0.02 | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.03 +- 0.03 | +0.00 |  |  |
| Broken Keel | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.03 +- 0.03 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Tribbie (MOC n3 herta_anaxa, PF n1 herta_herta_dhpt, AS n2 herta_anaxa)

Worn: relic Poet of Mourning Collapse (4); planar Bone Collection's Serene Demesne (2)

- 15833 Head +15 Poet of Mourning Collapse, main HP · HP% 11.6%, CRIT Rate 6.4%, CRIT DMG 11.6%, Effect Hit Rate 7.7% · Tribbie
- 15558 Hands +15 Poet of Mourning Collapse, main ATK · CRIT Rate 9.3%, CRIT DMG 6.4%, Effect Hit Rate 12.0%, Effect RES 3.4% · Tribbie
- 15818 Body +15 Poet of Mourning Collapse, main CRIT Rate · HP% 7.7%, ATK% 8.6%, DEF% 10.2%, CRIT DMG 17.4% · Tribbie
- 9170 Feet +15 Poet of Mourning Collapse, main HP% · ATK 71, DEF 16, CRIT Rate 3.2%, CRIT DMG 10.3% · Tribbie
- 16614 Planar Sphere +15 Bone Collection's Serene Demesne, main HP% · ATK 16, DEF 38, CRIT DMG 18.1%, Effect Hit Rate 6.9% · Tribbie
- 6675 Link Rope +15 Bone Collection's Serene Demesne, main Energy Regeneration Rate · ATK 57, DEF 55, HP% 4.3%, CRIT DMG 12.9% · Tribbie

**Relic verdict:** keep. Highest relic ceiling: Longevous Disciple (4): MOC n3 not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build), PF n1 -0.01 +- 0.05, AS n2 -0.06 +- 0.01

**Planar verdict:** keep. Highest planar ceiling: Sigonia, the Unclaimed Desolation: MOC n3 not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build), PF n1 +0.04 +- 0.04, AS n2 -0.04 +- 0.03

| relic option | MOC n3 | PF n1 | AS n2 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Poet of Mourning Collapse (4) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.06 +- 0.04 | -0.07 +- 0.01 | +0.00 | - | - |
| Longevous Disciple (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.01 +- 0.05 | -0.06 +- 0.01 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) / -0.18 +- 0.06 / -0.13 +- 0.02) | 7,996 (proxy only 7,996) at Path of Elixir Seekers |
| Longevous Disciple (2) probe | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.03 +- 0.06 | -0.07 +- 0.01 | +0.00 |  |  |
| Wavestrider Captain (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.06 +- 0.04 | -0.04 +- 0.04 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) / -0.31 +- 0.06 / -0.24 +- 0.09) | 7,996 (proxy only 7,996) at Path of Thundersurge |
| Ever-Glorious Magical Girl (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.06 +- 0.04 | -0.04 +- 0.04 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) / -0.28 +- 0.08 / -0.21 +- 0.02) | 7,991 (proxy only 7,991) at Path of Possession |
| Wavestrider Captain (2) probe | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.06 +- 0.04 | -0.04 +- 0.04 | +0.00 |  |  |
| Ever-Glorious Magical Girl (2) probe | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.06 +- 0.04 | -0.04 +- 0.04 | +0.00 |  |  |
| Genius of Brilliant Stars (2) probe | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.07 +- 0.04 | -0.04 +- 0.04 | +0.00 |  |  |
| Poet of Mourning Collapse (2) probe | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.07 +- 0.04 | -0.04 +- 0.04 | +0.00 |  |  |
| Thief of Shooting Meteor (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.06 +- 0.04 | -0.06 +- 0.01 | +0.00 |  |  |
| Genius of Brilliant Stars (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.06 +- 0.04 | -0.07 +- 0.01 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n3 | PF n1 | AS n2 | total | owned | TP to farm |
|---|---|---|---|---|---|---|
| current: Bone Collection's Serene Demesne (2) | 0 | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.01 +- 0.04 | -0.04 +- 0.03 | +0.00 | - | - |
| Sigonia, the Unclaimed Desolation | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.04 | -0.04 +- 0.03 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) / -0.10 +- 0.05 / -0.06 +- 0.01) | 3,063 (proxy only 3,063) at To Sweet Dreams |
| Fleet of the Ageless | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.03 +- 0.07 | -0.04 +- 0.03 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) / -0.12 +- 0.06 / -0.06 +- 0.01) | 3,063 (proxy only 3,063) at Untoppled Walls |
| The Wondrous BananAmusement Park | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.03 +- 0.07 | -0.04 +- 0.03 | +0.00 | yes: +0.00 (not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) / -0.18 +- 0.06 / -0.08 +- 0.01) | 3,063 (proxy only 3,063) at Famished Worker |
| Tengoku@Livestream | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.03 +- 0.07 | -0.04 +- 0.03 | +0.00 |  |  |
| Lushaka, the Sunken Seas | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.00 +- 0.07 | -0.02 +- 0.02 | +0.00 |  |  |
| Inert Salsotto | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.01 +- 0.03 | -0.04 +- 0.03 | +0.00 |  |  |
| Sprightly Vonwacq | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.02 +- 0.03 | -0.06 +- 0.02 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.01 +- 0.04 | -0.04 +- 0.03 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Hyacine (MOC n3 herta_anaxa, AS n2 herta_anaxa)

Worn: relic Warrior Goddess of Sun and Thunder (4); planar Giant Tree of Rapt Brooding (2)

- 13235 Head +15 Warrior Goddess of Sun and Thunder, main HP · HP% 4.3%, DEF% 5.4%, SPD 9, CRIT Rate 9.0% · Hyacine
- 16447 Hands +15 Warrior Goddess of Sun and Thunder, main ATK · HP 71, ATK% 4.3%, SPD 2, CRIT DMG 22.0% · Hyacine
- 16467 Body +15 Warrior Goddess of Sun and Thunder, main Outgoing Healing Boost · HP 114, CRIT DMG 11.0%, Break Effect 11.6%, HP% 3.4% · Hyacine
- 25752 Feet +0 Warrior Goddess of Sun and Thunder, main SPD · HP 38, HP% 4.3%, DEF% 4.3%, CRIT DMG 5.8% · Hyacine
- 19606 Planar Sphere +15 Giant Tree of Rapt Brooding, main HP% · DEF 19, CRIT DMG 23.9%, Effect Hit Rate 7.3%, HP 42 · Hyacine
- 7871 Link Rope +15 Giant Tree of Rapt Brooding, main Energy Regeneration Rate · SPD 9, Effect RES 3.8%, Break Effect 11.6%, ATK% 3.8% · Hyacine

**Relic verdict:** keep. Highest relic ceiling: Messenger Traversing Hackerspace (4): MOC n3 not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build), AS n2 +0.03 +- 0.01~

**Planar verdict:** keep. Highest planar ceiling: Fleet of the Ageless: MOC n3 not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build), AS n2 +0.04 +- 0.01~ SPD-

| relic option | MOC n3 | AS n2 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Warrior Goddess of Sun and Thunder (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.14 +- 0.01 SPD- | +0.00 | - | - |
| Messenger Traversing Hackerspace (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.03 +- 0.01~ | +0.03 | no (missing Head, Feet) | 76,443 (proxy only 76,443) at Path of Elixir Seekers |
| Hero of Triumphant Song (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.05 +- 0.04 SPD- | +0.00 | no (missing Head) | 101,904 (proxy only 699) at Path of Aria |
| World-Remaking Deliverer (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.10 +- 0.03 SPD- | +0.00 | no (missing Head, Feet) | 101,904 (proxy only 729) at Path of Hidden Salvation |
| Musketeer of Wild Wheat (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.13 +- 0.02 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.13 +- 0.02 | +0.00 |  |  |
| Diviner of Distant Reach (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.13 +- 0.02 | +0.00 |  |  |
| Dreamlit Actor (4) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.13 +- 0.02 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.13 +- 0.02 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.13 +- 0.02 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.13 +- 0.02 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | MOC n3 | AS n2 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Giant Tree of Rapt Brooding (2) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.01 +- 0.03 SPD- | +0.00 | - | - |
| Fleet of the Ageless | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.04 +- 0.01~ SPD- | +0.00 | no (missing Link Rope) | 761,905 (proxy only 761,905) at Untoppled Walls |
| Broken Keel | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.03 +- 0.01~ SPD- | +0.00 | no (missing Link Rope) | 761,905 (proxy only 761,905) at Fruit of Evil |
| Bone Collection's Serene Demesne | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | +0.00 +- 0.03 SPD- | +0.00 | no (missing Link Rope) | 761,905 (proxy only 761,905) at Unceasing Strife |
| The Wondrous BananAmusement Park | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | refused (The Wondrous BananAmusement Park on hyacine (1409): NOT MODE) | +0.00 |  |  |
| Amphoreus, The Eternal Land | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.01 +- 0.02 SPD- | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.01 +- 0.03 SPD- | +0.00 |  |  |
| Inert Salsotto | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.01 +- 0.03 SPD- | +0.00 |  |  |
| Rutilant Arena | not allowed (not valued: MOC n3 herta_anaxa (The Herta, Anaxa, Tribbie, Hyacine): 1 allies downed at enemy HP x1 on this build) | -0.01 +- 0.03 SPD- | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Herta (PF n1 herta_herta_dhpt)

Worn: relic The Ashblazing Grand Duke (4); planar Sigonia, the Unclaimed Desolation (2)

- 5468 Head +15 The Ashblazing Grand Duke, main HP · HP% 3.8%, CRIT Rate 8.4%, CRIT DMG 12.9%, Effect Hit Rate 8.2% · Herta
- 2756 Hands +15 The Ashblazing Grand Duke, main ATK · DEF 19, ATK% 3.8%, CRIT Rate 14.9%, Effect Hit Rate 3.4% · Herta
- 3827 Body +15 The Ashblazing Grand Duke, main CRIT Rate · ATK% 12.5%, DEF% 15.1%, SPD 2, Break Effect 12.9% · Herta
- 5623 Feet +15 The Ashblazing Grand Duke, main ATK% · HP 38, SPD 4, CRIT Rate 12.3%, Effect Hit Rate 3.4% · Herta
- 5759 Planar Sphere +15 Sigonia, the Unclaimed Desolation, main ATK% · HP 110, DEF 21, CRIT Rate 6.1%, CRIT DMG 11.0% · Herta
- 4192 Link Rope +15 Sigonia, the Unclaimed Desolation, main ATK% · HP% 3.4%, SPD 2, CRIT DMG 22.6%, Effect RES 8.6% · Herta

**Relic verdict:** keep. Highest relic ceiling: Messenger Traversing Hackerspace (4): PF n1 +0.07 +- 0.08

**Planar verdict:** keep. Highest planar ceiling: Giant Tree of Rapt Brooding: PF n1 +0.09 +- 0.05

| relic option | PF n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: The Ashblazing Grand Duke (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.01 +- 0.09 | +0.00 | - | - |
| Messenger Traversing Hackerspace (4) | +0.07 +- 0.08 | +0.00 | no (missing Body, Feet) | 1,577 (proxy only 460) at Path of Elixir Seekers |
| Sacerdos' Relived Ordeal (4) | +0.07 +- 0.08 | +0.00 | yes: +0.00 (-0.05 +- 0.04) | owned (0 TP) |
| Warrior Goddess of Sun and Thunder (4) | +0.07 +- 0.08 | +0.00 | yes: +0.00 (-0.00 +- 0.07) | owned (0 TP) |
| Diviner of Distant Reach (4) | +0.07 +- 0.08 | +0.00 |  |  |
| Dreamlit Actor (4) | +0.07 +- 0.08 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | +0.07 +- 0.08 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | +0.07 +- 0.08 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | +0.07 +- 0.08 | +0.00 |  |  |
| Diviner of Distant Reach (2) probe | +0.07 +- 0.08 | +0.00 |  |  |
| Dreamlit Actor (2) probe | +0.07 +- 0.08 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | PF n1 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sigonia, the Unclaimed Desolation (2) | 0 | 0 | worn | - |
| no bonus (reference) | +0.02 +- 0.06 | +0.00 | - | - |
| Giant Tree of Rapt Brooding | +0.09 +- 0.05 | +0.00 | yes: +0.00 (-0.04 +- 0.09) | owned (0 TP) |
| Sprightly Vonwacq | +0.07 +- 0.06 | +0.00 | yes: +0.00 (-0.04 +- 0.03) | owned (0 TP) |
| Rutilant Arena | +0.04 +- 0.05 | +0.00 | yes: +0.00 (-0.07 +- 0.06) | owned (0 TP) |
| Lushaka, the Sunken Seas | +0.04 +- 0.06 | +0.00 |  |  |
| Broken Keel | +0.02 +- 0.06 | +0.00 |  |  |
| Arcadia of Woven Dreams | +0.02 +- 0.06 | +0.00 |  |  |
| Punklorde Stage Zero | +0.02 +- 0.06 | +0.00 |  |  |
| Fleet of the Ageless | +0.02 +- 0.07 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Dan Heng • Permansor Terrae (PF n1 herta_herta_dhpt, AS n3 phainon_dhpt_sunday_sparkle)

Worn: relic Self-Enshrouded Recluse (4); planar Lushaka, the Sunken Seas (2)

- 11591 Head +15 Self-Enshrouded Recluse, main HP · ATK 16, ATK% 19.8%, DEF% 4.3%, CRIT Rate 2.9% · Dan Heng • Permansor Terrae
- 11574 Hands +15 Self-Enshrouded Recluse, main ATK · ATK% 8.6%, SPD 4, CRIT Rate 5.5%, Effect Hit Rate 7.7% · Dan Heng • Permansor Terrae
- 11587 Body +15 Self-Enshrouded Recluse, main ATK% · ATK 38, DEF% 4.8%, SPD 4, Effect RES 11.2% · Dan Heng • Permansor Terrae
- 11974 Feet +15 Self-Enshrouded Recluse, main SPD · ATK 38, DEF 52, HP% 4.3%, ATK% 12.0% · Dan Heng • Permansor Terrae
- 10697 Planar Sphere +15 Lushaka, the Sunken Seas, main ATK% · HP% 3.8%, SPD 7, CRIT Rate 5.8%, Effect Hit Rate 8.6% · Dan Heng • Permansor Terrae
- 9891 Link Rope +15 Lushaka, the Sunken Seas, main ATK% · HP 71, SPD 10, Effect RES 7.3%, Break Effect 5.1% · Dan Heng • Permansor Terrae

**Relic verdict:** keep. Highest relic ceiling: Messenger Traversing Hackerspace (4): PF n1 +0.04 +- 0.06, AS n3 -0.05 +- 0.05

**Planar verdict:** keep. Highest planar ceiling: Fleet of the Ageless: PF n1 +0.02 +- 0.06, AS n3 -0.03 +- 0.05

| relic option | PF n1 | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Self-Enshrouded Recluse (4) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.03 +- 0.07 | -0.05 +- 0.05 | +0.00 | - | - |
| Messenger Traversing Hackerspace (4) | +0.04 +- 0.06 | -0.05 +- 0.05 | +0.00 | no (missing Hands, Body, Feet) | 2,690 (proxy only 389) at Path of Elixir Seekers |
| Sacerdos' Relived Ordeal (4) | +0.04 +- 0.06 | -0.05 +- 0.05 | +0.00 | no (missing Body) | owned (0 TP) |
| Warrior Goddess of Sun and Thunder (4) | +0.04 +- 0.06 | -0.05 +- 0.05 | +0.00 | yes: +0.00 (-0.01 +- 0.04 / -0.08 +- 0.04) | owned (0 TP) |
| Dreamlit Actor (4) | +0.04 +- 0.06 | -0.05 +- 0.05 | +0.00 |  |  |
| Messenger Traversing Hackerspace (2) probe | +0.04 +- 0.06 | -0.05 +- 0.05 | +0.00 |  |  |
| Sacerdos' Relived Ordeal (2) probe | +0.04 +- 0.06 | -0.05 +- 0.05 | +0.00 |  |  |
| Warrior Goddess of Sun and Thunder (2) probe | +0.04 +- 0.06 | -0.05 +- 0.05 | +0.00 |  |  |
| Diviner of Distant Reach (2) probe | +0.04 +- 0.06 | -0.05 +- 0.05 | +0.00 |  |  |
| Dreamlit Actor (2) probe | +0.04 +- 0.06 | -0.05 +- 0.05 | +0.00 |  |  |
| Thief of Shooting Meteor (4) | -0.02 +- 0.04 | +0.01 +- 0.04 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | PF n1 | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|---|
| current: Lushaka, the Sunken Seas (2) | 0 | 0 | 0 | worn | - |
| no bonus (reference) | -0.05 +- 0.09 | -0.07 +- 0.03 | +0.00 | - | - |
| Fleet of the Ageless | +0.02 +- 0.06 | -0.03 +- 0.05 | +0.00 | no (missing Planar Sphere, Link Rope) | 75,744 (proxy only 0) at Untoppled Walls |
| Giant Tree of Rapt Brooding | -0.01 +- 0.04 | -0.07 +- 0.03 | +0.00 | no (missing Planar Sphere, Link Rope) | 75,744 (proxy only 155) at Unceasing Strife |
| Broken Keel | -0.05 +- 0.09 | -0.07 +- 0.03 | +0.00 | no (missing Planar Sphere, Link Rope) | 75,744 (proxy only 0) at Fruit of Evil |
| Arcadia of Woven Dreams | -0.05 +- 0.09 | -0.07 +- 0.03 | +0.00 |  |  |
| Punklorde Stage Zero | -0.05 +- 0.09 | -0.07 +- 0.03 | +0.00 |  |  |
| Bone Collection's Serene Demesne | -0.06 +- 0.04 | -0.07 +- 0.03 | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | -0.08 +- 0.07 | -0.07 +- 0.03 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | -0.08 +- 0.07 | -0.07 +- 0.03 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Robin (PF n2 archer_robin)

Worn: relic The Wind-Soaring Valorous (2) + Musketeer of Wild Wheat (2); planar Sprightly Vonwacq (2)

- 8371 Head +15 The Wind-Soaring Valorous, main HP · HP% 6.9%, ATK% 11.6%, SPD 5, CRIT DMG 6.4% · Robin
- 2193 Hands +15 Musketeer of Wild Wheat, main ATK · HP 80, DEF 55, ATK% 3.8%, SPD 4 · Robin
- 4925 Body +15 Musketeer of Wild Wheat, main ATK% · ATK 19, DEF% 18.9%, SPD 6, Break Effect 5.1% · Robin
- 6021 Feet +15 The Wind-Soaring Valorous, main ATK% · HP% 11.2%, DEF% 9.7%, SPD 2, Effect Hit Rate 12.0% · Robin
- 2054 Planar Sphere +15 Sprightly Vonwacq, main ATK% · HP 135, ATK 19, HP% 3.8%, Effect RES 7.3% · Robin
- 3279 Link Rope +15 Sprightly Vonwacq, main Energy Regeneration Rate · DEF 42, ATK% 4.3%, Effect RES 7.3%, Break Effect 18.1% · Robin

**Relic verdict:** keep. Highest relic ceiling: Wavestrider Captain (4): PF n2 +0.05 +- 0.04

**Planar verdict:** keep. Highest planar ceiling: Fleet of the Ageless: PF n2 -0.03 +- 0.17

| relic option | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: The Wind-Soaring Valorous (2) + Musketeer of Wild Wheat (2) | 0 | 0 | worn | - |
| no bonus (reference) | +0.03 +- 0.04 | +0.00 | - | - |
| Wavestrider Captain (4) | +0.05 +- 0.04 | +0.00 | no (missing Head, Hands, Body) | 5,257 (proxy only 2,717) at Path of Thundersurge |
| Genius of Brilliant Stars (4) | +0.03 +- 0.04 | +0.00 | no (missing Head, Hands, Body) | 5,257 (proxy only 2,449) at Path of Providence |
| Pioneer Diver of Dead Waters (4) | +0.03 +- 0.04 | +0.00 | no (missing Head, Hands, Body) | 5,257 (proxy only 2,717) at Path of Dreamdive |
| Pioneer Diver of Dead Waters (2) probe | +0.03 +- 0.04 | +0.00 |  |  |
| Guard of Wuthering Snow (4) | +0.03 +- 0.04 | +0.00 |  |  |
| Eagle of Twilight Line (4) | +0.03 +- 0.04 | +0.00 |  |  |
| Thief of Shooting Meteor (4) | +0.03 +- 0.04 | +0.00 |  |  |
| Longevous Disciple (4) | +0.03 +- 0.04 | +0.00 |  |  |
| Messenger Traversing Hackerspace (4) | +0.03 +- 0.04 | +0.00 |  |  |
| The Ashblazing Grand Duke (4) | +0.03 +- 0.04 | +0.00 |  |  |
(34 more options with lower totals in the JSON.)

| planar option | PF n2 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sprightly Vonwacq (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.14 +- 0.19 | +0.00 | - | - |
| Fleet of the Ageless | -0.03 +- 0.17 | +0.00 | yes: +0.00 (-1.02 +- 0.14) | 2,146 (proxy only 2,146) at Untoppled Walls |
| Lushaka, the Sunken Seas | -0.07 +- 0.19 | +0.00 | yes: +0.00 (-0.23 +- 0.22) | owned (0 TP) |
| Izumo Gensei and Takama Divine Realm | -0.13 +- 0.19 | +0.00 | yes: +0.00 (-0.23 +- 0.20) | owned (0 TP) |
| Pan-Cosmic Commercial Enterprise | -0.14 +- 0.19 | +0.00 |  |  |
| Inert Salsotto | -0.14 +- 0.19 | +0.00 |  |  |
| Rutilant Arena | -0.14 +- 0.19 | +0.00 |  |  |
| Broken Keel | -0.14 +- 0.19 | +0.00 |  |  |
| Sigonia, the Unclaimed Desolation | -0.14 +- 0.19 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Phainon (AS n3 phainon_dhpt_sunday_sparkle)

Worn: relic Wavestrider Captain (4); planar Arcadia of Woven Dreams (2)

- 13234 Head +15 Wavestrider Captain, main HP · DEF 21, SPD 2, CRIT Rate 11.3%, CRIT DMG 11.6% · Phainon
- 12430 Hands +15 Wavestrider Captain, main ATK · ATK% 3.8%, CRIT Rate 2.9%, CRIT DMG 17.4%, Break Effect 15.5% · Phainon
- 12800 Body +15 Wavestrider Captain, main CRIT Rate · ATK 55, ATK% 3.4%, DEF% 4.8%, CRIT DMG 22.6% · Phainon
- 12799 Feet +15 Wavestrider Captain, main ATK% · HP 67, DEF 55, CRIT Rate 2.9%, CRIT DMG 18.7% · Phainon
- 13805 Planar Sphere +15 Arcadia of Woven Dreams, main Physical DMG Boost · ATK 42, HP% 8.6%, CRIT Rate 6.4%, CRIT DMG 12.9% · Phainon
- 12236 Link Rope +15 Arcadia of Woven Dreams, main ATK% · HP% 3.8%, CRIT Rate 2.5%, CRIT DMG 24.6%, Effect RES 7.7% · Phainon

**Relic verdict:** keep. Highest relic ceiling: The Wind-Soaring Valorous (4): AS n3 -0.03 +- 0.04

**Planar verdict:** keep. Highest planar ceiling: Sigonia, the Unclaimed Desolation: AS n3 +0.04 +- 0.03

| relic option | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Wavestrider Captain (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.13 +- 0.03 | +0.00 | - | - |
| The Wind-Soaring Valorous (4) | -0.03 +- 0.04 | +0.00 | yes: +0.00 (-1.15 +- 0.12) | 2,161 (proxy only 0) at Path of Cavalier |
| Genius of Brilliant Stars (4) | -0.05 +- 0.05 | +0.00 | yes: +0.00 (-1.29 +- 0.11) | owned (0 TP) |
| Scholar Lost in Erudition (4) | -0.05 +- 0.02 | +0.00 | yes: +0.00 (-1.10 +- 0.11) | owned (0 TP) |
| The Ashblazing Grand Duke (4) | -0.05 +- 0.04 | +0.00 |  |  |
| Longevous Disciple (4) | -0.08 +- 0.04 | +0.00 |  |  |
| Poet of Mourning Collapse (4) | -0.08 +- 0.04 SPD- | +0.00 |  |  |
| World-Remaking Deliverer (4) | -0.08 +- 0.04 | +0.00 |  |  |
| Scholar Lost in Erudition (2) probe | -0.08 +- 0.04 | +0.00 |  |  |
| World-Remaking Deliverer (2) probe | -0.08 +- 0.04 | +0.00 |  |  |
| Pioneer Diver of Dead Waters (4) | -0.09 +- 0.04 | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Arcadia of Woven Dreams (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.09 +- 0.04 | +0.00 | - | - |
| Sigonia, the Unclaimed Desolation | +0.04 +- 0.03 | +0.00 | yes: +0.00 (-0.22 +- 0.04) | owned (0 TP) |
| Rutilant Arena | +0.03 +- 0.04 | +0.00 | yes: +0.00 (-0.21 +- 0.04) | owned (0 TP) |
| The Wondrous BananAmusement Park | -0.01 +- 0.01 | +0.00 | yes: +0.00 (-0.22 +- 0.04) | owned (0 TP) |
| Inert Salsotto | -0.02 +- 0.04 | +0.00 |  |  |
| Bone Collection's Serene Demesne | -0.03 +- 0.04 | +0.00 |  |  |
| Amphoreus, The Eternal Land | -0.05 +- 0.05 | +0.00 |  |  |
| Tengoku@Livestream | -0.06 +- 0.03 | +0.00 |  |  |
| Izumo Gensei and Takama Divine Realm | -0.06 +- 0.03 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


## Sunday (AS n3 phainon_dhpt_sunday_sparkle)

Worn: relic Sacerdos' Relived Ordeal (4); planar Lushaka, the Sunken Seas (2)

- 11740 Head +15 Sacerdos' Relived Ordeal, main HP · HP% 7.3%, CRIT Rate 2.9%, CRIT DMG 17.4%, Effect Hit Rate 7.7% · Sunday
- 5242 Hands +15 Sacerdos' Relived Ordeal, main ATK · DEF% 9.7%, SPD 4, CRIT DMG 11.0%, Break Effect 12.3% · Sunday
- 10888 Body +15 Sacerdos' Relived Ordeal, main CRIT DMG · HP% 3.4%, DEF% 21.6%, SPD 4, CRIT Rate 5.8% · Sunday
- 10084 Feet +15 Sacerdos' Relived Ordeal, main SPD · HP 42, ATK% 15.1%, Effect Hit Rate 8.6%, Effect RES 3.8% · Sunday
- 9789 Planar Sphere +15 Lushaka, the Sunken Seas, main DEF% · ATK 19, DEF 57, CRIT DMG 18.1%, Break Effect 11.6% · Sunday
- 15862 Link Rope +15 Lushaka, the Sunken Seas, main Energy Regeneration Rate · DEF 21, CRIT Rate 2.5%, CRIT DMG 16.8%, Effect Hit Rate 11.6% · Sunday

**Relic verdict:** keep. Highest relic ceiling: Wavestrider Captain (4): AS n3 -0.06 +- 0.03 SPD-

**Planar verdict:** keep. Highest planar ceiling: Sigonia, the Unclaimed Desolation: AS n3 +0.03 +- 0.04

| relic option | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Sacerdos' Relived Ordeal (4) | 0 | 0 | worn | - |
| no bonus (reference) | -0.06 +- 0.04 SPD- | +0.00 | - | - |
| Wavestrider Captain (4) | -0.06 +- 0.03 SPD- | +0.00 | no (missing Hands, Body) | 2,481 (proxy only 0) at Path of Thundersurge |
| Ever-Glorious Magical Girl (4) | -0.06 +- 0.03 SPD- | +0.00 | yes: +0.00 (-0.13 +- 0.03 SPD-) | owned (0 TP) |
| Wavestrider Captain (2) probe | -0.06 +- 0.03 SPD- | +0.00 |  |  |
| Ever-Glorious Magical Girl (2) probe | -0.06 +- 0.03 SPD- | +0.00 |  |  |
| Poet of Mourning Collapse (4) | -0.06 +- 0.02 SPD- | +0.00 | no (missing Hands, Feet) | 2,474 (proxy only 0) at Path of Aria |
| Guard of Wuthering Snow (4) | -0.06 +- 0.04 SPD- | +0.00 |  |  |
| Genius of Brilliant Stars (4) | -0.06 +- 0.04 SPD- | +0.00 |  |  |
| Thief of Shooting Meteor (4) | -0.06 +- 0.04 SPD- | +0.00 |  |  |
| Longevous Disciple (4) | -0.06 +- 0.04 SPD- | +0.00 |  |  |
| The Ashblazing Grand Duke (4) | -0.06 +- 0.04 SPD- | +0.00 |  |  |
(33 more options with lower totals in the JSON.)

| planar option | AS n3 | total | owned | TP to farm |
|---|---|---|---|---|
| current: Lushaka, the Sunken Seas (2) | 0 | 0 | worn | - |
| no bonus (reference) | -0.01 +- 0.04 | +0.00 | - | - |
| Sigonia, the Unclaimed Desolation | +0.03 +- 0.04 | +0.00 | yes: +0.00 (-0.04 +- 0.04) | 1,652 (proxy only 1,652) at To Sweet Dreams |
| Sprightly Vonwacq | +0.01 +- 0.05 | +0.00 | yes: +0.00 (-0.03 +- 0.04) | owned (0 TP) |
| The Wondrous BananAmusement Park | +0.01 +- 0.03 | +0.00 | yes: +0.00 (-0.05 +- 0.04) | 1,652 (proxy only 1,652) at Famished Worker |
| Tengoku@Livestream | +0.01 +- 0.03 | +0.00 |  |  |
| Broken Keel | +0.00 +- 0.00 | +0.00 |  |  |
| Giant Tree of Rapt Brooding | -0.00 +- 0.04 | +0.00 |  |  |
| Fleet of the Ageless | -0.01 +- 0.01 | +0.00 |  |  |
| Pan-Cosmic Commercial Enterprise | -0.01 +- 0.04 | +0.00 |  |  |
(7 more options with lower totals in the JSON.)


Compute: 34220 sims, 13.5 min on 10 workers.
