/**
 * Revert pass for Starward's chance search (user 2026-12-10): a build found by the expected-value search can carry moves that EV
 * values but the chance per attempt does not need (probe 6, MoC 1036 n1: Sparkle's SPD pieces, 35.7% with them vs 38.9% without on
 * 1,000 seeds). Each moved slot is tried back on the account's piece; the best revert that does not lower the score is kept, until
 * none is left. Pure helpers here; starward.ts scores the builds with the seeded runs.
 */

import type { Build } from './search'

export interface Revert { key: string, slot: string, from: string, to: string }

/**
 * Builds that put one moved slot back on the original piece. A slot is skipped when the original piece is excluded (locked or a
 * roster-mate's) or already worn by another slot of the build (taking it back would need a second move).
 */
export function revertOptions(build: Build, original: Build, keys: string[], exclude: Set<string> = new Set()): Array<{ revert: Revert, build: Build }> {
  const worn = new Set(keys.flatMap(k => Object.values(build[k] ?? {})))
  const out: Array<{ revert: Revert, build: Build }> = []
  for (const key of keys) {
    for (const [slot, to] of Object.entries(original[key] ?? {})) {
      const from = build[key]?.[slot]
      if (from === to || exclude.has(to) || worn.has(to)) continue
      const b: Build = Object.fromEntries(keys.map(k => [k, { ...build[k] }]))
      b[key][slot] = to
      out.push({ revert: { key, slot, from: from ?? '', to }, build: b })
    }
  }
  return out
}

/** Greedy revert: each round scores every single revert in one batch and keeps the best one whose score is >= the current one. */
export async function revertWhileNotWorse(start: Build, original: Build, keys: string[], exclude: Set<string>,
  score: (builds: Build[]) => Promise<number[]>): Promise<{ build: Build, score: number, reverted: Revert[], evaluations: number }> {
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
    for (let j = 0; j < opts.length; j++) if (s[j] >= cur && (best < 0 || s[j] > s[best])) best = j
    if (best < 0) break
    build = opts[best].build
    cur = s[best]
    reverted.push(opts[best].revert)
  }
  return { build, score: cur, reverted, evaluations }
}
