#!/usr/bin/env node
// Stage- and kit-side gap brackets (job gap-measure-stage, 2026-12-09; report framework/validation/gap-sensitivity-stage-2026-12.md).
//
// MEASUREMENT ONLY. Each variant is a throwaway copy of NouSR's stage files (tools/nousr/data/stages) with one gap switched "on" at a
// value read from the game data (named per patch below), written to <repo>/.work/gap-stage/<variant>/ (git-ignored) and run through
// NOUSR_STAGE_DIR; technique damage uses NouSR's NOUSR_TECHNIQUE_DAMAGE=1 switch (src/battle/techniqueDamage.ts). Nothing in the
// repository's data or default results changes. For every variant it runs:
//   - the three Starward periods on current builds (`optimize.js --starward <p> --no-optimize --workers 3 --no-cache --json`), which give
//     every candidate team x node and the roster ranking;
//   - the in-game anchors (`validation/anchors/run.mjs`), which say whether the bracket is still compatible with what was recorded;
//   - the MoC 1036 Node 1 plan P46 (framework/nousr/archer-lc-moc12-node1, team archer_rmc_p46).
// and writes a summary JSON (default framework/validation/gap-stage/results-<date>.json) and the raw logs to .work/runs-out/gap-measure-stage/.
//
//   node framework/validation/gap-stage/brackets.mjs [--only <variant-regex>] [--out <file>]
//
// Needs tools/nousr/dist/cli.js and framework/optimizer/dist/optimize.js built from the same NouSR commit (AGENTS.md W4).

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..', '..', '..')
const nousr = path.join(root, 'tools', 'nousr')
const stageSrc = path.join(nousr, 'data', 'stages')
const work = path.join(root, '.work', 'gap-stage')
const logs = path.join(root, '.work', 'runs-out', 'gap-measure-stage')
const PERIODS = { moc: 'moc-1036-12', pf: 'pf-2028-4', as: 'as-3023-4' }

// ------------------------------------------------------------------------------------------------ patch helpers

/** Every enemy whose `name` matches, in every stage file of the three periods (summons included: they are stage enemies too). */
function enemies(stages, name, stagePrefix = '') {
  const out = []
  for (const [id, s] of Object.entries(stages))
    if (id.startsWith(stagePrefix)) for (const e of Object.values(s.enemies)) if (e.name === name) out.push({ id, e })
  return out
}
function attack(e, id) {
  const a = e.attacks.find(x => x.id === id)
  if (!a) throw new Error(`${e.id}: no attack ${id}`)
  return a
}
/** Sets `ally_delay` (the engine's EnemyAttack.allyDelay: each ally it hits is delayed by value x its share of the hits). */
function allyDelay(stages, name, ids, value) {
  const hit = enemies(stages, name)
  if (hit.length === 0) throw new Error(`no enemy named ${name}`)
  for (const { e } of hit)
    for (const id of ids) {
      const a = attack(e, id)
      // The engine reads ally_delay from the attack itself even when it runs a fallback shape (stage.ts parseAttack).
      a.ally_delay = +((a.ally_delay ?? 0) + value).toFixed(4)
    }
  return hit.map(h => h.id)
}
function scale(stages, name, field, factor, stagePrefix = '') {
  const hit = enemies(stages, name, stagePrefix)
  if (hit.length === 0) throw new Error(`no enemy named ${name}`)
  for (const { e } of hit) e[field] = +(e[field] * factor).toFixed(4)
  return hit.map(h => h.id)
}

// Strong Reverberation / Imprisonment / Terror Grip / Phantom Illusion all carry DisableAction (GlobalModifier_Common_Specific
// MCommon_Confine, MCommon_Shake; MCommon_Fear; the Departed state): the controlled ally's next turn is lost on top of the action delay.
// "Lose the turn" is written as one more full gauge of delay (1.0), the closest the engine's ally_delay can say (buff durations do not
// tick for the lost turn here; they would in game).
const LOST_TURN = 1

/** Item 1: enemy crowd control on allies, data values, aggro expected value. `delayOnly` keeps the action delay and drops the lost turn. */
function cc(stages, { delayOnly = false } = {}) {
  const t = delayOnly ? 0 : LOST_TURN
  const touched = []
  // Decaying Shadow (MoC n1), Fleeting Veil PassiveSkill01 [0.1, 0.2, 0.5]: chance 20% per attack, Imprisonment (MCommon_Confine:
  // DisableAction for 1 turn, ModifyActionDelay 50%). Single hits: 0.2 x (0.5 + 1). The 9-hit bounce: P(at least one) with an
  // even 1/4 share = 1 - 0.8^(9/4) = 0.395, applied once (the engine's chance for a bounce is ~1 per ally).
  touched.push(...allyDelay(stages, 'Decaying Shadow', ['skill02', 'skill03'], 0.2 * (0.5 + t)))
  touched.push(...allyDelay(stages, 'Decaying Shadow', ['skill04'], (1 - 0.8 ** 2.25) * (0.5 + t)))
  // Hoolay (MoC n1), Lupine Chase (MonsterSkillConfig 203401005 [5, 1, 60]): "a high chance of inflicting Terror Grip"; Terror Grip
  // (ExtraEffect 220330102) turns into Terrified (MCommon_Fear) at the target's second turn start unless it attacks Hoolay first.
  // Upper bound: one lost turn, never dispelled; no delay part. The Skill Point loss (MCommon_FearPre MDF_LoseSP) is not run.
  if (!delayOnly) touched.push(...allyDelay(stages, 'Borisin Warhead: Hoolay', ['skill05'], 1))
  // Aurumaton Spectral Envoy (MoC n3, PF n1 wave 2): Subdue 201302002 [3.6, 0.7, 2] Reverberation 70% for 2 turns; Revert Yin and
  // Yang 201302003 [3, 0.35, 2] 35% on all; the next attack on a Reverberated ally makes it Strong Reverberation (MCommon_Shake:
  // DisableAction, MDF_ActionDelayRatio 0.7). Read as "the next attack always comes within the 2 turns": chance x (0.7 + 1).
  touched.push(...allyDelay(stages, 'Aurumaton Spectral Envoy', ['skill02'], 0.7 * (0.7 + t)))
  touched.push(...allyDelay(stages, 'Aurumaton Spectral Envoy', ['skill03'], 0.35 * (0.7 + t)))
  // Yabuli's Seed Germs (MoC n2): Fallen God's Decay (ExtraEffect 503401001) stacks on hits from Yabuli's Mark of Predation and the
  // Germs' Nip It in the Bud; at the stack cap the character is Departed ("Phantom Illusion") for its duration. Germ params
  // 503201001 [2.2, 3, 2, 3, ...] read as cap 3, 2 turns. Upper bound: every 3rd hit costs 2 turns (the stack's -1 per own ability
  // is ignored). Departed is not "delayed", so no delay-only part.
  if (!delayOnly) {
    touched.push(...allyDelay(stages, "Frenzied Beast's Seed Germ", ['skill01'], 2 / 3))
    touched.push(...allyDelay(stages, 'Blood of the Fallen God: Yabuli', ['skill01'], 2 / 3))
  }
  return touched
}

/** Item 2: enemy turns and SPD the sim does not run, as SPD (the engine has no enemy-on-enemy SPD buff or Stormride). */
function speed(stages, level) {
  const high = level === 'high'
  const touched = []
  // Rocking Rebel's Get Hyped! (501301005; Monster_W4_Claymore_02_Config: MDF_PropertyValue = Skill05[0] = 0.5 SpeedAddedRatio on
  // AllTeammate, LifeTime Skill05[4] = 1): one Decaying Shadow turn in about 2.5 Rebel turns (its 5-step pattern, 2 actions a turn)
  // at +50% SPD: 227 SPD -> about +11% average. High: every Shadow turn +50%. (After an Aha Instant the Rebel is in Frenzied
  // Rendition and Get Hyped! damages its own side instead: pessimistic for the sim, not bracketed.)
  touched.push(...scale(stages, 'Decaying Shadow', 'spd', high ? 1.5 : 1.11))
  // Meteoric Eagle's Shine Like Meteors (402201002): Stormride = an extra action at the end of the target's turn. Not in the Eagle's
  // decoded pattern; read as every other Eagle turn, about 2 Eagles up: +66 SPD-equivalent on each of the two birds (MoC n2), and on
  // the Philosophers beside the PF n2 Eagles. High: x2.
  for (const n of ['Moonlit Pegasus', 'Noontide Gryphon']) touched.push(...scale(stages, n, 'spd', high ? 2 : 1.4, 'moc-1036-12-'))
  touched.push(...scale(stages, 'Furiae Philosopher', 'spd', high ? 2 : 1.4, 'pf-2028-4-node2'))
  // Yabuli (MoC n2): PassiveSkill01[0] = 8% advance of every Seed Germ per attack on Yabuli during the ceremony; about 6 team attacks
  // per Germ turn -> +48% gauge per turn: Germ SPD x1.5 (high x2). PassiveSkill02[5] = +50% SPD while the second barrier stands:
  // Yabuli x1.25 over the fight (high x1.5).
  touched.push(...scale(stages, "Frenzied Beast's Seed Germ", 'spd', high ? 2 : 1.5))
  touched.push(...scale(stages, 'Blood of the Fallen God: Yabuli', 'spd', high ? 1.5 : 1.25))
  return touched
}

/** Item 3: AS n3 Silver Knight, the parts the stage data can express. */
function silverKnight(stages, level) {
  const [{ id, e }] = enemies(stages, 'Silver Knight of Virtuous Gallantry')
  const st = e.interactions.find(i => i.kind === 'skill-state')
  // Skill09 Strength of Honor: "Enters an unselectable state. In the next turn, use Undeniable Fate" (phase 2 pattern skill09,
  // skill10+skill16+...): no damage on the Knight from skill09 to the skill16 of its next turn (0.99: the parser's cap below 1).
  st.states.push({ by: 'skill09', name: 'Strength of Honor (bracket: unselectable)', dmg_reduction: 0.99 })
  if (level === 'high') {
    // The Shield's Taunt (Skill15, position k taunts ally k) sends single-target hits to the statues: read as half the team's damage
    // missing the Knight from Shield's Summon (skill12) to Soul Regained (skill16).
    const gh = st.states.find(s => s.by === 'skill12')
    gh.dmg_reduction = 0.5
    // Undeniable Fate (skill10, 3.2 AoE) + one more instance per Wreath stack (the Honored give 1 each, at most 4): 3.2 x 5.
    attack(e, 'skill10').multiplier = 16
  }
  return [id]
}

/** Item 4: AS n2 Guide's Fragrance of Death variants, as far as data can say. */
function guide(stages) {
  const touched = []
  // +SPD in FoD (Skill05[0] per turn): bracket x1.2 over the fight.
  touched.push(...scale(stages, 'Guide of Withering and Decay', 'spd', 1.2))
  // The Arms' Skill02 in FoD (blast 300% + Atrophy 8% Max HP), read as their only attack (upper bound: FoD all fight).
  for (const { id, e } of enemies(stages, 'The Long Arms of Sorrow')) {
    const a = attack(e, 'skill01')
    a.target = 'blast'
    a.multiplier = 3
    a.adjacent_multiplier = 3
    a.max_hp_ratio = 0.08
    a.adjacent_max_hp_ratio = 0.08
    touched.push(id)
  }
  return touched
}

/** Item 6: enemy heals, as more HP. */
function heals(stages) {
  const touched = []
  // Germ's Feedforward Control Operation (503201002 [0.02, ...]): 2% of Max HP to Yabuli about every other Germ turn, ~5 heals in an
  // Elation clear, more in a long one: Yabuli HP x1.10.
  touched.push(...scale(stages, 'Blood of the Fallen God: Yabuli', 'hp', 1.1))
  // Eclipse Wolftrooper's Gnaw heals itself in Moon Rage: +20% HP on the wolftroopers.
  touched.push(...scale(stages, 'Eclipse Wolftrooper', 'hp', 1.2))
  return touched
}

export const VARIANTS = [
  { id: 'base', item: 0, text: 'no change (the stage files as they are)', modes: ['moc', 'pf', 'as'], patch: () => [] },
  {
    id: 'cc',
    item: 1,
    text: 'crowd control on allies: delay + one lost turn per CC, data chances, aggro EV',
    modes: ['moc', 'pf'],
    patch: s => cc(s),
  },
  {
    id: 'cc-delay',
    item: 1,
    text: 'crowd control: action delay only (no lost turn)',
    modes: ['moc', 'pf'],
    patch: s => cc(s, { delayOnly: true }),
  },
  { id: 'spd', item: 2, text: 'missing enemy turns as SPD (EV reading)', modes: ['moc', 'pf'], patch: s => speed(s, 'ev') },
  { id: 'spd-high', item: 2, text: 'missing enemy turns as SPD (high reading)', modes: ['moc', 'pf'], patch: s => speed(s, 'high') },
  { id: 'cc+spd', item: '1+2', text: 'items 1 and 2 together (cc + spd)', modes: ['moc', 'pf'], patch: s => [...cc(s), ...speed(s, 'ev')] },
  { id: 'as3', item: 3, text: 'AS n3 Strength of Honor unselectable', modes: ['as'], patch: s => silverKnight(s, 'ev') },
  {
    id: 'as3-high',
    item: 3,
    text: 'AS n3 Strength of Honor + Shield Taunt (half damage) + Undeniable Fate with 4 Wreath',
    modes: ['as'],
    patch: s => silverKnight(s, 'high'),
  },
  {
    id: 'as2',
    item: 4,
    text: 'AS n2 FoD: Guide SPD x1.2, Arms Skill02 (blast + 8% Max HP Atrophy) all fight',
    modes: ['as'],
    patch: s => guide(s),
  },
  {
    id: 'tech',
    item: 5,
    text: 'Technique AoE hits (Archer 200%, Phainon 200% per wave it reaches, Sparxie 50%): NOUSR_TECHNIQUE_DAMAGE=1',
    modes: ['moc', 'pf', 'as'],
    env: { NOUSR_TECHNIQUE_DAMAGE: '1' },
    patch: () => [],
  },
  { id: 'heal', item: 6, text: 'enemy heals as HP: Yabuli x1.10, Eclipse Wolftroopers x1.2', modes: ['moc'], patch: s => heals(s) },
]

// ------------------------------------------------------------------------------------------------ running

function arg(name) {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? process.argv[i + 1] : undefined
}

function writeStages(v) {
  const stages = {}
  for (const f of fs.readdirSync(stageSrc))
    if (f.endsWith('.json')) stages[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(stageSrc, f), 'utf8'))
  const touched = [...new Set(v.patch(stages))]
  const dir = path.join(work, v.id)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  for (const [id, s] of Object.entries(stages)) fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(s, null, 2) + '\n')
  return { dir, touched }
}

function run(cmd, args, cwd, env, logFile) {
  let out
  try {
    out = execFileSync(cmd, args, {
      cwd,
      env: { ...process.env, ...env },
      encoding: 'utf8',
      maxBuffer: 1 << 28,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (e) {
    out = `${e.stdout ?? ''}\n${e.stderr ?? ''}\nEXIT ${e.status}`
  }
  fs.writeFileSync(logFile, out)
  return out
}

function teamNode(r) {
  return {
    cleared: r.cleared,
    cycle: r.cycle,
    game: r.cleared && r.mode !== 'as' && r.mode !== 'pf' ? r.cycle - 1 : undefined,
    av: r.clearedAt === undefined ? undefined : +r.clearedAt.toFixed(1),
    points: r.points,
    downed: r.downed,
    setting: r.setting,
  }
}

function summarizeStarward(file) {
  const j = JSON.parse(fs.readFileSync(file, 'utf8'))
  const matrix = {}
  for (const [team, nodes] of Object.entries(j.base.matrix)) matrix[team] = nodes.map(teamNode)
  const rosters = j.base.rosters.slice(0, 6).map(r => ({
    teams: r.teams,
    cycles: r.totals.cycles,
    points: r.totals.points,
    tier: r.totals.tier,
    range: r.range,
    nodes: r.nodes.map(n => n.points ?? (n.cleared ? n.cycle - 1 : null)),
  }))
  return { matrix, rosters, current: j.current }
}

function summarizeAnchors(out) {
  return out
    .split('\n')
    .filter(l => /^(PASS|GAP|PROMOTE|FAIL|KNOWN-FAIL|FIXED|SKIP)\s/.test(l) && !/screen-/.test(l))
    .map(l => l.replace(/\s+/g, ' ').trim())
}

function summarizeP46(file) {
  const j = JSON.parse(fs.readFileSync(file, 'utf8'))
  return j.runs.map(r => ({
    team: r.team,
    cleared: r.stage.cleared,
    clearCycle: r.stage.clear_cycle,
    gameCycles: r.stage.cleared ? r.stage.clear_cycle - 1 : null,
    at: r.stage.cleared_at === undefined ? null : +r.stage.cleared_at.toFixed(1),
    waves: r.stage.waves.map(w => (w.cleared_at === undefined ? null : +w.cleared_at.toFixed(1))),
    downed: r.downed.map(d => d.member),
  }))
}

function main() {
  const only = arg('only') === undefined ? undefined : new RegExp(arg('only'))
  const date = new Date().toISOString().slice(0, 10)
  const outFile = arg('out') ?? path.join(here, `results-${date}.json`)
  fs.mkdirSync(logs, { recursive: true })
  const prev = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : { variants: {} }
  const result = {
    made: new Date().toISOString(),
    note: 'gap-measure-stage brackets: measurement only (brackets.mjs header)',
    variants: prev.variants ?? {},
  }
  for (const v of VARIANTS) {
    if (only && !only.test(v.id)) continue
    const { dir, touched } = writeStages(v)
    const env = { NOUSR_STAGE_DIR: dir, ...(v.env ?? {}) }
    const entry = { item: v.item, text: v.text, env: Object.keys(v.env ?? {}), stagesTouched: touched, starward: {} }
    for (const m of v.modes) {
      const json = path.join(logs, `${v.id}-${m}.json`)
      run(
        process.execPath,
        ['dist/optimize.js', '--starward', PERIODS[m], '--no-optimize', '--workers', '3', '--no-cache', '--json', json],
        path.join(root, 'framework', 'optimizer'),
        env,
        path.join(logs, `${v.id}-${m}.log`),
      )
      entry.starward[m] = summarizeStarward(json)
    }
    entry.anchors = summarizeAnchors(
      run(
        process.execPath,
        [path.join(root, 'framework', 'validation', 'anchors', 'run.mjs')],
        root,
        env,
        path.join(logs, `${v.id}-anchors.log`),
      ),
    )
    const p46 = path.join(logs, `${v.id}-p46.json`)
    run(
      process.execPath,
      ['dist/cli.js', 'run', '../../framework/nousr/archer-lc-moc12-node1.scenario.json', '--no-color', '-o', p46],
      nousr,
      env,
      path.join(logs, `${v.id}-p46.log`),
    )
    entry.p46 = summarizeP46(p46)
    result.variants[v.id] = entry
    console.log(`${v.id}: done (${touched.length} stage edits)`)
    fs.writeFileSync(outFile, JSON.stringify(result, null, 1) + '\n')
  }
}

// ------------------------------------------------------------------------------------------------ report (--report <results.json>)

const cell = c =>
  c === undefined
    ? '-'
    : !c.cleared
      ? `not cleared${c.downed ? `, ${c.downed} down` : ''}${c.points !== undefined ? ` (${c.points})` : ''}`
      : `${c.points !== undefined ? c.points : `${c.game} (${c.av} AV)`}${c.downed ? `, ${c.downed} down` : ''}`
const rosterLine = r => `${r.teams.join(' / ')} = ${r.points ?? r.cycles} (${r.nodes.join('+')})`

function report(file) {
  const res = JSON.parse(fs.readFileSync(file, 'utf8'))
  const base = res.variants.base
  const lines = []
  for (const [id, v] of Object.entries(res.variants)) {
    if (id === 'base') continue
    lines.push(`\n## ${id} (item ${v.item}): ${v.text}`)
    for (const [m, sw] of Object.entries(v.starward)) {
      const b = base.starward[m]
      const changed = []
      for (const [team, nodes] of Object.entries(sw.matrix))
        nodes.forEach((c, i) => {
          const o = b.matrix[team]?.[i]
          if (JSON.stringify({ ...o, setting: 0 }) !== JSON.stringify({ ...c, setting: 0 }))
            changed.push(`${team} n${i + 1}: ${cell(o)} -> ${cell(c)}`)
        })
      lines.push(`- ${m}: ${changed.length} team x node cells changed`)
      for (const c of changed) lines.push(`  - ${c}`)
      lines.push(`  - best roster: base ${rosterLine(b.rosters[0])}; variant ${rosterLine(sw.rosters[0])}`)
      lines.push(`  - variant runner-up: ${sw.rosters[1] ? rosterLine(sw.rosters[1]) : '-'}`)
    }
    const bAnch = new Map(base.anchors.map(a => [a.split(' ')[1], a]))
    for (const a of v.anchors) if (bAnch.get(a.split(' ')[1]) !== a) lines.push(`- anchor: ${a}`)
    const bp = base.p46[0],
      vp = v.p46[0]
    lines.push(
      `- P46: base ${bp.cleared ? `${bp.gameCycles} cycles used, waves ${bp.waves.join(' / ')} AV` : 'not cleared'}${bp.downed.length ? `, down ${bp.downed.join(',')}` : ''}; variant ${vp.cleared ? `${vp.gameCycles} cycles used, waves ${vp.waves.join(' / ')} AV` : `not cleared (waves ${vp.waves.join(' / ')})`}${vp.downed.length ? `, down ${vp.downed.join(',')}` : ''}`,
    )
  }
  console.log(lines.join('\n'))
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (arg('report') !== undefined) report(arg('report'))
  else main()
}
