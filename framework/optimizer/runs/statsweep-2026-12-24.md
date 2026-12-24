# Stat sweeps 2026-12-24 (export 2026-12-24T01-34-35; Starward runs moc-1037-12 / pf-2028-4 / as-3023-4, local copies)

Commands: node dist/optimize.js --stat-sweep <runs> --who "Sparkle@pf" --slot Hands --sweep "SPD:-6,...,14|CRIT DMG_:5.832,11.664"; --who "Silver Wolf LV.999@moc" --slot Head --sweep "CRIT DMG_:...|CRIT Rate_:...|SPD:...". Mean change over the node's HP scales (PF points; MoC AV, + = faster) with its standard error.

Sparkle PF n2, Hands 18809: DEF 40.22067, SPD 7.5, CRIT Rate_ 3.24, Effect RES_ 6.9120007
| Line | Added | Mean change (points) | +- SE | Bars | SPD before -> after |
| SPD | -6 | -2280.0 | 449.4 | -0.437 | 166.65 -> 160.65 |
| SPD | -4 | 102.2 | 232.3 | 0.020 | 166.65 -> 162.65 |
| SPD | -2 | 66.7 | 196.8 | 0.013 | 166.65 -> 164.65 |
| SPD | -1 | 0.0 | 0.0 | 0.000 | 166.65 -> 165.65 |
| SPD | 1 | 311.1 | 311.1 | 0.060 | 166.65 -> 167.65 |
| SPD | 2 | 311.1 | 311.1 | 0.060 | 166.65 -> 168.65 |
| SPD | 3 | 1133.3 | 297.2 | 0.217 | 166.65 -> 169.65 |
| SPD | 4 | 1133.3 | 297.2 | 0.217 | 166.65 -> 170.65 |
| SPD | 5 | 1133.3 | 297.2 | 0.217 | 166.65 -> 171.65 |
| SPD | 6 | 1231.1 | 287.6 | 0.236 | 166.65 -> 172.65 |
| SPD | 8 | 368.9 | 396.5 | 0.071 | 166.65 -> 174.65 |
| SPD | 10 | 991.1 | 412.2 | 0.190 | 166.65 -> 176.65 |
| SPD | 14 | 1071.1 | 375.2 | 0.205 | 166.65 -> 180.65 |
| CRIT DMG_ | 5.832 | 306.7 | 271.8 | 0.059 | 166.65 -> 166.65 |
| CRIT DMG_ | 11.664 | 337.8 | 272.9 | 0.065 | 166.65 -> 166.65 |
Silver Wolf LV.999 MOC n3, Head 22548: HP_ 6.9120007, SPD 7.2, CRIT DMG_ 5.184, DEF 40.22067
| Line | Added | Mean change (AV, + = faster) | +- SE | Bars | SPD before -> after |
| CRIT DMG_ | 5.832 | 9.5 | 9.0 | 0.095 | 196.03 -> 196.03 |
| CRIT DMG_ | 11.664 | 20.4 | 11.3 | 0.204 | 196.03 -> 196.03 |
| CRIT DMG_ | 17.496 | 41.3 | 9.1 | 0.413 | 196.03 -> 196.03 |
| CRIT Rate_ | 2.916 | 9.6 | 9.0 | 0.096 | 196.03 -> 196.03 |
| CRIT Rate_ | 5.832 | 20.5 | 11.3 | 0.205 | 196.03 -> 196.03 |
| CRIT Rate_ | 8.748 | 41.3 | 9.1 | 0.413 | 196.03 -> 196.03 |
| SPD | 2.3 | 13.6 | 8.4 | 0.136 | 196.03 -> 198.33 |
| SPD | 4.6 | 18.4 | 11.1 | 0.184 | 196.03 -> 200.63 |
| SPD | 6.9 | 9.2 | 5.4 | 0.092 | 196.03 -> 202.93 |

## Why Sparkle's step sits at ~169 SPD: the action logs

Scenarios: archer_robin (Archer / Rin Tohsaka / Sparkle / Robin, the Starward PF Node 2 team of this run) on pf-2028-4-node2,
Delirium, enemy HP x1, Sparkle's Hands 18809 SPD line +2 (168.65) and +3 (169.65); `nousr run ... --log` (local:
`.work/scripts/spdstep/`). Damage 85,531,332 vs 90,483,947.

Everything matches until cycle 4. There Robin (135.5 SPD) and Sparkle meet around 375 AV:

| | +2 SPD (168.65) | +3 SPD (169.65) |
|---|---|---|
| Who acts first | Robin at 376.6 AV, then Sparkle at 376.8 | Sparkle at 374.8 AV, then Robin at 375.2 |
| Robin's action | Basic ATK (2 SP left) | Skill (Sparkle's Skill + Ultimate just refilled SP to 7) |
| Robin's next | Basic ATK at 432.7 | Ultimate at 415.9, inside the final Archer chain |
| Final chain (415.9-418.2 AV) | Archer Skill hits 236k-752k | Archer Skill hits 305k-1.37M, plus an extra Rin Enhanced Skill, Sparkle Skill and Archer Basic ATK |

So the step is a turn-order swap 0.2-2 AV wide between Sparkle's cycle-4 turn and Robin's, set by every advance before it (Sparkle's
Skill on Archer, Robin's Ultimate, kills). It is not a cycle-boundary speed tier (k actions in the first T AV, k x 10000 / T), and
it moves with the stage, the team and the HP; over the value engine's HP scales it lies between 168.95 and 169.65.
