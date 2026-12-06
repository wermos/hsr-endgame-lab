# Relic drop rates: community data vs `drops.ts` (research, 2026-12-06)

Scope: the constants in `framework/relics/drops.ts` (`FIVE_STARS_PER_RUN`, `setShares`, `slotShares`, `MAIN_ODDS`,
`SUB_WEIGHT`, `FOUR_LINE_CHANCE`) and assumptions FD1–FD3. No code was changed.

## Where the numbers come from (provenance chain)
- Fribbels' `estTbp.ts` was ported from IceDynamix/est-tbp (hsr-optimizer PR #844, 2025-03-17). The est-tbp write-up
  ("Estimated TBP.pdf", https://github.com/IceDynamix/est-tbp) takes main-stat odds and substat weights from **"HSR CN
  Mainstat Substat Distribution"**, an English copy of a Chinese sheet:
  https://docs.google.com/spreadsheets/d/1-MgfpwtN0PwR04eiqJp-PcaPB12oIkeaz-icEp-61b0 (its "Source" tab: "TL by
  EdisonsMathsClub and others"). The 80/20 line split and the 1/2 set, uniform slot and 2.1-per-run figures are given
  as estimates, with no sample size.
- The Chinese original is Bilibili user **孤胆飞客**'s Tencent sheet, https://docs.qq.com/sheet/DYkFxSVFNSGp5YlVv
  (tabs 遗器主属性 / 副词条 / 遗器本 / 套装分筛 …; the `tab=metuhj` Fribbels cites). It pools drops recorded by about 10
  contributors (the "CN Arti" tab names them). His video "统计25000个遗器，探秘属性词条概率"
  (https://www.bilibili.com/video/BV11w411U7AV, 2023-09-09, 344k views) says the sheet then held about **25,000 relics**.
  He says the substat weights were settled but "some main stats are still not precise enough". The method: drops
  recorded by players, and the in-game Feedback self-service query, which shows about 6 months of relic records (set,
  slot, rarity, source, no stats). The Tencent sheet renders client-side and could not be read here.
  **The Google copy is a snapshot from 2023-05-28/31 (game 1.0), with ~3,800 main stats, 2,997 relics' substats and
  1,152 line counts.** Those are the counts below.
- Not reachable from this session: reddit.com (blocked for the fetch tool), Prydwen (403), the Fandom wiki (402),
  Bilibili articles (CAPTCHA), NGA, the Bahamut forum. So no large English Reddit dataset was reviewed, and none turned
  up through search. That is the main gap in this review.
- **Official disclosure: none found.** Searches of HoYoverse/miHoYo pages and CN news found no relic-probability
  disclosure. (Recalled, unverified: the CN probability-disclosure rules cover paid random draws, i.e. Warps. Relics
  come from stamina and are not covered.) The datamine has no weights either (assumptions.md FD intro).

## (a) Quantity by quantity
Confidence: **H** = several hundred+ recorded drops and agrees with others; **M** = one dataset or an estimate from a
known dataset; **L** = no sample size, a comment, or an unsourced article. 95% intervals are Wilson intervals, computed
here from the sheet's counts.

### 5★ relics per 40-TP run (FD1)
| Source / kind | Ours | Community value | Sample | Date / version | Method | Link | Conf. |
|---|---|---|---|---|---|---|---|
| Cavern, Eq6 | 2.1 | **2 guaranteed + ~10% third = 2.1**; BWiki 2.11 | not stated | 2023-08-05, 1.2 | 孤胆飞客 self-recorded (video description: "relic dungeon 3-gold rate 10%") | https://www.bilibili.com/video/BV1xF411f7JZ ; https://wiki.biligame.com/sr/侵蚀隧洞 | M |
| Cavern, Eq5 | – | **2.0 exactly** (+3 four-star, 1.49 three-star) | 149 runs | 2023-05-28, 1.0 | pooled, recorded per run | Google copy, tab "CN Calyx" A29–I36 | H |
| Cavern, Eq4 / Eq3 | – | 1.532 / 1.0 | 263 / 472 runs | same | same | same | H |
| Cavern, Eq6 | 2.1 | 2.100 (and 12.6 per 240 TP) | none | 2023-07-26, 1.2 | expectation, author unknown | https://www.wywyx.com/gonglue/202307/446545.html | L |
| Planar (old SU), top difficulty | 2.1 | 2.100 | none | 2023-07-26 | same article | same | L |
| Planar (Divergent Universe extraction, diff. V = Eq6) | 2.1 | "2 guaranteed, chance of a third" / "2 to 3" | none | 2024 | forum post / Prima guide | gamefaqs board 405132 thread 80800148 (unreachable); primagames Planar Fissure guide | L |
| Echo of War, Eq6 (30 TP, 3/week) | not modelled | 2.5 five-star (from Eq5: 2.0 over 19 runs) | not stated / 19 | 2023-08 / 2023-05 | 孤胆飞客 | BV1xF411f7JZ; tab "CN Calyx" | L–M |

Equilibrium vs Trailblaze level: drops follow the **difficulty you run**, which Equilibrium unlocks (Eq6 needs TL 65 +
the trial). No source shows TL changing drops within an Eq level. At Eq6 the 3★ relics leave the table and 4★ go to
about 5 per run (BWiki). **4★ relics** only matter as relic EXP (they cap at +12). They do not change the 5★ draw, so
leave them out of `drops.ts` unless levelling cost is modelled.

### Set and slot (FD2, FD3)
| Quantity | Ours | Community value | Sample | Link | Conf. |
|---|---|---|---|---|---|
| Set split within a domain | 1/2 | 1/2 assumed everywhere (est-tbp, wywyx 2023-07). No dataset shows a bias | – (孤胆飞客 has a 套装分筛 tab, unreadable) | est-tbp PDF; wywyx | M (no counter-evidence) |
| Cavern slot | 1/4 each | 1/4 assumed. The Google copy's slot counts (head 401, hands 414, body 547, feet 511) are **not uniform** (chi² ≈ 33), but contributors chose what to record (fixed-main Head/Hands were under-reported), so this is not drop evidence | 1,873 records | Google copy "CN Arti" | M |
| Planar slot | 1/2 each | sphere 948 vs rope 986 (consistent with 1/2, same caveat) | 1,934 | same | M |

### Main stats (`MAIN_ODDS`; Google copy, tab "Main Stats", 2023-05-28, pooled, 10 contributors)
| Slot: stat | Ours | Measured (n) | 95% CI | Conf. |
|---|---|---|---|---|
| Body HP%/ATK%/DEF% (each) | 20% | 18.5% (304 of 547 together = 55.6%) | together 51.4–59.7% vs 60% | M |
| Body CRIT Rate / CRIT DMG / EHR / Healing | 10% each | 10.4 / 12.6 / 11.0 / 10.4% | each about ±2.6 pp | M |
| Feet HP%/ATK%/DEF% | 30% each | 25.6 / 27.0 / 33.5% (511) | – | M |
| **Feet SPD** | **10%** | **13.9% (71/511)** | **11.1–17.2%** (2.9σ above 10%) | M |
| Sphere HP%/ATK%/DEF% | 12% each | 11.9 / 13.8 / 12.3% (948) | – | M |
| Sphere elemental (7 together) | 64% | 61.9% (587/948) | 58.8–65.0% | M |
| Rope HP%/ATK%/DEF% | 26.67% each | 26.6 / 29.0 / 23.1% (986) | – | M |
| Rope Break Effect | 15% | 15.9% (157/986) | 13.8–18.3% | M |
| Rope ERR | 5% | 5.4% (53/986) | 4.1–7.0% | M |

Also: the same author's earlier estimate (Hupu repost, 2023-05-13, 200–500 pieces per slot,
https://m.hupu.com/bbs/60065404.html, L–M): body 18/18/18 then 12/12/12/10, **feet SPD 15%**, sphere elemental 9% each,
rope ERR 6% / BE 14%. "ERR rope 6.19%" (https://www.sohu.com/a/694213732_121749637, 2023-07-04, "1,000+" or "several
thousand" relics, inconsistent, L).

Chi² against our odds (computed): Body 6.2 (df 6, fits); **Feet 14.6 (df 3, p ≈ 0.002)**, driven by SPD; Sphere and
Rope fit. Our account's unlevelled 5★ (2,103) also fit (Body 10.0/6, Feet 3.1/3, Rope 3.9/4; SPD 39/364 = 10.7%), but
that inventory is filtered (see below), and SPD boots are the first thing anyone levels, so it understates SPD.

### Substat weights and initial lines
| Quantity | Ours | Measured | Sample | Link | Conf. |
|---|---|---|---|---|---|
| Line weights flat/% 10, EHR/RES/BE 8, CR/CD 6, SPD 4 | as left | normalized frequencies: flat 9.0–10.0, % 9.4–10.5, BE 8.1, EHR 8.6, RES 7.7, CR 6.5, CD 6.2, SPD 4.05 (per 100) | 2,997 relics, 6,742 lines (2023-05-31) | Google copy "Substats" R3–V16 | H |
| same, later | – | "sub-stat weights are now correct" at 25k relics (equals the 5:4:3:2 ratio = 10:8:6:4) | ~25,000 | BV11w411U7AV dynamic text | M |
| Our account's stored relics | – | **does not fit** (chi² 773, df 11: SPD ×1.66, CRIT ×1.4–1.5, flat ×0.7): the user keeps good lines and feeds the rest. Unusable for weights | 2,103 | computed from the 2026-12-05 export | – |
| 4 lines at drop, cavern | 20% | **19.2% (221/1,152)**, CI 17.0–21.6% | 1,152 | Google copy "CN Calyx" A48–D53 | H |
| 4 lines, chests / synthesis | – | 22.5% (9/40) / 34.6% (9/26) | tiny | same | L |
| Community restatement ("3:4 = 4:1") | 20% | 4:1 | none | wywyx 2023-07; sohu 2023-07 | L |

Our account's 421/2,103 = 20.0% fits, but it comes from the same filtered inventory. Keeping a relic depends on its
lines, which favours 4-liners, so this is not an independent check. `SOURCES.FOUR_LINE_CHANCE` should cite the CN count
instead.

## (b) Recommendations
- **FD1 (2.1 per run): keep 2.1 for caverns (M). Widen to a 2.0–2.2 range in sensitivity runs.** The mechanism (2
  guaranteed + ~10% third) is consistent across sources. Only Eq5's exact 2.0 has a real sample. Planar extraction:
  **keep 2.1 but mark it L** (no measured sample since Divergent Universe). Add to FD1: "Eq5 = exactly 2.0 (149 runs);
  Eq6 2.1 = 2 + 10% (孤胆飞客 2023-08, n not stated)". TL plays no part beyond unlocking Eq6.
- **FD2 (set 50/50): keep (M).** There is no counter-evidence, but no published tally either. Change "Why we think so" to
  "assumed by every source; untested in any readable dataset".
- **FD3 (slot uniform): keep (M).** Note that the only readable dataset is not uniform because of how it was
  recorded, and is not evidence either way.
- **MAIN_ODDS: keep, but open a new assumption (FD5) for Feet SPD**: 10% (Fribbels) against 13.9% (CI 11.1–17.2%,
  n = 511, CN 2023-05) and 15% (the same author's estimate). Run SPD-boot decisions at **10% and 14%**. All other slots
  fit within the noise.
- **SUB_WEIGHT: keep (H).** Note in `SOURCES` that the CN sample of 2,997 relics fits and that the account's inventory
  must not be used for this (it is filtered).
- **FOUR_LINE_CHANCE: keep 0.20 (H)** for domain drops. Re-cite: CN 221/1,152 = 19.2% (17.0–21.6%). The account cross-check
  is biased upward.
- Caveat for all of the above: every measured number comes from 2023 (game 1.0–1.3). No source claims rates changed
  later, but nothing re-measures them either.

## (c) In-game tallies that would settle what is open
1. **FD1 / FD2 / FD3 together, without new runs:** in-game Feedback → self-service query → relic acquisition records
   (孤胆飞客: about 6 months of history with set, slot, rarity, source; the menu path in the global client needs
   checking). Count 5★ records per cavern / extraction run (each run's drops share one timestamp), then the set and slot
   split per domain. A few hundred runs would separate 2.0 from 2.1 (±0.03) and test 50/50 (±3 pp at n ≈ 1,000).
2. **Main stats and 4-line rate on fresh drops:** take a Reliquary Archiver export immediately before and after a farming
   session, without feeding in between, and diff the relic UIDs. New UIDs are unfiltered drops. This works: the
   12-04 → 12-05 exports differ by 14 new 5★ pieces. About 500 feet would test SPD 10% vs 14% (SE ≈ 1.4 pp). That is
   a long horizon (about 1/8 of cavern drops are feet), so pool this with item 1 over months.
3. **Planar 5★ per run:** 20+ extraction runs at difficulty V, counting 5★ on the results screen. That gives FD1 for
   planar its first measured value of our own. A third piece in about 1 run in 10 would confirm 2.1.

## Addendum 2026-12-06: the live Tencent sheet, read in a browser

`docs.qq.com/sheet/DYkFxSVFNSGp5YlVv` (孤胆飞客), read tab by tab in the desktop app's browser:
- **遗器主属性 (main stats)**, updated 2024-02-25, 21,157 relics. Feet: HP% 1,375 (27.78%), ATK% 1,502 (30.35%), DEF% 1,457
  (29.44%), **SPD 615 (12.43%)** of 4,949. Body: HP% 20.03, ATK% 20.23, DEF% 19.45, CRIT Rate 9.99, CRIT DMG 10.11, Healing
  9.99, EHR 10.21 (4,977). Sphere: HP% 12.86, ATK% 12.20, DEF% 11.39, element 63.55 (6,252). Rope: HP% 27.28, ATK% 27.67,
  DEF% 24.51, BE 15.04, ERR 5.50 (6,382). Note on the sheet: counts include non-targeted synthesis, so slot totals are not
  comparable (shares within a slot are).
- **副词条 (substats)**, 2024-01-04, 28,883 relics: the sheet's weight table is exactly ours (100 x6, SPD 40, CRIT 60 x2,
  EHR / RES / BE 80), and it states the weights are confirmed ("左侧权重表已可确认符合"); initial lines drawn by weight without
  replacement, upgrades uniform over the 4 lines.
- **遗器本 (caverns)**: Equilibrium 6 averages **2.100** gold relics per run over **2,209 runs** (221 runs with a third gold);
  Equilibrium 5 = 2.000.
- **词条升级 (upgrades)**: 1 CRIT line got 25.4% of 757 upgrades, 2 CRIT lines 46.2% of 429, SPD 27.3% of 355: consistent
  with uniform upgrades.
- Not found on the sheet: a summary of the initial 3- vs 4-line share (the raw rows hold it).

Reddit (old and new) is refused by the built-in browser's safety list; Prydwen's relic-stats guide has values but no rates.
