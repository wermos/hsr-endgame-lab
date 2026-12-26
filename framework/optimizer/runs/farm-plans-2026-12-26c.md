# Farm plans 2026-12-26

Made by `node dist/optimize.js --farm-plans basket --workers 8 --out runs/farm-plans-2026-12-26c` (framework/optimizer/farmplans.ts; method in its header and farmplans-model.ts). Export: `archive_output-2026-12-24T01-34-35.json`. 200 trials per plan; 88 five-star drops a week at 240 TP a day. Values are bars (error-bar units) summed over the modes, after calibration against the sim.

**Best plan over 12 weeks: farm Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks: +0.20 +- 0.00 bars.** Next: Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) for 6 weeks +0.20 (too close to call: difference +0.00 +- 0.00). Mostly from Trailblazer MOC 1037 n1 +0.18; Tribbie MOC 1036 n3 +0.03.

### What counts as a better piece

Calibrated bars per middle substat roll (farmplans-model.ts `MID_ROLL`, `rollValues`): the lines that make a farmed piece better for each wearer who gains in the best plan. A farmed piece must also carry at least the flat SPD of the piece it replaces, and keep the wearer in a set whose bonus is worth as much.

| Wearer | Part | Gain | Lines it values (bars per roll) |
|---|---|---:|---|
| Trailblazer MOC 1037 n1 | cavern | +0.18 | none above 0.001 (the gain is from main stats) |
| Tribbie MOC 1036 n3 | planar | +0.03 | SPD 0.001, HP% 0.001, CRIT DMG 0.001 |

**Sim check of those lines** (statsweep.ts `sweep`): the worn piece in the slot the wearer most often changes, with 1 / 2 / 3 middle rolls added to each line, simulated on the node at every HP scale (bars, mean +- SE; * = beyond 2 SE). The model column is the calibrated straight line. A row that jumps at one roll and then stays flat is a breakpoint step: what counts is crossing it, not more of the stat.

| Wearer | Slot | Line | +1 roll | +2 rolls | +3 rolls | Model (1 / 2 / 3) |
|---|---|---|---:|---:|---:|---:|
| Tribbie MOC 1036 n3 | Planar Sphere | SPD | -0.02 +- 0.05 | +0.02 +- 0.05 | +0.11 +- 0.09 | 0.00 / 0.00 / 0.00 |
| Tribbie MOC 1036 n3 | Planar Sphere | HP% | -0.01 +- 0.01 | +0.04 +- 0.05 | +0.04 +- 0.05 | 0.00 / 0.00 / 0.00 |
| Tribbie MOC 1036 n3 | Planar Sphere | CRIT DMG | -0.01 +- 0.01 | +0.04 +- 0.05 | +0.04 +- 0.05 | 0.00 / 0.00 / 0.00 |

## Best plans over 12 weeks (one domain, or a cavern then a planar domain)

| Plan | Value | +- |
|---|---:|---:|
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks | +0.20 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) for 6 weeks | +0.20 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 6 weeks | +0.20 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Moonlit Blood (Arcadia of Woven Dreams / Revelry by the Sea) for 6 weeks | +0.20 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 6 weeks | +0.20 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Permafrost (Belobog of the Architects / Inert Salsotto) for 6 weeks | +0.20 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 6 weeks | +0.20 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 6 weeks | +0.20 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) for 6 weeks | +0.20 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Pouring Blades (Firmament Frontline: Glamoth / Penacony, Land of the Dreams) for 6 weeks | +0.20 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then To Sweet Dreams (Sigonia, the Unclaimed Desolation / Izumo Gensei and Takama Divine Realm) for 6 weeks | +0.20 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Eternal Comedy (Duran, Dynasty of Running Wolves / Forge of the Kalpagni Lantern) for 6 weeks | +0.20 | 0.00 |

Domains with a set the sim has no module for (its bonus is priced as nothing, so these are undervalued if that set's bonus would help): Path of the Secret Actor (The Edacious Heretic); Path of Gelid Wind (Hunter of Glacial Forest); Path of Jabbing Punch (Champion of Streetwise Boxing); Path of Drifting (Passerby of Wandering Cloud); Path of Holy Hymn (Knight of Purity Palace, Band of Sizzling Thunder); Path of Conflagration (Firesmith of Lava-Forging, Wastelander of Banditry Desert); Path of Darkness (Prisoner in Deep Confinement); Path of Cavalier (Iron Cavalry Against the Scourge); Path of Insight (Divine-Querying Master Smith); Smelted Heart (Talia: Kingdom of Banditry); Moonlit Blood (Revelry by the Sea); Untoppled Walls (Space Sealing Station); Permafrost (Belobog of the Architects); Gentle Words (Celestial Differentiator); Pouring Blades (Firmament Frontline: Glamoth, Penacony, Land of the Dreams); Eternal Comedy (Duran, Dynasty of Running Wolves, Forge of the Kalpagni Lantern); Gilded Recollection (City of Converging Stars); Bugs Incoming (Fallen Star Anchorage, Cosmic Life Sciences Institute); Dramatis Personae (God's Moment of Joy, Subspace ASC Center).

## Each domain on its own, by week (bars; mean +- standard error)

| Domain (sets) | Kind | 1 wk | 2 wk | 4 wk | 8 wk | 12 wk |
|---|---|---:|---:|---:|---:|---:|
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) | cavern | +0.14 +- 0.00 | +0.17 +- 0.00 | +0.17 +- 0.00 | +0.18 +- 0.00 | +0.18 +- 0.00 |
| Path of Elixir Seekers (Longevous Disciple / Messenger Traversing Hackerspace) | cavern | +0.06 +- 0.00 | +0.08 +- 0.00 | +0.10 +- 0.00 | +0.12 +- 0.00 | +0.13 +- 0.00 |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) | cavern | +0.06 +- 0.00 | +0.08 +- 0.00 | +0.10 +- 0.00 | +0.12 +- 0.00 | +0.13 +- 0.00 |
| Path of Thundersurge (Warrior Goddess of Sun and Thunder / Wavestrider Captain) | cavern | +0.06 +- 0.00 | +0.08 +- 0.00 | +0.10 +- 0.00 | +0.12 +- 0.00 | +0.13 +- 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) | cavern | +0.06 +- 0.00 | +0.07 +- 0.00 | +0.09 +- 0.00 | +0.11 +- 0.00 | +0.12 +- 0.00 |
| Path of Uncertainty (Sacerdos' Relived Ordeal / Scholar Lost in Erudition) | cavern | +0.06 +- 0.00 | +0.07 +- 0.00 | +0.08 +- 0.00 | +0.10 +- 0.00 | +0.11 +- 0.00 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) | cavern | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 |
| Path of Jabbing Punch (Champion of Streetwise Boxing / Thief of Shooting Meteor) | cavern | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 |
| Path of Drifting (Passerby of Wandering Cloud / Musketeer of Wild Wheat) | cavern | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 |
| Path of Providence (Guard of Wuthering Snow / Genius of Brilliant Stars) | cavern | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 |
| Path of Holy Hymn (Knight of Purity Palace / Band of Sizzling Thunder) | cavern | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 |
| Path of Conflagration (Firesmith of Lava-Forging / Wastelander of Banditry Desert) | cavern | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 |
| Path of Darkness (The Ashblazing Grand Duke / Prisoner in Deep Confinement) | cavern | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 |
| Path of Dreamdive (Pioneer Diver of Dead Waters / Watchmaker, Master of Dream Machinations) | cavern | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 |
| Path of Cavalier (Iron Cavalry Against the Scourge / The Wind-Soaring Valorous) | cavern | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 |
| Path of Aria (Hero of Triumphant Song / Poet of Mourning Collapse) | cavern | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 |
| Path of Insight (As Navigator Isee Sees It / Divine-Querying Master Smith) | cavern | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 | +0.05 +- 0.00 |
| Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Fruit of Evil (Rutilant Arena / Broken Keel) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Moonlit Blood (Arcadia of Woven Dreams / Revelry by the Sea) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Untoppled Walls (Space Sealing Station / Fleet of the Ageless) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Permafrost (Belobog of the Architects / Inert Salsotto) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Pouring Blades (Firmament Frontline: Glamoth / Penacony, Land of the Dreams) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| To Sweet Dreams (Sigonia, the Unclaimed Desolation / Izumo Gensei and Takama Divine Realm) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Eternal Comedy (Duran, Dynasty of Running Wolves / Forge of the Kalpagni Lantern) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Gilded Recollection (Punklorde Stage Zero / City of Converging Stars) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Bugs Incoming (Fallen Star Anchorage / Cosmic Life Sciences Institute) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |
| Dramatis Personae (God's Moment of Joy / Subspace ASC Center) | planar | +0.02 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 | +0.03 +- 0.00 |

## Where the value comes from (each domain alone, 12 weeks; top 5)

### Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Trailblazer MOC 1037 n1 | +0.18 | +0.05 | +0.12 | Head:World-Remaking Deliverer, Hands:World-Remaking Deliverer, Body:World-Remaking Deliverer, Feet:World-Remaking Deliverer (100%) |

### Path of Elixir Seekers (Longevous Disciple / Messenger Traversing Hackerspace)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Sparkle MOC 1036 n1 | +0.05 | +0.05 | +0.00 | Hands:Messenger Traversing Hackerspace, Body:Messenger Traversing Hackerspace (64%) |
| Trailblazer MOC 1037 n1 | +0.05 | +0.05 | +0.00 | Head:Messenger Traversing Hackerspace, Hands:Messenger Traversing Hackerspace, Body:Longevous Disciple, Feet:Messenger Traversing Hackerspace (8%) |
| Sparkle MOC 1037 n1 | +0.02 | +0.02 | +0.00 | Hands:Messenger Traversing Hackerspace, Body:Messenger Traversing Hackerspace (67%) |

### Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Sparkle MOC 1036 n1 | +0.05 | +0.05 | +0.00 | Hands:Dreamlit Actor, Body:Dreamlit Actor (52%) |
| Trailblazer MOC 1037 n1 | +0.05 | +0.05 | +0.00 | Head:The Edacious Heretic, Hands:The Edacious Heretic, Body:Dreamlit Actor, Feet:The Edacious Heretic (8%) |
| Sparkle MOC 1037 n1 | +0.02 | +0.02 | +0.00 | Hands:Dreamlit Actor, Body:Dreamlit Actor (59%) |

### Path of Thundersurge (Warrior Goddess of Sun and Thunder / Wavestrider Captain)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Sparkle MOC 1036 n1 | +0.05 | +0.05 | +0.00 | Hands:Warrior Goddess of Sun and Thunder, Body:Warrior Goddess of Sun and Thunder (52%) |
| Trailblazer MOC 1037 n1 | +0.05 | +0.05 | +0.00 | Head:Wavestrider Captain, Hands:Wavestrider Captain, Body:Warrior Goddess of Sun and Thunder, Feet:Wavestrider Captain (8%) |
| Sparkle MOC 1037 n1 | +0.02 | +0.02 | +0.00 | Hands:Warrior Goddess of Sun and Thunder, Body:Warrior Goddess of Sun and Thunder (59%) |

### Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Trailblazer MOC 1037 n1 | +0.05 | +0.05 | +0.00 | Head:Diviner of Distant Reach, Hands:Diviner of Distant Reach, Body:Ever-Glorious Magical Girl, Feet:Diviner of Distant Reach (8%) |
| Sparkle MOC 1036 n1 | +0.05 | +0.05 | +0.00 | Hands:Diviner of Distant Reach, Body:Diviner of Distant Reach (81%) |
| Sparkle MOC 1037 n1 | +0.02 | +0.02 | +0.00 | Hands:Diviner of Distant Reach, Body:Diviner of Distant Reach (86%) |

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
| Archer MOC 1036 n1 | 0.00 / -300.95 / 0 of 4 / **0.00** | 0.00 / 0.00 / 2 of 7 / **0.26** |
| Rin Tohsaka MOC 1036 n1 | 0.00 / 0.00 / 0 of 4 / **0.00** | 0.00 / 0.00 / 4 of 4 / **0.79** |
| Sparkle MOC 1036 n1 | 0.22 / 0.21 / 4 of 4 / **0.97** | 0.48 / -69.75 / 0 of 4 / **0.00** |
| Trailblazer MOC 1036 n1 | 0.00 / 0.00 / 0 of 4 / **0.00** | 0.00 / 0.00 / 3 of 4 / **0.53** |
| Sparxie MOC 1036 n2 | 0.32 / 0.00 / 0 of 4 / **0.00** | 0.70 / 0.00 / 0 of 4 / **0.00** |
| Yao Guang MOC 1036 n2 | 0.16 / 0.00 / 0 of 4 / **0.00** | 0.14 / 0.00 / 0 of 4 / **0.00** |
| Pearl MOC 1036 n2 | 0.17 / 0.00 / 0 of 4 / **0.00** | 0.16 / 0.00 / 0 of 4 / **0.00** |
| Silver Wolf LV.999 MOC 1036 n2 | 0.42 / -0.86 / 0 of 4 / **0.00** | 0.11 / 0.00 / 0 of 4 / **0.00** |
| The Herta MOC 1036 n3 | 2.06 / -2.68 / 0 of 4 / **0.00** | 1.39 / -0.58 / 0 of 4 / **0.00** |
| Anaxa MOC 1036 n3 | 1.45 / 0.00 / 0 of 4 / **0.00** | 1.91 / -0.21 / 0 of 4 / **0.00** |
| Tribbie MOC 1036 n3 | 2.12 / -1.36 / 0 of 4 / **0.00** | 3.84 / 0.21 / 3 of 7 / **0.05** |
| Dan Heng • Permansor Terrae MOC 1036 n3 | 0.23 / 0.00 / 0 of 4 / **0.00** | 0.10 / 0.00 / 0 of 4 / **0.00** |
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
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks | 44 | +0.20 | +0.31 | Trailblazer MOC 1037 n1 0.18 / 0.31; Tribbie MOC 1036 n3 0.03 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00; Rin Tohsaka MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks | 43 | +0.20 | +0.31 | Trailblazer MOC 1037 n1 0.18 / 0.31; Tribbie MOC 1036 n3 0.03 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00; Rin Tohsaka MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks | 128 | +0.20 | +0.31 | Trailblazer MOC 1037 n1 0.18 / 0.31; Tribbie MOC 1036 n3 0.03 / 0.00; Trailblazer MOC 1036 n1 0.00 / 0.00; Rin Tohsaka MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) for 6 weeks | 44 | +0.20 | +0.31 | Trailblazer MOC 1037 n1 0.18 / 0.31; Tribbie MOC 1036 n3 0.03 / 0.00; Rin Tohsaka MOC 1036 n1 0.00 / 0.00; Archer MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) for 6 weeks | 43 | +0.20 | +0.31 | Trailblazer MOC 1037 n1 0.18 / 0.31; Tribbie MOC 1036 n3 0.03 / 0.00; Rin Tohsaka MOC 1036 n1 0.00 / 0.00; Archer MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) for 6 weeks | 128 | +0.20 | +0.31 | Trailblazer MOC 1037 n1 0.18 / 0.31; Tribbie MOC 1036 n3 0.03 / -0.15; Archer MOC 1036 n1 0.00 / 0.00; Rin Tohsaka MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 6 weeks | 44 | +0.20 | +0.31 | Trailblazer MOC 1037 n1 0.18 / 0.31; Tribbie MOC 1036 n3 0.03 / 0.00; Rin Tohsaka MOC 1036 n1 0.00 / 0.00; Archer MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 6 weeks | 43 | +0.20 | +0.31 | Trailblazer MOC 1037 n1 0.18 / 0.31; Tribbie MOC 1036 n3 0.03 / 0.00; Rin Tohsaka MOC 1036 n1 0.00 / 0.00; Archer MOC 1036 n1 0.00 / 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 6 weeks | 128 | +0.20 | +0.31 | Trailblazer MOC 1037 n1 0.18 / 0.31; Tribbie MOC 1036 n3 0.03 / -0.17; Rin Tohsaka MOC 1036 n1 0.00 / 0.00; Archer MOC 1036 n1 0.00 / 0.00 |

## Top 5 plans by attempts (user 2026-12-25)

Each plan's median trial (by the model's total); each changed wearer's end build against the current build on 200 seeded attempts (crits, enemy targets, allies' targets and Imprisonment drawn), the expected best of 3 attempts (MoC AV to clear, a failed attempt counting the window, PF / AS uncapped points), one wearer at a time. "Counted" sums the wearers whose end build is clearly better (gain > 2 x SE and >= 1% of the roster); the others keep their pieces.

| Plan | Median trial: model | By attempts: counted | All wearers +- SE | Wearers (model; by attempts) |
|---|---:|---:|---:|---|
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 6 weeks | +0.20 | +0.00 | -3.47 +- 1.34 | Trailblazer MOC 1037 n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better / Tribbie MOC 1036 n3 0.03; -0.22 +- 0.11 bars by attempts (best of 3, 200 seeds; herta_dhpt 1219 -> 1286 AV): not clearly better / Trailblazer MOC 1036 n1 0.00; -0.91 +- 1.11 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1424 AV): not clearly better / Rin Tohsaka MOC 1036 n1 0.00; -2.41 +- 0.75 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1574 AV): clearly worse |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) for 6 weeks | +0.20 | +0.00 | -6.25 +- 2.24 | Trailblazer MOC 1037 n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better / Tribbie MOC 1036 n3 0.03; -0.18 +- 0.11 bars by attempts (best of 3, 200 seeds; herta_dhpt 1219 -> 1273 AV): not clearly better / Rin Tohsaka MOC 1036 n1 0.00; -2.41 +- 0.75 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1574 AV): clearly worse / Archer MOC 1036 n1 0.00; -3.73 +- 2.11 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1705 AV): not clearly better |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 6 weeks | +0.20 | +0.00 | -7.42 +- 2.30 | Trailblazer MOC 1037 n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better / Tribbie MOC 1036 n3 0.03; -0.22 +- 0.11 bars by attempts (best of 3, 200 seeds; herta_dhpt 1219 -> 1284 AV): not clearly better / Rin Tohsaka MOC 1036 n1 0.00; -2.41 +- 0.75 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1574 AV): clearly worse / Archer MOC 1036 n1 0.00; -4.87 +- 2.17 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1819 AV): clearly worse |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Moonlit Blood (Arcadia of Woven Dreams / Revelry by the Sea) for 6 weeks | +0.20 | +0.00 | -9.42 +- 1.63 | Trailblazer MOC 1037 n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better / Tribbie MOC 1036 n3 0.03; -0.17 +- 0.10 bars by attempts (best of 3, 200 seeds; herta_dhpt 1219 -> 1269 AV): not clearly better / Rin Tohsaka MOC 1036 n1 0.00; -2.41 +- 0.75 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1574 AV): clearly worse / Archer MOC 1036 n1 0.00; -6.91 +- 1.45 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 2024 AV): clearly worse |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 6 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 6 weeks | +0.20 | +0.00 | -2.75 +- 0.79 | Trailblazer MOC 1037 n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better / Tribbie MOC 1036 n3 0.03; -0.18 +- 0.11 bars by attempts (best of 3, 200 seeds; herta_dhpt 1219 -> 1273 AV): not clearly better / Rin Tohsaka MOC 1036 n1 0.00; -2.41 +- 0.75 bars by attempts (best of 3, 200 seeds; archer_rmc 1333 -> 1574 AV): clearly worse / Dan Heng • Permansor Terrae MOC 1037 n2 0.00; -0.23 +- 0.22 bars by attempts (best of 3, 200 seeds; phainon_dhpt_sunday_bronya 1928 -> 1950 AV): not clearly better |

Compute: 51675 sims, 14.6 min on 8 workers.
