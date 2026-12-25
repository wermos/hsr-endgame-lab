/**
 * The final pass by attempts (user 2026-12-25, option B of attempt-pricing-design-2026-12.md, build step 3): after the EV searches,
 * every slot of a roster's recommended build is tried once more against a few candidate pieces, each priced by the roster's expected
 * banked result after `attempts` tries (attempts.ts), read off seeded attempts. EV proposes; this decides the pieces EV calls a tie
 * (ledger 232: Bronya's Link Rope, 50% -> 63.5% clears per attempt at the same EV result).
 *
 * Per slot, in member then slot order: the current piece against its candidates on the same seeds. Seeds are played in looks
 * (`looks`, e.g. 50 / 100 / 150 / 200); after an interim look a candidate whose gain cannot plausibly be positive (mean + lookZ x
 * SE <= 0) stops. At the last look the candidate with the highest mean gain among those that pass the noise rule (mean > noiseK x
 * SE and >= minRel of the start build's expected banked total) replaces the current piece. Pure: the caller supplies the values.
 */
import { pairedBankedGain, expectedBanked, lowerIsBetter, type AttemptMode } from './attempts.ts'
import { SLOTS, assign, holderOf, type Build } from './search.ts'

export interface FinalPassInput {
  /** Members whose slots may change, in visiting order. */
  keys: string[]
  start: Build
  /** Pieces to try in a slot of `cur` (the current piece is the reference; a piece another member wears is skipped). */
  candidates: (key: string, slot: string, cur: Build) => string[]
  /**
   * Per build, node x seed values on the first `n` seeds (attempts.ts `attemptValue`; seed i the same draw stream for every build), or
   * `{ error }` when the sim refuses the build (e.g. a set without a module): such a candidate is skipped; the reference must run.
   */
  values: (builds: Build[], n: number) => Promise<Array<number[][] | { error: string }>>
  /** Seed counts at which to look, ascending; the last is the full sample. */
  looks: number[]
  attempts: number
  mode: AttemptMode
  minRel: number
  noiseK: number
  /** Interim stop: a candidate with mean + lookZ x SE <= 0 at an interim look stops. */
  lookZ: number
  /** Hard constraints (turn-order SPD rules): a build `accept` rejects is never tried. */
  accept?: (b: Build) => boolean
  log?: (line: string) => void
}

export interface FinalMove {
  key: string
  slot: string
  from: string
  to: string
  gain: number
  se: number
  rel: number
  /** 1-based place of the taken piece in its slot's candidate list (the caller's order, e.g. proxy rank then the account's piece). */
  rank: number
}

export interface FinalPassResult {
  build: Build
  moves: FinalMove[]
  /** Candidate builds priced (each on at least the first look's seeds). */
  tried: number
  /** Candidates the sim refused, with its error (skipped). */
  refused: Array<{ key: string; slot: string; uid: string; error: string }>
  /** Candidate x seed battles asked for (cache hits included). */
  seeds: number
  /** Per look (same order as `looks`): candidates still open, i.e. priced on that look's seeds (maintenance plan 2.11). */
  reached: number[]
}

export async function finalPass(o: FinalPassInput): Promise<FinalPassResult> {
  if (!o.looks.length || o.looks.some((n, i) => !(Number.isInteger(n) && n >= 2) || (i > 0 && n <= o.looks[i - 1])))
    throw new Error(`finalPass: looks must be ascending whole numbers >= 2, got ${o.looks.join(', ')}`)
  const N = o.looks[o.looks.length - 1]
  const ok = (v: number[][] | { error: string }, what: string): number[][] => {
    if (!Array.isArray(v)) throw new Error(`finalPass: ${what} failed to run (${v.error})`)
    return v
  }
  const base = ok((await o.values([o.start], N))[0], 'the start build')
  const baseTotal = expectedBanked(base, o.attempts, lowerIsBetter(o.mode))
  let cur = o.start
  const moves: FinalMove[] = []
  let tried = 0,
    seeds = 0
  const refused: FinalPassResult['refused'] = []
  const reached = o.looks.map(() => 0)
  for (const key of o.keys) {
    for (const slot of SLOTS) {
      const from = cur[key]?.[slot] ?? ''
      const cands = [...new Set(o.candidates(key, slot, cur))]
        .map((uid, i) => ({ uid, rank: i + 1 }))
        .filter(c => c.uid !== from && !holderOf(cur, c.uid))
      let open = cands.map(c => ({ ...c, build: assign(cur, key, slot, c.uid).build })).filter(c => !o.accept || o.accept(c.build))
      if (!open.length) continue
      tried += open.length
      let best: { uid: string; rank: number; build: Build; gain: number; se: number; rel: number } | undefined
      for (const [li, n] of o.looks.entries()) {
        reached[li] += open.length
        const vals = await o.values([cur, ...open.map(c => c.build)], n)
        const ref = ok(vals[0], `${key} ${slot}'s current build`)
        seeds += open.length * n
        const last = n === N
        const next: typeof open = []
        open.forEach((c, i) => {
          const v = vals[i + 1]
          if (!Array.isArray(v)) {
            refused.push({ key, slot, uid: c.uid, error: v.error })
            return
          }
          const g = pairedBankedGain(ref, v, o.attempts, o.mode)
          if (!last) {
            if (g.mean + o.lookZ * g.se > 0) next.push(c)
            return
          }
          const rel = g.mean / Math.max(1e-12, Math.abs(baseTotal))
          if (g.mean > o.noiseK * g.se && rel >= o.minRel && (!best || g.mean > best.gain)) best = { ...c, gain: g.mean, se: g.se, rel }
        })
        if (!last) open = next
        if (!open.length) break
      }
      if (best) {
        cur = best.build
        moves.push({ key, slot, from, to: best.uid, gain: best.gain, se: best.se, rel: best.rel, rank: best.rank })
        o.log?.(`${key} ${slot} ${from || '-'} -> ${best.uid}: expected banked ${best.gain.toFixed(3)} better (SE ${best.se.toFixed(3)})`)
      }
    }
  }
  return { build: cur, moves, tried, seeds, refused, reached }
}
