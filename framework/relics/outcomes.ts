/**
 * Exact distribution of a 5-star relic's final substats after its remaining upgrades.
 *
 * Upgrade rules (checked against the account's 360 levelled 5-star relics, see README):
 *  - A 5-star relic is upgraded at +3, +6, +9, +12 and +15: 5 upgrades, `5 - floor(level / 3)` left.
 *  - A 3-line relic's first upgrade adds its 4th line. That line is already decided: Reliquary Archiver
 *    reports it as `preview_substats` (line and roll quality). Its later upgrades work like a 4-liner's.
 *  - Every other upgrade picks one of the 4 lines with probability 1/4 and a roll tier low / mid / high
 *    with probability 1/3 each.
 * A line's value is `count * low + step * (high - low) / 2`, where `count` is its rolls and `step` the sum
 * of its roll tiers (0, 1 or 2 each) — the archiver's own fields.
 */

export interface Substat {
  key: string
  count: number
  step: number
}

export interface RelicIn {
  rarity: number
  level: number
  substats: Substat[]
  preview_substats?: Substat[]
}

/** 5-star substat values per roll: [low, step], high = low + 2 * step. Keys as Reliquary Archiver writes them. */
export const SUB_VALUES: Record<string, [number, number]> = {
  HP: [33.87004, 4.233755],
  ATK: [16.935019, 2.116877],
  DEF: [16.935019, 2.116877],
  HP_: [3.456, 0.432],
  ATK_: [3.456, 0.432],
  DEF_: [4.32, 0.54],
  SPD: [2.0, 0.3],
  'CRIT Rate_': [2.592, 0.324],
  'CRIT DMG_': [5.184, 0.648],
  'Break Effect_': [5.184, 0.648],
  'Effect Hit Rate_': [3.456, 0.432],
  'Effect RES_': [3.456, 0.432],
}

export function subValue(key: string, count: number, step: number): number {
  const v = SUB_VALUES[key]
  if (!v) throw new Error(`unknown substat key "${key}"`)
  return count * v[0] + step * v[1]
}

/** One possible end state: the 4 lines' final (count, step), in the relic's line order, and its probability. */
export interface Outcome {
  lines: Substat[]
  p: number
}

export function remainingUpgrades(r: RelicIn): number {
  if (r.rarity !== 5) throw new Error(`only 5-star relics are modelled (got ${r.rarity}-star)`)
  return Math.max(0, 5 - Math.floor(r.level / 3))
}

/**
 * Enumerates every distinct end state with its exact probability (they sum to 1). Identical end states reached
 * by different upgrade orders are merged, so a fresh 4-liner has a few thousand outcomes, not 12^5.
 */
export function outcomes(r: RelicIn): Outcome[] {
  let left = remainingUpgrades(r)
  let lines = r.substats.map(s => ({ key: s.key, count: s.count, step: s.step }))
  if (lines.length === 3 && left > 0) {
    const pv = r.preview_substats ?? []
    if (pv.length !== 1) throw new Error('3-line relic without exactly one preview substat: its 4th line is unknown')
    lines = [...lines, { key: pv[0].key, count: pv[0].count, step: pv[0].step }]
    left -= 1
  }
  if (lines.length !== 4) {
    if (left === 0) return [{ lines, p: 1 }]
    throw new Error(`relic has ${lines.length} lines and ${left} upgrades left`)
  }

  // State key: added (count, step) per line. Probability mass merged per state.
  let states = new Map<string, { add: number[]; p: number }>([['0,0,0,0,0,0,0,0', { add: [0, 0, 0, 0, 0, 0, 0, 0], p: 1 }]])
  for (let u = 0; u < left; u++) {
    const next = new Map<string, { add: number[]; p: number }>()
    for (const s of states.values()) {
      for (let line = 0; line < 4; line++) {
        for (let tier = 0; tier < 3; tier++) {
          const add = s.add.slice()
          add[line * 2] += 1
          add[line * 2 + 1] += tier
          const k = add.join(',')
          const p = s.p / 12
          const e = next.get(k)
          if (e) e.p += p
          else next.set(k, { add, p })
        }
      }
    }
    states = next
  }
  return [...states.values()].map(s => ({
    p: s.p,
    lines: lines.map((l, i) => ({ key: l.key, count: l.count + s.add[i * 2], step: l.step + s.add[i * 2 + 1] })),
  }))
}
