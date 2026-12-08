# Archive (moved here 2026-12-05, consolidation pass)

Kept, not deleted. Nothing in the live tools imports or reads these files.

| Folder | What | Superseded by |
|---|---|---|
| `finitehsr/` | Archiver -> FiniteHSR importer and runner (`importArchiver.ts`, `sim.ts`) and its 2026-12-04 run logs (`out-*.log`) | NouSR (`framework/nousr/`). FiniteHSR is reference only (CLAUDE.md). The scripts' relative paths assume `framework/finitehsr/`: move the folder back there to run them (`cd tools\FiniteHSR; npx tsx ..\..\framework\finitehsr\sim.ts --team "..."`). |
| `endgame-py/` | `lineup2.py`, `find.py`, `stats.py`: read-only Python readers of the datamine (stage lineups and enemy stats) | `tools/nousr/tools/gamedata/stages/` (`periods.mjs` lists periods and stage ids, `dump.mjs <StageID>` prints a stage, `build-stages.mjs` generates the stage files). `lineup2.py` produced the MoC 12 table in `framework/endgame/README.md` that `build-stages.mjs --check` cross-checks (an independent second implementation of the same stat formula). Usage: `python lineup2.py <.gamedata dir> <ChallengeGroupID> <minFloor>`. |
| `nousr/run-pf-as.cjs` | Ran the PF / AS node scenarios and wrote `pf-as-scores.json` | `framework/nousr/run.cjs` (any scenarios; the same rows on demand: `node run.cjs "-(pf\|as)-node" --scores out.json`; the stale `framework/nousr/pf-as-scores.json` was removed 2026-12-08, review-harsh F-34). |
| `relics-outputs-2026-12-04/` | Outputs of the first relic tools: `relics/evaluate.ts` verdicts for The Herta and Phainon, `recon.ts` results, `recon2.ts` per-character logs | Relic Recon is decided by `framework/optimizer` (`--recon`, team-sim scored; `optimizer/runs/recon-2026-12*.json`). |
| `relics-tools/` (2026-12-08, review-harsh F-29) | The first Relic Recon tools (`recon.ts` static-score Recon, `recon2.ts` per-slot order statistics, `run-recon2.ps1`) and a timing probe (`probe.ts`). Their relative paths assume `framework/relics/`: move a file back there to run it. | `optimizer --recon` (team-sim scored). `randomRelic` lives in `relics/drops.ts` (golden hash in `drops.test.ts`), `expectedSlotGain` in `relics/orderstats.ts`. |
