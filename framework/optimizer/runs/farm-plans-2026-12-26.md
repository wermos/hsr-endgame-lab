# Farm plans 2026-12-26

Made by `node dist/optimize.js --farm-plans basket --workers 8` (framework/optimizer/farmplans.ts; method in its header and farmplans-model.ts). Export: `archive_output-2026-12-24T01-34-35.json`. 200 trials per plan; 88 five-star drops a week at 240 TP a day. Values are bars (error-bar units) summed over the modes, after calibration against the sim.

**Best plan over 12 weeks: farm Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks: +2.32 +- 0.02 bars.** Next: Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks +2.32 (too close to call: difference +0.00 +- 0.02). Mostly from Anaxa MOC 1036 n3 +0.89; Dan Heng • Permansor Terrae MOC 1036 n3 +0.86; Tribbie MOC 1036 n3 +0.52.

### What counts as a better piece

Calibrated bars per middle substat roll (farmplans-model.ts `MID_ROLL`, `rollValues`): the lines that make a farmed piece better for each wearer who gains in the best plan. A farmed piece must also carry at least the flat SPD of the piece it replaces, and keep the wearer in a set whose bonus is worth as much.

| Wearer | Part | Gain | Lines it values (bars per roll) |
|---|---|---:|---|
| Anaxa MOC 1036 n3 | planar | +0.64 | CRIT Rate 0.019, ATK% 0.015, ATK 0.006, HP% 0.002 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | cavern | +0.49 | SPD 0.017, CRIT Rate 0.007, HP% 0.001, CRIT DMG 0.001 |
| Tribbie MOC 1036 n3 | planar | +0.39 | SPD 0.020, HP% 0.006, CRIT DMG 0.006, Break Effect 0.003, HP 0.002 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | planar | +0.37 | SPD 0.030, CRIT Rate 0.012, HP% 0.002, CRIT DMG 0.002 |
| Anaxa MOC 1036 n3 | cavern | +0.24 | CRIT Rate 0.015, ATK% 0.011, ATK 0.004, HP% 0.001 |
| Tribbie MOC 1036 n3 | cavern | +0.14 | SPD 0.005, HP% 0.001, CRIT DMG 0.001 |
| Trailblazer MOC 1037 n1 | cavern | +0.05 | none above 0.001 (the gain is from main stats) |

**Sim check of those lines** (statsweep.ts `sweep`): the worn piece in the slot the wearer most often changes, with 1 / 2 / 3 middle rolls added to each line, simulated on the node at every HP scale (bars, mean +- SE; * = beyond 2 SE). The model column is the calibrated straight line. A row that jumps at one roll and then stays flat is a breakpoint step: what counts is crossing it, not more of the stat.

| Wearer | Slot | Line | +1 roll | +2 rolls | +3 rolls | Model (1 / 2 / 3) |
|---|---|---|---:|---:|---:|---:|
| Anaxa MOC 1036 n3 | Planar Sphere | CRIT Rate | +0.04 +- 0.04 | +0.10 +- 0.04* | +0.02 +- 0.05 | 0.02 / 0.04 / 0.06 |
| Anaxa MOC 1036 n3 | Planar Sphere | ATK% | +0.04 +- 0.04 | +0.07 +- 0.04 | +0.07 +- 0.06 | 0.01 / 0.03 / 0.04 |
| Anaxa MOC 1036 n3 | Planar Sphere | ATK | +0.04 +- 0.03 | +0.03 +- 0.04 | +0.04 +- 0.04 | 0.01 / 0.01 / 0.02 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | Head | SPD | +0.57 +- 0.09* | +0.63 +- 0.08* | +0.59 +- 0.06* | 0.02 / 0.03 / 0.05 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | Head | CRIT Rate | +0.04 +- 0.03 | +0.05 +- 0.03 | +0.06 +- 0.03 | 0.01 / 0.01 / 0.02 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | Head | HP% | +0.00 +- 0.00* | +0.00 +- 0.00* | +0.00 +- 0.00* | 0.00 / 0.00 / 0.00 |
| Tribbie MOC 1036 n3 | Planar Sphere | SPD | +0.21 +- 0.07* | +0.40 +- 0.04* | +0.26 +- 0.06* | 0.02 / 0.04 / 0.06 |
| Tribbie MOC 1036 n3 | Planar Sphere | HP% | +0.07 +- 0.03* | +0.07 +- 0.03* | +0.02 +- 0.06 | 0.01 / 0.01 / 0.02 |
| Tribbie MOC 1036 n3 | Planar Sphere | CRIT DMG | +0.06 +- 0.03 | +0.07 +- 0.03* | +0.07 +- 0.03* | 0.01 / 0.01 / 0.02 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | Planar Sphere | SPD | +0.57 +- 0.09* | +0.63 +- 0.08* | +0.59 +- 0.06* | 0.03 / 0.06 / 0.09 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | Planar Sphere | CRIT Rate | +0.04 +- 0.03 | +0.05 +- 0.03 | +0.06 +- 0.03 | 0.01 / 0.02 / 0.04 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | Planar Sphere | HP% | +0.00 +- 0.00* | +0.00 +- 0.00* | +0.00 +- 0.00* | 0.00 / 0.00 / 0.01 |
| Anaxa MOC 1036 n3 | Head | CRIT Rate | +0.04 +- 0.04 | +0.10 +- 0.04* | +0.02 +- 0.05 | 0.01 / 0.03 / 0.04 |
| Anaxa MOC 1036 n3 | Head | ATK% | +0.04 +- 0.04 | +0.07 +- 0.04 | +0.07 +- 0.06 | 0.01 / 0.02 / 0.03 |
| Anaxa MOC 1036 n3 | Head | ATK | +0.04 +- 0.03 | +0.03 +- 0.04 | +0.04 +- 0.04 | 0.00 / 0.01 / 0.01 |
| Tribbie MOC 1036 n3 | Head | SPD | +0.21 +- 0.07* | +0.40 +- 0.04* | +0.26 +- 0.06* | 0.00 / 0.01 / 0.01 |
| Tribbie MOC 1036 n3 | Head | HP% | +0.07 +- 0.03* | +0.07 +- 0.03* | +0.02 +- 0.06 | 0.00 / 0.00 / 0.00 |
| Tribbie MOC 1036 n3 | Head | CRIT DMG | +0.06 +- 0.03 | +0.07 +- 0.03* | +0.07 +- 0.03* | 0.00 / 0.00 / 0.00 |

## Best plans over 12 weeks (one domain, or a cavern then a planar domain)

| Plan | Value | +- |
|---|---:|---:|
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | +2.32 | 0.02 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | +2.32 | 0.02 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks | +2.30 | 0.01 |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | +2.28 | 0.02 |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | +2.28 | 0.02 |
| Path of Uncertainty (Sacerdos' Relived Ordeal / Scholar Lost in Erudition) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | +2.27 | 0.02 |
| Path of Elixir Seekers (Longevous Disciple / Messenger Traversing Hackerspace) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | +2.27 | 0.02 |
| Path of Thundersurge (Warrior Goddess of Sun and Thunder / Wavestrider Captain) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | +2.27 | 0.02 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | +2.27 | 0.02 |
| Path of Uncertainty (Sacerdos' Relived Ordeal / Scholar Lost in Erudition) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | +2.27 | 0.02 |
| Path of Elixir Seekers (Longevous Disciple / Messenger Traversing Hackerspace) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | +2.27 | 0.02 |
| Path of Thundersurge (Warrior Goddess of Sun and Thunder / Wavestrider Captain) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | +2.26 | 0.02 |

Domains with a set the sim has no module for (its bonus is priced as nothing, so these are undervalued if that set's bonus would help): Smelted Heart (Talia: Kingdom of Banditry); Path of Gelid Wind (Hunter of Glacial Forest); Path of the Secret Actor (The Edacious Heretic); Untoppled Walls (Space Sealing Station); Pouring Blades (Firmament Frontline: Glamoth, Penacony, Land of the Dreams); Eternal Comedy (Duran, Dynasty of Running Wolves, Forge of the Kalpagni Lantern); Moonlit Blood (Revelry by the Sea); Gilded Recollection (City of Converging Stars); Bugs Incoming (Fallen Star Anchorage, Cosmic Life Sciences Institute); Dramatis Personae (God's Moment of Joy, Subspace ASC Center); Permafrost (Belobog of the Architects); Gentle Words (Celestial Differentiator); Path of Drifting (Passerby of Wandering Cloud); Path of Holy Hymn (Knight of Purity Palace, Band of Sizzling Thunder); Path of Conflagration (Firesmith of Lava-Forging, Wastelander of Banditry Desert); Path of Darkness (Prisoner in Deep Confinement); Path of Jabbing Punch (Champion of Streetwise Boxing); Path of Cavalier (Iron Cavalry Against the Scourge); Path of Insight (Divine-Querying Master Smith).

## Each domain on its own, by week (bars; mean +- standard error)

| Domain (sets) | Kind | 1 wk | 2 wk | 4 wk | 8 wk | 12 wk |
|---|---|---:|---:|---:|---:|---:|
| Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) | planar | +0.69 +- 0.02 | +0.95 +- 0.02 | +1.18 +- 0.01 | +1.36 +- 0.01 | +1.49 +- 0.02 |
| Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) | planar | +0.70 +- 0.01 | +0.92 +- 0.01 | +1.12 +- 0.01 | +1.28 +- 0.01 | +1.38 +- 0.01 |
| Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) | planar | +0.71 +- 0.02 | +0.97 +- 0.02 | +1.17 +- 0.01 | +1.30 +- 0.01 | +1.35 +- 0.01 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) | cavern | +0.64 +- 0.01 | +0.83 +- 0.01 | +0.96 +- 0.00 | +1.03 +- 0.00 | +1.07 +- 0.00 |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) | cavern | +0.73 +- 0.01 | +0.83 +- 0.00 | +0.92 +- 0.00 | +1.00 +- 0.00 | +1.05 +- 0.00 |
| Path of Elixir Seekers (Longevous Disciple / Messenger Traversing Hackerspace) | cavern | +0.74 +- 0.00 | +0.83 +- 0.00 | +0.90 +- 0.00 | +0.98 +- 0.00 | +1.03 +- 0.00 |
| Path of Thundersurge (Warrior Goddess of Sun and Thunder / Wavestrider Captain) | cavern | +0.73 +- 0.01 | +0.83 +- 0.00 | +0.90 +- 0.00 | +0.98 +- 0.00 | +1.03 +- 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) | cavern | +0.74 +- 0.00 | +0.83 +- 0.00 | +0.90 +- 0.00 | +0.97 +- 0.00 | +1.02 +- 0.00 |
| Path of Uncertainty (Sacerdos' Relived Ordeal / Scholar Lost in Erudition) | cavern | +0.74 +- 0.01 | +0.83 +- 0.00 | +0.90 +- 0.00 | +0.97 +- 0.00 | +1.01 +- 0.00 |
| Untoppled Walls (Space Sealing Station / Fleet of the Ageless) | planar | +0.57 +- 0.01 | +0.73 +- 0.01 | +0.84 +- 0.01 | +0.94 +- 0.01 | +0.98 +- 0.01 |
| To Sweet Dreams (Sigonia, the Unclaimed Desolation / Izumo Gensei and Takama Divine Realm) | planar | +0.57 +- 0.01 | +0.73 +- 0.01 | +0.84 +- 0.01 | +0.93 +- 0.01 | +0.98 +- 0.01 |
| Pouring Blades (Firmament Frontline: Glamoth / Penacony, Land of the Dreams) | planar | +0.57 +- 0.01 | +0.73 +- 0.01 | +0.84 +- 0.01 | +0.93 +- 0.01 | +0.98 +- 0.01 |
| Eternal Comedy (Duran, Dynasty of Running Wolves / Forge of the Kalpagni Lantern) | planar | +0.57 +- 0.01 | +0.73 +- 0.01 | +0.84 +- 0.01 | +0.93 +- 0.01 | +0.98 +- 0.01 |
| Moonlit Blood (Arcadia of Woven Dreams / Revelry by the Sea) | planar | +0.57 +- 0.01 | +0.73 +- 0.01 | +0.84 +- 0.01 | +0.93 +- 0.01 | +0.98 +- 0.01 |
| Gilded Recollection (Punklorde Stage Zero / City of Converging Stars) | planar | +0.57 +- 0.01 | +0.73 +- 0.01 | +0.84 +- 0.01 | +0.93 +- 0.01 | +0.98 +- 0.01 |
| Bugs Incoming (Fallen Star Anchorage / Cosmic Life Sciences Institute) | planar | +0.57 +- 0.01 | +0.73 +- 0.01 | +0.84 +- 0.01 | +0.93 +- 0.01 | +0.98 +- 0.01 |
| Dramatis Personae (God's Moment of Joy / Subspace ASC Center) | planar | +0.57 +- 0.01 | +0.73 +- 0.01 | +0.84 +- 0.01 | +0.93 +- 0.01 | +0.98 +- 0.01 |
| Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) | planar | +0.57 +- 0.01 | +0.73 +- 0.01 | +0.84 +- 0.01 | +0.93 +- 0.01 | +0.98 +- 0.01 |
| Fruit of Evil (Rutilant Arena / Broken Keel) | planar | +0.57 +- 0.01 | +0.73 +- 0.01 | +0.84 +- 0.01 | +0.93 +- 0.01 | +0.98 +- 0.01 |
| Permafrost (Belobog of the Architects / Inert Salsotto) | planar | +0.57 +- 0.01 | +0.73 +- 0.01 | +0.84 +- 0.01 | +0.93 +- 0.01 | +0.98 +- 0.01 |
| Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) | planar | +0.57 +- 0.01 | +0.73 +- 0.01 | +0.84 +- 0.01 | +0.93 +- 0.01 | +0.98 +- 0.01 |
| Path of Drifting (Passerby of Wandering Cloud / Musketeer of Wild Wheat) | cavern | +0.60 +- 0.01 | +0.76 +- 0.01 | +0.87 +- 0.00 | +0.93 +- 0.00 | +0.97 +- 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) | cavern | +0.61 +- 0.01 | +0.72 +- 0.00 | +0.80 +- 0.00 | +0.86 +- 0.00 | +0.89 +- 0.00 |
| Path of Providence (Guard of Wuthering Snow / Genius of Brilliant Stars) | cavern | +0.52 +- 0.00 | +0.60 +- 0.00 | +0.68 +- 0.00 | +0.74 +- 0.00 | +0.78 +- 0.00 |
| Path of Holy Hymn (Knight of Purity Palace / Band of Sizzling Thunder) | cavern | +0.52 +- 0.00 | +0.60 +- 0.00 | +0.68 +- 0.00 | +0.74 +- 0.00 | +0.77 +- 0.00 |
| Path of Conflagration (Firesmith of Lava-Forging / Wastelander of Banditry Desert) | cavern | +0.52 +- 0.00 | +0.60 +- 0.00 | +0.68 +- 0.00 | +0.74 +- 0.00 | +0.77 +- 0.00 |
| Path of Darkness (The Ashblazing Grand Duke / Prisoner in Deep Confinement) | cavern | +0.52 +- 0.00 | +0.60 +- 0.00 | +0.68 +- 0.00 | +0.74 +- 0.00 | +0.77 +- 0.00 |
| Path of Jabbing Punch (Champion of Streetwise Boxing / Thief of Shooting Meteor) | cavern | +0.52 +- 0.00 | +0.60 +- 0.00 | +0.68 +- 0.00 | +0.74 +- 0.00 | +0.77 +- 0.00 |
| Path of Dreamdive (Pioneer Diver of Dead Waters / Watchmaker, Master of Dream Machinations) | cavern | +0.52 +- 0.00 | +0.60 +- 0.00 | +0.67 +- 0.00 | +0.73 +- 0.00 | +0.77 +- 0.00 |
| Path of Cavalier (Iron Cavalry Against the Scourge / The Wind-Soaring Valorous) | cavern | +0.52 +- 0.00 | +0.61 +- 0.00 | +0.68 +- 0.00 | +0.74 +- 0.00 | +0.77 +- 0.00 |
| Path of Insight (As Navigator Isee Sees It / Divine-Querying Master Smith) | cavern | +0.52 +- 0.00 | +0.61 +- 0.00 | +0.68 +- 0.00 | +0.74 +- 0.00 | +0.77 +- 0.00 |
| Path of Aria (Hero of Triumphant Song / Poet of Mourning Collapse) | cavern | +0.52 +- 0.00 | +0.61 +- 0.00 | +0.68 +- 0.00 | +0.74 +- 0.00 | +0.77 +- 0.00 |

## Where the value comes from (each domain alone, 12 weeks; top 5)

### Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Anaxa MOC 1036 n3 | +0.67 | +0.28 | +0.39 | Planar Sphere:Sprightly Vonwacq, Link Rope:Sprightly Vonwacq (100%) |
| Dan Heng • Permansor Terrae MOC 1036 n3 | +0.42 | +0.14 | +0.28 | Planar Sphere:Sprightly Vonwacq, Link Rope:Sprightly Vonwacq (36%) |
| Tribbie MOC 1036 n3 | +0.39 | +0.39 | +0.00 | Planar Sphere:Talia: Kingdom of Banditry, Link Rope:Talia: Kingdom of Banditry (29%) |

### Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Anaxa MOC 1036 n3 | +0.52 | +0.28 | +0.25 | Planar Sphere:Giant Tree of Rapt Brooding, Link Rope:Giant Tree of Rapt Brooding (100%) |
| Tribbie MOC 1036 n3 | +0.48 | +0.38 | +0.10 | Planar Sphere:Giant Tree of Rapt Brooding, Link Rope:Giant Tree of Rapt Brooding (100%) |
| Dan Heng • Permansor Terrae MOC 1036 n3 | +0.38 | +0.14 | +0.24 | Planar Sphere:Giant Tree of Rapt Brooding, Link Rope:Giant Tree of Rapt Brooding (36%) |

### Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Anaxa MOC 1036 n3 | +0.69 | +0.28 | +0.42 | Planar Sphere:Lushaka, the Sunken Seas, Link Rope:Lushaka, the Sunken Seas (100%) |
| Tribbie MOC 1036 n3 | +0.40 | +0.40 | +0.00 | Planar Sphere:Lushaka, the Sunken Seas, Link Rope:The Wondrous BananAmusement Park (29%) |
| Dan Heng • Permansor Terrae MOC 1036 n3 | +0.27 | +0.13 | +0.14 | Planar Sphere:The Wondrous BananAmusement Park (53%) |

### Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Dan Heng • Permansor Terrae MOC 1036 n3 | +0.57 | +0.28 | +0.29 | Head:Eagle of Twilight Line, Hands:Eagle of Twilight Line, Body:Eagle of Twilight Line, Feet:Eagle of Twilight Line (100%) |
| Anaxa MOC 1036 n3 | +0.29 | +0.07 | +0.22 | Head:Hunter of Glacial Forest, Body:Hunter of Glacial Forest, Feet:Hunter of Glacial Forest (37%) |
| Tribbie MOC 1036 n3 | +0.16 | +0.10 | +0.05 | Head:Eagle of Twilight Line, Hands:Eagle of Twilight Line, Body:Eagle of Twilight Line, Feet:Eagle of Twilight Line (100%) |
| Trailblazer MOC 1037 n1 | +0.05 | +0.05 | +0.00 | Head:Eagle of Twilight Line, Hands:Eagle of Twilight Line, Body:Hunter of Glacial Forest, Feet:Eagle of Twilight Line (8%) |

### Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Dan Heng • Permansor Terrae MOC 1036 n3 | +0.53 | +0.31 | +0.22 | Head:The Edacious Heretic, Hands:Dreamlit Actor, Body:The Edacious Heretic, Feet:Dreamlit Actor (17%) |
| Anaxa MOC 1036 n3 | +0.29 | +0.07 | +0.23 | Head:Dreamlit Actor, Body:The Edacious Heretic, Feet:The Edacious Heretic (22%) |
| Tribbie MOC 1036 n3 | +0.11 | +0.11 | +0.00 | Head:The Edacious Heretic, Hands:The Edacious Heretic, Body:The Edacious Heretic, Feet:The Edacious Heretic (10%) |
| Trailblazer MOC 1037 n1 | +0.05 | +0.05 | +0.00 | Head:The Edacious Heretic, Hands:The Edacious Heretic, Body:Dreamlit Actor, Feet:The Edacious Heretic (8%) |
| Sparkle MOC 1036 n1 | +0.03 | +0.03 | +0.00 | Head:Dreamlit Actor, Feet:Dreamlit Actor (59%) |
| Sparkle MOC 1037 n1 | +0.02 | +0.02 | +0.00 | Hands:Dreamlit Actor, Body:Dreamlit Actor (59%) |

## Calibration (sim / model per wearer and kind)

The uncalibrated model was run with 40 trials per plan; per wearer and kind, its 12-week end builds at the median, 75th and 90th percentile and largest modelled gain were simulated. Factor = sim / model over those builds, clipped to [0, 1] (farmplans-model.ts `calibrationFactor`); a gain the sim confirms (sim > 0) in fewer than 2 probes gives 0, and a wearer with exactly one confirmed probe gets up to 3 more at the 60th / 80th / 95th percentile first; a sim of 0 is a gain within the noise unless the build was refused (counted 0, shown as "refused"). Only wearers whose builds changed are listed.

| Wearer | cavern: model / sim / confirmed / factor | planar: model / sim / confirmed / factor |
|---|---|---|
| Archer MOC 1037 n1 | 1.35 / -0.12 / 0 of 4 / **0.00** | 1.67 / -0.94 / 0 of 4 / **0.00** |
| Rin Tohsaka MOC 1037 n1 | 0.00 / 0.00 / 0 of 4 / **0.00** | 0.00 / -0.00 / 0 of 4 / **0.00** |
| Sparkle MOC 1037 n1 | 342.75 / 0.24 / 2 of 7 / **0.00** | 444.69 / -102.20 / 2 of 7 / **0.00** |
| Trailblazer MOC 1037 n1 | 2.41 / 0.61 / 2 of 7 / **0.25** | 0.00 / -0.00 / 0 of 4 / **0.00** |
| Phainon MOC 1037 n2 | 2.31 / -3.01 / 0 of 4 / **0.00** | 1.55 / -0.87 / 0 of 4 / **0.00** |
| Dan Heng • Permansor Terrae MOC 1037 n2 | 0.81 / -0.29 / 0 of 4 / **0.00** | 0.40 / 0.00 / 2 of 7 / **0.00** |
| Sunday MOC 1037 n2 | 56.88 / 0.12 / 1 of 7 / **0.00** | 32.72 / -4.63 / 0 of 4 / **0.00** |
| Bronya MOC 1037 n2 | 9.75 / -3.01 / 0 of 4 / **0.00** | 14.25 / -0.82 / 1 of 7 / **0.00** |
| Sparxie MOC 1037 n3 | 0.57 / 0.00 / 0 of 4 / **0.00** | 0.46 / 0.00 / 0 of 4 / **0.00** |
| Yao Guang MOC 1037 n3 | 0.18 / 0.00 / 0 of 4 / **0.00** | 0.18 / 0.00 / 0 of 4 / **0.00** |
| Pearl MOC 1037 n3 | 0.21 / 0.00 / 0 of 4 / **0.00** | 0.28 / 0.08 / 1 of 7 / **0.00** |
| Silver Wolf LV.999 MOC 1037 n3 | 1.09 / -0.33 / 0 of 4 / **0.00** | 0.16 / 0.00 / 0 of 4 / **0.00** |
| Archer MOC 1036 n1 | 0.00 / -277.32 / 0 of 4 / **0.00** | 0.00 / 0.00 / 1 of 7 / **0.00** |
| Rin Tohsaka MOC 1036 n1 | 0.00 / 0.00 / 0 of 4 / **0.00** | 0.00 / 0.00 / 4 of 4 / **0.79** |
| Sparkle MOC 1036 n1 | 0.13 / 0.12 / 4 of 4 / **0.98** | 0.41 / -69.12 / 0 of 4 / **0.00** |
| Trailblazer MOC 1036 n1 | 0.00 / 0.00 / 1 of 7 / **0.00** | 0.00 / 0.00 / 3 of 4 / **0.55** |
| Sparxie MOC 1036 n2 | 0.29 / 0.00 / 0 of 4 / **0.00** | 0.70 / 0.00 / 0 of 4 / **0.00** |
| Yao Guang MOC 1036 n2 | 0.13 / 0.00 / 0 of 4 / **0.00** | 0.15 / 0.00 / 0 of 4 / **0.00** |
| Pearl MOC 1036 n2 | 0.32 / 0.00 / 0 of 4 / **0.00** | 0.37 / 0.09 / 1 of 7 / **0.00** |
| Silver Wolf LV.999 MOC 1036 n2 | 0.45 / -0.99 / 0 of 4 / **0.00** | 0.11 / 0.00 / 0 of 4 / **0.00** |
| The Herta MOC 1036 n3 | 13.38 / -2.31 / 0 of 4 / **0.00** | 13.50 / -0.65 / 1 of 7 / **0.00** |
| Anaxa MOC 1036 n3 | 2.86 / 1.31 / 3 of 4 / **0.46** | 3.47 / 2.07 / 4 of 4 / **0.60** |
| Tribbie MOC 1036 n3 | 8.25 / 0.87 / 2 of 7 / **0.11** | 4.06 / 1.76 / 4 of 4 / **0.43** |
| Dan Heng • Permansor Terrae MOC 1036 n3 | 4.26 / 2.01 / 4 of 4 / **0.47** | 2.02 / 1.67 / 4 of 4 / **0.83** |
| Sparxie AS 3023 n1 | 0.15 / -0.26 / 0 of 4 / **0.00** | 0.19 / -0.25 / 0 of 4 / **0.00** |
| Yao Guang AS 3023 n1 | 0.01 / -0.07 / 2 of 4 / **0.00** | 0.00 / 0.00 / 0 of 4 / **0.00** |
| Pearl AS 3023 n1 | 0.00 / 0.01 / 3 of 4 / **1.00** | 0.00 / 0.00 / 1 of 7 / **0.00** |
| Silver Wolf LV.999 AS 3023 n1 | 0.11 / -0.42 / 0 of 4 / **0.00** | 0.02 / -0.21 / 0 of 4 / **0.00** |
| Archer AS 3023 n2 | 4.48 / 0.00 / 0 of 4 / **0.00** | 2.95 / 0.00 / 0 of 4 / **0.00** |
| Rin Tohsaka AS 3023 n2 | 5.19 / 0.00 / 0 of 4 / **0.00** | 1.42 / 0.00 / 0 of 4 / **0.00** |
| Sparkle AS 3023 n2 | 0.49 / 0.00 / 0 of 4 / **0.00** | 0.85 / 0.00 / 0 of 4 / **0.00** |
| Hyacine AS 3023 n2 | 2.60 / 0.00 / 0 of 4 / **0.00** | 1.66 / 0.00 / 0 of 4 / **0.00** |
| The Herta AS 3023 n3 | 2.22 / -2.27 / 0 of 4 / **0.00** | 0.49 / -0.36 / 0 of 4 / **0.00** |
| Anaxa AS 3023 n3 | 1.66 / -0.47 / 0 of 4 / **0.00** | 0.35 / 0.00 / 0 of 4 / **0.00** |
| Tribbie AS 3023 n3 | 1.86 / 0.00 / 0 of 4 / **0.00** | 0.47 / -0.10 / 0 of 4 / **0.00** |
| Dan Heng • Permansor Terrae AS 3023 n3 | 0.24 / -0.26 / 0 of 4 / **0.00** | 0.10 / 0.00 / 0 of 4 / **0.00** |

Set tables: simulated in this run. Relabels not allowed: 598 (SPD lowered 595, turn order 0, other 3; a relabel that leaves a set whose bonus gives SPD, or makes Poet of Mourning Collapse's 4-piece, lowers SPD: the SPD-lowering rule, decisions.md 2026-12-06).

## Finalist check: calibrated model vs simulation

The trials at the 25th / 50th / 75th percentile of each finalist plan; each changed wearer's joined end build simulated on its node at every HP scale (noise rule two-sided; refused builds count 0; a mode's wearers simulated one at a time and summed).

| Plan | Trial | Model | Sim | Wearers (model / sim) |
|---|---:|---:|---:|---|
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | 107 | +2.19 | +0.50 | Anaxa MOC 1036 n3 0.91 / 0.50; Dan Heng • Permansor Terrae MOC 1036 n3 0.71 / -11.06; Tribbie MOC 1036 n3 0.52 / -0.45; Trailblazer MOC 1037 n1 0.05 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | 142 | +2.25 | +0.26 | Dan Heng • Permansor Terrae MOC 1036 n3 0.88 / -18.83; Anaxa MOC 1036 n3 0.76 / 0.26; Tribbie MOC 1036 n3 0.55 / -0.42; Trailblazer MOC 1037 n1 0.05 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | 27 | +2.40 | +0.37 | Anaxa MOC 1036 n3 0.98 / 0.37; Dan Heng • Permansor Terrae MOC 1036 n3 0.82 / 0.00; Tribbie MOC 1036 n3 0.54 / 0.00; Trailblazer MOC 1037 n1 0.05 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | 120 | +2.20 | +0.32 | Anaxa MOC 1036 n3 0.87 / 0.32; Dan Heng • Permansor Terrae MOC 1036 n3 0.77 / -12.78; Tribbie MOC 1036 n3 0.51 / -0.28; Trailblazer MOC 1037 n1 0.05 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | 103 | +2.26 | +0.25 | Anaxa MOC 1036 n3 0.86 / 0.25; Dan Heng • Permansor Terrae MOC 1036 n3 0.82 / -11.85; Tribbie MOC 1036 n3 0.52 / -0.44; Trailblazer MOC 1037 n1 0.05 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | 71 | +2.37 | +0.41 | Anaxa MOC 1036 n3 0.99 / 0.41; Dan Heng • Permansor Terrae MOC 1036 n3 0.78 / -15.89; Tribbie MOC 1036 n3 0.54 / -0.33; Trailblazer MOC 1037 n1 0.05 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks | 123 | +2.18 | +0.30 | Dan Heng • Permansor Terrae MOC 1036 n3 0.85 / -6.65; Anaxa MOC 1036 n3 0.76 / 0.30; Tribbie MOC 1036 n3 0.51 / 0.00; Trailblazer MOC 1037 n1 0.05 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks | 133 | +2.26 | +0.32 | Anaxa MOC 1036 n3 0.86 / 0.32; Dan Heng • Permansor Terrae MOC 1036 n3 0.80 / 0.00; Tribbie MOC 1036 n3 0.55 / -0.43; Trailblazer MOC 1037 n1 0.05 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks | 154 | +2.34 | +0.64 | Dan Heng • Permansor Terrae MOC 1036 n3 0.90 / -21.54; Anaxa MOC 1036 n3 0.87 / 0.37; Tribbie MOC 1036 n3 0.52 / 0.27; Trailblazer MOC 1037 n1 0.05 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00 |

## Top 5 plans by attempts (user 2026-12-25)

Each plan's median trial (by the model's total); each changed wearer's end build against the current build on 200 seeded attempts (crits, enemy targets, allies' targets and Imprisonment drawn), the expected best of 3 attempts (MoC AV to clear, a failed attempt counting the window, PF / AS uncapped points), one wearer at a time. "Counted" sums the wearers whose end build is clearly better (gain > 2 x SE and >= 1% of the roster); the others keep their pieces.

| Plan | Median trial: model | By attempts: counted | All wearers +- SE | Wearers (model; by attempts) |
|---|---:|---:|---:|---|
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | +2.25 | +0.40 | -6.49 +- 1.47 | Dan Heng • Permansor Terrae MOC 1036 n3 0.88; -5.46 +- 0.13 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 3028 AV): clearly worse / Anaxa MOC 1036 n3 0.76; +0.40 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1268 AV): worth it / Tribbie MOC 1036 n3 0.55; -0.83 +- 0.20 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1638 AV): clearly worse / Trailblazer MOC 1037 n1 0.05; -0.35 +- 0.03 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 378 AV): clearly worse / Trailblazer MOC 1036 n1 0.00; +1.91 +- 1.21 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1142 AV): not clearly better |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | +2.26 | +0.42 | -6.55 +- 1.39 | Anaxa MOC 1036 n3 0.86; +0.42 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1265 AV): worth it / Dan Heng • Permansor Terrae MOC 1036 n3 0.82; -5.21 +- 0.18 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 2953 AV): clearly worse / Tribbie MOC 1036 n3 0.52; -0.38 +- 0.16 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1504 AV): clearly worse / Trailblazer MOC 1037 n1 0.05; -0.36 +- 0.03 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 378 AV): clearly worse / Trailblazer MOC 1036 n1 0.00; +0.89 +- 1.16 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1243 AV): not clearly better |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks | +2.26 | +0.34 | -7.59 +- 1.23 | Anaxa MOC 1036 n3 0.86; +0.34 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1288 AV): worth it / Dan Heng • Permansor Terrae MOC 1036 n3 0.80; -4.75 +- 0.25 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 2813 AV): clearly worse / Tribbie MOC 1036 n3 0.55; -0.73 +- 0.20 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1609 AV): clearly worse / Trailblazer MOC 1037 n1 0.05; -0.35 +- 0.03 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 377 AV): clearly worse / Trailblazer MOC 1036 n1 0.00; -1.65 +- 1.15 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1497 AV): not clearly better |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | +2.21 | +0.40 | -9.15 +- 1.56 | Anaxa MOC 1036 n3 0.87; +0.40 +- 0.11 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1269 AV): worth it / Dan Heng • Permansor Terrae MOC 1036 n3 0.78; -4.84 +- 0.23 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 2842 AV): clearly worse / Tribbie MOC 1036 n3 0.46; -0.47 +- 0.16 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1530 AV): clearly worse / Trailblazer MOC 1037 n1 0.05; -0.34 +- 0.03 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 377 AV): clearly worse / Sparkle MOC 1037 n1 0.03; +0.08 +- 0.01 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | +2.20 | +4.68 | -3.14 +- 1.51 | Anaxa MOC 1036 n3 0.91; +0.45 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1254 AV): worth it / Dan Heng • Permansor Terrae MOC 1036 n3 0.74; -5.22 +- 0.18 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 2955 AV): clearly worse / Tribbie MOC 1036 n3 0.49; -0.35 +- 0.15 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1493 AV): clearly worse / Trailblazer MOC 1037 n1 0.05; -0.34 +- 0.03 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 377 AV): clearly worse / Sparkle MOC 1037 n1 0.00; -0.01 +- 0.00 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 343 AV): not clearly better |

Compute: 52462 sims, 44.9 min on 8 workers.
