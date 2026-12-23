# In-game test plan

Only open items are here. Finished sessions and settled questions are in `completed-tests.md`, results in `ledger.md`, and what to
field in each mode in `playbook.md` at the top of the project.

Each item is either a **prediction** written down before you look, or a **recording** that settles an open assumption. The ids
point to `assumptions.md` and `tools/nousr/docs/in-game-checks.md`. Any miss is investigated before anything built on it is
trusted.

## How to record

- Record with ShadowPlay (Win + Alt + R or OBS as fallbacks), auto-battle off, Techniques used unless stated.
- No need to narrate or pause: I step through the video frame by frame. The pause screen hides the battle, so pausing shows nothing.
- Anything that needs a tap (an enemy's Weakness list, a buff icon, the Action Order) is done while the game waits for your input on
  your own turn.
- Every new recording is also scanned for the open checks under each session and in "Not urgent".

## Live periods

| Mode | Ends | State | Session |
|---|---|---|---|
| Memory of Chaos 1037 "Echo of Darkness" | 2027-01-25 | still to play | M |
| Apocalyptic Shadow "Navigator's Netherveil" | Mon 2026-12-28, 01:30 IST | banked, Prismatic | K |
| Pure Fiction 2028 "Fiction Made Truth" | 2027-01-11 | banked, Prismatic | L1 and "Not urgent" |

---

## Highest impact: record these first

Ranked by what one recording does for the live decisions and for the sim. Each is also marked **[High impact]** in its session.

**1. MoC 1037 Node 2 with the playbook team** (Phainon / Dan Heng PT / Sunday / Bronya), from the start through the score screen,
even a failed attempt.

No recording of this period exists, so its error bar is unchecked, and Node 2's bosses (The Giver, the Conquers, the distribute
attacks, War Armor) were built from the data alone. Its per-attempt chance hangs on one effect: the team clears 82% of simulated
attempts without the Imprisonment after All Bows to Strife (G37-7) and 50% with it (ledger 227). So this recording decides whether
the playbook's 14 is a fair target.

Look for: G37-1 to G37-3 (The Giver's turns), G37-6 / G37-7 (damage taken, who gets Imprisoned), G37-8, and MT1-MT3.

**2. MoC 1037 Node 1 with the Archer team** (Archer as Nemesis).

The swarm state is the period's key unknown (H37-1 / H37-6), and the Stings' Meiotic Division is not run at all (H37-5: the data
allows two readings; a warning on every Node 1 result). The plan's 52% within 1 Cycle Used rests on both. Also E37-7 and A37-1.

**3. AS held-out replay** by Mon 2026-12-28, 01:30 IST: Node 3 with the Phainon team (Sunday's Skill before Phainon's first
Ultimate), or Node 2.

The fixes fitted on rec-0023 / rec-0030 / rec-0041 are "fitted, not validated" (AGENTS.md V7). One of them, an enemy turn's last
action setting its next turn (ledger 213), applies to every stage, so a held-out score checks the whole engine's enemy timing.

**Lower:** MoC Node 3 (Elation already clears within 2 in 94.5% of attempts; still worth recording for M0), then Sessions H and L
and "Not urgent" (kit checks on teams you don't field, or points that change no decision).

---

## Session M: Memory of Chaos 1037 "Echo of Darkness"

What to field is in `playbook.md`. No recording of this period exists yet, so the sim's error bar here is unchecked. Check ids are
under "MoC 1037" in `tools/nousr/docs/in-game-checks.md`.

### Any node

**[High impact] M0, any attempt is useful.** Record each node's first attempt from the start through the score screen, even a
failed one. The first recordings anchor the period: the cycle count per node, who goes down, the turn order.

**The period buff, Memory Turbulence.** Your team's Basic ATK DMG +50%; each Basic ATK adds a hit (max 15), and at each cycle start
every hit deals True DMG to a random enemy.

- **MT1, a hit's size:** the data reads 12% of a minion's Max HP, 2% of an elite's, 1.2% of a boss's. On Node 1 one hit on the
  Harbinger of Death should read **237,985** (19,832,163 x 1.2%).
- **MT2, the wave change:** use some Basic ATKs just before wave 1 ends. Do the hits land when wave 2 starts, or only at the next
  cycle start? (Sim: the next cycle start; the count carries over.)
- **MT3, cycle 1:** no hits at the battle start; cycle 1's Basic ATKs fire at the start of cycle 2.

### [High impact] Node 1

Rocking Rebel, Dark Sun Gryphon with its Archers, Harbinger of Death: Swarm Nightmare.

- **H37-1 / H37-6, the swarm state (the period's key unknown):** who the game offers as Nemesis and whom you pick, and whether
  killing the Stings with the Nemesis first is the way through. (Sim: the first-slot character, aiming at the Sting with the least
  HP.)
- **H37-5, Meiotic Division:** with no Sting defeated, do the Stings split? The Sting count on screen after their first turns.
- **E37-7:** the Harbinger's opening attack (the data reads 240% ATK): its number on one ally.
- **A37-1, the Gryphon's Archers:** they attack right after each Gryphon attack (sim, from the data), or recover if broken or
  frozen. The Action Order after a Gryphon turn shows it.
- **C37-1 to C37-4, Corrosion.** Half the HP a Corroded ally loses stays recoverable, and each of its attacks heals 20% of that per
  enemy hit. Check that it survives the wave change (C37-1), that DoT ticks don't feed it (C37-2), that a memosprite's attack heals
  its owner's (C37-3), and that Carol of Heat Death's flat part isn't split over its hits (C37-4).
- **R37-1 / R37-2, the Rocking Rebel:** an Aha Instant cancels its charge (Punchline +10, its DMG taken +40%); the Frenzied blast's
  Toughness damage.
- **KE2 / RMC-EB (the Trailblazer (Remembrance), in the Archer team; ledger 125):** a Mem hit (Baddies! Trouble!, or Mem's half of
  the Enhanced Basic) that defeats an enemy should raise her Energy by Mem's skill energy **plus 10 x (1 + ERR)** for the kill. Across
  one Enhanced Basic ATK: **+30** once, not +60. Her Energy before and after is enough. (RMC-E4M only matters at E4.)

### [High impact] Node 2

Furiae Praetor, God-Devourer Offspring, The Giver, Master of Legions, Lance of Fury and Savage God, Mad King, Incarnation of Strife.
The most useful recording of the period: its bosses were built from the data on 2026-12-14.

**The Giver and the shared HP bar**

- **G37-1 / G37-2 / G37-3, The Giver's turns:** it can never be targeted and isn't on the Action Order (sim). Its first action
  should come right after the Savage God's first turn, then after every 2nd Savage God turn in phase 1 and every turn in phase 2.
- **The shared HP bar:** emptying it in phase 1 should send both bosses to phase 2 at full HP and Toughness (no HP lost from the
  Conquers). In phase 2 it ends the wave.

**Conquers, Fury Falls and the Imprisonment**

- **G37-4 / G37-5, Conquer or Be Conquered:** where the Conquers stand, and whether killing one takes 13.5% of The Giver's Max HP off
  the shared bar (sim; a kill can start the phase change). Each Conquer should take double damage from its paired character.
- **G37-6 / G37-7, Fury Falls and All Bows to Strife:** after The Giver absorbs the Conquers left, each character's damage taken
  against their Max HP (sim, DEF ignored: 120% with all 4 Conquers absorbed, 75% with 3, 60% with 2, 45% with 1, 30% with none), and
  who gets Imprisoned (only characters still holding Fear).

**The Savage God**

- **E37-3:** its phase-2 order (E37-1 / E37-2 are settled from the data).
- **G37-10 to G37-15, Titanic Corpus / Glory / Charge:** Corpus layers removed per attacker's Glory stack, Glory before the Skill's
  hits, War Armor back at 0 layers, and Conquered's heal cap (Max HP x (1 - 50% x the Conquer's HP ratio)).

**The other enemies**

- **G37-8, the "distribute" attacks** of the Praetor and the Savage God: the total split over the units hit (now on every stage).
- **G37-9:** the Praetor's Rise from the Grave summons 2 Furiae Warriors.
- **B37-1:** a break of the Praetor while it charges cancels Drowned in the Crimson Sea.
- **S37-1:** at 0 War Armor the Furiae Warrior's own attack Reverberates itself.
- **D37-1 / D37-2, the Offspring's Devour:** how many Devours per attack (memosprites included) and the ATK lost.

**Kit check**

- **BR-CD (Bronya, in the playbook's Node 2 team):** does her Ultimate's CRIT DMG buff count in-battle CRIT DMG buffs (Broken
  Keel)? Her buff's size on an ally's buff list right after her Ultimate.

### Node 3

Joy Ascendant, the Present, Alloy Mechatron: King Pom-Pom.

- **E37-4, the Present:** how many actions per turn, and whether it uses its DoT attack when none of your team has a DoT (the sim
  always does).
- **E37-5 / E37-6, King Pom-Pom:** the Enforcer's first turn (sim: after 0.55 of a turn), and the ally Alloy Pommy's Enhanced attack
  on a King Pom-Pom without a Quantum Weakness: its Toughness bar should not move.
- **J37-1 to J37-7, Joy Ascendant's split:** the children arrive at once with a share of its HP and Toughness. Watch the kill Energy,
  the children's first turns, Jubilation's assist with one of them broken, and Paramount Bliss's Skill Point.
- **P37-1 / P37-2, the Present's Carousals:** the ticks and layers, and one detonation (Wash Away All Sins) that clears them.

---

## Session K: Apocalyptic Shadow "Navigator's Netherveil"

Banked 2026-12-18: 3,747 + 3,247 + 3,249 = 10,243, Prismatic (ledger 210). K1 / K2 were recorded that day (rec-0030 / rec-0041 on
Node 2, rec-0023 on Node 3; ledgers 210-212). Both nodes are calibrated (ledgers 211, 213, 214). Everything below is optional and
only adds points or checks. Record each node from the start through the score screen.

### [High impact] Held-out replay

The Node 3 fixes (ledgers 211, 213, 215: the Knight's extra action, its next turn, the statues' RES down) and the Node 2
calibration (ledger 214) were all fitted on rec-0023 / rec-0030 / rec-0041, so they are "fitted, not validated" (AGENTS.md V7).

One more recording of either node is the held-out test: the sim is scored on it before anything changes. Any team works; the
Phainon team on Node 3 is best, ideally with Sunday's Skill before Phainon's first Ultimate. Deadline: Mon 2026-12-28, 01:30 IST.

### Node 3 (Silver Knight) leftovers

- **AS3-W, the statues' places:** rec-0023 at 59.6 s shows the line left to right as Physical + Imaginary (broken), Fire + Ice,
  Fire + Ice, Physical + Imaginary (broken). Only the turn order per place is left (the data allows two orders, ~33 points apart).
- **AS3-T:** which Shield each character's Skill is forced onto, and that Shield's Weakness icon.
- **AS3-S:** the size of the Shields' own Shield, and the statues' Max HP (tap a statue).

(Stardeath Verdict per statue is done: read 2026-12-19 from rec-0023's 60 fps TOTAL DAMAGE counter, ledger 215.)

### Node 2 (Guide) leftovers

- **AS8:** what the Frenzy icon does (tap the Guide once it shows, ~400 AV into a phase).
- **AN-C6, last half:** an inserted Guide attack (e.g. an Extra Action) blocked by Anaxa's Sublimation: dropped or queued?
- **HY-C1:** needs Hyacine's Technique off.

### From the hit pricing (ledgers 216-219), in any fight

- **AS-TR2 (Node 2):** tap the Guide while Anaxa's implants are on and read Tenacious Resolve's DMG-taken value (the data counts
  applied Weaknesses: 7 Types = +15%).
- **AS12-B (Node 2):** with both Arms broken, are both still shown with the lent Weakness icon?
- **Slot order:** who stood first in your line-up in the J3 run (MoC 1036 Node 3, The Herta / Anaxa / Tribbie / Dan Heng PT; its
  video is on the external SSD), since Dan Heng PT's Lushaka, the Sunken Seas gives +12% ATK to the first character (SP-SNAP is
  settled by data, ledger 221).

### Video reads when the external SSD is plugged in

The numbers each needs are in `.work/runs-out/price-hits/{A,B,C,D}/report.md` (local):

- rec-0824: the follow-up crits read with an extra digit;
- rec-0755: RMC's 20,041 and Mem's 5,267, which ability each is;
- rec-2104: the True DMG line.

AS Node 2's V1-V7 reads are on this PC.

### Rin with Archer

In any fight with the Guide's Arms, or any Corrosive Retaliation: does Rin's Joint follow-up cost both Rin and Archer the 600
retaliation?

---

## Session H: kit checks from the FiniteHSR comparison and Herta's review

These settle how a kit works, not a stage score, so any fight works unless stated. Play manually and just record. Why each matters:
`review-finitehsr-2026-12.md` section 5 (TH-*) and `review-herta-1013.md` (HE*).

**H4, Herta (4-star) and The Herta.** Herta is in no recommended team, so these are model checks, not advice. The 2026-12-14 PF
Node 1 recording (rec-0933, ledgers 203 / 205 / 206) settled HE2 (+5 Energy per Follow-Up loop, as the sim). Hit by hit her damage
is ~10% under the game's in the sim (ledger 206), not overrated.

1. **HE1, Follow-Up loops after kills** (most useful; a MoC fight is best, no respawns there). Find one ally action that **kills two
   enemies that were both clearly above 50% HP** and leaves no other enemy at 50% or below. Count Herta's Follow-Up hit sets and note
   her Energy before and after.
   - Two loops (+10 Energy) is the data reading the sim uses.
   - **No Follow-Up at all** would mean a kill doesn't count.
   - rec-0933 showed one loop when The Herta's Enhanced Skill killed both Furiae Warriors at once while a PF respawn arrived
     mid-Follow-Up. That fits both "kills don't count" and "a respawn clears her count"; neither fits the whole run in the sim
     (ledger 206).
2. **HE3 (E6):** Herta's own Skill fills her Energy and she casts her Ultimate at once, before the next unit's turn. Is the ATK buff
   icon still there on her next turn? **Expected:** gone (NouSR). Needs a tap on her buff list on her next turn.
3. **TH-T / TH-R (fixed 2026-12-08, ledger 124):** when an enemy carrying Interpretation dies, its stacks move one at a time to the
   highest-rank enemy below 42, ties by current HP (an elite already at 42 doesn't take them). The stacks show only on The Herta's
   own turns, so this needs a single death between two of her turns with no other hit in between (rec-0933 had none).

---

## Session L: optional recordings

**L1, PF 2028 Node 1, Elation (the I1 line-up and play).** PF is banked, so this is a model check. The sim clears in cycle 3 like
your I1 run, but ~45-50 AV later (342 AV against ~290-300; ledger 198). One open point, needing an Action Order tap on your turn
right after Pearl's Ultimate:

- **Pearl's Ultimate:** where Silver Wolf LV.999 sits in the Action Order right after it. Does she also get pushed forward 30%, on
  top of her extra turn? (`in-game-checks.md`)

---

## Not urgent

Grouped by what they need. Most can be read from a recording you make anyway.

### Elation and Aha

- **EL-W1, Aha at a MoC wave change** (Node 3's Elation team this period): a run where wave 1 ends at least 15 AV after Aha's turn
  (e.g. Silver Wolf LV.999 finishes it at ~83 AV). Note Aha's place in the Action Order just before and just after the change. The
  sim (Aha keeps its gauge) puts Aha before everyone at ~50 AV into wave 2; recording 21.56's wave 1 ended too early to tell.
- **IG-AHA1, an Aha Instant against a boss phase change (ledger 114):** in any Elation run where an Aha Instant empties a boss's HP
  bar BEFORE its last Elation Skill. After the bar refills, do the remaining Elation Skills fire before the boss's Phase II entrance
  (banner, buffs, actions)? K3 showed the case where the last Skill emptied it (the boss waited for the Instant).
- **PF-GRIT, Grit per Top Loot Box (job elation-pf-n1):** in any PF fight with Silver Wolf LV.999 in Godmode, before Surging Grit,
  watch the Grit Value and its popups across a few Zone boxes. A Bean box should show "Punchline Acquisition +2" and Grit +2; a Sword
  or Kaboom box +0 (the engine counts Grit per Bean chance since ledger 153).

### Pure Fiction 2028

- **PF7, Concordant Truce (ledgers 117 / 221):** Woe's Whisper and Tribbie's Zone now count (data, ledger 221). Still open: Ink
  Splash and Mushy Shroomy's Elation Vulnerability (not registered). Needs a legible Truce hit on a known enemy with one of them on.
- **PF-T1, the Truce on a dying enemy (ledger 177):** in any Elation PF clip at 60 fps, an Aha Instant where a Truce hit kills an
  enemy. Does a later Truce hit still land on it (its bar at 0, a popup on it)? The data says no (each hit picks among enemies above
  0 HP); I1 at 0:42 seemed to show 1-2 hits on the Furbo after its bar emptied.
- **RV1, Strong Reverberation** (Node 1's Furiae Warriors inflict it): next time an ally gets it with no Firewall that wave, does
  that ally lose a whole turn on top of the 70% push-back, and does the Envoy's Heaven's Fall land before that ally's turn? rec-2038
  showed the push-back, kept after Firewall's dispel. Modelled since ledger 184, in drawn runs only (user 2026-12-14); RV2-RV4 /
  RV-PF in `tools/nousr/docs/in-game-checks.md`.
- **Enemy readings (ledgers 184-189), from any PF run of this period.** rec-0933 (ledger 203): BKS1 supports, a Reading Material took
  half a Furiae Warrior's hit; RV-PF has one supporting sample (the Envoy locked onto Dan Heng PT 6 s after his Strong
  Reverberation); ED1 was seen, its value and turns not read. Still open:
  - Node 1: a Reading Material's Book-Smart icon across an Elation character's multi-hit attack (BKS1-BKS2; BKS3, the Truce, is
    settled by data, ledger 221); the DEF-down icon and its turn count after a Dragonfish's Nightly Luminosity (ED1); the Envoy's
    Lock On after a Warrior's Strong Reverberation (RV-PF).
  - Node 2: after Cocolia's Freeze, how many turns the ally loses and where it lands in the Action Order (FZ1); a Corroded Axe's
    action right after a kill, and after a break between the kill and its turn (BF1, BF3).
  - Node 3: the Archlotus' Wicked Grin stacks and a Puppet's turns (HP1-HP5).

### Kit checks a planned recording may answer for free

Ids in `tools/nousr/docs/in-game-checks.md`.

- **FX-IG1 (any Fu Xuan fight):** only the +50 Energy on the recast is left: a Fu Xuan Skill on the turn her Matrix ends (the Matrix
  half is settled).
- **HY-C1:** Little Ica's Talent stacks after Hyacine's first Skill, with her **Technique off**: 3. (The 2026-12-18 Node 2 runs used
  it.)
- **SU-IG1, The Beatified's source CRIT DMG:** Sunday's CRIT DMG with and without a Dan Heng PT shield on him (the shield adds +15%
  through Self-Enshrouded Recluse 4-pc). Then his Ultimate on Phainon: does Phainon gain 30% of Sunday's CRIT DMG including the +15%,
  as NouSR, or excluding it? Needs Sunday's character details or buff list read with and without the shield.
- **AN-IMP, Anaxa's implanted Weaknesses** (modelled since ledger 149; AN-R2 settled, ledger 191; the implants themselves seen as the
  sim in the 2026-12-18 AS Node 2 runs, ledger 210): only the break half is left, a break by an element the enemy is NOT innately weak
  to, only implanted by Anaxa. (The Guide's breaks in those runs all came from its counter.)
- **TH-A, a clean confirmation** (optional; ledger 99 already supports it): in any Hear Me Out on 4-5 enemies aimed at an edge, one
  where the far enemies (3+ places from the target) also took at least one bounce hit, so their final hit can be compared with their
  own bounce. Any recording of The Herta in PF / MoC may contain one; just mention it.
- **RMC-SE, AS boss-break Energy refill:** does RMC's Talent count the Energy that the AS boss break refills? Any AS clip with RMC on
  the team and a boss break shows it.

### Archer and Rin's light cones

- **TG1-U, does an Ultimate restart Tengoku's count?** (optional; assumptions AR7b, ledger 159). An Archer turn that starts with
  Tengoku off (the fight's first chain, or after a one-Skill turn), with an Ultimate (Sparkle's is easiest) cast between his Skill 1
  and Skill 2 and no Joint ATK between them; damage popups on one target. Skill 2 / Skill 1 about x1.62: no restart (as NouSR);
  about x1.53: a restart. None of the existing recordings has such a turn (their Ultimates come before Skill 1 or with the buff on).
- **FS4, Radiant Crown across Rin's Joint ATK** (Flickering Stars, assumptions FS4; ledger 158): Archer from 5 SP, Rin wearing
  Flickering Stars without the crown: Skill 1, Rin's Joint ATK, Skill 2. Does the crown appear at Skill 2 or at Skill 3? Tengoku's
  count restarts at that Joint ATK (TG1, settled from the AS Node 2 recording); the crown resets on the turn end, which the Joint ATK
  may also trigger. Look in an existing recording first if Rin wore Flickering Stars in one.

### Original Silver Wolf

Needed before Starward prices her (review 2026-12-09). She isn't a candidate yet: her light cone Before the Tutorial Mission Starts
has no module and her Skill's Weakness implant isn't built.

- **SW-IG1:** have her hit one enemy three times before it takes 4 turns (Basic, Skill, Basic) and open its status list after each
  attack. The data predicts a Bug type it didn't have each time (1, 2, then all 3 different).
- **SW-IG4:** with a character whose Type the target is already weak to in the leftmost slot, use her Skill: which Weakness appears
  (another member's Type, or none)? And with a team whose every Type the target already has: is any Weakness implanted?
- **SW-IG3 (optional):** after her Ultimate, is the DEF -45% icon already gone when the enemy's 3rd turn begins, before it acts?
