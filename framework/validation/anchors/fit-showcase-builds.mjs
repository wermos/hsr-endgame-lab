#!/usr/bin/env node
// The builds of the showcase anchors (other players' recorded clears, framework/validation/showcases/*.md): writes each showcase
// scenario's inline `account` (an HSR-Scanner v4 shape) so that the Fribbels stat pipeline (framework/relics oracle, the code
// predict.ts uses) gives the creator's build-screen stats. One synthetic +15 five-star relic per slot carries the screen's sets
// and the main stats read or inferred (SPECS below, from the showcase md section 2); the substats are solved so each screen
// stat lands in the middle of its displayed step (flat floored, percentages truncated). A stat the main stats, sets, traces and
// light cone already exceed cannot be lowered: it is printed as MISSED and named in the scenario's notes.
// EXACT PIECES (2026-12-08): a member with `subs` (the build card's substats per slot, as the card shows them) is not solved. Each
// substat line becomes the five-star roll (count, step) whose displayed value is the card's (value = base x count + step size x
// step, the export's v4 `count` / `step`; bases and step sizes as in the account exports, `ROLL`). Where the display leaves the
// steps open (SPD 6 = 6.0 / 6.3 / 6.6 / 6.9), the lines of one screen stat take the steps that put the screen value in the middle of
// its displayed step; a stat with no screen value takes each line's middle candidate. A relic whose counts do not add up to 8 or
// 9 (a +15 piece: 3 or 4 lines plus 5 upgrades) is printed as a WARNING.
//
//   node framework/validation/anchors/fit-showcase-builds.mjs           rewrite the accounts
//   node framework/validation/anchors/fit-showcase-builds.mjs --check   compare only (exit 1 if a scenario would change)
//
// Needs framework/relics/dist (the relic bundle). Everything else in the scenario files (line-up, policy, notes) is hand-written.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..', '..', '..')
const relicsDist = path.join(root, 'framework', 'relics', 'dist')
const chunk = fs.readFileSync(path.join(relicsDist, 'predict.js'), 'utf8').match(/\.\/assets\/(oracle-[^"']+\.js)/)?.[1]
if (!chunk) throw new Error('framework/relics/dist/predict.js does not import an oracle chunk: rebuild the relic bundle')
const { t: makeOracle } = await import(pathToFileURL(path.join(relicsDist, 'assets', chunk)).href)

// Relic sets used below: id and name as NouSR's equipment modules register them (tools/nousr/src/equipment/).
const SETS = {
  genius: ['108', 'Genius of Brilliant Stars'],
  tengoku: ['324', 'Tengoku@Livestream'],
  scholar: ['122', 'Scholar Lost in Erudition'],
  lushaka: ['317', 'Lushaka, the Sunken Seas'],
  eagle: ['110', 'Eagle of Twilight Line'],
  vonwacq: ['308', 'Sprightly Vonwacq'],
  wrd: ['127', 'World-Remaking Deliverer'],
  rutilant: ['309', 'Rutilant Arena'],
  amphoreus: ['323', 'Amphoreus, the Eternal Land'],
  diviner: ['130', 'Diviner of Distant Reach'],
  messenger: ['114', 'Messenger Traversing Hackerspace'],
  egmg: ['129', 'Ever-Glorious Magical Girl'],
  dreamlit: ['133', 'Dreamlit Actor'],
  punklorde: ['325', 'Punklorde Stage Zero'],
}
const SLOTS = ['Head', 'Hands', 'Body', 'Feet', 'Planar Sphere', 'Link Rope']
/** Oracle panel key -> substat key as the export writes it ("_" = percent, value in percent units). */
const SUB = {
  HP: 'HP_',
  ATK: 'ATK_',
  DEF: 'DEF_',
  SPD: 'SPD',
  CR: 'CRIT Rate_',
  CD: 'CRIT DMG_',
  BE: 'Break Effect_',
  EHR: 'Effect Hit Rate_',
  RES: 'Effect RES_',
}
const FLAT = new Set(['HP', 'ATK', 'DEF', 'SPD'])
/** A substat the game never rolls on a relic with this main stat. */
const clash = (main, slot, key) =>
  (key === 'HP_' && main === 'HP' && slot !== 'Head') ||
  (key === 'ATK_' && main === 'ATK' && slot !== 'Hands') ||
  (key === 'DEF_' && main === 'DEF') ||
  (key === 'SPD' && main === 'SPD') ||
  (key === 'CRIT Rate_' && main === 'CRIT Rate') ||
  (key === 'CRIT DMG_' && main === 'CRIT DMG') ||
  (key === 'Effect Hit Rate_' && main === 'Effect Hit Rate') ||
  (key === 'Break Effect_' && main === 'Break Effect')

const CH = {
  archer: { id: '1015', name: 'Archer' },
  rin: { id: '1508', name: 'Rin Tohsaka' },
  sparkle: { id: '1306', name: 'Sparkle', av: 1 },
  rmc: { id: '8008', name: 'Trailblazer (Remembrance)' },
  sw: { id: '1506', name: 'Silver Wolf LV.999' },
  pearl: { id: '1503', name: 'Pearl' },
  emc: { id: '8010', name: 'Trailblazer (Elation)' },
  yaoguang: { id: '1502', name: 'Yao Guang' },
}
const four = (s4, planar) => [s4, s4, s4, s4, planar, planar]

/**
 * Per scenario file: each member's eidolon, light cone [id, superimposition], set per slot, main stat per slot and the screen
 * stats (only the ones the md records). Archer's and Rin's signatures, The Hell Where Ideals Burn 23046 and Flickering Stars
 * 23061, are registered since NouSR 8d2981d (2026-12-08; before that they were replaced by 23056 S1 / 24004 S5): 6-cost per the
 * user (2026-12-08, the thumbnails were not opened), 5-cost as read (S1).
 */
const SPECS = {
  'showcase-archer-6cost-Kmh-lVAP9SA.scenario.json': [
    {
      ...CH.archer,
      eidolon: 1,
      lc: ['23046', 1],
      sets: four('genius', 'tengoku'),
      mains: ['HP', 'ATK', 'CRIT Rate', 'ATK', 'Quantum DMG Boost', 'ATK'],
      target: { HP: 3252, ATK: 2905, DEF: 1154, SPD: 111, CR: 103.1, CD: 143.7, BE: 18.1, EHR: 8.2 },
    },
    {
      ...CH.rin,
      eidolon: 1,
      lc: ['23061', 1],
      sets: four('scholar', 'lushaka'),
      mains: ['HP', 'ATK', 'CRIT Rate', 'ATK', 'HP', 'Energy Regeneration Rate'],
      target: { HP: 3752, ATK: 2778, DEF: 1011, SPD: 111, CR: 92.8, CD: 163.7, BE: 10.3, EHR: 7.3, RES: 14.6 },
    },
    {
      ...CH.sparkle,
      eidolon: 0,
      lc: ['21018', 5],
      sets: four('eagle', 'vonwacq'),
      mains: ['HP', 'ATK', 'CRIT DMG', 'SPD', 'HP', 'Energy Regeneration Rate'],
      target: { HP: 5037, ATK: 1593, DEF: 960, SPD: 161, CR: 20.2, CD: 162.7, BE: 6.4, EHR: 11.2 },
    },
    {
      ...CH.rmc,
      eidolon: 6,
      lc: ['22006', 5],
      sets: four('wrd', 'vonwacq'),
      mains: ['HP', 'ATK', 'CRIT DMG', 'SPD', 'HP', 'Energy Regeneration Rate'],
      target: { HP: 3829, ATK: 1778, DEF: 1331, SPD: 154, CR: 19.1, CD: 224.0, BE: 27.8, EHR: 19.4 },
    },
  ],
  'showcase-archer-5cost-YqYgvuCGa_Y.scenario.json': [
    {
      ...CH.archer,
      eidolon: 0,
      lc: ['23046', 1],
      sets: four('genius', 'rutilant'),
      mains: ['HP', 'ATK', 'CRIT Rate', 'ATK', 'Quantum DMG Boost', 'ATK'],
      target: { HP: 3296, ATK: 2970, DEF: 1216, SPD: 105, CR: 92.0, CD: 156.9 },
    },
    {
      ...CH.sparkle,
      eidolon: 0,
      lc: ['21018', 5],
      sets: four('eagle', 'vonwacq'),
      mains: ['HP', 'ATK', 'CRIT DMG', 'SPD', 'DEF', 'Energy Regeneration Rate'],
      target: { HP: 4149, ATK: 1398, DEF: 1411, SPD: 169, CR: 5.0, CD: 162.1 },
    },
    {
      ...CH.rmc,
      eidolon: 6,
      lc: ['22006', 5],
      sets: four('wrd', 'amphoreus'),
      mains: ['HP', 'ATK', 'CRIT DMG', 'SPD', 'HP', 'Energy Regeneration Rate'],
      target: { HP: 3925, ATK: 1400, DEF: 1202, SPD: 158, CR: 26.8, CD: 192.3 },
    },
    {
      ...CH.rin,
      eidolon: 0,
      lc: ['23061', 1],
      sets: ['diviner', 'diviner', 'messenger', 'messenger', 'lushaka', 'lushaka'],
      mains: ['HP', 'ATK', 'CRIT Rate', 'SPD', 'ATK', 'Energy Regeneration Rate'],
      target: { HP: 3196, ATK: 2756, DEF: 1159, SPD: 170, CR: 78.0, CD: 123.5 },
    },
  ],
  // Exact pieces from the HoYoLAB build cards (showcase md, "Build cards", 5:20-5:39; sets read out by the user 2026-12-08).
  'showcase-elation-yabuli-eqjwj4MGFIU.scenario.json': [
    {
      ...CH.sw,
      eidolon: 0,
      lc: ['23057', 1],
      sets: four('egmg', 'punklorde'),
      mains: ['HP', 'ATK', 'CRIT Rate', 'SPD', 'DEF', 'HP'],
      subs: [
        { HP_: 7.7, DEF_: 4.3, SPD: 6, 'CRIT DMG_': 16.8 },
        { DEF: 21, SPD: 5, 'CRIT DMG_': 18.1, 'CRIT Rate_': 5.8 },
        { ATK: 35, DEF: 19, SPD: 6, 'CRIT DMG_': 18.7 },
        { HP_: 10.8, 'CRIT Rate_': 5.5, 'CRIT DMG_': 18.1, 'Break Effect_': 5.1 },
        { ATK_: 4.3, 'CRIT Rate_': 5.8, 'CRIT DMG_': 6.4, SPD: 9 },
        { ATK_: 8.2, 'CRIT Rate_': 11.9, 'CRIT DMG_': 12.3, 'Break Effect_': 6.4 },
      ],
      target: { HP: 4284, ATK: 1361, DEF: 1914, SPD: 191, CR: 85.2, CD: 156.7, BE: 11.6, EHR: 0, RES: 0 },
    },
    {
      ...CH.emc,
      eidolon: 6,
      lc: ['24006', 1],
      sets: four('dreamlit', 'vonwacq'),
      mains: ['HP', 'ATK', 'Outgoing Healing Boost', 'SPD', 'DEF', 'Energy Regeneration Rate'],
      subs: [
        { ATK: 19, DEF_: 8.6, 'CRIT DMG_': 11.6, SPD: 7 },
        { SPD: 6, 'CRIT DMG_': 17.4, 'Effect Hit Rate_': 7.7, 'Effect RES_': 3.8 },
        { HP: 105, SPD: 6, 'Effect RES_': 3.4, 'CRIT Rate_': 2.9 },
        { HP_: 12.9, DEF_: 9.7, 'CRIT DMG_': 5.1, HP: 76 },
        { HP: 84, SPD: 9, 'Effect Hit Rate_': 3.8, 'Effect RES_': 4.3 },
        { SPD: 6, 'CRIT DMG_': 12.3, 'Break Effect_': 6.4, HP: 80 },
      ],
      target: { HP: 3204, ATK: 1623, DEF: 1772, SPD: 174, CR: 14.6, CD: 96.6, BE: 6.4, EHR: 11.6, RES: 11.6 },
    },
    {
      ...CH.yaoguang,
      eidolon: 1,
      lc: ['23054', 1],
      sets: four('diviner', 'vonwacq'),
      mains: ['HP', 'ATK', 'HP', 'SPD', 'ATK', 'Energy Regeneration Rate'],
      subs: [
        { HP_: 3.4, SPD: 12, 'CRIT Rate_': 3.2, ATK_: 3.8 },
        { ATK_: 3.8, SPD: 9, 'Break Effect_': 5.8, 'CRIT Rate_': 5.5 },
        { SPD: 9, 'CRIT Rate_': 5.5, 'Effect RES_': 3.8, DEF_: 4.3 },
        { ATK: 35, 'CRIT DMG_': 23.3, 'Effect RES_': 3.8, 'Break Effect_': 11.0 },
        { HP: 76, ATK: 19, 'Effect RES_': 7.7, SPD: 7 },
        { ATK_: 7.3, SPD: 4, 'CRIT DMG_': 16.8, 'Effect RES_': 3.4 },
      ],
      target: { HP: 4155, ATK: 1982, DEF: 1235, SPD: 201, CR: 37.9, CD: 90.1, BE: 16.8, EHR: 0, RES: 19.0 },
    },
    {
      ...CH.pearl,
      eidolon: 0,
      lc: ['21064', 5],
      sets: four('eagle', 'vonwacq'),
      mains: ['HP', 'ATK', 'DEF', 'SPD', 'DEF', 'Energy Regeneration Rate'],
      subs: [
        { DEF: 19, DEF_: 9.7, 'Effect RES_': 7.7, SPD: 7 },
        { HP_: 7.7, DEF_: 5.4, SPD: 6, 'CRIT Rate_': 6.1 },
        { HP_: 12.0, ATK_: 8.6, SPD: 5, 'Effect RES_': 7.7 },
        { ATK: 38, HP_: 11.2, ATK_: 4.3, DEF_: 9.7 },
        { DEF: 40, SPD: 5, 'Break Effect_': 6.4, ATK_: 10.3 },
        { ATK: 42, DEF_: 12.9, 'Break Effect_': 5.8, 'Effect Hit Rate_': 7.3 },
      ],
      target: { HP: 3392, ATK: 1594, DEF: 3076, SPD: 157, CR: 11.1, CD: 50.0, BE: 12.3, EHR: 7.3, RES: 25.5 },
    },
  ],
}

const showStat = (k, v) => (FLAT.has(k) ? String(Math.floor(v + 1e-6)) : (Math.floor(1000 * v + 1e-3) / 10).toFixed(1))

/** Five-star substat rolls by export key: [value per count, value per step] (the account exports' count / step / value). */
const ROLL = {
  HP: [33.87004, 4.233755],
  ATK: [16.93502, 2.116875],
  DEF: [16.93502, 2.116875],
  HP_: [3.456, 0.432],
  ATK_: [3.456, 0.432],
  DEF_: [4.32, 0.54],
  SPD: [2, 0.3],
  'CRIT Rate_': [2.592, 0.324],
  'CRIT DMG_': [5.184, 0.648],
  'Effect Hit Rate_': [3.456, 0.432],
  'Effect RES_': [3.456, 0.432],
  'Break Effect_': [5.184, 0.648],
}
/** A substat as a relic shows it (framework/relics/display.ts): percentages truncated to one decimal, flat values floored. */
const showLine = (key, v) => (key.endsWith('_') ? Math.floor(v * 10 + 1e-6) / 10 : Math.floor(v + 1e-6))
/** The rolls (count, step) whose value shows as `shown`. */
function rollsShowing(key, shown) {
  const [base, step] =
    ROLL[key] ??
    (() => {
      throw new Error(`no roll table for substat ${key}`)
    })()
  const out = []
  for (let count = 1; count <= 6; count++) {
    for (let k = 0; k <= 2 * count; k++) {
      const value = base * count + step * k
      if (Math.abs(showLine(key, value) - shown) < 1e-9) out.push({ key, count, step: k, value: Number(value.toFixed(5)) })
    }
  }
  if (!out.length) throw new Error(`no five-star roll of ${key} shows as ${shown}`)
  return out
}
/** Screen stat -> the substat keys that move it. */
const MOVES = {
  HP: ['HP_', 'HP'],
  ATK: ['ATK_', 'ATK'],
  DEF: ['DEF_', 'DEF'],
  SPD: ['SPD'],
  CR: ['CRIT Rate_'],
  CD: ['CRIT DMG_'],
  BE: ['Break Effect_'],
  EHR: ['Effect Hit Rate_'],
  RES: ['Effect RES_'],
}

/** A member with the card's substats: each line's roll chosen as the header says. */
function exact(c, relics, o) {
  const lines = []
  relics.forEach((r, i) => {
    for (const [key, shown] of Object.entries(c.subs[i])) {
      if (clash(r.mainstat, r.slot, key)) throw new Error(`${c.name} ${r.slot}: ${key} cannot sit on a ${r.mainstat} main stat`)
      lines.push({ relic: i, key, options: rollsShowing(key, shown) })
    }
  })
  const pick = new Map(lines.map(l => [l, l.options[Math.floor((l.options.length - 1) / 2)]]))
  const build = () => relics.map((r, i) => ({ ...r, substats: lines.filter(l => l.relic === i).map(l => ({ ...pick.get(l) })) }))
  const missed = []
  for (const [k, keys] of Object.entries(MOVES)) {
    const own = lines.filter(l => keys.includes(l.key))
    if (!own.length || c.target[k] === undefined) continue
    // Every combination of the stat's lines (a handful each): the one whose panel value is nearest the middle of the screen step.
    const aim = FLAT.has(k) ? c.target[k] + 0.5 : (c.target[k] + 0.05) / 100
    let best
    const walk = j => {
      if (j === own.length) {
        const v = o.panel(build())[k]
        const d = Math.abs(v - aim)
        if (!best || d < best.d - 1e-12) best = { d, v, choice: own.map(l => pick.get(l)) }
        return
      }
      for (const opt of own[j].options) {
        pick.set(own[j], opt)
        walk(j + 1)
      }
    }
    walk(0)
    own.forEach((l, j) => pick.set(l, best.choice[j]))
    if (showStat(k, best.v) !== showStat(k, aim)) missed.push(`${k} ${showStat(k, best.v)} vs screen ${c.target[k]}`)
  }
  const out = build()
  const warnings = out
    .map((r, i) => [SLOTS[i], r.substats.reduce((n, x) => n + x.count, 0)])
    .filter(([, n]) => n !== 8 && n !== 9)
    .map(([slot, n]) => `${slot}: ${n} rolls (a +15 piece has 8 or 9)`)
  return { relics: out, missed, warnings }
}

/** One member: its character, light cone and six relics, with the substats solved. */
function fit(c, uidBase) {
  const relics = SLOTS.map((slot, i) => ({
    set_id: SETS[c.sets[i]][0],
    name: SETS[c.sets[i]][1],
    slot,
    rarity: 5,
    level: 15,
    mainstat: c.mains[i],
    substats: [],
    location: c.id,
    _uid: String(uidBase + i),
  }))
  const character = { id: c.id, name: c.name, level: 80, ascension: 6, eidolon: c.eidolon, ability_version: c.av ?? 0 }
  const lightCone = { id: c.lc[0], level: 80, ascension: 6, superimposition: c.lc[1], location: c.id, _uid: String(uidBase + 9) }
  const o = makeOracle({ source: 'reliquary_archiver', characters: [character], light_cones: [lightCone], relics }, c.id, [])
  if (c.subs) {
    const e = exact(c, relics, o)
    const p = o.panel(e.relics)
    const report = Object.entries(c.target)
      .map(
        ([k, shown]) =>
          `${k} ${showStat(k, p[k])}${showStat(k, p[k]) === showStat(k, FLAT.has(k) ? shown + 0.5 : (shown + 0.05) / 100) ? '' : ` (screen ${shown})`}`,
      )
      .join(', ')
    return { character, lightCone, relics: e.relics, report, missed: [...e.missed, ...e.warnings.map(w => `WARNING ${w}`)] }
  }
  const copy = () => relics.map(r => ({ ...r, substats: [...r.substats] }))
  const p0 = o.panel(copy())
  const needs = []
  const missed = []
  for (const [k, shown] of Object.entries(c.target)) {
    const key = SUB[k]
    const aim = FLAT.has(k) ? shown + 0.5 : (shown + 0.05) / 100 // the middle of the displayed step
    const probe = copy()
    probe[0] = { ...probe[0], substats: [{ key, value: 1 }] } // Head: flat HP main, so any of these keys may sit on it
    const slope = o.panel(probe)[k] - p0[k] // stats are linear in their own substat
    const need = (aim - p0[k]) / slope
    if (need < 0) missed.push(`${k} ${showStat(k, p0[k])} with no substats vs screen ${shown}`)
    else if (need > 0) needs.push([key, need])
  }
  // Spread each substat over the relics with the fewest substats that may carry it (at most 4 per relic).
  const spread = needs.length > 6 ? 2 : 3
  for (const [key, need] of needs) {
    const room = relics
      .filter(r => !clash(r.mainstat, r.slot, key) && r.substats.length < 4)
      .sort((a, b) => a.substats.length - b.substats.length)
      .slice(0, spread)
    if (!room.length) throw new Error(`${c.name}: no relic can carry ${key}`)
    for (const r of room) r.substats.push({ key, value: Number((need / room.length).toFixed(4)) })
  }
  const p = o.panel(copy())
  const report = Object.entries(c.target)
    .map(
      ([k, shown]) =>
        `${k} ${showStat(k, p[k])}${showStat(k, p[k]) === showStat(k, FLAT.has(k) ? shown + 0.5 : (shown + 0.05) / 100) ? '' : ` (screen ${shown})`}`,
    )
    .join(', ')
  return { character, lightCone, relics, report, missed }
}

const check = process.argv.includes('--check')
let changed = 0
for (const [file, members] of Object.entries(SPECS)) {
  const at = path.join(here, 'scenarios', file)
  const scenario = JSON.parse(fs.readFileSync(at, 'utf8'))
  const account = {
    source: 'reliquary_archiver',
    build: 'showcase (fit-showcase-builds.mjs)',
    version: 4,
    characters: [],
    light_cones: [],
    relics: [],
  }
  console.log(file)
  members.forEach((c, i) => {
    const f = fit(c, 1000 * (i + 1))
    account.characters.push(f.character)
    account.light_cones.push(f.lightCone)
    account.relics.push(...f.relics)
    console.log(`  ${c.name}: ${f.report}${f.missed.length ? `; MISSED: ${f.missed.join('; ')}` : ''}`)
  })
  const text = `${JSON.stringify({ ...scenario, account }, null, 2)}\n`
  if (text !== fs.readFileSync(at, 'utf8')) {
    changed++
    if (!check) fs.writeFileSync(at, text)
    console.log(`  ${check ? 'WOULD CHANGE' : 'written'}`)
  }
}
if (check) process.exitCode = changed ? 1 : 0
