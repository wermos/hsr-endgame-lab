/**
 * Farm plans, the pure model (no NouSR runtime imports, so `node --test` runs it): what a farming plan ("farm domain X for N weeks")
 * is worth to the account. The driver (farmplans.ts) measures the inputs on the value engine and checks the finalists by simulation.
 *
 * A wearer = one fielded member in one mode's roster (a character in two modes is two wearers: loadouts, CLAUDE.md "Loadouts exist").
 * Its build value, in error-bar units (bars), relative to the current build:
 *   V(build) = unit x sum over the 6 slots of dot(w, stats of the piece)      (the engine's sim-measured linear proxy, value.ts)
 *            + relicBonus(the 4 relic pieces' sets) + planarBonus(the 2 planar pieces' sets)
 * where the bonus tables hold set relabels measured by simulation (the wearer's own pieces with other set ids, setceiling.ts lens 1),
 * relative to the current build: a 4-piece of S, a 2-piece of S with no other bonus, a 2+2 of S with a set the wearer now wears, no
 * bonus at all, a planar pair of S. A 2+2 of two sets the table does not hold is priced additively: two(S) + two(T) - none.
 * A set with no table entry (not modelled by the sim) gives no bonus. A relabel that lowers SPD or breaks a turn order is not
 * allowed (-Infinity; the SPD-lowering rule, decisions.md 2026-12-06), nor a farmed piece with less flat SPD than the piece it replaces (the SPD floor),
 * nor one with less of a shield / heal unit's sustain stat (the sustain floor, sustain.ts, ledger 242).
 *
 * The Monte Carlo: a trial draws the plan's drops in order (the driver: drops.ts, the same random numbers for every domain of a
 * kind, so domains differ by their sets, not by luck). Every wearer keeps its best 3 farmed pieces per (slot, set) by its own proxy.
 * At each checkpoint the wearer's best end build = the best choice per slot among the worn piece and the best farmed piece of each
 * set (exact: the bonus depends only on the sets, so within one set the higher proxy always wins), and a farmed piece serves one
 * wearer per mode (greedy by gain when two wearers of a mode want the same piece). Plan value at a checkpoint = sum of the gains.
 */

import { lowersSustain, type Sustain } from './sustain.ts'

export type Vec = Record<string, number>
export const RELIC4 = ['Head', 'Hands', 'Body', 'Feet'] as const
export const PLANAR2 = ['Planar Sphere', 'Link Rope'] as const
const SLOTS6 = [...RELIC4, ...PLANAR2]

export const dot = (w: Vec, v: Vec): number => {
  let t = 0
  for (const k in v) t += (w[k] ?? 0) * v[k]
  return t
}
export const spdOf = (v: Vec): number => v.SPD ?? 0

/** Set bonuses relative to the current build, in bars. Planar tables use `four` for the pair and leave `two` / `twoTwo` empty. */
export interface SetTable {
  four: Record<string, number>
  two: Record<string, number>
  twoTwo: Record<string, number>
  none: number
}
export const pairKey = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`)

export interface Piece {
  set: string
  vec: Vec
  ref: number
} // ref: the drop index (-1 = the worn piece)
export interface Wearer {
  key: string
  mode: number
  w: Vec
  unit: number
  worn: Record<string, { set: string; vec: Vec }>
  relic: SetTable
  planar: SetTable
  /** Calibration factor (sim / model on simulated end builds, `calibrationFactor`), multiplying the model's gain; default 1. */
  scale?: number
  /**
   * Flat SPD this wearer may gain before it breaks a turn order the engine checks (core.ts SPD_ORDER: Archer stays slower than
   * Sparkle): the end build's flat SPD gain must stay below it. Undefined: no limit.
   */
  spdRoom?: number
  /** The sustain floor (sustain.ts, ledger 242): a farmed piece may not carry less of this shield / heal stat than the worn one. */
  sustain?: Sustain
}

function counts(sets: string[]): Array<[string, number]> {
  const m = new Map<string, number>()
  for (const s of sets) if (s) m.set(s, (m.get(s) ?? 0) + 1)
  return [...m.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
}
/** The bonus of 4 relic pieces' sets (bars, relative to the current build). */
export function relicBonus(t: SetTable, sets: string[]): number {
  const c = counts(sets)
  if (c[0]?.[1] >= 4) return t.four[c[0][0]] ?? t.two[c[0][0]] ?? t.none // a 4-piece holds the 2-piece bonus
  // A 2- or 3-piece of a set the table knows (a set without a sim module gives no bonus).
  const twos = c.filter(([s, n]) => n >= 2 && (t.two[s] !== undefined || t.four[s] !== undefined)).map(([s]) => s)
  if (twos.length >= 2) {
    const k = pairKey(twos[0], twos[1])
    if (t.twoTwo[k] !== undefined) return t.twoTwo[k]
    return (t.two[twos[0]] ?? t.none) + (t.two[twos[1]] ?? t.none) - t.none
  }
  if (twos.length === 1) return t.two[twos[0]] ?? t.none
  return t.none
}
/** The bonus of the 2 planar pieces' sets. */
export function planarBonus(t: SetTable, sets: string[]): number {
  return sets.length === 2 && sets[0] && sets[0] === sets[1] ? (t.four[sets[0]] ?? t.none) : t.none
}

/**
 * Best 3 farmed pieces per (slot, set) by the wearer's proxy; a piece with less flat SPD than the worn one is not kept (SPD floor),
 * nor one with less of the wearer's sustain stat (the sustain floor, sustain.ts).
 */
export class Inventory {
  readonly top = new Map<string, Array<Piece & { p: number }>>() // `${slot}|${set}`
  readonly wr: Wearer
  readonly keep: number
  constructor(wr: Wearer, keep = 3) {
    this.wr = wr
    this.keep = keep
  }
  add(slot: string, piece: Piece): void {
    const worn = this.wr.worn[slot]
    if (!worn || spdOf(piece.vec) < spdOf(worn.vec) - 1e-9 || lowersSustain(this.wr.sustain, piece.vec, worn.vec)) return
    const p = dot(this.wr.w, piece.vec)
    const k = `${slot}|${piece.set}`
    const xs = this.top.get(k) ?? []
    if (xs.length >= this.keep && p <= xs[xs.length - 1].p) return
    xs.push({ ...piece, p })
    xs.sort((a, b) => b.p - a.p || a.ref - b.ref)
    if (xs.length > this.keep) xs.length = this.keep
    this.top.set(k, xs)
  }
  /** Per slot: the best piece of each set not in `used` (refs). */
  options(slot: string, used: ReadonlySet<number>): Array<Piece & { p: number }> {
    const out: Array<Piece & { p: number }> = []
    for (const [k, xs] of this.top)
      if (k.startsWith(`${slot}|`)) {
        const x = xs.find(y => !used.has(y.ref))
        if (x) out.push(x)
      }
    return out
  }
}

export interface Build {
  gain: number
  stats: number
  bonus: number
  pick: Record<string, Piece>
} // pick: only the changed slots

/** The wearer's best build from the worn pieces and the inventory (refs in `used` excluded), gain relative to the current build. */
export function bestBuild(inv: Inventory, used: ReadonlySet<number> = new Set()): Build {
  const wr = inv.wr,
    k = wr.scale ?? 1
  const part = (slots: readonly string[], bonusOf: (sets: string[]) => number, room: number) => {
    const opts = slots.map(sl => [
      { set: wr.worn[sl].set, vec: wr.worn[sl].vec, ref: -1, p: dot(wr.w, wr.worn[sl].vec) },
      ...inv.options(sl, used),
    ])
    const p0 = opts.reduce((t, o) => t + o[0].p, 0),
      b0 = bonusOf(opts.map(o => o[0].set))
    let best = { gain: 0, stats: 0, bonus: 0, idx: slots.map(() => 0), dSpd: 0 }
    const idx = slots.map(() => 0)
    const walk = (i: number) => {
      if (i === slots.length) {
        if (idx.every(x => x === 0)) return
        const dSpd = idx.reduce((t, x, s) => t + spdOf(opts[s][x].vec) - spdOf(opts[s][0].vec), 0)
        if (dSpd >= room - 1e-9) return
        const stats = k * wr.unit * (idx.reduce((t, x, s) => t + opts[s][x].p, 0) - p0)
        const bonus = k * (bonusOf(idx.map((x, s) => opts[s][x].set)) - b0)
        const gain = stats + bonus
        if (gain > best.gain + 1e-12) best = { gain, stats, bonus, idx: [...idx], dSpd }
        return
      }
      for (let x = 0; x < opts[i].length; x++) {
        idx[i] = x
        walk(i + 1)
      }
      idx[i] = 0
    }
    walk(0)
    const pick: Record<string, Piece> = {}
    best.idx.forEach((x, s) => {
      if (x > 0) {
        const o = opts[s][x]
        pick[slots[s]] = { set: o.set, vec: o.vec, ref: o.ref }
      }
    })
    return { gain: best.gain, stats: best.stats, bonus: best.bonus, pick, dSpd: best.dSpd }
  }
  // The SPD room is shared: the relic pieces take what they need first, the planar pieces get the rest (planar mains carry no SPD).
  const room = wr.spdRoom ?? Infinity
  const r = part(RELIC4, s => relicBonus(wr.relic, s), room),
    p = part(PLANAR2, s => planarBonus(wr.planar, s), room - r.dSpd)
  return { gain: r.gain + p.gain, stats: r.stats + p.stats, bonus: r.bonus + p.bonus, pick: { ...r.pick, ...p.pick } }
}

/** Every mode's best end builds with each farmed piece serving one wearer per mode (greedy by gain on a conflict). */
export function assign(invs: Inventory[]): Build[] {
  const out: Build[] = invs.map(() => ({ gain: 0, stats: 0, bonus: 0, pick: {} }))
  const byMode = new Map<number, number[]>()
  invs.forEach((inv, i) => byMode.set(inv.wr.mode, [...(byMode.get(inv.wr.mode) ?? []), i]))
  for (const idx of byMode.values()) {
    const free = idx.map(i => bestBuild(invs[i]))
    const refs = free.flatMap(b => Object.values(b.pick).map(p => p.ref))
    if (new Set(refs).size === refs.length) {
      idx.forEach((i, n) => {
        out[i] = free[n]
      })
      continue
    }
    const used = new Set<number>(),
      left = new Set(idx)
    while (left.size) {
      let bi = -1,
        bb: Build | undefined
      for (const i of left) {
        const b = bestBuild(invs[i], used)
        if (!bb || b.gain > bb.gain) {
          bi = i
          bb = b
        }
      }
      out[bi] = bb!
      left.delete(bi)
      for (const p of Object.values(bb!.pick)) used.add(p.ref)
    }
  }
  return out
}

/** One drawn drop of a kind (the set is the domain's set at `setIndex`). */
export interface DropT {
  setIndex: number
  slot: string
  vec: Vec
}
export interface Checkpoint {
  drops: number
  total: number
  builds: Build[]
}

/** One trial of one plan: the drops in order, the end builds at each checkpoint (drop counts, ascending). */
export function runTrial(wearers: Wearer[], drops: DropT[], setIds: string[], checkpoints: number[], keep = 3): Checkpoint[] {
  const invs = wearers.map(w => new Inventory(w, keep))
  const out: Checkpoint[] = []
  let n = 0
  for (const cp of checkpoints) {
    for (; n < Math.min(cp, drops.length); n++) {
      const d = drops[n]
      const piece = { set: setIds[d.setIndex], vec: d.vec, ref: n }
      for (const inv of invs) inv.add(d.slot, piece)
    }
    const builds = assign(invs)
    out.push({ drops: cp, total: builds.reduce((t, b) => t + b.gain, 0), builds })
  }
  return out
}

/** Drops of a plan of `weeks` weeks: 240 TP a day, `tpCost` a run, `fiveStars` 5-star relics a run (FIVE_STARS_PER_RUN). */
export const dropsAfter = (weeks: number, tpCost: number, fiveStars: number, tpPerDay = 240): number =>
  Math.round(((weeks * 7 * tpPerDay) / tpCost) * fiveStars)

export function meanSe(xs: number[]): { mean: number; se: number } {
  const n = xs.length
  const mean = xs.reduce((a, b) => a + b, 0) / n
  const v = n > 1 ? xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1) : 0
  return { mean, se: Math.sqrt(v / n) }
}
/** Paired difference a - b over the same trials (the domains of one kind share their random numbers). */
export const pairedDiff = (a: number[], b: number[]): { mean: number; se: number } => meanSe(a.map((x, i) => x - b[i]))

export interface PlanRow {
  id: string
  kind: 'cavern' | 'planar'
  name: string
  mean: number
  se: number
  totals: number[]
}
/**
 * The verdict at one horizon: the best plan, and whether it beats the runner-up of the other kind and of its own kind by more than
 * `k` standard errors (paired within a kind, independent across kinds).
 */
export function planVerdict(
  rows: PlanRow[],
  k = 2,
): {
  best?: PlanRow
  sameKind?: { row: PlanRow; d: number; se: number; clear: boolean }
  otherKind?: { row: PlanRow; d: number; se: number; clear: boolean }
} {
  const sorted = [...rows].sort((a, b) => b.mean - a.mean)
  const best = sorted[0]
  if (!best) return {}
  const same = sorted.find(r => r !== best && r.kind === best.kind),
    other = sorted.find(r => r.kind !== best.kind)
  const sameKind =
    same &&
    (() => {
      const d = pairedDiff(best.totals, same.totals)
      return { row: same, d: d.mean, se: d.se, clear: d.mean > k * d.se }
    })()
  const otherKind =
    other &&
    (() => {
      const d = best.mean - other.mean,
        se = Math.hypot(best.se, other.se)
      return { row: other, d, se, clear: d > k * se }
    })()
  return { best, ...(sameKind && { sameKind }), ...(otherKind && { otherKind }) }
}

/**
 * Calibration (user 2026-12-24): the model's gain for a wearer is scaled by sim / model over a few of its end builds that were
 * simulated, clipped to [0, 1]: a wearer whose modelled gains the sim does not confirm (a linear proxy reading breakpoint steps,
 * a set table inside the noise) stops counting; the model is never scaled up. No probe, or no modelled gain: 1 (nothing to correct).
 * A gain the sim confirms in fewer than `minPositive` probes gives 0 (2026-12-24, the "leak"): each probe passes the noise rule with
 * ~5% chance when nothing changed, so one positive probe among four is ~20% likely by chance alone, and a tiny ratio times a badly
 * inflated model gain leaves a phantom about the size of that one probe (Rin Tohsaka, MoC Node 1: model 182, sim 1.3 from one probe;
 * calibrated +0.33 bars, every finalist sim 0). The driver adds probes for a wearer with exactly one positive (`EXTRA_PROBES`).
 */
export function calibrationFactor(probes: Array<{ model: number; sim: number }>, minPositive = 2): number {
  const m = probes.reduce((t, p) => t + p.model, 0),
    s = probes.reduce((t, p) => t + p.sim, 0)
  if (!probes.length || m <= 0) return 1
  if (probes.filter(p => p.sim > 0).length < minPositive) return 0
  return Math.min(1, Math.max(0, s / m))
}
/**
 * A 5-star substat's middle roll (the game's three tiers are 0.8 / 0.9 / 1.0 of the high roll; Fribbels' kernel uses the same
 * values): what "one roll of X" adds, for explaining which lines make a farmed piece better.
 */
export const MID_ROLL: Record<string, number> = {
  SPD: 2.3,
  HP: 38.1,
  ATK: 19.05,
  DEF: 19.05,
  'HP%': 3.888,
  'ATK%': 3.888,
  'DEF%': 4.86,
  'CRIT Rate': 2.916,
  'CRIT DMG': 5.832,
  'Break Effect': 5.832,
  'Effect Hit Rate': 3.888,
  'Effect RES': 3.888,
}
/** A wearer's substats ranked by calibrated bars per middle roll (weight x roll x bars per unit x factor), positive ones only. */
export function rollValues(w: Vec, unit: number, factor: number): Array<[string, number]> {
  return Object.entries(MID_ROLL)
    .map(([k, r]) => [k, (w[k] ?? 0) * r * unit * factor] as [string, number])
    .filter(x => x[1] > 0)
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
}
/** Quantiles of the second probe round, for a wearer whose first round has exactly one positive sim (see `calibrationFactor`). */
export const EXTRA_PROBES = [0.6, 0.8, 0.95]
/** How many probes the sim confirmed (sim > 0): exactly 1 asks for the second round. */
export const positives = (probes: Array<{ sim: number }>): number => probes.filter(p => p.sim > 0).length
/** The probes for one wearer: indexes of its builds at the median, the 90th percentile and the largest modelled gain (gain > 0 only). */
export function probeIndexes(gains: number[], qs = [0.5, 0.9, 1]): number[] {
  const pos = gains
    .map((g, i) => ({ g, i }))
    .filter(x => x.g > 0)
    .sort((a, b) => a.g - b.g || a.i - b.i)
  if (!pos.length) return []
  return [...new Set(qs.map(q => pos[Math.min(pos.length - 1, Math.round(q * (pos.length - 1)))].i))]
}

/**
 * Split plans: a cavern for `cw` weeks and a planar domain for the rest of the horizon. Caverns drop only relic slots and planar
 * domains only planar slots, and the model prices the two parts of a build apart (`bestBuild`), so a split's value is the sum of
 * the two plans' values at their own weeks (the SPD room is the one coupling: each part may use all of it; the finalist sims check
 * the joined build). The two drop streams are independent: standard errors add in quadrature. `cw` = 0 or the horizon is a
 * single-domain plan. `at(id, w)` gives a plan's value at w weeks (w > 0, a checkpoint).
 */
export interface SplitRow {
  cavern: string
  cw: number
  planar: string
  pw: number
  mean: number
  se: number
}
export function splitPlans(
  caverns: string[],
  planars: string[],
  weeks: number[],
  horizon: number,
  at: (id: string, w: number) => { mean: number; se: number },
): SplitRow[] {
  const ok = new Set(weeks)
  const val = (id: string, w: number) => (w === 0 ? { mean: 0, se: 0 } : at(id, w))
  const out: SplitRow[] = []
  for (const c of caverns)
    for (const p of planars)
      for (const cw of [0, ...weeks].filter(w => w <= horizon)) {
        const pw = horizon - cw
        if (pw !== 0 && !ok.has(pw)) continue
        const a = val(c, cw),
          b = val(p, pw)
        out.push({ cavern: c, cw, planar: p, pw, mean: a.mean + b.mean, se: Math.hypot(a.se, b.se) })
      }
  return out.sort((x, y) => y.mean - x.mean || x.se - y.se)
}

/** Quantile trials (by total at the last checkpoint) for the finalist simulations. */
export function quantileTrials(totals: number[], qs: number[]): number[] {
  const order = totals.map((t, i) => ({ t, i })).sort((a, b) => a.t - b.t || a.i - b.i)
  return [...new Set(qs.map(q => order[Math.min(order.length - 1, Math.max(0, Math.round(q * (order.length - 1))))].i))]
}
export { SLOTS6 }
