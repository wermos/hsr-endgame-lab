# In-game anchors as executable checks (standards S3)

An **anchor** is one number the game showed (a recording, a screenshot, a results screen, another player's recorded clear)
next to the scenario that reproduces that fight, so the comparison runs on every gate instead of living as prose in the
ledger. `framework/nousr/run.cjs --check` compares a run with its last stored result; the anchors compare it with the game.

```
node framework/validation/anchors/run.mjs [id-regex]     # also the gate step "anchors" (framework/check.mjs)
node --test framework/validation/anchors/anchors.test.mjs
```

The runner runs each scenario once with `tools/nousr/dist/cli.js` (into a temp folder; it writes nothing in the repository),
reads each anchor's quantity and prints one line per anchor and a summary. It needs the export a scenario is pinned to, so it
runs locally only.

## Random-target spread (opt-in)

The gate compares the expected-value (EV) run with the game. How far target luck alone moves an anchored number is measured
separately (user decision 2026-12-09 (a), ledger 140 / 143): NouSR's Monte Carlo over random enemy targets (`cli.js run
--random <n>`, DESIGN.md "Random targets on crowds": bounce targets, kits' random-target groups, Concordant Truce, Let There
Be Laughter; procs, kit-side random choices, debuffs, crits and enemy targeting stay EV).

```
node framework/validation/anchors/run.mjs --spread [n] [--seed s] [--jobs j] [--write] [id-regex]   # n = 200, s = 1, j <= 3
node framework/check.mjs --only anchors-spread                                                     # the same, opt-in step
```

Per anchor (every kind but `stat` and the action timings): the EV value, the seeds' mean and 5-95% range (also against the EV in the anchor's unit)
and, per game value, the share of seeds at or beyond it (on its side of the EV; when it equals the EV, the seeds equal to it).
A seed that does not clear counts as later than every clear. `--write` (whole set only, no skip) stores
`spread/spread-<date>.json` (provenance: NouSR and framework commits, exports, seeds; every seed's value) and `.txt`.
`objective.ts`'s error bars are set from the newest stored file (`objective.test.ts` checks every bar against it), and the
gate's summary line warns (never fails) when that file is stale: made on another NouSR commit or a dirty tree, or missing an
anchor. Rerun `--spread --write` after an engine change that moves an anchor, then review the bars.

## Statuses

| Status | Meaning | Exit |
|---|---|---|
| PASS | declared `pass`, the miss is within the tolerance | 0 |
| GAP | declared `gap`, outside the tolerance but every miss inside `gap_bound` (a documented divergence) | 0 |
| PROMOTE | declared `gap`, now within the tolerance: set `status` to `pass`, drop the gap fields, add a ledger row | 0 |
| FAIL | a pass left its tolerance, a gap left its bound (it widened), or the sim has no value (did not clear) | **1** |
| KNOWN-FAIL | a FAIL the user decided to keep as a failure instead of widening the bar (`known_failure`, below); still printed and counted | 0 |
| FIXED | an anchor with `known_failure` no longer fails: remove the field (and settle `status`) with a ledger row | **1** |
| SKIP | the scenario's export is not on this machine | 0 |

A scenario whose account is a wildcard (`archive_output-*.json`, the newest export) is refused: an anchor must be pinned
(ledger 50), or a new export would silently move it.

## An anchor file

`<id>.json` in this folder (the file name is the id):

| Field | |
|---|---|
| `id` | lowercase, `-` separated; the file name |
| `ledger` | the ledger rows (and predictions) it comes from |
| `source` | the recording / screenshot (file name, as in the ledger) or the showcase file |
| `scenario` | path from the repository root; `framework/nousr/*.scenario.json` or `scenarios/` here (showcases and anchor-only scenarios, kept out of `run.cjs`'s sweep) |
| `team` | the team id in the scenario |
| `quantity` | `clear_cycle`, `clear_av`, `points` (PF / AS score), `wave_av` + `wave` (AV from the wave's start: a MoC wave change restarts the clock, EN2), `wave_cycle` + `wave`, `stat` + `member` + `stat` (`spd`, `hp`, `def`, `err`, `effect_res`: the result's member stats, shown with the game's display rule, `framework/relics/display.ts`), `action_av` + `member` + `nth` (the AV at which the member's nth matching action started, from the result's action log; optional `action_kind`: one or a list of `basic`, `skill`, `ultimate`, `follow_up`, `elation_skill`; `action`: the action name; `min_av`: count from this AV), or `enemy_action_av` + `enemy` + `attack` + `nth` (the AV of a stage enemy's nth use of an attack, matched by the enemy's stage name; each part of a chain counts; the runner passes `--enemy-log`). The two action timings have no random-target spread |
| `observed` | the game's number in NouSR's units (MoC "Cycles Used" + 1 = clear cycle, ledger 42), or a list for several recordings |
| `observed_note` | how it was read |
| `unit` | `abs`: miss = sim − observed; `rel`: miss = sim / observed − 1. Positive = the sim's number is higher |
| `tolerance` | `[lo, hi]` on the miss: what counts as a match (the reading's precision: 0 for a cycle count, the display rule for a stat, ±1% for AS points). With several recordings, a match with any one of them is a match |
| `status` | `pass` or `gap` |
| `gap_reason` | (gap) why the sim differs, with the open ledger / assumption ids |
| `gap_bound` | (gap) `[lo, hi]`: the largest miss accepted while the gap is open (every recording's miss must be inside); `null` when the sim has no value today (it does not clear), so the gap cannot widen |
| `gap_bound_source` | (gap) where the bound comes from: an `objective.ts` error bar (converted to this sign convention), or today's miss rounded outward |
| `known_failure` | optional `{ since, decided, reason }`: the user decided to keep this anchor failing rather than widen its bar (2026-12-08); a FAIL then prints KNOWN-FAIL and does not stop the gate, and the runner stops the gate with FIXED once it no longer fails |

## Adding an anchor

1. The observation is a ledger row first (AGENTS.md T1, V2).
2. Find or write the scenario: pinned to the export of the recording, the recording's line-up, setting, targeting and play.
   A new scenario goes to `scenarios/` here.
3. Write `<id>.json`; run `run.mjs <id>`. If the sim is outside the tolerance, it is a `gap` with its reason and bound.
4. `node --test anchors.test.mjs` checks every file (fields, unique ids, the scenario exists).

## Showcases (other players' clears)

`scenarios/showcase-*.scenario.json` carry the creator's line-up and an inline account that `fit-showcase-builds.mjs`
writes from the build screens in `framework/validation/showcases/*.md` (sets and main stats read or inferred, substats solved
so the stat pipeline gives the screen's stats). What the scenario cannot express (light cones NouSR does not register,
incomplete traces, Lv 70 light cones, sets not shown) is listed in each scenario's `notes`. No creator UID or account name
goes into these files; the YouTube id in the file name is the reference.

## Hit-damage anchors

Single-hit checks against the game live in NouSR's own suite, where the battle state can be set exactly: ledger 1 / 60
(`src/kits/theHerta.test.ts` "ledger 1 hit by hit"), ledger 75 (`src/kernel/fribbels/pearl.integration.test.ts`),
ledger 98 (`src/kits/silverWolfLv999.test.ts`, `src/kernel/fribbels/silverWolfLv999.integration.test.ts`). Ledger 105's
Steadfast Safeguard rule is tested as a mechanism (`src/modes/modes.test.ts`), not as the clip's 0.857 ratio.
