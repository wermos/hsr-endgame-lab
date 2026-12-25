/**
 * Pure maths of the upgrade planner (upgrade.ts; tests: upgrade-plan.test.ts). No NouSR imports.
 *
 * Upgrade rules (framework/relics/outcomes.ts, ledger rows 4-5): a 5-star relic gets an upgrade at every +3 up to +15,
 * `remainingUpgrades` = 5 - floor(level / 3) (a relic at +2 still gets the +3 one; note floor((15 - level) / 3) undercounts
 * levels that are not multiples of 3). A 3-line relic's first upgrade adds its already-decided 4th line (`preview_substats`,
 * export format v4), with no randomness. Every other upgrade picks one of the 4 lines with probability 1/4 (and a roll tier
 * low / mid / high with 1/3 each). Here the line choice is enumerated exactly (line-count compositions with multinomial
 * probabilities) and every future roll is priced at the MID tier (step 1). Tier noise is about 1/10 of line noise per roll
 * (review-harsh F-48): the tiers are low + {0, 1, 2} x step with step = low / 8 (SPD 0.15 x low; outcomes.ts SUB_VALUES), so a roll
 * in a line has SD 0.0907 x mid from its tier, met with chance 1/4 (SD 0.045 x mid), against SD 0.433 x mid from the line choice
 * (variance ratio about 1%). Pricing at mid can only move P(worth it) for a relic within about 0.1 roll of the cut; the decision
 * ("which line did the roll go into") is what the player sees.
 */
import { remainingUpgrades, subValue, type Substat } from '../relics/outcomes.ts'

export interface PlanRelic {
  rarity: number
  level: number
  substats: Substat[]
  preview_substats?: Substat[]
}

export interface UpgradePlan {
  /** The 4 lines after the deterministic preview step (in the relic's order; the preview line last). */
  lines: Substat[]
  /** Random upgrades left (after the preview step). */
  n: number
  /** A 3-liner: its next upgrade adds the known 4th line. */
  previewFirst: boolean
  /** Level reached at each upgrade left, in order (the preview step first when previewFirst). */
  levels: number[]
}

export function planOf(r: PlanRelic): UpgradePlan {
  const left = remainingUpgrades(r)
  const first = (Math.floor(r.level / 3) + 1) * 3
  const levels = Array.from({ length: left }, (_, i) => first + 3 * i)
  let lines = r.substats.map(s => ({ key: s.key, count: s.count, step: s.step }))
  let previewFirst = false
  if (lines.length === 3 && left > 0) {
    const pv = r.preview_substats ?? []
    if (pv.length !== 1) throw new Error('3-line relic without exactly one preview substat: its 4th line is unknown')
    lines = [...lines, { key: pv[0].key, count: pv[0].count, step: pv[0].step }]
    previewFirst = true
  }
  if (lines.length !== 4 && left - (previewFirst ? 1 : 0) > 0) throw new Error(`relic has ${lines.length} lines and upgrades left`)
  return { lines, n: left - (previewFirst ? 1 : 0), previewFirst, levels }
}

export interface Composition {
  add: number[]
  p: number
}

const fact = (n: number) => {
  let f = 1
  for (let i = 2; i <= n; i++) f *= i
  return f
}
/** Multinomial probability of the per-line counts `k` (sum m) with each roll uniform over `k.length` lines. */
export function multinomial(k: number[]): number {
  const m = k.reduce((t, x) => t + x, 0)
  return fact(m) / k.reduce((t, x) => t * fact(x), 1) / k.length ** m
}

/** Every way n rolls split over `lines` lines, with its probability (they sum to 1; C(n + lines - 1, lines - 1) of them). */
export function compositions(n: number, lines = 4): Composition[] {
  const out: Composition[] = []
  const rec = (i: number, left: number, acc: number[]) => {
    if (i === lines - 1) {
      const add = [...acc, left]
      out.push({ add, p: multinomial(add) })
      return
    }
    for (let k = left; k >= 0; k--) rec(i + 1, left - k, [...acc, k])
  }
  rec(0, n, [])
  return out
}

/** The lines at +15 after `add` rolls per line, each future roll at the mid tier (step `tierStep`). */
export function finalLines(plan: UpgradePlan, add: number[], tierStep = 1): Array<Substat & { value: number }> {
  return plan.lines.map((l, i) => {
    const count = l.count + add[i],
      step = l.step + add[i] * tierStep
    return { key: l.key, count, step, value: subValue(l.key, count, step) }
  })
}

/** P(final composition c | the first rolls gave a): multinomial over the rolls left, 0 if c is not reachable from a. */
export function condProb(a: number[], c: number[]): number {
  const d = c.map((x, i) => x - a[i])
  return d.some(x => x < 0) ? 0 : multinomial(d)
}

export interface TreeNode {
  /** Rolls so far per line. */
  add: number[]
  /** Random rolls done. */
  rolls: number
  /** The relic's level at this node. */
  level: number
  /** P(worth it at +15 | rolls so far). */
  pWorth: number
  /** E[value at +15 | rolls so far]. */
  eValue: number
  /** 'continue' = level to the next milestone; 'stop'; 'done' = at +15 (equip if worth it). */
  decision: 'continue' | 'stop' | 'done'
  /** When continuing: one child per line the next roll can go into. */
  children?: TreeNode[]
}

/**
 * The stop rule as a decision tree over milestones. `worth[i]` (0..1) / `value[i]` belong to `comps[i]` (final compositions).
 * At each node: continue iff P(worth it | rolls so far) >= pStop (and > 0: some remaining outcome can still win), else stop.
 * `levels[r]` = the level after random roll r + 1; `startLevel` = the level before the first random roll.
 */
export function decisionTree(
  n: number,
  comps: Composition[],
  worth: number[],
  value: number[],
  pStop: number,
  startLevel: number,
  levels: number[],
): TreeNode {
  const node = (add: number[]): TreeNode => {
    const rolls = add.reduce((t, x) => t + x, 0)
    let pw = 0,
      ev = 0,
      pt = 0
    comps.forEach((c, i) => {
      const q = condProb(add, c.add)
      if (q > 0) {
        pw += q * worth[i]
        ev += q * value[i]
        pt += q
      }
    })
    pw /= pt
    ev /= pt
    const level = rolls === 0 ? startLevel : levels[rolls - 1]
    if (rolls === n) return { add, rolls, level, pWorth: pw, eValue: ev, decision: 'done' }
    if (!(pw >= pStop && pw > 1e-12)) return { add, rolls, level, pWorth: pw, eValue: ev, decision: 'stop' }
    return {
      add,
      rolls,
      level,
      pWorth: pw,
      eValue: ev,
      decision: 'continue',
      children: add.map((_, i) => node(add.map((x, j) => x + (j === i ? 1 : 0)))),
    }
  }
  return node(comps[0].add.map(() => 0))
}

const pc = (x: number) => `${Math.round(100 * x)}%`
/** Canonical shape of a subtree (decisions only), to group branches that are played the same way. */
const shape = (t: TreeNode): string => (t.decision === 'continue' ? `C(${t.children!.map(shape).join(',')})` : t.decision[0])

/**
 * The tree as instructions, one line per milestone decision (indented by depth). Branches whose subtrees are played the same
 * way are grouped ("after CRIT DMG or CRIT Rate: ..."); a grouped line shows each roll's P(worth it) as a range over the group.
 * `names[i]` = line i's short name.
 */
export function describeTree(root: TreeNode, names: string[], maxDepth = 4): string[] {
  const out: string[] = []
  const rng = (xs: number[]) => {
    const a = Math.min(...xs),
      b = Math.max(...xs)
    return pc(a) === pc(b) ? pc(a) : `${pc(a).slice(0, -1)}-${pc(b)}`
  }
  const walk = (nodes: TreeNode[], depth: number, path: string[]) => {
    const t = nodes[0]
    if (t.decision !== 'continue' || depth >= maxDepth) return
    const prefix = `${'  '.repeat(depth)}${path.length ? `after ${path.join(', then ')}: ` : ''}`
    const ch = t.children!
    const next = ch[0].level
    const lst = (is: number[]) => is.map(i => `${names[i]} ${rng(nodes.map(n => n.children![i].pWorth))}`).join(', ')
    const cont = ch.map((c, i) => (c.decision !== 'stop' ? i : -1)).filter(i => i >= 0)
    const stop = ch.map((c, i) => (c.decision === 'stop' ? i : -1)).filter(i => i >= 0)
    const atEnd = ch[0].decision === 'done'
    if (atEnd) out.push(`${prefix}level to +${next}: P(worth it) by the roll: ${lst([...cont, ...stop].sort((a, b) => a - b))}`)
    else if (!stop.length) out.push(`${prefix}level to +${next}, then continue whatever the roll (${lst(cont)})`)
    else if (!cont.length) out.push(`${prefix}level to +${next}, then stop whatever the roll (${lst(stop)})`)
    else out.push(`${prefix}level to +${next}; continue if the roll goes into ${lst(cont)}; stop if into ${lst(stop)}`)
    if (atEnd) return
    const groups = new Map<string, number[]>()
    for (const i of cont) groups.set(shape(ch[i]), [...(groups.get(shape(ch[i])) ?? []), i])
    for (const is of groups.values())
      walk(
        nodes.flatMap(n => is.map(i => n.children![i])),
        depth + 1,
        [...path, is.map(i => names[i]).join(' or ')],
      )
  }
  walk([root], 0, [])
  return out
}

/**
 * At most `k` compositions to simulate: all when there are no more than k; else the extremes (all rolls into one line, 4 of
 * them, anchoring the fill) plus a probability-weighted sample without replacement (Efraimidis-Spirakis keys u^(1/p)).
 */
export function pickCompositions(comps: Composition[], k: number, rnd: () => number): number[] {
  return pickOrdered(comps, k, rnd).sort((a, b) => a - b)
}

/**
 * `pickCompositions`' sample in the order it was drawn (user 2026-12-14, early stop A1): the extremes first (in index order), then the
 * probability-weighted sample in draw order, so every prefix past the extremes is itself a weighted sample. Same set, same draws.
 */
export function pickOrdered(comps: Composition[], k: number, rnd: () => number): number[] {
  if (comps.length <= k) return comps.map((_, i) => i)
  const n = comps[0].add.reduce((t, x) => t + x, 0)
  const picked = new Set(comps.map((c, i) => (c.add.some(x => x === n) ? i : -1)).filter(i => i >= 0))
  const keyed = comps
    .map((c, i) => ({ i, key: rnd() ** (1 / c.p) }))
    .filter(x => !picked.has(x.i))
    .sort((a, b) => b.key - a.key)
  for (const x of keyed) {
    if (picked.size >= k) break
    picked.add(x.i)
  }
  return [...picked]
}

/**
 * Early stop A1 (user 2026-12-14, perf-2026-12.md 6.7): of a relic's simulated compositions in draw order (`pickOrdered`), the first
 * `after` are valued; when none of them is worth levelling the relic stops there (the rest take the nearest simulated value, as the
 * unsimulated ones always have), else every one is valued (today's result). `after` >= the sample: no stop. Opt-in (`--stop-after n`,
 * user 2026-12-15); measured at n = 12.
 */
export function firstLook(ordered: number[], after: number): { first: number[]; rest: number[] } {
  if (!(Number.isInteger(after) && after >= 1)) throw new Error(`--stop-after takes a whole number >= 1, got ${after}`)
  return ordered.length > after ? { first: ordered.slice(0, after), rest: ordered.slice(after) } : { first: ordered, rest: [] }
}

/** Values for every composition from the simulated ones: the nearest simulated composition (L1 on line counts), ties averaged. */
export function fillNearest(comps: Composition[], simulated: Map<number, number>): number[] {
  return comps.map((c, i) => {
    const v = simulated.get(i)
    if (v !== undefined) return v
    let best = Infinity,
      sum = 0,
      cnt = 0
    for (const [j, x] of simulated) {
      const d = c.add.reduce((t, a, q) => t + Math.abs(a - comps[j].add[q]), 0)
      if (d < best) {
        best = d
        sum = x
        cnt = 1
      } else if (d === best) {
        sum += x
        cnt++
      }
    }
    return sum / cnt
  })
}

/**
 * "Farm instead?" flags (user 2026-12-06; a flag, not a farming analysis): per character, its top candidates (the rows it would
 * win on with E[value at +15] > 0, in rank order, up to `top`); flagged when more than half are off-set (a set other than the
 * one it wears in that slot).
 */
export function farmFlags(
  rows: Array<{ winner: string; set: string; slot: string; wornSet: string; offSet: boolean; eValue15: number }>,
  top = 5,
): string[] {
  const byChar = new Map<string, typeof rows>()
  for (const x of rows) if (x.winner && x.eValue15 > 0) byChar.set(x.winner, [...(byChar.get(x.winner) ?? []), x])
  const out: string[] = []
  for (const [ch, xs] of byChar) {
    const topX = xs.slice(0, top)
    const off = topX.filter(x => x.offSet)
    if (off.length * 2 > topX.length)
      out.push(
        `- **${ch}**: ${off.length} of its top ${topX.length} candidates are off-set (${[...new Set(off.map(x => `${x.set} ${x.slot}`))].join(', ')}; it wears ${[...new Set(off.map(x => `${x.wornSet} in ${x.slot}`))].join(', ')}): farming its own set may beat levelling these.`,
      )
  }
  return out
}

/**
 * "Decided at +0" (F-10, review-harsh-2026-12): how much the +15 value depends on the rolls, (P90 - P10) / E over the
 * probability-weighted outcomes `{ p, u }` (Infinity when E <= 0). Below DECIDED_SPREAD (and E >= DECIDED_MIN_VALUE error
 * bars) the value comes from the set / main stat, so "equip at +0 and check" is the cheaper test before levelling.
 */
export const DECIDED_SPREAD = 0.5
export const DECIDED_MIN_VALUE = 0.1
export function rollSpreadOf(dist: Array<{ p: number; u: number }>): number {
  const d = [...dist].sort((a, b) => a.u - b.u)
  const total = d.reduce((t, x) => t + x.p, 0)
  const e = d.reduce((t, x) => t + x.p * x.u, 0) / total
  const q = (f: number) => {
    let t = 0
    return (d.find(x => (t += x.p) >= f * total - 1e-12) ?? d[d.length - 1]).u
  }
  return e > 1e-9 ? (q(0.9) - q(0.1)) / e : Infinity
}

// Display as the game shows relics: the one shared helper (framework/relics/display.ts, also behind show.mjs).
export { lineName, showSub } from '../relics/display.ts'
