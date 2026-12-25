// Relic farming domains from the datamine: which two sets each Cavern of Corrosion and each Planar Ornament Extraction
// (Divergent Universe) drops, its Trailblaze Power cost, and its name. Writes framework/relics/domains.json (committed).
//
//   cd tools/nousr
//   node tools/gamedata/fetch.mjs 957e082 --extra ExcelOutput/CocoonConfig.json ExcelOutput/MappingInfo.json \
//     ExcelOutput/ItemConfig.json ExcelOutput/RelicConfig.json ExcelOutput/RogueTournCocoonConfig.json \
//     ExcelOutput/RogueTournMiscDisplay.json ExcelOutput/WorldLevelConfig.json ExcelOutput/ActivityFarmMultipleDrop.json
//   node ../../framework/relics/domains.mjs [--check]        (--check: fail if domains.json would change)
// (With the whole datamine checked out, `fetch.mjs --full`, the --extra step is not needed: lib.mjs `readTable` falls back to
// .gamedata-full/ for a table the other folders lack.)
//
// Reading (tables at the pinned commit, .gamedata/SOURCE.txt):
//  - Max Equilibrium = the highest `Level` in WorldLevelConfig (6). Every domain field is read at that world level.
//  - Cavern of Corrosion = CocoonConfig rows with FarmType RELIC (one row per world level). Cost = StaminaCost. Name and
//    sets = the MappingInfo row with the same ID and world level: Name via the TextMap, and the DisplayItemList entries
//    whose ItemConfig row is ItemSubType "RelicSetShowOnly" (CustomDataList[0] = the relic set id). These display
//    items are what the domain screen shows as its drops; the DropList ids are server-side drop pools (not in any client
//    table at this commit), so drop counts are NOT in the data (see drops.ts for the drop model and its sources).
//  - Planar Ornament Extraction = RogueTournCocoonConfig rows (one per Difficulty, WorldLevel). Cost = StaminaCost
//    (RogueKeyCost = Immersifiers, the alternative payment). Sets = its own DisplayItemList, read as above.
//    Name = RogueTournMiscDisplay[DisplayID].DisplayContent: INFERRED link (the table has rows 201..215 for exactly the
//    15 DisplayIDs; the texts are the extraction stages' boss names, e.g. "Untoppled Walls").
//  - Slots = the RelicConfig `Type`s of the set's 5-star BASIC rows (HEAD/HAND/BODY/FOOT or NECK/OBJECT).
//  - Multiple-drop events (ActivityFarmMultipleDrop: "Realm of the Strange" x2/x3 for RELIC, "Planar Fissure" for ROGUE)
//    are listed under `multipleDrop`; which one is live is a schedule question the data does not answer here.
//  - No "pick your set" farm exists in these tables at this commit: no other FarmType drops relics; RelicComposeConfig only
//    lists 12 "Relic Coffret" gift items for the 1.0 sets (synthesis, not a domain).
// Fails loudly on a missing table, an unresolved text, a domain without exactly two sets, or a set in two domains.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, readTable } from '../../tools/nousr/tools/gamedata/lib.mjs'

const HSR = resolve(import.meta.dirname, '../..')
const BASE = resolve(HSR, 'tools/nousr/.gamedata')
const EXTRA = resolve(HSR, 'tools/nousr/.gamedata-stages/ExcelOutput')
const OUT = resolve(import.meta.dirname, 'domains.json')
const FETCH = 'cd tools/nousr && node tools/gamedata/fetch.mjs 957e082 --extra'

function table(dir, name) {
  try {
    return readTable(dir, name)
  } catch (e) {
    if (e.code === 'ENOENT')
      throw new Error(`missing table ${name}.json in ${dir} and .gamedata-full/: ${FETCH} ExcelOutput/${name}.json (or fetch.mjs --full)`)
    throw e
  }
}
if (!existsSync(`${BASE}/SOURCE.txt`)) throw new Error(`missing .gamedata/SOURCE.txt: ${FETCH.replace(' --extra', '')}`)
const commit = readFileSync(`${BASE}/SOURCE.txt`, 'utf8').split(' ')[0].trim()
const { t } = open(BASE)
const text = (ref, where) => {
  const s = t(ref)
  if (!s) throw new Error(`no TextMapEN entry for ${where} (hash ${ref?.Hash})`)
  return s.replace(/<[^>]+>/g, '')
}

const cocoons = table(EXTRA, 'CocoonConfig')
const mapping = table(EXTRA, 'MappingInfo')
const items = new Map(table(EXTRA, 'ItemConfig').map(i => [i.ID, i]))
const relicRows = table(EXTRA, 'RelicConfig')
const tourn = table(EXTRA, 'RogueTournCocoonConfig')
const tournNames = new Map(table(EXTRA, 'RogueTournMiscDisplay').map(d => [d.DisplayID, d]))
const maxWl = Math.max(...table(EXTRA, 'WorldLevelConfig').map(w => w.Level ?? 0))
const multiDrop = table(EXTRA, 'ActivityFarmMultipleDrop')
const setRows = new Map(table(BASE, 'RelicSetConfig').map(s => [s.SetID, s]))

const SLOT = { HEAD: 'Head', HAND: 'Hands', BODY: 'Body', FOOT: 'Feet', NECK: 'Planar Sphere', OBJECT: 'Link Rope' }
const SLOT_ORDER = Object.values(SLOT)
function slotsOf(setId) {
  const types = [
    ...new Set(relicRows.filter(r => r.SetID === setId && r.Rarity === 'CombatPowerRelicRarity5' && r.Mode === 'BASIC').map(r => r.Type)),
  ]
  const slots = types.map(
    ty =>
      SLOT[ty] ??
      (() => {
        throw new Error(`RelicConfig set ${setId}: unknown Type ${ty}`)
      })(),
  )
  if (!slots.length) throw new Error(`RelicConfig: no 5-star BASIC rows for set ${setId}`)
  return slots.sort((a, b) => SLOT_ORDER.indexOf(a) - SLOT_ORDER.indexOf(b))
}
function setsOf(displayItems, where) {
  const ids = [
    ...new Set(
      (displayItems ?? [])
        .map(d => items.get(d.ItemID))
        .filter(i => i?.ItemSubType === 'RelicSetShowOnly')
        .map(i => i.CustomDataList?.[0]),
    ),
  ]
  if (ids.length !== 2 || ids.some(id => !setRows.has(id)))
    throw new Error(`${where}: expected two relic sets in DisplayItemList, got ${JSON.stringify(ids)}`)
  return ids.sort((a, b) => a - b).map(id => ({ id: String(id), name: text(setRows.get(id).SetName, `RelicSetConfig ${id} SetName`) }))
}
function sameSlots(sets, where) {
  const s = sets.map(x => slotsOf(Number(x.id)).join(','))
  if (s[0] !== s[1]) throw new Error(`${where}: the two sets have different slots (${s.join(' vs ')})`)
  return s[0].split(',')
}

const domains = []
const SET_SRC = 'ItemConfig ItemSubType RelicSetShowOnly CustomDataList[0] -> RelicSetConfig SetName -> TextMapEN'
for (const id of [...new Set(cocoons.filter(c => c.FarmType === 'RELIC').map(c => c.ID))].sort((a, b) => a - b)) {
  const row = cocoons.find(c => c.ID === id && c.WorldLevel === maxWl)
  if (!row) throw new Error(`CocoonConfig ${id}: no row at WorldLevel ${maxWl}`)
  const m = mapping.find(x => x.ID === row.MappingInfoID && x.WorldLevel === maxWl)
  if (!m) throw new Error(`MappingInfo ${row.MappingInfoID}: no row at WorldLevel ${maxWl}`)
  const where = `MappingInfo ID ${m.ID} WorldLevel ${maxWl}`
  const sets = setsOf(m.DisplayItemList, where)
  domains.push({
    id: `cavern-${id}`,
    kind: 'cavern',
    name: text(m.Name, `${where} Name`),
    tpCost: row.StaminaCost,
    sets,
    slots: sameSlots(sets, where),
    source: {
      name: `ExcelOutput/MappingInfo.json ID ${m.ID} WorldLevel ${maxWl} Name -> TextMapEN`,
      tpCost: `ExcelOutput/CocoonConfig.json ID ${id} WorldLevel ${maxWl} StaminaCost`,
      sets: `ExcelOutput/MappingInfo.json ID ${m.ID} WorldLevel ${maxWl} DisplayItemList -> ${SET_SRC}`,
      slots: "ExcelOutput/RelicConfig.json Type of the sets' CombatPowerRelicRarity5 BASIC rows",
    },
  })
}
for (const id of [...new Set(tourn.map(c => c.ID))].sort((a, b) => a - b)) {
  const row = tourn.filter(c => c.ID === id && c.WorldLevel === maxWl)
  if (row.length !== 1) throw new Error(`RogueTournCocoonConfig ${id}: ${row.length} rows at WorldLevel ${maxWl}, expected 1`)
  const r = row[0]
  const where = `RogueTournCocoonConfig ID ${id} WorldLevel ${maxWl}`
  const nameRow = tournNames.get(r.DisplayID)
  if (!nameRow) throw new Error(`${where}: no RogueTournMiscDisplay row ${r.DisplayID}`)
  const sets = setsOf(r.DisplayItemList, where)
  domains.push({
    id: `planar-${id}`,
    kind: 'planar',
    name: text(nameRow.DisplayContent, `RogueTournMiscDisplay ${r.DisplayID}`),
    tpCost: r.StaminaCost,
    immersifierCost: r.RogueKeyCost,
    sets,
    slots: sameSlots(sets, where),
    source: {
      name: `ExcelOutput/RogueTournMiscDisplay.json DisplayID ${r.DisplayID} DisplayContent -> TextMapEN (inferred link from RogueTournCocoonConfig DisplayID)`,
      tpCost: `ExcelOutput/RogueTournCocoonConfig.json ID ${id} Difficulty ${r.Difficulty} WorldLevel ${maxWl} StaminaCost`,
      immersifierCost: `ExcelOutput/RogueTournCocoonConfig.json ID ${id} Difficulty ${r.Difficulty} WorldLevel ${maxWl} RogueKeyCost`,
      sets: `ExcelOutput/RogueTournCocoonConfig.json ID ${id} WorldLevel ${maxWl} DisplayItemList -> ${SET_SRC}`,
      slots: "ExcelOutput/RelicConfig.json Type of the sets' CombatPowerRelicRarity5 BASIC rows",
    },
  })
}
const seen = new Map()
for (const d of domains)
  for (const s of d.sets) {
    if (seen.has(s.id)) throw new Error(`set ${s.id} (${s.name}) drops in both ${seen.get(s.id)} and ${d.id}`)
    seen.set(s.id, d.id)
  }

const out = {
  generator: 'framework/relics/domains.mjs',
  datamine: `DimbreathBot/TurnBasedGameData @ ${commit}`,
  worldLevel: maxWl,
  worldLevelSource: 'ExcelOutput/WorldLevelConfig.json highest Level',
  domains,
  multipleDrop: multiDrop
    .map(a => ({
      id: a.ID,
      name: text(a.NameText, `ActivityFarmMultipleDrop ${a.ID} NameText`),
      type: a.Type,
      farms: a.MultipleDropTypeList,
      multiplier: a.DropMultiple,
      count: a.CountValue,
      refresh: a.CountRefreshType ?? null,
    }))
    .sort((a, b) => a.id - b.id),
  multipleDropSource:
    'ExcelOutput/ActivityFarmMultipleDrop.json (farms: RELIC = Cavern of Corrosion, ROGUE = Planar Ornament Extraction per MultipleDropFarmType)',
}
const json = `${JSON.stringify(out, null, 2)}\n`
if (process.argv.includes('--check')) {
  // A checkout with core.autocrlf may hold the file with CRLF line ends: compare the content, not the line ends.
  const old = existsSync(OUT) ? readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : ''
  if (old !== json) {
    console.error('domains.json is out of date: rerun framework/relics/domains.mjs')
    process.exit(1)
  }
  console.log(`domains.json up to date (${domains.length} domains)`)
} else {
  writeFileSync(OUT, json)
  console.log(
    `wrote domains.json: ${domains.filter(d => d.kind === 'cavern').length} caverns, ${domains.filter(d => d.kind === 'planar').length} planar`,
  )
}
