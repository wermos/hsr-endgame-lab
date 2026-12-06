# Starward recommendations, 2026-12 (MoC 1036, PF 2028, AS 3023) and Relic Recon

> **SUPERSEDED (2026-12-06).** Do not act on this file. Current advice: the final Starward runs
> (`runs/starward-{moc-1036-12,pf-2028-4,as-3023-4}.log`), predictions P29–P37 in `framework/validation/ledger.md`, and
> `framework/validation/test-plan.md` Sessions I/J/K. Its Recon advice (all boxes on The Herta) and AS advice (keep the roster)
> are out of date; the upgrade plan and Recon are being redone. Kept as the record of what was advised on 2026-12-05.

Written 2026-12-05 by the optimizer runs below (engine = tools/nousr at 08:27 + two bundle-only crash guards, see
"Caveats"). Account export 2026-12-04T20-38-19. Error bars per CLAUDE.md: Phainon MoC sim 1–2 cycles optimistic, Elation MoC
~1 cycle pessimistic, other MoC teams no anchor (nominal ±1 cycle, flagged), AS ±5%, PF unvalidated (nominal ±5%,
flagged). A change is **recommended only if its gain exceeds the widest error bar of the teams it touches**
(`objective.ts` `verdict`). MoC cycles are the game's "Cycles Used" (= NouSR cycle − 1, ledger 42).

Runs (logs + JSON in `runs/`): `starward-moc-1036-12`, `starward-pf-2028-4`, `starward-as-3023-4` (each with a `-base`
current-builds run), `recon-2026-12` (sim-priced Recon), `recon-2026-12-proxy` (the failed linear-proxy attempt).
Re-run: see framework/README.md "Starward optimizer".

## MoC 1036 (Starward, ≤ 12 game cycles for full stars)

| | Node 1 | Node 2 | Node 3 | Total (game) | Game range |
|---|---|---|---|---|---|
| Current roster, current builds | Archer + Fu Xuan 5 (620.6 AV) | Elation 2 (391.5) | Herta + Hyacine 14 (1684.6) | **21** | 18–23 |
| **Recommended: roster change only** | **Archer + Robin** 1 (251.4) | Elation 2 (391.5) | **Herta + DHPT** 12 (1393.6) | **15** | 12–17 |
| Same roster + optimizer builds | 1 (234.4) | 2 (367.9) | 11 (1300.7) | 14 | 11–16 |
| Runner-up roster (+builds) | Archer + Robin | Elation | Herta + Hyacine | 15 | 12–17 |

- **Recommend:** field Archer / Rin / Sparkle / **Robin** on Node 1 and The Herta / Anaxa / Tribbie / **Dan Heng PT** on Node 3
  (Elation stays on Node 2). Gain 6 cycles vs a 1-cycle bar. No relic moves needed.
- Within error bars (no recommendation): the build changes on top (15 → 14, 1 cycle = the bar); Pearl's technique
  target (SW / Yao Guang / Sparxie all clear Node 2 in game cycle 2); still **3 cycles over the 12 target**, and even the
  optimistic end (12) only just reaches it. Node 3 (The Herta) is the bottleneck.
- If you keep the current roster, its builds alone would gain 4 cycles (21 → 17, many relic moves; `runs/starward-moc-1036-12.log`).
- Archer + Robin wipes on Nodes 2/3 (4 downed) — only Node 1 is safe for it.

## Pure Fiction 2028 (Starward: 60k / 75k / 90k, Prismatic 99k) — PF IS UNVALIDATED

| | Node 1 | Node 2 | Node 3 | Total | Range (±5% nominal) |
|---|---|---|---|---|---|
| Current roster, current builds (best assignment) | Elation 40,000 | Herta + Hyacine 24,120 | Archer + Fu Xuan 23,240 | **87,360 (2★)** | 82,992–91,728 |
| **Recommended** | **Archer + Robin** 36,680 | Elation 39,920 | Herta + Hyacine 21,360 | **97,960 (3★)** | 93,062–102,858 |
| Runner-up | Archer + Robin 36,720 | Elation 39,920 | Herta + DHPT 20,440 | 97,080 | 92,226–101,934 |

- **Recommend (flagged: PF unvalidated):** Archer + Robin on Node 1 with **Cacophony "Delirium"**; Elation on Node 2
  (Euphoria); Herta + Hyacine on Node 3 with **"Delirium"**; plus these relic moves (PF loadout only):
  - **Rin:** Planar Sphere → 23413 (Sprightly Vonwacq, Quantum DMG, **+0**), Link Rope → 24358 (Sprightly Vonwacq ERR,
    from original Silver Wolf's loadout). This alone takes Node 1 from 28,600 (2 downed) to 36,680.
  - **Anaxa:** Link Rope → 27793 (Tengoku@Livestream ATK%, Rin's). ~~Tribbie: Hands → 8584. Hyacine: Hands → 12162~~
    (withdrawn 2026-12-05, see below).
  - Node 3 then 18,840 → 20,880 (rope alone). Gain vs current about +11% (bar 5%).
- **Per-move check (2026-12-05, after the user levelled 23413 and 12162; scratch runs of the node scenarios, export
  20-38-19 with the user's level-ups applied by hand from the screenshots):**
  - Node 1 (Rin): current 28,600 (2 downed); rope 24358 alone 28,800; sphere alone 28,600; **both 36,680 (+0 sphere) /
    37,240 (the user's +15 sphere: HP% 10.8, DEF% 9.1, CRIT DMG 12.3, HP 33)**. The gain needs both pieces: they make
    Sprightly Vonwacq 2-piece (ERR, and a 40% action advance at battle start since Rin has SPD ≥ 120), a real set effect.
  - Node 3: current 18,840; **Anaxa rope alone 20,880**; Tribbie hands alone 18,840 (no gain); Hyacine hands alone 18,800
    (+0 or +15); Hyacine SPD boots 25752 at +15 alone 18,840; rope + Hyacine hands +0 21,320 but rope + the same hands at
    +15 20,840; all three + boots 19,160. The hands / boots "gains" flip sign with ATK or SPD changes that should not matter
    for Hyacine: score steps (which kill lands in which turn), not real effects. **Only Anaxa's rope is a real move.**
  - Why the rope beats Izumo 2-piece: Anaxa has no ATK% main stat anywhere, so the rope's ATK% main (43.2%) is a large
    uncontested gain (screen ATK 2136 → 2521) against Izumo's +12% ATK and +12% CRIT Rate (the sim credits it: The Herta is
    also Erudition) and the ERR rope (Anaxa drops from 4 to 3 Ultimates over the node).
  - Lesson for the optimizer: PF scores move in steps, so a move inside the step size is noise. Single-move ablations
    like these should gate every PF/AS recommendation (open follow-up).
- The roster change alone (no relic moves) is +3.4% (90,320) — within the bar.
- Within error bars: Pearl's technique target on Node 2 (Sparxie 39,920 vs SW 38,480, +3.7%); the Node 2 Cacophony.
- Prismatic (99,000) is inside the range but not predicted.

## Apocalyptic Shadow 3023 (Starward: 6,000 / 7,800 / 9,900, Prismatic 10,200)

| | Node 1 | Node 2 | Node 3 | Total | Range (±5%) |
|---|---|---|---|---|---|
| **Current roster, current builds** | Archer + Fu Xuan 3,400 | Herta + Hyacine 3,132 | Elation 3,895 | **10,427 (3★ + Prismatic)** | 9,906–10,948 |
| Best found | Archer + Robin 3,764 | Herta + Hyacine 3,163 | Elation 3,895 | 10,822 | 10,281–11,363 |
| Current roster + builds | 3,461 | 3,163 | 3,895 | 10,519 | 9,993–11,045 |

- **No roster or relic change recommended** (best +3.8% < 5%). Prismatic is predicted but the margin (227 pts, 2.2%) is
  inside the bar.
- **Recommend (settings):** Herta + Hyacine on Node 2 picks Finality's Axiom **"Unstoppable Momentum"** (3,132 vs 2,945,
  +6.3%). **Low confidence (checked 2026-12-05):** the gain is a step, not a steady edge. Split runs of
  `framework/nousr/herta-anaxa-as-node2.scenario.json` (boss dead at, AV): none 1,071.7; Innervation 1,054.2; Momentum
  CRIT DMG half only 1,054.2; Break Efficiency half only 1,012.4; both halves 867.2. Faster Arm breaks plus CRIT DMG pull
  the Guide's break window a whole step earlier; the sim's Guide timeline is still off the clip's (ledger 47), so that
  step may not happen in game. Settle it with the A/B in test-plan G4. **Keep SW LV.999 as Pearl's technique target on Node 2**: with Yao Guang it drops to ~1,011 with 3 downed.
- Within bars: Node 1 Demon City's Collapse vs Magic Time (+3.6%), Node 3 Beaming Bliss (+2.5%).

## Relic Recon (ends 2026-12-23 03:59 UTC+8)

How it was priced: for every member of the roster each mode would field, 16 random box relics per slot with the
slot's current main stat (other main stats are treated as no gain, so this is conservative), each equipped and run in the
team sim. Under the SPD/ERR rule, any candidate with less SPD, a rope that isn't ERR replacing an ERR rope, or Archer
reaching Sparkle's speed counts as 0. Then the order statistics for "best of the boxes landing in the slot"
(`relics/orderstats.ts`, now with a hit probability; tested). The gains are summed over the modes in error-bar units.

- Per target (all ~120 boxes on it): **The Herta 0.48 ± 0.05 error bars** (almost all AS: about +2.3% AS points ≈ +240,
  best slots Hands / Feet), Rin 0.33 ± 0.04, Archer 0.22 ± 0.05, Sparkle 0.14, the rest ≤ 0.1. In MoC, no character
  gains even 0.05 cycle.
- **Recommendation: put the boxes on The Herta (Scholar Lost in Erudition / Izumo Gensei) and keep the best box in each of
  the 6 slots.** Splitting the boxes over 2–3 targets never beat one target (fewer boxes per slot).
- **This is NOT a decision that matters:** the best option is half an error bar, so no outcome changes. Rin is the
  runner-up, 2.4 s.e. behind (within the model, which assumes A1–A3: uniform slot, normal main-stat/line odds, Guarantee
  Box ignored). Recon relics are free, so taking the top option costs nothing.
- Why not the quicker linear-proxy model: its sim spot checks failed (it priced The Herta's PF sphere at +4,900 points;
  the sim gave −2,500), so every candidate is simulated instead.

## Predictions for the ledger ("Open predictions")

| # | Prediction (written 2026-12-05, before any in-game run) | Command |
|---|---|---|
| P20 | **MoC 1036 Node 1, Archer / Rin / Sparkle / Robin, current relics:** cleared with "Cycles Used: Cycle 1" (sim 251.4 AV, NouSR cycle 2). Range 0–2 (unvalidated team). | `node dist/optimize.js --starward moc-1036-12 --no-optimize` (matrix row archer_robin n1) |
| P21 | **MoC 1036 Node 3, The Herta / Anaxa / Tribbie / Dan Heng PT, current relics:** "Cycles Used: Cycle 12" (sim 1393.6 AV). Range 11–13. Roster total with Elation on Node 2: **15** game cycles (range 12–17). | same |
| P22 | **PF 2028 Node 1, Archer / Rin / Sparkle / Robin, Cacophony Delirium, current relics:** 28,600 pts, 2 allies downed. **After Rin equips 23413 (sphere) + 24358 (rope): 36,680 pts, nobody downed.** Range ±5% (PF unvalidated: this A/B validates PF). | `node dist/optimize.js --starward pf-2028-4` (joint roster archer_robin / elation / herta_anaxa) |
| P23 | **Rin's character screen after 23413 + 24358** (truncated like the game): HP 3157, ATK 2333, DEF 990, SPD 143 (143.13), CRIT Rate 42.9%, CRIT DMG 111.2%, Effect RES 20.3%, Energy Regen 24.4%. Now: HP 3090, ATK 2919, DEF 1010, SPD 143, CR 54.2%, CD 111.9%, RES 8.2%, ERR 0.0%. | `node ../relics/dist/predict.js --char "1508" --equip 23413,24358` |
| P24 | **Anaxa's character screen after 27793:** HP 2892, ATK 2521, DEF 1027, SPD 147 (147.03), CRIT DMG 90.1%, Energy Regen 0.0% (now 3004 / 2136 / 970 / 147 / 96.6% / 19.4%). **Tribbie after 8584:** HP 6186, SPD 88, CR 64.9%, CD 210.7%, EHR 14.6%, RES 7.7%. **Hyacine after 12162:** HP 4445, ATK 1009, DEF 1201, SPD 176 (176.33), CD 96.0%, BE 28.5%. | `predict.js --char "1405" --equip 27793`; `"1403" --equip 8584`; `"1409" --equip 12162` |
| P25 | **PF 2028 Node 3, Herta / Anaxa / Tribbie / Hyacine, Delirium, with P24's relics:** 21,360 pts (now 18,840). Roster total as recommended (Elation Node 2 with SW as technique target: 38,480): **96,520** (3★), range 91,694–101,346. | `starward-pf-2028-4` joint + settings table |
| P26 | **AS 3023, current roster and relics:** Node 1 Archer + Fu Xuan (Demon City's Collapse) 3,400; Node 2 Herta + Hyacine (Unstoppable Momentum) 3,132; Node 3 Elation (Beaming Bliss, SW technique) 3,895; total **10,427** (Prismatic), range 9,906–10,948. With Innervation instead on Node 2: 2,945. | `node dist/optimize.js --starward as-3023-4 --no-optimize` |

## Caveats and open issues

- **NouSR crash (reported, not fixed in tools/nousr):** on a stage, an attack can defeat the last enemies on the field
  and the next `Battle.highestHpAmong(...)` gets an empty, live `enemies.ids` list and throws (SW LV.999's Big Flipping
  Sword; The Herta team's probes). It broke most Elation PF/AS runs (including SW as technique target). The optimizer
  bundle carries two guarded patches (`vite.config.ts`, "BUNDLE-ONLY HOT-FIX"): skip the sword when nobody is left, and on
  a stage route an empty list to the existing "all candidates defeated → primary" path. Drop them once tools/nousr has a fix.
- **The Herta MoC numbers moved a lot** with the engine update (Node 3: 12–14 game cycles now; ~8–11 NouSR cycles in the
  01:44 run). Nothing anchors the Herta team in MoC; the roster advice holds either way (the switch helps on both Node 1
  and Node 3), but the total is the least certain part.
- PF has no in-game anchor at all; P22 is a cheap A/B test for it (only Rin's two pieces differ).
- Several PF moves use **+0 relics** (Rin's sphere 23413, Hyacine's hands 12162), priced as they are; levelling them would add more.
- Ties between settings keep the scenario's own choice; differences under ~1% between settings are noise.
- Old runs (before boss phases/mechanics, wave reset and the cycle convention) are in `runs/stale-engine-2026-12-05-0130/`.

## Re-check after the NouSR empty-field fix (2026-12-05, later)
- AS re-run (`runs/starward-as-3023-4*.json`, 4,125 sims, 330 s): current roster 10,427 (Prismatic, +227); best alternative
  Archer + Robin / Herta + Hyacine / Elation 10,822 (+3.8%, within the 5% bar). **AS recommendations unchanged.** MoC and PF
  base runs were identical before/after the fix (consolidation A/B). Stale `framework/nousr/*.result.json` refreshed via `run.cjs`.
