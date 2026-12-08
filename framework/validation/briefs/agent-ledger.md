# Agent ledger (standards S9)

One row per subagent job, from 2026-12-07 (earlier jobs: the review files and ledger rows they cite). **Found later** = errors in
the agent's own work found by the independent review or the lead afterwards ("clean" = none). **Mutations** = for writers, the
deliberate breakages their tests caught; for reviewers, how many they ran.

| Date | Job | Output | Found later | Mutations | Notes |
|---|---|---|---|---|---|
| 2026-12-07 | Trailblazer (Remembrance) 8008 + Mem kit | NouSR rmc-kit, ledger 96 | review-rmc-8008.md (fixed before merge) | see ledger 96 | Node 1 wipe later traced to policy + gear + stage (ledger 100) |
| 2026-12-07 | Trailblazer (Elation) 8010 kit | NouSR emc-kit, ledger 97 | review-emc-8010.md (fixed before merge) | see ledger 97 | |
| 2026-12-07 | SW LV.999 kill continuation | NouSR sw-kill-turn, ledger 104 | review-sw-kill-turn.md: 1 H / 2 M / 6 L | 28/29 | all fixed or documented before merge |
| 2026-12-07 | MoC 1036 n1 policy study | policy-study-moc1036-n1.md | engine causes split into E1-E4 (ledger 100) | - | found the creators' play order + two relic moves (P46) |
| 2026-12-08 | n1 engine fixes E1-E4 | NouSR n1-engine-fixes, ledger 100 | review-n1-engine-fixes.md: 0 H / 0 M / 5 L / 3 Info | 19/20 + 11/11 | |
| 2026-12-08 | DP1 death blast | NouSR dp1-death-blast, dp1-death-blast.md, ledger 101 | clean | - | its worktree removal by the lead wiped shared data (failure class F16: the lead's error, not the agent's) |
| 2026-12-08 | SW4 Hidden MMR factor | NouSR sw4-mmr-factor, ledger 102 | review-sw4-conductor.md: 0 H / 0 M / 2 L / 2 Info | 7/7 | |
| 2026-12-08 | Conductor DMG differential | NouSR conductor-dmg, conductor-dmg-gap.md, ledger 105 | review-sw4-conductor.md: 1 H / 1 M / 3 L | 7/7 + 7/7 | broke the AS n2 anchor (a coincidental match, F10) |
| 2026-12-08 | Set ceiling | parent set-ceiling, ledger 103 | lead: kit-option leak across teams (F13); empty relic slots (F12) | - | |
| 2026-12-08 | AS node 2 gap | NouSR as-n2, as-n2-gap.md, ledger 106 | lead diff review: clean | - | found ledger 47's misidentified hit |
| 2026-12-08 | Review triage (224 findings) | both review-triage branches, review-triage-2026-12-08.md, ledger 107 | lead: Sunday fix held (unobserved ordering); a stray file outside the repo (agent could not delete it) | - | doc lines resent on request (513,579 tokens, 77 s) |
| 2026-12-08 | Apply the triage doc lines | ledger / assumptions / test plan, commit 785d08e | lead: clean (it fixed 8 wrong or stale claims in the drafts and flagged the lead's own short rows) | - | brief 2026-12-08-triage-doc-lines.md; 229,110 tokens, 67 tools, 10 min |
| 2026-12-08 | S3 anchors as executable checks | framework/validation/anchors/, ledger 109 | lead: clean (output, tests and runner re-run; no personal data); stopped once by the usage limit and resumed | 24/24 | brief 2026-12-08-s3-anchors.md; 328,952 tokens, 61 tools, 15 min; it may have overwritten four scratch files at the scratchpad root |
| 2026-12-08 | S5 kit status table | framework/validation/kit-status.md | lead: clean (spot-checked); stopped once by the usage limit and resumed | - | 301,839 tokens, 49 tools, 16 min; flagged stale 'review pending' comments in NouSR `KITS` |
| 2026-12-08 | S11 sweep / invariant test | NouSR sweep-test 6ab2563, ledger 110 | lead: clean (re-run in the main checkout: 3 files / 109 tests green) | 12/12 | 261,205 tokens, 67 tools, 38 min (stopped once by the usage limit) |
| 2026-12-08 | Re-review The Herta 1401 (reviewer) | review-the-herta-1401-2026-12-08.md: 0 H / 1 M / 8 L / 4 Info | lead: clean (report spot-checked against the data where High; no personal paths) | 2/6 | brief 2026-12-08-kit-rereviews.md; 336,749 tokens, 89 tools, 17 min |
| 2026-12-08 | Re-review Phainon 1408 (reviewer) | review-phainon-1408-2026-12-08.md: 1 H / 3 M / 8 L / 2 Info | lead: clean (report spot-checked against the data where High; no personal paths) | 7/8 | brief 2026-12-08-kit-rereviews.md; 380,595 tokens, 108 tools, 21 min; its new check ids PH-F / PH-G clashed with the register (lead renumbered: PH-H, PH-F merged; the brief allocated no ids, W2) |
| 2026-12-08 | Re-review Dan Heng PT 1414 (reviewer) | review-dhpt-1414-2026-12-08.md: 0 H / 3 M / 3 L / 1 Info | lead: clean (report spot-checked against the data where High; no personal paths) | 3/6 | brief 2026-12-08-kit-rereviews.md; 313,721 tokens, 80 tools, 17 min |
| 2026-12-08 | Re-review Fu Xuan 1208 (reviewer) | review-fuxuan-1208-2026-12-08.md: 0 H / 0 M / 8 L / 3 Info | lead: clean (report spot-checked against the data where High; no personal paths) | 14/15 | brief 2026-12-08-kit-rereviews.md; 272,878 tokens, 80 tools, 16 min |
| 2026-12-08 | Re-review Silver Wolf LV.999 1506 (reviewer) | review-sw999-1506-2026-12-08.md: 0 H / 1 M / 9 L | lead: clean (report spot-checked against the data where High; no personal paths) | 9/9 | brief 2026-12-08-kit-rereviews.md; 387,068 tokens, 103 tools, 21 min |
| 2026-12-08 | Re-review Trailblazer (Remembrance) 8008 (reviewer) | review-rmc-8008-2026-12-08.md: 0 H / 2 M / 7 L / 1 Info | lead: clean (report spot-checked against the data where High; no personal paths) | 5/7 | brief 2026-12-08-kit-rereviews.md; 325,459 tokens, 85 tools, 18 min |
| 2026-12-08 | Re-review Bronya 1101 (reviewer) | review-bronya-1101-2026-12-08.md: 0 H / 0 M / 3 L / 8 Info | lead: clean (report spot-checked against the data where High; no personal paths) | 7/8 | brief 2026-12-08-kit-rereviews.md; 268,447 tokens, 92 tools, 17 min |
