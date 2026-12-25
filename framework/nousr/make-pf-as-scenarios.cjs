// Writes the Pure Fiction and Apocalyptic Shadow scenarios from the teams' MoC 12 stage scenarios (same members, builds and
// policies; only the stage, the cycle cap and the notes change). Run from framework/nousr: node make-pf-as-scenarios.cjs
const fs = require('fs')
const path = require('path')

const TEAMS = [
  {
    out: 'elation-team',
    from: 'elation-team-moc12-node3.scenario.json',
    label: 'Elation team (Pearl / Silver Wolf LV.999 / Yao Guang / Sparxie)',
  },
  { out: 'herta-anaxa', from: 'herta-anaxa-moc12-node1.scenario.json', label: 'The Herta / Anaxa / Tribbie / Hyacine' },
  {
    out: 'archer-team',
    from: 'archer-team-moc12-node2.scenario.json',
    label: 'Archer / Rin Tohsaka / Sparkle / Fu Xuan',
    teams: ['archer_fuxuan'],
  },
  { out: 'phainon-team', from: 'phainon-team-moc12-node1.scenario.json', label: 'Phainon / Dan Heng PT / Sunday / Sparkle' },
]

const MODES = [
  {
    mode: 'pf',
    cycles: 4,
    name: 'Pure Fiction "Fiction Made Truth"',
    nodes: ['pf-2028-4-node1', 'pf-2028-4-node2', 'pf-2028-4-node3'],
    notes:
      'Real stage (data/stages) with the Pure Fiction rules of src/modes/pureFiction.ts: respawning spawn queues, the wave Boss losing 3% Max HP per kill, Grit / Surging Grit / Concordant Truce, and the score (stage.score in the result). 4 cycles per node (ChallengeStoryMazeExtra TurnLimit; the Starward node has no limit in the data, 4 is used).',
  },
  {
    mode: 'as',
    cycles: 20,
    name: 'Apocalyptic Shadow "Navigator\'s Netherveil"',
    nodes: ['as-3023-4-node1', 'as-3023-4-node2', 'as-3023-4-node3'],
    notes:
      'Real stage (data/stages) with the Apocalyptic Shadow rules of src/modes/apocalypticShadow.ts: 2,000 AV timer (community value), Steadfast Safeguard, Ruinous Embers (+25% Skill / +15% Elation DMG taken), Boss phases at full HP, and the score (stage.score in the result). 20 cycles cover the 2,000 AV timer; the battle ends when it runs out.',
  },
]

for (const team of TEAMS) {
  const base = JSON.parse(fs.readFileSync(path.join(__dirname, team.from), 'utf8'))
  for (const m of MODES) {
    m.nodes.forEach((stage, i) => {
      const s = JSON.parse(JSON.stringify(base))
      s.name = `${team.label} on the account's own builds - ${m.name} ${i === 2 ? 'Starward (node 3)' : `node ${i + 1}`}`
      s.battle.cycles = m.cycles
      s.battle.notes = m.notes
      s.enemies = { stage, targeting: 'highest-hp', notes: 'Primary target: highest rank, then highest current HP, kept until defeated.' }
      if (team.teams) s.teams = s.teams.filter(t => team.teams.includes(t.id))
      const file = `${team.out}-${m.mode}-node${i + 1}.scenario.json`
      fs.writeFileSync(path.join(__dirname, file), JSON.stringify(s, null, 2) + '\n')
      console.log(file)
    })
  }
}
