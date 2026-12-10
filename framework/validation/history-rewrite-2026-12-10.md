# History rewrites, 2026-12-10: scrub, then signing

Two rewrites on 2026-12-10, both done before any push of the affected commits; all content, author / committer names, emails
and dates, messages and merge shapes are unchanged (checked commit by commit; logs and before / after metadata kept locally).

## 1. Scrub (main repo)
Five file versions in the then-unpushed commits held the absolute home path, which contains the user's name:
- `framework/optimizer/runs/upgrade-2026-12-06.json` / `.log`: the export's absolute path (review F-01, from commit c042ff0);
- `framework/validation/conductor-dmg-gap.md`: a worktree path (two versions, from 11dcc98 / e8c5d91 on);
- `framework/optimizer/runs/starward-moc-1036-12.log`: a crash stack trace (commit 348777e).

Only those lines changed, to the wording the files used afterwards (relative export names, `<HSR-wt>`, `file:///<HSR>/`);
the final tree was byte-identical. The scan before it covered every file version and commit message of main, every local
branch, NouSR's `hsr-framework` and the vendor fork's own commits: the name, the Windows user, home paths, the email and its
domain, the game UID, the host name, every 9-digit number that could be a UID (each checked), and exports, screenshots,
video, `.gamedata` and `dist/` paths. Nothing else was found; NouSR and the vendor fork had nothing to scrub.

## 2. Signing (all three repos)
Every commit of the user's own (committer wermos) is SSH-signed (ED25519, the user's GitHub signing key): the vendor fork
`wermos/hsr-optimizer` `hsr-framework-perf` (7 commits on Fribbels' 31644d9), NouSR `hsr-framework` (the 206 commits on top of
`upstream/main`; upstream's commits untouched) and main (all 265). Submodule pointers were remapped to the signed commits
(NouSR -> vendor, main -> NouSR), so every old checkout still resolves. Branches `gap-measure-engine` / `gap-measure-stage`
(main and NouSR, unmerged measurement work) were moved onto the signed history the same way. The Starward setting-check job (main branch
`claude/compassionate-franklin-8d5e7a`, NouSR `setting-mc`, made on the old history) was rebased onto the signed history,
signed and merged the same day (main 02034f8, NouSR abc96c0); its later commits (J1-b status and rewrite, banked nodes, J1-c,
the Decaying Shadow's Imprisonment) were cherry-picked and signed the same way (main up to 32f1040, NouSR a835bf7).

## Old -> new hashes
A hash cited in the ledger, a doc or a result file before this date is in the left column.

### Main (hsr-endgame-lab)
| before 2026-12-10 | signed | subject |
|---|---|---|
| 78300db5cf | 5eaa6bbfcb | HSR decision framework: simulator fork, Starward optimizer, validation ledger |
| 93df3e46e2 | 32e7b9bff4 | Add FiniteHSR as a reference submodule |
| fb2f56ed33 | a28cbc9572 | Update FiniteHSR to 6809346 (11 upstream commits); note its Phainon/Herta verdict needs a  |
| a000ac1019 | c8f98380c5 | Optimizer: --check-moves (benefit check for moves already made); PF 2028 run on the fixed  |
| 4a8ff9a0c1 | 0492a52f15 | CLAUDE.md: PF cap decision (uncapped / expected points, --pf-score switch) |
| afd9c49b8b | cd4f823481 | Point the NouSR submodule at the fork |
| 2022eb5477 | 369749ec09 | CLAUDE.md: NouSR remotes (fork as origin, smttyZ as upstream) |
| a9b19fda5e | d2dbaf03a9 | AS boss traits and Herta (1013) kit: results, records, docs |
| 0a6bf9d007 | 5de1fb3886 | Suite fully green: level tables from our datamine commit (NouSR 6711f35); Herta independen |
| 53b805703f | e6afaa0237 | Herta review fixes and Ashblazing single-source stacks (NouSR fe8b6c0) |
| c042ff01be | ec22b3c488 | Relic-value engine, --upgrade planner, Recon re-priced, PF cap switch |
| 3e820e640c | ea3f4f554f | Starward: The Herta / Herta / Tribbie / (Hyacine | DHPT) as candidates |
| 4c14466e6f | a6f5527988 | AGENTS.md: development standards; proposals for the user; stale docs fixed |
| 0eec7a8c08 | 28f38a9bea | FiniteHSR comparison (6809346): our The Herta Enhanced Skill bonus placement and Phainon's |
| d5b83f9b4d | 63911100b0 | The Herta and Phainon kit fixes (NouSR): 18 scenario results refreshed, ledger 60-61, assu |
| 6088c5e79d | 529bf3a9ef | Starward: The Herta's aim searched per team x node by default (user 2026-12-06) |
| fd1beac3c8 | dc4a28c3b1 | AS error bars per node (user 2026-12-06): node 1 +-5%, node 2 +-10%, node 3 +-5% unanchore |
| d3bec95f33 | 685a98198c | Test plan Session H: kit recordings (The Herta TH-A/B/C, Phainon PH-A/B, Herta HE9/HE1/HE2 |
| 15a695ae61 | 251aefcf2f | Upgrade/Recon placements in plain words: 'Sparkle in PF (team: ...)' |
| c6e87fba9e | fd2903deec | Final PF and MoC runs (fixed engine, Herta teams, The Herta's aim searched); test plan Ses |
| 5b7eac0db0 | 2cc3a8f011 | Final AS run (per-node bars, The Herta's aim searched); test plan Session K; predictions P |
| c5e375e91d | 0157a0ea62 | Relics named in full: show.mjs prints set names and % main stats; test plan lists set/slot |
| 8d8727c2f8 | daca5f7c79 | Research: how Genshin Optimizer / Fribbels / gcsim make search fast, and which ideas fit a |
| 910993e2db | c9d1f7819c | Relic drop model in one place (drops.ts) + farming domains from the datamine (domains.json |
| 8772bcc030 | 090b70c4aa | domains.mjs --check: compare content, not line ends (core.autocrlf checkouts hold CRLF) |
| c3a56a36d6 | a1e32adaa9 | Independent harsh review (49 findings); recommendations-2026-12 marked superseded; CLAUDE. |
| 9f28188e48 | b9b560495a | Drop rates: community research (2023 Bilibili dataset); constants kept, sources re-cited;  |
| d6680fd506 | cf6db1f383 | Independent reviews of the inherited kits: Anaxa / Tribbie / Hyacine (a) and Dan Heng PT / |
| 92582c3a6a | 4456cfb761 | Drop rates: the live Tencent sheet read in a browser (21,157 main stats, 28,883 substat re |
| 874ba9aa5d | bc82d0b320 | Feet SPD main-stat odds 10% -> 12.4% (community sheet 615/4,949; Fandom 12%); golden draw  |
| fef3d98956 | 06241e9303 | gitignore: agent worktrees under .claude/worktrees/ |
| 444e43057d | 0b23cf43c6 | Run outputs as compact JSON (user, 2026-12-06): existing runs/*.json rewritten without ind |
| 166a7eda46 | 1c8bcc4c2a | Relic value engine: value-now baseline, smooth MoC AV, 5% stop rule, sim-priced set breaks |
| 96e3c659a1 | 9548e6f46d | Optimizer sims: kernel memo across a worker's battles (NouSR df25024) |
| 7db80eac59 | 75ed1401f2 | perf-2026-12.md: optimizer profile, kernel memo speedups and proof, ranked proposals |
| e3dee97608 | b2125a8117 | NouSR 20cd679: Fribbels speed patches F1-F6 (pin bump) and the adapter that uses them |
| bfed7270c6 | a18dd3275e | Optimizer: content-keyed sim cache across runs (research note E1) |
| f4a5ba3cb4 | 868bc97df1 | Optimizer workers load their teams lazily |
| d35faee1a9 | 5145924630 | NouSR 89cfec2: per-battle build ids in the kernel cache key |
| 994a6d619a | 8a6d9fec3b | perf-2026-12.md: Fribbels patches, sim cache, lazy loading, context-memo audit (before/aft |
| f0885c4129 | da35596900 | Merge branch 'worktree-agent-a6bc9db490d91438e' |
| 6779cd18af | 79fba20e83 | Dan Heng PT's Technique modelled (NouSR 8d536c4): DHPT scenario results refreshed, ledger  |
| 3a083f15f5 | 4fea237231 | Merge Dan Heng PT's Technique (NouSR c64dbb7 = 4x speedup + Technique merged) |
| b1b1dd4d22 | dabf09a4c4 | Starward rerun on the merged engine (4x speedup + DHPT Technique): Bondmate variants, dete |
| 6eb39086a9 | d03db30447 | Noise rule (user, 2026-12-06: statistical test): a gain counts only if mean > k*SE over pa |
| 9176d851d6 | 64c0e4b0a8 | Starward rerun on the noise-rule benefit check: MoC back to 12 cycles (The Herta Head 1164 |
| 291ed98605 | 5d4ea8ed1e | Upgrade plan (30 relics) and Recon rerun on the noise rule; planner fixes: top-P placement |
| 1b21ac88f5 | e9e8ca2de8 | Ledger 66: levelled 23653 checked; the plan's 73% rested on a setting picked under capped  |
| 69dc5bda75 | 6350d649f8 | Ledger P32: Sparkle's and Rin's character screens after the J1 moves match the prediction  |
| 168fe023c2 | 60bf1d97c4 | Value engine: each build valued at its best node setting (ledger 66) |
| eb0f9d3622 | c3cae52439 | Ledger P29: I1 recorded (new sphere on Yao Guang): 40,000 points as predicted; cleared in  |
| d25c2fa66d | 9feac4a246 | Ledger 67: the Elation PF sim loses its cycle in the opening (Gepard at 56% vs the sim's 8 |
| 0c47cdc3b6 | ac5be5a037 | Ledger 67: I1 cycle-1 timeline; the sim misses three enemy death passives (Candle Flame, R |
| 780a569325 | ead988e664 | Upgrade plan (30 relics) and Recon on the best-setting engine (ledger 66), export 2026-12- |
| 9968a13c24 | 0af229c303 | Ledger 68: J1 practice run, Rin downed at the wave change; the sim's expected-value enemy  |
| e95e1d11c8 | c7ca7f7810 | NouSR 061b611: enemy death passives modelled (ledger 67, assumptions DP1-DP6); I1 gap stil |
| ba3eae9c16 | ebca1aba01 | Harsh review fixes: F-03 MoC gaps per wave from NouSR's wave clears, F-04 anchored MoC bar |
| d8aee38dfe | 90924606e1 | CLAUDE.md: anchors updated (MOC_ANCHORS, I1 / PF anchor, J1 screens, ledger 68) |
| 61e0fd1dde | 319109b05f | Verdicts (user, 2026-12-06): F-06 bars combine in quadrature; F-07 node-relative gains, re |
| b523bce5d0 | 8d43bf387f | Inherited-kit review fixes (NouSR 7c4ecb0): ledger 69, assumptions, scenario results regen |
| 5e9b043cf6 | 0c132109f7 | Merge the inherited-kit review fixes (NouSR afefc19); stored results regenerated on the me |
| 877743a53d | 0433682099 | Ruan Mei and Bronya kits: NouSR pointer, scenarios, kit text, assumptions RM1-RM5 / BR1-BR |
| 96d614db35 | ca6c234369 | Merge Ruan Mei (1303) and Bronya (1101) kits (NouSR aca2a57); not in the optimizer's candi |
| 76d00e77eb | 4a79ec49c4 | Independent review of the Ruan Mei and Bronya kits: 0 blockers, 1 major (EQ-1), 3 minor, 7 |
| 07b5196f15 | 505cf5307e | Starward rerun on NouSR aca2a57 (death passives, kit fixes, verdict rule): rosters unchang |
| bb12fdc763 | 4ca091457a | Ruan Mei / Bronya review fixes merged (NouSR 0ca0263): EQ1/EQ2/RM5 settled by the config,  |
| b36a74b33f | 12565cb24e | Ledger 67: Elation PF gap investigation (the 11-12M readouts include the PF per-kill True  |
| 0f3cfb4e77 | 7118c5667a | Death risk merged (NouSR): J1 no-down 90.5%, 97% with Rin / Sparkle / Robin / Archer; P38  |
| 9cf5955ece | 5eb3bd2e6e | SW3 settled: Silver Wolf LV.999's loot-box draw decoded (SP- and MMR-weighted, no repeats; |
| 3626297183 | f22b45dd08 | Silver Wolf LV.999 loot-box rule in the kit (NouSR): Elation results regenerated (within |
| 01b4de686f | 860410d1b2 | J1 line-up redone on the corrected sweep side: Archer / Sparkle / Robin / Rin 97.0% (as pl |
| af475b29af | 48d790b668 | Ledger 67: A5 traced in the sim: all enemy debuffs and Surging Grit on, Concordant Truce m |
| 789bb80a81 | 26340a837a | Ledger 74: J1 attempt 2: enemy hits match within 1 HP; the sim misses OneMorePerTurn (Hool |
| fb74226b7b | 3057402e53 | Elation gap found and fixed: Pearl's proc (all standing enemies hit, attacker's Certified  |
| 630ff9cba6 | 1a0028f026 | Enemy actions merged (NouSR): OneMorePerTurn holders act twice a turn, Hoolay's wolftroope |
| f64e3db05d | e970018124 | Ledger 76: J3 recorded (10 Cycles Used, P34 hit); enemy actions game ~60 vs fixed sim 29:  |
| 5a725c715f | d4875393d1 | Ledger 77: AS n1 enemy actions: the Conductor acts twice a turn as fixed; the rangers act  |
| 7308afdcd6 | 2a462ebdce | Ledger 78 / P39: Robin E2-E5 value: E2 is the only step that changes results (+8-15% damag |
| 1f84facfcd | f198655016 | Anaxa: Sublimation costs no enemy turn (config + J3 video); J3 sim now cycle 11 like the g |
| b932fd50fa | c6862da6a2 | Optimizer: --eidolon key=n,... prices an eidolon the account does not have (Robin E2 befor |
| 6e2e0a610f | 9c652ca7a2 | Ledger 80: J1 wave-1 gap explained (policy, a turn-order engine fix, Fleeting Veil, luck); |
| 37ae32dfe3 | 57194fd61c | Enemy gaps merged (NouSR): rangers once per turn, Torque Counter, summon first turns, AI b |
| 8c25b1e42a | a3c9a8fb38 | Ledger 82: the J3 gap: the Judge of Oblivion has 4 toughness layers (StanceCount 4), the s |
| 108a1484d3 | 679b16ec7a | New export (Sacerdos farming) and exact engine speedups (perf-2, ~6%); stored results rege |
| 0035e19265 | 8af7d5527d | gitignore: dist-*/ (side bundles like dist-farm are builds too) |
| 84e255e7cd | 89a69416f5 | Optimizer: --farm, the farm check (which cavern / planar extraction per 40 TP, cavern or p |
| c9d2bc57b4 | 62cff2c67d | Ledger 83: the Fribbels transformComboState patch declined (maintenance risk) |
| 8784702960 | 5329fb4703 | Toughness layers merged with carry-over (both Judge anchors match); MoC anchors re-derived |
| 0e226ba8b9 | 5d5c7c363f | Optimizer: per-node policy variants (named rule edits of a team's policy, searched like ki |
| abb6536e50 | 30f94f543b | Independent review of the 2026-12-07 engine changes (NouSR 0ca0263..a6f7030): 0 blocker, 2 |
| 589be0fbcb | a9659ca0b1 | Ledger 85: engine review (0 blocker / 2 major / 8 minor); TL-3 and TL-2 fixed (NouSR); the |
| 64c51363de | 8f2da90536 | Ledger 86: AS n1 pace gap: Forcefield tally per attack (not per hit call), Pommy insert ga |
| 1af2dfc59d | 08283b0b08 | Phainon MoC error bar widened to [0, +3] until the TL1 carry-over check (user decision, re |
| 1274f660c8 | 7d5c53f51a | Review fixes + AS n1 Forcefield tally merged (NouSR); K3 sim 225 AV (game ~253); stored re |
| 353b89e620 | 3a69c5dd56 | Independent review of the farm check and per-node policy variants: 0 blocker, 6 major, 10  |
| 667a89f696 | 71694f2914 | Web research on open mechanics questions (2026-12-07): no contradiction found; TL1 carry-o |
| 4a4316017d | 5b641ee9dd | J3 pinned as a MoC anchor: herta_dhpt node 3, default policy, sim 11 = game 11, bar [-1, + |
| 5a6589f641 | 33dec0f817 | Ledger 89: TL1 settled by frame measurement (10 carry, 0 against); TL2 / TL3 contradicted  |
| da804b57b6 | 3c998f2375 | Whole datamine local (.gamedata-full, fetch.mjs --full): CLAUDE.md, new-reset runbook, dom |
| d05da33814 | 3add81574c | NouSR: full datamine merged (fetch.mjs --full, reader fallback) |
| 4970d572e0 | 6b48918330 | Ledger 90: Session H from existing recordings: PH-A, PH-B, TH-C answered (match the kits); |
| 9b9f9b0d5c | 5794bdd073 | Farm check review fixes FA-1..FA-9: paired sets per draw, zero-stratum floor + Neyman opti |
| ea160ab2ef | fa9fbc1c8e | Policy-variant review fixes PV-1/2/4/5/6 (+ PV-3/7/8/9/11): settings replace the default o |
| a144b9cb09 | 171a1e6106 | Review notes for the optimizer review (fixed in 4a43160 / 9b9f9b0 / ea160ab) and ledger 91 |
| d739124ea4 | cf3b97cde6 | Phase toughness ratio + uniform first loot box merged (NouSR); ledger 92 (the Pommy's 7 tu |
| d7a62bcb54 | fa575e2f3c | Phainon fixes merged (NouSR): Souldragon stays when Phainon is its Bondmate; E1 kills spee |
| b87b62a37f | abaff3f364 | TL2 / TL3 merged (NouSR); MoC anchors re-derived on the final engine (J3 [-2, 0], Phainon  |
| 8ddb8005a3 | fd85c16467 | Final runs on the final engine: Starward MoC / PF / AS, upgrade plan, Recon, farm check; p |
| 2f5a373000 | 2d8be75138 | Showcase videos: analysis guide, four creator-clear reports (3 Archer Node 1, 1 Elation No |
| 6edbff32e7 | 21a6e0ff1d | RMC kit merged (NouSR ea82dab); archer_rmc candidate team; Pearl planar study (P43: Vonwac |
| 3abb90f6af | 54464fb136 | EMC kit merged (NouSR eaa9606); elation_emc candidate team; ledger 97 |
| 89c0e25823 | 561edb28fe | SW LV.999 kill continuation merged (NouSR ff31fd2); stored results regenerated (18 of 41 m |
| 46aae5866b | 34e9912a6f | KC3 settled (SW LV.999 Enhanced Basic has no Talent hit; SW4 wrong: MMR factor on boxes /  |
| 755f57d9e8 | e3a0258cef | MoC 1036 n1 engine fixes merged (NouSR 9402ffd): battle-event Speed unscaled, Archer's cha |
| d0d554ef8e | daf2cf7a5e | Reviews and studies: EMC, SW kill turn, Node 1 engine fixes, MoC 1036 n1 policy study |
| 11dcc98e95 | f8461e33c6 | DP1 merged (NouSR 836ca51): PF death passives read the unscaled Max HP; stored results reg |
| dc9d4b36ee | cb92a376bd | SW4 merged (NouSR 2937c16): SW LV.999's Hidden MMR factor on every hit during her Enhanced |
| 9146e2960c | ddc76b82cc | Set ceiling (--set-ceiling): is a character's best relic / planar set one never farmed? |
| 75651f81c9 | 56072658e4 | value.ts: choose every build's node setting on the node's own HP scales |
| 61c001f7e2 | ba9a89ba6f | Merge branch 'main' into set-ceiling (NouSR ff31fd2, RMC / EMC candidate teams) |
| 4ab6437f57 | 451ee13517 | sim.ts: stage kit-option overrides apply to the run's team only |
| 08a558db80 | 9e5da9dfb3 | Set ceiling: the SPD floor is the cost's primary rule; owned lens takes no SPD-lowering pi |
| a160b54c70 | 3c9b21b530 | Merge branch 'main' into set-ceiling (NouSR 9402ffd: MoC 1036 n1 engine fixes) |
| 7f5e565158 | b9f9b5cf64 | Set ceiling run for every fielded character (runs/set-ceiling-2026-12-08); ledger 101 |
| 58a549c4ab | 5af9336b96 | Merge set-ceiling: --set-ceiling mode; value.ts node settings on the node's own scales; st |
| e8c5d919e2 | e1ec870866 | Conductor fix merged (NouSR 6497565): AS Steadfast as a separate 50% DMG reduction; stored |
| 2bd76a885d | 570252ff32 | Policy variant n1_video for archer_rmc (the MoC 1036 n1 policy study's play order) |
| 32d4077445 | 2d9c062c61 | Review triage 2026-12-08: 224 findings classified (fixes on the review-triage branches, no |
| cd2e5047b9 | 9820c87963 | Value engine: an empty relic slot is its own pseudo-set (RMC wears no Planar Sphere, EMC n |
| 1bbb62b605 | bd8d6bcf6b | Value engine: empty slots in the worn-piece stat vector, SPD check and SPD sum; set-ceilin |
| 67133d2062 | c26328c0ad | Runs 2026-12-08: upgrade (level nothing), Relic Recon (no target clears the noise; best 0. |
| a6b9e1b81b | fcb36e3178 | AS error bars: validated only for the team the anchor recorded (elation n1, archer_hyacine |
| 84e5881eaf | 21e214da6c | objective.test.ts: F-05 cases on node 1 (node 2 is unsupported since ledger 105) |
| 183df5e799 | 6faa1dcefc | objective.test.ts: SCORE_STARWARD pinned to NouSR's node-3 stage files (review-harsh F-30; |
| 00229d5511 | aa9cdbfa92 | Archive the first Relic Recon tools (relics/recon.ts, recon2.ts, run-recon2.ps1) and the t |
| 85c2c037f0 | c42d8c67a8 | Remove the stale framework/nousr/pf-as-scores.json (two engine generations old, read by no |
| 566dbbead4 | 101059f132 | Ledger: no blank lines inside the tables (rows 56+ and most open predictions did not rende |
| e8c84b7a45 | 6bbbe21be0 | Runbook: build-stages.mjs writes, --check is read-only (NouSR F-20); stage-buffs likewise. |
| 514aa1f939 | 3296a2a08c | Kit text dumps for every kit in a candidate team (Herta 1013, The Herta 1401, Tribbie, Ana |
| a387de7af8 | 72661bc9e5 | Runbook step 4: PF / AS params now stop the run when missing (NouSR F-22 / F-23); a line f |
| 7494f4ba3c | ba8f0bea67 | NouSR review-triage (0640bf0): the triage's engine fixes (framework review triage 2026-12- |
| caa571c326 | c2719190d5 | merge(review-triage): the 2026-12-08 triage's framework fixes; NouSR 8d16338 |
| d904f64472 | ed8d203fc6 | validation: AS node 2 re-anchored on the recording's targeting (sim 3,042 vs game 3,293, - |
| 618958dea1 | 410aa5ee6f | tooling: framework/check.mjs runs the whole gate in one command (standards S1) |
| 4cc2d76656 | bf13fd11b6 | validation: failure classes to re-check (S7, F1-F16) and saved agent briefs with an agent  |
| dca72dee67 | 9e4db66253 | docs: CLAUDE.md / AGENTS.md split (standards decided 2026-12-08) |
| 86e018707a | 35cef3aebb | docs: area prefix in commit subjects (AGENTS.md Gi6; standards S8, user 2026-12-08) |
| c7233e9b67 | b08eccedc9 | tooling: kit-review skill for the independent kit review (AGENTS.md K5; standards S10, use |
| 785d08e5db | db53df9860 | validation: the review triage's drafted doc lines applied (assumptions, ledger, test plan; |
| cd92ae4226 | d09c46e6e9 | validation: agent ledger row and brief outcome for the triage doc-lines job |
| 5126121405 | c59ba043a0 | validation: in-game anchors as executable checks (standards S3; ledger 109) |
| bb394f0045 | e19a53e598 | validation: kit status table (standards S5): which commit each review covered, what change |
| b9fc80cc7b | 9efb187fdd | merge(sweep-test): NouSR 44664b2, the sweep / invariant test (standards S11; ledger 110) |
| d622a6086d | cd988ef474 | runs: Starward / upgrade (top 10) / Recon / farm / set-ceiling rerun on NouSR 8d16338; P48 |
| 8e3a8ea098 | 845f7c7247 | tooling: check.mjs builds NouSR with its CLI config (vite.config.cli.ts), as npm run build |
| eef1908291 | 91bd73c103 | engine: NouSR f6072f9, fail fast on invalid numbers (user decision 2026-12-08; ledger 112) |
| 9ba2e1101e | eeb212e09e | validation: independent re-reviews of seven reviewed-stale kits (The Herta, Phainon, Dan H |
| 5da432d0d4 | cb5920ae43 | validation: number the kit re-review ledger row (113) after merging 9ba2e11 |
| 493c401140 | 57645873b4 | validation: the Elation MoC n2 wave-1 gap is a damage shortfall, not the Aha Instant order |
| 40e2a37565 | e2217934ff | docs: NouSR pointer for the Aha Instant rulings (wave clear carries on; boss phase change  |
| 6fc06e97ce | 7140b731d4 | validation: Aha Instant vs boss phase change checked on the recordings (ledger 114: K3 sup |
| 0f9b26b9bd | 105c4ac43b | validation: Yabuli showcase build cards read from the video (all four: stats, pieces, ligh |
| cfa1e08a00 | a5d2c08cfd | validation: Yabuli showcase sets as read out by the user (SW EGMG 4 + Punklorde; Pearl Eag |
| 283bd6982f | 3cf014533f | runs: F-11 Starward at double budgets: searches converge, same advice in every mode (ledge |
| 85eab08c70 | 52af260d7f | docs: in-flight state lives on disk in .work/ (git-ignored), never only in the chat (AGENT |
| 97b5ce6615 | 5afe96c6f1 | validation: Phainon re-review fixes built (PH-H BaseSpeed 106, PH-F, PH-R8, PH-R11, PH-R10 |
| 44e92fe9b8 | 253646bcbd | merge(phainon-106): Phainon re-review fixes built (PH-H BaseSpeed 106, PH-F, PH-R8, PH-R11 |
| 035c9f2bb3 | 510060fef6 | runs: stored results on NouSR 5304c2e (Phainon fixes: only the 9 Phainon scenarios move);  |
| fa305dd4d6 | 117502f4ad | validation: PF 2028 n1 (I1) wave-3 Aha Instants traced: they kill adds now; Concordant Tru |
| 3052ca7ce3 | 7cd228b681 | validation: Yabuli showcase with the creator's exact pieces (fit-showcase-builds.mjs exact |
| f611e23f9a | c9996d7f5e | merge(elation-pf-w3): PF n1 wave-3 Aha Instants (Concordant Truce at Participant ID 149, I |
| 2d0e47f090 | e55fc51294 | runs: stored results on NouSR c25008a (Concordant Truce at Participant ID 149): PF moves o |
| 381c4cd319 | 605c6fbd2a | validation: 2026-12-08 re-review fixes for Silver Wolf LV.999, Trailblazer (Remembrance),  |
| 1e283a5214 | f4741f9c1c | merge(rereview-fixes): re-review Medium findings (SW999-G1 fixed; RMC-E4M kept as unsettle |
| 36ff9d716e | b0d98442b7 | runs: stored results on NouSR ad1f476 (re-review fixes): Elation only (SW LV.999 box order |
| abafebef6b | eecbecdd54 | kit(lc): NouSR 8d2981d, The Hell Where Ideals Burn and Flickering Stars registered; game t |
| 69b5e804d7 | 4cbd356582 | validation: independent reviews of The Hell Where Ideals Burn and Flickering Stars (no Hig |
| ed2da0b969 | 917187cfc0 | validation: Archer showcases on the creators' light cones (The Hell Where Ideals Burn / Fl |
| 00dcb3c9a6 | 8b29782520 | validation: Archer's light cone, The Finale of a Lie (owned) vs The Hell Where Ideals Burn |
| b0df6ced30 | 1cad4625b2 | validation: STATUS-lc.md, light cone work done (gate green) |
| 7b35925b84 | 7705a49954 | merge(lc-archer-rin): The Hell Where Ideals Burn and Flickering Stars added and reviewed;  |
| f8944d7ac8 | 2da4fde222 | runs: Fu Xuan's Skill at Matrix turns left <= 1 (user: keep the better; ledger 121), store |
| 93eee515f3 | 8a1c421bc1 | validation: Phainon MoC 1036 n3 vs recording 06.42.19.30 action by action: Judge phase 2 m |
| 126dd21c4e | 5bc7c55b19 | merge(judge-n3): parent judge-n3 (93eee51) into herta-dhpt-n3 |
| a57f249390 | 7aebe5a4bf | merge(main): lc-archer-rin and stored runs on ad1f476 into herta-dhpt-n3 (ledger: rows #?  |
| 92ff30e5ff | 4674ba5aae | validation: The Herta / Dan Heng PT re-review fixes and J3 on the combined engine (herta_d |
| 0dea94e57b | be8753e1ad | merge(herta-dhpt-n3): MoC n3 analysis (Judge phase 2 right, Pheasants fixed from data, the |
| 6992585133 | b18d0e0beb | runs: stored results on NouSR 1354a05 (The Herta / DHPT fixes, Pheasant AI): Phainon MoC n |
| 94cef79490 | 4d40fd40c2 | validation: memosprite kill energy to the owner (ledger #?, assumption KE2); NouSR 0718850 |
| 2e15fa649c | 4eff4f36a4 | merge(memo-kill-energy): memosprite kills give the owner kill energy (assumption KE2, in-g |
| 9e9c5f6552 | 78706bdb13 | runs: stored results on NouSR 2bf378e (memosprite kill energy, ledger 125): herta_anaxa on |
| 76dfb21533 | 5025cd19e6 | validation: Hoolay partial run on the P46 gear (ledger 127: P47 1,878 = sim, EG3, ST3 coun |
| e2ea5b0d90 | 3d7914561a | validation: test-plan J1: no RMC / Rin Ultimate in wave 1, why wave 1 must not end early ( |
| abd218449e | f1721b20d4 | validation: P46 End rule: End at Mem 100% after one Archer Skill; 2+ more Skills first wip |
| e1ab0d551c | 9c51dc2287 | validation: 5-cost showcase: Mem Charge readings on the first chain (98% at End, Rin's Bas |
| c83d90e70e | 676bb514c6 | validation: test-plan J1: when and why each wave-2 Ultimate (Sparkle, RMC, Rin, Sparkle ag |
| 5f07e67502 | b56a53c2fb | validation: Hoolay debuffs from the user's screenshot (ledger 130): Figment 12%, Rin's Ult |
| 3045e1d012 | cab5fe6abc | runs: optimizer rerun on NouSR 2bf378e, everything except farm (ledger 131): same rosters  |
| 71871457d4 | c35fcfb7fe | runs: AS 3023 node 2 targeting search (ledger 132): the default (Guide) is best or tied on |
| 046b7a2ba6 | 8fb4ea0612 | docs: deferred user decision: AS n2 Archer + Hyacine priced on Arm vs Guide play (ledger 1 |
| 1216d7e469 | bcb6c60487 | runs: The Herta + DHPT MoC n3 policy search (ledger 133): Ultimate timing does not close t |
| dabe3d1059 | 969414ff5c | validation: Phainon re-review Low / Info triage PH-L (Soulscorch per enemy action, killing |
| c55fbe5c18 | d51370b35c | merge(phainon-lows): Phainon Low / Info triage PH-L |
| 3d98919611 | c1cd925c57 | validation: hoolay-gaps: the Pack's timer decoded and Let There Be Laughter modelled (ledg |
| 1be58b39db | b9da2809df | merge(hoolay-gaps): Moon Rage pack timer and the MoC period for every team (ledger 135-137 |
| 596f3293a4 | 802106e2a8 | runs: regenerate on NouSR f71d758 (ledger 137); MoC bars Phainon n3 [0, +1] (sim 10), The  |
| 9a817003fe | 12dccf574e | validation: J3 wave 1 traced on NouSR f71d758 (ledger 138): Laughter matches the recording |
| d47cf0090d | b519faf022 | runs: optimizer rerun on NouSR f71d758 (ledger 139): PF 102,540 and AS 10,424 unchanged; M |
| 397471efd8 | 741b9e6080 | validation: random enemy targets as a Monte Carlo option measured on PF 2028 n1 and the an |
| 5afd5dd2a3 | 6c5a806009 | merge(crowd-random): Monte Carlo random-target measurements (ledger 140) |
| 192eee3ea0 | fc0a27a228 | docs: CLAUDE.md engine line: NouSR d6f7f13 (Monte Carlo option, ledger 140), suite 3,435 |
| 6b4209b2ed | 2190f0b7fd | runs: MoC 1036 n3 re-checks on NouSR d6f7f13 (Phainon recorded play, The Herta + DHPT Ulti |
| d2a9b84de1 | 621f449c3f | merge(n3-rechecks): ledger 141 |
| 8db4709424 | ee23ec8f40 | validation: J3 wave 1 decoded action by action vs the sim (ledger #?) |
| bc855be54e | a9056a178d | merge(j3-decode): J3 wave 1 decoded action by action (ledger 142); number ledger 141 (n3-r |
| 0271e740d4 | bc8b443996 | validation: anchor spread mode (run.mjs --spread [n] [--write]) over NouSR's random-target |
| fc6333111a | 08104345f7 | optimizer: error bars from the anchors' random-target spread (user 2026-12-09 (c)); PF Ela |
| 9e929165f5 | a2110db1d5 | merge(spread-bars): anchor spread mode and error bars from the random-target spread (ledge |
| 6d4782512a | 99ca73a5d1 | validation: PF 2028 n1 cycle 1 - recorded play order and drawn Top Loot Box effect measure |
| f0a7782777 | 01e87353a8 | merge(pf-cycle1): recorded-play I1 probe, acted_this_turn, drawn Top Loot Box effect (ledg |
| a63a130648 | 40369727e8 | validation: promote the Phainon MoC n3 anchor; teams without an anchor keep their own bar; |
| f82be50199 | 0d4846c9a7 | validation: three MoC 1036 Node 1 P46 attempts decoded; two play rules for Session J; FV2  |
| 84f9bc499d | 8a4bf1e70d | docs: CLAUDE.md account note: Ruan Mei / Bronya kits exist (reviewed), not in Starward's c |
| c8da4efb47 | 95b1585a55 | docs: candidate pool decision (Ruan Mei, Bronya, original SW at the next reset) |
| 0a82dc00c7 | 9aa4f840f6 | validation: MoC 1036 Node 1 attempt 4 decoded: phase II one Skill short from Sparkle's 2nd |
| 03b5eb3d04 | e59ad0b689 | validation: attempt 4 corrected: Sparkle was not full in phase II chain 1; RMC's 2nd Ultim |
| 431d8c0811 | 5dbd5e3b32 | validation: Session J: one clear rule for Rin's Ultimate in wave 2 |
| c8d2a19e1f | 97865ebc55 | validation: attempt 4: Rin's Ultimate was held while full (not followed); corrected (ledge |
| 5bc75b7074 | 26efb2f28c | validation: independent review of original Silver Wolf (1006, buffed) at NouSR f0b5343 |
| 42594713be | 59ad0ae7c1 | docs: name the banked MoC teams (Node 3 = The Herta team, J3; Phainon n3 runs were tests) |
| db6856b77d | a6d9b1b8ad | kit(sw-lv999): Technique box at every wave entry; regenerated results (ledger #?) |
| 12945f2b49 | 09ba207615 | merge(sw-technique): Silver Wolf LV.999 Technique box at every wave entry (ledger 148) |
| e2ebf1a2a0 | 5807bd5251 | validation: Anaxa's implanted Weaknesses count for toughness (NouSR 1a2e7b7 + 01a877a; led |
| 0c66e2fff0 | b53eb2ce97 | runs: regenerate framework/nousr results on NouSR 01a877a (Anaxa implants for toughness) |
| 632f77732b | a6b2b94050 | validation: trace of the J3 node's 11 -> 13 under Anaxa's implants (ledger #?) |
| 541b02f6bf | a2e6dfe9b0 | merge(anaxa-implant): Anaxa's implanted Weaknesses count for toughness (ledger 149); NouSR |
| 0d08fc3273 | a541499b39 | runs: regenerate framework/nousr results on NouSR fdd43c5 (SW LV.999 Technique, Anaxa impl |
| 332acf9bbd | ada98c7274 | validation: anchors, spread and bars on NouSR fdd43c5 (ledger 150) |
| a59068fb00 | 9e84813556 | optimizer: Starward down-risk column (P(down) per node, P(no down) per roster; shown only, |
| 005c134895 | e3f447b1c1 | merge(starward-down-column): P(down) per node / P(no down) per roster in Starward, never p |
| 1f354072ea | 15e7eb8ebf | runs: optimizer chain on NouSR fdd43c5 with the down-risk column (ledger 152) |
| 20978e34b6 | 1e4ba76215 | validation: test plan: I1 Truce / kill-continuation checks and PF-GRIT (job elation-pf-n1) |
| 8a91fa93a2 | f069620755 | validation: test plan L3 (MoC n2 Elation EB split, germ heals) and EL-W1b (job elation-moc |
| fb2924355c | 92c5c38326 | validation: test plan JL1 / JP1 / TH-E1 and the implant-dispel answer (job j3-wave2-decode |
| 10796eb524 | dd401763b7 | validation: test plan L2: J3 phase-2 Pheasant deaths and The Herta at Phase II (job j3-pha |
| 8f401a1b27 | 797b9693df | validation: I1 PF 2028 n1 anchor matched through an EV artifact in Grit (ledger #?) |
| 39ab0a0b42 | b46ea55ba0 | merge(elation-pf-n1): framework branch (ledger #?) |
| 5872e4bb79 | 758e2827fe | validation: MoC 1036 n2 Elation gap decoded against recording 21.56 (ledger #?) |
| e41c44fc0e | 3a3413c88f | merge(elation-moc-n2): framework branch |
| 2ca1c1aa76 | ffc4ae6a73 | validation: J3 wave 2 phase 1 decoded vs the sim (MoC 1036 n3, Judge of Oblivion; ledger # |
| a0d658513e | 173eb6cf69 | validation: J3 wave 2 phase 2 decoded vs the sim (MoC 1036 n3, Judge of Oblivion; ledger # |
| ab42a2aebb | 161991359c | merge(j3-phase2-decode): J3 wave 2 decodes, phases 1 and 2 |
| 7c2084be17 | 0721db1459 | validation: results, anchors and bars on NouSR 07e96c2 (Grit fix 153, implant dispel 155) |
| 348777ecd0 | ef915fb78c | runs: Starward x3 on NouSR 07e96c2 after the four merges (ledger 157) |
| f159158908 | 0fed20c4d0 | validation: TG1 and TH-E1 answered from existing recordings; Tengoku's count restarts at a |
| 269b1583a5 | a5eb20bece | merge(recording-checks): TG1 and TH-E1 answered from existing recordings |
| f6cce15a55 | 529aa78193 | validation: results and spread on NouSR 2ddcf0f (Tengoku count restart, ledger 158); test  |
| 801394ed61 | e03f4e510c | validation: test plan: TB-C2 worded as the queued-insert case it is |
| f1ef916040 | 32df81c800 | tools: NouSR pointer: submodule url to the hsr-optimizer fork |
| 85d92370ea | 0e2eeaf0f2 | validation: Tengoku counts only the wearer's SP; Ultimate restart and TB-C2 not in any rec |
| 12a3430e90 | 1039e54878 | merge(recording-checks): Tengoku wearer only; Ultimate restart and TB-C2 not in any record |
| a0985ef092 | b68d477902 | validation: results and spread on NouSR d2a1e54 (Tengoku wearer only, ledger 159); test pl |
| 651c38a826 | 31ea9136d9 | validation: Punchline and Certified Banger uncapped (NouSR 5335048, ledger 160); PF n1 Ela |
| 383a27a753 | d7e1d043bd | runs: Starward x3 on NouSR 5335048 and the 2026-12-10 export (ledger 161) |
| 56700f4048 | 1176e4eca1 | docs: real repository URLs in the README; history scrub recorded (old -> new hash map) |
| (branch gap-measure-engine) | a0c3a1ee35 | validation: engine-side gap sensitivity - crits drawn, downs, thresholds measured (ledger  |
| (branch gap-measure-stage) | d647d7cd33 | validation: stage- and kit-side gap brackets (CC, enemy SPD, Silver Knight, FoD, Technique |
| a0ffab390c (branch claude/compassionate-franklin-8d5e7a) | fe78b62 | optimizer: design options for Starward's setting choice (relics per setting, Monte Carlo che |
| a41e35df5b (same branch) | 7b7bf0e | optimizer: Starward setting check by chance (fair rule) on NouSR 010f4d4; Node 1 J1-b build |
| (merge, new) | 02034f8 | merge(starward-setting-check): Starward setting check by chance (fair rule), Node 1 J1-b bu |
| f3f010d (branch claude/compassionate-franklin-8d5e7a) | 1c7c5f9 | validation: J1-b status on export 2026-12-10T11-57-15 (Rin's Eagle Body 22906; Sparkle's m |
| 06f0519 (branch claude/compassionate-franklin-8d5e7a) | 88b8e9c | validation: J1-b rewritten with legal relics (cleared MoC nodes' relics are locked); level |
| 2e5b3ae (branch claude/compassionate-franklin-8d5e7a) | 9795377 | optimizer: Starward --banked team@node (MoC): cleared nodes pinned, their relics locked fo |
| ceff226 (branch claude/compassionate-franklin-8d5e7a) | 0a62286 | optimizer: Starward chance search for MoC picks EV can't rank, revert pass; Node 1 J1-c (R |
| 361ae4b (branch claude/compassionate-franklin-8d5e7a) | ec24564 | validation: MoC 1036 Node 1 cleared in 0 Cycles Used in game (J1-c gear); Starward 0 + 1 + |
| b4025b0 (branch claude/compassionate-franklin-8d5e7a) | db19d1b | validation: MoC 1036 Node 1 0-cycle clear took 2 attempts (1st lost Archer and RMC); J1-c  |
| 118f8af (branch claude/compassionate-franklin-8d5e7a) | 7b9e46d | validation: MoC 1036 Node 1 cleared gear is J1-c + Archer's Body 30918 (CRIT DMG), Sparkle |
| 3199959 (branch claude/compassionate-franklin-8d5e7a) | c9e27b7 | validation: MoC 1036 Node 1 attempts are decided by a second Mem's Support on Archer in wa |
| 4b16bdd (branch claude/compassionate-franklin-8d5e7a) | 9eebc2e | validation: Node 1 restart signal from the second Mem's Support timing (84-115 AV into wav |
| 1633186 (branch claude/compassionate-franklin-8d5e7a) | f491214 | validation: MoC 1036 Node 1 needs Archer's SPD Feet (ATK% Feet 1.3% vs 44.1%); Imprisonmen |
| 5267831 (branch claude/compassionate-franklin-8d5e7a) | 32f1040 | optimizer: Starward draws the Decaying Shadow's Imprisonment (NouSR 08c6551); MoC 1036 Nod |

### NouSR (wermos/nousr)
| before | signed | subject |
|---|---|---|
| 3898acad59 | 55230a3a78 | HSR framework extensions: real endgame stages, kits, modes and data pipeline |
| ec33a75565 | cfc359a12a | Apocalyptic Shadow boss traits; Herta (1013) kit and light cones |
| 6711f35d32 | a983635478 | Level tables regenerated from the fork's datamine commit 957e082 (game 4.7.0) |
| fe8b6c049d | 510b8f3e59 | Ashblazing: the set module is the one source of stacks; Herta review fixes |
| 0be75d8923 | e144f40a77 | The Herta: Interpretation bonus on the final AoE hit; Phainon: first Khaslana turn immedia |
| 2342571af3 | 72b84637f2 | The Herta: kit option aim (most-stacks | boss), searched per node by the optimizer |
| df250248d0 | f3dea02ae7 | Kernel memo across battles (memoizeKernel): exact, ~1.6-2.7x faster sims |
| 9e2741e920 | b200836930 | Fribbels pin: local branch hsr-framework-perf (speed patches F1-F6), PATCHES.md |
| 20cd679d3d | 9ccc6587f6 | Fribbels adapter: skip the benchmark rotation and UI-only state, teammate slots without fu |
| 89cfec258f | bc3de4dffd | Battle: per-battle build ids in the kernel cache key |
| 8d536c4bf6 | bd84c19a4c | Dan Heng PT: Technique (Earthrend), kit option technique_bondmate; K37 inserted battle-sta |
| fc3d10e73d | fad870ea6d | Merge branch 'hsr-framework-dhpt-technique' into hsr-framework |
| c64dbb7e2e | 2b7a496fcb | docs: DHPT Technique check is framework ledger 64 (63 went to the upgrade planner) |
| 061b611b68 | 65479b8bca | Enemy death passives decoded and simulated: Candle Flame, River of Souls, Ugly Close-Up (f |
| 7c4ecb0814 | 4d1e57fbd1 | Inherited kits from their ability configs: Anaxa, Tribbie, Hyacine, Dan Heng PT, Sunday, F |
| d7257a68e5 | af1e294968 | Merge branch 'kitfix' into hsr-framework |
| afefc19c96 | a0b86c3db2 | docs: inherited-kit checks are framework ledger 70 (69 went to the verdict rule) |
| c274f55def | 7790402fe2 | Ruan Mei (1303) and Bronya (1101) kits; recovery hold for Thanatoplum Rebloom |
| aca2a57376 | c0535cb34b | Merge branch 'rmbr' into hsr-framework |
| c33ec3db9f | 2b181feebc | Past and Future / But the Battle Isn't Over: DMG boost at the Skill's end on the top-of-or |
| 3f4c327931 | 22a2994def | Sunday integration test: Past and Future is on the Skill target at once (EQ-1) |
| cf98f4774f | 37126fab15 | Ruan Mei review fixes: Talent SPD on memosprites, Rebloom at a mechanic break end, live BE |
| ece214afcc | da8e40fa8d | Bronya: Ultimate CRIT DMG snapshot from her sheet CRIT DMG (CriticalDamageBase) (BR-1, BR- |
| 0ca0263e1c | 417ff77f3f | Merge the Ruan Mei / Bronya review fixes (EQ-1, EQ-2, RM-1..RM-5, BR-1, BR-2) |
| 66117a8f7d | 32de7e672f | Death risk: replay an expected-value run's enemy attacks with random targets |
| caa7bef51a | 6508a387ce | Merge death risk: Monte Carlo replay of an expected-value run's enemy attacks with random  |
| de82001123 | 1f58f340fd | Silver Wolf LV.999: Top Loot Box effect from her roll template (SP- and Hidden MMR-weighte |
| bca6d07095 | 8953a9701e | Death risk: a sweep's left / right are the enemy's (its leftmost target is the team's last |
| 1d40f041d0 | 80878de821 | Pearl: her Elation Skill's proc hits every standing enemy the attack hit and is priced wit |
| 8d7b3c727f | d46b4fe14e | Enemy extra actions every turn (OneMorePerTurn holders) and summon timers decoded generica |
| bc230c530e | 287ae06cfd | Moon Rage as data: rage-state primitive (Hoolay), ally_delay on enemy attacks |
| a46e8bb73a | d6e2ee7ccd | Docs for extra actions every turn, summon timers and Moon Rage; rage test checks the Irate |
| 3bf5852131 | 0d06fe50ec | OneMorePerTurn holders through a modifier the passive adds (Cocolia's IceValueManage OnCre |
| 0d3019e9c8 | 4d0f8743b0 | Merge enemy actions: OneMorePerTurn holders act twice per turn, summon events (Hoolay's wo |
| 4301b1d955 | 92c9ccf204 | Anaxa: Sublimation no longer skips the enemy's turn (it ends at turn start, before the act |
| 99e7de6753 | 33c594c98c | Merge Anaxa: Sublimation does not skip the enemy's turn (config + J3 recording) |
| 5a208df299 | 333ada0672 | Enemy gaps from J3 / K3 / J1: branch steps, stack counter, tally-state OneMore, summon-tur |
| 9d9eff194e | 33f26bc762 | Stage data regenerated: branch steps, Serpent stack-counter, rangers' exited_by, summon-tu |
| 9d779aa20d | 92a2e7001c | Docs and tests for the enemy gaps: DESIGN Stages, IN-GAME CHECKs (BS1, TC1-TC4, RG1, PH1,  |
| 426e9f580b | 28e65a5df8 | Timeline: an advance on a unit already at 0 puts it in front of the other ready units (J1  |
| 9e778c7f4d | 730fc0cabd | Merge hsr-framework (timeline advance at gauge 0) into enemy-gaps |
| 2fb35d9ecb | 164fe4bcdb | Merge enemy gaps: rangers' summon-time stop, Torque Counter (stack-counter), summon first- |
| 32c3997b49 | 24233f707a | Toughness layers: the Judge of Oblivion's four bars (StanceCount) as a generic, data-drive |
| d592c81773 | 3929b0a598 | Engine speed-ups after the enemy-mechanics merge, exact (no result moves) |
| 207287ee6d | 6592a31722 | Merge perf-2: exact engine speedups (kernel request key, kernelWorlds, equipment merge, en |
| 92aa5a15f8 | 9a337fc6f1 | Merge branch 'hsr-framework' into toughness-layers (perf-2 engine speedups) |
| 17f9b8e63b | 529900238e | Toughness layers: J3 evidence (The Herta's first layer "Break 4449" in game = 4,449 in the |
| b0a498db3c | c232bdab04 | In-game checks TL1: the carry-over sensitivity on both anchored node-3 runs (J3, Phainon) |
| 20fd06fb0d | 4a5ad505ba | Merge toughness layers (StanceCount): multi-layer toughness bars, layer Break DMG (StanceC |
| a6f70308bc | 0ccf6bb63f | Toughness layers: excess carries into the next layer (both anchored Judge fights match: J3 |
| 15bdb72dd1 | 05a567ec2c | Timeline: one ability advancing several already-ready units keeps their order (review TL-3 |
| eef36b6d59 | 830f6447db | Engine review fixes EA-1..EA-5, SU-1, DR-1 (review-engine-2026-12-07) |
| a480049944 | de2e256430 | Daybreak tally once per attack; Top Loot Box at its chance, on its own (K3 T1 / T2); Pommy |
| 4e7b75ddf2 | 3e3d53f09e | Merge review fixes: rage timing / Irate / inserts under blocks (data), Glower branch count |
| 2ec3597941 | 5b31c63bd5 | TL1 settled: toughness carries over between layers (measured in the J3 and Phainon recordi |
| bd38224b21 | d5dea65262 | fetch.mjs --full: the whole datamine in .gamedata-full/, every reader's fallback |
| be72c4756f | 215a2d916f | Merge full datamine: fetch.mjs --full (shallow sparse checkout of 957e082 into .gamedata-f |
| 3fa164eebd | c4422c774e | TL2 / TL3 fixed: the Judge's own Toughness reductions cross layers and deal its own Break  |
| 5998b5c5e6 | 372f785895 | Phase toughness ratio (PhaseStanceRatio) from the boss config; Silver Wolf LV.999's first  |
| cd9644859b | 4bd2c83416 | Merge branch 'hsr-framework' into pommy-lootbox |
| f4349637f2 | 045e0e2084 | Phase toughness: typed test spy; build-stages --check cross-checks the Conductor's phase-2 |
| e2d8cd61b3 | 6ac584a896 | Merge phase toughness ratio (PhaseStanceRatio) and the uniform first loot-box roll (K3 / A |
| 27442be26c | 6d626afe31 | Merge branch 'hsr-framework' into tl2-tl3 |
| a8b01625f1 | 444ae371f7 | Phainon: the Souldragon stays when Phainon is the Bondmate; E1 kills speed up the running  |
| 0e624ed1da | c285c5c429 | Merge branch 'hsr-framework' into phainon-fixes |
| 23afbb85db | 25e926bcd2 | Merge Phainon fixes: the Bondmate's Souldragon stays during the transformation (battle-eve |
| 17550dbc2d | b0682b6dd3 | Merge branch 'hsr-framework' into tl2-tl3 |
| da643134a7 | acab059566 | Merge TL2 / TL3: the Judge's own toughness reductions cross layers and deal its own Break  |
| f44e1241e5 | 18fef73a88 | Silver Wolf LV.999: the kill continuation from her ability config; HP float dust counts as |
| 5e1fb16076 | fc99b6a6d2 | Trailblazer (Elation) kit (8010) and Elation Brimming With Blessings, decoded from the abi |
| 74ae907acc | a67eb45c05 | Trailblazer (Elation): tests for E2's eidolon gate, the Talent's fixed energy and the ligh |
| b20d6d5bfb | e954ed46c5 | Trailblazer (Remembrance) (8008) kit, Fly Into a Pink Tomorrow and Hero of Triumphant Song |
| eda6c2e614 | 9e31dd4ebe | Trailblazer (Remembrance): the Talent's tally resets at each summon only (config); E1 test |
| fbb072c39d | 91e69eece0 | Trailblazer (Remembrance): header points at the in-game check ids |
| 3ff78f24d8 | 5ecb4920f1 | Trailblazer (Remembrance): review fixes RMC-R1 / R2 / R3 / R6 / R8 (framework review-rmc-8 |
| cc7dd72332 | 5a354af9aa | Trailblazer (Remembrance): her Technique's 50% delay at every Memory of Chaos wave; Battle |
| ea82dab0bc | cfa0e2ebd3 | Merge rmc-kit: Trailblazer (Remembrance) 8008 + Mem, Fly Into a Pink Tomorrow, Hero of Tri |
| 3b3520a65d | f660a884bf | Merge hsr-framework (RMC kit, ea82dab) into emc-kit: both Trailblazer kits registered |
| f0c36ee7c6 | 3cdb8f6941 | EMC review fixes (framework review-emc-8010.md): R1 / R2 / R4 / R5 / R6, R3 / R7 documente |
| eaa96062b0 | 2f15342c97 | Merge emc-kit: Trailblazer (Elation) 8010, Elation Brimming With Blessings 24006; Elation. |
| 5d1c125409 | e73bfba7fa | Merge branch 'hsr-framework' into sw-kill-turn |
| 32dbfa8a37 | ba543b949e | Trailblazer (Elation): the Final Hit note now matches Silver Wolf LV.999's segmented Enhan |
| 41304d2a26 | 8563de91a6 | SW LV.999 review fixes (framework review-sw-kill-turn.md): Talent hit behind a kit option, |
| cecfd493b8 | 145cbab611 | DESIGN: a phase-locked enemy stays a bounce target; HP_ROUNDING |
| ff31fd2022 | 657e9122a3 | Merge sw-kill-turn: Silver Wolf LV.999 kill continuation (segments, kill-all end, continua |
| 4fce89af9c | 01845ed0ca | AS Steadfast Safeguard: the 50% is a DMG reduction (AllDamageReduce), not RES |
| ba2961c73a | a116fc295e | Policy quantity battle.wave: the wave in progress (from 1) |
| 0cf6504a2d | 2655d8b307 | Merge branch 'policy-study' into n1-engine-fixes |
| 2f85c5a0d9 | f55d990af7 | Battle event SPD: the Speed field is not HardLevel scaled (Summon the Pack 105, not 138.6) |
| 99a88f96de | 06368addce | Archer: Circuit Connection ends when the next wave appears (config OnWaveMonster) |
| c52c8442d1 | b0259a257c | Dance! Dance! Dance!: advances memosprites too (config AllLightTeam) |
| 61ecfb54a4 | b438dd06b6 | Technique hits at wave starts: Battle.techniqueAttack; the Trailblazer (Remembrance)'s 100 |
| 0dfebec468 | 86e09d1477 | Archer: his Technique's 200% ATK AoE at battle entry, first wave only (Battle.techniqueAtt |
| a751b000a8 | 164fb7276a | Merge branch 'hsr-framework' into n1-engine-fixes |
| 9b5bcc2aab | 76f71f0a80 | Revert Archer's Technique hit (0dfebec): it flips the AS 3023 node 2 anchor |
| 9b2e577698 | 91479f1673 | Merge n1-engine-fixes: battle.wave policy condition; battle-event Speed unscaled (Summon t |
| 9402ffdbcb | f0518f11b9 | Dance! Dance! Dance! header: plain AllTeammate includes memosprites (review N1F-R1) |
| 347dcb3d4c | 93b31cae38 | Merge branch 'hsr-framework' into conductor-dmg |
| d6aa031694 | cabf43bbeb | DP1: death passives read the dying enemy's Max HP without Pure Fiction's wave HP |
| dd1209f020 | 31a3c46507 | Merge hsr-framework (9402ffd: n1-engine-fixes) into dp1-death-blast |
| ab5836e9c3 | 4b0a8b42e2 | DP1 docs: death passives read the Max HP at death (in-game-checks DP1 settled, DP5 note; D |
| 836ca51365 | 981bc38aa8 | Merge dp1-death-blast: Pure Fiction death passives read the unscaled Max HP (wave HP modif |
| 41f3abf4a4 | 329271797f | SW LV.999 SW4: the Hidden MMR factor on every hit of hers during the Enhanced Basic ATK (b |
| a2877af351 | 7efd62e662 | Merge branch 'hsr-framework' into sw4-mmr-factor |
| 9b59459578 | ceb7a13876 | DESIGN: Battle.scaleActionDamage (action-scoped DMG factor, SW4) |
| 2937c16a1c | 0db08b1515 | Merge sw4-mmr-factor: Battle.scaleActionDamage; Silver Wolf LV.999's Hidden MMR factor on  |
| ddd7fc399b | 25f97d8481 | Merge branch 'hsr-framework' into conductor-dmg |
| 8e981898c4 | 6e4a253720 | AS Steadfast Safeguard: lost at the break for the rest of the phase (CD-R2); RES cap check |
| fac7ba6990 | ba96dfba18 | Enemy DMG reductions as FINAL_DMG_MULTIPLY: tally state, super armor, charge state (CD-R3) |
| 6497565b45 | 31c0359e4c | Merge conductor-dmg: AS Steadfast Safeguard as a separate 50% DMG reduction (lost at break |
| 5d5858cde4 | b77f76ba87 | AS node 2 heals as data: Fragrance of Death's counter heal and the Arms' break heal in it |
| b871c97a0c | 5e5e8ac969 | Merge branch 'conductor-dmg' into as-n2 |
| 412bbf3bbd | db8fea4c85 | Docs: Guide heals and lent-Weakness RES (IN-GAME CHECKs), Tengoku timing evidence from the |
| d8d7724626 | 87f0d9db6a | Merge as-n2: AS node 2 heals as data (the Guide's Fragrance of Death counter heal, the Arm |
| 436c9d57fb | d639b25388 | Stage generator: one reader for battle-event OverrideProperty stats (battleEventStat; the  |
| 7ee9fdb569 | e4177cf801 | build-stages.mjs --check is read-only: compares with the stage files (line endings aside), |
| 7e79488976 | 31ccca5495 | Stage generator: stageConfigData defined once (data.mjs), with the obfuscated pair names e |
| 9d2489c060 | 5bb591130f | Stage files: a branch step inside a OneMore chain is an error (it parsed and did nothing;  |
| c7a4bd8bad | cd40232fc3 | Fleeting Veil (dmg-taken-reduction): memosprite skill / talent hits are AttackType Servant |
| 1f47b194bc | fe8ff32dfe | Sunday's Skill pulls the summons the target holds (Battle.summonsHeldBy: Dan Heng PT's Sou |
| 2811922c3f | 390e3403a7 | The Herta: every enemy that enters after the battle starts gets its 1 Interpretation stack |
| 8c556f8605 | 17d8785c28 | Archer: note why the Circuit Connection survives a Pure Fiction respawn (the respawn is th |
| 72bf06f71d | c02656d89e | Trailblazer (Remembrance) E2: a memosprite's follow-up counts too (M_PlayerBoy_30_Rank02 l |
| 9da6473a57 | 603bde2fe3 | Comments and checks brought up to date (framework reviews): Robin's Ultimate and memosprit |
| ea4e42ccfa | cf94c08447 | Guard tests: STARWARD equals the node-3 stage files' score targets (framework review-harsh |
| e53cfa2342 | 2c2bb7e838 | Pure Fiction: a stage without its Grit buffs is an error naming the stage and the MazeBuff |
| abe3968ab2 | 204bc9695d | DESIGN.md Known approximations: Pure Fiction's Concordant Truce / Surging Grit and the pla |
| e8d1317c33 | 8ec59af2cc | theHerta.test.ts: type the Answer read (typecheck) |
| 4b7590aaf8 | 87eaaec43a | Apocalyptic Shadow: missing period or Steadfast params are an error naming the stage, not  |
| bd3bd5ccce | 20f00fbcba | phainon.ts: the kit-text dump is framework/kit-text-1408.txt (framework review-harsh F-37) |
| 3ff06c420a | 9108f40bca | DH-IG2: the Phainon team's result move from Sunday pulling the Souldragon, and the orderin |
| 0640bf0341 | 36357dbbe6 | Tribbie's Pebble and Anaxa's Roaming Signifier energy: ERR-scaled as built, settled by the |
| ba257f075a | 123620f685 | Merge review-triage: the 2026-12-08 review triage's engine fixes (framework review-triage- |
| 8d16338fb5 | b9f21b0330 | Hold: revert Sunday's summon pull (1f47b19) until the DH-IG2 clip settles it |
| e57f89af1e | b28363cbee | docs: DESIGN.md "Engine rulings from the user's recordings" (moved from the framework's CL |
| 6ab2563a11 | 6436e392a3 | engine: sweep and invariant test, every kit x every stage file (standards S11) |
| 44664b2477 | a036307b4b | merge(sweep-test): sweep / invariant integration test over every registered kit and stage  |
| f6072f98d4 | 6c206690b8 | engine: fail fast on a NaN, infinite or negative multiple, debuff-state weight or kernel p |
| 5a52fd5f35 | 1fe9488edd | docs: DESIGN.md engine ruling: an Aha Instant cannot be interrupted, Ultimates activated i |
| cd6455fc93 | 7df781d613 | docs: DESIGN.md Aha Instant rulings: a wave clear carries on (as built, recording I1); a b |
| 9ed10473ee | d49e4eb95d | docs: DESIGN.md Aha Instant vs boss phase change supported in part by the K3 recording (fr |
| 01bfba8375 | 79a650432b | kit(phainon): countdown at the BaseSpeed property (106 with Thus Burns the Dawn); split to |
| f27fecd9d2 | 723ab65983 | kit(phainon): advances on Khaslana go to the next countdown event, delays are lost (engine |
| 5304c2e4d2 | efbdb18eef | merge(phainon-106): Phainon countdown at the BaseSpeed property (106 with Thus Burns the D |
| e38804a4a8 | 4a861d73a3 | engine: Concordant Truce takes its turn in the Aha Instant at Participant ID 149 (after Sp |
| ae47d00def | 9a7dca357c | merge(elation-pf-w3): Pure Fiction's Concordant Truce takes its turn in the Aha Instant at |
| c25008a919 | 6c4b986c89 | docs: DESIGN.md Concordant Truce ruling cites framework ledger 117 |
| 836c7635d8 | 0bb769cd56 | kit(silver-wolf-lv999): Skill not usable in Godmode; box effects before the box's damage;  |
| 8057bc0240 | 702d1869b3 | kit(trailblazer-remembrance): E4-on-Mem and Enhanced Basic energy re-read from the configs |
| cf6b36665e | eaac2ae4bc | kit(trailblazer-remembrance): test mode stub typed (a throwing score; typecheck) |
| c1d5cdd452 | 649548d887 | kit(bronya): the Ultimate's CRIT DMG snapshot reads in-battle CriticalDamageBase buffs (Br |
| e1d405bc7b | 8404b4b962 | kit(fu-xuan): HP Restore between an enemy's actions; E2 not on memosprites; E4 once per at |
| 29c929c471 | f3a02c57e9 | docs: KITS registry comments name the review files (Sparxie, Silver Wolf LV.999, Ruan Mei  |
| ad1f47684f | 841a9d58cc | merge(rereview-fixes): SW999-G1 no Skill in Godmode, Bronya CRIT DMG snapshot with Broken  |
| 8d2981d87d | 48a2b20e96 | kit(lc): The Hell Where Ideals Burn (23046) and Flickering Stars (23061) |
| 30527ef237 | bb38893774 | kit(lc): Hell's limit ATK from battle entry; tests for the two independent reviews' gaps |
| 0718850934 | 59e179509a | merge(lc-archer-rin): light cones The Hell Where Ideals Burn (23046) and Flickering Stars  |
| f919d1107f | fd3d3b7f1b | tooling: stage data.mjs reads the datamine commit only if present, so test files importing |
| 8ccc05ba62 | d3c70dc220 | kit(the-herta): stacks of a defeated enemy move one at a time below 42; rank-then-HP order |
| a24901e2e2 | 622d0f741f | kit(dhpt): shield-only Souldragon turns are no Follow-Up; the enhanced Follow-Up is 4 hits |
| 51498214b9 | 1328a247a5 | kit(dhpt): E1 before the Ultimate's hits; tests for the re-review's surviving mutations (L |
| c3629c691f | a99d2075bb | kit(the-herta): Interpretation removed when she is downed; aim test on the hits (re-review |
| 5b2d119f17 | a0c571259b | engine: turnActionsDone after a turn's body, so a turn without an action opens Phainon's U |
| 2fd466a18f | 5f73dec70f | merge(hsr-framework): phainon-106, elation-pf-w3, rereview-fixes into herta-dhpt-n3 |
| 70962427fa | 80d4589828 | stages: Pheasant Hemotort Resonance as a shared state (once, until broken) and Graze assis |
| 916bf5896e | d1484d511b | docs: Pheasant Graze assist check renamed PS1 (SS1 is taken in the framework's assumptions |
| aec06b0621 | 01b5dd6aaa | merge(judge-n3): Pheasant Resonance as a shared state and Graze assists (NouSR 7096242, 91 |
| 20e9a8f41a | 65136fe1a8 | kit(ally-abilities): an action in a summon's own turn, logged under its owner, is the summ |
| 8ec877ee07 | 2094f8e4bd | merge(hsr-framework): lc-archer-rin (light cones 23046, 23061) into herta-dhpt-n3 |
| 594b140690 | 1b71d79733 | merge(herta-dhpt-n3): The Herta TH-T/R/W and item 19, DHPT DH-R1/R2 and item 4, engine tur |
| 1354a053d3 | 0cb313eb6e | docs: DESIGN.md and in-game checks cite framework ledger 122 (Pheasant shared state) and 1 |
| 9b27c03c67 | 62ed19cc61 | engine: a memosprite's kill gives its owner the kill energy (10 x ERR, Pure Fiction 5), pe |
| 2bf378e351 | 41856caacd | merge(memo-kill-energy): a memosprite's killing blow gives its owner the stage's kill ener |
| 1ab4a91952 | 113c3d8bc8 | docs: in-game checks settled by the 2026-12-08 20:04 Hoolay recording (framework ledger 12 |
| 85cf712ed3 | fee493edb9 | equipment: The Finale of a Lie: Umbra Devourer is shown on enemies as a debuff (framework  |
| 44a88202d4 | 56d6b373c0 | kit(phainon): review Lows: Soulscorch +1 per enemy action, killing-blow final hit right af |
| 70d19e8730 | 0d56437298 | merge(phainon-lows): Phainon review Lows: Soulscorch per enemy action, killing-blow final  |
| 74c298e0a1 | acbe4fe7b3 | stages: Moon Rage sets Summon the Pack's next turn to 0.1 AV after the rage countdown's (d |
| 2793d68333 | 2b1bbd3fb4 | elation: "Let There Be Laughter" and the MoC period for every team; Aha keeps its gauge at |
| f71d7584d7 | 19a2de2cd1 | merge(hoolay-gaps): Moon Rage sets the Pack timer after the countdown; Let There Be Laught |
| 3056cb3634 | 938f79341e | engine: opt-in Monte Carlo for random enemy targets (`nousr run --random <n>`) |
| 3e2fd775c7 | 8c9bef05de | engine: Monte Carlo keeps chance-weighted random groups in expected value; wave clear cycl |
| d6f7f13f46 | e36167f424 | merge(crowd-random): opt-in Monte Carlo for random enemy targets (`nousr run --random <n>` |
| d51fe583d0 | c0bf9b3841 | engine: policy quantity <member>.acted_this_turn (hold an Ultimate to right after an actio |
| 2ad5e2e585 | b17241d27c | kit(sw-lv999): Monte Carlo draws the Top Loot Box effect per seed (LootBoxDraw.drawWith) |
| f0b5343fa5 | a33eaf3d5c | merge(pf-cycle1): policy quantity <member>.acted_this_turn; Monte Carlo draws the Top Loot |
| 9ffc80b548 | d9c46b4d59 | kit(sw-lv999): Technique box at every wave entry, every mode (user decision 2026-12-09) |
| ab49dddc9c | e19652d31a | merge(sw-technique): Silver Wolf LV.999 Technique box at every wave entry (framework ledge |
| 1a2e7b7741 | 61827461a3 | engine: applied Weaknesses for toughness; kit(anaxa): implants and Sublimation count for e |
| 01a877a02c | 3caff01e14 | kit(anaxa): implant renewal and the Technique's first-wave rule (review-anaxa-implant #2,  |
| 4d76b77804 | f6cbbb11b5 | merge(anaxa-implant): Anaxa's implanted Weaknesses count for toughness (framework ledger 1 |
| fdd43c5d54 | 3d80322a22 | docs: number the framework ledger row (149) in in-game-checks |
| d6e83ee507 | b07ae73809 | engine: Grit counts a chance-weighted Punchline gain as that share of a gain event |
| 1728e30041 | fa2f724a01 | merge(elation-pf-n1): Grit counts a chance-weighted Punchline gain as its share (framework |
| 0c9669cfa7 | c3c8899cf4 | engine: enemyDebuffsDispelled at a dispelling phase change; kit(anaxa): a dispel removes h |
| 2e5851c371 | 4a908c345f | merge(j3-wave2-decode): a dispelling phase change removes Anaxa's implants (framework ledg |
| 07e96c2e17 | c93771868b | docs: number the framework ledger rows (153, 155) |
| 341327acb3 | 8ffefaf584 | engine: Tengoku@Livestream's count restarts at an inserted follow-up (TG1) |
| 2ddcf0fb81 | 4f02d6e5ad | merge(recording-checks): Tengoku@Livestream's count restarts at an inserted follow-up (TG1 |
| 35996658b2 | 9eaaf87bf5 | vendor: hsr-optimizer submodule fetched from the fork wermos/hsr-optimizer (branch hsr-fra |
| bf630a06fb | 1ed11f04f0 | engine: Tengoku@Livestream counts only the wearer's own Skill Points |
| f0cd30aa5c | f5d5ca3110 | test: pin that an Ultimate inside the turn does not restart Tengoku's count |
| 1d341a8ce6 | 46471ed174 | merge(recording-checks): Tengoku@Livestream counts only the wearer's own Skill Points; an  |
| d2a1e5449f | f80f5228eb | docs(flickeringStars): FS1 header: TG1 is settled (framework ledger 158); FS4 open |
| d726e8d0b6 | 0b407c9f4a | fix(kernel): Punchline and Certified Banger reach Fribbels uncapped |
| 53350487e1 | d7bbe46177 | docs(elation): Punchline and Certified Banger have no cap; the kernel lifts Fribbels' slid |
| 0e928c2fdf | ddd7f3d3c2 | engine: opt-in crit draw for the Monte Carlo (--random-crits; default unchanged) |
| 398d7bdb98 | 42c2ea5022 | engine: critDraws test narrows the part shape before reading its target (typecheck) |
| 4f65d977af | 8a8e95a740 | engine: opt-in technique-damage bracket (NOUSR_TECHNIQUE_DAMAGE=1), measurement only |
| 010f4d4a9e (branch setting-mc) | 6d12a95c2d | feat(random): crits and enemy targets of allies drawn in the Monte Carlo option; <key>.ult |
| (new) | a32755fe29 | kernel: KERNEL_ID names the re-signed vendor commit d782c9b (was 07459b8, same tree) |
| (merge, new) | abc96c05fc | merge(setting-mc): crits and enemy targets of allies drawn in the Monte Carlo option (Sta |
| 08c6551858 (branch setting-mc) | a835bf7479 | feat(random): enemy Imprisonment of allies drawn (--random-draw ally-cc); Decaying Shadow' |

### Vendor fork (wermos/hsr-optimizer)
| before | signed | subject |
|---|---|---|
| a2eee375c1 | d9324a031c | perf(NouSR F1): share target caches between container configs with equal entities |
| 2096cdc06b | 9cdb77cc16 | perf(NouSR F2): optional form.skipRotationActions builds only the default actions |
| c7238bdc9d | d885f55da7 | perf(NouSR F3): optional form.skipDisplayState skips displayModifiedSets |
| 5262224115 | c50b2768e7 | perf(NouSR F4): getDefaultForm parses a per-character template instead of re-cloning |
| 1ca0975138 | 5947f4e5eb | perf(NouSR F5): calculateCustomTraces reads a shared scoring-metadata result |
| b667516158 | 2e0118e568 | perf(NouSR F6): generateTeammateForm builds a Teammate slot without a full form |
| 07459b854f | d782c9be42 | test(NouSR F1): export the target-cache builders for NouSR's equivalence test |
