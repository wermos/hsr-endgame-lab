# Archive (moved here 2026-12-05, consolidation pass)

Kept, not deleted. Nothing in the live tools imports or reads these files.

| Folder | What | Superseded by |
|---|---|---|
| `finitehsr/` | Archiver -> FiniteHSR importer and runner (`importArchiver.ts`, `sim.ts`) and its 2026-12-04 run logs (`out-*.log`) | NouSR (`framework/nousr/`). FiniteHSR is reference only (CLAUDE.md). The scripts' relative paths assume `framework/finitehsr/`: move the folder back there to run them (`cd tools\FiniteHSR; npx tsx ..\..\framework\finitehsr\sim.ts --team "..."`). |
| `endgame-py/` | `lineup2.py`, `find.py`, `stats.py`: read-only Python readers of the datamine (stage lineups and enemy stats) | `tools/nousr/tools/gamedata/stages/` (`periods.mjs` lists periods and stage ids, `dump.mjs <StageID>` prints a stage, `build-stages.mjs` generates the stage files). `lineup2.py` produced the MoC 12 table in `framework/endgame/README.md` that `build-stages.mjs --check` cross-checks (an independent second implementation of the same stat formula). Usage: `python lineup2.py <.gamedata dir> <ChallengeGroupID> <minFloor>`. |
| `nousr/run-pf-as.cjs` | Ran the PF / AS node scenarios and wrote `pf-as-scores.json` | `framework/nousr/run.cjs` (any scenarios; same output: `node run.cjs "-(pf\|as)-node" --scores pf-as-scores.json`; `--check` compares with the stored results). |
| `relics-outputs-2026-12-04/` | Outputs of the first relic tools: `relics/evaluate.ts` verdicts for The Herta and Phainon, `relics/recon.ts` results, `relics/recon2.ts` per-character logs | Relic Recon is decided by `framework/optimizer` (`--recon`, team-sim scored; `optimizer/runs/recon-2026-12*.json`). The tools themselves stay in `framework/relics/` (recon.ts's `randomRelic` is used by recon2.ts and optimizer/recon.ts) and rewrite these files when re-run. |
