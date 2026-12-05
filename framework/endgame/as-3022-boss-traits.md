# Apocalyptic Shadow "Navigator's Netherveil" (live group 3022; our files `as-3023-4-*`), Difficulty 4: boss traits

In-game text transcribed from the user's screenshots (2026-12-05, Team Lineup screen, Starward Mode). This is game text:
it outranks our reading of the datamine. Every boss also has **Steadfast Safeguard** ("Boss Mirage takes 50% less DMG.
After its Weakness is broken, its action is additionally delayed and the DMG it receives increases by 100%.").
Period rule (Ruinous Embers): when an enemy with Steadfast Safeguard is Weakness Broken, dispels control debuffs for all
ally targets and activates their Ultimates; Skill DMG taken by all enemy targets +25%, Elation DMG taken +15%.

| Node | Boss | Recommended Types (screen) | Model status (2026-12-06, ledger 56) |
|---|---|---|---|
| 1 | The Long-Suffering Conductor (Corruption Level 3) | Physical, Fire, Quantum, Imaginary | Daybreak Squadron NOT modelled (summons never appear). **Since ledger 49:** squadron, Forcefield (16 / 75%), boss immunity modelled; **Since ledger 56:** Alloy Pommy (ally helper), Steam Wash, SoftFrenzy, the Conductor's Punchline attacks modelled (AS8, AS10) |
| 2 | Guide of Withering and Decay | Ice, Wind, Quantum, Imaginary | modelled (ledger 46–48); **since ledger 56** Tenacious Resolve (AS9) and SoftFrenzy (AS8); Withered Verdure (negative HP) and Tender the Rigid (Arms' Toughness, MonsterConfig) confirmed |
| 3 | Silver Knight of Virtuous Gallantry | Physical, Fire, Ice, Imaginary | **since ledger 56:** stances, statues, 4-statue Toughness Protection, Soulfreed, Stellar Aegis, SoftFrenzy, Speartip blasts, AI chains modelled (AS11); Skill09 untargetable, Shield taunt, Wreath not |

## Node 1: The Long-Suffering Conductor
- **Peak Friendship:** When "Daybreak Squadron" is summoned, it immediately uses "Daybreak Will" to enter the "Daybreak
  Forcefield" state. While "Daybreak Squadron" is in the "Daybreak Forcefield" state, the Boss Mirage gains a "Damage
  Immunity" effect of the same Type as that "Daybreak Squadron" member, and gains the "Weakness Protected" effect.
- **Mountainous Poise:** The required attack count for "Daybreak Squadron" to exit "Daybreak Forcefield" increases.
- **Indestructible:** While "Daybreak Squadron" is in the "Daybreak Forcefield" state, DMG taken is greatly reduced.

## Node 2: Guide of Withering and Decay
- **Withered Verdure:** In this combat, ally units' HP will not drop below 1, and any DMG taken exceeding a certain amount
  of their current HP will be converted into "HP Overload." Ally units in the "HP Overload" state will have their DMG
  dealt and Weakness Break Efficiency greatly reduced.
- **Tender the Rigid:** "The Long Arms of Sorrow's" Max Toughness increases.
- **Tenacious Resolve:** Reduces DMG received by all enemies, but every Weakness Type they have increases DMG received.

## Node 3: Silver Knight of Virtuous Gallantry
- **Reversal of Fortune:** Boss Mirage can switch its own Combat Stance in battle and summon different statues to fight.
  When characters defeat statues in the "Soulfreed" state, DMG dealt by the team in this battle will be increased.
  - **Combat Stance:** The Silver Knight of Virtuous Gallantry will change their state throughout the battle:
    "Chivalric Wrath": Summons "Speartip" statues and decreases all DMG taken by this unit. When 4 statues are on the
    field, this unit enters the Toughness Protection state. "Golden Harvest": Summons "Shield" statues and increases all
    DMG dealt by this unit. "Medal of Elegance": Summons "The Honored" statues. When statues exist on the field, this unit
    cannot be selected as a target.
- **Turn Back the Tide:** When Boss Mirage uses "Soulfreed" in Phase II, it will target all statues.
- **Stellar Aegis:** For every unit on the enemy's side of the field aside from Boss Mirage, all enemies receive less DMG
  and deal more DMG.

## User's own runs (ledger 35)
Node 1 Sparxie / Yao Guang / Pearl / SW LV.999 + Magic Time = 3,747; Node 2 Archer / Rin / Sparkle / Hyacine +
Innervation = 3,293; Node 3 The Herta / Anaxa / Tribbie / DHPT + Land of Fertility = 789 (quit early).
