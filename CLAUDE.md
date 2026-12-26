# HSR decision framework: state and decisions for Claude

**Standards: [`AGENTS.md`](AGENTS.md) (binding)**: trust model and source order, data pipeline, kits, testing, validation and
advice, reporting, git, parallel work, this machine (Node via fnm, editing pitfalls), the done checklist. This file holds only the
project's pins, live state, the decisions in force and the account. Layout and how to run everything:
[`framework/README.md`](framework/README.md). Engine rulings: `tools/nousr/DESIGN.md` "Engine rulings". Before a commit:
`node framework/check.mjs`. New MoC / PF / AS period: `framework/endgame/new-reset.md`.
What to field per live mode: [`playbook.md`](playbook.md) (only modes not yet at full stars / Prismatic; keep it current after
every Starward run). **In-flight work (read after every compaction / new session): `.work/STATUS.md`** ("Now"; the dated log is
`.work/log/<yyyy-mm>.md`; local, git-ignored; AGENTS.md W7).
History: the ledger (`framework/validation/ledger.md`), `framework/archive/` (incl. `state-history-2026-12.md`: this file's old
"Current state"), engine bumps `git log --grep "^merge\|^engine"`.

## Goal
Optimal Honkai: Star Rail team and build decisions for the user's own account, with **trustworthy** answers: every number traces
to game text / data, Fribbels' kernel, or an in-game observation (ledger, open guesses `framework/validation/assumptions.md`).
1. Relic data from the game: Reliquary Archiver exports (`archive_output-*.json`, newest used; format v4).
2. Team-fight simulation on the real stages: our NouSR fork (`tools/nousr`, branch `hsr-framework`) + our kits. Its own
   CLAUDE.md "Maintainer: Smitty" rules are for that maintainer's sessions, not ours; its engineering rules do apply.
3. Decisions: Starward rosters per mode, relic upgrades / farming / set checks (team-sim scored, `framework/optimizer`).

## Pins
- Datamine 957e082 (4.7.0; `tools/nousr/.gamedata/SOURCE.txt`). Fribbels' kernel 96abed7 (+ patch F7; `tools/nousr/vendor/hsr-optimizer`).
- NouSR 2dc22b9 (the `tools/nousr` gitlink). Export used by the live plan: 2026-12-24T01-34-35.
- Anchors of recorded runs stay pinned to their recording's export (ledger 50); scenarios follow the newest export.

## Live periods (resets 04:00 CST = 01:30 IST)
| Mode | Ends (IST) | State | Plan |
|---|---|---|---|
| MoC 1037 "Echo of Darkness" | 2027-01-25 01:29 | Node 1 banked at 1 (2026-12-24, rec-2346, ledger 231); Nodes 2-3 open | `playbook.md` (P57; ledger 232-233, rechecked 240, 245) |
| AS "Navigator's Netherveil" (data group 3022; our files say 3023) | 2026-12-28 01:29 | banked 10,243, Prismatic (ledger 210) | none |
| PF 2028 | 2027-01-11 01:29 | banked 99,640, Prismatic (ledger 223) | none |

## Trust summary
- Anchors (`framework/validation/anchors/`, error bars in `framework/optimizer/objective.ts`): 33 anchors: 18 pass, 14 gap, 1 known fail on the last gate (2026-12-26).
  Bars contain every recorded miss and each anchor's seed 5-95% range; AS Node 2 keeps +-10% (clear-or-wipe, decisions.md).
- Kits: 28 character kits, light cone / relic modules as listed in `framework/validation/kit-status.md` (review state per kit).
- Recordings: held-out first, then may feed fixes (`framework/validation/recordings.md`, AGENTS.md V7).

## Decisions in force (full dated texts: `framework/validation/decisions.md`, append-only)
- Stack: NouSR (MIT) + Fribbels' kernel + our kits. FiniteHSR is read-only, StarRailSim closed, the cowaii calculator's code off limits.
- Gear decisions come from the team-sim optimizer, never a damage-only score (it trades away SPD / ERR).
- 2026-12-05: I am the long-term maintainer: simple, modular, period content as data (AGENTS.md B2).
- 2026-12-04 / 12-13: max traces and ability levels for every character simulated, friends' accounts too (`"levels": "max"`).
- 2026-12-11: faithful to the game by default; 2026-12-19: a fix backed by both the datamine and the recordings is built without
  asking, a reading the data is silent on or a recording contradicts goes to the user (built fixes stay "fitted, not validated").
- 2026-12-23: light cones: 3-star and Herta-shop cones count as S5; other copies from the inventory, duplicates combined; always level 80.
- 2026-12-11: Mooncocoon, Firewall and Aha Instant are on in every mode; Firewall dispels crowd control, the delay stays.
- 2026-12-06: AS error bars per node, set from anchors, narrowed only by new recordings (`AS_NODE_BARS`).
- 2026-12-06: PF 40,000 cap: `--pf-score expected` for this period, `uncapped` for long-term investments. PF is sunset in 5.0 (2026-12-25).
- MoC full stars = 12 cycles or fewer over the 3 nodes; "Cycles Used" = NouSR cycle - 1 (ledger 42).
- Loadouts: relics and light cones are exclusive only within one mode's roster (up to 12 characters); rosters are a decision variable.
- MoC relic lock (2026-12-10): relics of a cleared MoC node's characters can't go to another node (`--banked team@node`).
- Targeting default highest-hp, sensitivity measured (AS n2 searched, ledger 132: default best).
- 2026-12-08: fail fast: an invalid number stops the engine with an error.
- 2026-12-08: Phainon's countdown at 60% (E1 66%) of his `BaseSpeed` incl. the light cone's (IN-GAME CHECK PH-H open).
- 2026-12-09 (c): a bar contains every recorded miss and the anchor's seed 5-95% range (rounded out; bars only widen); teams
  without an anchor keep their nominal bar; PF price 5%. Exception 2026-12-18: AS Node 2 clear-or-wipe, clear chance printed instead.
- 2026-12-09: Starward prints P(down) per node and P(no down) per roster, never priced.
- 2026-12-14: enemy crowd control that lands by chance is in the drawn runs only; certain effects are in EV.
- 2026-12-14: early stopping "B" in the seeded checks; `--upgrade --stop-after n` opt-in.
- 2026-12-18: survival-aware play is Starward's default for every team.
- 2026-12-19: held-out recordings (AGENTS.md V7); line-up order is a searched setting (`lead=`) for Lushaka teams.
- 2026-12-20: `playbook.md` holds only what is still to play for full rewards plus levelling.
- 2026-12-24: farming is priced by plans (`--farm-plans`, 12-week horizon, calibrated per wearer); `--farm` retired.
- 2026-12-25 + 2026-12-26 (2.1): one decision rule: EV at x1 only screens; the paired best-of-k gain on the same seeds
  decides everywhere (setting choice, chance search, final pass, benefit check, value commands; `--attempts`, MoC failed node 30).
- 2026-12-25: Starward runs only on modes not yet at full stars / Prismatic. 2026-12-26 (2.2): `--upgrade` / `--farm-plans` /
  `--set-ceiling` price over the basket (`optimizer/basket.json`: live period + recent MoC / AS periods), `current` = live only.
- 2026-12-26 (maintenance plan section 2): empty-slot weights with a baseline piece in (2.3); Dan Heng PT / Sunday read at use
  (2.4); 8 workers by default, 16 only on an idle machine (2.5); unused optimizer paths retired (2.7); prettier on `framework/`
  (2.8); this docs shape (2.9); Pure Fiction stays live, kept and improved, until the mode ends in 5.0 (2.6; freeze or delete then).
- 2026-12-08: durable state lives in `.work/` (AGENTS.md W7). Git (2026-12-05): commit at checkpoints, never push (the user
  publishes); history rewrites allowed on the user's repos, never changing author / committer dates.
- Candidate pool (2026-12-09): Ruan Mei and Bronya joined at MoC 1037; original Silver Wolf after her light cone module and Skill implant.
- Stage decisions: `[D]` items in `framework/endgame/stage-sim-spec.md`.

## Account
- Sparkle is the buffed version (ability_version 1). Archer E1, Rin E0, Phainon E1, The Herta E2.
- Generalist supports also owned: Ruan Mei, Bronya, original Silver Wolf (1006, ability_version 1 = Nova Flare buffed). Ruan Mei
  and Bronya (reviewed kits, ledger 71 / 119) are Starward candidates since MoC 1037: each in Robin's slot of the Archer team and
  Sparkle's slot of the Phainon team, Ruan Mei also in Dan Heng PT's slot of the Herta team (`framework/optimizer/starward.ts`).
  Original Silver Wolf has a reviewed upstream kit (`silverWolf.ts`) but is not a candidate: her light cone (Before the Tutorial
  Mission Starts, 22000) has no module and her Skill's Weakness implant is not modelled.
- Scenarios follow the newest export (`"account": "../../archive_output-*.json"`). A new export moves results: `run.cjs --check`.

## Open items
- Engine plug-in mechanics (maintenance plan 3.3) before MoC 1038 (~2027-01-25). AS label 3022 vs 3023: fix at the next reset.
- Next AS: score Archer + Hyacine on Node 2 with the recorded left-Arm play (deferred 2026-12-09, ledger 132; needs a per-team
  targeting setting).
- Open checks: F-11 convergence run, PV-4r; in-game sessions in `framework/validation/test-plan.md`.
- Re-signed history (2026-12-10, `framework/validation/history-rewrite-2026-12-10.md`): the user force-pushes the three repos once.
