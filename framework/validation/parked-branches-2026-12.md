# Parked branches and the 2026-12-26 cleanup

Kept current at each reset's close-out (maintenance plan 2.10; user 2026-12-26: "record the parked branches and delete the merged
ones"). Columns: the branch tip, how many of its commits are not upstream by patch content (`git cherry`), the last commit's date
and subject.

## Deleted 2026-12-26 (fully merged; tips kept for recovery with `git branch <name> <tip>`)

- Main repo: `as-n2-calib` 55165d2, `as-n3-calib` 76b0589, `as-n3-followups` 931ceb1, `chance-banked` 1d5685f,
  `moc1037-gaps` bc016c4, `nemesis-pick` 8c94162, `recheck-fixes` 5f15012, `reset-moc-1037` dee2c37,
  `claude/perf-pass-50a426` 098f67b (its worktree removed too, 3.2 GB).
- NouSR: `as-n2-calib` 8167c4c, `as-n3-calib` b004518, `as-n3-followups` b258a82, `lc-tomorrow-together` 6f4f665,
  `loose-ends` 05b66aa, `moc1037-gaps` 8a2eea0, `nemesis-pick` 7487895, `perf-pass` 8f74de5, `pf-cc` 89df430,
  `pf-dmg-no-as` 1613b72, `pf-n2-gaps` 142a451, `recheck-fixes` e114b35, `reset-moc-1037` 9cef19b, `set-navigator` c162a4c,
  `statue-res` e36697a, `war-armor` 79d513c.

Also freed: 71 stale sim-cache versions (1.6 GB; only the current bundle's file is ever read), the stray `dist-fix`,
`dist-fp` and `dist-policy` bundles.

## Parked: main repo

Why parked: measurement or explanation side work, never asked to merge.

| Branch | Tip | Unique | Date | Last commit |
|---|---|---|---|---|
| `claude/compassionate-franklin-8d5e7a` | 600ffdd | 68 | 2026-12-10 | validation: MoC 1036 Node 1 Effect RES what-if vs Imprisonment (+30% on Archer / Rin / Sparkle 25.5% |
| `gap-measure-engine` | a0c3a1e | 1 | 2026-12-09 | validation: engine-side gap sensitivity - crits drawn, downs, thresholds measured (ledger #?) |
| `gap-measure-stage` | d647d7c | 1 | 2026-12-09 | validation: stage- and kit-side gap brackets (CC, enemy SPD, Silver Knight, FoD, Technique, heals; l |
| `recon-explain` | f44cf5b | 1 | 2026-12-12 | optimizer: Recon and relic-search explanations (--explain, --explain-starward), explanation only |

## Parked: NouSR

Most of these are the kits and gear modules for the two other accounts (characters, light cones and sets the main account does not
own; 2026-12-10 to 2026-12-13). `acct-integration` (worktree `.work/wt-nousr-acct-integration`) merges them. Why parked: they wait
on the other accounts' recordings (`test-plan-others.md`) and on a merge decision. Their reviews are `review-*-2026-12.md`.

The `acct-integration-pre-rebase*` and `acct-integration-rebase-try*` branches are backups of that branch from its 2026-12-12 / 13
rebase. They are candidates for deletion once `acct-integration` is merged or dropped (not merged, so not deleted now).

`pf-dmg` (worktree `HSR-wt/nousr-pf-dmg`) holds the pre-calibration Fragrance of Death build 1c4a3eb and the ally debuffs. Both
were later rebuilt and merged in other form (ledger 214), so it is likely superseded; check before deleting. `setting-mc` is
merged by content apart from one commit: its other 148 commits were re-signed on 2026-12-10
(`history-rewrite-2026-12-10.md`).

| Branch | Tip | Unique | Date | Last commit |
|---|---|---|---|---|
| `acc3-gear` | 14ce861 | 1 | 2026-12-11 | equipment: modules for the third account's gear (23042, 21023, 21004, 23005; set 312) |
| `acct-integration` | 685698a | 64 | 2026-12-13 | test(levels7): the stand-in ally reads Dan Heng PT's selection (id 1414, not the made-up 'ally') |
| `acct-integration-pre-rebase-2026-12-13` | 57ec386 | 54 | 2026-12-12 | merge(kit-levels-acc3): Elation Trailblazer, Yao Guang, Ruan Mei, Castorice, Hyacine follow ability  |
| `acct-integration-pre-rebase2-2026-12-13` | d99040a | 63 | 2026-12-13 | merge(set-328): Cosmic Life Sciences Institute (planar set 328), DMG% from Max Energy above 200; IN- |
| `acct-integration-pre-rebase3-2026-12-13` | 69c82c1 | 64 | 2026-12-13 | fix(enemy-mechanics): a killer buff's SPD reaches the kernel (SPD_PERCENT with its DMG), not only th |
| `acct-integration-rebase-try1` | 8e4c416 | 54 | 2026-12-12 | merge(kit-levels-acc3): Elation Trailblazer, Yao Guang, Ruan Mei, Castorice, Hyacine follow ability  |
| `acct-integration-rebase-try2` | 024ce9c | 54 | 2026-12-12 | merge(kit-levels-acc3): Elation Trailblazer, Yao Guang, Ruan Mei, Castorice, Hyacine follow ability  |
| `acct-integration-rebase-try3` | 4e3af85 | 54 | 2026-12-12 | merge(kit-levels-acc3): Elation Trailblazer, Yao Guang, Ruan Mei, Castorice, Hyacine follow ability  |
| `acheron-debuff-trigger` | 56d13ab | 6 | 2026-12-11 | kits: Acheron's Crimson Knots leave every enemy when she is downed |
| `acheron-fixes` | 77ab4e8 | 2 | 2026-12-11 | engine(attackLanding): OnBeforeHit event; Along the Passing Shore's Mirage Fizzle before the hit (re |
| `castorice-fixes` | 2892b03 | 1 | 2026-12-10 | kit(castorice): review-castorice-1407-2026-12 fixes from the game data |
| `friend-gear` | 02f1ef0 | 1 | 2026-12-10 | equipment: modules for the second account's gear (22000, 23051, 24001, 22002, 21050; sets 301, 112,  |
| `gap-measure-engine` | 42c2ea5 | 2 | 2026-12-09 | engine: critDraws test narrows the part shape before reading its target (typecheck) |
| `gap-measure-stage` | 8a8e95a | 1 | 2026-12-09 | engine: opt-in technique-damage bracket (NOUSR_TECHNIQUE_DAMAGE=1), measurement only |
| `global-buffs` | 94e5ee4 | 2 | 2026-12-11 | engine: global passives on in every mode; Firewall always frees CC (seen); memosprite trigger; Aha r |
| `kit-aha` | 6a4ec1c | 4 | 2026-12-11 | engine(aha): Aha's base SPD from Aeon Aha's light cone in the account export when she is owned but n |
| `kit-aventurine` | 77c10d6 | 1 | 2026-12-11 | kit(aventurine): Aventurine (1304) kit, Knight of Purity Palace, crowd-control guard |
| `kit-cerydra` | e598e99 | 1 | 2026-12-11 | kit(cerydra): Cerydra (1412) and The Forever Victual (22005), with her own extra hit and waived Skil |
| `kit-evernight` | 970b111 | 1 | 2026-12-11 | kit(evernight): Evernight (1413) and Evey, from the game text and the decoded ability configs |
| `kit-gallagher` | 6aa4182 | 1 | 2026-12-11 | kit(gallagher): Gallagher (1301, E0-E6) and What Is Real? (21035), levels followed |
| `kit-gilgamesh` | b9bba89 | 61 | 2026-12-13 | test(gilgamesh): the memosprite in the B1 edge test gets the takeTurn its spec requires (typecheck) |
| `kit-jiaoqiu` | d8a5472 | 1 | 2026-12-11 | kit(jiaoqiu): Jiaoqiu (1218) and Solitary Healing (24003); engine DoT ticks (Battle.dealDot) |
| `kit-levels-7` | d496748 | 42 | 2026-12-11 | kit(archer, herta, robin, phainon): follow every ability level and major trace (K15, K15a) |
| `kit-levels-acc3` | 9cef401 | 54 | 2026-12-12 | kit(trailblazerElation, yaoGuang, ruanMei, castorice, hyacine): follow every ability level and major |
| `kit-luocha` | 9179206 | 1 | 2026-12-11 | kit(luocha): Luocha (1203) from his ability config, with Quid Pro Quo, Perfect Timing and Passerby o |
| `kit-lynx` | a404083 | 1 | 2026-12-11 | kit(lynx): Lynx (1110) kit from her text and ability config, with level table |
| `kit-pela` | ae469a3 | 1 | 2026-12-11 | kit(pela): Pela (1106) with Resolution Shines As Pearls of Sweat (21015) and Belobog of the Architec |
| `kit-saber` | 6f3e9b5 | 2 | 2026-12-11 | docs(saber): kit-text dumps with LF line endings and no byte-order mark |
| `mc-hit-count` | f3c03aa | 2 | 2026-12-11 | feat(random): the Monte Carlo draws one crit per in-game hit (HitPart.hitSplit) |
| `pf-dmg` | 9d7fff0 | 2 | 2026-12-13 | engine: enemy debuffs on allies (ally_debuff: DEF down, DMG taken up), decoded for any monster |
| `review-fixes` | c4a21e2 | 47 | 2026-12-11 | kits(hit split): HitSplitRatio from the data on the new kits' multi-hit parts (Gallagher, Luocha, Pe |
| `rmc-target-ally` | 008d9b2 | 5 | 2026-12-11 | kit(rmc): the Remembrance Trailblazer follows every ability level, A2 / A4 / A6 and Unfinished Epilo |
| `set-328` | f767110 | 63 | 2026-12-13 | docs(set): Cosmic Life Sciences Institute: test values in the header, IN-GAME CHECK CLSI-1 (memospri |
| `setting-mc` | 08c6551 | 1 | 2026-12-10 | feat(random): enemy Imprisonment of allies drawn (--random-draw ally-cc); Decaying Shadow's Fleeting |
| `sw-implant` | 19c561a | 1 | 2026-12-11 | kit(silver-wolf): the Skill's Weakness implant per enemy, so she runs on real stages |
| `tenacious-resolve-applied` | 41198ee | 4 | 2026-12-11 | stages(tenacious-resolve): AS node 2's Weakness count reads applied Weaknesses (implants), as toughn |
| `trailblazer-alias` | 3f8fe33 | 1 | 2026-12-10 | data: Caelus runs as Stelle: character aliases from the datamine (8007 -> 8008, 8009 -> 8010) |
| `weakness-count` | 65ba3ef | 3 | 2026-12-11 | battle(weaknesses): applied Weakness sources are disjoint (both kits pick lacking Types); counts and |
