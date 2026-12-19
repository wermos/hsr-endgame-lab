# Kit status: reviews, game data, open checks, anchors

One row per registered kit (NouSR `src/kits/index.ts` `KITS`) and per light cone / relic set module (`src/equipment/index.ts`
`EQUIPMENT`). It answers: which game data and which kit commit each review covered, whether the kit changed since, and what is still
open. Standards proposal S5 (user-approved 2026-12-08). Rules it serves: AGENTS.md K5 (independent review), T5 (evidence covers the
commit it was made on), K2 / V2 (open checks and assumptions).

**State recorded:** 2026-12-08, NouSR `hsr-framework` at e57f89a, parent `main` at cd92ae4. Updated 2026-12-08 after the re-reviews of seven kits (NouSR 44664b2; their kit files are unchanged at f6072f9;
brief `briefs/2026-12-08-kit-rereviews.md`). Every cell was checked against the repo;
"unknown" means the repo does not record it.

## Status legend

| Status | Meaning |
|---|---|
| reviewed-current | An independent review covered the kit, and every later commit to the kit file is either covered by a later review or changes comments only. |
| reviewed-stale | An independent review exists, but at least one later commit to the kit file that changes code was not covered by any review (often the fixes of that same review: listed so they can be read). |
| upstream-only | Reviewed upstream (NouSR before the fork: DESIGN.md, `tools/nousr/docs/agent-ledger.md`, the `KITS` comments), with no review file in this repo and no recorded commit. |
| triaged only | Its review findings were only classified (`review-triage-2026-12-08.md`), with no review of the kit itself. No kit is in this state today: the triage only classified findings of the review files listed below. |
| none | No independent review is recorded. |
| unknown | (Equipment only.) Written upstream with a kit; the records do not say whether the module itself was reviewed. |

**Counts.** Character kits (28): reviewed-current 13, reviewed-stale 9, upstream-only 6, triaged only 0, none 0. Light cone / relic
set modules (67): reviewed-current 26, reviewed-stale 7, upstream-only 14, none 7, unknown 13.

## How the columns were filled

- **Data commit:** the datamine (DimbreathBot/TurnBasedGameData) commit the kit was written or re-read against. A kit header that
  names 957e082 says so; "957e082 (default)" means the header names no commit and the project's pin is 957e082 (game 4.7.0). Upstream
  kits predate the fork: upstream's `fetch.mjs` (NouSR 44af281) names fe15a954eb (tagged 4.7.0) for DESIGN.md's numbers, which does
  not say which commit each kit was transcribed from. **Dump** = the kit-text dump `framework/kit-text-<id>.txt` exists (AGENTS.md K1).
- **Review covered:** the NouSR commit (or range) the review read, from the review file's header, the ledger row or the kit file's
  history around the review date. The 2026-12-04 reviews (Sparkle, Archer, Rin, Robin, Sparxie, Phainon, Silver Wolf LV.999, Pearl,
  Yao Guang) read the fork's work before it was squashed into NouSR 3898aca (2026-12-05), so the exact commit they read is not in
  history; changes are counted from 3898aca.
- **Not covered since:** commits to the kit file after the reviewed commit that no review covered, with the number of changed code
  lines (`git diff -w`, comment lines excluded) and what they did. Comment-only commits are named as such. This counts the kit file
  only: engine changes a kit relies on (`battle.ts`, `elation.ts`, the timeline) are not in it.
- **Result:** in the review's own severity words (the reviews use different scales: blocker / major / minor / nit, High / Medium /
  Low, wrong / missing / unverified / nit). The 2026-12-04 reviews have no scale; their assumptions section states what was fixed.
- **Mutations:** "review" = breakages the reviewer ran; "writer" / "fixes" = the commit or ledger row of the code it covered.
- **Open checks:** open ids in `framework/validation/assumptions.md` (rows not marked settled) and in
  `tools/nousr/docs/in-game-checks.md` (written "docs <section> <item>"). Rows marked ✅ or struck through are left out.
- **Anchors:** ledger rows (`framework/validation/ledger.md`) that observed the kit in game, then the team anchors below.

### Team anchors (shared by several kits)

| Team id | Members | Anchor | Ledger rows | Executable anchor (S3, `framework/validation/anchors/`, pending review) |
|---|---|---|---|---|
| elation | Sparxie, Pearl, Yao Guang, Silver Wolf LV.999 | MoC 12 node 2 clear; AS node 1 points; PF 2028 node 1 (gap open) | 32, 41, 42, 54, 84; 35, 56, 75, 77, 86, 92; 67, 75 | `moc1036-n2-elation-*.json`, `as3022-n1-elation-points.json`, `pf2028-n1-elation-*.json` |
| phainon_dhpt_sunday_sparkle | Phainon, Dan Heng PT, Sunday, Sparkle | MoC 12 node 3 clear | 36, 44, 84, 87, 89, 94, 104 | `moc1036-n3-phainon-clear.json` |
| The Herta J3 | The Herta, Anaxa, Tribbie, Dan Heng PT | MoC 1036 node 3 clear (J3) | 76, 82, 89, 94 | `moc1036-n3-herta-dhpt-*.json` |
| AS node 2 | Archer, Rin Tohsaka, Sparkle, Hyacine | AS node 2 points | 35, 46, 56, 105, 106 | `as3022-n2-archer-hyacine-points.json` |

## Character kits

Kit files are in `tools/nousr/src/kits/`. Review files are in `framework/validation/`.

| Kit (game id) | Kit file | Data commit | Review covered | Not covered since | Review file | Result | Mutations | Open IN-GAME CHECKs | Anchors (ledger) | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| Sparkle (1306, buffed v1) | `sparkle.ts` | 957e082 (default); dump yes | 2026-12-04, before 3898aca | f0c36ee (1 line: `battle.targetAlly` on her Skill, EMC review fix R1); NouSR 978cc2e (2026-12-19, 1 code line: her Skill's CRIT DMG share leaves out Convert-type buffs such as Mem's Friends! Together!, the kernel's `UNCONVERTIBLE_CD_BUFF`; ledger 221) | none; assumptions.md "Sparkle (buffed, 1306 v1)" | 1 defect, fixed (Skill CRIT DMG snapshot included her self-boost) | unknown | S1-S8 | 19; phainon team, AS node 2 | reviewed-stale |
| Archer (1015) | `archer.ts` | 957e082 (default); dump yes | 2026-12-04, before 3898aca; then 99a88f9, 0dfebec, 9b5bcc2 in review-n1-engine-fixes (ff31fd2..9b5bcc2) | 8c556f8 (comment only) | none for the kit (assumptions.md "Archer (1015), Rin Tohsaka, ..."); `review-n1-engine-fixes.md` | 12-04: no wrong numbers, 1 stale test fixed. n1 review (whole): 0 H / 0 M / 5 L / 3 Info | 12-04 unknown; n1 review 11/11; writer 19/20 + 11/11 (ledger 100) | AR3, AR4, AR5, AR6, AR9 (data-supported) | 19, 68, 74, 80, 106; AS node 2 | reviewed-current |
| Rin Tohsaka (1508) | `rinTohsaka.ts` | 957e082 (default); dump yes | 2026-12-04, before 3898aca | 9da6473 (comment only) | none; assumptions.md "Archer (1015), Rin Tohsaka, ..." | no wrong numbers (shared with Archer) | unknown | AR3, AR6 | 8, 19, 68, 74; AS node 2 | reviewed-current |
| Robin (1309) | `robin.ts` | 957e082 (default); dump yes | 2026-12-04, before 3898aca | 9da6473 (comment only: memosprite note, N1F-R1) | none; assumptions.md "Robin (1309) + ..." | 1 defect, fixed (Flowing Nightglow's +24% missed the wearer) | unknown | RB1-RB5, RB9 (E2+ only) | 23, 74, 80 | reviewed-current |
| Sparxie (1501) | `sparxie.ts` | 957e082 (default); dump yes | 2026-12-04, before 3898aca | none | none; assumptions.md "Elation core ... + Sparxie, ..." | no definite errors; 1 fix in the Elation core (Aha refills Punchline after every action) | unknown | SX2, SX3; Elation core EL2-EL6; docs Elation 2, 3, 5 | 25, 30; elation | reviewed-current |
| Phainon (1408) | `phainon.ts` | 957e082 (header); dump yes | re-review 2026-12-08: 44664b2 (whole kit; unchanged at f6072f9); earlier: 2026-12-04, before 3898aca; `review-finitehsr-2026-12.md` read 3898aca (before 0be75d8) | **5304c2e (merge phainon-106, 2026-12-08): the re-review's own fixes PH-H (countdown at the `BaseSpeed` property, 106 with Thus Burns the Dawn), PH-F, PH-R8 (engine `Timeline.setGaugeChangeHandler`), PH-R10, PH-R11; not re-reviewed.** Since (branch herta-dhpt-n3, not re-reviewed): 5b2d119 (engine `turnActionsDone`: his Ultimate window opens after a turn with no action, e.g. a shield-only Souldragon turn), 20e9a8f (`allyAbilities.ts`: an enhanced Souldragon turn, logged as Dan Heng PT's Follow-Up, is the summon's: no Coreflame, ledger 14). Branch phainon-lows 44a8820 (2026-12-09, not merged, not re-reviewed): the re-review's Low items 14 / 16 / 17 (Soulscorch +1 per enemy action; the killing blow's final hit right after the attack, no Counter after it; enemy Coreflame by the chance to be targeted, engine `allyHit.targeted`), triage row PH-L. Before that none (the re-review covered: 0be75d8 (FiniteHSR review item 6: first extra turn at once, then every 1/7); 8d536c4 (+4 / -1, DHPT Technique); a8b0162 (12 code lines: Souldragon stays when he is the Bondmate, E1 kills speed up the countdown; ledger 93); bd3bd5c (comment)) | `review-phainon-1408-2026-12-08.md`; none for the 12-04 review (assumptions.md "Phainon (1408) + ..."); `review-finitehsr-2026-12.md` | re-review: **1 H** (countdown base SPD 94 vs the data's `BaseSpeed` 106 with Thus Burns the Dawn: 161 vs 143 AV at E1; user decided 106, built 5304c2e) / 3 M (advances while transformed not redirected; split toughness; Bide 45% dropped by Fribbels without a "sustain" teammate) / 8 L / 2 Info; changed code right. Earlier: 12-04: damage maths sound; fixed Scourge cap 7 and a test registering modules twice. FiniteHSR review, ours: 1 medium, 3 low | re-review 7/8 (toughness untested); 12-04 unknown; fixes 5/5 (ledger 61), 10/10 (ledger 93) | PH-H, PH-R8, PH-R10, PH-R11 (new), PH-F (sharpened), PH-L (Low triage; PH-R21 closed by the data); A6, PH2, PH3, PH4b, PH5-PH10, PH-F; docs PH-C, PH-D, PH-E | 2, 3, 9, 10, 11, 14, 17, 18, 24, 90, 93; phainon team | reviewed-stale |
| Silver Wolf LV.999 (1506) | `silverWolfLv999.ts` | 957e082 (header); dump yes | re-review 2026-12-08: 44664b2 (whole kit; unchanged at f6072f9); earlier: 2026-12-04, before 3898aca; de82001, d592c81 (review-engine, 0ca0263..a6f7030); f44e124 (review-sw-kill-turn); 41f3abf (review-sw4-conductor) | **elation-pf-n1 d6e83ee (2026-12-09): the Funky Munch Bean gain passes its chance to `Elation.gainPunchline` (1 code line; engine change in elation.ts / pureFiction.ts: Pure Fiction Grit counts it as that share of a gain event; 1 kit test, mutations 6/6 over the change; not reviewed).** **sw-technique 9ffc80b (2026-12-09): the Technique box at every wave entry in every mode, held past an Aha Instant (user decision; 14 code lines in `onBattleStart`, 5 tests, mutations 9/9; a small kit change, no independent review; ledger row sw-technique).** **pf-cycle1 2ad5e2e (2026-12-09): `LootBoxDraw.drawWith`, the box effect drawn under the Monte Carlo option only (EV branch untouched, run.cjs --check 0 differ); not reviewed.** **ad1f476 (merge rereview-fixes, 2026-12-08): the re-review's own fixes: SW999-G1 (no Skill in Godmode), box order (Kaboom SP / Bean Punchline before the damage), E1 MMR ceil, header; not re-reviewed.** Before that (the re-review covered: a480049 (8 code lines: Top Loot Box at its chance); 5998b5c (2: first roll uniform); 41304d2 (sw-kill review fixes, 68 / 25 lines: Hidden MMR factor per segment, Talent hit behind a kit option)) | `review-sw999-1506-2026-12-08.md`; none for the 12-04 review (assumptions.md "Silver Wolf LV.999 (1506) + ..."); `review-sw-kill-turn.md`; `review-sw4-conductor.md`; `review-engine-2026-12-07.md` | re-review: 0 H / 1 M (Skill usable in Godmode; config forbids it; no account policy uses it) / 9 L; changed code right. Earlier: 12-04: 3 defects fixed (Ultimate spends 60 Hidden MMR; Technique box; E6 scope). sw-kill: 1 H / 2 M / 6 L. SW4 part: 0 H / 0 M / 2 L / 2 Info | re-review 9/9; de82001 11/11; fixes 28/29 (41304d2); SW4 7/7 (ledger 102) | SW999-G1, SW999-R2, SW999-A1, SW999-T1 (MoC wave 2 only since 2026-12-09; PF seen in I1), SW999-B1 (new); SW3 (first roll), SW5; docs KC1, KC2, KC4-KC7 | 26, 28, 29, 73, 98, 102, 104; elation | reviewed-stale |
| Pearl (1503) | `pearl.ts` | 957e082 (default); dump yes | 2026-12-04, before 3898aca; 1d40f04 (review-engine) | f0c36ee (1 line: `battle.targetAlly` on her Ultimate); 9da6473 (comment) | none for the 12-04 review (assumptions.md "Pearl (1503) + ..."); `review-engine-2026-12-07.md` (PE-1) | 12-04: nothing wrong. Engine review: PE-1 minor | 1d40f04 4/5 | PE1-PE7; docs Elation 7 | 29, 75; elation | reviewed-stale |
| Yao Guang (1502) | `yaoGuang.ts` | 957e082 (default); dump yes | 2026-12-04, before 3898aca | NouSR addffec (2026-12-19, ~8 code lines: Woe's Whisper registered as an enemy debuff (+16% DMG taken, data `AllDamageTypeTakenRatio`) for hits priced outside the kernel, Concordant Truce; ledger 221) | none; assumptions.md "Pearl (1503) + ...; Yao Guang (1502) + ..." | nothing wrong for the account | unknown | YG1-YG3 | 25; elation | reviewed-stale |
| The Herta (1401) | `theHerta.ts` | 957e082 (header, decoded configs); dump yes | re-review 2026-12-08: 44664b2 (whole kit; kit file unchanged at f6072f9); earlier: upstream b132ce4 (2026-11-16); `review-finitehsr-2026-12.md` read 3898aca (Enhanced Skill and Message only) | none (the re-review covered: 0be75d8 (69 code lines: stack bonus moved to the final AoE hit, reset before the hits; FiniteHSR items 1-5); 2342571 (13: kit option `aim`); 2811922 (5: stack on every enemy entering, triage F-25). Net 87 of 516 code lines (16%)); since: 8ccc05b, c3629c6 (branch herta-dhpt-n3: the re-review's Medium TH-T and Lows 2, 3, 4, 17, 19 fixed with tests, 10/10 mutations; ledger 124) | `review-the-herta-1401-2026-12-08.md`; `review-finitehsr-2026-12.md` (partial); upstream review in DESIGN.md | re-review: 0 H / 1 M (defeated enemy's stacks: one target, capped, excess lost; data moves them one at a time below 42) / 8 L / 4 Info; changed code right. Earlier: upstream: no wrong numbers. FiniteHSR review, ours: 1 major, 1 medium, 2 minor, 3 low | re-review 2/6 (4 survivors = test gaps); upstream 118, all killed but 3 equivalent; 0be75d8 15/16; 2811922 1 caught | TH-T, TH-R, TH-W (new); TH-A (supported, not measured), TH-D; docs Tier 2 #39 | 1, 21, 22, 90, 99; The Herta J3 | reviewed-current |
| Herta (1013) | `herta.ts` | 957e082 (default); dump yes | ec33a75 | fe8b6c0 (kit file: comments only; its code fix is in `ashblazingGrandDuke.ts`) | `review-herta-1013.md` | 1 high (PF), 1 medium-high, 3 medium, 7 low, plus 5 test items | review 1 caught / 3 survived; writer 23/23 (ledger 57); fixes 14/15 (ledger 58) | HE1-HE6, HE8, HE9 (data-supported); docs Herta 1-8 | none | reviewed-current |
| Dan Heng • Permansor Terrae (1414) | `danHengPT.ts` | 957e082 (header; re-read in review B); dump yes | re-review 2026-12-08: 44664b2 (whole kit; unchanged at f6072f9); earlier: NouSR 2342571 (kit file as at 3a98efd); upstream: listed reviewed in DESIGN.md | none (the re-review covered: 8d536c4 (42 code lines: the Technique, a free Skill at battle start, DH-1); 7c4ecb0 (25: review B fixes); a8b0162 (8: Souldragon holder); f0c36ee (1: `battle.targetAlly`); 1f47b19 then its revert 8d16338 (net: comments). Net 76 of 533 code lines (14%)); since: a24901e, 5149821 (branch herta-dhpt-n3: the re-review's Mediums DH-R1, DH-R2 and Low 4 fixed, test gaps 6 / 9 / 11 closed, 10/10 mutations; ledger 124) | `review-dhpt-1414-2026-12-08.md`; `review-inherited-kits-b-2026-12.md` | re-review: 0 H / 3 M (shield-only Souldragon turns count as Follow-Ups; enhanced Follow-Up priced as 1 hit for Ashblazing, data 4; Sunday pulls from the wrong ally, = DH-IG2) / 3 L / 1 Info; changed code right. Earlier: 3 wrong, 4 missing, 1 unverified, 3 nit, 1 confirmed | re-review 3/6; review 5/6; 8d536c4 14/14; fixes 27/28 over six kits (ledger 70) | DH-R1, DH-R2 (new), DH-IG2 (sharpened); DH-T1-DH-T4, DH-A2 (Sunday pull held for DH-IG2), DH-A3-DH-A6; docs DH-T1-DH-T3, DH-IG2, DH-IG3, DH-IG4, DH-IG6 | 76; The Herta J3, phainon team | reviewed-current |
| Sunday (1313) | `sunday.ts` | 957e082 (re-read in review B); no dump | NouSR 2342571 (kit file as at 3a98efd); upstream: `KITS` comment "Reviewed 2026-11-14/15" | 7c4ecb0 (4 code lines: review B fixes); f0c36ee (2: `battle.targetAlly`); 1f47b19 then its revert 8d16338 (net: comments) | `review-inherited-kits-b-2026-12.md` | 2 wrong, 1 missing, 1 unverified, 2 nit, 1 test gap | review 5/6; fixes 27/28 over six kits (ledger 70) | SU-A1-SU-A3; docs SU-IG1, SU-IG2, DH-IG2 | phainon team | reviewed-stale |
| Fu Xuan (1208) | `fuXuan.ts` | 957e082 (re-read in review B); no dump | re-review 2026-12-08: 44664b2 (whole kit; unchanged at f6072f9); earlier: NouSR 2342571 (kit file as at 3a98efd) | **ad1f476 (merge rereview-fixes, 2026-12-08): the re-review's own fixes: restore at enemy attack end, E2 no longer saves memosprites, E4 by chance of a hit, E6 tally only while the Matrix is up; not re-reviewed.** Before that (the re-review covered: 7c4ecb0 (37 code lines: Matrix counted at her turn ends, HP Restore queue; FX-1-FX-6)) | `review-fuxuan-1208-2026-12-08.md`; `review-inherited-kits-b-2026-12.md` | re-review: 0 H / 0 M / 8 L / 3 Info; changed code (7c4ecb0) right. Earlier: 3 wrong, 1 missing, 1 unverified, 2 nit | re-review 14/15; review 6/6; fixes 27/28 over six kits (ledger 70) | FX-R1, FX-R2, FX-R3 (new; FX-R1 also a fix: restore on `enemyAttackDone`); FX-A1-FX-A3; docs FX-IG1-FX-IG4 | 19 | reviewed-stale |
| Anaxa (1405) | `anaxa.ts` | 957e082 (re-read in review A and in review-anaxa-implant); dump yes | review-anaxa-implant 2026-12-09: 1a2e7b7 (implants and Sublimation for toughness, engine `Battle.addWeaknessSource` / `weaknessChance`; diff since f0b5343 plus the kit's implant paths); earlier: upstream b132ce4 (2026-11-16); review A on the 2026-12-06 working tree (last kit commit then 3898aca); 4301b1d, 5a208df (review-engine) | **01a877a (job anaxa-implant, 2026-12-09): the implant review's own fixes #2 (renewal: per-Type segments get 3 turns again) and #10 (the Technique's Weakness on wave 1 only); not re-reviewed.** Before that 7c4ecb0 (32 code lines: review A fixes AN-1, AN-2, AN-5); 0640bf0 (comment) | `review-anaxa-implant-2026-12.md`; `review-inherited-kits-a-2026-12.md`; `review-engine-2026-12-07.md` | implant review: 0 H / 4 M (renewal not modelled, fixed; Technique Type = opener, open; Technique on every wave, fixed; Tenacious Resolve reads implants, open) / 3 L / 12 Info. review A: 3 wrong, 2 missing, 2 unverified, 3 nit. Upstream: no wrong numbers | implant review 6/6; author 20/20 after the fixes; review A 10/10; upstream 46/46; 4301b1d 3/3 | AN3 (built), AN5 (decoded), AN7, AN8 (new); AN1, AN2, AN4; docs AN-R1-AN-R4 (new), AN-C1, AN-C2, AN-C4, AN-C5, AN-C6, Tier 2 #27-#30, #33, #34 | 79, 142, 149 (anaxa-implant); The Herta J3 | reviewed-stale |
| Tribbie (1403) | `tribbie.ts` | 957e082 (re-read in review A); dump yes | review A on the 2026-12-06 working tree (last kit commit then 3a98efd); upstream: "Reviewed 2026-11-13 (two reviews)" | 7c4ecb0 (3 code lines: Glass Ball counts her Max HP, TB-1); 9da6473, 0640bf0 (comments); NouSR addffec (2026-12-19, ~6 code lines: her Zone registered as an enemy debuff for hits priced outside the kernel, Concordant Truce; ledger 221) | `review-inherited-kits-a-2026-12.md` | 1 wrong, 0 missing, 2 unverified, 2 nit | review 8/10 | TB1, TB2; docs TB-C1, TB-C2 | The Herta J3 | reviewed-stale |
| Hyacine (1409) | `hyacine.ts` | 957e082 (re-read in review A); dump yes | review A on the 2026-12-06 working tree (last kit commit then 3a98efd); upstream review 2026-11-15 | 7c4ecb0 (18 code lines: HY-1, HY-2) | `review-inherited-kits-a-2026-12.md` | review A: 2 wrong, 0 missing, 1 unverified, 3 nit. Upstream: 6 items, no wrong numbers | review A 12/13; upstream review ran 34, about 17 caught | HY1-HY3; docs HY-C1, HY-C2, HY-C3, Tier 2 #10, #11 | AS node 2 | reviewed-stale |
| Ruan Mei (1303) | `ruanMei.ts` | 957e082 (default); dump yes | aca2a57 (kit file as at c274f55) | cf98f47 (23 code lines: review fixes RM-1, RM-2, RM-4, RM-5) | `review-ruanmei-bronya-2026-12.md` | Ruan Mei part: 2 minor, 3 nit (whole review: 0 blocker / 1 major / 3 minor / 7 nit) | writer 29, all caught (c274f55, with Bronya and equipment); review: none recorded | RM1-RM4; docs Ruan Mei / Bronya 1-4 | none (character screen only, ledger 15) | reviewed-stale |
| Bronya (1101) | `bronya.ts` | 957e082 (default); dump yes | re-review 2026-12-08: 44664b2 (whole kit; unchanged at f6072f9); earlier: aca2a57 (kit file as at c274f55) | **ad1f476 (merge rereview-fixes, 2026-12-08): the re-review's own fixes: Ultimate CRIT DMG snapshot with in-battle buffs (Broken Keel / Sacerdos recorded), E4 message, a Skill test; not re-reviewed.** Before that (the re-review covered: ece214a (12 code lines: Ultimate CRIT DMG snapshot, BR-1, BR-2); f0c36ee (1: `battle.targetAlly`)) | `review-bronya-1101-2026-12-08.md`; `review-ruanmei-bronya-2026-12.md` | re-review: 0 H / 0 M / 3 L (Ultimate CRIT DMG reads the sheet only; the data stacks in-battle CRIT DMG buffs into `CriticalDamageBase`) / 8 Info. Earlier: Bronya part: 1 minor, 2 nit | re-review 7/8; writer 29, all caught (c274f55); review: none recorded | BR-CD, BR-E2 (new); BR1-BR4; docs Ruan Mei / Bronya 6-9 | none (character screen only, ledger 15) | reviewed-stale |
| Trailblazer (Remembrance) (8008) | `trailblazerRemembrance.ts` | 957e082 (header); dump yes | re-review 2026-12-08: 44664b2 (whole kit; unchanged at f6072f9); earlier: b20d6d5, eda6c2e, fbb072c (review-rmc); 61ecfb5 (Technique hit, review-n1-engine-fixes) | **ad1f476 (merge rereview-fixes, 2026-12-08): the re-review's own fixes: tests only (Technique with a mode module, Ultimate +5 after the summon) and header readings (RMC-E4M unsettled); not re-reviewed.** Before that (the re-review covered: 3ff78f2 (40 code lines: review fixes R1, R2, R3, R6, R8); cc7dd72 (7: Technique's 50% delay at every MoC wave); 72bf06f (8: E2 counts memosprite follow-ups, triage RMC-R5)) | `review-rmc-8008-2026-12-08.md`; `review-rmc-8008.md` | re-review: 0 H / 2 M (both unverified: E4 on Mem's own actions; Enhanced Basic energy +30 or +60) / 7 L / 1 Info; changed code right. Earlier: 0 blocker, 0 major, 5 minor, 3 nit | re-review 5/7; writer + fixes 54/54 (ledger 96); 72bf06f 2 caught | RMC-E4M, RMC-EB, RMC-SE (new); RMC1-RMC5, RMC-T; docs RMC-1-RMC-3, RMC-5-RMC-13; prediction P47 | none in game (ledger 100: creator videos) | reviewed-stale |
| Trailblazer (Elation) (8010) | `trailblazerElation.ts` | 957e082 (header); dump yes | 5e1fb16, 74ae907 | f0c36ee (26 code lines: review fixes R1, R2, R4, R5, R6); 32dbfa8 (comment) | `review-emc-8010.md` | 0 blocker, 0 major, 1 minor, 6 nit | 39/39 + 17/17 (ledger 97) | EMC1-EMC4; docs EMC 1 (portrait part), 3, 4, 5, 6, 7 | none in game (ledger 97: a creator showcase) | reviewed-stale |
| Acheron (1308) | `acheron.ts` | unknown (upstream); no dump | unknown; listed reviewed in DESIGN.md; a 2026-11-16 pre-release spot-check (NouSR agent ledger) found 1 discrepancy (Acheron's own-Ultimate stack), fix not traced | none in this fork (last commit 30dbec2, 2026-11-14) | none (upstream) | unknown | unknown | 1 header note (no id); DESIGN.md "Open questions" (no ids) | none | upstream-only |
| Jing Yuan (1204) | `jingYuan.ts` | unknown (upstream); no dump | unknown; `KITS` comment "Reviewed 2026-11-13" | none (only commit 44af281, 2026-11-13) | none (upstream) | unknown | unknown | 4 header notes (no ids); docs Tier 2 #39 | none | upstream-only |
| Silver Wolf (1006) | `silverWolf.ts` | `kit-text.mjs 1006 --version 1` (review); no dump | f0b5343 (2026-12-09, whole kit, buffed version 1); upstream: `KITS` comment "Reviewed 2026-11-14, then fixed in engine passes A and B" | none | `review-silverwolf-1006.md` | 1 H (Weakness implant not modelled: her Skill stops with NOT MODELLED on any real stage) / 2 M (Bug draw: independent 1/3 draws and no expiry vs the data's "a Bug type it lacks", ~4-6% team damage on non-primary enemies in long fights; light cone 22000 has no module) / 6 L / 5 Info; none fixed (not fielded) | 7/8 (Inject +5 on every unit's turn start survived) | SW-IG1, SW-IG3, SW-IG4 (test plan "Not urgent"); 7 header notes | none | reviewed-current (findings open; fix H1, M2, M3 before Starward fields her) |
| Welt (1004) | `welt.ts` | unknown (upstream); no dump | unknown; listed reviewed in DESIGN.md | 4ff33e1 (2026-11-14), 3a98efd (2026-11-16, K15); order against the review unknown | none (upstream) | unknown | unknown | 6 header notes (no ids) | none | upstream-only |
| Robin • Summeretto (1512) | `robinSummeretto.ts` | unknown (upstream); no dump | unknown; `KITS` comment "Reviewed 2026-11-14/15, then fixed" | e412c14 (2026-11-16), 3a98efd (K15), f0c36ee (1 line: `battle.targetAlly`) | none (upstream) | unknown | unknown | 6 header notes; docs Tier 2 #20, #21 (result recorded, final proof optional) | none | upstream-only |
| Castorice (1407) | `castorice.ts` | unknown (upstream); no dump | unknown; reviewed 2026-11-15 (DESIGN.md; agent ledger: 5 bugs B1-B5, no wrong numbers) | e412c14 (2026-11-16) | none (upstream) | 5 bugs, no wrong numbers | upstream review ran 41, 31 caught | 3 header notes; docs Tier 2 #19 (done: #4) | none | upstream-only |
| Cyrene (1415) | `cyrene.ts` | unknown (upstream); no dump | unknown; reviewed 2026-11-15 (DESIGN.md; agent ledger) | e412c14 (2026-11-16), 3a98efd (K15) | none (upstream) | no wrong numbers | writer 22/22 + 4/4; upstream review ran 22, 17 caught | 1 header note; docs Tier 2 #15-#17 (done: #1-#3, #10, #11) | none | upstream-only |

### Commits that touch how a multiplier or a turn is computed, not covered by a review

**All seven below were re-reviewed on 2026-12-08 at NouSR 44664b2** (`review-<kit>-2026-12-08.md`; brief
`briefs/2026-12-08-kit-rereviews.md`); the list is kept as the record of what triggered them. Open findings from those re-reviews:
`assumptions.md` "Kit re-reviews 2026-12-08".

From the commit messages and diffs above (the second re-review trigger below):
- The Herta 0be75d8 (where the Interpretation bonus applies), 2342571 (aim).
- Phainon 0be75d8 (extra-turn timing), a8b0162 (E1 countdown speed-up).
- Dan Heng PT 8d536c4 (a free Skill inserted at battle start).
- Fu Xuan 7c4ecb0 (the Matrix counts at turn ends; HP Restore timing).
- Silver Wolf LV.999 41304d2 (Hidden MMR factor per segment), a480049 (Top Loot Box chance).
- Trailblazer (Remembrance) cc7dd72 (the Technique's delay at every MoC wave), 3ff78f2 (Enhanced Basic ATK order, Mem's Charge).
- Bronya ece214a (Ultimate CRIT DMG source).

## Light cone and relic set modules

Module files are in `tools/nousr/src/equipment/`. Three registered sets have no module of their own (`setWithoutBehaviour` in
`index.ts`: Izumo Gensei and Takama Divine Realm 314, Musketeer of Wild Wheat 102, Inert Salsotto 306); they are not in the counts.
"Notes" = the module's own `IN-GAME CHECK` count where no assumptions id exists (settled ones included).

| Item (game id) | Module | Written | Review | Not covered since | Open checks | Status |
|---|---|---|---|---|---|---|
| The Finale of a Lie (light cone 23056) | `theFinaleOfALie.ts` | 3898aca (fork, 2026-12-04 work) | 12-04 Archer / Rin review (assumptions.md section names it) | none | AR3, AR8 | reviewed-current |
| The Hell Where Ideals Burn (light cone 23046) | `theHellWhereIdealsBurn.ts` | 8d2981d (957e082) | 12-08 `review-lc-23046.md` (at 8d2981d) | 30527ef (that review's finding 1 fix: the limit read on first need instead of at `battleStart`) | HW1, HW2 | reviewed-stale |
| Flickering Stars (light cone 23061) | `flickeringStars.ts` | 8d2981d (957e082) | 12-08 `review-lc-23061.md` (at 8d2981d) | none (30527ef: tests only) | FS1-FS4 | reviewed-current |
| Tengoku@Livestream (set 324) | `tengokuLivestream.ts` | 3898aca | 12-04 Archer / Rin review | 412bbf3 (comment only); 341327a (count restarts at an inserted follow-up, TG1 settled, ledger 158; tests +2); bf630a0 (wearer's own Skill Points only, ledger 159; tests rewritten, +2); f0cd30a (test: no restart at an Ultimate) | AR7b open part (Ultimate restart, TG1-U); FS4 | reviewed-stale |
| Flowing Nightglow (light cone 23026) | `flowingNightglow.ts` | 3898aca | 12-04 Robin review: "Robin and four modules match"; the section names five, which four is not recorded; its defect was fixed in Robin's kit | none | RB10 | reviewed-current |
| Sprightly Vonwacq (set 308) | `sprightlyVonwacq.ts` | 3898aca | 12-04 Robin review (as above) | none | RB8 | reviewed-current |
| The Wind-Soaring Valorous (set 120) | `windSoaringValorous.ts` | 3898aca | 12-04 Robin review (as above) | none | 2 notes | reviewed-current |
| Into the Unreachable Veil (light cone 23037) | `intoTheUnreachableVeil.ts` | 3898aca | 12-04 Robin review (as above) | none | RB6 (the +1 Skill Point settled, ledger 21; the 3 turns open) | reviewed-current |
| If Time Were a Flower (light cone 23038) | `ifTimeWereAFlower.ts` | 3898aca | 12-04 Robin review (as above) | none | RB7 | reviewed-current |
| Mushy Shroomy's Adventures (light cone 21064) | `mushyShroomysAdventures.ts` | 3898aca | 12-04 Elation / Sparxie review | none | MS1; docs Elation 6 | reviewed-current |
| Ever-Glorious Magical Girl (set 129) | `everGloriousMagicalGirl.ts` | 3898aca | 12-04 Elation / Sparxie review | none | MG1 | reviewed-current |
| Thus Burns the Dawn (light cone 23044) | `thusBurnsTheDawn.ts` | 3898aca | 12-04 Phainon review | none | 1 note; observed: ledger 11 | reviewed-current |
| Wavestrider Captain (set 126) | `wavestriderCaptain.ts` | 3898aca | 12-04 Phainon review | none | PH3 | reviewed-current |
| Arcadia of Woven Dreams (set 321) | `arcadiaOfWovenDreams.ts` | 3898aca | 12-04 Phainon review | none | 1 note | reviewed-current |
| A Grounded Ascent (light cone 23034) | `aGroundedAscent.ts` | 3898aca | 12-04 Phainon review | none | PH8 | reviewed-current |
| Welcome to the Cosmic City (light cone 23057) | `welcomeToTheCosmicCity.ts` | 3898aca | 12-04 Silver Wolf LV.999 review | none | 1 note | reviewed-current |
| Punklorde Stage Zero (set 325) | `punklordeStageZero.ts` | 3898aca | 12-04 Silver Wolf LV.999 review | none | SW6 | reviewed-current |
| Colors for Tomorrow (light cone 23055) | `colorsForTomorrow.ts` | 3898aca | 12-04 Pearl review ("both modules match") | none | 2 notes | reviewed-current |
| Dreamlit Actor (set 133) | `dreamlitActor.ts` | 3898aca | 12-04 Pearl review | none | 3 notes | reviewed-current |
| When She Decided to See (light cone 23054) | `whenSheDecidedToSee.ts` | 3898aca | 12-04 Yao Guang review ("both modules match") | none | 3 notes | reviewed-current |
| Diviner of Distant Reach (set 130) | `divinerOfDistantReach.ts` | 3898aca | 12-04 Yao Guang review | none | 2 notes | reviewed-current |
| The Birth of the Self (light cone 21006) | `theBirthOfTheSelf.ts` | ec33a75 | `review-herta-1013.md` (ec33a75) | none | HE4 | reviewed-current |
| Geniuses' Repose (light cone 21020) | `geniusesRepose.ts` | ec33a75 | `review-herta-1013.md` | none | HE5 | reviewed-current |
| The Seriousness of Breakfast (light cone 21027) | `theSeriousnessOfBreakfast.ts` | ec33a75 | `review-herta-1013.md` | none | none | reviewed-current |
| Sigonia, the Unclaimed Desolation (set 313) | `sigoniaTheUnclaimedDesolation.ts` | ec33a75 | `review-herta-1013.md` | none | HE6 | reviewed-current |
| Thief of Shooting Meteor (set 111) | `thiefOfShootingMeteor.ts` | c274f55 | `review-ruanmei-bronya-2026-12.md` (aca2a57) | none | EQ3 | reviewed-current |
| Fly Into a Pink Tomorrow (light cone 22006) | `flyIntoAPinkTomorrow.ts` | b20d6d5 | `review-rmc-8008.md` (fbb072c) | none | docs RMC-8 | reviewed-current |
| Dance! Dance! Dance! (light cone 21018) | `danceDanceDance.ts` | 7924c08 (upstream) | `review-n1-engine-fixes.md` (c52c844, E3: advances memosprites); the upstream module before it: unknown | 9402ffd (comment only) | K6 | reviewed-current |
| But the Battle Isn't Over (light cone 23003) | `butTheBattleIsntOver.ts` | c274f55 | `review-ruanmei-bronya-2026-12.md` (EQ-1 major, EQ-2 nit) | c33ec3d (28 code lines: EQ-1 / EQ-2 fixes) | 1 note (EQ1, EQ2 settled by the config) | reviewed-stale |
| Past and Future (light cone 21025) | `pastAndFuture.ts` | 4ff33e1 (upstream) | `review-ruanmei-bronya-2026-12.md` (EQ-1) | c33ec3d (21 code lines: EQ-1 fix) | 2 notes; docs Ruan Mei / Bronya 10 settled by the config | reviewed-stale |
| Hero of Triumphant Song (set 123) | `heroOfTriumphantSong.ts` | b20d6d5 | `review-rmc-8008.md` (RMC-R3) | 3ff78f2 (5 code lines: review fix) | docs RMC-10 | reviewed-stale |
| Elation Brimming With Blessings (light cone 24006) | `elationBrimmingWithBlessings.ts` | 5e1fb16 | `review-emc-8010.md` (EMC-R1 minor) | f0c36ee (23 code lines: review fix) | EMC3; docs EMC 4 | reviewed-stale |
| The Ashblazing Grand Duke (set 115) | `ashblazingGrandDuke.ts` | 0f54a5b (upstream Haiku wave) | upstream Sonnet review of the wave; `review-herta-1013.md` item 1 (found the defect) | fe8b6c0 (27 code lines: the set module is the one stack source; fixes 14/15, ledger 58) | HE7 (fixed); 3 notes | reviewed-stale |
| Rutilant Arena (set 309) | `rutilantArena.ts` | 0f54a5b | upstream: Haiku wave of 15 sets, Sonnet review (NouSR `docs/agent-ledger.md`: 1 medium and 1 low-medium error, 2 over-cautious refusals across the wave) | none | 0 notes | upstream-only |
| The Wondrous BananAmusement Park (set 318) | `wondrousBananAmusementPark.ts` | 0f54a5b | upstream Haiku wave review | 92e0c4b (3 code lines, upstream 2026-11-15) | 0 notes | upstream-only |
| Scholar Lost in Erudition (set 122) | `scholarLostInErudition.ts` | 0f54a5b | upstream Haiku wave review | none | 1 note | upstream-only |
| Genius of Brilliant Stars (set 108) | `geniusOfBrilliantStars.ts` | 0f54a5b | upstream Haiku wave review | none | 0 notes | upstream-only |
| Warrior Goddess of Sun and Thunder (set 125) | `warriorGoddessOfSunAndThunder.ts` | 0f54a5b | upstream Haiku wave review | 1cfedad (2 code lines, upstream); 7c4ecb0 (comment, HY-4) | 2 notes | upstream-only |
| Broken Keel (set 310) | `brokenKeel.ts` | 0f54a5b | upstream Haiku wave review | none | 0 notes | upstream-only |
| Sacerdos' Relived Ordeal (set 121) | `sacerdosRelivedOrdeal.ts` | 0f54a5b | upstream Haiku wave review | e057d91 (51 code lines: 4-piece effect, upstream 2026-11-15); c33ec3d (comment) | docs Tier 1 #9, Tier 2 #22-#24 | upstream-only |
| Self-Enshrouded Recluse (set 128) | `selfEnshroudedRecluse.ts` | 0f54a5b | upstream Haiku wave review | e057d91 (17 code lines: 4-piece effect, upstream) | DH-A5; docs DH-IG6, Tier 2 #25, #26 | upstream-only |
| Lushaka, the Sunken Seas (set 317) | `lushakaTheSunkenSeas.ts` | 0f54a5b | upstream Haiku wave review | none | 0 notes | upstream-only |
| Bone Collection's Serene Demesne (set 319) | `boneCollectionsSereneDemesne.ts` | 0f54a5b | upstream Haiku wave review | 92e0c4b (2 code lines, upstream) | 1 note | upstream-only |
| Poet of Mourning Collapse (set 124) | `poetOfMourningCollapse.ts` | 0f54a5b | upstream Haiku wave review | 92e0c4b (2 code lines, upstream) | 1 note | upstream-only |
| Giant Tree of Rapt Brooding (set 320) | `giantTreeOfRaptBrooding.ts` | 0f54a5b | upstream Haiku wave review | 1cfedad (17 code lines, upstream) | 1 note | upstream-only |
| World-Remaking Deliverer (set 127) | `worldRemakingDeliverer.ts` | 0f54a5b | upstream Haiku wave review | 92e0c4b (61 code lines: memosprite condition; upstream lead read the logic, 24/24 with Amphoreus) | docs Tier 2 #18 | upstream-only |
| Amphoreus, the Eternal Land (set 323) | `amphoreusTheEternalLand.ts` | 0f54a5b | upstream Haiku wave review | 92e0c4b (31 code lines, as above) | 2 notes | upstream-only |
| Guard of Wuthering Snow (set 106) | `guardOfWutheringSnow.ts` | b5306a0 (upstream, 2026-11-16) | none recorded (agent ledger: "lead merged"; writer: all 8 files mutated, all caught) | none | docs Tier 2 #43 | none |
| Eagle of Twilight Line (set 110) | `eagleOfTwilightLine.ts` | b5306a0 | none recorded | none | docs Tier 2 #44 | none |
| Longevous Disciple (set 113) | `longevousDisciple.ts` | b5306a0 | none recorded | 3898aca (4 code lines, fork) | docs Tier 2 #42 | none |
| Messenger Traversing Hackerspace (set 114) | `messengerTraversingHackerspace.ts` | b5306a0 | none recorded | none | docs Tier 2 #40, #41 | none |
| Watchmaker, Master of Dream Machinations (set 118) | `watchmakerMasterOfDreamMachinations.ts` | b5306a0 | none recorded | none | docs Tier 2 #40, #41 | none |
| Fleet of the Ageless (set 302) | `fleetOfTheAgeless.ts` | b5306a0 | none recorded | none | docs Tier 2 #45 | none |
| Pan-Cosmic Commercial Enterprise (set 303) | `panCosmicCommercialEnterprise.ts` | b5306a0 | none recorded | none | 0 notes | none |
| Along the Passing Shore (light cone 23024) | `alongThePassingShore.ts` | 7924c08 (upstream) | unknown | 30dbec2, e412c14 (upstream) | docs done #6 (settled in game) | unknown |
| Good Night and Sleep Well (light cone 21001) | `goodNightAndSleepWell.ts` | 30dbec2 (upstream) | unknown | none | 0 notes | unknown |
| In the Name of the World (light cone 23004) | `inTheNameOfTheWorld.ts` | 30dbec2 (upstream) | unknown | none | 0 notes | unknown |
| Pioneer Diver of Dead Waters (set 117) | `pioneerDiverOfDeadWaters.ts` | 7924c08 (upstream) | unknown | 30dbec2 (upstream) | 3 notes | unknown |
| Eternal Calculus (light cone 24004) | `eternalCalculus.ts` | 44af281 (upstream) | unknown | 30dbec2 (upstream); 3898aca (4 code lines, fork) | 2 notes | unknown |
| Today Is Another Peaceful Day (light cone 21034) | `todayIsAnotherPeacefulDay.ts` | 44af281 (upstream) | unknown | none | 0 notes | unknown |
| Texture of Memories (light cone 24002) | `textureOfMemories.ts` | 30dbec2 (upstream) | unknown | 3898aca (10 code lines, fork) | 2 notes | unknown |
| Memory's Curtain Never Falls (light cone 24005) | `memorysCurtainNeverFalls.ts` | 4ff33e1 (upstream) | unknown | none | 2 notes | unknown |
| Trend of the Universal Market (light cone 21016) | `trendOfTheUniversalMarket.ts` | 4ff33e1 (upstream) | unknown | 3898aca (2 code lines, fork) | 0 notes | unknown |
| Make Farewells More Beautiful (light cone 23040) | `makeFarewellsMoreBeautiful.ts` | 45ee928 (upstream) | unknown (registered with Castorice) | none | 2 notes | unknown |
| The Story's Next Page (light cone 21054) | `theStorysNextPage.ts` | 1cfedad (upstream) | unknown (registered with Hyacine) | none | 1 note | unknown |
| This Love, Forever (light cone 23052) | `thisLoveForever.ts` | 92e0c4b (upstream) | unknown (written with Cyrene; the review row names the kit) | e412c14 (comment only) | 2 notes | unknown |
| The Great Cosmic Enterprise (light cone 22004) | `theGreatCosmicEnterprise.ts` | b132ce4 (upstream) | unknown (registered with The Herta and Anaxa, whose kits were reviewed) | none | 1 note | unknown |

## Re-review when

A kit (or module) gets a new independent review (AGENTS.md K5, the `kit-review` skill) when any of these holds:

1. **The game changes its text or data.** At a new datamine pin, regenerate its dump with `kit-text.mjs <id>` (light cones and sets:
   `lc-text.mjs`) and compare with `framework/kit-text-<id>.txt`; a changed number, condition or duration means a re-review of what
   reads it. Kits with no dump (Sunday, Fu Xuan and the upstream kits) need one first.
2. **The kit is substantially rewritten.** Rule of thumb: more than 30% of its code lines changed since the reviewed commit, or any
   change to how a multiplier, a hit's target, an energy or Skill Point amount, or a turn (order, timing, duration, extra turn) is
   computed. The list under the character table names the commits that meet the second part today.
3. **An anchor on it fails.** A miss outside its error bar on a ledger anchor that uses the kit, or a ❌ on a prediction that
   depends on it, means a re-review of the kits involved before anything is built on them (AGENTS.md V2).

**Old checkmarks are not proof** (AGENTS.md T5). A review covers the commit it read. A review-fix commit, a kit option added later,
or an engine change the kit relies on is not covered until someone reads it; that is why review fixes count as "not covered" here.

## Keeping this file current

- After a review: set its covered commit and result, move the kit to reviewed-current, add its ledger row.
- After a commit to a kit file: add it under "Not covered since" with its code-line count; a code change makes the row reviewed-stale.
- Commands: `git -C tools/nousr log --follow --format='%h %ad %s' --date=short -- src/kits/<file>.ts`;
  `git -C tools/nousr diff -w --numstat <reviewed commit> HEAD -- src/kits/<file>.ts`.
- When an assumption or check is settled, drop its id from "Open checks".
