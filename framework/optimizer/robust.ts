/**
 * The benefit check (user, 2026-12-05: "it doesn't make sense to recommend things without checking that they are benefitting
 * me"). The search accepts any swap that raises the simulated roster value, and PF / AS / MoC results move in steps (which kill
 * lands in which turn), so a swap can "gain" from a lucky kill timing alone (ledger: Hyacine's hands, PF 2028 Node 3: +440 at
 * +0, -40 at +15). Before a build is recommended, every move must earn its place:
 *
 *   - a move group = the changes from the account's build to the recommended one that must be undone together (undoing a
 *     change puts the account's relic back; if another member now wears that relic, that member's change joins the group);
 *   - its gain = roster value of the recommended build minus the same build with the group undone, measured at several enemy
 *     Max HP scales (sim.ts `hpScale`, default 0.96 / 0.98 / 1 / 1.02 / 1.04): small HP changes move kills a little in time,
 *     so a timing step scatters across the scales while a real effect stands out of that scatter;
 *   - kept only if the gain passes the noise rule [D, user 2026-12-06: a statistical test, the same as the relic-value engine,
 *     value-rules.ts `significantGain`]: each scale is a paired sample, and mean(gain) > k x SE(gain) (k = 2 by default,
 *     `--noise-k`), and its mean is at least `minRel` of the account build's value. (Until 2026-12-06 it had to be positive at
 *     EVERY scale, which dropped a real +30% move for one tiny negative scale: The Herta's Head in MoC 1036 n3, +21,985 /
 *     +12,875 / +13,067 / -5.6 / +10,085);
 *   - otherwise the weakest failing group is undone and every group is measured again (gains interact), until all pass.
 *
 * Leave-one-out keeps pieces that only work together (two pieces of a 2-piece set: undoing either loses the set).
 * Pure logic; the caller supplies `value` (starward.ts runs the sims).
 */
import type { Build, Change } from './search'
import { DEFAULT_NOISE_K, significantGain } from './value-rules.ts'

export const DEFAULT_SCALES = [0.96, 0.98, 1, 1.02, 1.04] as const
export const DEFAULT_MIN_REL = 0.01

/** The changes from `orig` to `rec`, grouped so each group can be undone on its own without putting a relic on two members. */
export function moveGroups(orig: Build, rec: Build): Change[][] {
  const changes: Change[] = []
  for (const m of Object.keys(rec).sort()) {
    const slots = new Set([...Object.keys(rec[m] ?? {}), ...Object.keys(orig[m] ?? {})])
    for (const slot of [...slots].sort()) {
      const from = orig[m]?.[slot], to = rec[m]?.[slot]
      if (from !== to) changes.push({ member: m, slot, from: from ?? '', to: to ?? '' })
    }
  }
  const parent = changes.map((_, i) => i)
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])))
  // Undoing c puts c.from back: whoever wears c.from in `rec` must be undone with it.
  changes.forEach((c, i) => {
    if (!c.from) return
    const j = changes.findIndex(d => d.to === c.from)
    if (j >= 0) parent[find(i)] = find(j)
  })
  const groups = new Map<number, Change[]>()
  changes.forEach((c, i) => { const r = find(i); groups.set(r, [...(groups.get(r) ?? []), c]) })
  return [...groups.values()]
}

/** `b` with `group` undone (the account's relics back in those slots). */
export function undo(b: Build, group: Change[]): Build {
  const out: Build = Object.fromEntries(Object.entries(b).map(([m, s]) => [m, { ...s }]))
  for (const c of group) {
    if (c.from) out[c.member][c.slot] = c.from
    else delete out[c.member][c.slot]
  }
  return out
}

export interface GroupCheck {
  changes: Change[]
  /** Roster value of the build minus the build with this group undone, per scale (higher value = better). */
  gains: number[]
  /** gains / |account build value| per scale. */
  rel: number[]
  mean: number
  pass: boolean
}

export interface GateResult {
  build: Build
  kept: GroupCheck[]
  /** In the order they were undone, each with the measurement that failed it. */
  dropped: GroupCheck[]
  /** Builds valued (each at every scale). */
  evaluated: number
}

/**
 * `value(builds)` -> per build, the roster value at each scale (higher is better; MoC passes minus the cost).
 * `scales` is only used for its length here (the caller's `value` knows what each index means).
 */
export async function gateMoves(
  orig: Build, rec: Build, value: (builds: Build[]) => Promise<number[][]>,
  o: { scales?: readonly number[], minRel?: number, noiseK?: number } = {},
): Promise<GateResult> {
  const minRel = o.minRel ?? DEFAULT_MIN_REL
  const k = o.noiseK ?? DEFAULT_NOISE_K
  const nScales = (o.scales ?? DEFAULT_SCALES).length
  const [base] = await value([orig])
  if (base.length !== nScales) throw new Error(`value() returned ${base.length} scales, expected ${nScales}`)
  let evaluated = 1
  let cur = rec
  const dropped: GroupCheck[] = []
  for (;;) {
    const groups = moveGroups(orig, cur)
    if (!groups.length) return { build: cur, kept: [], dropped, evaluated }
    const vals = await value([cur, ...groups.map(g => undo(cur, g))])
    evaluated += vals.length
    const checks: GroupCheck[] = groups.map((g, i) => {
      const gains = vals[0].map((v, s) => v - vals[i + 1][s])
      const rel = gains.map((x, s) => x / Math.max(1e-12, Math.abs(base[s])))
      const mean = rel.reduce((t, x) => t + x, 0) / rel.length
      return { changes: g, gains, rel, mean, pass: significantGain(gains, k) && mean >= minRel }
    })
    const failing = checks.filter(c => !c.pass)
    if (!failing.length) return { build: cur, kept: checks, dropped, evaluated }
    const worst = failing.reduce((a, b) => (b.mean < a.mean ? b : a))
    dropped.push(worst)
    cur = undo(cur, worst.changes)
  }
}
