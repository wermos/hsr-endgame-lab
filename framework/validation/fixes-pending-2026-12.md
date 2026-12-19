# Fixes found by the 2026-12-19 hit pricing (F1, F3, F6-F8, F12 built 2026-12-19; F5 in part)

The hit-by-hit pricing of the recordings (ledgers 216-219; registry `recordings.md`) found these differences between the game and
the sim. On 2026-12-19 the user had only the data-backed one built (Tenacious Resolve counting applied Weaknesses, ledger 220) and
asked for the rest to be written down for later analysis. Later that day (user: "If the datamine and recordings support something then we should make those changes")
the items both the data and the recordings back were built (ledger 221); each built item says so under its heading. Each item: what the game does, the evidence and how strong it is, what it
moves, and what would settle it. "Held-out" / "in-sample" as in AGENTS.md V7: anything built from these is "fitted, not validated"
until another recording agrees.

Reports with the per-hit tables (local, git-ignored): `.work/runs-out/price-hits/{A,B,C,D}/report.md` (A = AS Node 2, B = PF 2028
Node 1, C = MoC 1036 Node 1, D = MoC 1036 Node 3).

## Damage formula and kits

### F1. Sparkle's Skill share leaves out Mem's Friends! Together! (SP-SNAP)
- **BUILT 2026-12-19 (NouSR 978cc2e, ledger 221):** data settles it: Mem's buff writes `CriticalDamageConvert` (`Servant_PlayerBoyServant_30_Ability.json`, `MServant_PlayerBoyServant_30_CritDmgUp`), like Bronya's and Hyacine's (the kernel's `UNCONVERTIBLE_CD_BUFF`); the snapshot is CRIT DMG minus those. Fitted on the MoC 1036 Node 1 recordings.
- **Game:** Archer's hits with Sparkle's Skill and Mem's buff both on are 2.3-2.9% below the sim (8 hits, three recordings, two gear
  sets). Removing Mem's buff (59.25% CRIT DMG) from Sparkle's Skill snapshot (`sparkle.ts` `teammateCDValue`) makes all 19 hits of
  group C match within 1%. J1 attempt 2 matched with Robin instead of Mem (ledger 80), which fits.
- **Data:** Sparkle's Skill reads the caster's `CriticalDamageBase` and writes `CriticalDamageConvert`
  (`Avatar_Advanced_Sparkle_00_Ability.json`). Not read yet: which property Mem's Friends! Together! writes. If it is a Convert-type
  (or otherwise not Base) property, the data settles it.
- **Moves:** every Archer / Rin / Sparkle / RMC result (~2.3% of Archer's damage): MoC 1037 Node 1, PF 2028 Node 2.
- **Settle:** read Mem's buff property in the datamine; in game, Archer's CRIT DMG on Ally Details before / after Sparkle's Skill,
  with and without Mem's buff (test plan).

### F2. Herta (4-star) is 4-7% stronger in the game, like for like
- **Game:** rec-0933: Skill +3.7% (crits), Follow-Up +6%; her Ultimate equals the sim but with 4 Ashblazing stacks in game vs the
  sim's 8, so ~+7% like for like. About +125 ATK would explain the Skill and the Follow-Up ramp; ~2-3% is left on Follow-Up / Ultimate.
- **Evidence:** held-out, one recording. Cause not found.
- **Moves:** ~0.5% of the Herta (4-star) team's damage (PF Node 1, banked).
- **Settle:** Herta's ATK on Ally Details at her first turn (test plan); then a kit re-read.

### F3. Break DMG is dealt at x0.9 (the toughness multiplier)
- **BUILT 2026-12-19 (NouSR bc5c01c, ledger 221):** data: every enemy holds `MonsterAllDamageReduce` (0.1); `OnBeingBreak` adds the broken state (whose creation deals the Break DMG) before removing it, so Break DMG is priced broken, then x0.9. Fitted on rec-2038.
- **Game:** rec-2038: 3,198 = Tribbie's Quantum Break 3,554 x 0.9 (115.5 s); 2,665 vs the engine's 2,961 for The Herta's Pheasant
  Break (812 s). The engine deals Break DMG at x1.0 (its own open IN-GAME CHECK "Break DMG at x1.0").
- **Evidence:** two held-out hits; no data read yet. Design question (an engine-wide formula change): every Break DMG in every mode.
- **Moves:** Break DMG everywhere (small for most teams; more for break-heavy fights).
- **Settle:** the datamine's break damage task (does it carry the not-broken multiplier); more Break DMG popups.

### F4. The phase-2 Judge (MoC 1036 Node 3) takes x10/9 from allies while not broken
- **Game:** rec-2038: 4 hits (The Herta crit, non-crit, final hit; Tribbie's Additional DMG 5,894 vs 5,305); Pheasant hits in the same
  Skill exact; the Judge's other three states (phase 1 broken / not broken, phase 2 broken) exact. The open "10/9 factor" in NouSR's
  in-game checks, now narrowed to this state.
- **Evidence:** held-out; cause not found (a phase-2 trait or state that removes the not-broken x0.9?).
- **Moves:** MoC 1036 (ended); may feed the herta_dhpt n3 anchor gap (sim 13 vs game 11 cycles). Any future stage with that Judge.
- **Settle:** the Judge's phase-2 ability data.

## Pure Fiction mode hits and enemies

### F5. Concordant Truce hits are the sim x1.3135
- **BUILT 2026-12-20 (ledger 224, user):** the rest is attacker level 85 (the stage's): rec-0151's 21 Truce hits are level 85 to the unit, so PF-T2 is settled; the Truce also takes the holder's Safeguard and Entomon Eulogy layers (data).
- **PARTLY BUILT 2026-12-19 (NouSR addffec, ledger 221):** data: the Truce is `ByElationDamage`; Tribbie's Zone (x1.2 with Surging Grit's 0.5) and Yao Guang's Woe's Whisper are unfiltered DMG-taken, now registered as enemy debuffs the Truce reads (Zone explains x1.2 of x1.3135). The rest (x1.0947) would be attacker level 85 instead of 80, data-silent and against I1 A5 (+0.5% at 80 with Woe's Whisper, ~+9% at 85): NOT built, IN-GAME CHECK PF-T2, the user's decision.
- **Game:** rec-0933, both Aha Instants (Punchline 20 on the Surging turn, 19 natural), the same factor. Ratios confirm the Punchline
  factor, the x0.5 turn scale and the broken multiplier, so the gap is a base term. Attacker level 94-95 would give 1.31-1.34;
  Delirium's +50% would give 1.5. Cause not found.
- **Evidence:** held-out. **Moves:** PF scores of every team (Truce damage), mainly Elation / Aha teams.
- **Settle:** the Truce's base and attacker level in the PF period data.

### F6. Book-Smart halves Truce hits on Reading Materials (contradicts BKS3, ledger 186)
- **BUILT 2026-12-19 (NouSR addffec, ledger 221):** data: Book-Smart's AllDamageReduce is unfiltered (`Monster_W5_JK_00_Ability.json`); the Truce takes it (BKS3 settled: yes).
- **Game:** rec-0933 Truce hits on the Reading Materials are half. The sim exempts Truce hits from Book-Smart.
- **Evidence:** held-out. **Settle:** whether Book-Smart's modifier gates Elation / Truce hits (data).

### F7. War Armor's -10% applies to Truce hits, and a Truce attack takes a layer (contradicts WA-T1 / WA-T2)
- **BUILT 2026-12-19 (NouSR addffec, ledger 221):** data: War Armor's AllDamageReduce and its after-attack layer loss are unfiltered (`Monster_W4_Claymore_00_Ability.json`); a Truce attack (its hit chance >= 0.5) takes a layer (WA-T1 / WA-T2 settled: yes).
- **Game:** rec-0933 at 1:43 a Truce attack takes the Warrior from 3/3 to 2/3.
- **Evidence:** held-out, one sample. **Moves:** PF 2028 Node 1 / Node 2 and MoC 1037 Node 2 (War Armor enemies).
- **Settle:** the War Armor modifier's attack-type filter (data).

### F8. War Armor's self-hit is fixed damage
- **BUILT 2026-12-19 (NouSR addffec, ledger 221):** data: the self-hit is `ByBaseDamage`, fixed damage (share x Max HP).
- **Game:** rec-0933: the popups are exactly 10% / 30% of the Warrior's Max HP; the game's hit is 2.22x the sim's (the sim mitigates it
  to x0.45). Same pattern as AS Node 2's Atrophy DMG (ledger 214). The TOTAL DAMAGE counter leaves the self-hit out.
- **Evidence:** held-out; the self-hit's damage type not read in the data. **Moves:** small (enemy HP).
- **Settle:** the self-hit's damage type in the War Armor ability.

## Apocalyptic Shadow Node 2

### F9. With both Arms broken, one Arm takes hits at RES 20% (AS12-B)
- **Game:** rec-0041: one Arm takes x0.8387 = RES 20% with the 24% PEN in Ice, Quantum and Wind hits alike, where the sim prices the
  lent Weakness at RES 0 (AS12). Two readings: the Arm is not lent the Weakness in that state, or a lent Weakness keeps the data RES
  (the reading the statue fix, ledger 215, is indifferent to: 20% - 20% = 0 either way).
- **Evidence:** in-sample for AS12 (from the 12-05 Archer recording) but a state that recording did not show. The sim overprices those
  hits by ~19%, cancelling part of Tenacious Resolve's gain.
- **Settle:** with both Arms broken, are both still shown with the lent Weakness icon (test plan AS12-B).

### F10. The Arms' +10-11% (O6) and Tribbie's Basic on the Guide (O7)
- O6 stays +10-11% after the Tenacious Resolve fix; O7 was not re-priced (no Basic with both Arms up in the trace). In-sample.

### F11. The late first break is a toughness gap
- With the Tenacious Resolve fix the first break is still the breach at counter 0 (261.3 AV, toughness 614 / 2400 just before), where
  the game breaks at counter 65-77% left. Per-hit damage explains about a third of the Node 2 score gap; the rest is toughness
  (who breaks what, Anaxa's implants with Tribbie: memory note on toughness interplay).

## Line-up and play

### F12. Lushaka, the Sunken Seas' +12% ATK follows the line-up's first slot
- **BUILT 2026-12-19 (main, ledger 221):** Starward setting axis `lead=<member>` for teams with a 2-piece Lushaka wearer (`player-picks.ts` `leadCandidates`: the default first member plus every non-wearer); `--no-lead-search` turns it off. Not run yet (Starward not rerun). Anchor orders checked from frames: rec-0933 and rec-0023 match their scenarios; J3's order unread (video on the external SSD).
- **Game:** rec-2038: Anaxa was slot 1, so Dan Heng PT's Lushaka gave him +12% ATK (Ally Details: The Herta ATK 5,349). The engine
  already gives it to `members[0]`; the repo and J3 scenarios list The Herta first (her hits +2.5-3%, Anaxa -5% on that order).
- **Who wears it (export 2026-12-13):** Dan Heng PT, Sunday, Ruan Mei (2 pieces each).
- **What to build:** not an engine fix: the line-up order is a setting. Anchor scenarios should use the recording's order; Starward
  could search the order (or put the main damage dealer first) for teams with a Lushaka wearer. A recommendation needs the benefit
  check (AGENTS.md V3).

### F13. The Herta's Enhanced Skill bounces: 7 on three enemies in game vs 6 in the sim (rec-2038; the Judge in the middle in game,
first in the sim's standing order). Enemy order on the field.

### F14. The Envoy's break number reads as Tribbie's Quantum (3,198), against the "Ice break / Frozen" reading behind the Ice fix
(rec-2038). Open; re-read the frames.

### F15. Pheasants at 670 s (rec-2038): +7.3% vs the sim's broken Pheasant (+19.2% vs not broken); their state was not read.

## Decode corrections already recorded (ledgers 216-219)
- rec-0824's six-digit crits had one inserted digit (130,041 = 13,041; Rin's Ultimate ratio 3.000 = the kit's 600% / 200%, not 3.334).
- Ledger 205: the TOTAL DAMAGE counter leaves out War Armor's self-hit; the lavender 2,280 / 5,436 popups are Tribbie's Additional DMG.
- rec-0041: 335,281 is Little Ica, 203,149 Anaxa's Ultimate, 60,094 Hyacine's Basic + Tribbie's Zone.
