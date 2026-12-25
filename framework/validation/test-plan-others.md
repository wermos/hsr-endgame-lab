# In-game test plan for other accounts: recordings the main account can't make

Open items only, for characters, light cones and relic sets the main account does not own (export 2026-12-10T15-43-36). Each
item settles an `IN-GAME CHECK` in a kit or module header (IDs as in `tools/nousr/docs/in-game-checks.md` on the branch named)
or gives an anchor. The kits are on unmerged NouSR branches (2026-12-11); IDs may be renumbered at merge.

"account2" / "account3" are the two other exports in the repo root's `account2/` and `account3/` folders (private, git-ignored).
Their owners record; nothing personal goes into this file or the ledger.

How to record (same as `test-plan.md`): Win + Alt + R, auto-battle off, techniques used unless stated, damage numbers on screen.
Keep the action order (left bar) and the party bar in view. One clip per item is enough; several items can share one fight.
Every clip is also scanned for every open check below and in `test-plan.md` "Not urgent".

Main account owns (so these are in `test-plan.md`, not here): Acheron (L60, E0, without Along the Passing Shore), Aventurine,
Gallagher, Lynx, Pela, original Silver Wolf, Silver Wolf LV.999 (Firewall checks GP4), Robin, Hyacine, Dan Heng PT, Archer, the
Trailblazer (Remembrance), and the light cones 22000, 24001, 22002, 21050, 22005, 21035, 21021, 21014, 21015, 21023, 21004, 23005
and sets 301, 116, 104, 101, 304, 312.

---

## O1. Castorice (1407) + Make Farewells More Beautiful (23040): account2, account3
Branch `castorice-fixes` 2892b03 (kit), `global-buffs` 94e5ee4 (Sanctuary of Mooncocoon). Best: one multi-wave MoC node with
Castorice's Technique used, and one entered without it.
- **IG-2 (Newbud without Technique):** enter a fight without using her Technique. Prediction: Newbud reads **30%** of max at
  battle start (10,200 of 34,000 at Equilibrium 5+).
- **IG-1 (Wings Sweep heal):** with every ally at full HP, let Netherwing's Wings Sweep heal land. Prediction: Newbud gains
  **0%** from that heal.
- **IG-3 (wave cleared by a Breath):** in a multi-wave stage, a Netherwing turn whose Breath kills the last enemy of a wave.
  Prediction: that turn **ends** (no further Breath into the new wave), Netherwing keeps its HP and Wings Sweep, and its next turn
  comes sooner (SPD +100% for one turn: about 10,000 / 330 AV after the wave starts). Also show what its final turn does on an
  empty field.
- **IG-4 (held turn):** a Breath loop held until Netherwing's HP runs low: does the turn end with a Claw after the last Breath?
- **IG-5:** does her Outgoing Healing Boost apply to Wings Sweep's heal? (Read the heal number; give her stat screen.)
- **Row 12 / per-hit crits:** one Breath with damage numbers visible. Prediction: **10 hits**, each rolled for crit separately
  (mixed crit / non-crit numbers inside one Breath).
- **Mooncocoon GP2 / GP5 (global passive, account-wide):** an ally takes a killing blow while Castorice is owned (in or out of
  the team). Predictions: the ally stays up at **1 HP** in "Mooncocoon"; a heal that raises HP or a Shield before its second own
  turn start removes it; otherwise it is **downed at the start of its 2nd own turn** after the blow (it plays one turn). Once per
  battle. Show what happens with Netherwing on field (its backup should hold the ally first; Mooncocoon not spent).

## O2. Acheron E1 / E3 with Along the Passing Shore (23024): account2 (E1), account3 (E3)
Branch `acheron-fixes` f20c363 / 77ab4e8 (review `framework/validation/review-acheron-1308-2026-12.md`; checks AC-IG1, AC-IG2,
AC-IG5, AC-TC). The main account's Acheron is L60 E0 without her cone, so the checks below need one of these accounts.
- **AC-TC (Thunder Core timing):** an Ultimate with damage numbers visible: do the 3 Rainblades that grant Thunder Core already
  deal the +30% (data: stack first) or only the hits after them (an in-game reading of 2026-11-15, kept)? Compare the 3 Rainblade
  numbers against each other.
- **Technique at every wave:** her Technique hit (200% ATK AoE) and its Quadrivalent stack: built at every wave entry, no
  Toughness at wave 1, Toughness from wave 2. Show a wave-2 entry.
- **AC-IG1 (Quadrivalent Ascendance):** with 3 stacks, use her Ultimate; read the Slashed Dream counter right after. Prediction
  (data): **3** (all stacks pay out), not 1.
- **AC-IG5:** at exactly 9 Slashed Dream, one teammate debuff on the boss. Prediction: its Crimson Knots stay at N (no +1).
- **Review #1 (knots carry):** kill a knotted enemy mid-wave and at a wave end. Prediction: the knots move to the enemy with the
  most knots, including into the next wave (count knots on a wave-2 enemy before her first wave-2 Ultimate).
- **Review #3 (Mirage Fizzle):** her own Ultimate with Along the Passing Shore: does Mirage Fizzle give her a Slashed Dream /
  knot? Prediction (data): **no**.
- **Review #2 (E1 / cone vs her Ultimate's RES -20%):** E1's CRIT Rate +18% against debuffed enemies: does an Ultimate hit on an
  enemy with no other debuff crit at the E1 rate? (Several Ultimates; crit share.)
- **AC-IG2 (Affinitive Eidolon, only if unlocked):** after an Ultimate (no knots, no stacks), a teammate's debuffing attack on an
  enemy with no knots: does the follow-up trigger on that same attack?

## O3. Cerydra (1412) + The Forever Victual (22005): account2
Branch `kit-cerydra` e598e99. Best with Phainon as the Merit holder (Cerydra / Phainon / Sunday / DHPT, Phainon in slot 1).
- **CE-IG1 (Coup de Main order):** in Peerage, the holder's Skill is used twice: is the copy **after** the original (data) or
  before it (text), and which of the two costs the Skill Point?
- **CE-IG2:** Phainon's Soulscorch Edict in Peerage: no copy, Peerage stays, +1 Charge. (Prediction from the data.)
- **CE-IG3:** before her first Ultimate, does her Additional DMG trigger at all (built: 20 uses from the start; data: 0 until
  the Ultimate sets 20)? Count her Additional DMG numbers in wave 1 before her Ultimate.
- **CE-IG4:** while Phainon is transformed (Khaslana, she has departed), does she still deal Additional DMG after his attacks?
- **CE-IG5:** Merit given by her Ultimate: no Sacerdos' Relived Ordeal stack and no Coreflame for Phainon? Who gets Merit when
  she is in slot 1?
- **CE-IG6:** her Technique's free Skill: does it go to the overworld leader?
- **CE-R1 (review finding 8, Medium):** a Merit holder at exactly 6 Charge uses a Skill on enemies, nothing else adding Charge.
  Is Cerydra's Charge **0** (built) or **1** after Coup de Main? (1 means each Peerage cycle starts one Charge ahead.)
- **CE-R2 (review finding 10):** in Peerage, Khaslana uses Stardeath Verdict with exactly 4 Scourge: is it cast a second time
  (the copy)? Built: no copy once no Scourge is left.
- **CE-IG5, extended (review findings 5, 6):** with nobody holding Merit, does her Ultimate's own damage already have E2's boost
  (data: Merit is given before the damage)? With Cerydra in slot 1, does she take Merit herself (data: leftmost slot)?
- **TFV-1:** do The Forever Victual's ATK stacks survive a wave change? (Her stat screen is not available in battle: read her
  damage numbers before and after.)

## O4. Luocha (1203) + Quid Pro Quo (21021) / Perfect Timing (21014) / Passerby (101): account2, account3
Branch `kit-luocha` 9179206. Both accounts have him at E0 (E4+ is refused by the kit). One fight with the Abyss Flower count,
the Zone (Cycle of Life) icon and an ally's HP bar in view covers most items. Quid Pro Quo and Perfect Timing are owned by the
main account too, but only he wears them in a way worth checking.
- **LU-1 (automatic Skill):** when an ally drops to 50% HP or less, his automatic Skill fires. Prediction: it gives **30 energy x
  ERR** and **1 Abyss Flower**, like his manual Skill (read his energy and flower count before / after).
- **LU-2 (what triggers the check):** an ally is already at 50% or less when the automatic Skill's cooldown ends. Prediction:
  he heals them right after the **next hit on an enemy** (an enemy losing HP also triggers the check), not only when an ally is hit.
- **LU-3 (turn counts):** the Zone lasts his next **2 turns**, counted at their end (a Zone deployed inside his own turn doesn't
  count that turn); the automatic Skill's cooldown ends at the **start of his 2nd turn** after it fired.
- **LU-4:** the Zone heals **once per attack**, not once per enemy hit (an AoE ally attack on 3 enemies: one heal number).
- **LU-5:** memosprites count as allies for his heal target and for Sanctified (B2).
- **LU-6 / LU-6b:** the automatic Skill counts as a Skill for other effects: does a "when an ally uses a Skill" effect (e.g.
  Hanya's Burden) react to his automatic heal?
- **LU-7 (optional):** with Jing Yuan in the team and the Zone up, does Lightning-Lord's attack trigger the Zone heal and
  Sanctified? (Built: summons get neither.)
- **QPQ-1 / QPQ-2 (Quid Pro Quo):** its energy to an ally under 50% energy is **scaled by that ally's ERR**, and it picks only
  characters, never memosprites.
- **PT-1 (Perfect Timing):** Outgoing Healing from Effect RES uses his out-of-combat Effect RES. Matters only under an in-combat
  Effect RES buff below the cap.

## O5. Jiaoqiu (1218) + Solitary Healing (24003): account3
Branch `kit-jiaoqiu` d8a5472 (Acheron's side: branch `acheron-debuff-trigger`, in progress). Best: one Acheron / Jiaoqiu / Pela /
sustain fight on 3 enemies, Technique used, with the Ashen Roast count on the enemies and Acheron's Slashed Dream counter in view.
- **JQ-ACH / AC-DT1 (the big one):** while his Zone is up, each enemy's action adds 1 Ashen Roast stack. Data (branch
  `acheron-debuff-trigger` 59b14bb): Acheron's Talent window opens for **any unit's** ability use, enemies included, so she gains
  **1 Slashed Dream per enemy action** (knot on the acting enemy). His Technique's stacks count once (AC-DT2); Seared Scent at a
  wave entry does **not** (no ability use). Read her counter across the enemies' turns in the Zone.
- **JQ1 (review finding 6, Medium):** are the DoT ticks priced with his stats at the tick or when the stack was applied? The data
  (`UseSnapshotEntity: true`) leans towards when applied, which the review-fix pass builds. Apply Ashen Roast while a teammate's
  ATK buff is on him, let the buff expire before the enemy's turn, and compare the tick with one applied unbuffed.
- **JQ-E4 (optional, E4+):** with the Zone up, does an enemy without Ashen Roast show the ATK-down icon?
- **JQ2:** a new stack refreshes Ashen Roast to **2 turns**.
- **JQ3:** the Zone's 60% base chance: does every enemy action add a stack (read as always landing)?
- **JQ4 / JQ8:** his trace's 15 energy and Solitary Healing's kill energy are **scaled by ERR**.
- **JQ5:** after a dispel the Zone's halo comes back. **JQ6:** the Technique hit removes **no Toughness**. **JQ7 (E6 only):** on a
  tie for fewest stacks, the first enemy in standing order gets the transferred stacks.

## O6. Pela E6 + Belobog of the Architects (304): any account fielding her with Acheron
Branch `kit-pela` ae469a3. The main account owns Pela E6, so her own checks (PE-C1, PE-C2, PE-C3, PE-C5) belong in `test-plan.md`;
here only her interplay with an E1 / E3 Acheron:
- does each of Pela's debuff applications during an action give Acheron 1 Slashed Dream (and none for a refresh)?
- **PE-C4 / AC-DT2:** her Technique's DEF -20% at battle start: does it give Acheron a Slashed Dream? Data (branch
  `acheron-debuff-trigger` 59b14bb, Acheron's `OnEnterBattleFlag` branch): **yes, once per Technique**. Read Acheron's counter at
  her first turn: 6 with one debuffing Technique (Pela, Jiaoqiu or Welt), 7 with two, 5 if Techniques don't count. With Along the
  Passing Shore her own Technique hit also counts (6 alone). Does it count again at a later wave? (Sim: yes.)
- **AC-DT3:** Trend of the Universal Market's Burn on an enemy attacking its wearer gives Acheron +1 (sim: yes).
- **AC-DT4:** a Slashed Dream gained on an enemy's turn puts its knot on the **acting enemy**, not the most-knotted one.

## O7. Evernight (1413): account3
Branch `kit-evernight` 970b111. One fight with Evey out and Evernight's Memoria counter and energy bar in view covers most items.
- **EV-1:** her Skill costs **no Skill Point** (watch the SP bar).
- **EV-2 (Memoria per action):** Basic +3, Skill +7 (+19 in Darkest Riddle), Ultimate +3, Evey's skill +4; the HP she pays
  herself also counts.
- **EV-3:** after a Dream she holds **2 Memoria**; her SPD buff is +10% plus 1% per Memoria consumed.
- **EV-4:** Evey's skill gives her **+20 energy** (x ERR), the Dream **+10**.
- **EV-5:** Darkest Riddle already applies to the Ultimate's own hit.
- **EV-6:** Evey is targeted about **4x** as often as her base aggro (count enemy targets).
- **EV-7:** the Talent's and A2's buffs last 2 of the holder's turns, counted at turn end.
- **EV-8 (not modelled):** a Dream that defeats an enemy gives a second +10 energy?
- **EV-9:** A6 counts the Remembrance characters when the buff is applied, not live.
- **EV-10:** right after her Ultimate at 0% ERR her energy reads **10**, not 5 (A4's +5 after the 240 cost).
- **EV-11 (review):** with Evey on the field, cast the Ultimate: Memoria goes up by **3**, not 6.
- **EV-12 (review) / CC immunity (not modelled; affects only random-draw runs):** at 16+ Memoria Evernight carries no Crowd
  Control debuff, Evey is never Imprisoned, and the Dream still happens.
- **CC immunity, details:** at 16+ Memoria and in Darkest Riddle she and Evey resist Crowd
  Control (a Decaying Shadow Imprisonment attempt on her).

## O8. Aeon ★ Aha (1511) + Upon the First Echo of "Aha" (23065) + God's Moment of Joy (329): account3
Branch `kit-aha` (in progress, from `global-buffs`). Her global passive "Aha Instant Incoming" applies on any team of an account
that owns her (user ruling 2026-12-11: global passives are on in every mode).
- **AHA-G1 (global, team without her):** an Elation team without Aha (e.g. Yao Guang / Elation Trailblazer) on account3. The Aha
  Instant's position in the action order vs the same team on an account without her. Prediction (data): the Aha Instant's base
  SPD is **94** (hers) instead of 80, i.e. it acts sooner (10,000 / 94 = 106.4 AV vs 125 AV for its first action).
- **AHA-G2:** "can fast-forward the Elation Skill": show when the Aha Instant triggers an Elation Skill early, with and without
  her in the team.
- Kit checks (branch `kit-aha` 6a4ec1c; review `review-aha-1511-2026-12.md`): **AA-GP** Aha's SPD with Aeon Aha owned but not
  fielded (built: 94 + her light cone's base SPD, 106 with her signature S1); **AA-A2** the A2 hit takes the Emanator's Certified
  Banger; **AA-DEBT** a boss's next phase starts at 90% HP; **AA-BLISS** 10% of the Punchline consumed in the Instant comes back;
  **AA-TAL** the Talent's 3 turns are each ally's own; **AA-WISH** Wishpower starts at 0; **LC-AHA-1** the light cone's Punchline
  every other Skill turn; **GMJ-1** God's Moment of Joy's 40% Elation threshold includes A6's battle-start gain.
- **AA-TRUE (review):** Aeon Aha as the only Elation character in an Instant against 1 enemy: is the True DMG 0.2 x her 60% hit,
  or nothing?
- **AA-A4 (review):** Aeon Aha at full HP, a teammate heals her (no shield): does her Wishpower go up by 1? (Data: yes.)

## O9. Saber (1014) + A Thankless Coronation (23045): account3
Branch `kit-saber` 6f3e9b5. One fight with her energy bar, the Core Resonance count and the overflow store in view.
- **SB-2 (the main one):** her energy right after an Ultimate with the overflow store near 120. Prediction (cost paid first):
  **36 + 5 + store** (A Thankless Coronation's 36 land on an empty bar), not 5 + 120.
- **SB-1:** her own +20 / +30 action energy comes **after** the hits (only visible when a Mana Burst fires inside the action).
- **SB-3:** her Talent counts her own Ultimate: +3 Core Resonance and +60% DMG before its hits.
- **SB-4:** B3's 2-turn CRIT DMG buff gained in her own turn counts from her next turn.
- **SB-5:** Mana Burst's immediate action acts like a 100% advance (does she act before a unit that was due at the same moment?).
- **SB-E6 (E6 only, not this account):** the 300 energy refund on the 1st, 4th, 7th Ultimate.

## O10. Light cones and sets on characters the main account owns, but worn elsewhere
- **Though Worlds Apart (23051) on Dan Heng PT, account2** (branch `friend-gear` 02f1ef0):
  - **TWA-1:** is the summon bonus decided when Redoubt is applied, and does the Bondmate holder count as having a summon? Read
    a teammate's damage before / after Redoubt with and without a memosprite on field.
  - **TWA-2:** are memosprites healed by its heal? (Built: no.)
  - **TWA-3:** does Outgoing Healing Boost apply to its heal?
- **Long May Rainbows Adorn the Sky (23042) on Hyacine, account3** and **Victory In a Blink (21050) on the Remembrance Caelus,
  account3** (branches `acc3-gear` 14ce861, `rmc-target-ally` d3a997d). Long May Rainbows: before Hyacine's Basic ATK, Skill or
  Ultimate every ally loses 1% of current HP; Little Ica's next attack adds 250% of the HP lost as Additional DMG. **RB-1:** one
  Ica attack on 3 enemies after a Hyacine Skill: does every hit enemy take the full amount (count and size of the Additional DMG
  numbers)? **RB-2:** does Ica also lose 1% (her HP before / after a Hyacine Basic ATK)? **RB-3:** is the Additional DMG Ica's
  (crit with her stats, boosted by her Talent stacks: about x3.4 at 3 stacks)? Victory In a Blink on the Remembrance Caelus: Mem's
  "Lemme! Help You!" should put "DMG dealt +16%" (S5) on every ally for 3 turns. VB-1: with Hyacine wearing Victory In a
  Blink (account2), does a "DMG dealt +8%" buff ever appear? Prediction (data): **never**.
- **Knight of Purity Palace (103) 4-piece on Aventurine, account2** (branch `kit-aventurine` 77c10d6): **KP-1:** the +20%
  Shield effect reaches only the wearer's own Shields (watch a Fortified Wager on a teammate vs on him).
- **Wastelander of Banditry Desert (112) 4-piece on Welt, account2** (branch `friend-gear`): CRIT Rate +10% against a debuffed
  enemy and CRIT DMG +20% against an Imprisoned one (read his crit share against Imprisoned enemies).

- **Remembrance Caelus at E6 with Skill base 6, account3** (branch `rmc-target-ally` 008d9b2): **SCAN-BASE:** the export's
  ability levels are base levels and the eidolon's bonus is added on top. Prediction: his Skill shows **Lv8** in game (export 6);
  any E3+ character works (also on the main account). **RMC-SP:** the export's `special` trace is Unfinished Epilogue; on an
  account where it is locked the export says false.
- **Lynx at level 48, account3** (branch `kit-lynx` a404083; the main account owns Lynx, her checks LX-1..LX-5 belong in
  `test-plan.md`): she wears no light cone; the runs give her a spare one (user 2026-12-11). Character level is not modelled
  (priced at level-80 base stats), so no anchor from her until it is.

## O11. Anchors from the predictions
When `account2/predictions.md` (and later account3's) are written, each predicted MoC / PF / AS clear is a falsifiable
prediction: record the attempt through the results screen (Cycles Used / points), with the export taken before it. These become
anchors for teams the main account can't field (Castorice, Acheron with her cone, Phainon + Cerydra).
