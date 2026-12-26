# HSR Endgame Lab

**Which teams to field, which relics to level, and what to farm for Honkai: Star Rail's endgame modes, worked out by simulating
the real fights with your own characters and relics.**

Most build tools score one character's damage in a snapshot. That misses what decides Memory of Chaos, Pure Fiction and
Apocalyptic Shadow: turn order, Skill Points, energy, who gets hit, who goes down, and which cycle the last enemy dies in. This
project plays the whole fight turn by turn on the current period's actual stages, with your own builds, then answers:

- **Rosters:** which team goes on which node, with which settings (Cacophony / Finality's Axiom buffs, line-up order, who gets a
  Technique, play-style variants).
- **Relics:** which pieces to move between characters, which unlevelled relics are worth levelling, which domain to farm for how
  many weeks, and whether a set change pays.
- **Odds, not just a best case:** every recommendation is checked on 200 simulated attempts with crits, enemy targets and enemy
  crowd control left to chance. You see the chance of full stars per attempt, not only the ideal run.

Every number traces back to the game's own data, to Fribbels' damage formulas, or to an in-game recording that checked it.

> Built for one account first ([`playbook.md`](playbook.md) is a real example of the advice it produces), but it runs on any
> account's relic export. See [Using it on your own account](#using-it-on-your-own-account) for what that takes.

## Contents

- [What you get](#what-you-get)
- [How it works](#how-it-works)
- [Setup](#setup)
- [Quick start](#quick-start)
- [Using it on your own account](#using-it-on-your-own-account)
- [Reading the results](#reading-the-results)
- [How far to trust it](#how-far-to-trust-it)
- [Repository layout](#repository-layout)
- [License and credits](#license-and-credits)

## What you get

The commands write plain-text reports. The advice is then summed up per mode in a playbook. An excerpt from
[`playbook.md`](playbook.md) (Memory of Chaos, "Echo of Darkness"):

> | Node | Team | Settings | Cycles Used | Per attempt |
> |---|---|---|---|---|
> | 2 | Phainon / Dan Heng PT / Sunday / Bronya | Dan Heng PT's Technique Bondmate: Phainon; Phainon first in the line-up | 14 | clears in 63.5%; within 16 in 20.5% |
> | 3 | Sparxie / Yao Guang / Pearl / Silver Wolf LV.999 | Pearl's Technique on Silver Wolf LV.999 | 2 | 94.5% within 2 |
>
> **Before Node 2: Bronya's Link Rope.** Put 14634 (Broken Keel, Energy Regeneration Rate) on her: it completes her planar set
> and raises the chance to clear Node 2 in one attempt from 50% to 63.5%.

and, from the relic checks:

> **Nothing to level, farm or re-equip.** When you play The Herta with Anaxa, give The Herta the Skill Points: Anaxa uses his
> Skill only at 2 or more and Basic ATKs otherwise. That clears the node in 9 cycles instead of 12 on his current relics.

## How it works

```mermaid
flowchart LR
    A["Your relic export<br/>(Reliquary Archiver)"] --> B["NouSR team simulator<br/>real stages, enemy AI,<br/>period buffs"]
    D["Game datamine<br/>(DimbreathBot)"] --> B
    K["Fribbels' damage kernel"] --> B
    B --> C["Starward optimizer<br/>rosters, settings, relics"]
    C --> E["Relic value commands<br/>level / farm / sets"]
    C --> P["Playbook:<br/>what to field per mode"]
    E --> P
    R["In-game recordings"] -.->|"check the predictions"| B
```

- **The simulator** (`tools/nousr`) is a fork of [NouSR](https://github.com/smttyZ/nousr). It runs a fight on an action-value
  timeline with character kits transcribed from the game's own text and ability files. Every hit's damage comes from
  [Fribbels' optimizer](https://github.com/fribbels/hsr-optimizer) kernel, using the live buffs at that moment. The fork adds:
  - more kits;
  - the endgame stages generated from the datamine (enemy stats, AI, waves, period buffs);
  - Pure Fiction and Apocalyptic Shadow rules and scoring;
  - seeded random runs.
- **Starward** (`framework/optimizer`) searches rosters, node assignment, per-node settings and relic assignments for one
  endgame period. It scores each option in the simulator.
- **The decision rule:** a change is recommended only when it beats the current setup on the same 200 seeded attempts. It must
  be better by more than twice its standard error and by at least 1%. The ideal "expected value" run only proposes candidates.
  This keeps noise and best-case luck out of the advice.
- **The relic value commands** use the same simulator and decision rule to price levelling, farming and set changes. They
  price over a "basket" of the live period plus recent ones, so a relic is valued for more than one period.

## Setup

You need [Node.js](https://nodejs.org/) 24 or newer (the project is developed on Node 26) and git. Everything runs from the
command line; the examples work in PowerShell and in bash.

```shell
git clone --recurse-submodules https://github.com/wermos/hsr-endgame-lab.git
cd hsr-endgame-lab/tools/nousr
npm install

# Game data the simulator and the stage generator read (downloaded from DimbreathBot/TurnBasedGameData, not stored here)
node tools/gamedata/fetch.mjs --stages

# Build the simulator CLI, the optimizer and the relic tools
npm run build
node node_modules/vite/bin/vite.js build --config ../../framework/optimizer/vite.config.ts
node node_modules/vite/bin/vite.js build --config ../../framework/relics/vite.config.ts
```

### Your relic data

1. Run [Reliquary Archiver](https://github.com/IceDynamix/reliquary-archiver) while the game is open. It writes an
   `archive_output-<timestamp>.json` with your characters, light cones and relics.
2. Put that file in the repository root (next to this README). The newest `archive_output-*.json` there is used.

Exports are personal, so `.gitignore` keeps them out of git. A new export changes results: rerun after you level or swap gear.

## Quick start

All commands below run from the folder named above each block.

### 1. Simulate one team

From `tools/nousr`:

```shell
node dist/cli.js run ../../framework/nousr/herta-anaxa.scenario.json --log herta_anaxa:1
```

This plays The Herta / Anaxa / Tribbie / Hyacine on your relics for 5 cycles against a generic Memory of Chaos enemy, with 1, 3
and 5 targets. It prints the team's total damage and each character's share and action counts. `--log herta_anaxa:1` adds a
turn-by-turn log (action value, actor, action, damage, Skill Points) of the first run. The scenarios named
`<team>-moc12-node<n>`, `-pf-node<n>` and `-as-node<n>` play the period's real stages instead and report the clear.

Add `--random 200 --random-draw crits,ally-targets,ally-cc` to play 200 seeded attempts with luck left in, instead of one
average run.

### 2. Plan a whole endgame period (Starward)

From `framework/optimizer`:

```shell
node dist/optimize.js --starward moc-1037-12 --current archer_rmc,phainon_dhpt_sunday_bronya,elation --json runs/my-moc.json
```

- `moc-1037-12` is the period: Memory of Chaos 1037, floor 12. Pure Fiction and Apocalyptic Shadow periods look like `pf-2028-4`
  and `as-3023-4`.
- `--current` names the teams you field now, one per node, so the advice is "change this", not a list from scratch.
- `--banked team@node` marks a Memory of Chaos node you have already cleared. Its team and relics stay put.

The report ends with a summary per roster: the predicted Cycles Used (or points), the chance per attempt, and whether a change
is recommended. It also lists the exact relic moves, with the character-screen stats you should see after equipping.

### 3. Relics: level, farm or change sets?

From `framework/optimizer`, after a Starward run:

```shell
node dist/optimize.js --upgrade basket         # which unlevelled relics are worth levelling, with a stop rule per upgrade
node dist/optimize.js --farm-plans basket      # which domain to farm, for how many weeks (12-week horizon)
node dist/optimize.js --set-ceiling all        # whether any character gains from another relic or planar set
```

`basket` prices over the runs listed in `framework/optimizer/basket.json` (the live period plus recent ones). Use `current` to
price for the live period only. Each command writes a Markdown report under `framework/optimizer/runs/`.

To look up a relic by its id, from `framework/relics`: `node show.mjs <relic id>` prints its set, slot, main stat, substats,
level and wearer, as the game shows them.

## Using it on your own account

The simulator reads your export. The teams it tries, though, are defined in scenario files, and only characters with a kit can be
simulated.

**Characters with a kit (28):** Acheron, Anaxa, Archer, Bronya, Castorice, Cyrene, Dan Heng • Permansor Terrae, Fu Xuan, Herta,
Hyacine, Jing Yuan, Pearl, Phainon, Rin Tohsaka, Robin, Robin • Summeretto, Ruan Mei, Silver Wolf, Silver Wolf LV.999, Sparkle,
Sparxie, Sunday, The Herta, Trailblazer (Elation), Trailblazer (Remembrance), Tribbie, Welt, Yao Guang.

A team with anyone else stops with "No kit for character ...". About 70 light cones and relic sets are modelled. The full list,
with the review state of each kit and module, is in
[`framework/validation/kit-status.md`](framework/validation/kit-status.md).

**More characters, less validated:** the simulator's
[`extra-characters`](https://github.com/wermos/nousr/tree/extra-characters) branch adds kits for 11 more characters:
- the characters: Aha, Aventurine, Cerydra, Evernight, Gallagher, Gilgamesh, Jiaoqiu, Luocha, Lynx, Pela and Saber;
- light cone and relic set modules for their gear.

They were written for friends' accounts. Each kit had an independent review against the game's text and data
(`framework/validation/review-<name>-<id>-2026-12.md`). None has been checked against an in-game recording, though, and the
branch sits on the simulator as of 2026-12-13, without the engine fixes made since. Use it to simulate single scenarios
(`dist/cli.js run`): it has not been tested with the current optimizer. To try it:

```shell
cd tools/nousr
git fetch origin extra-characters
git checkout extra-characters
git submodule update
npm run build
```

**Teams:** Starward's default candidate teams are this account's (`DEFAULT_CANDIDATES` in
[`framework/optimizer/starward.ts`](framework/optimizer/starward.ts)). For your own:

1. Copy a scenario from [`framework/nousr/`](framework/nousr/), for example `herta-anaxa.scenario.json`.
2. Change the team `id` and each member's `character` id. The ids are in the export and in `kit-status.md`. Members wear the
   relics and light cone equipped in your export, at max traces and ability levels (`"levels": "max"`).
3. Adjust the `policy` list, the order in which members use Ultimates and Skills, if the team needs it. The schema is
   `tools/nousr/schema/scenario.schema.json`, and NouSR's [`CONTRIBUTING.md`](tools/nousr/CONTRIBUTING.md) explains the rules.
4. Pass your teams to Starward with `--candidates path/to/file.scenario.json:team_id,...` and name your current ones in
   `--current`.

**Results stored in this repo are this account's.** `framework/nousr/*.result.json`, `framework/optimizer/runs/` and
`playbook.md` come from its export. On yours, `node framework/nousr/run.cjs --check` will report differences. That is expected:
it compares against those stored results.

**A new endgame period** needs its stages generated from the datamine and a period id. The runbook is
[`framework/endgame/new-reset.md`](framework/endgame/new-reset.md).

## Reading the results

- **Cycles Used** are the game's count: what the Memory of Chaos results screen shows. Full stars means 12 or fewer over the three
  nodes.
- **EV** (expected value) is one run with every hit at its average and every enemy target chosen by aggro. It is close to a best
  case, so it only proposes candidates.
- **By attempts** means 200 seeded runs with crits, enemy targets and enemy crowd control drawn at random. The price is the
  expected result if you take the best of 3 attempts. This decides every recommendation.
- **Per attempt** is the share of those runs that clear within a given number of cycles (or reach a score). It is the number to
  read before you play.
- **Error bars and anchors:** teams that were recorded in game carry error bars set from how far the simulator was off. A swap
  must beat them.
- **P(down)** is the chance someone goes down in the fight. It is shown, never priced.
- **SPD-lowering moves** are listed apart and are never recommended on their own. A relic move may not drop a character's SPD,
  and a shield or heal unit keeps its scaling stat (Dan Heng PT's ATK, Hyacine's HP, Pearl's DEF).

## How far to trust it

The simulator is checked against the game, not assumed right:

- **Anchors** ([`framework/validation/anchors/`](framework/validation/anchors/)) are recorded in-game runs replayed in the
  simulator with the same gear. Each one passes or fails within its error bar.
- **The ledger** ([`framework/validation/ledger.md`](framework/validation/ledger.md)) is a dated record of every prediction and
  check. Predictions are written down before the run is recorded, so they can't be adjusted afterwards.
- **Open readings** ([`framework/validation/assumptions.md`](framework/validation/assumptions.md)) list every place the game text
  is ambiguous, with the reading the simulator uses and the in-game check that would settle it.
- **Kit reviews:** every kit and light cone / relic set module gets an independent review against the game's text and data
  ([`kit-status.md`](framework/validation/kit-status.md)).

Known limits: enemy behaviour comes from the datamine's AI files and is only as faithful as that reading. Some mechanics are not
modelled yet; they are named in the kit headers and in the stage spec. The simulator stops with an error rather than guess a
number.

## Repository layout

| Path | What |
|---|---|
| [`playbook.md`](playbook.md) | What to field and play in each live mode for this account, written from the runs |
| `tools/nousr/` | The team simulator (submodule [wermos/nousr](https://github.com/wermos/nousr), branch `hsr-framework`) with Fribbels' kernel as its own submodule |
| [`framework/nousr/`](framework/nousr/) | Scenarios (teams on a stage or a generic enemy) and their stored results; `run.cjs` runs them |
| [`framework/optimizer/`](framework/optimizer/) | Starward and the relic value commands; `runs/` holds their reports |
| [`framework/relics/`](framework/relics/) | Relic tools on Fribbels' kernel: upgrade outcomes, character-screen stat predictions, `show.mjs` |
| [`framework/endgame/`](framework/endgame/) | Stage simulation spec, endgame research, the new-period runbook |
| [`framework/validation/`](framework/validation/) | Ledger, anchors, assumptions, kit reviews, in-game test plans |
| [`framework/README.md`](framework/README.md) | The detailed manual: every command, option and method |
| [`AGENTS.md`](AGENTS.md) | Working standards for contributors (people and coding agents): sources, testing, validation |

Before a commit, `node framework/check.mjs` runs the whole check: docs, formatting, type checks, tests, builds, stored results
and anchors. `--fast` runs only the type checks and tests. A few anchors replay recorded runs on the export of the day they were
recorded, so they need that export.

## License and credits

This repository is MIT licensed ([`LICENSE`](LICENSE)). The submodules keep their own licenses.

- [NouSR](https://github.com/smttyZ/nousr) by Smitty (MIT): the simulator this project forks.
- [Fribbels' HSR Optimizer](https://github.com/fribbels/hsr-optimizer) (MIT): the damage kernel and the game metadata.
- [DimbreathBot/TurnBasedGameData](https://github.com/DimbreathBot/TurnBasedGameData): the game datamine, downloaded on demand,
  not included here.
- [Reliquary Archiver](https://github.com/IceDynamix/reliquary-archiver): the relic export.
- `tools/FiniteHSR` points at [FiniteHSR](https://github.com/bombit1op-jpg/FiniteHSR), kept as a reference to read. It has no
  license, so none of its code is used here.

Honkai: Star Rail is a trademark of HoYoverse. This project is not affiliated with or endorsed by HoYoverse.
