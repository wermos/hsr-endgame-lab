# HSR decision framework

Team and build decisions for Honkai: Star Rail endgame modes (Memory of Chaos, Pure Fiction, Apocalyptic Shadow), made by
simulating fights on the real stages with your own relics, then checked against in-game recordings.

- **Simulator:** `tools/nousr/`, the submodule [wermos/nousr](https://github.com/wermos/nousr) (branch `hsr-framework`), a
  fork of [NouSR](https://github.com/smttyZ/nousr) (MIT) with Fribbels' damage kernel as its own submodule
  ([wermos/hsr-optimizer](https://github.com/wermos/hsr-optimizer), branch `hsr-framework-perf`, a fork of
  [fribbels/hsr-optimizer](https://github.com/fribbels/hsr-optimizer)). The fork adds kits, real stages generated
  from the datamine, Pure Fiction / Apocalyptic Shadow rules and scoring, and endgame periods.
- **Framework:** `framework/`: scenarios on your builds, the Starward optimizer (rosters, node assignment, Cacophony /
  Finality's Axiom, relics; every recommended move must pass a benefit check), Relic Recon, relic tools, and the
  validation ledger of in-game checks. See [`framework/README.md`](framework/README.md) for the layout and how to run
  everything, and [`framework/endgame/new-reset.md`](framework/endgame/new-reset.md) for each new endgame period.

## Setup

Requires Node 26 and git.

```powershell
git clone --recurse-submodules https://github.com/wermos/hsr-endgame-lab.git
cd hsr-endgame-lab\tools\nousr
npm install
node tools/gamedata/fetch.mjs --stages      # datamine tables the stage generator reads (DimbreathBot/TurnBasedGameData)
npm run build
node node_modules/vite/bin/vite.js build --config ../../framework/optimizer/vite.config.ts
node node_modules/vite/bin/vite.js build --config ../../framework/relics/vite.config.ts
```

Put your own [Reliquary Archiver](https://github.com/IceDynamix/reliquary-archiver) export in the repository root
(`archive_output-<timestamp>.json`; the newest one is used). Exports are personal and are not committed (`.gitignore`).
The few scenarios that reproduce a recorded run name the export of that day and will not run without it.

## Data and credits

- Game data: [DimbreathBot/TurnBasedGameData](https://github.com/DimbreathBot/TurnBasedGameData), fetched on demand, not
  included here.
- NouSR (MIT) and Fribbels' hsr-optimizer: see their licenses in `tools/nousr/`.
- `tools/FiniteHSR`: a submodule pointing at [FiniteHSR](https://github.com/bombit1op-jpg/FiniteHSR), used only as a
  reference to read. It has no license, so none of its code is copied into this project.
- Honkai: Star Rail is a trademark of HoYoverse. This project is not affiliated with HoYoverse.
