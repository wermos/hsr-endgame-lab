# Main-repo history rewrite, 2026-12-10

**Why:** five file versions in the then-unpushed commits held the absolute home path, which contains the user's name:
- `framework/optimizer/runs/upgrade-2026-12-06.json` / `.log`: the export's absolute path (review F-01, from commit c042ff0);
- `framework/validation/conductor-dmg-gap.md`: a worktree path (two versions, from e8c5d91 / 11dcc98 on);
- `framework/optimizer/runs/starward-moc-1036-12.log`: a crash stack trace (commit 348777e).

**What changed:** only those lines, in the wording the files already used afterwards (relative export names, `<HSR-wt>`,
`file:///<HSR>/`). `git filter-branch --index-filter` over `origin/main..main` (257 commits; the 7 pushed commits up to
2022eb5 untouched, so the push stays a fast-forward). Author / committer names, emails and dates, messages and the merge
shape are identical; the final tree is byte-identical (tree fce1274). NouSR and the vendored hsr-optimizer had nothing to
scrub, so their hashes did not change.

**Scan:** every file version and commit message of main, every local branch, NouSR's `hsr-framework` and the vendor fork's
own commits were searched for the name, the Windows user, home paths, the email and its domain, the game UID, the host name
and any 9-digit number that could be a UID (each one checked: hashes, HP values, game-data ids), plus exports, screenshots,
video, `.gamedata` and `dist/` paths. After the rewrite main has none (two placeholder paths remain: `someone`, `<name>`).

**Old -> new hashes** (a hash cited in the ledger or a doc before this date refers to the left column):

| old | new | subject |
|---|---|---|
| a9b19fda5e | a9b19fda5e | AS boss traits and Herta (1013) kit: results, records, docs |
| 0a6bf9d007 | 0a6bf9d007 | Suite fully green: level tables from our datamine commit (NouSR 6711f35); Herta independen |
| 53b805703f | 53b805703f | Herta review fixes and Ashblazing single-source stacks (NouSR fe8b6c0) |
| c042ff01be | b933f20ed3 | Relic-value engine, --upgrade planner, Recon re-priced, PF cap switch |
| 3e820e640c | bb5a287c25 | Starward: The Herta / Herta / Tribbie / (Hyacine | DHPT) as candidates |
| 4c14466e6f | 880eff34c7 | AGENTS.md: development standards; proposals for the user; stale docs fixed |
| 0eec7a8c08 | f2739e943e | FiniteHSR comparison (6809346): our The Herta Enhanced Skill bonus placement and Phainon's |
| d5b83f9b4d | ad2cf5e359 | The Herta and Phainon kit fixes (NouSR): 18 scenario results refreshed, ledger 60-61, assu |
| 6088c5e79d | 40c96d5294 | Starward: The Herta's aim searched per team x node by default (user 2026-12-06) |
| fd1beac3c8 | 8d97dfbfc2 | AS error bars per node (user 2026-12-06): node 1 +-5%, node 2 +-10%, node 3 +-5% unanchore |
| d3bec95f33 | cc1d8e9d4f | Test plan Session H: kit recordings (The Herta TH-A/B/C, Phainon PH-A/B, Herta HE9/HE1/HE2 |
| 15a695ae61 | d9fcbfe46d | Upgrade/Recon placements in plain words: 'Sparkle in PF (team: ...)' |
| c6e87fba9e | e477835739 | Final PF and MoC runs (fixed engine, Herta teams, The Herta's aim searched); test plan Ses |
| 5b7eac0db0 | 6eace75492 | Final AS run (per-node bars, The Herta's aim searched); test plan Session K; predictions P |
| c5e375e91d | 6858765857 | Relics named in full: show.mjs prints set names and % main stats; test plan lists set/slot |
| 8d8727c2f8 | bc036bd2a4 | Research: how Genshin Optimizer / Fribbels / gcsim make search fast, and which ideas fit a |
| 910993e2db | 2adc4c3482 | Relic drop model in one place (drops.ts) + farming domains from the datamine (domains.json |
| 8772bcc030 | 53d4e73e7b | domains.mjs --check: compare content, not line ends (core.autocrlf checkouts hold CRLF) |
| c3a56a36d6 | b459147209 | Independent harsh review (49 findings); recommendations-2026-12 marked superseded; CLAUDE. |
| 9f28188e48 | e8ab00ced6 | Drop rates: community research (2023 Bilibili dataset); constants kept, sources re-cited;  |
| d6680fd506 | ff3874e48d | Independent reviews of the inherited kits: Anaxa / Tribbie / Hyacine (a) and Dan Heng PT / |
| 92582c3a6a | 6714f9e975 | Drop rates: the live Tencent sheet read in a browser (21,157 main stats, 28,883 substat re |
| 874ba9aa5d | aea01c03c7 | Feet SPD main-stat odds 10% -> 12.4% (community sheet 615/4,949; Fandom 12%); golden draw  |
| fef3d98956 | 7f0bad6651 | gitignore: agent worktrees under .claude/worktrees/ |
| 444e43057d | ed62ca8f4e | Run outputs as compact JSON (user, 2026-12-06): existing runs/*.json rewritten without ind |
| 166a7eda46 | 111319ecba | Relic value engine: value-now baseline, smooth MoC AV, 5% stop rule, sim-priced set breaks |
| 96e3c659a1 | f5e6af8649 | Optimizer sims: kernel memo across a worker's battles (NouSR df25024) |
| 7db80eac59 | 60e58fcb97 | perf-2026-12.md: optimizer profile, kernel memo speedups and proof, ranked proposals |
| e3dee97608 | f4049eee80 | NouSR 20cd679: Fribbels speed patches F1-F6 (pin bump) and the adapter that uses them |
| bfed7270c6 | 11ce9d381e | Optimizer: content-keyed sim cache across runs (research note E1) |
| f4a5ba3cb4 | c73c1d706c | Optimizer workers load their teams lazily |
| d35faee1a9 | 4763d517ab | NouSR 89cfec2: per-battle build ids in the kernel cache key |
| 994a6d619a | cce3ce7e39 | perf-2026-12.md: Fribbels patches, sim cache, lazy loading, context-memo audit (before/aft |
| f0885c4129 | d96de7267e | Merge branch 'worktree-agent-a6bc9db490d91438e' |
| 6779cd18af | 45137b7d18 | Dan Heng PT's Technique modelled (NouSR 8d536c4): DHPT scenario results refreshed, ledger  |
| 3a083f15f5 | eab29d45fe | Merge Dan Heng PT's Technique (NouSR c64dbb7 = 4x speedup + Technique merged) |
| b1b1dd4d22 | 76031b8f8d | Starward rerun on the merged engine (4x speedup + DHPT Technique): Bondmate variants, dete |
| 6eb39086a9 | 26d8ea3b43 | Noise rule (user, 2026-12-06: statistical test): a gain counts only if mean > k*SE over pa |
| 9176d851d6 | bd74a9a2f8 | Starward rerun on the noise-rule benefit check: MoC back to 12 cycles (The Herta Head 1164 |
| 291ed98605 | c1ab1d40d4 | Upgrade plan (30 relics) and Recon rerun on the noise rule; planner fixes: top-P placement |
| 1b21ac88f5 | 5a716484c9 | Ledger 66: levelled 23653 checked; the plan's 73% rested on a setting picked under capped  |
| 69dc5bda75 | a0cd04f7bb | Ledger P32: Sparkle's and Rin's character screens after the J1 moves match the prediction  |
| 168fe023c2 | 150fc04687 | Value engine: each build valued at its best node setting (ledger 66) |
| eb0f9d3622 | dff3bb76f7 | Ledger P29: I1 recorded (new sphere on Yao Guang): 40,000 points as predicted; cleared in  |
| d25c2fa66d | 5952e65097 | Ledger 67: the Elation PF sim loses its cycle in the opening (Gepard at 56% vs the sim's 8 |
| 0c47cdc3b6 | 2ecaeebdae | Ledger 67: I1 cycle-1 timeline; the sim misses three enemy death passives (Candle Flame, R |
| 780a569325 | 9cc1132053 | Upgrade plan (30 relics) and Recon on the best-setting engine (ledger 66), export 2026-12- |
| 9968a13c24 | bb887b7ce9 | Ledger 68: J1 practice run, Rin downed at the wave change; the sim's expected-value enemy  |
| e95e1d11c8 | 35d57ea2b5 | NouSR 061b611: enemy death passives modelled (ledger 67, assumptions DP1-DP6); I1 gap stil |
| ba3eae9c16 | b330aa0a54 | Harsh review fixes: F-03 MoC gaps per wave from NouSR's wave clears, F-04 anchored MoC bar |
| d8aee38dfe | d1d4d45a4c | CLAUDE.md: anchors updated (MOC_ANCHORS, I1 / PF anchor, J1 screens, ledger 68) |
| 61e0fd1dde | b21f19004d | Verdicts (user, 2026-12-06): F-06 bars combine in quadrature; F-07 node-relative gains, re |
| b523bce5d0 | 4ee75f60a3 | Inherited-kit review fixes (NouSR 7c4ecb0): ledger 69, assumptions, scenario results regen |
| 5e9b043cf6 | 37a244eed2 | Merge the inherited-kit review fixes (NouSR afefc19); stored results regenerated on the me |
| 877743a53d | 877743a53d | Ruan Mei and Bronya kits: NouSR pointer, scenarios, kit text, assumptions RM1-RM5 / BR1-BR |
| 96d614db35 | 1c932a3c49 | Merge Ruan Mei (1303) and Bronya (1101) kits (NouSR aca2a57); not in the optimizer's candi |
| 76d00e77eb | 0efbf1ba07 | Independent review of the Ruan Mei and Bronya kits: 0 blockers, 1 major (EQ-1), 3 minor, 7 |
| 07b5196f15 | c0eb021169 | Starward rerun on NouSR aca2a57 (death passives, kit fixes, verdict rule): rosters unchang |
| bb12fdc763 | eb5622c165 | Ruan Mei / Bronya review fixes merged (NouSR 0ca0263): EQ1/EQ2/RM5 settled by the config,  |
| b36a74b33f | de3dde2c79 | Ledger 67: Elation PF gap investigation (the 11-12M readouts include the PF per-kill True  |
| 0f3cfb4e77 | 68b693bcb3 | Death risk merged (NouSR): J1 no-down 90.5%, 97% with Rin / Sparkle / Robin / Archer; P38  |
| 9cf5955ece | 9475e2777c | SW3 settled: Silver Wolf LV.999's loot-box draw decoded (SP- and MMR-weighted, no repeats; |
| 3626297183 | 95b984312a | Silver Wolf LV.999 loot-box rule in the kit (NouSR): Elation results regenerated (within Â |
| 01b4de686f | a0ac241b51 | J1 line-up redone on the corrected sweep side: Archer / Sparkle / Robin / Rin 97.0% (as pl |
| af475b29af | d88a1e9398 | Ledger 67: A5 traced in the sim: all enemy debuffs and Surging Grit on, Concordant Truce m |
| 789bb80a81 | 1ad0a1ea9d | Ledger 74: J1 attempt 2: enemy hits match within 1 HP; the sim misses OneMorePerTurn (Hool |
| fb74226b7b | 90c170b4b1 | Elation gap found and fixed: Pearl's proc (all standing enemies hit, attacker's Certified  |
| 630ff9cba6 | 540601ee5f | Enemy actions merged (NouSR): OneMorePerTurn holders act twice a turn, Hoolay's wolftroope |
| f64e3db05d | 18898fdaa9 | Ledger 76: J3 recorded (10 Cycles Used, P34 hit); enemy actions game ~60 vs fixed sim 29:  |
| 5a725c715f | 611fda1fa0 | Ledger 77: AS n1 enemy actions: the Conductor acts twice a turn as fixed; the rangers act  |
| 7308afdcd6 | 9134c5fd4f | Ledger 78 / P39: Robin E2-E5 value: E2 is the only step that changes results (+8-15% damag |
| 1f84facfcd | 7910167951 | Anaxa: Sublimation costs no enemy turn (config + J3 video); J3 sim now cycle 11 like the g |
| b932fd50fa | 78b9b1d7f4 | Optimizer: --eidolon key=n,... prices an eidolon the account does not have (Robin E2 befor |
| 6e2e0a610f | 7b04982296 | Ledger 80: J1 wave-1 gap explained (policy, a turn-order engine fix, Fleeting Veil, luck); |
| 37ae32dfe3 | 955ac4af18 | Enemy gaps merged (NouSR): rangers once per turn, Torque Counter, summon first turns, AI b |
| 8c25b1e42a | dd6d7c08b0 | Ledger 82: the J3 gap: the Judge of Oblivion has 4 toughness layers (StanceCount 4), the s |
| 108a1484d3 | aa15bef371 | New export (Sacerdos farming) and exact engine speedups (perf-2, ~6%); stored results rege |
| 0035e19265 | 6d1bf07614 | gitignore: dist-*/ (side bundles like dist-farm are builds too) |
| 84e255e7cd | c721da1eb9 | Optimizer: --farm, the farm check (which cavern / planar extraction per 40 TP, cavern or p |
| c9d2bc57b4 | b7c15e2a90 | Ledger 83: the Fribbels transformComboState patch declined (maintenance risk) |
| 8784702960 | 5b33b38645 | Toughness layers merged with carry-over (both Judge anchors match); MoC anchors re-derived |
| 0e226ba8b9 | d3b6be6795 | Optimizer: per-node policy variants (named rule edits of a team's policy, searched like ki |
| abb6536e50 | 236d5ca7b6 | Independent review of the 2026-12-07 engine changes (NouSR 0ca0263..a6f7030): 0 blocker, 2 |
| 589be0fbcb | ba8a2a5030 | Ledger 85: engine review (0 blocker / 2 major / 8 minor); TL-3 and TL-2 fixed (NouSR); the |
| 64c51363de | b8e49e2771 | Ledger 86: AS n1 pace gap: Forcefield tally per attack (not per hit call), Pommy insert ga |
| 1af2dfc59d | f7dae8e627 | Phainon MoC error bar widened to [0, +3] until the TL1 carry-over check (user decision, re |
| 1274f660c8 | 3988176f3e | Review fixes + AS n1 Forcefield tally merged (NouSR); K3 sim 225 AV (game ~253); stored re |
| 353b89e620 | 2ddac947ac | Independent review of the farm check and per-node policy variants: 0 blocker, 6 major, 10  |
| 667a89f696 | cd001e2878 | Web research on open mechanics questions (2026-12-07): no contradiction found; TL1 carry-o |
| 4a4316017d | 25d7b20bda | J3 pinned as a MoC anchor: herta_dhpt node 3, default policy, sim 11 = game 11, bar [-1, + |
| 5a6589f641 | ef27dbb384 | Ledger 89: TL1 settled by frame measurement (10 carry, 0 against); TL2 / TL3 contradicted  |
| da804b57b6 | 578a487234 | Whole datamine local (.gamedata-full, fetch.mjs --full): CLAUDE.md, new-reset runbook, dom |
| d05da33814 | 70a62ed1a4 | NouSR: full datamine merged (fetch.mjs --full, reader fallback) |
| 4970d572e0 | e88545ce41 | Ledger 90: Session H from existing recordings: PH-A, PH-B, TH-C answered (match the kits); |
| 9b9f9b0d5c | 0a53f50245 | Farm check review fixes FA-1..FA-9: paired sets per draw, zero-stratum floor + Neyman opti |
| ea160ab2ef | c66484f966 | Policy-variant review fixes PV-1/2/4/5/6 (+ PV-3/7/8/9/11): settings replace the default o |
| a144b9cb09 | 0f733daa97 | Review notes for the optimizer review (fixed in 4a43160 / 9b9f9b0 / ea160ab) and ledger 91 |
| d739124ea4 | 9f47322728 | Phase toughness ratio + uniform first loot box merged (NouSR); ledger 92 (the Pommy's 7 tu |
| d7a62bcb54 | 686d0a0add | Phainon fixes merged (NouSR): Souldragon stays when Phainon is its Bondmate; E1 kills spee |
| b87b62a37f | 1f73b2bbf7 | TL2 / TL3 merged (NouSR); MoC anchors re-derived on the final engine (J3 [-2, 0], Phainon  |
| 8ddb8005a3 | 8dac38fdd8 | Final runs on the final engine: Starward MoC / PF / AS, upgrade plan, Recon, farm check; p |
| 2f5a373000 | 29633cd04a | Showcase videos: analysis guide, four creator-clear reports (3 Archer Node 1, 1 Elation No |
| 6edbff32e7 | da0c6e1a7c | RMC kit merged (NouSR ea82dab); archer_rmc candidate team; Pearl planar study (P43: Vonwac |
| 3abb90f6af | b7163ec0a4 | EMC kit merged (NouSR eaa9606); elation_emc candidate team; ledger 97 |
| 89c0e25823 | ba6112626e | SW LV.999 kill continuation merged (NouSR ff31fd2); stored results regenerated (18 of 41 m |
| 46aae5866b | d48bb75003 | KC3 settled (SW LV.999 Enhanced Basic has no Talent hit; SW4 wrong: MMR factor on boxes /  |
| 755f57d9e8 | 0e7405b422 | MoC 1036 n1 engine fixes merged (NouSR 9402ffd): battle-event Speed unscaled, Archer's cha |
| d0d554ef8e | f07b996536 | Reviews and studies: EMC, SW kill turn, Node 1 engine fixes, MoC 1036 n1 policy study |
| 11dcc98e95 | 90feab6f4c | DP1 merged (NouSR 836ca51): PF death passives read the unscaled Max HP; stored results reg |
| dc9d4b36ee | f796588f73 | SW4 merged (NouSR 2937c16): SW LV.999's Hidden MMR factor on every hit during her Enhanced |
| 9146e2960c | aec7c237f4 | Set ceiling (--set-ceiling): is a character's best relic / planar set one never farmed? |
| 75651f81c9 | fa0f466756 | value.ts: choose every build's node setting on the node's own HP scales |
| 61c001f7e2 | 0898f1161a | Merge branch 'main' into set-ceiling (NouSR ff31fd2, RMC / EMC candidate teams) |
| 4ab6437f57 | f2a25c73c8 | sim.ts: stage kit-option overrides apply to the run's team only |
| 08a558db80 | 76de6694eb | Set ceiling: the SPD floor is the cost's primary rule; owned lens takes no SPD-lowering pi |
| a160b54c70 | 30394d11c3 | Merge branch 'main' into set-ceiling (NouSR 9402ffd: MoC 1036 n1 engine fixes) |
| 7f5e565158 | a81e24bce1 | Set ceiling run for every fielded character (runs/set-ceiling-2026-12-08); ledger 101 |
| 58a549c4ab | 7efbf9108b | Merge set-ceiling: --set-ceiling mode; value.ts node settings on the node's own scales; st |
| e8c5d919e2 | 9a9c42ca48 | Conductor fix merged (NouSR 6497565): AS Steadfast as a separate 50% DMG reduction; stored |
| 2bd76a885d | 01c38b3f5c | Policy variant n1_video for archer_rmc (the MoC 1036 n1 policy study's play order) |
| 32d4077445 | 243f1507a4 | Review triage 2026-12-08: 224 findings classified (fixes on the review-triage branches, no |
| cd2e5047b9 | a567366244 | Value engine: an empty relic slot is its own pseudo-set (RMC wears no Planar Sphere, EMC n |
| 1bbb62b605 | f609565566 | Value engine: empty slots in the worn-piece stat vector, SPD check and SPD sum; set-ceilin |
| 67133d2062 | e10a1c6b01 | Runs 2026-12-08: upgrade (level nothing), Relic Recon (no target clears the noise; best 0. |
| a6b9e1b81b | 07adbdb215 | AS error bars: validated only for the team the anchor recorded (elation n1, archer_hyacine |
| 84e5881eaf | 5f1837f118 | objective.test.ts: F-05 cases on node 1 (node 2 is unsupported since ledger 105) |
| 183df5e799 | bcace5a727 | objective.test.ts: SCORE_STARWARD pinned to NouSR's node-3 stage files (review-harsh F-30; |
| 00229d5511 | aa91c0140f | Archive the first Relic Recon tools (relics/recon.ts, recon2.ts, run-recon2.ps1) and the t |
| 85c2c037f0 | 90e324df94 | Remove the stale framework/nousr/pf-as-scores.json (two engine generations old, read by no |
| 566dbbead4 | adc4ceafab | Ledger: no blank lines inside the tables (rows 56+ and most open predictions did not rende |
| e8c84b7a45 | ffdf7d7e5c | Runbook: build-stages.mjs writes, --check is read-only (NouSR F-20); stage-buffs likewise. |
| 514aa1f939 | 33e97933cf | Kit text dumps for every kit in a candidate team (Herta 1013, The Herta 1401, Tribbie, Ana |
| a387de7af8 | 515dac948f | Runbook step 4: PF / AS params now stop the run when missing (NouSR F-22 / F-23); a line f |
| 7494f4ba3c | 31f4f2ed2e | NouSR review-triage (0640bf0): the triage's engine fixes (framework review triage 2026-12- |
| caa571c326 | 40fe71c271 | merge(review-triage): the 2026-12-08 triage's framework fixes; NouSR 8d16338 |
| d904f64472 | d89b765729 | validation: AS node 2 re-anchored on the recording's targeting (sim 3,042 vs game 3,293, - |
| 618958dea1 | 1483b19320 | tooling: framework/check.mjs runs the whole gate in one command (standards S1) |
| 4cc2d76656 | 6021975e13 | validation: failure classes to re-check (S7, F1-F16) and saved agent briefs with an agent  |
| dca72dee67 | 2928fb68b5 | docs: CLAUDE.md / AGENTS.md split (standards decided 2026-12-08) |
| 86e018707a | 3fae9a3884 | docs: area prefix in commit subjects (AGENTS.md Gi6; standards S8, user 2026-12-08) |
| c7233e9b67 | 96ea0af8a0 | tooling: kit-review skill for the independent kit review (AGENTS.md K5; standards S10, use |
| 785d08e5db | cf704e1979 | validation: the review triage's drafted doc lines applied (assumptions, ledger, test plan; |
| cd92ae4226 | 03935f50fa | validation: agent ledger row and brief outcome for the triage doc-lines job |
| 5126121405 | 718c96557c | validation: in-game anchors as executable checks (standards S3; ledger 109) |
| bb394f0045 | 13d0449a2f | validation: kit status table (standards S5): which commit each review covered, what change |
| b9fc80cc7b | 28d2d77885 | merge(sweep-test): NouSR 44664b2, the sweep / invariant test (standards S11; ledger 110) |
| d622a6086d | f42f35ee51 | runs: Starward / upgrade (top 10) / Recon / farm / set-ceiling rerun on NouSR 8d16338; P48 |
| 8e3a8ea098 | 0ed7ce984a | tooling: check.mjs builds NouSR with its CLI config (vite.config.cli.ts), as npm run build |
| eef1908291 | 4461aaf3f5 | engine: NouSR f6072f9, fail fast on invalid numbers (user decision 2026-12-08; ledger 112) |
| 9ba2e1101e | d4f9fdd986 | validation: independent re-reviews of seven reviewed-stale kits (The Herta, Phainon, Dan H |
| 5da432d0d4 | e1715f46f0 | validation: number the kit re-review ledger row (113) after merging 9ba2e11 |
| 493c401140 | 60953cc62f | validation: the Elation MoC n2 wave-1 gap is a damage shortfall, not the Aha Instant order |
| 40e2a37565 | 460850c82e | docs: NouSR pointer for the Aha Instant rulings (wave clear carries on; boss phase change  |
| 6fc06e97ce | 4cfe1524e4 | validation: Aha Instant vs boss phase change checked on the recordings (ledger 114: K3 sup |
| 0f9b26b9bd | 0c99819c6b | validation: Yabuli showcase build cards read from the video (all four: stats, pieces, ligh |
| cfa1e08a00 | 3c3778c92b | validation: Yabuli showcase sets as read out by the user (SW EGMG 4 + Punklorde; Pearl Eag |
| 283bd6982f | 266ba4c3b6 | runs: F-11 Starward at double budgets: searches converge, same advice in every mode (ledge |
| 85eab08c70 | 39e534ec8a | docs: in-flight state lives on disk in .work/ (git-ignored), never only in the chat (AGENT |
| 97b5ce6615 | 3e6f619f30 | validation: Phainon re-review fixes built (PH-H BaseSpeed 106, PH-F, PH-R8, PH-R11, PH-R10 |
| 44e92fe9b8 | d65fcd5b95 | merge(phainon-106): Phainon re-review fixes built (PH-H BaseSpeed 106, PH-F, PH-R8, PH-R11 |
| 035c9f2bb3 | e129f2cda1 | runs: stored results on NouSR 5304c2e (Phainon fixes: only the 9 Phainon scenarios move);  |
| fa305dd4d6 | ce9da0f944 | validation: PF 2028 n1 (I1) wave-3 Aha Instants traced: they kill adds now; Concordant Tru |
| 3052ca7ce3 | 9e97ca39ff | validation: Yabuli showcase with the creator's exact pieces (fit-showcase-builds.mjs exact |
| f611e23f9a | 92479a3825 | merge(elation-pf-w3): PF n1 wave-3 Aha Instants (Concordant Truce at Participant ID 149, I |
| 2d0e47f090 | 2c69827bec | runs: stored results on NouSR c25008a (Concordant Truce at Participant ID 149): PF moves o |
| 381c4cd319 | dabc5351c6 | validation: 2026-12-08 re-review fixes for Silver Wolf LV.999, Trailblazer (Remembrance),  |
| 1e283a5214 | da889ada63 | merge(rereview-fixes): re-review Medium findings (SW999-G1 fixed; RMC-E4M kept as unsettle |
| 36ff9d716e | 80376813da | runs: stored results on NouSR ad1f476 (re-review fixes): Elation only (SW LV.999 box order |
| abafebef6b | d7cffc27f7 | kit(lc): NouSR 8d2981d, The Hell Where Ideals Burn and Flickering Stars registered; game t |
| 69b5e804d7 | 3bf947ade5 | validation: independent reviews of The Hell Where Ideals Burn and Flickering Stars (no Hig |
| ed2da0b969 | e73813188c | validation: Archer showcases on the creators' light cones (The Hell Where Ideals Burn / Fl |
| 00dcb3c9a6 | 20feea2b1c | validation: Archer's light cone, The Finale of a Lie (owned) vs The Hell Where Ideals Burn |
| b0df6ced30 | 8635c8fd7f | validation: STATUS-lc.md, light cone work done (gate green) |
| 7b35925b84 | 35b346ab1a | merge(lc-archer-rin): The Hell Where Ideals Burn and Flickering Stars added and reviewed;  |
| f8944d7ac8 | 4c8541ad67 | runs: Fu Xuan's Skill at Matrix turns left <= 1 (user: keep the better; ledger 121), store |
| 93eee515f3 | baa4bb4093 | validation: Phainon MoC 1036 n3 vs recording 06.42.19.30 action by action: Judge phase 2 m |
| 126dd21c4e | 73339af648 | merge(judge-n3): parent judge-n3 (93eee51) into herta-dhpt-n3 |
| a57f249390 | 53b2847a60 | merge(main): lc-archer-rin and stored runs on ad1f476 into herta-dhpt-n3 (ledger: rows #?  |
| 92ff30e5ff | d4c4927f86 | validation: The Herta / Dan Heng PT re-review fixes and J3 on the combined engine (herta_d |
| 0dea94e57b | eac2282a60 | merge(herta-dhpt-n3): MoC n3 analysis (Judge phase 2 right, Pheasants fixed from data, the |
| 6992585133 | 7c9f35ce5a | runs: stored results on NouSR 1354a05 (The Herta / DHPT fixes, Pheasant AI): Phainon MoC n |
| 94cef79490 | 0154f35585 | validation: memosprite kill energy to the owner (ledger #?, assumption KE2); NouSR 0718850 |
| 2e15fa649c | a8c796189e | merge(memo-kill-energy): memosprite kills give the owner kill energy (assumption KE2, in-g |
| 9e9c5f6552 | 5c2fa2008b | runs: stored results on NouSR 2bf378e (memosprite kill energy, ledger 125): herta_anaxa on |
| 76dfb21533 | f1d3207ae3 | validation: Hoolay partial run on the P46 gear (ledger 127: P47 1,878 = sim, EG3, ST3 coun |
| e2ea5b0d90 | 451c1ba5c4 | validation: test-plan J1: no RMC / Rin Ultimate in wave 1, why wave 1 must not end early ( |
| abd218449e | 3434255425 | validation: P46 End rule: End at Mem 100% after one Archer Skill; 2+ more Skills first wip |
| e1ab0d551c | afa849bc4d | validation: 5-cost showcase: Mem Charge readings on the first chain (98% at End, Rin's Bas |
| c83d90e70e | d4de557f68 | validation: test-plan J1: when and why each wave-2 Ultimate (Sparkle, RMC, Rin, Sparkle ag |
| 5f07e67502 | a49a378ebb | validation: Hoolay debuffs from the user's screenshot (ledger 130): Figment 12%, Rin's Ult |
| 3045e1d012 | fa6c8208a6 | runs: optimizer rerun on NouSR 2bf378e, everything except farm (ledger 131): same rosters  |
| 71871457d4 | 1eaee53de3 | runs: AS 3023 node 2 targeting search (ledger 132): the default (Guide) is best or tied on |
| 046b7a2ba6 | 53a0a3190b | docs: deferred user decision: AS n2 Archer + Hyacine priced on Arm vs Guide play (ledger 1 |
| 1216d7e469 | 5de2aa4c3e | runs: The Herta + DHPT MoC n3 policy search (ledger 133): Ultimate timing does not close t |
| dabe3d1059 | 2fef4f11d6 | validation: Phainon re-review Low / Info triage PH-L (Soulscorch per enemy action, killing |
| c55fbe5c18 | d49cf7dff0 | merge(phainon-lows): Phainon Low / Info triage PH-L |
| 3d98919611 | 8a96320f07 | validation: hoolay-gaps: the Pack's timer decoded and Let There Be Laughter modelled (ledg |
| 1be58b39db | e2f50dd849 | merge(hoolay-gaps): Moon Rage pack timer and the MoC period for every team (ledger 135-137 |
| 596f3293a4 | 4d94669581 | runs: regenerate on NouSR f71d758 (ledger 137); MoC bars Phainon n3 [0, +1] (sim 10), The  |
| 9a817003fe | 91d9714dd1 | validation: J3 wave 1 traced on NouSR f71d758 (ledger 138): Laughter matches the recording |
| d47cf0090d | 51edf58a8a | runs: optimizer rerun on NouSR f71d758 (ledger 139): PF 102,540 and AS 10,424 unchanged; M |
| 397471efd8 | c4c13c98d5 | validation: random enemy targets as a Monte Carlo option measured on PF 2028 n1 and the an |
| 5afd5dd2a3 | 65e6ce9f62 | merge(crowd-random): Monte Carlo random-target measurements (ledger 140) |
| 192eee3ea0 | 6c19cd56d7 | docs: CLAUDE.md engine line: NouSR d6f7f13 (Monte Carlo option, ledger 140), suite 3,435 |
| 6b4209b2ed | 01b5d3147b | runs: MoC 1036 n3 re-checks on NouSR d6f7f13 (Phainon recorded play, The Herta + DHPT Ulti |
| d2a9b84de1 | b58a7f51c0 | merge(n3-rechecks): ledger 141 |
| 8db4709424 | e3dd1406a8 | validation: J3 wave 1 decoded action by action vs the sim (ledger #?) |
| bc855be54e | 09790e96e5 | merge(j3-decode): J3 wave 1 decoded action by action (ledger 142); number ledger 141 (n3-r |
| 0271e740d4 | cda86070f7 | validation: anchor spread mode (run.mjs --spread [n] [--write]) over NouSR's random-target |
| fc6333111a | 78b9a7c52a | optimizer: error bars from the anchors' random-target spread (user 2026-12-09 (c)); PF Ela |
| 9e929165f5 | d62d1cb22b | merge(spread-bars): anchor spread mode and error bars from the random-target spread (ledge |
| 6d4782512a | 1513ffea43 | validation: PF 2028 n1 cycle 1 - recorded play order and drawn Top Loot Box effect measure |
| f0a7782777 | 2cb004df4e | merge(pf-cycle1): recorded-play I1 probe, acted_this_turn, drawn Top Loot Box effect (ledg |
| a63a130648 | 36f398836c | validation: promote the Phainon MoC n3 anchor; teams without an anchor keep their own bar; |
| f82be50199 | 23f9e5f0b2 | validation: three MoC 1036 Node 1 P46 attempts decoded; two play rules for Session J; FV2  |
| 84f9bc499d | 0b436c8e42 | docs: CLAUDE.md account note: Ruan Mei / Bronya kits exist (reviewed), not in Starward's c |
| c8da4efb47 | b55398701b | docs: candidate pool decision (Ruan Mei, Bronya, original SW at the next reset) |
| 0a82dc00c7 | 95d0ceac38 | validation: MoC 1036 Node 1 attempt 4 decoded: phase II one Skill short from Sparkle's 2nd |
| 03b5eb3d04 | 64da55c298 | validation: attempt 4 corrected: Sparkle was not full in phase II chain 1; RMC's 2nd Ultim |
| 431d8c0811 | 58d4b87869 | validation: Session J: one clear rule for Rin's Ultimate in wave 2 |
| c8d2a19e1f | 16f75fbbaf | validation: attempt 4: Rin's Ultimate was held while full (not followed); corrected (ledge |
| 5bc75b7074 | e65fcea4af | validation: independent review of original Silver Wolf (1006, buffed) at NouSR f0b5343 |
| 42594713be | 143cdf263b | docs: name the banked MoC teams (Node 3 = The Herta team, J3; Phainon n3 runs were tests) |
| db6856b77d | 3840446d9d | kit(sw-lv999): Technique box at every wave entry; regenerated results (ledger #?) |
| 12945f2b49 | 704ebf45b5 | merge(sw-technique): Silver Wolf LV.999 Technique box at every wave entry (ledger 148) |
| e2ebf1a2a0 | a30ce0b330 | validation: Anaxa's implanted Weaknesses count for toughness (NouSR 1a2e7b7 + 01a877a; led |
| 0c66e2fff0 | 72866f2aad | runs: regenerate framework/nousr results on NouSR 01a877a (Anaxa implants for toughness) |
| 632f77732b | 215f277aaf | validation: trace of the J3 node's 11 -> 13 under Anaxa's implants (ledger #?) |
| 541b02f6bf | 0223c6b376 | merge(anaxa-implant): Anaxa's implanted Weaknesses count for toughness (ledger 149); NouSR |
| 0d08fc3273 | 7fb0c93d0d | runs: regenerate framework/nousr results on NouSR fdd43c5 (SW LV.999 Technique, Anaxa impl |
| 332acf9bbd | 4d548b447c | validation: anchors, spread and bars on NouSR fdd43c5 (ledger 150) |
| a59068fb00 | 26fdfcfb5e | optimizer: Starward down-risk column (P(down) per node, P(no down) per roster; shown only, |
| 005c134895 | c3ed68fe0c | merge(starward-down-column): P(down) per node / P(no down) per roster in Starward, never p |
| 1f354072ea | 50120555a5 | runs: optimizer chain on NouSR fdd43c5 with the down-risk column (ledger 152) |
| 20978e34b6 | 5a58ebd97e | validation: test plan: I1 Truce / kill-continuation checks and PF-GRIT (job elation-pf-n1) |
| 8a91fa93a2 | 7127525461 | validation: test plan L3 (MoC n2 Elation EB split, germ heals) and EL-W1b (job elation-moc |
| fb2924355c | befa101d8e | validation: test plan JL1 / JP1 / TH-E1 and the implant-dispel answer (job j3-wave2-decode |
| 10796eb524 | d800a7b052 | validation: test plan L2: J3 phase-2 Pheasant deaths and The Herta at Phase II (job j3-pha |
| 8f401a1b27 | 43b6955fb2 | validation: I1 PF 2028 n1 anchor matched through an EV artifact in Grit (ledger #?) |
| 39ab0a0b42 | 1149d1b7b1 | merge(elation-pf-n1): framework branch (ledger #?) |
| 5872e4bb79 | 398bcb0749 | validation: MoC 1036 n2 Elation gap decoded against recording 21.56 (ledger #?) |
| e41c44fc0e | 443e1e8b07 | merge(elation-moc-n2): framework branch |
| 2ca1c1aa76 | aaf9bb3d37 | validation: J3 wave 2 phase 1 decoded vs the sim (MoC 1036 n3, Judge of Oblivion; ledger # |
| a0d658513e | 7084d580b5 | validation: J3 wave 2 phase 2 decoded vs the sim (MoC 1036 n3, Judge of Oblivion; ledger # |
| ab42a2aebb | ebeeead484 | merge(j3-phase2-decode): J3 wave 2 decodes, phases 1 and 2 |
| 7c2084be17 | d0dde28ae5 | validation: results, anchors and bars on NouSR 07e96c2 (Grit fix 153, implant dispel 155) |
| 348777ecd0 | f8ec0a6f97 | runs: Starward x3 on NouSR 07e96c2 after the four merges (ledger 157) |
| f159158908 | adb31fca3b | validation: TG1 and TH-E1 answered from existing recordings; Tengoku's count restarts at a |
| 269b1583a5 | 8df0f06a64 | merge(recording-checks): TG1 and TH-E1 answered from existing recordings |
| f6cce15a55 | d6fbb90082 | validation: results and spread on NouSR 2ddcf0f (Tengoku count restart, ledger 158); test  |
| 801394ed61 | ae021c8eda | validation: test plan: TB-C2 worded as the queued-insert case it is |
| f1ef916040 | b79cf68cb1 | tools: NouSR pointer: submodule url to the hsr-optimizer fork |
| 85d92370ea | abed2c9b86 | validation: Tengoku counts only the wearer's SP; Ultimate restart and TB-C2 not in any rec |
| 12a3430e90 | d3d21875c5 | merge(recording-checks): Tengoku wearer only; Ultimate restart and TB-C2 not in any record |
| a0985ef092 | e6bec16e98 | validation: results and spread on NouSR d2a1e54 (Tengoku wearer only, ledger 159); test pl |
| 651c38a826 | 1f354dd0aa | validation: Punchline and Certified Banger uncapped (NouSR 5335048, ledger 160); PF n1 Ela |
| 383a27a753 | 31458b9500 | runs: Starward x3 on NouSR 5335048 and the 2026-12-10 export (ledger 161) |
