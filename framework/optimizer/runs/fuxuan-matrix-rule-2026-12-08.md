# Fu Xuan's Skill rule: Matrix turns left <= 2 vs <= 1 (2026-12-08)

Asked by the user after re-review item 28 (Fu Xuan: the Matrix countdown at the end of her turns, NouSR rereview-fixes): with
"Skill when `fuxuan.matrix_turns_left` <= 2" she plays Skill / Basic / Skill / Basic (4 Skills in 7 turns). The user's decision:
compare with `<= 1` and keep the better. Run on NouSR ad1f476 + the light cones (dist as built for the 36ff9d7 gate), export
2026-12-07T04-11-37, every `framework/nousr/archer-team*.scenario.json`, team `archer_fuxuan` (Archer / Rin / Sparkle / Fu Xuan),
only the rule's `max` changed. Script: `.work/scripts/fuxuan-matrix.sh` (local). UNVALIDATED (no Archer + Fu Xuan anchor).

| Scenario | <= 2 (was) | <= 1 | Better |
|---|---|---|---|
| MoC 1036 node 2 | cleared at 1236.0 AV | cleared at 1137.6 AV (1 cycle fewer) | <= 1 |
| AS node 1 | 72 points (wipe) | 56 points (wipe) | (wipe either way) |
| AS node 2 | 290 points (wipe) | 407 points (wipe) | (wipe either way) |
| AS node 3 | 2,301 points, cycle 17 | 2,359 points, cycle 16 | <= 1 |
| PF node 1 | 26,200 | 25,640 | <= 2 |
| PF node 2 | 24,040 (1 star) | 25,600 (2 stars) | <= 1 |
| PF node 3 | 24,600 | 24,720 | <= 1 |
| Generic, 5 cycles, 1 / 3 / 5 enemies | 24.51M / 38.77M / 46.95M | 24.39M / 38.40M / 46.04M (-0.5% / -1.0% / -1.9%) | <= 2 (small) |

Nobody was downed in any run that cleared. **Decision: `<= 1`** (better on the MoC clear, AS node 3 and PF nodes 2-3; worse on
PF node 1 by 560 points and on the fixed-window profile by up to 2%). The scenarios now carry `max: 1`; ledger 121.
