/**
 * Revert pass for Starward's chance search (user 2026-12-10): a build found by the expected-value search can carry moves that EV
 * values but the chance per attempt does not need (probe 6, MoC 1036 n1: Sparkle's SPD pieces, 35.7% with them vs 38.9% without on
 * 1,000 seeds). Each moved slot is tried back on the account's piece, and so is the whole account build at once (a swap between two
 * members can't go back one slot at a time; MoC 1037 n1 2026-12-19: Rin and the Trailblazer swapped Body and Feet, the account's
 * relics scored 52% per attempt vs the held build's 37%, ledger P57); the best revert that does not lower the score is kept, until
 * none is left (a tie goes to the first option, the whole revert: fewer moves). Pure helpers here; starward.ts scores the builds
 * with the seeded runs.
 */

import type { Build } from './search'

export interface Revert {
  key: string
  slot: string
  from: string
  to: string
}

/** One revert option: the slots it puts back and the build it gives. */
export interface RevertOption {
  reverts: Revert[]
  build: Build
}

/**
 * The options, the whole revert first: every moved slot back on the account's piece at once (only when two or more slots moved and
 * none of the account's pieces is excluded), then one moved slot each. A single slot is skipped when the original piece is excluded
 * (locked or a roster-mate's) or already worn by another slot of the build (taking it back would need a second move: the whole
 * revert covers that case).
 */
export function revertOptions(build: Build, original: Build, keys: string[], exclude: Set<string> = new Set()): RevertOption[] {
  const worn = new Set(keys.flatMap(k => Object.values(build[k] ?? {})))
  const moved: Revert[] = keys.flatMap(key =>
    Object.entries(original[key] ?? {})
      .filter(([slot, to]) => build[key]?.[slot] !== to)
      .map(([slot, to]) => ({ key, slot, from: build[key]?.[slot] ?? '', to })),
  )
  const out: RevertOption[] = []
  if (moved.length >= 2 && moved.every(r => !exclude.has(r.to))) {
    const b: Build = Object.fromEntries(keys.map(k => [k, { ...build[k] }]))
    for (const r of moved) b[r.key][r.slot] = r.to
    out.push({ reverts: moved, build: b })
  }
  for (const r of moved) {
    if (exclude.has(r.to) || worn.has(r.to)) continue
    const b: Build = Object.fromEntries(keys.map(k => [k, { ...build[k] }]))
    b[r.key][r.slot] = r.to
    out.push({ reverts: [r], build: b })
  }
  return out
}

/**
 * Greedy revert: each round scores every option in one batch and keeps the best one (by `rank`) that is `notWorse` than the current
 * build (default: a number score >= the current one; the chance search passes the one decision rule, maintenance plan 2.1).
 */
export async function revertWhileNotWorse<T = number>(
  start: Build,
  original: Build,
  keys: string[],
  exclude: Set<string>,
  score: (builds: Build[]) => Promise<T[]>,
  notWorse: (opt: T, cur: T) => boolean = (o, c) => (o as number) >= (c as number),
  rank: (x: T) => number = x => x as number,
): Promise<{ build: Build; score: T; reverted: Revert[]; evaluations: number }> {
  let build = start
  let [cur] = await score([start])
  let evaluations = 1
  const reverted: Revert[] = []
  for (;;) {
    const opts = revertOptions(build, original, keys, exclude)
    if (!opts.length) break
    const s = await score(opts.map(o => o.build))
    evaluations += opts.length
    let best = -1
    for (let j = 0; j < opts.length; j++) if (notWorse(s[j], cur) && (best < 0 || rank(s[j]) > rank(s[best]))) best = j
    if (best < 0) break
    build = opts[best].build
    cur = s[best]
    reverted.push(...opts[best].reverts)
  }
  return { build, score: cur, reverted, evaluations }
}
