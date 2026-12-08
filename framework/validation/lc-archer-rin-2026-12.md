# Archer's light cone: The Finale of a Lie (owned) vs The Hell Where Ideals Burn, 2026-12-08

**Decision: keep The Finale of a Lie on Archer. Buying it was the right call for this account.** Computed on NouSR 30527ef
(the two new cone modules, independently reviewed), export 2026-12-07T04-11-37, datamine 957e082, default targeting
(highest-hp). Status: **UNVALIDATED** for the stage outcomes (the Archer MoC team has no anchor; nominal bars), except AS node 2
for `archer_hyacine` (±10%, ledger 106). The per-hit ratio below is kernel arithmetic on the game's numbers (Fribbels at its pin);
the cones' own readings still carry open in-game checks (HW1, HW2, FS1-FS4 in `assumptions.md`).

## 1. MoC 1036 Node 1, the P46 plan

The P46 team and play order (`policy-study-moc1036-n1.md` section 4: Archer / Rin / Sparkle / Trailblazer (Remembrance),
Sparkle Link Rope 3279, Trailblazer Planar Sphere 24372), only Archer's light cone changed.
Scenario `framework/nousr/archer-lc-moc12-node1.scenario.json`, result next to it (`node framework/nousr/run.cjs archer-lc`).

| Archer's light cone | Wave 1 cleared | Wave 2 | Result (game units) | Downed |
|---|---|---|---|---|
| **The Finale of a Lie S1 (owned)** | 134.5 AV | cleared at 234.8 AV | **0 Cycles Used** (NouSR cycle 1), as P46 | 0 |
| The Hell Where Ideals Burn S1 | 134.5 AV | **wipe**: Hoolay phase 2 left at 4.0M HP | not cleared | 4 |

The plan is a knife-edge (policy study section 4), so the wipe itself says less than the steady damage gap behind it: through
wave 1 (same play), Archer's hits with Hell are **0.899x** the Finale's once both cones are fully up, 0.79-0.88x on his first
hits (Hell's Skill stacks not built yet), and Archer deals 97% of the team's damage.

## 2. Why: one hit, both cones fully up

| | The Finale of a Lie S1 (Umbra Devourer up) | The Hell Where Ideals Burn S1 (limit on, 4 stacks) |
|---|---|---|
| Base ATK (Lv 80, Fribbels game data) | 635.04 | 582.12 |
| CRIT Rate | +18% | +16% |
| ATK% | +40% | +40% + 4 x 10% = +80% |
| Other | all enemies take +20% DMG (a separate multiplier) | - |

Archer already has a very large ATK% in this team (Rin's Elegant Conduct alone gives +150%), so Hell's extra +40% ATK is
diluted, while the Finale's +20% vulnerability multiplies everything. Umbra Devourer stays up in this team: Archer's Talent
follow-ups and Rin's Joint ATK each count as one of his Follow-Up ATKs, so the 4-per-renewal counter keeps turning (module
`theFinaleOfALie.ts`, AR3 / AR8). The steady 0.899x in the action log means it never lapsed in the P46 run.

## 3. The stored Archer scenarios

Every `framework/nousr` scenario that fields Archer, run as stored and with Archer on The Hell Where Ideals Burn S1 (scratch
copies, method in section 5). Damage = the scenario's window (fixed cycles for the generic profile, the battle for a stage).

| Scenario | Team | Enemies | Finale (owned) | Hell S1 | Ratio | Stage result (Finale -> Hell) |
|---|---|---|---|---|---|---|
| archer-team (generic MoC, 5 cycles) | fuxuan / hyacine / robin / rmc | 1, 3, 5 | | | **x0.884-0.905** (all 12 runs) | - |
| bronya-team, ruanmei-team (generic) | robin / bronya / ruanmei | 1, 3, 5 | | | **x0.877-0.894** (all 9 runs) | - |
| archer-team-moc12-node2 | archer_fuxuan | stage | 69.35M | 69.29M | x0.999 | clear cycle 12 -> **13** (1 Cycle Used more) |
| archer-team-moc12-node2 | archer_hyacine | stage | 67.22M | 66.93M | x0.996 | 12 -> **13** |
| archer-team-moc12-node2 | archer_robin | stage | 32.52M | 37.04M | x1.139 | wipe -> wipe (more damage before the wipe; no result) |
| archer-team-as-node1 | archer_fuxuan | stage | 3.92M | 3.57M | x0.910 | 72 -> 66 points (both wipe) |
| archer-team-as-node2 | archer_fuxuan | stage | 5.06M | 4.60M | x0.910 | 290 -> 275 points (both wipe) |
| archer-team-as-node3 | archer_fuxuan | stage | 45.36M | 44.02M | x0.971 | 2,301 -> 2,295 points |
| as-user-run-node2 (AS n2 anchor line-up) | archer_hyacine | stage | 41.21M | 39.32M | x0.954 | **3,042 -> 2,975** points (-2.2%; bar ±10%) |
| archer-team-pf-node1 | archer_fuxuan | stage | 34.90M | 30.63M | x0.878 | 26,200 -> 25,480 points |
| archer-team-pf-node2 | archer_fuxuan | stage | 22.65M | 24.65M | x1.088 | **24,040 -> 24,560** points (+2.2%) |
| archer-team-pf-node3 | archer_fuxuan | stage | 35.56M | 33.51M | x0.942 | 24,600 -> 24,400 points |

The Finale is ahead everywhere except Pure Fiction node 2 (+2.2% for Hell, inside PF's nominal ±5% bar) and a line-up that
wipes either way. On the generic profile the gap is 9.5-12.3%.

## 4. What this does not cover

- **The cones' open readings:** HW1 (the limit read with every cap raise in; supported by the data), FS1-FS4 for Flickering
  Stars (not in this comparison: Rin stays on the account's Eternal Calculus S5).
- **"Effects of the same type cannot stack":** the Finale module gives Umbra Devourer's vulnerability on top of Rin's Ultimate
  vulnerability (both are "+20% DMG taken"; Fribbels adds them). If the game treated them as one type, the Finale would lose
  part of its edge during Rin's Ultimate (3 enemy turns after each one). Not checked in game; already listed as NOT MODELLED in
  `theFinaleOfALie.ts`.
- **Gear:** Archer's relics are the account's (chosen with the Finale's 18% CRIT Rate). A build re-optimized for Hell could
  claw back a little; the 0.899x per-hit gap comes from the cones' effects, not from CRIT Rate.
- **No in-game prediction is possible:** the account does not own Hell, so the comparison cannot be checked in game. The
  Finale side is P46 (0 Cycles Used), already an open prediction (test plan Session J).
- No benefit check (V3) is needed: the advice is to change nothing.

## 5. Reproduce

From the repo root (NouSR `dist` built from 30527ef; the exports in the repo root):

```powershell
node framework/nousr/run.cjs archer-lc
```

Section 3 used a throwaway script (not kept in the repo; B4): for each `framework/nousr/*.scenario.json` matching
`^(archer-team|as-user-run|bronya-team|ruanmei-team)` that fields character 1015, it wrote a temporary copy next to it with
that member's `"light_cone": { "id": "23046", "superimposition": 1 }`, ran both with `node tools/nousr/dist/cli.js run <scenario>
-o <out>` (cwd `tools/nousr`), deleted the copy, and compared `total`, `stage.clear_cycle` and `stage.score.points` run by run.
