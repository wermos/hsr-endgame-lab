# Assumptions register

Everything the system assumes but hasn't verified. **Impact** says how much a wrong guess could change an answer.
Close an entry by moving it to the ledger with its evidence.

| # | Area | Assumption | Why we think so | Impact | How to check |
|---|---|---|---|---|---|
| A1 | Relic Recon | A box's slot is uniform over the 6 slots | The notice doesn't say; normal drops differ for cavern/planar | Medium: changes which slots fill | Open ~20 boxes, count the slots |
| A2 | Relic Recon | Main stat and initial-line odds = normal drops (Fribbels estTbp) | No info on a bias toward the target character | Medium: a bias would make Recon better for everyone | Compare the first boxes' lines to the odds |
| A3 | Relic Recon | Guarantee Box not modelled | Its count is unknown | Low: only makes every option better | — |
| A4 | Relic scoring | Damage = Fribbels' default combo for the character | No team sim yet for most characters | Medium for relic choices | Replace with NouSR runs as kits land |
| A5 | Relic scoring | SPD valued only as a constraint (≥ current) | No timeline for most teams yet | High for the Elation team | Team sims |
| A6 | Phainon | Buff durations count down on Khaslana's extra turns | Not visible in the footage | Medium | Screenshot buff turns before/after a Khaslana turn |
| A7 | Phainon | ~~Extra turns are evenly spaced within the countdown~~ Replaced 2026-12-06 by the decoded ability config (ledger 61): the first at once, then every 1/7, the final hit at 7/7; the open part is PH-A | Wiki wording "each 1/8 of the duration" | Low–medium | ✅ first extra turn immediate (ledger 90); 1/7 spacing from the config (ledger 61), not separable on video |
| A8 | All sims | Enemies are the generic MoC profile, not the real stage | NouSR default | Medium for absolute numbers; low for comparisons | Use datamined stage enemies for validation runs |

### Sparkle (buffed, 1306 v1): kit `tools/nousr/src/kits/sparkle.ts`
Independent review 2026-12-04: all numbers, traces and E0–E5 match the game text. One defect was fixed (the Skill's
CRIT DMG snapshot included her own self-boost; now excluded, with a regression test).

| # | Assumption (Fribbels' or most literal reading) | Impact |
|---|---|---|
| S1 | Nocturne's +10% RES PEN reaches only the Skill-boost holder | Low–medium |
| S2 | Skill CRIT DMG is a snapshot at cast time (self-target: live conversion, as Fribbels) | Medium |
| S3 | Skill (2 turns) / Cipher (3 turns) count down on the holder's own turn ends; the cast turn doesn't count | Medium |
| S4 | Figment counts on Sparkle's turns; a new stack refreshes all; a 2-SP spend gives 2 stacks | Medium |
| S5 | Almanac +1 energy once per consumption (not per SP); her energy bonuses scale with ERR | Low |
| S6 | Artificial Flower: SP counted per character between turn starts; at most one free Skill banked (free Skill seen in game twice, ledger 19) | Low |
| S7 | Ultimate overflow SP paid out at any ally character's turn end, never expires | Medium (Archer team SP loop) |
| S8 | Cipher reaches every ally character incl. herself, not memosprites | Low |

### Archer (1015), Rin Tohsaka (1508), The Finale of a Lie, Tengoku@Livestream
Independent review 2026-12-04: no wrong numbers, caps, durations, energy, SP or Eidolon gating. One stale test was
fixed. The engine turn loop (`continuesTurn`) is correct and leaves other kits unchanged. **P5 in the ledger tests
AR1–AR3 directly.**

| # | Assumption | Impact |
|---|---|---|
| AR1 | ✅ settled (ledger 19): Rin's Enhanced Skill gives 3 Gem per SP converted (2 from the Skill + 1 from the Talent) | — |
| AR2 | ❌→fixed (ledger 19): Rin's "SP ≤ 3" Joint check reads SP right after the Skill's cost, before Archer E1's +2 | — |
| AR3 | The Joint ATK counts as a teammate attack (Archer's Talent FUA follows it) and as one of Archer's FUAs for Finale; Gem Magecraft CRIT DMG for its +4 SP goes to Rin | Low–medium |
| AR4 | Skill stacks 0/1/2/2/2 within one Circuit Connection | Medium (well-supported by the text) |
| AR5 | "SP insufficient" is checked after the Skill and everything it sets off, before the Ultimate window | Medium |
| AR6 | A gain at the SP cap gives no Guardian / Gem Magecraft / Gem | Low–medium |
| AR7 | Tengoku counts SP consumed by anyone during one turn; Archer's multi-Skill turn is one turn | Medium |
| AR8 | Finale's "every 4 follow-ups" counter resets at each grant | Low |
| AR9 | Archer's Circuit Connection ends at `OnWaveMonster` (stage waves; creator videos, ledger 100 E2). A Pure Fiction respawn is not a wave: it is the stage battle event's `SummonMonster` (BattleEventConfig 31001, `BattleEventAbility_SummonMonsterInfinite_Insert`), so the chain survives it (data, review-triage-2026-12-08 N1F-R5) | Low (data-supported) |

### Robin (1309) + Flowing Nightglow, Sprightly Vonwacq, Wind-Soaring Valorous, Into the Unreachable Veil, If Time Were a Flower
Independent review 2026-12-04: Robin and four modules match the game text. One defect was fixed: Flowing Nightglow's
Cadenza "+24% DMG to all allies" missed the wearer's own hits (Fribbels splits it into teammate effects only). Robin's
kit now injects it on herself, with a real-kernel regression test. Robin's Concerto Additional DMG was under-priced by
about 16–24% before the fix.

| # | Assumption | Impact |
|---|---|---|
| RB1 | Concerto ATK follows her live ATK (not a snapshot at the Ultimate) | Low–medium |
| RB2 | "All teammates take action" (Ult) advances characters only, not memosprites/summons | Low |
| RB3 | She takes a regular turn right after the Concerto countdown; Skill duration counts at her turn starts | Medium |
| RB4 | Talent energy (2) also from her own attacks, once per attacking action, scaled by ERR | Low |
| RB5 | Concerto Additional DMG once per action (a Joint ATK is one), on the primary target if it was hit | Low |
| RB6 | Into the Unreachable Veil: "consumed 140+ Energy" = the wearer's max energy (✅ +1 SP on The Herta's Ultimate, ledger 21); 3 turns are the wearer's | Low |
| RB7 | If Time Were a Flower: energy amounts scaled by ERR; Presage 2 turns are the wearer's | Low–medium |
| RB8 | Sprightly Vonwacq's 120 SPD check uses out-of-combat SPD | Low |
| RB9 | E2's +16% SPD to members only (not memosprites); not relevant at E1 | — |
| RB10 | Flowing Nightglow worn by someone other than Robin still misses the wearer's +24% (modules can't inject buffs) | Low for this account |

### Elation core (`tools/nousr/src/battle/elation.ts`, `docs/elation.md`) + Sparxie, Mushy Shroomy's Adventures, Ever-Glorious Magical Girl
Independent review 2026-12-04: no definite errors; every Sparxie number matches the game data and Fribbels. One fix:
Aha now refills Punchline after **every** action, extra turns included (game text "After Aha takes action, gains…").
Non-Elation teams are unaffected. **Several core constants come from the wiki or community, not game text** (marked W).

| # | Assumption | Source | Impact |
|---|---|---|---|
| EL1 | ✅ consistent (ledger 25): Aha SPD = 80 + SPD₁/5 + SPD₂/10 + SPD₃/20 + SPD₄/40 (fandom wiki); Aha acted between Pearl (161) and Sparxie (146) as predicted (149.4) | W | Low |
| EL2 | +1 Punchline per Elation character at battle start and after every Aha action | W (amount) | Medium |
| EL3 | 20 Certified Banger at battle start, lasting 2 turns counted at the holder's turn ends | W (amount) + assumption | Medium |
| EL4 | Aha joins the order with a full gauge at the first Punchline; keeps its gauge while off the bar | Assumption | Medium |
| EL5 | During a natural Instant the live pool counts (it can grow); Ults/extra turns queue until after it | W | Medium |
| EL6 | Elation DMG = 7535.107 × multiple × (1+Elation) × (1+Merrymaking) × (1 + 5P/(P+240)) × crit × DEF/RES…; DMG Boost doesn't apply | Fribbels + W (text: only "not affected by DMG Boost") | High (all Elation damage) |
| EL7 | Elation Skill participants act in Participant ID order (`ElationSkill` PriorityValue, `elation.ts` `PARTICIPANT_ID`; ties and unlisted characters keep lineup order) | Settled: data + recording (ledger 27) | Low |
| SX1 | ✅ settled (ledger 30): Sparxie's gifts, pool of 28 with 3 Straight Fire, pity on the 7th draw carried across livestreams: 8 of 48 seen, six exactly at pity | Game | Low |
| SX2 | Thrill is spent before team SP; the Skill's own Engagement Farming is inside its 1 SP and the cap of 20; Ultimate Punchline gained before its damage | Assumption | Medium |
| SX3 | E2's extra turn allows Ultimates in the engine (game text: "no Ultimate can be used") | Engine limitation; irrelevant at E0 | — |
| MG1 | Ever-Glorious Magical Girl "accumulated Punchline" counts from battle start; stacks are the floor of an expected value | Assumption | Low–medium |
| MS1 | Mushy's debuff: the Elation Skill that applies it already benefits; 2 turns counted on enemies' turns | Assumption | Low |

### Phainon (1408) + Thus Burns the Dawn, Wavestrider Captain, Arcadia of Woven Dreams, A Grounded Ascent
Independent review 2026-12-04: damage maths sound (every in-game number in the recording is a multiple of one per-100%-ATK
value — ledger row 10). Fixed: Scourge capped at 7; a test registered modules twice. Verified in game: no Coreflame while
transformed (row 9), Blazing Sun persists through extra turns (row 11).

| # | Assumption | Impact |
|---|---|---|
| PH1 | ✅ settled (ledger 18, 24): buff durations clocked on Phainon are frozen through Khaslana's transformation (start, extra turns, end) | — |
| PH2 | The 8th extra turn is only the final hit (Khaslana acts on 7). Decoded 2026-12-06 (ledger 61): battle events 0-6 insert an action for Phainon, event 7 only the final hit | Medium |
| PH3 | Team-wide ally abilities (Sparkle Ult, DHPT shields, each Souldragon action) count as "targeting" him (Coreflame, Wavestrider Help); inferred from buffs/shields/heals/energy | Medium |
| PH4 | ✅ settled (ledger 17): an enemy ability on him gives +1 Coreflame (stage mechanic damage gives none); modelled as min(1, expected hits on him) | Low |
| PH4b | Does an enemy **AoE** attack (or an enemy counter) give Phainon Coreflame? Seen once: the Winged Serpent's AoE counter gave none (ledger 17). Model: +1 for any enemy attack reaching him (may overcount on AoE-heavy stages) | Medium for Phainon on real stages |
| PH5 | Leftover Scourge is kept between transformations; Technique's 2 carry into the first | Medium |
| PH6 | Soulscorch: "take action" = 100% advance; 1 stack per enemy turn; Counter × (1 + 0.2 × stacks) incl. the Edict's own stack | Medium (3–5 enemies) |
| PH7 | Bide in Flames "once per turn" counted per anyone's turn | Low |
| PH8 | A Grounded Ascent energy scaled by ERR; a new Hymn stack renews duration | Low |
| PH9 | Ruinous Irontomb's "all enemies have Physical Weakness" doesn't lower RES in pricing (only matters if a scenario's enemies aren't weak to Physical; ours are "all") | ~20% of Khaslana's damage in such scenarios |
| PH10 | "Khaslana under action advance → the countdown is advanced instead" not modelled (nothing advances him in these teams) | — |
| PH-A | ✅ settled (ledger 90: 4 of 4 transformations, the first extra turn immediate; 1/7 vs 1/8 not separable on video, the config decode stands). **Khaslana's first extra turn comes at once after the Ultimate, then one every 1/7 of the countdown; the final hit at the full countdown** (161 AV at E1). Decoded 2026-12-06 (ledger 61): `SetActionDelay NormalizedValue = BE_Index / max(1, BE_Count - 1)` for the 8 battle events (the hash in it is the function name "max"). Before: 1/8 steps starting 1/8 in (~20 AV at E1 for the enemies before his first turn). The alternative kept for the check: 1/8 spacing (the final hit 7/8 in, ~141 AV). Check: in a Phainon recording, does any enemy act between the Ultimate's animation and Khaslana's first extra turn (expected: none), and how many enemy turns fall between consecutive Khaslana turns and between the 7th and the final hit (equal gaps of ~23 AV at E1; 1/8 spacing would leave one slot less before the final hit) | Medium (MoC / AS clear times: enemies act ~20 AV less before his first turn; the Phainon AS runs are timing-sensitive) |
| PH-B | ✅ settled (ledger 90: gauges frozen, order kept; exception: the Souldragon keeps acting when Phainon is its Bondmate, ledger 93 / PH-D). **Teammates' action gauges are frozen while they depart** (suspended with their gauges, `Timeline.suspend`); the data read does not settle it (FiniteHSR lets time pass for them). Check: note a teammate's action-bar position before the Ultimate and right after the final hit (same position = frozen) | Low–medium (with a 161 AV transformation it moves each teammate by at most one turn) |

### Silver Wolf LV.999 (1506) + Welcome to the Cosmic City, Punklorde Stage Zero
Independent review 2026-12-04: all multipliers, params and Eidolons match; no double counting. Fixed: the Ultimate now
spends 60 Hidden MMR (data: SPNeed 60, "costs 60 energy"; was free); the Technique's box is Funky Munch Bean (3
Punchline, no SP); E6 Merrymake only in Godmode. Effect on the Elation team: about −5%.

| # | Assumption | Impact |
|---|---|---|
| SW1 | ✅ settled (ledger 26): the Ultimate spends 60 Hidden MMR (net −15 in the current MoC with Secret Level Maxed +20, Welcome to the Cosmic City S1 +20, period +5) | — |
| SW2 | ✅ settled (ledger 29): Punchline gains become Hidden MMR, including the Archetype's +60, which stays after the Punchline is removed | — |
| SW3 | **Settled by the config (ledger 73) and modelled** (`LootBoxDraw`): a weighted draw on persistent weights (Kaboom by SP, Bean by Hidden MMR, the last item x0.01, others reset to 1); the Technique box is always a Bean. Open: the battle's first roll (weights start at 0), read as a Sword: 1 Sword (I1) and 1 probable Bean (K3, 1:07.6, +3 Punchline at 1:08.6; uncertain reading) seen, so maybe a uniform draw | Low |
| SW4 | ~~Enhanced Basic's "+15% per 60 Hidden MMR" covers only bounces + Final Hit (Fribbels)~~ **Corrected 2026-12-08 (KC3, ledger 98 / 102):** the factor is on EVERY hit she deals during the Enhanced Basic ATK: the 3 boxes and hits other kits deal as her (Yao Guang's Great Boon; Pearl's proc from the config only), not True DMG (the Sword is 20% of the factored box). Config `_M_SilverWolf999_00_IsDuringSkill11` (`Skill11_Entry` -> end of `Skill11_End_Phase02`) `OnBeforeHitAll` -> `Attacker_BaseDamageMultiRatio`. In game box = 0.900 x the Final Hit; Great Boon x1.3. NouSR `Battle.scaleActionDamage` (2937c16). Open: Pearl's proc during it (config only), Break DMG during it, the members' common x1.09 (review SW4-R4) | ✅ boxes / Great Boon; Pearl proc, Break open |
| SW5 | Her own SP count for the Zone; a new Ultimate resets box chance to 100%; the Enhanced Basic's 3 boxes always trigger | Medium |
| SW6 | Punklorde Stage Zero: 32% CRIT DMG at 80% Elation is the total (Fribbels: 20% + 12%) | Low–medium |

### Pearl (1503) + Colors for Tomorrow, Dreamlit Actor; Yao Guang (1502) + When She Decided to See, Diviner of Distant Reach
Not yet reviewed. Engine gaps closed 2026-12-04: Pearl's three hits priced on other members' stats (her Elation
Skill proc on each ally's next attack, the Ultimate's 60% Ice Elation DMG on the Aesthetic Archetype's stats, E6's 240%)
are now priced as Elation "extra hits" that match Fribbels' own Elation hits exactly; Dreamlit Actor gives the non-target
allies their CRIT DMG +12%; Yao Guang reads the kernel's hit list through a public `Battle.kernelHits`. Readings the text
leaves open (IN-GAME CHECK, also in `tools/nousr/docs/in-game-checks.md` item 7):

| # | Assumption | Impact |
|---|---|---|
| PE1 | The Archetype's 60% Ice Elation DMG hits **every enemy** (text names no target) | High on 3–5 enemies: ×1 vs ×N of that hit |
| PE2 | It uses the **Punchline taken into account when dealt** (not a Certified Banger count) | Medium: 1 + 5P/(P+240) |
| PE3 | The 60% follows only an **Imagenate** (Elation Archetype); E6's 240% follows **every** Enhanced Basic ATK | Low at E0 (account's Pearl is E0) |
| PE4 | That damage is **credited to the Archetype** (priced on its stats) in damage-by-member | Attribution only |

Pearl's Talent is at Lv8 (modelled through a level table). Kit IN-GAME CHECKs are in their headers; the main
ones: the Archetype extra turn's +60 Punchline counts as gained (SW2); Great Boon's floor uses Yao Guang's Elation
before the Zone's share; Woe's Whisper counts enemy turns.

**Pearl review 2026-12-04: nothing wrong** (all multipliers, Lv8 Talent 26.25%, energy/SP, traces, E1–E6, both modules
match the game data and Fribbels; no double counting). Open readings added:

| # | Assumption | Impact |
|---|---|---|
| PE5 | The Archetype's 60% follows Imagenate only; the Deep Learning status says "When dealing DMG", which might include Pearl's own Elation Skill proc | Low: ≤1 extra 60% hit per Aha cycle |
| PE6 | Pearl's "ally target" effects (Repellency, low-HP reduction, heals, procs) cover characters only, not memosprites | None for the Elation team |
| PE7 | Pearl's Elation Skill proc on a non-Elation ally is priced with that ally's own Certified Banger, i.e. 0 Punchline (review PE-1; ledger 75 matched an Elation ally only) | Low: no fielded team |

**Yao Guang review 2026-12-04: nothing wrong for the account** (every multiplier, hit pattern, energy/SP/Punchline,
E1–E6 and both modules match; all Fribbels conditionals passed explicitly).

| # | Assumption | Impact |
|---|---|---|
| YG1 | Great Boon's Elation floor uses her Elation **before** her own Zone share (B), not her in-combat 1.2B | <1% of team damage |
| YG2 | The Ultimate's RES PEN is applied when the Ultimate is used (so the extra Aha turn's Elation Skills get it) | Low |
| YG3 | Amaze-In converts fractional SPD above 120 (Fribbels' behaviour) | <1% Elation |

### The Herta (1401): ability config decoded 2026-12-06 (ledger 60; `framework/validation/review-finitehsr-2026-12.md`)
Kit `tools/nousr/src/kits/theHerta.ts`. Settled by `Avatar_TheHerta_00_Ability.json` (datamine 957e082) and built: the stack bonus on the final
all-enemy hit (bounces flat), the reset before the hits, toughness 15 per hit including the final hit, Message's 2-Erudition gate and its
one-at-a-time, cap-skipping stacks. Ledger 1 and 22 match hit by hit. What the game should still show (also `tools/nousr/docs/in-game-checks.md`):

| # | Assumption | Impact |
|---|---|---|
| TH-A | **The Interpretation bonus is on the final hit, for EVERY enemy, those 3+ places from the target included** (`N x 4%`, x2 with 2+ Erudition, N the target's count). Ledger 1 / 22 already show the bounce hits carry no bonus. Check: any Hear Me Out on 4-5 enemies aimed at an edge enemy; the far enemies' final hit is about (40% + N x 8%) of the per-% unit, not 40%. Supported, not measured (ledger 99: the far Stings' final hits fit the bonus on every enemy); a clean check is optional (test-plan Not urgent) | Medium (PF, multi-enemy MoC waves: +370-550% ATK per far enemy per Enhanced Skill at N 42-63) |
| TH-B | ✅ settled (ledger 99: +1 only with no second Erudition). **Message From Beyond the Veil's after-attack stacks need 2+ Erudition** (data: `PointB2_Ally` is added only when `_Mage_Count >= 2` at battle start). Check: The Herta with no second Erudition; Basic ATK one enemy and read its stacks: +1 (Aloofly only) as built; +4 would mean ungated | Low for the account's teams (Anaxa or Herta is always the second Erudition); high for any 1-Erudition team |
| TH-C | ✅ settled (ledger 90 / 99: 2 -> 15 -> 16 -> 17 at E1, as built). **The aimed enemy is reset before the hits, then the Skill's +1**: right after Hear Me Out it holds 2 (E1: 16) plus the after-attack stacks (Aloofly +1, Message if it is the most-stacked hit enemy below 42). Check: the target's Interpretation right after Hear Me Out, before any other ally acts: 3 (E1: 17) as the only Erudition; with 2+ Erudition 3 more if it is the most-stacked hit enemy (the old model: 2 / 16) | Low (~17.6% ATK on that enemy's next Hear Me Out) |
| TH-D | **Every enemy created after the battle start (PF respawn, summon, later wave) gets The Herta's 1 enter-combat stack** (`OnListenCharacterCreate`, `MAvatar_TheHerta_00_Passive_MagicMark_Caster`; NouSR 2811922, review-harsh F-25). Check: a fresh PF respawn's Interpretation before The Herta acts: 1 | Low |

### Herta (1013, 4-star) + The Birth of the Self, Geniuses' Repose, The Seriousness of Breakfast, Sigonia (2026-12-06; ledger 57)
Kit `tools/nousr/src/kits/herta.ts`; Talent on the generic `enemyHpChanged` event (`hpFellTo`). Readings settled by her ability config
(`Avatar_Herta_00_Ability.json`), not by the text: Skill 30% / 70% hits with the >= 50% HP check per hit; E1 checked before the Basic's hit;
Talent = one trigger per enemy per fall to <= 50% (re-armed only above 50%), from any ally damage, one Follow-Up looping one AoE hit per
trigger (her own hits extend it), triggers dropped at a new wave. Independent review pending. Open (also `tools/nousr/docs/in-game-checks.md`):

| # | Assumption | Impact |
|---|---|---|
| HE1 | One Talent AoE hit per enemy that fell under 50% (3 enemies under 50% with one AoE = 3 hits in one Follow-Up), as Fribbels' `fuaStacks` | High for Herta |
| HE2 | +5 energy per Talent hit (the loop's hits each have SPHitRatio 1), not per Follow-Up. Check: note her energy before and after a Follow-Up whose hit count you counted (HE1); +5 x ERR per hit vs +5 x ERR once (review-herta-1013.md item 6) | Medium (her Ultimate rate) |
| HE3 | E6 ATK +25% (`LifeStepImmediately`, engine `countApplicationTurn`): the engine's post-action Ultimate window is inside her turn, so when her own Skill / Basic fills her energy and she ults at once the buff ends with that turn (only the Follow-Up the Ultimate sets off gets it); cast in a teammate's turn it lasts to the end of her next turn. Check (review item 3): Herta uses her Skill with energy reaching full, cast the Ultimate immediately (before the next unit's turn); on her NEXT turn, is the ATK buff icon still there / is her Skill hit 25% ATK higher? | Low–medium |
| HE4 | The Birth of the Self's extra +48% is read per enemy hit, from that enemy's HP when the hit is priced | Low–medium |
| HE5 | Geniuses' Repose's 3 turns do not count the wearer's turn in which the kill happened | Low |
| HE6 | Sigonia counts every enemy defeated by damage (anyone's kill), not enemies that leave without being killed (forced: PF wave change, summons) | Low (caps at 10 fast in PF) |
| HE7 | ✅ fixed 2026-12-06 (review item 1, ledger 58): 4-pc Ashblazing is priced only from NouSR's set-module stack count; the kernel adapter hides the set from the ~55 characters' own Fribbels Ashblazing finalizers (which replaced the count on FUA DMG with a fresh-Follow-Up model and gave NaN for 2 / 4 enemies). The set module now removes the old stacks when a new Follow-Up starts and builds them hit by hit (an attack priced at the mean of its own instances' stacks): reading = Fribbels' table (3 enemies 2, 5, 8). Open part: the existing Ashblazing IN-GAME CHECKs (a stack per enemy hit; removal at the start of the next Follow-Up; a hit's own stack counting for it) | Low–medium |
| HE8 | Herta's Talent does not trigger from Pure Fiction's own HP loss (Boss -3% per kill, Concordant Truce): the data's trigger needs an ally source (IN-GAME CHECK whether the stage counts as one) | Low |
| HE9 | **Pure Fiction reinforcements do not clear pending Talent triggers**: the data clears `Herta_Count` on `OnWaveMonster`; NouSR clears it only on `waveStarted` (a new wave), not when a reinforcement spawns as an enemy dies (`Enemies.reinforce`). If a reinforcement fires `OnWaveMonster`, a trigger from a killing hit (most PF triggers) is dropped before the Follow-Up. Check (review item 2): in PF, kill one enemy from above 50% HP with a teammate's single-target attack while a reinforcement spawns: does Herta's Follow-Up still happen? **Supported by the data (2026-12-08, review-triage N1F-R5):** a PF respawn is the battle event's `SummonMonster`, not `OnWaveMonster`, so pending triggers survive it (as built); H4 is the confirmation | **High (PF)** |

### Dan Heng • Permansor Terrae (1414): the Technique (Earthrend), 2026-12-06 (ledger 64; review finding DH-1)
Modelled from the text and the ability config (`Avatar_DanHengPT_00_Ability.json`, 957e082; `review-inherited-kits-b-2026-12.md`
DH-1, each point re-read from the data): the free Skill goes to the overworld leader (kit option `technique_bondmate`, default the
first other member in party order), costs no Skill Point, gives the Skill's 30 energy (ERR-scaled), and runs as an action inserted
after every battle-start effect (NouSR K37, `Battle.insertAtBattleStart`). The Daze is a map effect with nothing in battle.
Steps for each check: `tools/nousr/docs/in-game-checks.md`, the DHPT Technique section.

| # | Assumption | Impact |
|---|---|---|
| DH-T1 | At the first turn: the leader is the Bondmate, every ally has his Skill Shield, his energy = start + 30 x ERR, Skill Points unchanged (the data says so; the check confirms the reading) | High for every DHPT run with techniques on (a Skill Point, a DHPT turn, the Souldragon a turn earlier) |
| DH-T2 | The Souldragon appears with a full gauge at battle start: first action at 10000 / 165 = 60.6 AV, earlier by 15% per Bondmate attack | Medium: one Souldragon action (shields; after his Ultimate, its Follow-Up) earlier |
| DH-T3 | Order at battle entry: after every battle-start effect and before the first Ultimate window; Yao Guang's Technique Skill (inside her `onBattleStart`) comes first | Low: no current team has both; an Ultimate at the start before his Skill would lack the Bondmate's ATK buff |
| DH-T4 | The leader is the member the scenario lists first (other than him), i.e. the team's main damage dealer; he can't lead (his own Bondmate buffs aren't modelled, DH-11) | Medium: a different leader moves the ATK buff, E1/E4/E6 and Sylvanity's energy to that member until his next Skill (the policies only re-Skill when the Bondmate is gone). A play choice: the optimizer can search it |

### Inherited kits after their reviews, 2026-12-06 (ledger 70; `review-inherited-kits-a-2026-12.md`, `review-inherited-kits-b-2026-12.md`)
Anaxa, Tribbie, Hyacine, Dan Heng PT, Sunday and Fu Xuan came from upstream NouSR; two independent reviews read them against the decoded
ability configs (datamine 957e082). What the data settled is fixed in the kits (ledger 70); these rows are what is left to check or
decide. Steps: `tools/nousr/docs/in-game-checks.md`, section "Inherited kits from their ability configs".

| # | Assumption | Impact |
|---|---|---|
| AN1 | Anaxa's extra Skill reads Disclosure BEFORE the Basic ATK / Skill (data `OnBeforeSkillUse`; implemented 2026-12-06, was after) | Medium-high in stages (one extra Skill per enemy pushed to 5 Types); none under `'all'`. Check AN-C1 |
| AN2 | Sublimation adds Weaknesses only, no RES change (data: `StackWeakness`, no RES task; implemented 2026-12-06, the kit used to remove Wind RES) | Medium (x1.25 on hits vs non-Wind-weak enemies while it holds). Check AN-C2 |
| AN3 | Implants and Sublimation do not let anyone break an enemy weak only through him (one weakness list per enemy in the engine; NOT fixed: an engine design call, `Battle` weakness hook) | Medium in stages with poor weakness coverage (lost break windows) |
| AN4 | Skill energy 6 per base hit (30), the Ode's 3 extra bounces 0 (`SPHitRatio`; the direction of one comparison opcode inferred). Roaming Signifier: `MAvatar_Anaxa_00_PassiveSkill` `ModifySPNew AddValue`, ERR-scaled (data, as built; review AN-9) | High if wrong (Ult frequency); check AN-C4 (cheap) |
| AN5 | A Sublimation-time implant takes a new Type with chance (7 - E[Types without Sublimation]) / 7; the data may give (7 - innate - live) / (7 - innate) (one step undecoded) | Low-medium (Disclosure after Sublimation ends). Check AN-C5 |
| AN6 | ~~Sublimation's turn skip (Control RES / Endurance)~~ **Moot (ledger 79):** Sublimation costs no turn; Control RES 0 only decides whether out-of-turn actions are blocked (AN-C6) | Settled |
| TB1 | Glass Ball sums every character's Max HP, hers included (data `SKL03_PointB2`; implemented 2026-12-06) | Low-medium (~5% of her damage in the Zone). Check TB-C1 |
| TB2 | Each ally Ultimate gives a talent follow-up at once; the data's insert check (`AbilityOwnerInsertUnusedCount 1`) suggests a second Ultimate while one is queued gives none (NOT changed: needs queued-insert state) | Low-medium (Ultimate chains). Check TB-C2 |
| TB3 | ~~Pebble energy scales with ERR (`ModifySPNew`, undecided)~~ **Settled by the data (2026-12-08, review TB-3):** Pebble uses `ModifySPNew AddValue` (ERR-scaled, as built) | Settled |
| HY1 | Take Sky in Hand: one 4% cost and one team heal per check, each hurt ally healed once (data `Retarget MaxNumber 1`; implemented 2026-12-06) | Low-medium (Rainclouds tally, Ica's lifetime). Check HY-C2 |
| HY2 | Talent DMG stack per heal dealt (per target), so an AoE heal gives 3 (data `OnBeforeDealHeal`; implemented 2026-12-06) | Low-medium (Rainclouds damage). Check HY-C1 |
| HY3 | The tally counts overheal (unnamed heal-data property) | Low-medium (tally size). docs check 10 |
| DH-A2 | The Souldragon is the Bondmate's battle event (data `ChangeBattleEventOwner`, Sunday's Longling preshow): Sunday's Skill on the Bondmate should pull it. NouSR registers it under DHPT (NOT fixed: `Battle.ownerOf` also feeds Phainon's turn owner, equipment and ally-ability triggers; an engine design call). **Fix written 2026-12-08** (review-triage DH-2 / SU-1, NouSR 1f47b19: Sunday's Skill pulls the summons its target holds, right after the target, per `Avatar_Sunday_10_Ability` `SetActionDelayNearTarget` After); **reverted on hsr-framework (8d16338) and held for DH-IG2**. With it the Phainon team drops (PF -9 to -12%, AS n1 -11%) because the pulled Souldragon acts before Khaslana's first extra turn: the DH-IG2 clip must show that ordering too | Medium-high for the Phainon team (an extra Souldragon action per Sunday Skill). Check DH-IG2 |
| DH-A3 | Ultimates add 2 (+2 at E2) to the enhanced-action count, Souldragon or not (data `Passive_Count + 2`; implemented 2026-12-06) | Low. Check DH-IG3 |
| DH-A4 | Empyreanity follows his live ATK, re-read at turn starts, after actions and at the Skill (data `OnAbilityPropertyChange`; implemented 2026-12-06) | Low-medium with team ATK buffers. Check DH-IG4 |
| DH-A5 | His shields ignore Shield Effect (Self-Enshrouded Recluse +10% / +12% not modelled) | Survival only. Check DH-IG6 |
| DH-A6 | Sylvanity once per Bondmate action, after it (data: per attack, `OnBeforeAttack`) | Low |
| SU-A1 | The Beatified reads Sunday's `CriticalDamageBase`. By the datamine convention (review RMC-R3: 298 uses of `CriticalDamageBase` against 42 of `CriticalDamageConvert` among ally CRIT DMG buffs; Broken Keel's ally buff and Self-Enshrouded Recluse's 4-pc stack Base), that is his CRIT DMG with in-battle Base buffs, without Convert-type buffs. NouSR reads `combatStats(me).CD` (all buffs): right unless a Convert-type CRIT DMG buff is on Sunday (none in the Phainon team; review SU-2) | Low. Check SU-IG1 (confirmation) |
| SU-A2 | A self-Ultimate spends the Technique on himself (data; implemented 2026-12-06, was: not spent) | Low. Check SU-IG2 |
| SU-A3 | Skill DMG (2) and Talent (3) count on the target's turn ends, the cast turn not counted (default lifetime) | Medium; `sunday.integration.test.ts`, record once |
| FX-A1 | The Matrix counts down at her turn ENDS, the cast turn not counted (data default `LifeStepMoment`; implemented 2026-12-06, was turn starts) | Medium for the Archer team (Taiyi +20 per recast, sooner Ultimates). Check FX-IG1 |
| FX-A2 | HP Restore runs after the current action and re-checks (data `TurnInsertAbility`); NouSR runs it at the next ally action start / end or turn end (no "enemy action over" event); the Ultimate's count queues it at once | Low-medium (survival in AS / MoC boss turns). Checks FX-IG2, FX-IG4 |
| FX-A3 | HP Restore without Outgoing Healing Boost (the data's `HealHP` normally carries it) | Low. Check FX-IG3 |

### Trailblazer (Remembrance) (8008) + Mem, Trailblazer (Elation) (8010), 2026-12-07 (ledger 96, 97, 100; `review-rmc-8008.md`, `review-emc-8010.md`)
Read from the decoded ability configs; these rows are what is left to check. Steps: `tools/nousr/docs/in-game-checks.md`, sections
"Trailblazer (Remembrance)" (RMC-1 to RMC-13) and "Trailblazer (Elation)" (items 1-7).

| # | Assumption | Impact |
|---|---|---|
| RMC1 | Mem's +10 energy per Memosprite Skill goes to her, ERR-scaled | Low. Check RMC-1 |
| RMC2 | A newly summoned Mem starts with a full gauge (~77 AV at SPD 130) unless Charge hits 100% | Medium (Mem's first Support). Check RMC-3 |
| RMC3 | Lemme! Help You!'s target is one fixed member per run (`support_target`); the game lets the player pick each cast (review RMC-R4) | Low-medium (wasted Support turns). Check RMC-7 |
| RMC4 | Mem's Support lasts 3 of the holder's turns, counted at each turn end | Medium. Check RMC-5 |
| RMC5 | The Technique's 50% delay and 100% ATK hit come at every MoC wave, not at PF / AS later waves | Medium (MoC n1). Check RMC-12 |
| RMC-T | The Technique hit is priced on her Basic ATK request (DEF, x0.9 unbroken, team buffs); the creator reads fit about character-screen ATK x 0.8 (review N1F-R2; prediction ledger P47) | Low for clears (the Archer follow-up it sets off is in the recordings either way) |
| K6 | Dance! Dance! Dance! advances memosprites (`AllLightTeam` includes servants; ledger 100 E3); whether it reaches battle events (countdowns, Lightning-Lord) is open | Low |
| EMC1 | The Ultimate's inserted Elation Skill gives the target no Certified Banger for its 20 Punchline (config; portrait check left) | Low. Check item 1 |
| EMC2 | The Elation Skill's final hit removes 60 toughness from every enemy (split damage, not split toughness) | Medium (breaks). Check item 3 |
| EMC3 | The Ultimate's / E2's / light cone's buffs count the target's own turns | Low. Check item 4 |
| EMC4 | A teammate's Ultimate chained right after EMC's resolves after her inserted Elation Skill (review EMC-R7) | Low. Item 6 |

### Kit re-reviews 2026-12-08 (ledger #?; `review-<kit>-2026-12-08.md`, NouSR 44664b2)
Seven independent re-reviews (The Herta, Phainon, Dan Heng PT, Fu Xuan, Silver Wolf LV.999, Trailblazer (Remembrance), Bronya). The code
changed since each kit's last review matched the data in every kit; the rows below are what they found elsewhere. **Defect** = the data is
explicit and the kit differs (fix pending, not made in the re-review); **check** = a reading the data does not settle. Lows not listed here
stay in the review files. Check text: each review's "Proposed IN-GAME CHECK" section.

| # | Kit | Finding (data vs kit) | Sev. | Kind | How to check / fix |
|---|---|---|---|---|---|
| PH-H | Phainon | **Countdown base SPD.** The countdown runs at ratio x Phainon's `BaseSpeed` property (`Phainon_BaseSpeed`, re-written on `OnAbilityPropertyChange BaseSpeed`), and Thus Burns the Dawn adds `AbilityProperty BaseSpeed 12` (`EquipmentSkillConfig` 23044; lead re-read both). Data: 0.66 x 106, 142.9 AV at E1; kit: fixed 94, 161.2 AV (`phainon.ts` `PHAINON_BASE_SPD`). Ledger 3 only shows one cycle boundary crossed, which fits both. Conflicts with the recorded decision "countdown at 66% of base SPD 94" (CLAUDE.md), so the user decides | High (18 AV per transformation) | check | PH-H: Phainon E1 with the light cone, Ultimate, then read the final-hit entry's action value on the action bar (161 kit, 143 data), or re-read the 2026-12-04 recording |
| PH-R8 | Phainon | Advances on Phainon while transformed: the data's `RedirectActionDelayChange` sends them to the next countdown event (right after the Ultimate that is event 0, so the advance is lost); the engine applies them to his frozen gauge, so Eagle of Twilight Line gives a free 25% per transformation | Medium | defect (engine hook needed) | Fix: redirect or drop advances on a transformed Phainon |
| PH-F | Phainon | (existing PH-F, sharpened) Split toughness: final hit and Stardeath's split part are 60 with `HitSplitRatio` 1/n (60/n each; kit 60 each); Counter bounces 30 each (kit 7.5) | Medium (breaks) | check | PH-F: 3 Physical-weak enemies, toughness lost per enemy from the final hit (kit 60, data 20) |
| PH-R11 | Phainon | Bide in Flames' DMG +45%: Fribbels applies it only with Hyacine or an Abundance / Preservation teammate, so with Castorice or Pearl healing him the kit's `sustainDmgBuff` switch prices it at x1.000 (probe) | Medium | defect (clear-cut) | Fix: inject the +0.45 directly, integration test |
| PH-R10 | Phainon | Technique: teammates get a fixed 25 energy (`FixedAddValue`); the kit scales it by ERR | Low | defect (clear-cut) | Fix: `{ fixed: true }` |
| TH-T | The Herta | A defeated enemy's stacks (`OnBeforeDying` loop): one stack at a time to the highest rank, then highest current HP, among enemies below 42; the kit gives all to one enemy capped at 42 (excess lost). Pure Fiction: an elite at 42 loses a dying minion's stacks | Medium (PF) | defect (data clear; transfer ratio key unresolved, read as 1) | TH-T: elite at 42, defeat a minion holding N: do N appear on another minion? |
| TH-R / TH-W | The Herta | Ties among equal ranks go by current HP in the data (Ultimate Rearrangement; the 25 stacks at a wave start); the kit uses stacks / standing order / `battle.primary` | Low (Medium with `aim: boss` and non-default targeting) | defect (clear-cut) | TH-R, TH-W in the review |
| DH-R1 | Dan Heng PT | Unenhanced Souldragon turns (`BE_InsertShield`: dispel + shields, no attack) are wrapped as his Follow-Up ATK: they spend Ashblazing stacks and trigger Wind-Soaring Valorous, If Time Were a Flower, The Finale of a Lie and follow-up stage effects | Medium (gear choice) | defect (clear-cut on the data) | Fix: shields outside a `followUp` action |
| DH-R2 | Dan Heng PT | The enhanced Follow-Up is 4 AoE hits (`HitSplitRatio` 0.25); priced as 1 part, so Ashblazing counts 1 hit per enemy (-2.9% / -6.7% / -6.5% at 1 / 3 / 5 enemies, probe) | Medium (gear choice) | defect (clear-cut) | Fix: 4 parts of `followUp / 4`, toughness 15 each |
| DH-IG2 | Dan Heng PT / Sunday | (existing) Sunday's Skill on the Bondmate pulls the Souldragon (`GetServantAndDummyCharacter`); the kit reads `summonsOf` | Medium (Sunday teams) | check | DH-IG2, sharpened in the review |
| FX-R1 | Fu Xuan | HP Restore waits until the end of an enemy's whole turn; it should run between a multi-action enemy's actions (`enemyAttackDone` now exists) | Low (survival) | check | **Built 2026-12-08** (NouSR e1d405b: resolves at `enemyAttackDone`); FX-R1 confirms (docs FX 17); FX-R2 / FX-R3 below |
| SW999-G1 | Silver Wolf LV.999 | Skill02 `UsableConditions`: not usable in Godmode; the kit allows it (no account policy uses it) | Medium (latent) | defect (clear-cut) | **Fixed 2026-12-08** (NouSR 836c763): `canUse` false in Godmode, `use()` throws; 5-second confirmation: is the Skill button greyed out in Godmode? |
| SW999-R2 | Silver Wolf LV.999 | Funky Munch Bean's +3 Punchline and Kaboom's +2 SP come before the box's damage in the data; the kit applies them after | Low | defect (clear-cut) | **Fixed 2026-12-08** (NouSR 836c763; also the E1 rounding and the stale header, items 3-4); SW999-A1 / T1 / B1 below |
| RMC-E4M | Trailblazer (Remembrance) | E4's +3% Charge for allies with `MaxSP <= 0`: the kit counts Mem's own actions (Mem has no max energy in the engine); Mem's config syncs her stats except SPD, so Mem may have 160 | Medium | check | Re-read 2026-12-08: not settled; the data leans AGAINST the kit (the sync list; every memosprite runs `Avatar_Common_PassiveSkill`; the `AllTeammateOnlyAddSPOnceForServant` alias). Reading kept, header corrected (NouSR 8057bc0); RMC-E4M (docs/in-game-checks.md RMC 14): Mem's Charge across one Baddies! Trouble! (+9 kit, +6 if not). Only from E4 (account E6) |
| RMC-EB | Trailblazer (Remembrance) | Enhanced Basic energy: both her hit and Mem's carry `SPHitRatio 1`; the kit gives +30 once (+60 if Mem's half goes to her) | Medium | check | Re-read 2026-12-08: the data supports +30 (Mem's `Skill11_Together` belongs to Mem's SkillP01, 1800703, no SPBase; her Ultimate's +5 is an explicit `ModifySPNew` in her own file, no SPHitRatio on Mem's Ultimate hit); which SPBase a hit's ratio uses is engine code. Kept; RMC-EB (docs RMC 15): energy before / after one Enhanced Basic |
| RMC-SE | Trailblazer (Remembrance) | Energy set through `party.setEnergy` (Cyrene's Ultimate refill, AS boss-break refill) emits no `energyGained`, so the Talent's tally misses it | Low | defect (not done 2026-12-08) | Not clear-cut after all: 5 other listeners read `energyGained` (Phainon's Coreflame through `allyAbilities` "energized", three light cones). Emitting it on `setEnergy` would let the AS break refill, which runs inside an ally's action, count as that ally energizing Phainon. Proposed: Cyrene's fill through `gainEnergy(..., { fixed: true })` (Cyrene energizing Phainon is then a Coreflame, as his text reads), the AS refill left until checked; moves Phainon results, so for the lead |
| BR-CD | Bronya | Ultimate CRIT DMG: snapshot at the cast from `CriticalDamageBase`, into which in-battle CRIT DMG buffs stack (Broken Keel's +10%); the kit reads the sheet only (no effect on the account's current gear) | Low | check | **Fixed 2026-12-08 as the data says** (NouSR c1d5cdd): sheet + recorded in-battle `CriticalDamageBase` (Broken Keel and Sacerdos now record it); BR-CD stays as the confirmation (docs BR1); BR-E2 below |

#### Triage of the Low / Info findings (2026-12-08, `rereview-fixes`: Silver Wolf LV.999, Trailblazer (Remembrance), Fu Xuan, Bronya)
Fixed with tests (NouSR branch `rereview-fixes`): SW999 items 2-4 (box effects before the damage, stale header, E1 rounding); RMC
findings 4 and 10 (test gaps: the PF-mode Technique, the Ultimate's +5 after the summon); Bronya rows 1, 8, 17 (in-battle
`CriticalDamageBase`, the self-Skill duration test, the refusal message); Fu Xuan items 5, 23, 24, 25 and the surviving mutation
(restore at `enemyAttackDone`; E2 not on memosprites; E4 once per attack on a bounce; E6 only while the Matrix is up; restore at an
ally's `actionStarted`). The rest, one line each (why not / what settles it):

| # | Kit | Finding | Why not fixed / what settles it |
|---|---|---|---|
| SW999-Q1 | Silver Wolf LV.999 | New (from the G1 fix): an extra turn of hers queued before a kill continuation is now a fresh Enhanced Basic ATK (her Skill is gone in Godmode); it overwrites the use in progress, so the continuation turn is a fresh use too (test `silverWolfLv999Kills` pins it) | What `Skill11_Shoot_LeftCount` / `Item_LeftCount` hold after such a fresh use is not decoded; needs a recording with E2 (an extra turn) and a wave-clearing Enhanced Basic. Account E0: no queued extra turns of hers, no current number |
| SW999-5 | Silver Wolf LV.999 | Enhanced Basic ATK without Certified Banger priced as Elation DMG (config: plain Imaginary DMG then) | Needs a non-Elation price for the same hit (Fribbels has none); 1 of 67 uses in the account scenarios (about 3% of one run's Enhanced Basic damage). Settles: one Enhanced Basic with no Certified Banger on a known enemy |
| SW999-6 | Silver Wolf LV.999 | E6 merrymake +50% also on the Enhanced Basic's 3 boxes (`_M_SilverWolf999_00_IsDuringSkill11` Rank06) | E6 only (account E0); needs a merrymake injection on UNIQUE during the use |
| SW999-7 | Silver Wolf LV.999 | Light cone 23057's Punchline comes before the Ultimate's body (`OnBeforeSkillUse`) | The module infers "used on herself" from the Ultimate's effects after it; moving it needs the target declared at `actionStarted`. Changes only Hidden MMR at the 300 cap |
| SW999-A1 | Silver Wolf LV.999 | The Enhanced Basic's boxes are separate skill uses (`UseSkillOneMore`): per-attack listeners may see up to 6 attacks in one use | Check SW999-A1: against a Daybreak ranger (attack tally) or with Yao Guang's Great Boon, does one Enhanced Basic count as 1 attack or one per segment and box? |
| SW999-T1 | Silver Wolf LV.999 | Technique box at every wave's start (text) vs once (kit) | Check SW999-T1: a 2-wave node with her Technique: a Funky Munch Bean (+3 Punchline) at wave 2's start too? |
| SW999-B1 | Silver Wolf LV.999 | Box Toughness 30 to each enemy (kit, Fribbels) vs split like the damage (`EqualSplitDamageAndStancePreshow`) | Check SW999-B1: 3 Imaginary-weak enemies, her Ultimate, then a teammate's Skill: Toughness each enemy loses from the box (30 or 10) |
| SW999-14 | Silver Wolf LV.999 | First roll of a battle read as uniform (all weights 0) | Existing header check (the first box of a battle) |
| RMC-5 | Trailblazer (Remembrance) | Technique hit priced on her plain Basic ATK request (Basic-only DMG bonuses would apply) | Documented approximation (Fribbels has no Technique hit); settles: the hit's number (RMC-12) |
| RMC-7 | Trailblazer (Remembrance) | Mem's Skill energy goes to her | RMC-1; the `AllTeammateOnlyAddSPOnceForServant` alias is new supporting evidence |
| RMC-16 | Trailblazer (Remembrance) | Under E1 the Support's copy on a memosprite is priced with the holder's A6 / E4 | No effect for the account's target (Archer); needs a per-holder price when a memosprite's owner holds it |
| RMC-19 | Trailblazer (Remembrance) | Friends! Together! reads `CriticalDamageBase` buffs recorded on Mem, not buffs on her that the property sync (all but SPD) would carry to Mem (Broken Keel on her, say) | Needs a model of the servant property sync; RMC-2 confirms the amount |
| RMC-15 | Trailblazer (Remembrance) | Lemme! Help You! target fixed for the run | Policy question RMC-R4 (user) |
| BR-12 | Bronya | Battlefield's DEF +20% not on the party's DEF against enemy hits | Documented NOT MODELLED (survival only); needs a party DEF modifier |
| BR-E2 | Bronya | E2's SPD is consumed by the target's next action of any kind | Check BR-E2: does a follow-up of the Skill's target, before its own turn, use up E2's SPD boost? (account E3) |
| BR-3/5/7/18/20/21 | Bronya | Info: her own hits use Fribbels' live conversion (equal unless a `CriticalDamageBase` buff changes after the cast); target from the policy; F8 tie order; dispel not modelled; Ultimate threshold without a tolerance (no float case found); a memosprite takes its owner's Skill buff | Right or documented; nothing to fix. Row 6 (Elation Brimming With Blessings is an Elation-path cone: does the engine gate light-cone passives by path?) is an engine question for the lead |
| FX-8 | Fu Xuan | HP Restore without Outgoing Healing Boost | FX-IG3 (existing) |
| FX-R2 | Fu Xuan | Knowledge raises Max HP, not current HP (engine rule) | Check FX-R2: all allies at full HP, her Skill: does an ally read 5,480 / 5,480 or 5,000 / 5,480? |
| FX-13 | Fu Xuan | Her 65% share is the teammate's post-mitigation damage (her DEF / 18% not applied) | The engine's `RedirectRule` check: a teammate takes a known hit under the Matrix; her HP loss vs 65% of it |
| FX-R3 | Fu Xuan | DoT ticks on a teammate are split to her | Check FX-R3: a teammate with an enemy DoT under the Matrix: does her HP drop at the tick? |
| FX-6/29 | Fu Xuan | Info: a restore inside a nested reaction (no kit does it today); death-risk replays restores as recorded heals | Right today / documented |
| FX-28 | Fu Xuan | Info: with the countdown at her turn ends, the account's policy "Skill when `matrix_turns_left` <= 2" plays Skill / Basic / Skill / Basic (4 Skills in 7 turns) instead of Skill / Basic / Basic / Skill | A policy choice for the user (about 1/3 SP more per Fu Xuan turn): compare `archer-team` with `<= 1` and `<= 2` |

Engine finding while reading the data (for the lead): every memosprite config (Aglaea, Castorice, Cyrene, Evernight, Hyacine, Mem,
Robin S) runs `Avatar_Common_PassiveSkill`, i.e. the kill-energy `Local_SPAdd`; the `KillEnergy` comment in NouSR `battle.ts` says
memosprites have none (`Servant_Common_PassiveSkill` only), so a memosprite's kill energy (to its owner, if the bar is shared) is not
modelled.

### Endgame modes (research 2026-12-04, `framework/endgame/README.md`) — NOT MODELLED yet, affects endgame sims
| # | Gap | Impact |
|---|---|---|
| EG1 | **Voracity Corrosion** (revives with scaled Max HP, 200%/400% damage removal) — MoC 12 Node 3, PF, AS, AA | High for clear speed in corroded stages |
| EG2 | **Aha's Big Help Lv.3** (ATK +300, DEF +240, HP +600, SPD +12, CRIT DMG +30% in corroded stages) | High: every team in corroded stages |
| EG3 | The MoC period's Punchline +5 per Ult and the cycle-start Aha turn **for non-Elation teams** ("Let There Be Laughter": Aha acts with no Elation Skill user) | Unknown until checked; NouSR currently does nothing for these teams |
| EG4 | Real stage enemies (lineups, SPD, multi-phase bosses, summons) instead of the generic MoC profile | High for absolute clear-time predictions |
| EG5 | PF/AS/AA period rules (Grit/Surging Grit, Steadfast Safeguard, Finality's Axiom, AA traits) | Needed for those modes |
| PF1 | PF wave ability = [ATK +p1, Max HP +p2] (wave 3: HP x43) — param order inferred (hash names not found) | High: all PF scores |
| PF2 | Concordant Truce hit = level-80 Elation DMG, no Elation/CRIT (7535 x 3.5 x Punchline factor x DEF x RES) | Medium: early-wave kills, Grit |
| PF3 | Surging Grit starts at once at 100 Grit; one Punchline gain event = +2 Grit | Low |
| PF4 | Energy from kills (50% in PF) not modelled (no kill Energy anywhere in NouSR) | Low-medium: Ultimate timing in PF |
| PF5 | **PF Starward node 3 cycle limit = 4** (review F-19): nodes 1-2 read 4 from ChallengeStoryMazeExtra TurnLimit; node 3's Tierce table has no turn-limit field we can identify, so `pf-2028-4-node3.json` has `"limit": null` and NouSR falls back to 4 (`pureFiction.ts` `stage.cycles.limit ?? 4`, with a run warning). The optimizer's uncapped PF points get no `limitAV` there (node 3 = the game's points), harmless while no team clears node 3 (P31: ~24,000 of 40,000). IN-GAME CHECK: the cycle counter at the start of PF node 3 (and whether the fight ends after cycle 4). Datamine follow-up: search the Tierce row by value, as `periods.mjs` does for its ids | High if wrong: every PF node 3 score (battle length) |
| PF6 | **Uncapped PF points** = max x limitAV / clearAV for a node cleared before its cycle limit (user decision, ledger 59; `objective.ts` `uncappedPoints`). A model, not game data: no recording measures points beyond the cap; it drives the `--upgrade` / `--recon` PF values (review-harsh F-12) | Medium for Recon / upgrade rankings on capped PF nodes; small for `--starward` (`expected` clips at the cap) |
| AS1 | ✅ settled (user, 2026-12-05): Apocalyptic Shadow timer = 2,000 AV | — |
| AS2 | Steadfast Safeguard = a separate 50% DMG reduction while unbroken (`FINAL_DMG_MULTIPLY` -0.5, lost at the break until the next phase; ledger 105, which replaced the old RES +50% reading), DMG taken +100% while broken, +150% delay on break (params [Common_Defence, WeaknessDMGUpRatio, BreakDelay] by the configs' names; the 50% / 100% are in the in-game trait text, ledger 46). The RES-vs-DMG-reduction question is settled by ledger 105 (the KC3 clip's 0.857 ratio); the 150% delay is data only. **Scope:** the Boss only (`apocalypticShadow.ts`). The trait text also names its summons; the controller sits on the Boss's own config, and recording `2026.12.07 - 23.48.25.01` shows the 0.5 factor on the Conductor and none on a Daybreak member (review-harsh F-26) | High: AS clear times |
| AS3 | ✅ replaced by data (2026-12-05, ledger 37–38): each AS boss phase has Max HP x the decoded ratio (Conductor 1.2, Guide 1, Silver Knight 1); the score counts every phase (`phaseMaxHps`) | — |
| AS4 | **Guide of Withering and Decay (AS 3023 node 2), MODELLED (ledger 47) as data on generic primitives:** both Long Arms on the field from the start (L before, R after) sharing the Guide's HP (`DefineHPSharedGroup`; never die); an Arm's break: Guide -210 Toughness through Toughness Protection and -3% Max HP after the action, and its Weakness lent to the Guide and the other Arm until it recovers; the Guide has no Weakness of its own; the Arms take 50% less DMG until the Guide breaks, then +100%; charging: DMG x0.1 + Toughness Protection, gauge += 0.2 x ally HP lost / Max HP (memosprites included); Fragrance of Death after the action that fills it (own gauge set to 2 full gauges), counter 30% Max HP lowered by DMG on the Guide or the Arms; at 0 (or a break in it): Weakness Broken (no Break DMG, Steadfast effects) and -15% Max HP; recharges from 0 after the break, protections back only at a phase change. IN-GAME CHECKs: docs/in-game-checks.md "Enemy mechanics". OPEN (AS5): the gauge fills ~3x slower than in the clip | High: AS node 2 score |
| AS5 | **Guide's ally-side effects, MODELLED (ledger 48):** Atrophy DMG by the target's Max HP (Skill03 3 random x 30%, Skill05 on entering Fragrance of Death 120% to all, Skill06 80%, Skill01/02 +15% in FoD), ThirstBlood DoT (80% ATK x (1 + HP%) per turn), the Arms' 600 retaliation while it charges, Skill01 as an extra action every turn, negative HP / Death Rattle (EP3). Still NOT modelled: heals of allies in FoD, Skill04 (restore a broken Arm) in FoD, the Arms' Skill02 in FoD, phase 2's Skill06 step, +5% SPD per turn in FoD, Skill06 fatal to Death Rattle. Effect now: gauge full at 157.8 AV (clip ~97-104), AS n2 3,170 vs game 3,293 | Medium: AS node 2 score |
| AS6 | **Long-Suffering Conductor (AS 3022/3023 node 1), Daybreak Squadron MODELLED (ledger 49) as data on generic primitives** (`phase-summons`, `tally-state`, `immunity-from-summons`; numbers from `Monster_W5_Pam_00_Ability_IF` / `Monster_W5_Ranger_00_Ability_IF`): phase 1 Blazeweaver (Fire) + Cinderborne (Physical) at the battle start, phase 2 all four (old ones removed), first turns after DelayRatio 1.2 / 0.6 (1.2 / 0.3 / 0.6 / 0.9) of a gauge, all in the Forcefield at once; in it: own Type 0 DMG, others x0.25 (Indestructible = SkillEX04 0.75), no Toughness loss; exit after 16 tallies (Mountainous Poise; 8 without), +1 per attack that hits it, +2 with Elation DMG, then -30% Max HP, +30% DMG taken / -60% own-Type RES for 2 turns, gauge reset, re-entry on its 4th turn (Blazeweaver's re-applies to all). While any member holds it the Conductor takes 0 DMG of its Type and no Toughness loss. IN-GAME CHECKs: `tools/nousr/docs/in-game-checks.md` "Enemy mechanics" (DelayRatio read as the first-turn gauge; "attack" = one ability use, not per hit; own-Type 0-DMG attacks still count; DoT / Break DMG do not count; the debuff's 2 turns end at its 2nd turn start). Effect: all-Quantum teams (Archer + Rin + Sparkle + Fu Xuan / Robin) cannot hurt the Conductor in phase 2 while Azurewing holds its Forcefield (single-target attacks on the Conductor do not count for Azurewing) and are wiped by the squad's 800% Shadow Dances; Phainon (Physical) is shut out in phase 1 until Cinderborne cracks | High: AS node 1 for every team |
| AS7 | **Conductor, NOT modelled (warnings):** the Alloy Pommy (ally battle event 20058: charges 1 per Punchline, at 80 an Enhanced Basic ATK that removes 1 Lasting Antibac and reduces the Conductor's Toughness THROUGH Weakness Protected; an extra turn whenever an ally defeats a squad member) - its own ability file was not found in the datamine (BattleEventConfig AbilityList empty, `MAvatar_W5_PamPart_IF_Mark` empty), so its DMG / Toughness numbers are unknown; Steam Wash (Skill03, again at the phase change: DMG dealt +30%, Lasting Antibac 2 x 44% / 4 x 22% DMG reduction that only the Pommy removes); the SoftFrenzyController (SkillEX05 [40, 20, 4, 0.1]). The Pommy helps the player (breaks through the immunity), Steam Wash hurts: the anchor (sim 3,655 / dead 344 AV vs game 3,747 / ~252.6 AV) says the net is in the player's favour in game. Also open: **Aha's Big Help** is off on this node because the loader turns it on only when a WAVE enemy carries Voracity (here only the summons do); the buff text says "in stages affected by the Voracity Corrosion" (Corruption Level 3 is shown): with it on the anchor is 3,715 (dead 284.7 AV). **Decided 2026-12-05 (ledger 50): Big Help is ON on any stage with Voracity, summons included** (literal buff text; anchor 3,715 vs game 3,747). IN-GAME CHECK: Big Help in the node 1 battle's buff list **Update 2026-12-06 (ledger 56): the Alloy Pommy and Steam Wash are MODELLED (AS10) and SoftFrenzy (AS8); the Pommy's ability file was found under Config/ConfigAbility/Activity/Avatar/.** | High: AS node 1 |
| AS8 | **SoftFrenzy ("Nightmare of Battlegrounds"), all three AS bosses, MODELLED (ledger 56):** every enemy takes +10% DMG per layer; layer k at 400 + 200(k-1) AV into the boss's phase (max 4), reset at its phase change. Readings: GlobalActionDelay x 10 = AV (from the PF timer bar and the scoring ability; if the factor were 1 the first layer would come at 40 AV, if 100 never); a layer comes at the first action at or after its threshold (the game adds one per GlobalActionDelay change). IN-GAME CHECK: the icon on the boss ~400 AV into a phase (docs/in-game-checks.md "Apocalyptic Shadow boss traits" 1) | Medium: long AS phases (node 2) |
| AS9 | **Tenacious Resolve (node 2), MODELLED (ledger 56):** the Guide and both Arms: DMG reduction 20% - 5% per Weakness Type they have NOW (lent Weakness counts; as a separate multiplier); the Guide with no Arm broken takes -20%. Effect: AS n2 anchor 3,170 -> 2,969 (game 3,293). Open: the ledger-47 per-hit match (Archer's Ultimate in Fragrance of Death) was made without it; whether an Arm was broken at that frame decides if it still matches (IN-GAME CHECK: re-read frame `anch/as/h5_*` for the Guide's Weakness icons, or a new clip with one hit on the Guide with no Arm broken) | High: AS node 2 |
| AS10 | **Alloy Pommy + Steam Wash (node 1), MODELLED (ledger 56):** Pommy = ally battle event (SPD 145.2, Max HP 21,288, first turn after 0.6 gauge read as a DelayRatio), +1 Charge per Punchline the team gains, +80 when an ally defeats a squad member; at 80 an extra turn: Enhanced Basic ATK on the Conductor (True DMG 1.5% Max HP, 300% own Max HP Quantum, 300 Toughness through Weakness Protected, one Lasting Antibac off); else Basic (400% own Max HP, 30 Toughness if weak and not protected, +5 Punchline). One Pommy per battle (the phase-2 battle event only moves it). The Pommy always aims at the Conductor (player-chosen in game). Its Quantum DMG is priced without CRIT (`plainHit`). Steam Wash: 2 x 44% / 4 x 22% DMG reduction (separate multiplier), +30% DMG dealt, empty: -10% Max HP. The Conductor's Skill02 / 04 / 06 give the team 3 / 2 / 8 Punchline (for non-Elation teams Aha then appears; its "Let There Be Laughter" turn is not modelled) | High: AS node 1 for non-Elation teams |
| AS11 | **Silver Knight (node 3), MODELLED in part (ledger 56):** AI read by hand (OneMore chains as one turn; after Skill13 it still holds OneMore, so Skill01 follows: IN-GAME CHECK), first turn 0.2 gauge, 4 statues per stance skill, Toughness Protection while 5 stand (after Skill11), stances (-10% DMG taken / +10% DMG + 5% SPD), Soulfreed (the statue with the most action delay left; phase 2 all; ally kill: team DMG +5% per statue for the rest of the battle), Speartip death blast 20% / 40% of ITS Max HP + 30 / 60 Toughness to its own side (priced like the Pommy), Honored leaves at its turn, statues gone after Skill16 / a break / the phase change, Stellar Aegis -5% DMG taken / +3% DMG dealt per other unit (max 5), Sweeping Lance 250% per ally. NOT modelled (run warning): Skill09 untargetable, Shield taunt + Weakness change, per-position statue Weakness (statues keep their listed Weakness), Wreath / Undeniable Fate stacks, Regain Enhancement, PowerAdd on later Skill14s, the stance flip on a break | High: AS node 3 |
| AS12 | **A lent Weakness prices at RES 0 (node 2):** a Weakness lent by `weakness-from-summons` (an Arm's Weakness while the other Arm is broken) is priced at RES 0 for that element (Fribbels' rule), although the unit's MonsterConfig RES is 0.2. Supported by the recording's three Archer Skills on the left Arm (+0.9 / -1.6 / -1.4%; RES 0.2 would leave +17 to +20%; as-n2-gap.md, ledger 106). IN-GAME CHECK: one Archer Skill on the left Arm with the right Arm broken (Quantum lent) vs one with it unbroken, same buffs. | Medium on AS node 2 Arm hits only (Archer / Rin on the left Arm): RES 0.2 instead would cut those hits by ~17% |
| PB1 | **Boss phases** (decoded, ledger 37): entered at 0 HP after the action; acts at once; debuffs dispelled; Judge's Pheasants killed; Yabuli phase 1 takes no turns. IN-GAME CHECKs in `tools/nousr/docs/in-game-checks.md` "Boss phases" | High: every MoC/AS boss clear time |
| PB2 | ~~The Judge's phase-2 AI read literally (Clamps every turn)~~ REFUTED by the recording (ledger 44, 48): phase 2 = Clamps, summon, then Name the Culprit + Hemotort Decapitation (one turn), Glower (+2 extra actions), summon-or-Clamps x2, loop; modelled. Who takes Decapitation's 1,400% is the player's choice (sim: by aggro, EP5) | Low |
| PB3 | **Enemy mechanics, now modelled from data (ledger 39–40):** Yabuli Seed Germs (timer), -2% Max HP per Germ, Blood-Brain Barrier (70% / 30% floor / 65% / non-Elation x0.25 / -35% on its end / Imbalance timer with an undecoded extra term read as 0); Judge super armor and 180 Toughness per Pheasant. Readings: a break by a summon's defeat = base 25% delay, no Break DMG; the Judge's break self-damage = 20% of Max HP as HP loss (could be DEF/RES-reduced: 10%); the hit that ends a barrier still removes Toughness; Germs are not needed to clear | High on MoC 1036 nodes 2 and 3 |
| PB4 | **Not modelled (warnings):** Yabuli ceremony Germ advance and "attacked -> others advance and lock on", barrier SPD up, Germ heals; Hoolay's Irate/Moon Rage Toughness loss (not decoded); the Guide's FoD-only variants (AS5). Modelled since: the Guide's Long Arms (ledger 47), the Judge's Teethgrind/Saw self-Toughness vs Shields (ledger 48) | Medium |

### Relic drops and farming domains (`framework/relics/drops.ts`, `domains.mjs` -> `domains.json`; 2026-12-06)
The domains, their two sets, slots and TP cost are datamine (957e082). The drop odds are not in the client data (the
domains' DropList ids are server-side pools without counts), so they come from Fribbels' estTbp (hsr-optimizer @ 31644d9,
`src/lib/relics/estTbp/estTbp.ts`), which cites a community sheet for the line weights.

| ID | Assumption | Why we think so | Impact | How to check |
|---|---|---|---|---|
| FD1 | **2.1 five-star relics per 40-TP run at max Equilibrium, caverns and planar extractions alike** | Community (2026-12-06 research, `framework/relics/drop-rates-research-2026-12.md`): caverns 2 guaranteed + about 10% a third (孤胆飞客 2023-08; BWiki 2.11; Equilibrium 5 = 2.0 over 149 runs): keep 2.1, check rankings at 2.0-2.2; planar since Divergent Universe unmeasured (low). Fribbels `scoreTbp`: `tbpPerRelic = 40 / 2.1`, used for every slot incl. Sphere / Rope; no client table has drop counts | Scales every domain of a kind equally: the ranking among caverns (or among planar domains) does not move; cavern vs planar and "runs needed" scale with it; `--farm` prints its verdict at planar 2.0 / 2.2 ("robust to FD1 / FD5" or "DEPENDS", review FA-5) | Count 5-star drops on the results screen over ~20 runs of each kind |
| FD2 | **A drop is either of the domain's two sets, 50/50** | Fribbels `probabilityOfCorrectSet = 1 / 2`; the datamine shows both sets side by side (DisplayItemList) with no weights | Medium for a domain with one useful set | Tally sets over the same runs |
| FD3 | **Slot uniform within a domain (1/4 cavern, 1/2 planar); main-stat odds and line weights as Fribbels; 4 initial lines with 20%** | Fribbels `probabilityOfCorrectSlot`, `probabilityOfCorrectStat`, `substatLineWeight`, `scoreTbp` ("80% vs 20%"). The datamine's main/sub options per slot match (drops.test.ts). Cross-check (Observed): 421 of 2,103 +0 5-star relics in the 2026-12-05 export are 4-liners = 20.0% (biased only if the user discards by line count) | Medium: drives the value of every drop | Tally slots / main stats / line counts over the same runs |
| FD4 | **Planar domain names:** RogueTournCocoonConfig `DisplayID` -> RogueTournMiscDisplay row (201-215) is an inferred link | The table holds exactly those 15 ids; the texts are the extraction stages' names | Low: labels only (sets and costs come from the cocoon row itself) | Compare with the in-game Ornament Extraction list |
| FD5 | **Feet SPD main stat 10%** (`drops.ts` MAIN_ODDS, Fribbels) | **Live sheet read 2026-12-06 in the browser** (docs.qq.com/sheet/DYkFxSVFNSGp5YlVv, tab 遗器主属性, updated 2024-02-25, 21,157 relics): Feet HP% 1,375 / ATK% 1,502 / DEF% 1,457 / **SPD 615 of 4,949 = 12.43%** (95% about 11.5-13.4%); every other slot matches our odds (Body 20.0/20.2/19.5/10.0/10.1/10.0/10.2%; Sphere 12.9/12.2/11.4/63.6%; Rope 27.3/27.7/24.5/15.0/5.5%). The sheet notes its counts include non-targeted synthesis. **Applied 2026-12-06:** `drops.ts` Feet = SPD 0.124, HP%/ATK%/DEF% 0.292 each (golden draw hash re-pinned). A third source agrees: Fandom wiki Relic/Stats lists Feet SPD 12% (HP% 28, ATK% 30, DEF% 30), citing 'HSR CN Analysis' and ssataei's calculator. Reddit is refused by both browsers' safety lists. Earlier: Community count 71 of 511 Feet = 13.9% (95% 11.1-17.2%, about 2.9 sigma above 10%); the same author's earlier estimate 15% (`framework/relics/drop-rates-research-2026-12.md`, 2023 data). Every other main stat fits our odds within noise | Medium for SPD-boot farming and Recon decisions: run them at 10% and 14% (`--farm` does it from its stored units, review FA-5) | Diff two Reliquary Archiver exports around a farming session (new uids only); about 500 Feet separate 10% from 14% |

Kit-specific IN-GAME CHECKs are listed in each kit's header in `tools/nousr/src/kits/*.ts` and copied here when the
kit is registered.

## Engine
| ID | Assumption | Impact |
|---|---|---|
| EN1 | ✅ settled (ledger 20, 23): equal AV after advances — units made ready by one ability keep their previous order; units ready from an earlier ability stay ahead; advanced before waiting (KQM, unverified) | Low |
| EN2 | **MoC wave change** (ledger 41, 43, 48): every gauge full again (suspended allies too, kept when they come back) and the cycle in progress restarts as a fresh **150 AV in any cycle**, number unchanged. Seen in cycle 1 (Elation clip) and cycle 2 (Archer clip 20.54.45.18: Rin, SPD 143, two turns before the marker). Not applied to PF/AS | High for 2-wave MoC nodes |
| EN3 | **SW LV.999 "fatal damage to all enemies" continuation** (EB ends, extra turn when targets appear, remaining bounces): seen at Yabuli's phase change (4:14 -> 4:23.5, ledger 41). The engine now ends a bounce when every enemy has taken fatal damage and reports the hits left (`Battle.bouncesLeft`, ledger 45); the kit's extra turn is NOT MODELLED yet (no anchor run ends an EB with every enemy dead) | Medium (wave/phase kills by an EB) |
| EN4 | **Game "Cycles Used: Cycle N" = NouSR clear_cycle N+1** (ledger 42). Anchors and the optimizer must convert | High for star targets |
| EN5 | **Fatal damage and bounces (ledger 45):** an enemy at 0 HP that will be defeated or change phase leaves the field at once; a bounce is shared hit by hit among the enemies still standing in expected value (mean-field: an enemy leaves at the hit where its EXPECTED damage reaches what it had left); inside one attack the non-bounce parts are read as landing before the bounce; a single-target hit of the same action on the dead enemy is wasted, a new action retargets. IN-GAME CHECK (cheap): an AoE + bounce kill of a low-HP add — does the boss take the remaining bounces? | Medium (bounce teams on stages with adds) |
| EP1 | **OneMore reading (ledger 48):** a monster whose passive adds `OneMorePerTurn` holds `OneMore` on the FIRST action of each turn, so its skills' "holds OneMore" branch applies (the Judge's Glower -> OneMoreCount 2: two extra actions, seen twice). Decoded for any monster by `tools/gamedata/stages/extra-actions.mjs`. Not explained by the data: why the Guide gets an extra action EVERY turn (footage 0:35-0:37; modelled as `per_turn` by hand) while the Judge does not. IN-GAME CHECK on other bosses | High for bosses with OneMore |
| EP2 | **Atrophy DMG (`DamageValue = _MaxHP x ratio`, ByBaseDamage, DamageBehavior 2) is read as mitigated by DEF / DMG reduction like an ATK hit.** Unmitigated was tried: AS n2 3,109 (gauge full 153 vs 158 AV): does not explain the clip's faster gauge. IN-GAME CHECK: one To Mourn the Departing number vs 30% of the ally's Max HP | Medium: AS node 2 |
| EP3 | **Negative HP floor -100% Max HP** (the data has EnableNegativeHP and no floor); Death Rattle: -90% DMG as a separate multiplier (FINAL_DMG_MULTIPLY), -50% Break Efficiency, down at the start of its 3rd turn below 0 (countdown 2). IN-GAME CHECK: the lowest negative HP shown | Medium: survival on the Guide's node |
| EP4 | **Judge lock-on: one lock-on attack per turn** (Charge01 sets AttackFlag at its creation and each turn start, each attack clears it), SPD +50% until the Saw, a break or phase change ends it | Medium: MoC n3 |
| EP5 | **Name the Culprit's target = by aggro share** (the player chooses; Decapitation 1,400% on it, 450% on the others) and **Decapitation follows at once** (footage twice; not found in the data) | Low for clear time |
| EP6 | **Updated (ledger 94):** the Judge's hit on a shielded ally takes 180 toughness from the Judge, crossing layers with carry-over and its own layer Break DMG; 'will not reduce below 1' applies on the last layer only (never a Weakness Break by itself; unseen in game) | Low |
| EP7 | **Ally DoTs** tick at the ally's turn start, chance-weighted (the chance the ally holds it), not a hit (no `allyHit`) | Low |
| SG1 | **MonsterConfig flat Speed/StanceModifyValue modify the template base before the stage scaling** (ledger 52): (base x ratio + value) x EliteGroup x HardLevel. Matters only for SPD with a level ratio != 1: Seed Germ 190.08 (vs 186.24 if added after). IN-GAME CHECK: the Germ's place on the action bar when it appears (docs/in-game-checks.md, "Datamine audit fixes" 5) | Low (one MoC n2 add) |
| ST3 | **A battle event's `Speed` field is not HardLevel-scaled** (only a `BaseSpeed` override is; ledger 100 E1): Summon the Pack (20008) acts at SPD 105 (creator videos: its second turn at 96 / ~97 / ~99 AV of wave 2), and by the same rule the Moon Rage countdown (20009; unobserved: herta_anaxa MoC n1 C13 needs both halves). IN-GAME CHECK: test-plan ST3 | Medium: MoC 1036 n1 |
| KE1 | **Kill Energy** (ledger 53): 10 x (1 + ERR) to the character whose hit took the enemy to 0 HP (5 in PF), credited to the hit's attacker; a memosprite's hit (kernel ability MEMO_*) gives none (servants have no `Local_SPAdd` in the data); a Voracity revive is no kill; forced defeats (sweeps, summons leaving) give none; Elation Skill hits credit their character. IN-GAME CHECK: a memosprite kill; the Elation Skill credit | Medium for PF (Ultimate counts) |
| ID1 | **InitialDelayRatio = first turn after that many full gauges** (ledger 54); **absent = 0 = acts at once** (the export leaves out zeros, as for SpeedBase / StatusResistanceBase). Yabuli, the Conductor and the Illwish Lotus act the moment they appear; it applies at a MoC wave change after the gauge reset. The Gryphon's 0.5 moved the Elation MoC n2 anchor by a cycle (Energy at the cap). IN-GAME CHECK: docs/in-game-checks.md "Datamine audit fixes" 1 | Medium (enemy pressure, first-turn order) |
| ID2 | **Skill DelayRatio applies to the turn's natural action only** (ledger 54): extra actions (OneMore, `extra_actions`, `per_turn`) do not change the next turn; anything the action itself does to the gauge (a phase change's delay, a mechanic) comes on top. Winged Serpent Skill03 1.5 moved Phainon MoC n3 by a cycle (towards the game) | Medium |
| PR1 | **PF respawn first turn = 0.3 gauge** (BattleEvent 31001 ParamList[0] via `BattleEventAbility_SummonMonsterInfinite_Insert` SummonMonster DelayRatio; ledger 54); the units on the field when a wave starts use their own InitialDelayRatio | Medium (PF enemy pressure) |
| SS1 | **Skill summons** (ledger 51, `tools/gamedata/stages/summons.mjs`): the summons a skill's SummonMonster tasks name come at the action's start, in order, while the field has room (5), first turn after their DelayRatio (none: the summon's InitialDelayRatio); ForceKill of CasterSummonedMinions first = the earlier ones leave (forced). Only modifier / phase guards are evaluated; any other guard (unit counts) leaves the skill's summons unmodelled (a warning) | Low today (no room in PF; the MoC Gryphon dies first) |
| DP1 | **Death blasts use the dying enemy's own Max HP** (`ByMaxHP`; Candle Flame 40%, River of Souls 15%; NouSR `docs/in-game-checks.md` DP1, ledger 67) | Data: the formula type Tribbie's Basic ATK uses for "of Tribbie's Max HP" | High for PF 2028 waves 1-2 (chain kills) | The DMG number on the other enemies when a Dragonfish dies, vs its Max HP **Settled 2026-12-08 (ledger 101):** in PF the Max HP read at death is the UNSCALED one (the wave HP modifier lacks `KeepOnDeathrattle`); recordings match exactly (10,636; 4,202). NouSR 836ca51. |
| DP2 | **A death blast's kills set off the victims' own death passives** (no killer condition in the data), before respawns | Data (no condition on the inserted ability) | Medium | Count chained deaths in one blast in a recording |
| DP5 | **Ugly Close-Up rates the killing attack's DMG on the Journalist / its Max HP** (B < 0.3 <= A < 1 <= S: 3 / 5 / 10 Punchline, killer Elation +10/20/50% for 2 turns, stacking); the sim sums one action, the game showed S where the sim gets A: an Aha Instant may count as one "together attack" (DamageTag 40) | Data + recording I1 (S rating, 10 Punchline) | High for Elation: Punchline drives Aha Instants (game 11-12M vs sim 1-4M) | Which kills get S in a recording: inside an Aha Instant vs a single hit **Settled 2026-12-08 (ledger 101):** in PF the Max HP read at death is the UNSCALED one (the wave HP modifier lacks `KeepOnDeathrattle`); recordings match exactly (10,636; 4,202). NouSR 836ca51. |
| DP6 | **The photo goes to the killer** (memosprite / battle event: its creator; no ally killer: a random ally, split evenly in the sim) | Data | Low | Who is named in "Snapped a photo of ..." |
| OP1 | **Archer must stay slower than Sparkle's turn cadence** (sim, 2026-12-05): Sparkle's Skill advances him 50% each time, so below her cadence his SPD changes nothing (107–147: identical logs); above it (~149+ with Sparkle at 134) he acts before her and skills unbuffed (node 2: 302 → 451 AV). Mechanism from game text; the cutoff is a sim result — IN-GAME CHECK if he is ever built faster | High for Archer builds |
| RM1 | **Ruan Mei, Thanatoplum Rebloom's held turn** (kit `tools/nousr/src/kits/ruanMei.ts`, engine `Enemies.addRecoveryHold`): the enemy's turn runs without an action (durations on it tick, as at a frozen turn) and its next turn comes after 20% x her BE + 10% of a gauge counted from 0 (the config's `ModifyActionDelay`). IN-GAME CHECK: NouSR docs/in-game-checks.md "Ruan Mei, Bronya" 1 | Medium for break teams |
| RM2 | Candle Lights and the Rebloom delay follow her live Break Effect (read after her actions and at turn starts), not a snapshot | Low |
| RM3 | Rebloom from a random-target attack goes on an enemy hit with a chance of 50% or more (expected-value threshold) | Low (bounce attackers only) |
| RM4 | Days Wane's 5 energy (`ModifySPNew AddValue`) is ERR-scaled | Low |
| RM5 | ~~Her Talent SPD +10% goes to the other characters, not memosprites~~ **Settled by the config (2026-12-07):** `MAvatar_RuanMei_Passive` gives `SpeedUp` to `AllTeammate` and, via `OnListenCharacterCreate` (light team), to memosprites created later; modelled (NouSR 0ca0263, review RM-1) | Settled |
| BR1 | **Bronya's Ultimate CRIT DMG** now snapshots her sheet CRIT DMG (base + traces + light cone + relics + always-on set parts), per the config's `CriticalDamageBase` (NouSR 0ca0263, review BR-1; bronya-team −0.8 to −1.1%). Open: exactly what `CriticalDamageBase` holds (e.g. a 2-piece CRIT DMG bonus) | Low–medium for Bronya teams |
| BR2 | Her Ultimate's 2 turns with `LifeStepImmediately`: a holder whose turn is in progress counts it (an Ultimate cast after the DPS's action loses one of its turns) | Medium (Ultimate timing) |
| BR3 | E2's SPD +30% comes after the Skill target's next action of any kind; on herself right after the Skill | Low |
| BR4 | Battlefield's DEF +20% reaches the kernel only, not the party's DEF against enemy hits (NOT MODELLED) | Low (2 turns at the start) |
| EQ1 | ~~**But the Battle Isn't Over**: the Skill Point on the 1st, 3rd, 5th... Ultimate on an ally~~ **Settled by the config (2026-12-07):** `MEquip_23003_TriggerCD` (no CD -> SP + CD; the next Ultimate of any kind clears the CD). Also settled: its DMG boost and Past and Future's go at the wearer's Skill end to the top-of-order ally (`ByIsTopActionDelayTarget`, review EQ-1); open only whether a memosprite can be picked | Settled |
| EQ2 | ~~An all-ally Ultimate (Bronya's) counts as "on an ally" for that Skill Point~~ **Settled by the config (2026-12-07):** `ByTargetListIntersects SkillTargetEntityList AllTeamMember` | Settled |
| EQ3 | Thief of Shooting Meteor 4-piece: 3 energy per enemy the wearer breaks, ERR-scaled | Low |
| DR1 | **Enemy bounce targets**: some bounces aim at `TauntOrRandomEnemy` (uniform unless taunted) where single hits use `TauntOrAggroEnemy`; the engine and the death-risk default spread bounces by aggro (`--bounce uniform` is the other reading). Irrelevant for MoC 1036 n1 (no bounce before the clear) | Low |
| DR2 | **Settled (user, 2026-12-07):** a sweep's left / right are the enemy's: Rocking Rebel's "leftmost" opener hits team slots 2-4; downed allies skipped. Sweep the Right (slots 1-3 expected) not seen yet | Low |
| DR3 | **Decaying Shadow's opener** adds `OneMore` (an extra action) the stage generator doesn't decode; if real, MoC 1036 n1's no-down chance falls from 90.5% to 61.4% (Rin-first line-up 97.1% -> 73.2%). Also Hoolay's `OneMorePerTurn` / Moon Rage, not modelled (a crude stand-in: -3.5 points) | **High** for MoC 1036 n1 (star condition) |
| PH-C | Phainon E1's speed-up per kill during the transformation capped at 84% of base SPD (the text's cap; the config's formula has none) | Low |
| PH-D | With Sunday or Sparkle as Dan Heng PT's Bondmate, the Souldragon departs with them during Phainon's transformation (gauge kept) | Low |
| PH-E | An enemy leaving with its summoner (forced defeat, no killer) does not count as a kill for Phainon's E1 | Low |
| PH-F | Khaslana's final hit deals 60 toughness to each enemy (kit text "0/60/0"); the config's `StanceValue`s are undecoded hashes (FiniteHSR uses 90 in our units; review FH-PH-5). Re-review 2026-12-08: `Stance_All` 60 with `HitSplitRatio` 1/n, i.e. 60/n per enemy; see "Kit re-reviews 2026-12-08" | Low (break timing at the end of a transformation) |
| OP2 | Fixed-window damage (5 cycles) is a step function of SPD; SPD values measured on it are noise (σ≈1–1.5%). Rank by AV-to-clear on real stages (scratchpad spd/ study, 2026-12-05) | Methodology |
