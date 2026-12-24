# Farm plans 2026-12-24

Made by `node dist/optimize.js --farm-plans ../../.work/scripts/farmplans/starward-moc-1037-12.json,../../.work/scripts/farmplans/starward-pf-2028-4.json,../../.work/scripts/farmplans/starward-as-3023-4.json --tables ../../.work/runs-out/fp-run4-tables.json --out runs/farm-plans-2026-12-24` (framework/optimizer/farmplans.ts; method in its header and farmplans-model.ts). Export: `archive_output-2026-12-24T01-34-35.json`. 200 trials per plan; 88 five-star drops a week at 240 TP a day. Values are bars (error-bar units) summed over the modes, after calibration against the sim.

**Best plan over 12 weeks: farm Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 6 weeks: +0.79 +- 0.01 bars.** Next: Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) for 6 weeks +0.79 (too close to call: difference +0.00 +- 0.01). Mostly from Archer MOC n1 +0.59; Archer PF n2 +0.08; Silver Wolf LV.999 MOC n3 +0.07.

### What counts as a better piece

Calibrated bars per middle substat roll (farmplans-model.ts `MID_ROLL`, `rollValues`): the lines that make a farmed piece better for each wearer who gains in the best plan. A farmed piece must also carry at least the flat SPD of the piece it replaces, and keep the wearer in a set whose bonus is worth as much.

| Wearer | Part | Gain | Lines it values (bars per roll) |
|---|---|---:|---|
| Archer MOC n1 | planar | +0.59 | CRIT DMG 0.046, CRIT Rate 0.039, ATK% 0.024, ATK 0.009 |
| Archer PF n2 | planar | +0.08 | CRIT Rate 0.010, CRIT DMG 0.010, ATK% 0.008, ATK 0.003 |
| Silver Wolf LV.999 MOC n3 | cavern | +0.07 | CRIT DMG 0.082, SPD 0.079, CRIT Rate 0.077 |
| Sparkle PF n2 | cavern | +0.05 | SPD 0.070, CRIT DMG 0.012 |

**Sim check of those lines** (statsweep.ts `sweep`): the worn piece in the slot the wearer most often changes, with 1 / 2 / 3 middle rolls added to each line, simulated on the node at every HP scale (bars, mean +- SE; * = beyond 2 SE). The model column is the calibrated straight line. A row that jumps at one roll and then stays flat is a breakpoint step: what counts is crossing it, not more of the stat.

| Wearer | Slot | Line | +1 roll | +2 rolls | +3 rolls | Model (1 / 2 / 3) |
|---|---|---|---:|---:|---:|---:|
| Archer MOC n1 | Planar Sphere | CRIT DMG | +0.08 +- 0.08 | +0.08 +- 0.08 | +0.21 +- 0.09* | 0.05 / 0.09 / 0.14 |
| Archer MOC n1 | Planar Sphere | CRIT Rate | +0.26 +- 0.14 | +0.39 +- 0.09* | +0.35 +- 0.03* | 0.04 / 0.08 / 0.12 |
| Archer MOC n1 | Planar Sphere | ATK% | +0.14 +- 0.14 | +0.08 +- 0.08 | -14.29 +- 14.38 | 0.02 / 0.05 / 0.07 |
| Archer PF n2 | Planar Sphere | CRIT Rate | +0.10 +- 0.05 | +0.14 +- 0.05* | +0.15 +- 0.05* | 0.01 / 0.02 / 0.03 |
| Archer PF n2 | Planar Sphere | CRIT DMG | +0.07 +- 0.05 | +0.09 +- 0.05 | +0.10 +- 0.05 | 0.01 / 0.02 / 0.03 |
| Archer PF n2 | Planar Sphere | ATK% | +0.06 +- 0.05 | +0.08 +- 0.05 | +0.09 +- 0.05 | 0.01 / 0.02 / 0.02 |
| Silver Wolf LV.999 MOC n3 | Head | CRIT DMG | +0.09 +- 0.09 | +0.20 +- 0.11 | +0.41 +- 0.09* | 0.08 / 0.16 / 0.24 |
| Silver Wolf LV.999 MOC n3 | Head | SPD | +0.14 +- 0.08 | +0.18 +- 0.11 | +0.09 +- 0.05 | 0.08 / 0.16 / 0.24 |
| Silver Wolf LV.999 MOC n3 | Head | CRIT Rate | +0.10 +- 0.09 | +0.20 +- 0.11 | +0.41 +- 0.09* | 0.08 / 0.15 / 0.23 |
| Sparkle PF n2 | Hands | SPD | +0.06 +- 0.06 | +0.22 +- 0.06* | +0.24 +- 0.06* | 0.07 / 0.14 / 0.21 |
| Sparkle PF n2 | Hands | CRIT DMG | +0.06 +- 0.05 | +0.06 +- 0.05 | +0.07 +- 0.05 | 0.01 / 0.02 / 0.04 |

## Best plans over 12 weeks (one domain, or a cavern then a planar domain)

| Plan | Value | +- |
|---|---:|---:|
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 6 weeks | +0.79 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) for 6 weeks | +0.79 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 6 weeks | +0.79 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Pouring Blades (Firmament Frontline: Glamoth / Penacony, Land of the Dreams) for 6 weeks | +0.79 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then To Sweet Dreams (Sigonia, the Unclaimed Desolation / Izumo Gensei and Takama Divine Realm) for 6 weeks | +0.79 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Eternal Comedy (Duran, Dynasty of Running Wolves / Forge of the Kalpagni Lantern) for 6 weeks | +0.79 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 6 weeks | +0.79 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Moonlit Blood (Arcadia of Woven Dreams / Revelry by the Sea) for 6 weeks | +0.79 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) for 6 weeks | +0.79 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Gilded Recollection (Punklorde Stage Zero / City of Converging Stars) for 6 weeks | +0.79 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Bugs Incoming (Fallen Star Anchorage / Cosmic Life Sciences Institute) for 6 weeks | +0.79 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Dramatis Personae (God's Moment of Joy / Subspace ASC Center) for 6 weeks | +0.79 | 0.01 |

Domains with a set the sim has no module for (its bonus is priced as nothing, so these are undervalued if that set's bonus would help): Untoppled Walls (Space Sealing Station); Gentle Words (Celestial Differentiator); Pouring Blades (Firmament Frontline: Glamoth, Penacony, Land of the Dreams); Eternal Comedy (Duran, Dynasty of Running Wolves, Forge of the Kalpagni Lantern); Moonlit Blood (Revelry by the Sea); Gilded Recollection (City of Converging Stars); Bugs Incoming (Fallen Star Anchorage, Cosmic Life Sciences Institute); Dramatis Personae (God's Moment of Joy, Subspace ASC Center); Permafrost (Belobog of the Architects); Smelted Heart (Talia: Kingdom of Banditry); Path of the Secret Actor (The Edacious Heretic); Path of Gelid Wind (Hunter of Glacial Forest); Path of Jabbing Punch (Champion of Streetwise Boxing); Path of Drifting (Passerby of Wandering Cloud); Path of Holy Hymn (Knight of Purity Palace, Band of Sizzling Thunder); Path of Conflagration (Firesmith of Lava-Forging, Wastelander of Banditry Desert); Path of Darkness (Prisoner in Deep Confinement); Path of Cavalier (Iron Cavalry Against the Scourge); Path of Insight (Divine-Querying Master Smith).

## Each domain on its own, by week (bars; mean +- standard error)

| Domain (sets) | Kind | 1 wk | 2 wk | 4 wk | 8 wk | 12 wk |
|---|---|---:|---:|---:|---:|---:|
| Untoppled Walls (Space Sealing Station / Fleet of the Ageless) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Fruit of Evil (Rutilant Arena / Broken Keel) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Pouring Blades (Firmament Frontline: Glamoth / Penacony, Land of the Dreams) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| To Sweet Dreams (Sigonia, the Unclaimed Desolation / Izumo Gensei and Takama Divine Realm) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Eternal Comedy (Duran, Dynasty of Running Wolves / Forge of the Kalpagni Lantern) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Moonlit Blood (Arcadia of Woven Dreams / Revelry by the Sea) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Gilded Recollection (Punklorde Stage Zero / City of Converging Stars) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Bugs Incoming (Fallen Star Anchorage / Cosmic Life Sciences Institute) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Dramatis Personae (God's Moment of Joy / Subspace ASC Center) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Permafrost (Belobog of the Architects / Inert Salsotto) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.64 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) | planar | +0.47 +- 0.01 | +0.55 +- 0.01 | +0.63 +- 0.00 | +0.69 +- 0.00 | +0.72 +- 0.00 |
| Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) | planar | +0.46 +- 0.01 | +0.54 +- 0.01 | +0.63 +- 0.00 | +0.68 +- 0.00 | +0.71 +- 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) | cavern | +0.02 +- 0.00 | +0.04 +- 0.00 | +0.09 +- 0.01 | +0.15 +- 0.01 | +0.19 +- 0.01 |
| Path of Elixir Seekers (Longevous Disciple / Messenger Traversing Hackerspace) | cavern | +0.01 +- 0.00 | +0.02 +- 0.00 | +0.06 +- 0.00 | +0.09 +- 0.00 | +0.11 +- 0.00 |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) | cavern | +0.01 +- 0.00 | +0.03 +- 0.00 | +0.05 +- 0.00 | +0.09 +- 0.00 | +0.11 +- 0.00 |
| Path of Thundersurge (Warrior Goddess of Sun and Thunder / Wavestrider Captain) | cavern | +0.01 +- 0.00 | +0.03 +- 0.00 | +0.05 +- 0.00 | +0.09 +- 0.00 | +0.11 +- 0.00 |
| Path of Uncertainty (Sacerdos' Relived Ordeal / Scholar Lost in Erudition) | cavern | +0.02 +- 0.00 | +0.04 +- 0.00 | +0.06 +- 0.00 | +0.09 +- 0.00 | +0.11 +- 0.00 |
| Path of Gelid Wind (Hunter of Glacial Forest / Eagle of Twilight Line) | cavern | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Path of Jabbing Punch (Champion of Streetwise Boxing / Thief of Shooting Meteor) | cavern | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Path of Drifting (Passerby of Wandering Cloud / Musketeer of Wild Wheat) | cavern | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Path of Providence (Guard of Wuthering Snow / Genius of Brilliant Stars) | cavern | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Path of Holy Hymn (Knight of Purity Palace / Band of Sizzling Thunder) | cavern | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Path of Conflagration (Firesmith of Lava-Forging / Wastelander of Banditry Desert) | cavern | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Path of Darkness (The Ashblazing Grand Duke / Prisoner in Deep Confinement) | cavern | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Path of Dreamdive (Pioneer Diver of Dead Waters / Watchmaker, Master of Dream Machinations) | cavern | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Path of Cavalier (Iron Cavalry Against the Scourge / The Wind-Soaring Valorous) | cavern | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Path of Aria (Hero of Triumphant Song / Poet of Mourning Collapse) | cavern | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) | cavern | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Path of Insight (As Navigator Isee Sees It / Divine-Querying Master Smith) | cavern | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |

## Where the value comes from (each domain alone, 12 weeks; top 5)

### Untoppled Walls (Space Sealing Station / Fleet of the Ageless)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Archer MOC n1 | +0.63 | +0.63 | +0.00 | Planar Sphere:Space Sealing Station, Link Rope:Space Sealing Station (30%) |
| Archer PF n2 | +0.09 | +0.09 | +0.00 | Planar Sphere:Space Sealing Station, Link Rope:Space Sealing Station (29%) |

### Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Archer MOC n1 | +0.63 | +0.63 | +0.00 | Planar Sphere:Pan-Cosmic Commercial Enterprise, Link Rope:Pan-Cosmic Commercial Enterprise (30%) |
| Archer PF n2 | +0.09 | +0.09 | +0.00 | Planar Sphere:Pan-Cosmic Commercial Enterprise, Link Rope:Pan-Cosmic Commercial Enterprise (29%) |

### Fruit of Evil (Rutilant Arena / Broken Keel)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Archer MOC n1 | +0.63 | +0.63 | +0.00 | Planar Sphere:Rutilant Arena, Link Rope:Rutilant Arena (30%) |
| Archer PF n2 | +0.09 | +0.09 | +0.00 | Planar Sphere:Rutilant Arena, Link Rope:Rutilant Arena (29%) |

### Pouring Blades (Firmament Frontline: Glamoth / Penacony, Land of the Dreams)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Archer MOC n1 | +0.63 | +0.63 | +0.00 | Planar Sphere:Firmament Frontline: Glamoth, Link Rope:Firmament Frontline: Glamoth (30%) |
| Archer PF n2 | +0.09 | +0.09 | +0.00 | Planar Sphere:Firmament Frontline: Glamoth, Link Rope:Firmament Frontline: Glamoth (29%) |

### To Sweet Dreams (Sigonia, the Unclaimed Desolation / Izumo Gensei and Takama Divine Realm)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Archer MOC n1 | +0.63 | +0.63 | +0.00 | Planar Sphere:Sigonia, the Unclaimed Desolation, Link Rope:Sigonia, the Unclaimed Desolation (30%) |
| Archer PF n2 | +0.09 | +0.09 | +0.00 | Planar Sphere:Sigonia, the Unclaimed Desolation, Link Rope:Sigonia, the Unclaimed Desolation (29%) |

## Calibration (sim / model per wearer and kind)

The uncalibrated model was run with 40 trials per plan; per wearer and kind, its 12-week end builds at the median, 75th and 90th percentile and largest modelled gain were simulated. Factor = sim / model over those builds, clipped to [0, 1] (farmplans-model.ts `calibrationFactor`); a gain the sim confirms (sim > 0) in fewer than 2 probes gives 0, and a wearer with exactly one confirmed probe gets up to 3 more at the 60th / 80th / 95th percentile first; a sim of 0 is a gain within the noise unless the build was refused (counted 0, shown as "refused"). Only wearers whose builds changed are listed.

| Wearer | cavern: model / sim / confirmed / factor | planar: model / sim / confirmed / factor |
|---|---|---|
| Archer MOC n1 | 3.02 / -196.26 / 0 of 4 / **0.00** | 4.68 / 2.71 / 4 of 4 / **0.58** |
| Rin Tohsaka MOC n1 | 150.04 / -30.65 / 2 of 4 / **0.00** | 148.14 / -0.00 / 0 of 4 / **0.00** |
| Sparkle MOC n1 | 0.36 / 0.02 / 1 of 7 / **0.00** | 0.90 / -317.51 / 0 of 4 / **0.00** |
| Robin MOC n1 | 1.02 / -175.41 / 0 of 4 / **0.00** | 1.66 / 0.00 / 0 of 4 / **0.00** |
| Yao Guang MOC n3 | 1.12 / 0.00 / 0 of 4 / **0.00** | 0.86 / 0.30 / 1 of 7 / **0.00** |
| Pearl MOC n3 | 0.40 / -0.18 / 0 of 4 / **0.00** | 0.18 / 0.19 / 1 of 7 / **0.00** |
| Silver Wolf LV.999 MOC n3 | 0.70 / 0.87 / 3 of 4 / **1.00** | 0.53 / 0.00 / 0 of 4 / **0.00** |
| The Herta PF n1 | 0.11 / 0.00 / 0 of 4 / **0.00** | 0.18 / 0.00 / 0 of 4 / **0.00** |
| Herta PF n1 | 0.42 / 0.00 / 0 of 4 / **0.00** | 0.09 / 0.00 / 0 of 4 / **0.00** |
| Tribbie PF n1 | 1.64 / -0.95 / 0 of 4 / **0.00** | 1.27 / 0.00 / 0 of 4 / **0.00** |
| Hyacine PF n1 | 1.66 / 0.00 / 0 of 4 / **0.00** | 1.22 / 0.00 / 0 of 4 / **0.00** |
| Archer PF n2 | 1.23 / -1.30 / 0 of 4 / **0.00** | 1.59 / 0.43 / 2 of 4 / **0.27** |
| Rin Tohsaka PF n2 | 1.02 / -0.16 / 0 of 4 / **0.00** | 0.43 / 0.00 / 0 of 4 / **0.00** |
| Sparkle PF n2 | 1.20 / 0.64 / 3 of 4 / **0.53** | 4.20 / 0.00 / 0 of 4 / **0.00** |
| Robin PF n2 | 0.62 / 0.00 / 0 of 4 / **0.00** | 2.59 / 0.65 / 1 of 7 / **0.00** |
| Sparxie PF n3 | 0.07 / -0.05 / 0 of 4 / **0.00** | 0.06 / 0.00 / 0 of 4 / **0.00** |
| Yao Guang PF n3 | 0.02 / 0.00 / 0 of 4 / **0.00** | 0.02 / 0.00 / 0 of 4 / **0.00** |
| Pearl PF n3 | 0.14 / 0.00 / 0 of 4 / **0.00** | 0.11 / 0.00 / 0 of 4 / **0.00** |
| Silver Wolf LV.999 PF n3 | 0.01 / 0.00 / 0 of 4 / **0.00** | - |
| Sparxie AS n1 | 0.15 / -0.26 / 0 of 4 / **0.00** | 0.19 / -0.25 / 0 of 4 / **0.00** |
| Yao Guang AS n1 | 0.01 / -0.07 / 2 of 4 / **0.00** | 0.00 / 0.00 / 0 of 4 / **0.00** |
| Pearl AS n1 | 0.00 / 0.01 / 3 of 4 / **1.00** | 0.00 / 0.00 / 1 of 7 / **0.00** |
| Silver Wolf LV.999 AS n1 | 0.11 / -0.42 / 0 of 4 / **0.00** | 0.02 / -0.21 / 0 of 4 / **0.00** |
| Archer AS n2 | 4.48 / 0.00 / 0 of 4 / **0.00** | 2.95 / 0.00 / 0 of 4 / **0.00** |
| Rin Tohsaka AS n2 | 5.19 / 0.00 / 0 of 4 / **0.00** | 1.42 / 0.00 / 0 of 4 / **0.00** |
| Sparkle AS n2 | 0.49 / 0.00 / 0 of 4 / **0.00** | 0.85 / 0.00 / 0 of 4 / **0.00** |
| Hyacine AS n2 | 2.60 / 0.00 / 0 of 4 / **0.00** | 1.66 / 0.00 / 0 of 4 / **0.00** |
| The Herta AS n3 | 2.22 / -2.27 / 0 of 4 / **0.00** | 0.49 / -0.36 / 0 of 4 / **0.00** |
| Anaxa AS n3 | 1.66 / -0.47 / 0 of 4 / **0.00** | 0.35 / 0.00 / 0 of 4 / **0.00** |
| Tribbie AS n3 | 1.86 / 0.00 / 0 of 4 / **0.00** | 0.47 / -0.10 / 0 of 4 / **0.00** |
| Dan Heng • Permansor Terrae AS n3 | 0.24 / -0.26 / 0 of 4 / **0.00** | 0.10 / 0.00 / 0 of 4 / **0.00** |

Set tables: read from `fp-run4-tables.json`. Relabels not allowed: 557 (SPD lowered 555, turn order 0, other 2; a relabel that leaves a set whose bonus gives SPD, or makes Poet of Mourning Collapse's 4-piece, lowers SPD: CLAUDE.md OP2).

## Finalist check: calibrated model vs simulation

The trials at the 25th / 50th / 75th percentile of each finalist plan; each changed wearer's joined end build simulated on its node at every HP scale (noise rule two-sided; refused builds count 0; a mode's wearers simulated one at a time and summed).

| Plan | Trial | Model | Sim | Wearers (model / sim) |
|---|---:|---:|---:|---|
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 6 weeks | 150 | +0.72 | +0.66 | Archer MOC n1 0.58 / 0.66; Archer PF n2 0.08 / 0.00; Sparkle PF n2 0.03 / 0.00; Silver Wolf LV.999 MOC n3 0.02 / 0.00; Silver Wolf LV.999 PF n3 0.00 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 6 weeks | 145 | +0.78 | +0.77 | Archer MOC n1 0.56 / 0.56; Sparkle PF n2 0.12 / 0.22; Archer PF n2 0.08 / 0.00; Silver Wolf LV.999 MOC n3 0.01 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 6 weeks | 13 | +0.86 | +0.86 | Archer MOC n1 0.66 / 0.64; Archer PF n2 0.10 / 0.00; Sparkle PF n2 0.08 / 0.22; Silver Wolf LV.999 MOC n3 0.03 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) for 6 weeks | 150 | +0.72 | +0.66 | Archer MOC n1 0.58 / 0.66; Archer PF n2 0.08 / 0.00; Sparkle PF n2 0.03 / 0.00; Silver Wolf LV.999 MOC n3 0.02 / 0.00; Silver Wolf LV.999 PF n3 0.00 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) for 6 weeks | 145 | +0.78 | +0.77 | Archer MOC n1 0.56 / 0.56; Sparkle PF n2 0.12 / 0.22; Archer PF n2 0.08 / 0.00; Silver Wolf LV.999 MOC n3 0.01 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) for 6 weeks | 13 | +0.86 | +0.85 | Archer MOC n1 0.66 / 0.64; Archer PF n2 0.10 / 0.00; Sparkle PF n2 0.08 / 0.22; Silver Wolf LV.999 MOC n3 0.03 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 6 weeks | 150 | +0.72 | +0.66 | Archer MOC n1 0.58 / 0.66; Archer PF n2 0.08 / 0.00; Sparkle PF n2 0.03 / 0.00; Silver Wolf LV.999 MOC n3 0.02 / 0.00; Silver Wolf LV.999 PF n3 0.00 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 6 weeks | 145 | +0.78 | +0.77 | Archer MOC n1 0.56 / 0.56; Sparkle PF n2 0.12 / 0.22; Archer PF n2 0.08 / 0.00; Silver Wolf LV.999 MOC n3 0.01 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 6 weeks | 13 | +0.86 | +0.85 | Archer MOC n1 0.66 / 0.64; Archer PF n2 0.10 / 0.00; Sparkle PF n2 0.08 / 0.22; Silver Wolf LV.999 MOC n3 0.03 / 0.00 |

Compute: 9439 sims, 11.9 min on 10 workers.
