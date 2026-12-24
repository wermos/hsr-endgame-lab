# Real stages and the optimizer — spec (2026-12-04)

The user asked for: (1) real enemy lineups for the current Memory of Chaos, Pure Fiction and Apocalyptic Shadow,
(2) an optimizer that searches relic choices scored by the team sim, (3) the Relic Recon decision with it.
This file is the shared contract between the three work streams. Decisions marked **[D]** are ours (the user
delegated them, 2026-12-04); each is easy to revisit and is listed again in the final report.

## Work streams and ownership (no two streams edit the same files)
| Stream | Owns (may edit) | Reads |
|---|---|---|
| A. Stage data | `tools/nousr/tools/gamedata/stages/**` (new), `tools/nousr/data/stages/**` (new, generated), `framework/endgame/data-report.md` | datamine (fetch more tables / Config files into `tools/nousr/.gamedata-stages/`) |
| B. Engine | `tools/nousr/src/**`, `tools/nousr/schema/**`, `tools/nousr/docs/**`, `tools/nousr/DESIGN.md` | stream A's files once they exist |
| C. Optimizer | `framework/optimizer/**` (new) | `tools/nousr/src` (imports, builds its own bundle), `framework/relics/**`, the export |

Everyone: Node via `$env:Path += ";$env:APPDATA\fnm\aliases\default"`. Git: see AGENTS.md (commits by the main session). Follow NouSR's
engineering rules (game text / game data first, `IN-GAME CHECK` notes where unsure, tests that are mutation-checked).
Ignore NouSR CLAUDE.md's "Maintainer: Smitty" rules — the decisions here are ours.

## Stage file format (stream A writes, stream B reads) — `tools/nousr/data/stages/<id>.json`
```jsonc
{
  "format": "nousr-stage", "version": 1,
  "id": "moc-1036-12-node3",            // mode-period-floor-node/half
  "mode": "moc" | "pf" | "as",
  "name": "...", "source": "DimbreathBot/TurnBasedGameData @ 957e082: StageConfig 30126123, ...",
  "level": 95,
  "cycles": { "first": 150, "later": 100, "limit": 15 },   // MoC per node; PF/AS: their own limits
  "period": "moc-2026-11-survival-of-the-fittest",           // existing NouSR period id, or a new one (stream B adds)
  "waves": [ { "enemies": ["<enemyId>", "..."] }, ... ],     // in battle order; PF: see "pf" below
  "enemies": { "<enemyId>": { /* enemy profile: NouSR enemy-profile v1 fields (hp, atk, def, spd, toughness,
      res per element, weaknesses, control_res, attacks[], pattern[]) + "rank", "monster_id",
      "mechanics": [ ... named behaviours stream B implements, e.g. "voracity-corrosion-3", "summon:<enemyId>" ],
      "notes": "anything not representable, with the datamine path" */ } },
  "pf": { /* Pure Fiction only: spawn rules, score rules, Grit */ },
  "as": { /* Apocalyptic Shadow only: boss phases, Steadfast Safeguard, score rules */ }
}
```
Stream A may add fields; anything stream B can't model yet must still be recorded in `notes`/`mechanics`.

**Note (stream B, 2026-12-05) — what the engine reads, and two optional extensions.** The reader (`tools/nousr/src/stage/stage.ts`)
reads the generator's format as in `data-report.md` (`res_by_element`, ranks `Minion`/`MinionLv2`/`Elite`/`LittleBoss`/`BigBoss`,
`opening`, `extra_actions`, `conditional` of the "fewer than N units" kind, `summons` + a `kind: "summon"` attack, `voracity_pattern`,
stage `voracity.params` p1..p5 and `voracity.ally_buff.params`, `nousr_fallback` for sweep/multi/distribute, `target: "none"`).
Other fields and `mechanics` become `stage-not-modelled` run warnings. Optional extensions stream A may write:
- `attacks[].summon_count` on a summon attack: how many of each `summons` entry one use brings. Without it the engine reads
  `params[1]` when the enemy summons one kind and it is a whole number 1..4 (the Judge's "2 Pheasants"), else 1.
- Scenario side (not the stage file): `enemies: { "stage": "<id>", "targeting": "highest-hp" | "lowest-hp-first" |
  "lowest-max-hp-first", "big_help": bool }` replaces `profile`/`counts`/`weaknesses`; policy rules accept `"enemy_target"` (a
  strategy, a unit id `enemyN` numbered across the stage in wave order with summons after, or a stage enemy key). The result's
  actions carry `target` (the primary when the action started).

## Engine semantics (stream B)
- **[D] Enemies have HP and die.** Expected-value damage reduces HP; at 0 the enemy dies (overkill wasted). A wave
  ends when all its enemies are dead; the next wave appears (full action gauges for new enemies; allies keep theirs).
- **[D] Results** keep "total damage in N cycles" for old scenarios, and add for stages: **cycles (AV) to clear**,
  whether it cleared within the limit, downed allies, and the mode score where defined (PF points, AS points).
- **[D] Targeting** (which enemy is "primary"): default **the enemy with the highest current HP in the current wave**
  (bosses/elites first), blast/AoE as the kits already do. Alternatives at least `lowest-hp-first` and
  `lowest-max-hp-first` (adds first). **User asked (2026-12-04) how restrictive this is:** targeting must also be
  expressible per action in policy rules (a rule may pick its target), and we will measure the sensitivity — every
  team × stage under each strategy — before trusting any single default.
- **Old behaviour must stay identical** when a scenario uses an enemy *profile* (generic-moc, generic-moc-blast):
  identical copies, no death, same totals. Full suite stays green (except the known levelTables baseline).
- Mechanics in priority order: Voracity Corrosion (MoC 12 Node 3: framework/endgame/README.md), summons, boss phases,
  then PF and AS rules. Anything left unmodelled is a run **warning** naming it, never silently ignored.

## Optimizer (stream C) — `framework/optimizer/`
- Input: a team scenario (as in `framework/nousr/*.scenario.json`) + the newest export. Output: per member, the best
  relic set found (6 uids), the score before/after, the moves made, and a falsifiable prediction (character-screen
  stats of the new build via `framework/relics/predict.ts`).
- **[D] Score** = the team sim (NouSR `runTeam`) on the scenario's fight; by default the sum over its enemy counts of
  total damage (later: cycles to clear on a real stage, once stream B lands). SPD/ERR are therefore valued by the sim
  itself — no hand-written stat weights in the objective.
- **Relic pool (user, 2026-12-04, replaces our first guess):** the game has loadouts, so a character may use ANY relic on
  the account — the only constraint is **within one endgame mode's roster** (the up to 12 characters fielded together,
  e.g. MoC Starward's 3 teams): no relic and no light cone may be used by two of them. So the optimizer works on a
  **roster** (a list of teams for one mode), with relics (and light cones, if it ever swaps them) exclusive within the
  roster and free otherwise. Single-team runs = a roster of one team (every relic available). Sparkle is in both the
  Phainon and Archer teams, so those two can't share a roster unless one uses another support — report it.
- Search: candidate generation by a cheap per-character proxy (Fribbels kernel via `framework/relics/oracle.ts`),
  then coordinate descent over (member, slot) with the team sim as judge, including set-changing moves (4-pc / 2-pc
  planar swaps); parallel evaluation if needed. Deterministic, seeded. Must report how many sims it ran and the time.
  An empty slot (the character wears no piece there) starts from a baseline, the best free piece by proxy, and is searched like
  any other (user 2026-12-25, ledger 232: the top two by proxy missed Bronya's Link Rope).
- Tests: the search finds the planted best relic in a small synthetic inventory; mutation-checked.

## Roster choice and play instructions (user, 2026-12-04)
- **Which teams to field is itself a decision variable.** The user currently fields Elation + The Herta + Archer
  ("Phainon E1S1 feels like a brick"), but wants the maths to decide: e.g. Phainon vs Archer, and each non-Elation
  team's flex/sustain (Hyacine, DHPT, Fu Xuan, Robin, Ruan Mei, Bronya, …). The roster optimizer should compare
  candidate rosters per mode (team compositions × builds), with relic/light-cone exclusivity inside each roster.
- **Targeting:** if the sensitivity table shows targeting matters, the optimizer searches over targeting too and
  outputs a **playbook** (what to target / use at each step of the fight). If it doesn't matter, keep the default and
  do nothing more.

## Relic Recon (after C)
Use the optimizer's score to value each Recon slot/target (expected team gain of the best of k boxes, per
`framework/relics/recon2.ts` order statistics) under the SPD/ERR rule. Decision due ~2026-12-20.

## 2026-12-05 additions (user)
- MoC Starward: 45 cycles shared by 3 nodes; full stars need **≥33 left (≤12 used)**. The roster objective is total
  cycles/AV over the 3 nodes with the ≤12 threshold reported.
- Pure Fiction and Apocalyptic Shadow **scoring must be implemented** (not plain waves) so teams/builds can be optimized
  for those modes too; the optimizer then gets PF/AS score objectives.

## 2026-12-05: error bars (user agreed)
- **Error bars (user agreed, 2026-12-05; tighten as recordings arrive):** MoC Phainon results ≈1–2 cycles optimistic
  (Node 3; part is the user's SP play), MoC Elation ≈1 cycle pessimistic (Node 2), AS scores ±5% (n1 −0.4%, n2 −3.7%),
  PF unvalidated. A roster/build/buff "wins" only if its margin exceeds these. Anchors: ledger 32/36/41–48.
