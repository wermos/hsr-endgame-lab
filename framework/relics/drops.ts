/**
 * The relic drop model: one place for the odds of a random 5-star relic (Relic Recon boxes, domain farming).
 *
 * Every constant names its source (AGENTS.md T1 order: datamine > Fribbels' kernel > our readings):
 *  - Which sets / slots a domain drops, its TP cost: the datamine, via domains.mjs -> domains.json.
 *  - Main-stat odds, substat line weights, 3- vs 4-line odds, 5-stars per run, set split, slot split: Fribbels'
 *    hsr-optimizer @ 31644d9 (tools/nousr/vendor/hsr-optimizer), src/lib/relics/estTbp/estTbp.ts. The datamine holds the
 *    main-stat and substat OPTIONS (RelicMainAffixConfig / RelicSubAffixConfig, checked by drops.test.ts) but no weights,
 *    and the domains' DropList ids are server-side pools without counts. Open guesses: assumptions.md FD1-FD3.
 * A drawn relic is returned at +15: 4 lines, 5 upgrades (a 4-liner) or 4 upgrades after its 4th line (a 3-liner), roll
 * tiers uniform low/mid/high, upgrades uniform over the 4 lines (outcomes.ts, checked on the account's relics).
 *
 * API for the farm-plan and set-ceiling checks (`r` = a seeded rng from `rng(seed)`):
 *   loadDomains()                         every domain of domains.json
 *   domainOfSet(domains, setIdOrName)     the domain that drops a set
 *   setShares(domain), slotShares(domain) the per-set / per-slot split of a domain's drops (each sums to 1)
 *   drawDomainDrop(r, domain, uid)        one 5-star drop: { set, setIndex, slot, initialLines, relic }
 *   drawSetDrop(r, domain, setIndex, uid) the same, conditioned on the set (value = sum over sets of share x part)
 *   dropStrata(domain[, mainOdds])        every (set, slot, main stat) a drop can be, with its probability (sums to 1)
 *   withFeetSpd(q)                        MAIN_ODDS with another Feet SPD chance (sensitivity, FD5)
 *   drawStratumDrop(r, domain, setIndex, slot, main, uid)  a drop conditioned on its stratum (lines and rolls random)
 *   FIVE_STARS_PER_RUN[kind]              expected 5-star relics per run at max Equilibrium
 */
import { readFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { subValue } from './outcomes.ts'
import type { ScannedRelic } from '../../tools/nousr/src/kernel/types'

const FRIBBELS = 'Fribbels hsr-optimizer @ 31644d9, src/lib/relics/estTbp/estTbp.ts'

/** Where each number below comes from. */
export const SOURCES = {
  MAIN_ODDS: `${FRIBBELS} probabilityOfCorrectStat (options match the datamine's RelicMainAffixConfig groups 51-56)`,
  MAIN_ODDS_FEET:
    'Feet SPD 0.124 (HP% / ATK% / DEF% 0.292 each): the live community sheet docs.qq.com/sheet/DYkFxSVFNSGp5YlVv ' +
    '(孤胆飞客, tab 遗器主属性, 2024-02-25): SPD 615 of 4,949 Feet = 12.43%; English copy 71 of 511 = 13.9%; Fandom wiki Relic/Stats 12%. ' +
    'Fribbels (estTbp) has 0.1. Read 2026-12-06 (framework/relics/drop-rates-research-2026-12.md)',
  SUB_WEIGHT: `${FRIBBELS} substatLineWeight (Fribbels cites docs.qq.com/sheet/DYkFxSVFNSGp5YlVv; keys match RelicSubAffixConfig group 5)`,
  FOUR_LINE_CHANCE:
    `${FRIBBELS} scoreTbp: "80% vs 20% to get a 3 liner vs a 4 liner" (pSubUpgrade = 0.8 * three + 0.2 * four). ` +
    'Community count (Bilibili 孤胆飞客 sheet, 2023 game 1.x, English copy): 221 of 1,152 drops = 19.2% (95% 17.0-21.6%); the ' +
    "account's 20.0% (421 of 2,103 +0 relics) is not independent: kept relics are filtered (drop-rates-research-2026-12.md)",
  FIVE_STARS_PER_RUN:
    `${FRIBBELS} scoreTbp: tbpPerRelic = 40 / 2.1 (2.1 five-star relics per 40-TP run); Fribbels uses it for ` +
    'caverns and planar alike (assumptions.md FD1). Community: 2 guaranteed + ~10% third (孤胆飞客 2023-08; BWiki 2.11); ' +
    'planar after Divergent Universe unmeasured (low confidence)',
  SET_SHARE:
    `${FRIBBELS} probabilityOfCorrectSet = 1 / 2; the datamine lists a domain's two sets side by side with no weights ` +
    '(MappingInfo / RogueTournCocoonConfig DisplayItemList; assumptions.md FD2)',
  SLOT_SHARE: `${FRIBBELS} probabilityOfCorrectSlot: 1/4 each cavern slot, 1/2 each planar slot (assumptions.md FD3)`,
} as const

export const SLOTS = ['Head', 'Hands', 'Body', 'Feet', 'Planar Sphere', 'Link Rope']

// ---- main stat odds per slot (SOURCES.MAIN_ODDS) ----
const ELEMS = ['Physical', 'Fire', 'Ice', 'Lightning', 'Wind', 'Quantum', 'Imaginary']
export const MAIN_ODDS: Record<string, Array<[string, number]>> = {
  Head: [['HP', 1]],
  Hands: [['ATK', 1]],
  Body: [
    ['HP', 0.2],
    ['ATK', 0.2],
    ['DEF', 0.2],
    ['CRIT Rate', 0.1],
    ['CRIT DMG', 0.1],
    ['Effect Hit Rate', 0.1],
    ['Outgoing Healing Boost', 0.1],
  ],
  // Feet: community count, not Fribbels' 0.3 / 0.1 (SOURCES.MAIN_ODDS_FEET, assumptions.md FD5).
  Feet: [
    ['HP', 0.292],
    ['ATK', 0.292],
    ['DEF', 0.292],
    ['SPD', 0.124],
  ],
  'Planar Sphere': [['HP', 0.12], ['ATK', 0.12], ['DEF', 0.12], ...ELEMS.map(e => [`${e} DMG Boost`, 0.64 / 7] as [string, number])],
  'Link Rope': [
    ['HP', 0.8 / 3],
    ['ATK', 0.8 / 3],
    ['DEF', 0.8 / 3],
    ['Break Effect', 0.15],
    ['Energy Regeneration Rate', 0.05],
  ],
}
// ---- substat line weights, keys as Reliquary Archiver writes them (SOURCES.SUB_WEIGHT) ----
export const SUB_WEIGHT: Record<string, number> = {
  HP: 10,
  ATK: 10,
  DEF: 10,
  HP_: 10,
  ATK_: 10,
  DEF_: 10,
  SPD: 4,
  'CRIT Rate_': 6,
  'CRIT DMG_': 6,
  'Effect Hit Rate_': 8,
  'Effect RES_': 8,
  'Break Effect_': 8,
}
/** Chance a 5-star drop starts with 4 lines (else 3; the 4th comes at +3). SOURCES.FOUR_LINE_CHANCE */
export const FOUR_LINE_CHANCE = 0.2
/** Expected 5-star relics per run at max Equilibrium. SOURCES.FIVE_STARS_PER_RUN */
export const FIVE_STARS_PER_RUN: Record<'cavern' | 'planar', number> = { cavern: 2.1, planar: 2.1 }

/** The substat a main stat blocks (a relic never has its main stat as a line). */
export function blockedSub(slot: string, main: string): string | undefined {
  if (slot === 'Head') return 'HP'
  if (slot === 'Hands') return 'ATK'
  const m: Record<string, string> = {
    HP: 'HP_',
    ATK: 'ATK_',
    DEF: 'DEF_',
    SPD: 'SPD',
    'CRIT Rate': 'CRIT Rate_',
    'CRIT DMG': 'CRIT DMG_',
    'Effect Hit Rate': 'Effect Hit Rate_',
    'Break Effect': 'Break Effect_',
  }
  return m[main]
}

/**
 * A 32-bit seed from a string (FNV-1a). The farm-plan and set-ceiling checks seed draws by a key (slot and main stat, or domain and
 * trial), so every set is valued on the same drawn lines (common random numbers) and no draw depends on which domains a run selects.
 */
export function seedOf(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** Seeded uniform [0, 1) generator (mulberry32). */
export function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export function pick<T>(r: () => number, items: Array<[T, number]>): T {
  const tot = items.reduce((a, [, w]) => a + w, 0)
  let x = r() * tot
  for (const [it, w] of items) {
    if ((x -= w) < 0) return it
  }
  return items[items.length - 1][0]
}

/**
 * A random +15 5-star relic of a given set and slot. `initialLines` 4 (the default, a Relic Recon box) or 3: the 4th line
 * is drawn the same way (weighted, without replacement) and one fewer upgrade is left. With 4 the random-number sequence
 * is exactly the one Relic Recon used before this module existed (drops.test.ts "recon draws unchanged").
 */
export function randomRelic(
  r: () => number,
  slot: string,
  setId: string,
  setName: string,
  uid: string,
  initialLines: 3 | 4 = 4,
  mainStat?: string,
): ScannedRelic {
  // `mainStat` given: the draw is conditioned on it (no random number spent on the main stat); it must be one of the slot's options.
  if (mainStat !== undefined && !MAIN_ODDS[slot]?.some(([k]) => k === mainStat)) throw new Error(`${slot}: no main stat ${mainStat}`)
  const main = mainStat ?? pick(r, MAIN_ODDS[slot])
  const blocked = blockedSub(slot, main)
  const pool = Object.entries(SUB_WEIGHT).filter(([k]) => k !== blocked)
  const lines: Array<{ key: string; count: number; step: number }> = []
  for (let i = 0; i < 4; i++) {
    const k = pick(
      r,
      pool.filter(([p]) => !lines.some(l => l.key === p)),
    )
    lines.push({ key: k, count: 1, step: Math.floor(r() * 3) })
  }
  const upgrades = initialLines === 4 ? 5 : 4
  for (let u = 0; u < upgrades; u++) {
    const l = lines[Math.floor(r() * 4)]
    l.count++
    l.step += Math.floor(r() * 3)
  }
  return {
    set_id: setId,
    name: setName,
    slot,
    rarity: 5,
    level: 15,
    mainstat: main,
    substats: lines.map(l => ({ ...l, value: subValue(l.key, l.count, l.step) })),
    location: '',
    lock: false,
    discard: false,
    _uid: uid,
  } as unknown as ScannedRelic
}

// ---- domains (domains.json, written by domains.mjs from the datamine) ----
export interface DomainSet {
  id: string
  name: string
}
export interface Domain {
  id: string
  kind: 'cavern' | 'planar'
  name: string
  tpCost: number
  immersifierCost?: number
  sets: DomainSet[]
  slots: string[]
  source: Record<string, string>
}

/** domains.json: next to this file, found by walking up from wherever the code runs (source or a dist bundle). */
export function loadDomains(file?: string): Domain[] {
  let path = file
  if (!path) {
    let d = import.meta.dirname
    for (let i = 0; i < 6 && !path; i++) {
      for (const p of [join(d, 'domains.json'), join(d, 'framework', 'relics', 'domains.json')]) if (!path && existsSync(p)) path = p
      d = resolve(d, '..')
    }
  }
  if (!path) throw new Error('domains.json not found: run framework/relics/domains.mjs')
  const domains = JSON.parse(readFileSync(path, 'utf-8')).domains as Domain[]
  if (!Array.isArray(domains) || !domains.length) throw new Error(`${path}: no domains`)
  return domains
}

/** The domain that drops a set (by id or exact name); throws if none or several. */
export function domainOfSet(domains: Domain[], set: string): Domain {
  const hits = domains.filter(d => d.sets.some(s => s.id === set || s.name === set))
  if (hits.length !== 1) throw new Error(`set ${set}: in ${hits.length} domains`)
  return hits[0]
}

/** Each set's share of a domain's drops (SOURCES.SET_SHARE). Sums to 1. */
export function setShares(domain: Domain): Array<DomainSet & { share: number }> {
  if (domain.sets.length !== 2) throw new Error(`${domain.id}: ${domain.sets.length} sets, the model knows two`)
  return domain.sets.map(s => ({ ...s, share: 1 / 2 }))
}
/** Each slot's share of a domain's drops (SOURCES.SLOT_SHARE): uniform over the domain's slots. */
export function slotShares(domain: Domain): Array<{ slot: string; share: number }> {
  return domain.slots.map(slot => ({ slot, share: 1 / domain.slots.length }))
}

export interface Drop {
  set: DomainSet
  setIndex: number
  slot: string
  initialLines: 3 | 4
  relic: ScannedRelic
}

/** One 5-star drop of the given set of a domain: slot by slotShares, 4 lines with FOUR_LINE_CHANCE, then randomRelic. */
export function drawSetDrop(r: () => number, domain: Domain, setIndex: number, uid: string): Drop {
  const set = domain.sets[setIndex]
  if (!set) throw new Error(`${domain.id}: no set index ${setIndex}`)
  const slot = pick(
    r,
    slotShares(domain).map(s => [s.slot, s.share] as [string, number]),
  )
  const initialLines: 3 | 4 = r() < FOUR_LINE_CHANCE ? 4 : 3
  return { set, setIndex, slot, initialLines, relic: randomRelic(r, slot, set.id, set.name, uid, initialLines) }
}

/** One 5-star drop of a domain: set by setShares, then drawSetDrop. */
export function drawDomainDrop(r: () => number, domain: Domain, uid: string): Drop {
  const shares = setShares(domain)
  const setIndex = pick(
    r,
    shares.map((s, i) => [i, s.share] as [number, number]),
  )
  return drawSetDrop(r, domain, setIndex, uid)
}

/** One stratum of a domain's drops: set x slot x main stat, with its probability (setShares x slotShares x MAIN_ODDS). */
export interface DropStratum {
  setIndex: number
  set: DomainSet
  slot: string
  main: string
  p: number
}

/**
 * Every (set, slot, main stat) a drop of the domain can be, with its probability; they sum to 1. Lines and rolls stay random.
 * `mainOdds` (default MAIN_ODDS): other main-stat odds for a sensitivity check (e.g. `withFeetSpd(0.10)`, assumption FD5).
 */
export function dropStrata(domain: Domain, mainOdds: Record<string, Array<[string, number]>> = MAIN_ODDS): DropStratum[] {
  const slots = slotShares(domain)
  return setShares(domain).flatMap((s, setIndex) =>
    slots.flatMap(({ slot, share }) => {
      if (!mainOdds[slot]) throw new Error(`${domain.id}: no main-stat odds for slot ${slot}`)
      return mainOdds[slot].map(([main, pm]) => ({ setIndex, set: { id: s.id, name: s.name }, slot, main, p: s.share * share * pm }))
    }),
  )
}

/** MAIN_ODDS with Feet SPD at `q` and HP% / ATK% / DEF% sharing the rest equally (assumption FD5's sensitivity: 10% and 14%). */
export function withFeetSpd(q: number): Record<string, Array<[string, number]>> {
  if (!(q > 0 && q < 1)) throw new Error(`Feet SPD odds ${q}: must be in (0, 1)`)
  return { ...MAIN_ODDS, Feet: MAIN_ODDS.Feet.map(([k]) => [k, k === 'SPD' ? q : (1 - q) / 3] as [string, number]) }
}

/** One 5-star drop conditioned on its stratum: 4 lines with FOUR_LINE_CHANCE, then randomRelic with the main stat fixed. */
export function drawStratumDrop(r: () => number, domain: Domain, setIndex: number, slot: string, main: string, uid: string): Drop {
  const set = domain.sets[setIndex]
  if (!set) throw new Error(`${domain.id}: no set index ${setIndex}`)
  if (!domain.slots.includes(slot)) throw new Error(`${domain.id}: does not drop ${slot}`)
  const initialLines: 3 | 4 = r() < FOUR_LINE_CHANCE ? 4 : 3
  return { set, setIndex, slot, initialLines, relic: randomRelic(r, slot, set.id, set.name, uid, initialLines, main) }
}
