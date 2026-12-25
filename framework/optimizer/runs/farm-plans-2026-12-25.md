# Farm plans 2026-12-25

Made by `node dist/optimize.js --farm-plans runs/starward-moc-1037-12.json --workers 6 --out runs/farm-plans-2026-12-25` (framework/optimizer/farmplans.ts; method in its header and farmplans-model.ts). Export: `archive_output-2026-12-24T01-34-35.json`. 200 trials per plan; 88 five-star drops a week at 240 TP a day. Values are bars (error-bar units) summed over the modes, after calibration against the sim.

**Best plan over 12 weeks: farm Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 12 weeks: +0.18 +- 0.00 bars.** Next: Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 1 weeks +0.18 (too close to call: difference +0.00 +- 0.00). Mostly from Trailblazer MOC n1 +0.18.

### What counts as a better piece

Calibrated bars per middle substat roll (farmplans-model.ts `MID_ROLL`, `rollValues`): the lines that make a farmed piece better for each wearer who gains in the best plan. A farmed piece must also carry at least the flat SPD of the piece it replaces, and keep the wearer in a set whose bonus is worth as much.

| Wearer | Part | Gain | Lines it values (bars per roll) |
|---|---|---:|---|
| Trailblazer MOC n1 | cavern | +0.18 | none above 0.001 (the gain is from main stats) |

## Best plans over 12 weeks (one domain, or a cavern then a planar domain)

| Plan | Value | +- |
|---|---:|---:|
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 12 weeks | +0.18 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 1 weeks | +0.18 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 1 weeks | +0.18 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) for 1 weeks | +0.18 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Permafrost (Belobog of the Architects / Inert Salsotto) for 1 weeks | +0.18 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Fruit of Evil (Rutilant Arena / Broken Keel) for 1 weeks | +0.18 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Pouring Blades (Firmament Frontline: Glamoth / Penacony, Land of the Dreams) for 1 weeks | +0.18 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then To Sweet Dreams (Sigonia, the Unclaimed Desolation / Izumo Gensei and Takama Divine Realm) for 1 weeks | +0.18 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Eternal Comedy (Duran, Dynasty of Running Wolves / Forge of the Kalpagni Lantern) for 1 weeks | +0.18 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) for 1 weeks | +0.18 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) for 1 weeks | +0.18 | 0.00 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Moonlit Blood (Arcadia of Woven Dreams / Revelry by the Sea) for 1 weeks | +0.18 | 0.00 |

Domains with a set the sim has no module for (its bonus is priced as nothing, so these are undervalued if that set's bonus would help): Path of the Secret Actor (The Edacious Heretic); Path of Gelid Wind (Hunter of Glacial Forest); Path of Jabbing Punch (Champion of Streetwise Boxing); Path of Drifting (Passerby of Wandering Cloud); Path of Holy Hymn (Knight of Purity Palace, Band of Sizzling Thunder); Path of Conflagration (Firesmith of Lava-Forging, Wastelander of Banditry Desert); Path of Darkness (Prisoner in Deep Confinement); Path of Cavalier (Iron Cavalry Against the Scourge); Path of Insight (Divine-Querying Master Smith); Untoppled Walls (Space Sealing Station); Smelted Heart (Talia: Kingdom of Banditry); Gentle Words (Celestial Differentiator); Permafrost (Belobog of the Architects); Pouring Blades (Firmament Frontline: Glamoth, Penacony, Land of the Dreams); Eternal Comedy (Duran, Dynasty of Running Wolves, Forge of the Kalpagni Lantern); Moonlit Blood (Revelry by the Sea); Gilded Recollection (City of Converging Stars); Bugs Incoming (Fallen Star Anchorage, Cosmic Life Sciences Institute); Dramatis Personae (God's Moment of Joy, Subspace ASC Center).

## Each domain on its own, by week (bars; mean +- standard error)

| Domain (sets) | Kind | 1 wk | 2 wk | 4 wk | 8 wk | 12 wk |
|---|---|---:|---:|---:|---:|---:|
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) | cavern | +0.14 +- 0.00 | +0.17 +- 0.00 | +0.17 +- 0.00 | +0.18 +- 0.00 | +0.18 +- 0.00 |
| Path of Elixir Seekers (Longevous Disciple / Messenger Traversing Hackerspace) | cavern | +0.05 +- 0.00 | +0.06 +- 0.00 | +0.07 +- 0.00 | +0.07 +- 0.00 | +0.08 +- 0.00 |
| Path of Thundersurge (Warrior Goddess of Sun and Thunder / Wavestrider Captain) | cavern | +0.05 +- 0.00 | +0.06 +- 0.00 | +0.07 +- 0.00 | +0.07 +- 0.00 | +0.08 +- 0.00 |
| Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic) | cavern | +0.05 +- 0.00 | +0.06 +- 0.00 | +0.07 +- 0.00 | +0.07 +- 0.00 | +0.08 +- 0.00 |
| Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach) | cavern | +0.06 +- 0.00 | +0.06 +- 0.00 | +0.06 +- 0.00 | +0.07 +- 0.00 | +0.07 +- 0.00 |
| Path of Uncertainty (Sacerdos' Relived Ordeal / Scholar Lost in Erudition) | cavern | +0.06 +- 0.00 | +0.06 +- 0.00 | +0.06 +- 0.00 | +0.07 +- 0.00 | +0.07 +- 0.00 |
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
| Untoppled Walls (Space Sealing Station / Fleet of the Ageless) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Permafrost (Belobog of the Architects / Inert Salsotto) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Fruit of Evil (Rutilant Arena / Broken Keel) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Pouring Blades (Firmament Frontline: Glamoth / Penacony, Land of the Dreams) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| To Sweet Dreams (Sigonia, the Unclaimed Desolation / Izumo Gensei and Takama Divine Realm) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Eternal Comedy (Duran, Dynasty of Running Wolves / Forge of the Kalpagni Lantern) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Famished Worker (Lushaka, the Sunken Seas / The Wondrous BananAmusement Park) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Unceasing Strife (Bone Collection's Serene Demesne / Giant Tree of Rapt Brooding) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Moonlit Blood (Arcadia of Woven Dreams / Revelry by the Sea) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Within the West Wind (Amphoreus, The Eternal Land / Tengoku@Livestream) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Gilded Recollection (Punklorde Stage Zero / City of Converging Stars) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Bugs Incoming (Fallen Star Anchorage / Cosmic Life Sciences Institute) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |
| Dramatis Personae (God's Moment of Joy / Subspace ASC Center) | planar | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 | +0.00 +- 0.00 |

## Where the value comes from (each domain alone, 12 weeks; top 5)

### Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Trailblazer MOC n1 | +0.18 | +0.05 | +0.12 | Head:World-Remaking Deliverer, Hands:World-Remaking Deliverer, Body:World-Remaking Deliverer, Feet:World-Remaking Deliverer (100%) |

### Path of Elixir Seekers (Longevous Disciple / Messenger Traversing Hackerspace)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Trailblazer MOC n1 | +0.05 | +0.05 | +0.00 | Head:Messenger Traversing Hackerspace, Hands:Messenger Traversing Hackerspace, Body:Longevous Disciple, Feet:Messenger Traversing Hackerspace (8%) |
| Sparkle MOC n1 | +0.02 | +0.02 | +0.00 | Hands:Messenger Traversing Hackerspace, Body:Messenger Traversing Hackerspace (67%) |

### Path of Thundersurge (Warrior Goddess of Sun and Thunder / Wavestrider Captain)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Trailblazer MOC n1 | +0.05 | +0.05 | +0.00 | Head:Wavestrider Captain, Hands:Wavestrider Captain, Body:Warrior Goddess of Sun and Thunder, Feet:Wavestrider Captain (8%) |
| Sparkle MOC n1 | +0.02 | +0.02 | +0.00 | Hands:Warrior Goddess of Sun and Thunder, Body:Warrior Goddess of Sun and Thunder (59%) |

### Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Trailblazer MOC n1 | +0.05 | +0.05 | +0.00 | Head:The Edacious Heretic, Hands:The Edacious Heretic, Body:Dreamlit Actor, Feet:The Edacious Heretic (8%) |
| Sparkle MOC n1 | +0.02 | +0.02 | +0.00 | Hands:Dreamlit Actor, Body:Dreamlit Actor (59%) |

### Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Trailblazer MOC n1 | +0.05 | +0.05 | +0.00 | Head:Diviner of Distant Reach, Hands:Diviner of Distant Reach, Body:Ever-Glorious Magical Girl, Feet:Diviner of Distant Reach (8%) |
| Sparkle MOC n1 | +0.02 | +0.02 | +0.00 | Hands:Diviner of Distant Reach, Body:Diviner of Distant Reach (86%) |

## Calibration (sim / model per wearer and kind)

The uncalibrated model was run with 40 trials per plan; per wearer and kind, its 12-week end builds at the median, 75th and 90th percentile and largest modelled gain were simulated. Factor = sim / model over those builds, clipped to [0, 1] (farmplans-model.ts `calibrationFactor`); a gain the sim confirms (sim > 0) in fewer than 2 probes gives 0, and a wearer with exactly one confirmed probe gets up to 3 more at the 60th / 80th / 95th percentile first; a sim of 0 is a gain within the noise unless the build was refused (counted 0, shown as "refused"). Only wearers whose builds changed are listed.

| Wearer | cavern: model / sim / confirmed / factor | planar: model / sim / confirmed / factor |
|---|---|---|
| Archer MOC n1 | 1.42 / 0.00 / 0 of 4 / **0.00** | 1.67 / -0.94 / 0 of 4 / **0.00** |
| Rin Tohsaka MOC n1 | 0.00 / 0.00 / 0 of 4 / **0.00** | 0.00 / -0.00 / 0 of 4 / **0.00** |
| Sparkle MOC n1 | 342.75 / 0.24 / 2 of 7 / **0.00** | 444.69 / -102.20 / 2 of 7 / **0.00** |
| Trailblazer MOC n1 | 2.41 / 0.61 / 2 of 7 / **0.25** | 0.00 / -0.00 / 0 of 4 / **0.00** |
| Phainon MOC n2 | 2.36 / -16.38 / 0 of 4 / **0.00** | 1.33 / -3.43 / 2 of 7 / **0.00** |
| Dan Heng • Permansor Terrae MOC n2 | 0.56 / -3.07 / 0 of 4 / **0.00** | 0.11 / -2.01 / 1 of 7 / **0.00** |
| Sunday MOC n2 | 19.27 / -6.40 / 0 of 4 / **0.00** | 18.52 / -8.96 / 0 of 4 / **0.00** |
| Sparxie MOC n3 | 0.74 / 0.00 / 0 of 4 / **0.00** | 0.49 / 0.00 / 0 of 4 / **0.00** |
| Yao Guang MOC n3 | 0.19 / -0.07 / 0 of 4 / **0.00** | 0.20 / -0.66 / 0 of 4 / **0.00** |
| Pearl MOC n3 | 0.00 / 0.00 / 0 of 4 / **0.00** | 0.26 / 0.09 / 1 of 7 / **0.00** |
| Silver Wolf LV.999 MOC n3 | 0.32 / -0.14 / 0 of 4 / **0.00** | 0.23 / 0.00 / 0 of 4 / **0.00** |

Set tables: simulated in this run. Relabels not allowed: 199 (SPD lowered 198, turn order 0, other 1; a relabel that leaves a set whose bonus gives SPD, or makes Poet of Mourning Collapse's 4-piece, lowers SPD: CLAUDE.md OP2).

## Finalist check: calibrated model vs simulation

The trials at the 25th / 50th / 75th percentile of each finalist plan; each changed wearer's joined end build simulated on its node at every HP scale (noise rule two-sided; refused builds count 0; a mode's wearers simulated one at a time and summed).

| Plan | Trial | Model | Sim | Wearers (model / sim) |
|---|---:|---:|---:|---|
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 12 weeks | 31 | +0.18 | +0.31 | Trailblazer MOC n1 0.18 / 0.31 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 12 weeks | 88 | +0.18 | +0.31 | Trailblazer MOC n1 0.18 / 0.31 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 12 weeks | 145 | +0.18 | +0.31 | Trailblazer MOC n1 0.18 / 0.31 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 1 weeks | 25 | +0.18 | +0.31 | Trailblazer MOC n1 0.18 / 0.31 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 1 weeks | 86 | +0.18 | +0.31 | Trailblazer MOC n1 0.18 / 0.31 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 1 weeks | 145 | +0.18 | +0.31 | Trailblazer MOC n1 0.18 / 0.31 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 1 weeks | 25 | +0.18 | +0.31 | Trailblazer MOC n1 0.18 / 0.31 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 1 weeks | 86 | +0.18 | +0.31 | Trailblazer MOC n1 0.18 / 0.31 |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 1 weeks | 145 | +0.18 | +0.31 | Trailblazer MOC n1 0.18 / 0.31 |

## Top 5 plans by attempts (user 2026-12-25)

Each plan's median trial (by the model's total); each changed wearer's end build against the current build on 200 seeded attempts (crits, enemy targets, allies' targets and Imprisonment drawn), the expected best of 3 attempts (MoC AV to clear, a failed attempt counting the window, PF / AS uncapped points), one wearer at a time. "Counted" sums the wearers whose end build is clearly better (gain > 2 x SE and >= 1% of the roster); the others keep their pieces.

| Plan | Median trial: model | By attempts: counted | All wearers +- SE | Wearers (model; by attempts) |
|---|---:|---:|---:|---|
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 12 weeks | +0.18 | +0.00 | +0.07 +- 0.02 | Trailblazer MOC n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Untoppled Walls (Space Sealing Station / Fleet of the Ageless) for 1 weeks | +0.18 | +0.00 | +0.07 +- 0.02 | Trailblazer MOC n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Smelted Heart (Talia: Kingdom of Banditry / Sprightly Vonwacq) for 1 weeks | +0.18 | +0.00 | +0.07 +- 0.02 | Trailblazer MOC n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Gentle Words (Pan-Cosmic Commercial Enterprise / Celestial Differentiator) for 1 weeks | +0.18 | +0.00 | +0.07 +- 0.02 | Trailblazer MOC n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better |
| Path of Hidden Salvation (World-Remaking Deliverer / Self-Enshrouded Recluse) for 11 weeks, then Permafrost (Belobog of the Architects / Inert Salsotto) for 1 weeks | +0.18 | +0.00 | +0.07 +- 0.02 | Trailblazer MOC n1 0.18; +0.07 +- 0.02 bars by attempts (best of 3, 200 seeds; archer_rmc 342 -> 335 AV): not clearly better |

Compute: 22576 sims, 23.0 min on 6 workers.
