# STATUS: light cones The Hell Where Ideals Burn (23046) + Flickering Stars (23061)

Session brief: add both cones to the NouSR fork (AGENTS.md §5 K1-K6), independent review per cone (kit-review skill),
update showcase scenarios + anchors, then Finale vs Hell sim on the account's Archer -> `framework/validation/lc-archer-rin-2026-12.md`.
Ledger rows `#?`. Never push, never merge into main.

## Setup (done)
- Parent branch `claude/hungry-joliot-dcb093` reset to `main` cfa1e08 (it was at an old commit, no own work).
- NouSR submodule cloned from the main checkout's `tools/nousr`; branch **`lc-archer-rin`** (from 9ed1047).
- Vendor `vendor/hsr-optimizer` cloned from the main checkout's vendor (07459b8); `npm ci` in nousr + vendor, `update-resources` done.
- Datamine read from the main checkout (`../../../tools/nousr/.gamedata-merged`, `.gamedata-full`), not copied.
- Text: `node tools/gamedata/lc-text.mjs 23046 "<main>/tools/nousr/.gamedata-merged"` -> `framework/kit-text-23046.txt` (and 23061).
- Configs: `.gamedata-full/Config/ConfigAbility/Equip/Equip34.json` `Ability23046`; `Equip44.json` `Ability23061`.

## Steps
1. [x] ids verified (23046 Hell, 23061 Flickering), text + configs read
2. [x] modules `src/equipment/theHellWhereIdealsBurn.ts`, `flickeringStars.ts` + unit tests + mutation check
3. [x] real-kernel parity test `src/kernel/fribbels/archerRinCones.integration.test.ts`
4. [x] register in EQUIPMENT; assumptions rows (HW1-2, FS1-3); kit-status rows; NouSR 8d2981d + parent commit (cone readings are kit-level: assumptions only, not docs/in-game-checks.md)
5. [x] reviews done (no High/Medium); fixes NouSR 30527ef, parent commit 'validation: independent reviews ...'
6. [x] showcase scenarios refit with 23046 / 23061 S1 (exact stats); anchors: 19 run, 0 FAIL; both showcase clears still GAP (wipe in wave 2), 6-cost wave-1 AV PASS 133.3. Exports copied into the worktree root (git-ignored) so account scenarios resolve.
7. [~] Finale vs Hell sim: scenario `framework/nousr/archer-lc-moc12-node1.scenario.json` written (teams archer_rmc_p46 / _hell; uncommitted). Left: `node framework/nousr/run.cjs archer-lc` + `--death-risk 20000` via `node tools/nousr/dist/cli.js run ../../framework/nousr/archer-lc-moc12-node1.scenario.json --death-risk 20000` (cwd tools/nousr); stored Archer scenarios with archer light_cone 23046 S1 (scratch copies) (MoC 1036 n1 P46 plan team JSON; stored Archer scenarios) -> report; commit
8. [ ] `node framework/check.mjs` green; final commit

## Mutation results
- unit 19/20 (F7 equivalent), integration 6/7 (F1 equivalent there). Scripts: scratchpad `mutate.py` + `muts-*.json` (not durable; rewrite if lost).

## Commands
- Node: `$env:Path += ";$env:APPDATA\fnm\aliases\default"`
- Tests: in `tools/nousr`: `npx vitest --no-watch --maxWorkers=4 src/equipment/theHellWhereIdealsBurn.test.ts`

## Notes / readings
- Hell: `OnEnterBattle` wave 1 only: max SP >= 6 -> ATK +40% permanent. `OnAfterSkillUse` SkillType Skill -> +10% ATK layer, max 4, no lifetime.
- Flickering: `OnListenBpChange` delta < 0 by the current turn owner (ally Avatar); tally per turn (reset `OnListenTurnEnd`), >= 4 once per
  turn -> `MEquip_23061_Sub` 3 turns: wearer's BPSkill DMG +72%; halo on all allies: DEF -20% on the defender.
