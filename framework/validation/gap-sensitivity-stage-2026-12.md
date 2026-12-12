# Gap sensitivity, stage and kit side (2026-12-09, job gap-measure-stage)

> **Dated record (brought into main 2026-12-13, ledger 169).** Measured on NouSR f0b5343 + the branch `gap-measure-stage`
> (4f65d97 / 8a8e95a: the opt-in `NOUSR_TECHNIQUE_DAMAGE=1` switch), which was **not merged**: `gap-stage/brackets.mjs` still runs
> every variant except `tech`, which needs that switch. Acted on since: enemy CC on allies (the Decaying Shadow's Imprisonment,
> ledger 162). Still open as of 2026-12-13: AS n3 Silver Knight (#4), AS n2 Guide's Fragrance of Death (#7), missing enemy turns /
> SPD (#3), Technique damage (#8), enemy heals (#9). The numbers are the 2026-12-09 engine's.

How far the stage- and kit-side gaps of `.work/reports/unmodelled-inventory.md` (top-10 #1, #3, #4, #7, #8, #9) can move the
numbers Starward decides on. **Measured, not fixed:** every bracket is a throwaway copy of NouSR's stage files read through
`NOUSR_STAGE_DIR`, or the opt-in `NOUSR_TECHNIQUE_DAMAGE=1` switch (NouSR `gap-measure-stage` 4f65d97,
`src/battle/techniqueDamage.ts`). Default results do not change; NouSR suite 3,440 passed / 9 skipped.

- Driver: `framework/validation/gap-stage/brackets.mjs` (the game-data values and their sources are in its comments).
  Re-run: `node framework/validation/gap-stage/brackets.mjs [--only <variant>]`; table: `--report <results.json>`.
- Raw numbers: `framework/validation/gap-stage/results-2026-12-09.json` (every team x node of each variant, the anchors, P46).
- Engine: NouSR f0b5343 + 4f65d97 (the switch only); current builds, newest export; Starward `--no-optimize --no-cache`
  (the 2026-12-09 runs' setup). The base variant reproduces `framework/optimizer/runs/starward-*-2026-12-09` exactly.
- Scope per run: all of Starward's candidate teams x the three nodes of moc-1036-12, pf-2028-4 and as-3023-4; the 13 anchors;
  MoC 1036 Node 1 plan P46 (`archer-lc-moc12-node1`, archer_rmc_p46).
- Error bars (`framework/optimizer/objective.ts`): MoC Elation n2 [-2, 0], The Herta + DHPT n3 [-1, +2], Phainon n3 [-2, +1],
  others [-1, +1] cycles; PF Elation n1 [-11.5%, +18%], others +-5%; AS n1 +-5%, n2 +-10%, n3 +-5% (unanchored).
- Plans of record these are measured against: MoC = P46 (0) + Node 2 (1, done in game) + Node 3 (10, done in game) = 11; PF
  herta_dhpt / archer_robin / elation 102,540; AS elation_emc / herta_anaxa / phainon_dhpt_sunday_sparkle 10,424.

## Ranked by decision impact

| Rank | Item | Bracket | Largest EV change on a roster pick | vs bar | Roster pick per mode | Anchors |
|---|---|---|---|---|---|---|
| 1 | **#1 Enemy CC on allies** (MoC) | `cc`: action delay + one lost turn per CC (data chances, aggro EV); `cc-delay`: delay only | Starward best MoC roster 14 -> **19** (`cc`; herta_dhpt n3 9 -> 14) / 15 (`cc-delay`). The Herta teams +2..+7 per node or not cleared | `cc` far outside (+5 vs [-1, +2]); `cc-delay` inside | MoC: same teams (archer_fuxuan / elation / herta_dhpt); P46 0 in every variant; Phainon n3 unchanged (8). PF untouched | `cc` **contradicts recordings** (herta_dhpt n3 not cleared vs game 11; Archer showcase wave 1 141 vs 134 AV, tol 5). `cc-delay` **improves** them: herta-dhpt wave-1 cycle KNOWN-FAIL -> FIXED (4 = 4), Archer 6-cost showcase clear -> PROMOTE |
| 2 | **#4 AS n3 Silver Knight** | `as3`: unselectable from Strength of Honor to its next turn; `as3-high`: + Shield Taunt (half damage) + Undeniable Fate with 4 Wreath | Phainon n3 **3,407 unchanged** in both (kill at 592 AV comes before the phase-2 Strength of Honor). Same team with the scenario's default buff (661 AV): 3,339 -> 3,145 (`as3`, -5.8%) / ~3,097 (`as3-high`, -7.2%) | Starward pick inside; default-buff play outside +-5% | AS: unchanged (10,424). herta_anaxa, archer_fuxuan, archer_hyacine, herta_herta n3 not cleared under `as3-high`: the alternatives get worse, not Phainon | no AS n3 anchor |
| 3 | **#7 AS n2 Guide Fragrance of Death** | `as2`: Guide SPD x1.2, both Long Arms use Skill02 (blast + 8% Max HP Atrophy) all fight | herta_anaxa n2 3,211 -> 3,064 (-4.6%); roster 10,424 -> 10,277 | inside +-10% | AS: unchanged; runner-up drops by the same 147. Phainon n2 2,828 -> not cleared (not in the roster); elation_emc n2 not cleared -> 3,514 | AS n2 anchor -7.6% -> -5.3% (closer) |
| 4 | **#3 Missing enemy turns / SPD** (MoC n1 / n2, PF) | `spd`: Rebel Get Hyped, Eagle Stormride, Seed Germ advance, Yabuli SPD as average SPD; `spd-high`: x1.5-2 | `spd`: roster 14 unchanged, cells -2..+1. `spd-high`: roster 14 -> 13 (Elation n2 2 -> 1); herta_dhpt n1, archer_fuxuan n2 not cleared | inside (EV); high reading +-1 on the pick | MoC unchanged; PF unchanged (Elation clears PF n2 wave 1 at 31 AV, before even a 240-SPD Philosopher acts); P46 unchanged | no anchor moves (`spd`); Elation MoC n2 still sim 3 vs game 2 |
| 5 | **#8 Technique damage** | Archer 200% (wave 1), Phainon 200% (every wave it reaches), Sparxie 50% (wave 1), all at once | MoC: Phainon n2 15 -> 14 only. PF best roster 102,540 -> 102,380 (archer_robin n2 36,800 -> 36,640: EV noise, slower with more damage). AS: elation n2 +46, archer_hyacine n2 +34; Phainon n1 2,249 -> not cleared (1,930) | inside | none (an upper bound: in game only the opener's attack Technique lands) | none move |
| 6 | **#9 Enemy heals** (MoC) | Yabuli HP x1.10 (Germ heals), Eclipse Wolftroopers HP x1.2 (Moon Rage Gnaw) | herta teams +1..+2 cycles (herta_herta n2 15 -> 17); roster pick cells unchanged | inside | none | none move |
| - | #1 + #3 together | `cc+spd` | roster 14 -> 19; best becomes archer_hyacine / elation / herta_dhpt 19 (4+1+14), tied with archer_fuxuan (1 downed) | outside | MoC: Archer sustain flips inside a tie; plan of record unaffected | as `cc` |

**What could flip a decision**
- **None of the six flips a roster pick or the plan of record in any bracket.** P46 stays 0 Cycles Used in all 11 variants
  (`cc` / `cc+spd` move its waves 134.5 / 234.8 -> 142.1 / 242.4 AV, still cycle 1). MoC Nodes 2 and 3 are done in game.
- **MoC: enemy CC is the one gap large enough to matter at the next reset.** The full lost-turn reading takes Starward's
  best MoC roster from 14 to 19 cycles (7 over the full-star budget of 12) and leaves several The Herta teams uncleared; the
  delay-only reading is +1 and fits the recordings better than today's default. So whether CC costs a turn decides whether
  The Herta teams are viable MoC picks. The CC-immune / dispel teams (below) would gain value then; the `cc` bracket does not
  model their protection, so it overstates herta_dhpt / phainon / archer_fuxuan / elation_emc.
- **AS n3: the Phainon pick holds** under both readings (the next best n3 teams score 2,838 or less), but its 3,407 rests on
  killing the Knight within ~69 AV (less than one Knight turn, SPD 138.6 = 72 AV) before its phase-2 Strength of Honor. With
  the scenario's default buff the kill lands after it and the bracket costs 194-242 points, beyond the nominal +-5% bar.
  The inventory's "144 AV kill" is stale: Phainon kills at 592 AV (Land of Fertility) to 661 AV (default buff).
- **AS n2:** under the FoD bracket elation_emc would score 3,514 on n2 (more than herta_anaxa's 3,064); it does not flip the
  roster only because Elation is needed on n1 (3,806).

## Per item

### 1. Enemy crowd control on allies (MoC n1, n2, n3; PF n1 wave 2)

Patched attacks (`ally_delay` per hit, EV over aggro; "lose a turn" = one more full gauge of delay, as close as the engine's
`ally_delay` can say; buff durations do not tick for the lost turn here):
- Decaying Shadow (n1) Imprisonment (MCommon_Confine: DisableAction 1 turn, ModifyActionDelay 50%), 20% per attack: single hits
  0.2 x 1.5; its 9-hit bounce 1 - 0.8^(9/4) = 0.395 x 1.5. Delay only: 0.1 / 0.2.
- Hoolay (n1) Lupine Chase: Terror Grip -> Terrified (MCommon_Fear) at the target's second turn unless it attacks Hoolay: one
  lost turn, never broken (upper bound). The Skill Point loss (MCommon_FearPre MDF_LoseSP) is **not** run.
- Aurumaton Spectral Envoy (n3, PF n1 wave 2) Reverberation 70% (single) / 35% (all), Strong Reverberation on the next attack
  (MCommon_Shake: DisableAction, MDF_ActionDelayRatio 0.7): 0.7 x 1.7 / 0.35 x 1.7. Delay only: 0.49 / 0.245. PF unchanged:
  the PF Envoy's pattern has only skill01.
- Yabuli's Seed Germs and Yabuli (n2) Fallen God's Decay -> Departed (Phantom Illusion) at 3 stacks for 2 turns: 2/3 of a turn
  per hit (upper bound; no delay part).

| Team x node (MoC, game Cycles Used) | base | cc | cc-delay |
|---|---|---|---|
| herta_dhpt n1 / n2 / n3 | 10 / 14 / 9 | 12 / 21 / 14 | 12 / 14 / 10 |
| herta_anaxa n1 / n2 / n3 | 10 / 13 / 13 | 12 / 18 / not cleared | 10 / 13 / 13 |
| herta_herta_dhpt n1 / n2 / n3 | 13 / 14 / 11 | not cleared / 19 / not cleared | 13 / 14 / not cleared |
| archer_fuxuan n1 / n2 | 3 / 7 | 3 / not cleared | 3 / 7 |
| archer_hyacine n1 / n2 / n3 | 4 / 9 / 9 | 4 / 11 / 11 | 4 / 9 / not cleared |
| phainon n1 / n2 / n3 | 5 / 15 / 8 | 5 / 14 / 8 | 5 / 15 / 8 |
| elation n1 / n2 / n3 | 1 / 2 / 1 | 1 / 2 / 1 (AV +48 / -44 / 0) | 1 / 2 / 1 |
| Best roster | 14 (3+2+9) | 19 (3+2+14) | 15 (3+2+10) |

Elation barely moves (it clears before most CC lands). Some cells get faster under CC (Elation n2 394 -> 350 AV, Phainon n2
15 -> 14): EV effects of moved turns, not a real benefit. The two "not cleared" cells under `cc-delay` (archer_hyacine n3,
herta_herta_dhpt n3) where `cc` clears are the same kind of threshold effect.

**CC immunity and dispels in the candidate teams** (kit texts; none is modelled against these brackets):
Khaslana (Phainon transformed) is immune to CC; Robin is immune during Concerto (herself); SW LV.999 is immune in Godmode
(herself); EMC's Skill dispels CC from one ally; Dan Heng PT's Souldragon dispels 1 debuff from all allies (herta_dhpt,
herta_herta_dhpt, phainon); Mem's Enhanced Basic ATK dispels CC on Mem; Fu Xuan's Matrix resists one CC (Recalled; no kit text
dumped). If CC costs whole turns, DHPT, Fu Xuan and EMC teams gain against the other sustains.

### 2. Missing enemy turns and SPD (MoC n1 / n2, PF n2)

- DR3 (the Decaying Shadow's opening extra action) **is already in the stage data** (`extra_turns { skill01: 1 }`): DR3 looks
  stale in the inventory.
- Rocking Rebel's Get Hyped! (+50% SPD to allies for 1 turn, Skill05[0] / Skill05[4]): Decaying Shadow x1.11 (high x1.5).
  After an Aha Instant the Rebel is in Frenzied Rendition and Get Hyped! damages its own side (pessimistic for the sim; not
  bracketed).
- Meteoric Eagle's Stormride (an extra action, not in the decoded pattern), every other Eagle turn: the MoC n2 Moonlit Pegasus /
  Noontide Gryphon and the PF n2 Furiae Philosopher x1.4 (high x2).
- Yabuli's 8% Seed Germ advance per attack on Yabuli: Germ x1.5 (high x2); Yabuli's +50% SPD while the second barrier stands:
  x1.25 (high x1.5).

The stage `spd` field reaches the engine (checked: `stage.ts` reads it into the profile). PF is unchanged because Elation
clears PF n2 wave 1 at 31 AV, before even a 240-SPD Philosopher (41.7 AV) acts; P46's ally turns are identical because enemy
turns without CC do not move its fixed play.

`spd`: best roster 14 unchanged; cells move -2..+1 (herta_dhpt n2 14 -> 12, herta_herta n2 15 -> 16). `spd-high`: best roster
13 (Elation n2 2 -> 1, n1 1 -> 0); herta_dhpt n1, archer_fuxuan n2 and herta_herta_dhpt n1 not cleared (downed).

### 3. AS n3 Silver Knight (inventory #4)

Phase 2 opens with Strength of Honor (skill09: "Enters an unselectable state. In the next turn, use Undeniable Fate"):
`as3` gives the Knight 99% damage reduction from skill09 to its next turn (the stage parser caps reductions below 1); `as3-high`
adds the Shield's Taunt as half the team's damage missing (Shield's Summon to Soul Regained) and Undeniable Fate at 4 Wreath
stacks (3.2 x 5). Per-position Weaknesses are not bracketed (the data's position mapping is not decoded).

| AS n3 | base | as3 | as3-high |
|---|---|---|---|
| phainon_dhpt_sunday_sparkle (Starward: Land of Fertility, bondmate Phainon) | 3,407 (592 AV) | 3,407 | 3,407 |
| same team, the scenario's default buff | 3,339 (661 AV) | ~3,145 (855 AV) | ~3,097 (903 AV) |
| herta_dhpt | 2,918 | 2,838 | 2,788 |
| archer_fuxuan | 2,644 | 2,603 | not cleared (1,157) |
| herta_anaxa | 2,505 | 2,505 | not cleared (1,045) |
| archer_hyacine | 2,254 (1 down) | 2,118 | not cleared (1,108) |

### 4. AS n2 Guide Fragrance of Death (inventory #7)

Guide SPD x1.2 over the fight (FoD +SPD per turn, Skill05[0]); both Long Arms use Skill02 (blast 300% + Atrophy 8% Max HP) as
their only attack (upper bound: FoD all fight). The fatal Skill06 and the Arm restore are not bracketed (no decoded trigger).

elation 3,452 -> 3,506; elation_emc not cleared -> 3,514; **herta_anaxa 3,211 -> 3,064** (the roster's n2 team); archer_hyacine
3,234 -> 3,240; herta_herta 2,724 -> 2,816; phainon 2,828 -> not cleared (1 down). The AS n2 anchor (Archer / Rin / Hyacine)
moves from -7.6% to -5.3%.

### 5. Technique damage (inventory #8)

`NOUSR_TECHNIQUE_DAMAGE=1` adds every listed attack Technique at once (an upper bound: in game only the opener's lands; the
kits already apply every Technique's side effect, e.g. Phainon's 25 Energy and Sparxie's 2 SP, as if each was used [FYI]).
Priced on the Basic ATK request, no Toughness. MoC: only Phainon n2 15 -> 14 (Archer's 200% adds ~85k on three wave-1
enemies, no turn moves). PF: Archer cells move both ways by up to +-2,700 points (not cleared either way); the best roster
-160 (archer_robin n2). AS: elation n2 +46, archer_hyacine n2 +34, Phainon n1 2,249 -> not cleared (unexplained threshold
effect on a node Phainon does not play; open below). No roster changes.

### 6. Enemy heals (inventory #9)

Yabuli's Germs heal it 2% Max HP about every other Germ turn (~5 heals in a clear): HP x1.10; Eclipse Wolftroopers' Gnaw in Moon
Rage: HP x1.2. herta_anaxa n1 10 -> 11, herta_herta n2 15 -> 17, herta_herta_dhpt n2 14 -> 15, herta_dhpt n2 AV +63; Elation
unchanged; no roster change.

## Unverified

- "Lose a turn" written as one more full gauge of delay; the game skips the turn but ticks buffs and DoTs (not run).
- CC on the aggro-EV target only; a fixed worst case (CC always on the carry) was **not** run.
- CC chances read as "always within the window" (Strong Reverberation's follow-up, Phantom Illusion every 3rd hit): upper
  bounds. Hoolay's SP loss not run.
- SPD factors are averages of turn-gated effects (Get Hyped 1 turn, Stormride every other turn, Germ advance per team attack):
  estimates from the data's values, not decoded schedules.
- AS n3: the unselectable window ends at the Knight's next turn (skill10 + skill16); per-position Weaknesses and Taunt
  targeting are not data-decoded.
- AS n2: FoD all fight is an upper bound; the fatal Skill06 / Arm restore not bracketed.
- Technique damage: one Basic-request price, no Toughness damage and no break, every Technique at once.

## Open questions

- [Design · big] Enemy CC: model it as delay only (fits the recordings better: fixes the herta-dhpt wave-1 KNOWN-FAIL and the
  Archer 6-cost showcase clear) or with the lost turn (contradicted by herta_dhpt n3 = 11 and the Archer showcase wave-1 AV)?
  Recommendation: build the delay part first, then the lost turn with the CC immunity / dispels, and check each against the
  anchors before a reset that fields The Herta teams on MoC.
- [Design · small] AS n3: add Strength of Honor's unselectable window (`as3` reading) to the stage data; it changes no current
  pick but prices slower teams 2-6% lower. Recommendation: yes, after an in-game look at when the Knight uses it.
- [FYI] DR3 already modelled (`extra_turns`); the inventory's "144 AV" AS n3 kill is stale (592-661 AV).
- [FYI] Phainon AS n1 with Technique damage goes from 2,249 to not cleared: a threshold effect not traced (no decision use).
- [FYI] `nousr run --log <team>:<n>` accepts n <= 5 only, so 7-enemy PF stages cannot print an action log.
