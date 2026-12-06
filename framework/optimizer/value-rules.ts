/**
 * Pure rules of the relic-value engine (value.ts) and the upgrade planner (upgrade.ts); tests: value-rules.test.ts.
 *
 * - `passes`: the benefit-check rule (robust.ts `gateMoves`) on a per-scale change: positive at EVERY enemy-HP scale and a mean
 *   relative gain >= minRel (1%) of the roster's value.
 * - `bestPerMode`: per mode the best placement by mean error-bar units, leaving out infeasible ones and, unless allowed,
 *   SPD-LOWERING ones (2026-12-06, CLAUDE.md OP2: the Starward optimizer lists SPD-lowering moves apart, "not recommended
 *   until settled"; `--allow-spd-lowering` opts in).
 * - `levellingGain`: the levelling question (coordinator 2026-12-06: ATK boots on Dan Heng PT were "worth levelling" because
 *   ANY non-SPD boots gained the same at +0): per mode the +15 relic's best per-scale change minus the as-is relic's best (each
 *   counted only when the optimizer would equip it, i.e. it passes the benefit check; else no change), so levelling is worth it
 *   only when the
 *   DIFFERENCE passes the benefit-check rule; units = value at +15 - value now.
 */

export interface ScoredPlacement {
  m: number
  /** Change per HP scale vs the build without the relic (higher = better). */
  deltas: number[]
  /** Mean change in error-bar units. */
  units: number
  spdLowering?: boolean
  infeasible?: string
  /** Passes the benefit check on its own (`passes`): only then would the optimizer equip it. */
  worth?: boolean
}

/** Benefit-check rule: positive at every scale and mean(delta / base) >= minRel. */
export function passes(deltas: number[], base: number[], minRel: number): boolean {
  if (!deltas.length) return false
  const rel = deltas.map((d, s) => d / Math.max(1e-9, Math.abs(base[s])))
  return deltas.every(d => d > 0) && rel.reduce((t, x) => t + x, 0) / rel.length >= minRel
}

/** Per mode, the best feasible placement by units (SPD-lowering ones only when `allowSpdLowering`). */
export function bestPerMode<T extends ScoredPlacement>(all: T[], nModes: number, allowSpdLowering: boolean): Array<T | undefined> {
  return Array.from({ length: nModes }, (_, mi) => all
    .filter(v => v.m === mi && !v.infeasible && (allowSpdLowering || !v.spdLowering))
    .sort((a, b) => b.units - a.units)[0])
}

/** Value of a relic: sum over modes of max(0, best units). */
export const relicUnits = (best: Array<ScoredPlacement | undefined>): number => best.reduce((t, v) => t + Math.max(0, v?.units ?? 0), 0)

/**
 * The per-scale change a mode's best placement brings if the optimizer would equip it: it passes the benefit check (`worth`;
 * when not given, a positive mean), else none.
 */
const equipped = (v: ScoredPlacement | undefined, n: number): number[] => (v && (v.worth ?? v.units > 0) && v.deltas.every(Number.isFinite) ? v.deltas : Array(n).fill(0))

/**
 * Gain of levelling over equipping as is. `best15[m]` / `bestNow[m]`: the modes' best placements of the +15 relic and the relic
 * as it is now; `base[m]` = the mode's roster value per scale.
 */
export function levellingGain(best15: Array<ScoredPlacement | undefined>, bestNow: Array<ScoredPlacement | undefined>, base: number[][], minRel: number): { units: number, worth: boolean, perMode: number[][] } {
  const perMode = base.map((b, m) => {
    const a = equipped(best15[m], b.length), z = equipped(bestNow[m], b.length)
    return a.map((x, s) => x - z[s])
  })
  return { units: relicUnits(best15) - relicUnits(bestNow), worth: perMode.some((g, m) => passes(g, base[m], minRel)), perMode }
}

// ------------------------------------------------------------------------------------------- set bonuses (user 2026-12-06)
// Breaking a set is judged by the sim, not excluded: the stat proxy cannot see a set bonus, so each active bonus tier of each
// fielded member is MEASURED once per run (value.ts: one piece of the set relabelled to a set the member does not wear; stats
// identical, only the tier drops) and a breaking placement's proxy is its stat gain minus the measured value of the tier it
// loses. Finding when breaking a 4-piece pays is where the computational approach beats a human.

/** Active bonus tier of `n` pieces of one set: cavern 2 = 4-piece, 1 = 2-piece; planar 1 = 2-piece. */
export const setTier = (n: number, planar: boolean): number => (planar ? (n >= 2 ? 1 : 0) : n >= 4 ? 2 : n >= 2 ? 1 : 0)
/** Pieces per set among the member's sets of one kind (cavern or planar). */
export function setCounts(sets: string[]): Map<string, number> {
  const c = new Map<string, number>()
  for (const s of sets) c.set(s, (c.get(s) ?? 0) + 1)
  return c
}
/** Bonus tiers lost when piece `index` of `sets` (one kind) becomes set `to`: e.g. [{ set, from: 2, to: 1 }] = 4-piece -> 2-piece. */
export function tiersLost(sets: string[], index: number, to: string, planar: boolean): Array<{ set: string, from: number, to: number }> {
  const before = setCounts(sets), after = setCounts(sets.map((s, i) => (i === index ? to : s)))
  return [...before].map(([set, n]) => ({ set, from: setTier(n, planar), to: setTier(after.get(set) ?? 0, planar) })).filter(x => x.to < x.from)
}
/** "4->2" / "2->0" for a lost tier, in pieces as the game counts bonuses. */
export const tierLabel = (t: { from: number, to: number }, _planar: boolean): string => `${2 * t.from}->${2 * t.to}` // tier x = 2x pieces
/**
 * The measuring clone: `r` with its set relabelled (main stat, substats, level and slot untouched), so only the set count of the
 * member changes. `setId` / `name` must be a set of the same kind the member does not wear (one piece of a set gives no bonus).
 */
export function relabelSet<T extends { set_id: string, name?: string, _uid?: string }>(r: T, setId: string, name: string, uid: string): T {
  return { ...r, set_id: setId, name, _uid: uid }
}

/**
 * The set-bonus value the screen prices a break with, conservatively: an apparent LOSS from breaking (mean > 0) is always charged,
 * but a GAIN from breaking (mean < 0) is credited only when no HP scale says the bonus helps (every change <= 0). A long,
 * step-like node (MoC 1036 n3, ~1,300 AV) moves by +-100 AV from any change; Anaxa's Eagle 4-piece there measured -22 / -16 /
 * +163 / +137 / +102 AV (mean "-0.73 bars"), which priced every Body piece on her as a gain and filled the prefilter with Body
 * pieces (2026-12-06 run). The screen only orders: every placement is still simulated and benefit-checked.
 */
export function pricedBonus(deltas: number[], units: number): number {
  if (!deltas.length) return 0 // nothing measured
  if (units >= 0) return units
  return deltas.every(d => d <= 0) ? units : 0
}
