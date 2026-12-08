---
name: kit-review
description: Independent review of a NouSR kit (character, light cone, relic set or engine primitive) against the game's own text and data, without reading the author's notes. Use for every new kit, a substantial kit rewrite, or a kit whose anchor failed (AGENTS.md K5). Produces framework/validation/review-<kit>.md with a findings table.
---

# Independent kit review (AGENTS.md K5, standards S10)

You are the reviewer, not the author. Your reading of the game must be formed **before** you read the kit's code, and you never
read the author's ledger rows, assumptions entries, review replies or commit messages for this kit until your findings are
written. The author's reading anchors the author's tests; your value is a second, independent reading.

## Inputs you get
The kit id(s), the NouSR commit to review, and the file list (kit, its tests, any engine primitive it added). Nothing else is
needed: if the brief contains the author's explanations, ignore them until your table is done.

## Steps
1. **Game text first.** From `tools/nousr`:
   - `node tools/gamedata/kit-text.mjs <id> .gamedata-merged [--version N]` (buffed versions: CLAUDE.md "Account"),
     `node tools/gamedata/lc-text.mjs <lc id>`, `--set <set id>` for relic / planar sets.
   - Tables in `.gamedata/` (AvatarSkillConfig, AvatarRankConfig, AvatarSkillTreeConfig, ...), level values at max traces
     (CLAUDE.md max traces rule) and the eidolons the account has plus each eidolon that changes a mechanic.
   - The ability configs: `.gamedata-stages/Config/ConfigAbility/Avatar/<Name>_Ability.json`, falling back to `.gamedata-full/`
     (framework/README.md "Game data"). Read listeners' phases (`OnListenBefore*` vs `After*`), modifier lifetimes
     (`LifeTime`, `LifeStepImmediately`), what scales with what (ERR on energy, level tables, `*Base*` fields).
   - Fribbels' conditional for the kit (`vendor/hsr-optimizer/src/lib/conditionals/...`) and its finalizers.
   Write down the numbers and your reading of each ability, trace and eidolon before opening the kit.
2. **Then the code.** The kit file, its header (sources, readings, `IN-GAME CHECK`, `NOT MODELLED`), its tests and the Fribbels
   parity test. Compare item by item with your reading.
3. **Re-check the failure classes** in `framework/validation/failure-classes.md` that apply (at least F1 Fribbels overrides at 1-5
   enemies, F5 before / after phases, F8 ties after advances, F11 scaled vs unscaled, F15 thresholds).
4. **Probe, don't guess.** Where a finding depends on behaviour, write a small probe or test in a scratch folder (never in the
   repo) and run it; say which findings are Computed and which are read from code (AGENTS.md T3).
5. **Mutation-spot-check** the kit's tests: break 3-5 things the tests should catch (a multiplier, a flipped condition, an
   off-by-one turn count, a dropped handler) and report "x/y caught"; restore everything.

## Output: `framework/validation/review-<kit>.md`
Model: `framework/validation/review-herta-1013.md`.
- Header: reviewer (fresh agent), date, the NouSR commit reviewed, "formed the reading from the game text and data first".
- Sources used (commands, tables, ability files, Fribbels files) and the numbers taken from the tables.
- `## Findings`: a table `| # | Item | Game text / data | Code | Verdict | Sev. | IN-GAME CHECK |` with a verdict of
  right / wrong / unverified / missing and a severity High (changes a recommendation or an anchor) / Medium (moves numbers
  noticeably) / Low / Info. Cite file:line for code and the exact text or data key for the game side.
- Mutations x/y and the probes run.
- A short summary: counts per severity and which findings need an in-game check (proposed check text for the test plan).

## Rules
- Read only; do not fix the kit (the author or the lead does, each finding with a test or an assumptions entry).
- No absolute home paths or personal data in the report (AGENTS.md Gi5). Do not commit unless the brief says so.
- Long tool output stays in your scratch folder; the report holds the conclusions with their evidence.
