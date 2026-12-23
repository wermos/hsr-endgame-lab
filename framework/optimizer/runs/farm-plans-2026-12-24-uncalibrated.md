# Farm plans 2026-12-24 (PROTOTYPE: to be compared with the farm check before it replaces it)

Made by `node dist/optimize.js --farm-plans ../../.work/scripts/farmplans/starward-moc-1037-12.json,../../.work/scripts/farmplans/starward-pf-2028-4.json,../../.work/scripts/farmplans/starward-as-3023-4.json --out runs/farm-plans-2026-12-24` (framework/optimizer/farmplans.ts; method in its header and farmplans-model.ts). Export: `archive_output-2026-12-20T02-01-15.json`. 200 trials per plan; drops per week 88 (cavern) / 88 (planar) at 240 TP a day.

**Best plan: farm Path of Elixir Seekers (cavern) for 4 weeks: +49.81 +- 0.13 bars (model price).** Next cavern: Path of the Secret Actor +49.47 (difference +0.35 +- 0.03, paired: clear). Best planar: Unceasing Strife +41.36 (difference +8.45 +- 0.14: clear). Mostly from Rin Tohsaka MOC n1 +44.74 (stats +44.40, set +0.35); Rin Tohsaka AS n2 +0.80 (stats +0.80, set +0.00); Archer AS n2 +0.73 (stats +0.73, set +0.00).

## Plans by value (bars, model price; mean +- standard error over the trials)

| Domain | Kind | 1 wk | 2 wk | 4 wk | 8 wk | per 40 TP at 4 wk |
|---|---|---:|---:|---:|---:|---:|
| Path of Elixir Seekers | cavern | +33.07 +- 0.96 | +44.81 +- 0.44 | +49.81 +- 0.13 | +51.97 +- 0.05 | 0.2965 |
| Path of the Secret Actor | cavern | +33.20 +- 0.95 | +44.52 +- 0.43 | +49.47 +- 0.14 | +51.64 +- 0.05 | 0.2944 |
| Path of Thundersurge | cavern | +33.12 +- 0.95 | +44.46 +- 0.43 | +49.43 +- 0.14 | +51.62 +- 0.05 | 0.2942 |
| Path of Possession | cavern | +32.92 +- 0.96 | +44.49 +- 0.44 | +49.39 +- 0.13 | +51.51 +- 0.05 | 0.2940 |
| Path of Uncertainty | cavern | +32.37 +- 0.95 | +43.81 +- 0.43 | +49.11 +- 0.17 | +51.72 +- 0.07 | 0.2923 |
| Path of Gelid Wind | cavern | +25.03 +- 1.00 | +35.52 +- 0.86 | +45.34 +- 0.49 | +50.28 +- 0.11 | 0.2699 |
| Path of Drifting | cavern | +12.84 +- 0.87 | +29.63 +- 1.07 | +44.10 +- 0.63 | +50.31 +- 0.12 | 0.2625 |
| Path of Providence | cavern | +12.74 +- 0.85 | +29.83 +- 1.06 | +43.62 +- 0.69 | +49.57 +- 0.34 | 0.2596 |
| Unceasing Strife | planar | +39.69 +- 0.04 | +40.47 +- 0.04 | +41.36 +- 0.03 | +42.19 +- 0.04 | 0.2462 |
| Within the West Wind | planar | +39.61 +- 0.04 | +40.38 +- 0.04 | +41.27 +- 0.03 | +42.08 +- 0.04 | 0.2457 |
| To Sweet Dreams | planar | +39.61 +- 0.04 | +40.36 +- 0.04 | +41.25 +- 0.03 | +42.05 +- 0.04 | 0.2456 |
| Famished Worker | planar | +39.58 +- 0.04 | +40.33 +- 0.03 | +41.20 +- 0.03 | +42.00 +- 0.04 | 0.2453 |
| Fruit of Evil | planar | +39.57 +- 0.04 | +40.30 +- 0.03 | +41.16 +- 0.03 | +41.95 +- 0.04 | 0.2450 |
| Permafrost | planar | +39.56 +- 0.04 | +40.30 +- 0.03 | +41.16 +- 0.03 | +41.94 +- 0.04 | 0.2450 |
| Gentle Words | planar | +39.57 +- 0.04 | +40.30 +- 0.03 | +41.16 +- 0.03 | +41.93 +- 0.04 | 0.2450 |
| Gilded Recollection | planar | +39.56 +- 0.04 | +40.30 +- 0.03 | +41.14 +- 0.03 | +41.90 +- 0.04 | 0.2449 |
| Untoppled Walls | planar | +39.56 +- 0.04 | +40.29 +- 0.03 | +41.14 +- 0.03 | +41.89 +- 0.04 | 0.2449 |
| Pouring Blades | planar | +39.56 +- 0.04 | +40.29 +- 0.03 | +41.14 +- 0.03 | +41.89 +- 0.04 | 0.2449 |
| Eternal Comedy | planar | +39.56 +- 0.04 | +40.29 +- 0.03 | +41.14 +- 0.03 | +41.89 +- 0.04 | 0.2449 |
| Moonlit Blood | planar | +39.56 +- 0.04 | +40.29 +- 0.03 | +41.14 +- 0.03 | +41.89 +- 0.04 | 0.2449 |
| Bugs Incoming | planar | +39.56 +- 0.04 | +40.29 +- 0.03 | +41.14 +- 0.03 | +41.89 +- 0.04 | 0.2449 |
| Dramatis Personae | planar | +39.56 +- 0.04 | +40.29 +- 0.03 | +41.14 +- 0.03 | +41.89 +- 0.04 | 0.2449 |
| Smelted Heart | planar | +39.53 +- 0.04 | +40.27 +- 0.04 | +41.11 +- 0.03 | +41.87 +- 0.04 | 0.2447 |
| Path of Jabbing Punch | cavern | +7.47 +- 0.28 | +12.82 +- 0.26 | +16.73 +- 0.13 | +18.67 +- 0.04 | 0.0996 |
| Path of Aria | cavern | +7.45 +- 0.28 | +12.80 +- 0.26 | +16.66 +- 0.13 | +18.57 +- 0.04 | 0.0992 |
| Path of Cavalier | cavern | +7.43 +- 0.28 | +12.74 +- 0.26 | +16.61 +- 0.13 | +18.53 +- 0.04 | 0.0988 |
| Path of Insight | cavern | +7.44 +- 0.28 | +12.74 +- 0.26 | +16.60 +- 0.13 | +18.52 +- 0.04 | 0.0988 |
| Path of Dreamdive | cavern | +7.40 +- 0.28 | +12.67 +- 0.26 | +16.56 +- 0.13 | +18.51 +- 0.04 | 0.0986 |
| Path of Darkness | cavern | +7.37 +- 0.28 | +12.61 +- 0.26 | +16.42 +- 0.13 | +18.32 +- 0.04 | 0.0977 |
| Path of Holy Hymn | cavern | +7.37 +- 0.28 | +12.61 +- 0.26 | +16.42 +- 0.13 | +18.31 +- 0.04 | 0.0977 |
| Path of Conflagration | cavern | +7.37 +- 0.28 | +12.61 +- 0.26 | +16.42 +- 0.13 | +18.31 +- 0.04 | 0.0977 |
| Path of Hidden Salvation | cavern | +6.29 +- 0.24 | +11.40 +- 0.26 | +16.21 +- 0.15 | +18.47 +- 0.05 | 0.0965 |

## Where the value comes from (top plans, 4 weeks)

### Path of Elixir Seekers (Longevous Disciple / Messenger Traversing Hackerspace)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Rin Tohsaka MOC n1 | +44.74 | +44.40 | +0.35 | Head:Messenger Traversing Hackerspace, Hands:Longevous Disciple, Body:Longevous Disciple, Feet:Messenger Traversing Hackerspace (22%) |
| Rin Tohsaka AS n2 | +0.80 | +0.80 | +0.00 | Head:Messenger Traversing Hackerspace, Body:Longevous Disciple, Feet:Messenger Traversing Hackerspace (10%) |
| Archer AS n2 | +0.73 | +0.73 | +0.00 | Head:Messenger Traversing Hackerspace, Hands:Messenger Traversing Hackerspace, Body:Longevous Disciple, Feet:Messenger Traversing Hackerspace (7%) |
| Hyacine AS n2 | +0.63 | +0.63 | +0.00 | Hands:Longevous Disciple, Body:Messenger Traversing Hackerspace, Feet:Messenger Traversing Hackerspace (28%) |
| The Herta AS n3 | +0.38 | +0.38 | +0.00 | Body:Longevous Disciple, Feet:Messenger Traversing Hackerspace (16%) |
| Hyacine PF n1 | +0.36 | +0.36 | +0.00 | Body:Longevous Disciple, Feet:Longevous Disciple (22%) |

### Path of the Secret Actor (Dreamlit Actor / The Edacious Heretic)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Rin Tohsaka MOC n1 | +44.36 | +44.36 | -0.00 | Head:The Edacious Heretic, Hands:Dreamlit Actor, Body:Dreamlit Actor, Feet:The Edacious Heretic (15%) |
| Rin Tohsaka AS n2 | +0.80 | +0.80 | +0.00 | Head:The Edacious Heretic, Body:Dreamlit Actor, Feet:The Edacious Heretic (10%) |
| Archer AS n2 | +0.73 | +0.73 | +0.00 | Head:The Edacious Heretic, Hands:The Edacious Heretic, Body:Dreamlit Actor, Feet:The Edacious Heretic (7%) |
| Hyacine AS n2 | +0.63 | +0.63 | +0.00 | Hands:Dreamlit Actor, Body:Dreamlit Actor, Feet:The Edacious Heretic (27%) |
| Tribbie AS n3 | +0.38 | +0.38 | +0.00 | Head:The Edacious Heretic, Hands:The Edacious Heretic, Body:The Edacious Heretic, Feet:Dreamlit Actor (17%) |
| The Herta AS n3 | +0.38 | +0.38 | +0.00 | Hands:The Edacious Heretic, Body:Dreamlit Actor (18%) |

### Path of Thundersurge (Warrior Goddess of Sun and Thunder / Wavestrider Captain)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Rin Tohsaka MOC n1 | +44.39 | +44.36 | +0.03 | Head:Wavestrider Captain, Hands:Warrior Goddess of Sun and Thunder, Body:Warrior Goddess of Sun and Thunder, Feet:Wavestrider Captain (20%) |
| Rin Tohsaka AS n2 | +0.80 | +0.80 | +0.00 | Head:Wavestrider Captain, Body:Warrior Goddess of Sun and Thunder, Feet:Wavestrider Captain (10%) |
| Archer AS n2 | +0.73 | +0.73 | +0.00 | Head:Wavestrider Captain, Hands:Wavestrider Captain, Body:Warrior Goddess of Sun and Thunder, Feet:Wavestrider Captain (6%) |
| Hyacine AS n2 | +0.63 | +0.63 | +0.00 | Hands:Wavestrider Captain, Body:Warrior Goddess of Sun and Thunder, Feet:Wavestrider Captain (16%) |
| The Herta AS n3 | +0.45 | +0.42 | +0.04 | Head:Warrior Goddess of Sun and Thunder, Hands:Wavestrider Captain, Body:Warrior Goddess of Sun and Thunder, Feet:Wavestrider Captain (19%) |
| Hyacine PF n1 | +0.37 | +0.37 | +0.00 | Body:Wavestrider Captain, Feet:Wavestrider Captain (19%) |

### Path of Possession (Ever-Glorious Magical Girl / Diviner of Distant Reach)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Rin Tohsaka MOC n1 | +44.42 | +44.40 | +0.03 | Head:Diviner of Distant Reach, Hands:Ever-Glorious Magical Girl, Body:Ever-Glorious Magical Girl, Feet:Diviner of Distant Reach (20%) |
| Rin Tohsaka AS n2 | +0.80 | +0.80 | +0.00 | Head:Diviner of Distant Reach, Body:Ever-Glorious Magical Girl, Feet:Diviner of Distant Reach (10%) |
| Archer AS n2 | +0.73 | +0.73 | +0.00 | Head:Diviner of Distant Reach, Hands:Diviner of Distant Reach, Body:Ever-Glorious Magical Girl, Feet:Diviner of Distant Reach (6%) |
| Hyacine AS n2 | +0.63 | +0.63 | +0.00 | Hands:Ever-Glorious Magical Girl, Body:Diviner of Distant Reach, Feet:Diviner of Distant Reach (28%) |
| The Herta AS n3 | +0.45 | +0.42 | +0.03 | Head:Ever-Glorious Magical Girl, Hands:Ever-Glorious Magical Girl, Body:Diviner of Distant Reach, Feet:Diviner of Distant Reach (19%) |
| Hyacine PF n1 | +0.36 | +0.36 | +0.00 | Body:Ever-Glorious Magical Girl, Feet:Ever-Glorious Magical Girl (22%) |

### Path of Uncertainty (Sacerdos' Relived Ordeal / Scholar Lost in Erudition)

| Wearer | Gain | Stats | Set | Most common change |
|---|---:|---:|---:|---|
| Rin Tohsaka MOC n1 | +43.85 | +43.85 | -0.00 | Head:Sacerdos' Relived Ordeal, Hands:Sacerdos' Relived Ordeal, Body:Sacerdos' Relived Ordeal, Feet:Scholar Lost in Erudition (30%) |
| Rin Tohsaka AS n2 | +0.79 | +0.79 | +0.00 | Head:Sacerdos' Relived Ordeal, Feet:Scholar Lost in Erudition (11%) |
| Archer AS n2 | +0.73 | +0.73 | +0.00 | Head:Scholar Lost in Erudition, Hands:Scholar Lost in Erudition, Body:Sacerdos' Relived Ordeal, Feet:Scholar Lost in Erudition (7%) |
| Hyacine AS n2 | +0.63 | +0.63 | +0.00 | Hands:Sacerdos' Relived Ordeal, Body:Sacerdos' Relived Ordeal, Feet:Scholar Lost in Erudition (28%) |
| The Herta AS n3 | +0.41 | +0.41 | +0.00 | Head:Scholar Lost in Erudition, Hands:Scholar Lost in Erudition, Body:Sacerdos' Relived Ordeal, Feet:Scholar Lost in Erudition (12%) |
| Tribbie AS n3 | +0.38 | +0.38 | +0.00 | Head:Scholar Lost in Erudition, Hands:Scholar Lost in Erudition, Body:Scholar Lost in Erudition, Feet:Sacerdos' Relived Ordeal (18%) |

## Finalist check: model price vs simulation

The trials at the 25th / 50th / 75th percentile of each finalist plan; each changed wearer's end build simulated on its node at every HP scale (noise rule two-sided; SPD-lowering builds count 0; a mode's wearers simulated one at a time and summed).

| Plan | Trial | Model | Sim | Wearers (model / sim) |
|---|---:|---:|---:|---|
| Path of Elixir Seekers | 64 | +49.01 | +0.46 | Rin Tohsaka MOC n1 43.25 / 0.00; Rin Tohsaka AS n2 1.09 / 0.00; Archer AS n2 0.74 / 0.00; Hyacine AS n2 0.63 / 0.00; The Herta AS n3 0.42 / -0.54 |
| Path of Elixir Seekers | 55 | +50.38 | +0.39 | Rin Tohsaka MOC n1 45.66 / 0.00; Rin Tohsaka AS n2 0.89 / 0.00; Hyacine AS n2 0.62 / 0.00; Archer AS n2 0.56 / 0.00; Tribbie PF n1 0.35 / -0.26 |
| Path of Elixir Seekers | 161 | +50.99 | +0.00 | Rin Tohsaka MOC n1 45.76 / 0.00; Rin Tohsaka AS n2 1.01 / 0.00; Hyacine AS n2 0.63 / 0.00; Archer AS n2 0.62 / 0.00; The Herta AS n3 0.45 / -0.53 |
| Path of the Secret Actor | 193 | +48.54 | +0.17 | Rin Tohsaka MOC n1 44.25 / 0.00; Archer AS n2 0.73 / 0.00; Hyacine AS n2 0.55 / -1.66; Rin Tohsaka AS n2 0.47 / 0.00; The Herta AS n3 0.42 / n/a |
| Path of the Secret Actor | 160 | +50.06 | +0.00 | Rin Tohsaka MOC n1 45.34 / 0.00; Rin Tohsaka AS n2 1.04 / 0.00; Archer AS n2 0.66 / 0.00; Hyacine AS n2 0.59 / 0.00; Tribbie AS n3 0.39 / n/a |
| Path of the Secret Actor | 184 | +50.69 | +0.77 | Rin Tohsaka MOC n1 45.31 / n/a; Rin Tohsaka AS n2 1.10 / 0.00; Archer AS n2 0.76 / 0.00; Hyacine AS n2 0.63 / 0.00; Tribbie AS n3 0.40 / n/a |
| Path of Thundersurge | 193 | +48.52 | +0.01 | Rin Tohsaka MOC n1 44.27 / 0.00; Archer AS n2 0.73 / 0.00; Hyacine AS n2 0.55 / -1.61; Rin Tohsaka AS n2 0.47 / 0.00; The Herta AS n3 0.43 / -0.80 |
| Path of Thundersurge | 152 | +50.04 | +0.37 | Rin Tohsaka MOC n1 45.35 / 0.00; Archer AS n2 0.86 / 0.00; Hyacine AS n2 0.63 / -0.72; Archer MOC n1 0.43 / -70.00; Hyacine PF n1 0.39 / 0.00 |
| Path of Thundersurge | 184 | +50.65 | +0.63 | Rin Tohsaka MOC n1 45.34 / 0.00; Rin Tohsaka AS n2 1.10 / 0.00; Archer AS n2 0.76 / 0.00; Hyacine AS n2 0.65 / 0.00; The Herta AS n3 0.45 / -0.35 |

Compute: 55438 sims, 37.3 min on 10 workers.
