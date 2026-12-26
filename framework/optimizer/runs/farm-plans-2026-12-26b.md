# Farm plans 2026-12-26

Made by `node dist/optimize.js --farm-plans basket --workers 8 --out runs/farm-plans-2026-12-26b` (framework/optimizer/farmplans.ts; method in its header and farmplans-model.ts). Export: `archive_output-2026-12-24T01-34-35.json`. 200 trials per plan; 88 five-star drops a week at 240 TP a day. Values are bars (error-bar units) summed over the modes, after calibration against the sim.

**Best plan over 12 weeks: farm Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks: +1.75 +- 0.01 bars.** Next: Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 2 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 10 weeks +1.75 (too close to call: difference +0.00 +- 0.01). Mostly from Anaxa MOC 1036 n3 +0.90; Tribbie MOC 1036 n3 +0.52; Trailblazer MOC 1037 n1 +0.17.

### What counts as a better piece

Calibrated bars per middle substat roll (farmplans-model.ts `MID_ROLL`, `rollValues`): the lines that make a farmed piece better for each wearer who gains in the best plan. A farmed piece must also carry at least the flat SPD of the piece it replaces, and keep the wearer in a set whose bonus is worth as much.

| Wearer | Part | Gain | Lines it values (bars per roll) |
|---|---|---:|---|
| Anaxa MOC 1036 n3 | planar | +0.64 | CRIT Rate 0.019, ATK% 0.015, ATK 0.006, HP% 0.002 |
| Tribbie MOC 1036 n3 | planar | +0.39 | SPD 0.020, HP% 0.006, CRIT DMG 0.006, Break Effect 0.003, HP 0.002 |
| Anaxa MOC 1036 n3 | cavern | +0.26 | CRIT Rate 0.015, ATK% 0.011, ATK 0.004, HP% 0.001 |
| Trailblazer MOC 1037 n1 | cavern | +0.17 | none above 0.001 (the gain is from main stats) |
| Dan Heng • Permansor Terrae MOC 1036 n3 | planar | +0.15 | SPD 0.036, CRIT Rate 0.015, HP% 0.003, CRIT DMG 0.003, HP 0.001 |
| Tribbie MOC 1036 n3 | cavern | +0.13 | SPD 0.006, HP% 0.002, CRIT DMG 0.002 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | cavern | +0.01 | SPD 0.036, CRIT Rate 0.015, HP% 0.003, CRIT DMG 0.003, HP 0.001 |

**Sim check of those lines** (statsweep.ts `sweep`): the worn piece in the slot the wearer most often changes, with 1 / 2 / 3 middle rolls added to each line, simulated on the node at every HP scale (bars, mean +- SE; * = beyond 2 SE). The model column is the calibrated straight line. A row that jumps at one roll and then stays flat is a breakpoint step: what counts is crossing it, not more of the stat.

| Wearer | Slot | Line | +1 roll | +2 rolls | +3 rolls | Model (1 / 2 / 3) |
|---|---|---|---:|---:|---:|---:|
| Anaxa MOC 1036 n3 | Planar Sphere | CRIT Rate | +0.04 +- 0.04 | +0.10 +- 0.04* | +0.02 +- 0.05 | 0.02 / 0.04 / 0.06 |
| Anaxa MOC 1036 n3 | Planar Sphere | ATK% | +0.04 +- 0.04 | +0.07 +- 0.04 | +0.07 +- 0.06 | 0.01 / 0.03 / 0.04 |
| Anaxa MOC 1036 n3 | Planar Sphere | ATK | +0.04 +- 0.03 | +0.03 +- 0.04 | +0.04 +- 0.04 | 0.01 / 0.01 / 0.02 |
| Tribbie MOC 1036 n3 | Planar Sphere | SPD | +0.21 +- 0.07* | +0.40 +- 0.04* | +0.26 +- 0.06* | 0.02 / 0.04 / 0.06 |
| Tribbie MOC 1036 n3 | Planar Sphere | HP% | +0.07 +- 0.03* | +0.07 +- 0.03* | +0.02 +- 0.06 | 0.01 / 0.01 / 0.02 |
| Tribbie MOC 1036 n3 | Planar Sphere | CRIT DMG | +0.06 +- 0.03 | +0.07 +- 0.03* | +0.07 +- 0.03* | 0.01 / 0.01 / 0.02 |
| Anaxa MOC 1036 n3 | Head | CRIT Rate | +0.04 +- 0.04 | +0.10 +- 0.04* | +0.02 +- 0.05 | 0.01 / 0.03 / 0.04 |
| Anaxa MOC 1036 n3 | Head | ATK% | +0.04 +- 0.04 | +0.07 +- 0.04 | +0.07 +- 0.06 | 0.01 / 0.02 / 0.03 |
| Anaxa MOC 1036 n3 | Head | ATK | +0.04 +- 0.03 | +0.03 +- 0.04 | +0.04 +- 0.04 | 0.00 / 0.01 / 0.01 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | Planar Sphere | SPD | +0.57 +- 0.09* | +0.63 +- 0.08* | +0.59 +- 0.06* | 0.04 / 0.07 / 0.11 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | Planar Sphere | CRIT Rate | +0.04 +- 0.03 | +0.05 +- 0.03 | +0.06 +- 0.03 | 0.01 / 0.03 / 0.04 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | Planar Sphere | HP% | +0.00 +- 0.00* | +0.00 +- 0.00* | +0.00 +- 0.00* | 0.00 / 0.01 / 0.01 |
| Tribbie MOC 1036 n3 | Head | SPD | +0.21 +- 0.07* | +0.40 +- 0.04* | +0.26 +- 0.06* | 0.01 / 0.01 / 0.02 |
| Tribbie MOC 1036 n3 | Head | HP% | +0.07 +- 0.03* | +0.07 +- 0.03* | +0.02 +- 0.06 | 0.00 / 0.00 / 0.01 |
| Tribbie MOC 1036 n3 | Head | CRIT DMG | +0.06 +- 0.03 | +0.07 +- 0.03* | +0.07 +- 0.03* | 0.00 / 0.00 / 0.01 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | Body | SPD | +0.57 +- 0.09* | +0.63 +- 0.08* | +0.59 +- 0.06* | 0.04 / 0.07 / 0.11 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | Body | CRIT Rate | +0.04 +- 0.03 | +0.05 +- 0.03 | +0.06 +- 0.03 | 0.01 / 0.03 / 0.04 |
| Dan Heng • Permansor Terrae MOC 1036 n3 | Body | HP% | +0.00 +- 0.00* | +0.00 +- 0.00* | +0.00 +- 0.00* | 0.00 / 0.01 / 0.01 |

## Best plans over 12 weeks (one domain, or a cavern then a planar domain)

| Plan | Value | +- |
|---|---:|---:|
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | +1.75 | 0.01 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 2 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 10 weeks | +1.75 | 0.01 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | +1.74 | 0.01 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 3 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 9 weeks | +1.73 | 0.01 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 4 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 8 weeks | +1.72 | 0.01 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 2 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 10 weeks | +1.72 | 0.01 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 1 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 11 weeks | +1.70 | 0.01 |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | +1.70 | 0.01 |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) for 6 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 6 weeks | +1.70 | 0.02 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 6 weeks | +1.70 | 0.01 |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks | +1.70 | 0.02 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks | +1.70 | 0.01 |

Domains with a set the sim has no module for (its bonus is priced as nothing, so these are undervalued if that set's bonus would help): Smelted Heart (Talia: Kingdom of Banditry); Untoppled Walls (Space Sealing Station); Pouring Blades (Firmament Frontline: Glamoth, Penacony, Land of the Dreams); Eternal Comedy (Duran, Dynasty of Running Wolves, Forge of the Kalpagni Lantern); Moonlit Blood (Revelry by the Sea); Gilded Recollection (City of Converging Stars); Bugs Incoming (Fallen Star Anchorage, Cosmic Life Sciences Institute); Dramatis Personae (God's Moment of Joy, Subspace ASC Center); Permafrost (Belobog of the Architects); Gentle Words (Celestial Differentiator); Path of the Secret Actor (The Edacious Heretic); Path of Gelid Wind (Hunter of Glacial Forest); Path of Holy Hymn (Knight of Purity Palace, Band of Sizzling Thunder); Path of Conflagration (Firesmith of Lava-Forging, Wastelander of Banditry Desert); Path of Darkness (Prisoner in Deep Confinement); Path of Jabbing Punch (Champion of Streetwise Boxing); Path of Drifting (Passerby of Wandering Cloud); Path of Insight (Divine-Querying Master Smith); Path of Cavalier (Iron Cavalry Against the Scourge).

## Each domain on its own, by week (bars; mean +- standard error)

| Domain (sets) | Kind | 1 wk | 2 wk | 4 wk | 8 wk | 12 wk |
|---|---|---:|---:|---:|---:|---:|
| Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) | planar | +0.58 +- 0.02 | +0.80 +- 0.01 | +1.00 +- 0.01 | +1.16 +- 0.01 | +1.25 +- 0.01 |
| Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) | planar | +0.63 +- 0.02 | +0.85 +- 0.01 | +1.02 +- 0.01 | +1.14 +- 0.01 | +1.21 +- 0.01 |
| Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) | planar | +0.59 +- 0.01 | +0.76 +- 0.01 | +0.93 +- 0.01 | +1.10 +- 0.01 | +1.17 +- 0.01 |
| Untoppled Walls (Space Sealing Station / Fleet of the Ageless) | planar | +0.47 +- 0.01 | +0.58 +- 0.01 | +0.69 +- 0.01 | +0.80 +- 0.01 | +0.86 +- 0.01 |
| To Sweet Dreams (Sigonia, the Unclaimed Desolation / Izumo Gensei and Takama Divine Realm) | planar | +0.47 +- 0.01 | +0.58 +- 0.01 | +0.69 +- 0.01 | +0.80 +- 0.01 | +0.85 +- 0.00 |
| Pouring Blades (Firmament Frontline: Glamoth / Penacony, Land of the Dreams) | planar | +0.47 +- 0.01 | +0.58 +- 0.01 | +0.69 +- 0.01 | +0.80 +- 0.01 | +0.85 +- 0.00 |
| Eternal Comedy (Duran, Dynasty of Running Wolves / Forge of the Kalpagni Lantern) | planar | +0.47 +- 0.01 | +0.58 +- 0.01 | +0.69 +- 0.01 | +0.80 +- 0.01 | +0.85 +- 0.00 |
| Moonlit Blood (Arcadia of Woven Dreams / Revelry by the Sea) | planar | +0.47 +- 0.01 | +0.58 +- 0.01 | +0.69 +- 0.01 | +0.80 +- 0.01 | +0.85 +- 0.00 |
| Gilded Recollection (Punklorde Stage Zero / City of Converging Stars) | planar | +0.47 +- 0.01 | +0.58 +- 0.01 | +0.69 +- 0.01 | +0.80 +- 0.01 | +0.85 +- 0.00 |
| Bugs Incoming (Fallen Star Anchorage / Cosmic Life Sciences Institute) | planar | +0.47 +- 0.01 | +0.58 +- 0.01 | +0.69 +- 0.01 | +0.80 +- 0.01 | +0.85 +- 0.00 |
| Dramatis Personae (God's Moment of Joy / Subspace ASC Center) | planar | +0.47 +- 0.01 | +0.58 +- 0.01 | +0.69 +- 0.01 | +0.80 +- 0.01 | +0.85 +- 0.00 |
| Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) | planar | +0.47 +- 0.01 | +0.58 +- 0.01 | +0.69 +- 0.01 | +0.80 +- 0.01 | +0.85 +- 0.00 |
| Fruit of Evil (Rutilant Arena / Broken Keel) | planar | +0.47 +- 0.01 | +0.58 +- 0.01 | +0.69 +- 0.01 | +0.80 +- 0.01 | +0.85 +- 0.00 |
| Permafrost (Belobog of the Architects / Inert Salsotto) | planar | +0.47 +- 0.01 | +0.58 +- 0.01 | +0.69 +- 0.01 | +0.80 +- 0.01 | +0.85 +- 0.00 |
| Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) | planar | +0.47 +- 0.01 | +0.58 +- 0.01 | +0.69 +- 0.01 | +0.80 +- 0.01 | +0.85 +- 0.00 |
| Path of Elixir Seekers (Longevous Disciple / Messenger Traversing Hackerspace) | cavern | +0.38 +- 0.00 | +0.44 +- 0.01 | +0.51 +- 0.01 | +0.67 +- 0.02 | +0.79 +- 0.02 |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) | cavern | +0.39 +- 0.01 | +0.45 +- 0.01 | +0.54 +- 0.01 | +0.67 +- 0.02 | +0.79 +- 0.02 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) | cavern | +0.39 +- 0.00 | +0.43 +- 0.01 | +0.50 +- 0.01 | +0.66 +- 0.02 | +0.78 +- 0.02 |
| Path of Thundersurge (Warrior Goddess of Sun and Thunder / Wavestrider Captain) | cavern | +0.39 +- 0.01 | +0.44 +- 0.01 | +0.52 +- 0.01 | +0.65 +- 0.02 | +0.76 +- 0.02 |
| Path of Uncertainty (Sacerdos' Relived Ordeal / Scholar Lost in Erudition) | cavern | +0.40 +- 0.01 | +0.45 +- 0.01 | +0.52 +- 0.01 | +0.64 +- 0.02 | +0.75 +- 0.02 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) | cavern | +0.48 +- 0.00 | +0.54 +- 0.00 | +0.58 +- 0.00 | +0.62 +- 0.00 | +0.64 +- 0.00 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) | cavern | +0.42 +- 0.00 | +0.47 +- 0.00 | +0.51 +- 0.00 | +0.55 +- 0.00 | +0.57 +- 0.00 |
| Path of Providence (Guard of Wuthering Snow / Genius of Brilliant Stars) | cavern | +0.38 +- 0.00 | +0.42 +- 0.00 | +0.46 +- 0.00 | +0.50 +- 0.00 | +0.53 +- 0.00 |
| Path of Holy Hymn (Knight of Purity Palace / Band of Sizzling Thunder) | cavern | +0.38 +- 0.00 | +0.42 +- 0.00 | +0.46 +- 0.00 | +0.50 +- 0.00 | +0.52 +- 0.00 |
| Path of Conflagration (Firesmith of Lava-Forging / Wastelander of Banditry Desert) | cavern | +0.38 +- 0.00 | +0.42 +- 0.00 | +0.46 +- 0.00 | +0.50 +- 0.00 | +0.52 +- 0.00 |
| Path of Darkness (The Ashblazing Grand Duke / Prisoner in Deep Confinement) | cavern | +0.38 +- 0.00 | +0.42 +- 0.00 | +0.46 +- 0.00 | +0.50 +- 0.00 | +0.52 +- 0.00 |
| Path of Jabbing Punch (Champion of Streetwise Boxing / Thief of Shooting Meteor) | cavern | +0.38 +- 0.00 | +0.42 +- 0.00 | +0.46 +- 0.00 | +0.50 +- 0.00 | +0.52 +- 0.00 |
| Path of Drifting (Passerby of Wandering Cloud / Musketeer of Wild Wheat) | cavern | +0.39 +- 0.00 | +0.43 +- 0.00 | +0.46 +- 0.00 | +0.50 +- 0.00 | +0.52 +- 0.00 |
| Path of Dreamdive (Pioneer Diver of Dead Waters / Watchmaker, Master of Dream Machinations) | cavern | +0.38 +- 0.00 | +0.42 +- 0.00 | +0.46 +- 0.00 | +0.49 +- 0.00 | +0.52 +- 0.00 |
| Path of Insight (As Navigator Isee Sees It / Divine-Querying Master Smith) | cavern | +0.39 +- 0.00 | +0.43 +- 0.00 | +0.46 +- 0.00 | +0.50 +- 0.00 | +0.52 +- 0.00 |
| Path of Cavalier (Iron Cavalry Against the Scourge / The Wind-Soaring Valorous) | cavern | +0.39 +- 0.00 | +0.43 +- 0.00 | +0.46 +- 0.00 | +0.50 +- 0.00 | +0.52 +- 0.00 |
| Path of Aria (Hero of Triumphant Song / Poet of Mourning Collapse) | cavern | +0.39 +- 0.00 | +0.43 +- 0.00 | +0.46 +- 0.00 | +0.50 +- 0.00 | +0.52 +- 0.00 |

## Where the value comes from (each domain alone, 12 weeks; top 5)

### Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Anaxa MOC 1036 n3 | +0.67 | +0.28 | +0.39 | Planar Sphere:Sprightly Vonwacq, Link Rope:Sprightly Vonwacq (100%) |
| Tribbie MOC 1036 n3 | +0.40 | +0.40 | +0.00 | Planar Sphere:Talia: Kingdom of Banditry, Link Rope:Sprightly Vonwacq (29%) |
| Dan Heng • Permansor Terrae MOC 1036 n3 | +0.18 | +0.01 | +0.18 | Planar Sphere:Talia: Kingdom of Banditry (34%) |

### Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Anaxa MOC 1036 n3 | +0.69 | +0.28 | +0.42 | Planar Sphere:Lushaka, the Sunken Seas, Link Rope:Lushaka, the Sunken Seas (100%) |
| Tribbie MOC 1036 n3 | +0.40 | +0.40 | +0.00 | Planar Sphere:Lushaka, the Sunken Seas, Link Rope:The Wondrous BananAmusement Park (29%) |
| Dan Heng • Permansor Terrae MOC 1036 n3 | +0.12 | +0.00 | +0.12 | Planar Sphere:The Wondrous BananAmusement Park (52%) |

### Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Anaxa MOC 1036 n3 | +0.52 | +0.28 | +0.25 | Planar Sphere:Giant Tree of Rapt Brooding, Link Rope:Giant Tree of Rapt Brooding (100%) |
| Tribbie MOC 1036 n3 | +0.48 | +0.38 | +0.10 | Planar Sphere:Giant Tree of Rapt Brooding, Link Rope:Giant Tree of Rapt Brooding (100%) |
| Dan Heng • Permansor Terrae MOC 1036 n3 | +0.17 | +0.01 | +0.16 | Planar Sphere:Bone Collection's Serene Demesne (35%) |

### Untoppled Walls (Space Sealing Station / Fleet of the Ageless)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Tribbie MOC 1036 n3 | +0.40 | +0.40 | +0.00 | Planar Sphere:Space Sealing Station, Link Rope:Fleet of the Ageless (29%) |
| Anaxa MOC 1036 n3 | +0.30 | +0.30 | +0.00 | Planar Sphere:Fleet of the Ageless, Link Rope:Space Sealing Station (27%) |
| Dan Heng • Permansor Terrae MOC 1036 n3 | +0.15 | +0.01 | +0.15 | Planar Sphere:Fleet of the Ageless (34%) |

### To Sweet Dreams (Sigonia, the Unclaimed Desolation / Izumo Gensei and Takama Divine Realm)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Tribbie MOC 1036 n3 | +0.40 | +0.40 | +0.00 | Planar Sphere:Sigonia, the Unclaimed Desolation, Link Rope:Izumo Gensei and Takama Divine Realm (29%) |
| Anaxa MOC 1036 n3 | +0.30 | +0.30 | +0.00 | Planar Sphere:Izumo Gensei and Takama Divine Realm, Link Rope:Sigonia, the Unclaimed Desolation (27%) |
| Dan Heng • Permansor Terrae MOC 1036 n3 | +0.15 | +0.01 | +0.15 | Planar Sphere:Izumo Gensei and Takama Divine Realm (34%) |

## Calibration (sim / model per wearer and kind)

The uncalibrated model was run with 40 trials per plan; per wearer and kind, its 12-week end builds at the median, 75th and 90th percentile and largest modelled gain were simulated. Factor = sim / model over those builds, clipped to [0, 1] (farmplans-model.ts `calibrationFactor`); a gain the sim confirms (sim > 0) in fewer than 2 probes gives 0, and a wearer with exactly one confirmed probe gets up to 3 more at the 60th / 80th / 95th percentile first; a sim of 0 is a gain within the noise unless the build was refused (counted 0, shown as "refused"). Only wearers whose builds changed are listed.

| Wearer | cavern: model / sim / confirmed / factor | planar: model / sim / confirmed / factor |
|---|---|---|
| Archer MOC 1037 n1 | 1.35 / -0.12 / 0 of 4 / **0.00** | 1.67 / -0.94 / 0 of 4 / **0.00** |
| Rin Tohsaka MOC 1037 n1 | 0.00 / 0.00 / 0 of 4 / **0.00** | 0.00 / -0.00 / 0 of 4 / **0.00** |
| Sparkle MOC 1037 n1 | 342.75 / 0.24 / 2 of 7 / **0.00** | 444.69 / -102.20 / 2 of 7 / **0.00** |
| Trailblazer MOC 1037 n1 | 2.41 / 0.61 / 2 of 7 / **0.25** | 0.00 / -0.00 / 0 of 4 / **0.00** |
| Phainon MOC 1037 n2 | 2.31 / -3.01 / 0 of 4 / **0.00** | 1.55 / -0.87 / 0 of 4 / **0.00** |
| Dan Heng • Permansor Terrae MOC 1037 n2 | 0.46 / 0.00 / 0 of 4 / **0.00** | 0.17 / 0.00 / 4 of 4 / **0.00** |
| Sunday MOC 1037 n2 | 56.88 / 0.12 / 1 of 7 / **0.00** | 32.72 / -4.63 / 0 of 4 / **0.00** |
| Bronya MOC 1037 n2 | 9.75 / -3.01 / 0 of 4 / **0.00** | 14.25 / -0.82 / 1 of 7 / **0.00** |
| Sparxie MOC 1037 n3 | 0.57 / 0.00 / 0 of 4 / **0.00** | 0.46 / 0.00 / 0 of 4 / **0.00** |
| Yao Guang MOC 1037 n3 | 0.19 / 0.00 / 0 of 4 / **0.00** | 0.18 / 0.00 / 0 of 4 / **0.00** |
| Pearl MOC 1037 n3 | 0.18 / 0.00 / 0 of 4 / **0.00** | 0.16 / 0.09 / 1 of 7 / **0.00** |
| Silver Wolf LV.999 MOC 1037 n3 | 1.09 / -0.33 / 0 of 4 / **0.00** | 0.15 / 0.00 / 0 of 4 / **0.00** |
| Archer MOC 1036 n1 | 0.00 / -283.07 / 0 of 4 / **0.00** | 0.00 / 0.00 / 1 of 7 / **0.00** |
| Rin Tohsaka MOC 1036 n1 | 0.00 / 0.00 / 0 of 4 / **0.00** | 0.00 / 0.00 / 4 of 4 / **0.79** |
| Sparkle MOC 1036 n1 | 0.18 / 0.18 / 4 of 4 / **0.98** | 0.69 / -69.69 / 1 of 7 / **0.00** |
| Trailblazer MOC 1036 n1 | 0.00 / 0.00 / 1 of 7 / **0.00** | 0.00 / 0.00 / 3 of 4 / **0.53** |
| Sparxie MOC 1036 n2 | 0.30 / 0.00 / 0 of 4 / **0.00** | 0.70 / 0.00 / 0 of 4 / **0.00** |
| Yao Guang MOC 1036 n2 | 0.19 / 0.00 / 0 of 4 / **0.00** | 0.17 / 0.00 / 0 of 4 / **0.00** |
| Pearl MOC 1036 n2 | 0.17 / 0.00 / 0 of 4 / **0.00** | 0.14 / 0.00 / 0 of 4 / **0.00** |
| Silver Wolf LV.999 MOC 1036 n2 | 0.47 / -0.80 / 0 of 4 / **0.00** | 0.14 / 0.00 / 0 of 4 / **0.00** |
| The Herta MOC 1036 n3 | 13.38 / -2.31 / 0 of 4 / **0.00** | 13.50 / -0.65 / 1 of 7 / **0.00** |
| Anaxa MOC 1036 n3 | 2.87 / 1.30 / 3 of 4 / **0.45** | 3.47 / 2.07 / 4 of 4 / **0.60** |
| Tribbie MOC 1036 n3 | 4.75 / 0.64 / 2 of 4 / **0.14** | 4.06 / 1.76 / 4 of 4 / **0.43** |
| Dan Heng • Permansor Terrae MOC 1036 n3 | 1.19 / 1.66 / 3 of 4 / **1.00** | 1.24 / 1.29 / 3 of 4 / **1.00** |
| Sparxie AS 3023 n1 | 0.16 / -0.30 / 0 of 4 / **0.00** | 0.19 / -0.26 / 0 of 4 / **0.00** |
| Yao Guang AS 3023 n1 | 0.01 / -0.44 / 1 of 7 / **0.00** | 0.00 / 0.00 / 0 of 4 / **0.00** |
| Pearl AS 3023 n1 | 0.00 / 0.00 / 2 of 4 / **1.00** | 0.00 / 0.00 / 0 of 4 / **0.00** |
| Silver Wolf LV.999 AS 3023 n1 | 0.12 / -0.46 / 0 of 4 / **0.00** | 0.02 / -0.28 / 0 of 4 / **0.00** |
| Archer AS 3023 n2 | 4.48 / 0.00 / 0 of 4 / **0.00** | 2.95 / 0.00 / 0 of 4 / **0.00** |
| Rin Tohsaka AS 3023 n2 | 5.19 / 0.00 / 0 of 4 / **0.00** | 1.42 / 0.00 / 0 of 4 / **0.00** |
| Sparkle AS 3023 n2 | 0.49 / 0.00 / 0 of 4 / **0.00** | 0.85 / 0.00 / 0 of 4 / **0.00** |
| Hyacine AS 3023 n2 | 2.60 / 0.00 / 0 of 4 / **0.00** | 1.37 / 0.00 / 0 of 4 / **0.00** |
| The Herta AS 3023 n3 | 2.22 / -2.27 / 0 of 4 / **0.00** | 0.49 / -0.36 / 0 of 4 / **0.00** |
| Anaxa AS 3023 n3 | 1.67 / -0.47 / 0 of 4 / **0.00** | 0.39 / -0.20 / 0 of 4 / **0.00** |
| Tribbie AS 3023 n3 | 1.86 / 0.00 / 0 of 4 / **0.00** | 0.47 / -0.10 / 0 of 4 / **0.00** |
| Dan Heng • Permansor Terrae AS 3023 n3 | 0.15 / -0.34 / 0 of 4 / **0.00** | 0.01 / 0.00 / 0 of 1 / **0.00** |

Set tables: simulated in this run. Relabels not allowed: 598 (SPD lowered 595, turn order 0, other 3; a relabel that leaves a set whose bonus gives SPD, or makes Poet of Mourning Collapse's 4-piece, lowers SPD: the SPD-lowering rule, decisions.md 2026-12-06).

## Finalist check: calibrated model vs simulation

The trials at the 25th / 50th / 75th percentile of each finalist plan; each changed wearer's joined end build simulated on its node at every HP scale (noise rule two-sided; refused builds count 0; a mode's wearers simulated one at a time and summed).

| Plan | Trial | Model | Sim | Wearers (model / sim) |
|---|---:|---:|---:|---|
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | 142 | +1.66 | +1.10 | Anaxa MOC 1036 n3 0.78 / 0.38; Tribbie MOC 1036 n3 0.53 / 0.25; Trailblazer MOC 1037 n1 0.18 / 0.31; Dan Heng • Permansor Terrae MOC 1036 n3 0.17 / 0.16; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | 45 | +1.76 | +1.11 | Anaxa MOC 1036 n3 0.92 / 0.27; Tribbie MOC 1036 n3 0.51 / 0.27; Trailblazer MOC 1037 n1 0.18 / 0.31; Dan Heng • Permansor Terrae MOC 1036 n3 0.15 / 0.27; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | 0 | +1.81 | +0.70 | Anaxa MOC 1036 n3 0.95 / 0.40; Tribbie MOC 1036 n3 0.54 / 0.00; Trailblazer MOC 1037 n1 0.18 / 0.31; Dan Heng • Permansor Terrae MOC 1036 n3 0.15 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 2 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 10 weeks | 34 | +1.68 | +1.27 | Anaxa MOC 1036 n3 0.96 / 0.32; Tribbie MOC 1036 n3 0.54 / 0.65; Trailblazer MOC 1037 n1 0.18 / 0.31; Trailblazer MOC 1036 n1 0.00 / 0.00; Rin Tohsaka MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 2 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 10 weeks | 12 | +1.75 | +1.50 | Anaxa MOC 1036 n3 0.92 / 0.30; Tribbie MOC 1036 n3 0.49 / 0.67; Trailblazer MOC 1037 n1 0.18 / 0.31; Dan Heng • Permansor Terrae MOC 1036 n3 0.17 / 0.22; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 2 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 10 weeks | 70 | +1.80 | +1.34 | Anaxa MOC 1036 n3 0.91 / 0.49; Tribbie MOC 1036 n3 0.53 / 0.00; Dan Heng • Permansor Terrae MOC 1036 n3 0.19 / 0.54; Trailblazer MOC 1037 n1 0.18 / 0.31; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | 134 | +1.65 | +0.68 | Anaxa MOC 1036 n3 0.97 / 0.37; Tribbie MOC 1036 n3 0.51 / 0.00; Trailblazer MOC 1037 n1 0.18 / 0.31; Trailblazer MOC 1036 n1 0.00 / 0.00; Rin Tohsaka MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | 20 | +1.75 | +1.75 | Anaxa MOC 1036 n3 0.87 / 0.46; Tribbie MOC 1036 n3 0.53 / 0.55; Trailblazer MOC 1037 n1 0.18 / 0.31; Dan Heng • Permansor Terrae MOC 1036 n3 0.17 / 0.43; Trailblazer MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | 94 | +1.81 | +1.43 | Anaxa MOC 1036 n3 0.96 / 0.29; Tribbie MOC 1036 n3 0.51 / 0.34; Trailblazer MOC 1037 n1 0.18 / 0.31; Dan Heng • Permansor Terrae MOC 1036 n3 0.16 / 0.49; Trailblazer MOC 1036 n1 0.00 / 0.00 |

## Top 5 plans by attempts (user 2026-12-25)

Each plan's median trial (by the model's total); each changed wearer's end build against the current build on 200 seeded attempts (crits, enemy targets, allies' targets and Imprisonment drawn), the expected best of 3 attempts (MoC AV to clear, a failed attempt counting the window, PF / AS uncapped points), one wearer at a time. "Counted" sums the wearers whose end build is clearly better (gain > 2 x SE and >= 1% of the roster); the others keep their pieces.

| Plan | Median trial: model | By attempts: counted | All wearers +- SE | Wearers (model; by attempts) |
|---|---:|---:|---:|---|
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 3 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 9 weeks | +1.76 | +0.34 | -0.30 +- 1.30 | Anaxa MOC 1036 n3 0.92; +0.34 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1286 AV): worth it / Tribbie MOC 1036 n3 0.51; -0.37 +- 0.17 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1500 AV): clearly worse / Trailblazer MOC 1037 n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better / Dan Heng • Permansor Terrae MOC 1036 n3 0.15; -0.31 +- 0.15 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1484 AV): clearly worse / Trailblazer MOC 1036 n1 0.00; +0.90 +- 1.16 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1243 AV): not clearly better |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 2 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 10 weeks | +1.75 | +0.43 | -4.32 +- 1.34 | Anaxa MOC 1036 n3 0.92; +0.43 +- 0.11 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1261 AV): worth it / Tribbie MOC 1036 n3 0.49; -0.37 +- 0.17 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1501 AV): clearly worse / Trailblazer MOC 1037 n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better / Dan Heng • Permansor Terrae MOC 1036 n3 0.17; -0.14 +- 0.14 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1432 AV): not clearly better / Trailblazer MOC 1036 n1 0.00; -2.65 +- 1.17 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1598 AV): clearly worse |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 4 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 8 weeks | +1.75 | +0.45 | -4.29 +- 1.23 | Anaxa MOC 1036 n3 0.87; +0.45 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1255 AV): worth it / Tribbie MOC 1036 n3 0.53; -0.29 +- 0.15 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1475 AV): not clearly better / Trailblazer MOC 1037 n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better / Dan Heng • Permansor Terrae MOC 1036 n3 0.17; -0.16 +- 0.13 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1437 AV): not clearly better / Trailblazer MOC 1036 n1 0.00; -3.20 +- 1.10 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1653 AV): clearly worse |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 3 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 9 weeks | +1.75 | +0.49 | -2.18 +- 0.78 | Anaxa MOC 1036 n3 0.83; +0.49 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1243 AV): worth it / Tribbie MOC 1036 n3 0.52; -0.36 +- 0.18 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1498 AV): clearly worse / Dan Heng • Permansor Terrae MOC 1036 n3 0.22; -0.10 +- 0.13 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1418 AV): not clearly better / Trailblazer MOC 1037 n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better / Rin Tohsaka MOC 1036 n1 0.00; -2.15 +- 0.69 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1548 AV): clearly worse |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 4 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 8 weeks | +1.74 | +0.46 | -3.24 +- 0.79 | Anaxa MOC 1036 n3 1.01; +0.46 +- 0.12 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1250 AV): worth it / Tribbie MOC 1036 n3 0.53; -0.59 +- 0.19 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1566 AV): clearly worse / Dan Heng • Permansor Terrae MOC 1036 n3 0.15; -0.36 +- 0.14 bars by attempts (best of 3, 200 seeds; herta_dhpt 1389 -> 1499 AV): clearly worse / Trailblazer MOC 1037 n1 0.05; -0.35 +- 0.03 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 377 AV): clearly worse / Rin Tohsaka MOC 1036 n1 0.00; -2.41 +- 0.75 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1574 AV): clearly worse |

Compute: 52321 sims, 24.0 min on 8 workers.
