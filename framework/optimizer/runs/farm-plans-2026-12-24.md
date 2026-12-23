# Farm plans 2026-12-24 (PROTOTYPE: to be compared with the farm check before it replaces it)

Made by `node dist/optimize.js --farm-plans ../../.work/scripts/farmplans/starward-moc-1037-12.json,../../.work/scripts/farmplans/starward-pf-2028-4.json,../../.work/scripts/farmplans/starward-as-3023-4.json --out runs/farm-plans-2026-12-24` (framework/optimizer/farmplans.ts; method in its header and farmplans-model.ts). Export: `archive_output-2026-12-24T01-34-35.json`. 200 trials per plan; 88 five-star drops a week at 240 TP a day. Values are bars (error-bar units) summed over the modes, after calibration against the sim.

**Best plan over 12 weeks: farm Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 9 weeks: +0.92 +- 0.01 bars.** Next: Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 4 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 8 weeks +0.92 (too close to call: difference +0.00 +- 0.01). Mostly from Archer MOC n1 +0.61; Robin PF n2 +0.10; Archer PF n2 +0.09.

## Best plans over 12 weeks (one domain, or a cavern then a planar domain)

| Plan | Value | +- |
|---|---:|---:|
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 9 weeks | +0.92 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 4 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 8 weeks | +0.92 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 9 weeks | +0.92 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 4 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 8 weeks | +0.92 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 6 weeks | +0.92 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 6 weeks | +0.92 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 9 weeks | +0.91 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 4 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 8 weeks | +0.91 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 6 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 6 weeks | +0.91 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 2 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 10 weeks | +0.91 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) for 9 weeks | +0.91 | 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 9 weeks | +0.91 | 0.01 |

Domains with a set the sim has no module for (its bonus is priced as nothing, so these are undervalued if that set's bonus would help): Untoppled Walls (Space Sealing Station); Gentle Words (Celestial Differentiator); Pouring Blades (Firmament Frontline: Glamoth, Penacony, Land of the Dreams); Eternal Comedy (Duran, Dynasty of Running Wolves, Forge of the Kalpagni Lantern); Moonlit Blood (Revelry by the Sea); Gilded Recollection (City of Converging Stars); Bugs Incoming (Fallen Star Anchorage, Cosmic Life Sciences Institute); Dramatis Personae (God's Moment of Joy, Subspace ASC Center); Permafrost (Belobog of the Architects); Smelted Heart (Talia: Kingdom of Banditry); Path of the Secret Actor (The Edacious Heretic); Path of Gelid Wind (Hunter of Glacial Forest); Path of Jabbing Punch (Champion of Streetwise Boxing); Path of Drifting (Passerby of Wandering Cloud); Path of Holy Hymn (Knight of Purity Palace, Band of Sizzling Thunder); Path of Conflagration (Firesmith of Lava-Forging, Wastelander of Banditry Desert); Path of Darkness (Prisoner in Deep Confinement); Path of Cavalier (Iron Cavalry Against the Scourge); Path of Insight (Divine-Querying Master Smith).

## Each domain on its own, by week (bars; mean +- standard error)

| Domain (sets) | Kind | 1 wk | 2 wk | 4 wk | 8 wk | 12 wk |
|---|---|---:|---:|---:|---:|---:|
| Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) | planar | +0.53 +- 0.01 | +0.64 +- 0.01 | +0.74 +- 0.01 | +0.83 +- 0.01 | +0.89 +- 0.01 |
| Fruit of Evil (Rutilant Arena / Broken Keel) | planar | +0.53 +- 0.01 | +0.64 +- 0.01 | +0.74 +- 0.01 | +0.83 +- 0.01 | +0.89 +- 0.01 |
| Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) | planar | +0.53 +- 0.01 | +0.63 +- 0.01 | +0.74 +- 0.01 | +0.83 +- 0.01 | +0.88 +- 0.01 |
| Untoppled Walls (Space Sealing Station / Fleet of the Ageless) | planar | +0.53 +- 0.01 | +0.63 +- 0.01 | +0.74 +- 0.01 | +0.82 +- 0.01 | +0.87 +- 0.01 |
| Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) | planar | +0.53 +- 0.01 | +0.63 +- 0.01 | +0.74 +- 0.01 | +0.82 +- 0.01 | +0.87 +- 0.01 |
| Pouring Blades (Firmament Frontline: Glamoth / Penacony, Land of the Dreams) | planar | +0.53 +- 0.01 | +0.63 +- 0.01 | +0.74 +- 0.01 | +0.82 +- 0.01 | +0.87 +- 0.01 |
| To Sweet Dreams (Sigonia, the Unclaimed Desolation / Izumo Gensei and Takama Divine Realm) | planar | +0.53 +- 0.01 | +0.63 +- 0.01 | +0.74 +- 0.01 | +0.82 +- 0.01 | +0.87 +- 0.01 |
| Eternal Comedy (Duran, Dynasty of Running Wolves / Forge of the Kalpagni Lantern) | planar | +0.53 +- 0.01 | +0.63 +- 0.01 | +0.74 +- 0.01 | +0.82 +- 0.01 | +0.87 +- 0.01 |
| Moonlit Blood (Arcadia of Woven Dreams / Revelry by the Sea) | planar | +0.53 +- 0.01 | +0.63 +- 0.01 | +0.74 +- 0.01 | +0.82 +- 0.01 | +0.87 +- 0.01 |
| Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) | planar | +0.53 +- 0.01 | +0.63 +- 0.01 | +0.74 +- 0.01 | +0.82 +- 0.01 | +0.87 +- 0.01 |
| Gilded Recollection (Punklorde Stage Zero / City of Converging Stars) | planar | +0.53 +- 0.01 | +0.63 +- 0.01 | +0.74 +- 0.01 | +0.82 +- 0.01 | +0.87 +- 0.01 |
| Bugs Incoming (Fallen Star Anchorage / Cosmic Life Sciences Institute) | planar | +0.53 +- 0.01 | +0.63 +- 0.01 | +0.74 +- 0.01 | +0.82 +- 0.01 | +0.87 +- 0.01 |
| Dramatis Personae (God's Moment of Joy / Subspace ASC Center) | planar | +0.53 +- 0.01 | +0.63 +- 0.01 | +0.74 +- 0.01 | +0.82 +- 0.01 | +0.87 +- 0.01 |
| Permafrost (Belobog of the Architects / Inert Salsotto) | planar | +0.53 +- 0.01 | +0.63 +- 0.01 | +0.74 +- 0.01 | +0.82 +- 0.01 | +0.87 +- 0.01 |
| Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) | planar | +0.52 +- 0.01 | +0.62 +- 0.01 | +0.73 +- 0.01 | +0.81 +- 0.01 | +0.86 +- 0.01 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) | cavern | +0.02 +- 0.00 | +0.05 +- 0.00 | +0.09 +- 0.01 | +0.15 +- 0.01 | +0.19 +- 0.01 |
| Path of Elixir Seekers (Longevous Disciple / Messenger Traversing Hackerspace) | cavern | +0.01 +- 0.00 | +0.03 +- 0.00 | +0.06 +- 0.00 | +0.10 +- 0.00 | +0.12 +- 0.00 |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) | cavern | +0.01 +- 0.00 | +0.03 +- 0.00 | +0.05 +- 0.00 | +0.09 +- 0.00 | +0.12 +- 0.00 |
| Path of Thundersurge (Warrior Goddess of Sun and Thunder / Wavestrider Captain) | cavern | +0.01 +- 0.00 | +0.03 +- 0.00 | +0.05 +- 0.00 | +0.09 +- 0.00 | +0.12 +- 0.00 |
| Path of Uncertainty (Sacerdos' Relived Ordeal / Scholar Lost in Erudition) | cavern | +0.02 +- 0.00 | +0.04 +- 0.00 | +0.06 +- 0.00 | +0.10 +- 0.00 | +0.11 +- 0.00 |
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

### Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Archer MOC n1 | +0.63 | +0.63 | +0.00 | Planar Sphere:Bone Collection's Serene Demesne, Link Rope:Bone Collection's Serene Demesne (30%) |
| Robin PF n2 | +0.11 | +0.11 | +0.00 | Planar Sphere:Giant Tree of Rapt Brooding, Link Rope:Giant Tree of Rapt Brooding (21%) |
| Archer PF n2 | +0.09 | +0.09 | +0.00 | Planar Sphere:Bone Collection's Serene Demesne, Link Rope:Bone Collection's Serene Demesne (29%) |
| Pearl MOC n3 | +0.03 | +0.03 | +0.00 | Planar Sphere:Bone Collection's Serene Demesne (31%) |
| Yao Guang MOC n3 | +0.03 | +0.01 | +0.02 | Planar Sphere:Bone Collection's Serene Demesne (12%) |

### Fruit of Evil (Rutilant Arena / Broken Keel)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Archer MOC n1 | +0.63 | +0.63 | +0.00 | Planar Sphere:Rutilant Arena, Link Rope:Rutilant Arena (30%) |
| Robin PF n2 | +0.11 | +0.11 | +0.00 | Planar Sphere:Broken Keel, Link Rope:Broken Keel (21%) |
| Archer PF n2 | +0.09 | +0.09 | +0.00 | Planar Sphere:Rutilant Arena, Link Rope:Rutilant Arena (29%) |
| Pearl MOC n3 | +0.03 | +0.03 | +0.00 | Planar Sphere:Rutilant Arena (31%) |
| Yao Guang MOC n3 | +0.02 | +0.01 | +0.01 | Planar Sphere:Rutilant Arena (12%) |

### Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Archer MOC n1 | +0.63 | +0.63 | +0.00 | Planar Sphere:Lushaka, the Sunken Seas, Link Rope:Lushaka, the Sunken Seas (30%) |
| Robin PF n2 | +0.11 | +0.11 | +0.00 | Planar Sphere:The Wondrous BananAmusement Park, Link Rope:The Wondrous BananAmusement Park (21%) |
| Archer PF n2 | +0.09 | +0.09 | +0.00 | Planar Sphere:The Wondrous BananAmusement Park, Link Rope:Lushaka, the Sunken Seas (47%) |
| Pearl MOC n3 | +0.03 | +0.03 | +0.00 | Planar Sphere:The Wondrous BananAmusement Park (30%) |
| Yao Guang MOC n3 | +0.02 | +0.01 | +0.01 | Link Rope:Lushaka, the Sunken Seas (13%) |

### Untoppled Walls (Space Sealing Station / Fleet of the Ageless)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Archer MOC n1 | +0.63 | +0.63 | +0.00 | Planar Sphere:Space Sealing Station, Link Rope:Space Sealing Station (30%) |
| Robin PF n2 | +0.11 | +0.11 | +0.00 | Planar Sphere:Fleet of the Ageless, Link Rope:Fleet of the Ageless (21%) |
| Archer PF n2 | +0.09 | +0.09 | +0.00 | Planar Sphere:Space Sealing Station, Link Rope:Space Sealing Station (29%) |
| Pearl MOC n3 | +0.03 | +0.03 | +0.00 | Planar Sphere:Space Sealing Station (25%) |
| Yao Guang MOC n3 | +0.01 | +0.01 | +0.00 | Planar Sphere:Space Sealing Station (15%) |

### Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Archer MOC n1 | +0.63 | +0.63 | +0.00 | Planar Sphere:Pan-Cosmic Commercial Enterprise, Link Rope:Pan-Cosmic Commercial Enterprise (30%) |
| Robin PF n2 | +0.11 | +0.11 | +0.00 | Planar Sphere:Celestial Differentiator, Link Rope:Celestial Differentiator (21%) |
| Archer PF n2 | +0.09 | +0.09 | +0.00 | Planar Sphere:Pan-Cosmic Commercial Enterprise, Link Rope:Pan-Cosmic Commercial Enterprise (29%) |
| Pearl MOC n3 | +0.03 | +0.03 | +0.00 | Planar Sphere:Pan-Cosmic Commercial Enterprise (25%) |
| Yao Guang MOC n3 | +0.01 | +0.01 | +0.00 | Planar Sphere:Pan-Cosmic Commercial Enterprise (15%) |

## Calibration (sim / model per wearer and kind)

The uncalibrated model was run with 40 trials per plan; per wearer and kind, its 12-week end builds at the median, 75th and 90th percentile and largest modelled gain were simulated. Factor = sim / model over those builds, clipped to [0, 1] (farmplans-model.ts `calibrationFactor`); a sim of 0 is a gain within the noise unless the build was refused (counted 0, shown as "refused"). Only wearers whose builds changed are listed.

| Wearer | cavern: model / sim / factor | planar: model / sim / factor |
|---|---|---|
| Archer MOC n1 | 3.02 / -196.26 / **0.00** | 4.68 / 2.71 / **0.58** |
| Rin Tohsaka MOC n1 | 150.04 / -30.65 / **0.00** | 148.14 / -0.00 / **0.00** |
| Sparkle MOC n1 | 0.21 / 0.02 / **0.10** | 0.90 / -317.51 / **0.00** |
| Robin MOC n1 | 1.02 / -175.41 / **0.00** | 1.66 / 0.00 / **0.00** |
| Yao Guang MOC n3 | 1.12 / 0.00 / **0.00** | 0.50 / 0.30 / **0.60** |
| Pearl MOC n3 | 0.40 / -0.18 / **0.00** | 0.11 / 0.19 / **1.00** |
| Silver Wolf LV.999 MOC n3 | 0.70 / 0.87 / **1.00** | 0.53 / 0.00 / **0.00** |
| The Herta PF n1 | 0.11 / 0.00 / **0.00** | 0.18 / 0.00 / **0.00** |
| Herta PF n1 | 0.42 / 0.00 / **0.00** | 0.09 / 0.00 / **0.00** |
| Tribbie PF n1 | 1.64 / -0.95 / **0.00** | 1.27 / 0.00 / **0.00** |
| Hyacine PF n1 | 1.66 / 0.00 / **0.00** | 1.22 / 0.00 / **0.00** |
| Archer PF n2 | 1.23 / -1.30 / **0.00** | 1.59 / 0.43 / **0.27** |
| Rin Tohsaka PF n2 | 1.02 / -0.16 / **0.00** | 0.43 / 0.00 / **0.00** |
| Sparkle PF n2 | 1.20 / 0.64 / **0.53** | 4.20 / 0.00 / **0.00** |
| Robin PF n2 | 0.62 / 0.00 / **0.00** | 1.58 / 0.65 / **0.41** |
| Sparxie PF n3 | 0.07 / -0.05 / **0.00** | 0.06 / 0.00 / **0.00** |
| Yao Guang PF n3 | 0.02 / 0.00 / **0.00** | 0.02 / 0.00 / **0.00** |
| Pearl PF n3 | 0.14 / 0.00 / **0.00** | 0.11 / 0.00 / **0.00** |
| Silver Wolf LV.999 PF n3 | 0.01 / 0.00 / **0.00** | - |
| Sparxie AS n1 | 0.15 / -0.26 / **0.00** | 0.19 / -0.25 / **0.00** |
| Yao Guang AS n1 | 0.01 / -0.07 / **0.00** | 0.00 / 0.00 / **0.00** |
| Pearl AS n1 | 0.00 / 0.01 / **1.00** | 0.00 / 0.00 / **0.81** |
| Silver Wolf LV.999 AS n1 | 0.11 / -0.42 / **0.00** | 0.02 / -0.21 / **0.00** |
| Archer AS n2 | 4.48 / 0.00 / **0.00** | 2.95 / 0.00 / **0.00** |
| Rin Tohsaka AS n2 | 5.19 / 0.00 / **0.00** | 1.42 / 0.00 / **0.00** |
| Sparkle AS n2 | 0.49 / 0.00 / **0.00** | 0.85 / 0.00 / **0.00** |
| Hyacine AS n2 | 2.60 / 0.00 / **0.00** | 1.66 / 0.00 / **0.00** |
| The Herta AS n3 | 2.22 / -2.27 / **0.00** | 0.49 / -0.36 / **0.00** |
| Anaxa AS n3 | 1.66 / -0.47 / **0.00** | 0.35 / 0.00 / **0.00** |
| Tribbie AS n3 | 1.86 / 0.00 / **0.00** | 0.47 / -0.10 / **0.00** |
| Dan Heng • Permansor Terrae AS n3 | 0.24 / -0.26 / **0.00** | 0.10 / 0.00 / **0.00** |

Set tables: simulated in this run. Relabels not allowed: 557 (SPD lowered 555, turn order 0, other 2; a relabel that leaves a set whose bonus gives SPD, or makes Poet of Mourning Collapse's 4-piece, lowers SPD: CLAUDE.md OP2).

## Finalist check: calibrated model vs simulation

The trials at the 25th / 50th / 75th percentile of each finalist plan; each changed wearer's joined end build simulated on its node at every HP scale (noise rule two-sided; refused builds count 0; a mode's wearers simulated one at a time and summed).

| Plan | Trial | Model | Sim | Wearers (model / sim) |
|---|---:|---:|---:|---|
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 9 weeks | 56 | +0.83 | +0.75 | Archer MOC n1 0.59 / 0.73; Archer PF n2 0.09 / 0.00; Robin PF n2 0.06 / 0.00; Sparkle PF n2 0.05 / 0.00; Pearl MOC n3 0.02 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 9 weeks | 43 | +0.92 | +0.64 | Archer MOC n1 0.62 / 0.64; Robin PF n2 0.16 / 0.00; Archer PF n2 0.11 / 0.00; Pearl MOC n3 0.02 / 0.00; Pearl AS n1 0.00 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 9 weeks | 126 | +1.00 | +1.36 | Archer MOC n1 0.63 / 0.63; Robin PF n2 0.24 / 0.73; Archer PF n2 0.09 / 0.00; Pearl MOC n3 0.04 / 0.00; Pearl AS n1 0.00 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 4 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 8 weeks | 37 | +0.82 | +0.72 | Archer MOC n1 0.62 / 0.72; Archer PF n2 0.10 / 0.00; Robin PF n2 0.06 / 0.00; Pearl MOC n3 0.02 / 0.00; Sparkle PF n2 0.01 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 4 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 8 weeks | 47 | +0.92 | +0.70 | Archer MOC n1 0.64 / 0.55; Archer PF n2 0.10 / 0.15; Robin PF n2 0.08 / 0.00; Sparkle PF n2 0.06 / 0.00; Pearl MOC n3 0.03 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 4 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 8 weeks | 118 | +1.00 | +0.56 | Archer MOC n1 0.64 / 0.56; Robin PF n2 0.17 / 0.00; Archer PF n2 0.10 / 0.00; Sparkle PF n2 0.07 / 0.00; Pearl MOC n3 0.02 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 9 weeks | 56 | +0.83 | +1.04 | Archer MOC n1 0.59 / 0.85; Archer PF n2 0.09 / 0.17; Robin PF n2 0.06 / 0.00; Sparkle PF n2 0.05 / 0.00; Pearl MOC n3 0.02 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 9 weeks | 133 | +0.91 | +1.12 | Archer MOC n1 0.56 / 0.85; Yao Guang MOC n3 0.17 / 0.27; Archer PF n2 0.10 / 0.00; Robin PF n2 0.06 / 0.00; Pearl MOC n3 0.03 / 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) for 3 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 9 weeks | 141 | +1.00 | +0.81 | Archer MOC n1 0.59 / 0.79; Robin PF n2 0.18 / 0.00; Silver Wolf LV.999 MOC n3 0.09 / 0.00; Archer PF n2 0.08 / 0.00; Sparkle PF n2 0.04 / 0.00 |

Compute: 57058 sims, 36.0 min on 10 workers.
