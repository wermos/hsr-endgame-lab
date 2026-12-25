/**
 * A long Monte Carlo task as parts on several workers, and the parts back as one result (sim.ts `SimPool.simulate`;
 * perf-2026-12.md, 2026-12-14). Pure: no NouSR import, so `node --test seedparts.test.ts` runs it.
 */

/** What splitSeeds reads of a task (sim.ts `SimTask`). */
export interface SeedTask {
  id: number
  monteCarlo?: { seeds: number; baseSeed: number }
  seedsOnly?: true
}
/** What mergeSeeds reads of a part's result (sim.ts `SimOut`; `monteCarlo` = one entry per seed, in seed order). */
export interface SeedOut {
  id: number
  error?: string
  monteCarlo?: unknown[]
}

/** At least this many seeds per part (`partCount`): each part builds its own battle setup (~60 ms). */
export const MC_PART_MIN = 5

/**
 * How many parts a task of `seeds` seeds runs as, when `tasks` seeded tasks arrive and `free` workers have nothing to do (idle, less
 * the queue and the call's other tasks): an equal share of the free workers, never more parts than free workers, at least
 * MC_PART_MIN seeds per part. A part costs more than its seeds (each worker that runs a part of a task asks the kernel that task's
 * distinct requests again, its memo being its own; measured 2026-12-14: an Elation PF task took ~190 s for 200 seeds whole and as
 * long for 100 of them as a part), so a split only pays where the workers would otherwise wait: there no part queues behind another
 * and the call's wall time cannot grow. Any split gives the same seeds (`splitSeeds`); this only sets the load balance.
 */
export function partCount(seeds: number, tasks: number, free: number): number {
  if (!(Number.isInteger(seeds) && seeds >= 1)) return 1
  return Math.max(1, Math.min(Math.floor(free / Math.max(1, tasks)), Math.floor(seeds / MC_PART_MIN)))
}

/**
 * A task as `n` parts (perf-2026-12.md, 2026-12-14): the first runs the expected-value battle and the first seeds, as the whole task
 * would; each other part (`seedsOnly`) plays the next seeds on its own battle setup. Exact: each seeded battle is a new Battle on a
 * setup built from the same inputs (as NouSR's runMonteCarlo reuses one), with its own seed; the kernel memo only answers what the
 * kernel would (NouSR monteCarloParts.integration.test.ts). Sizes differ by at most one seed, the larger first.
 */
export function splitSeeds<T extends SeedTask>(task: T, parts: number): T[] {
  const mc = task.monteCarlo
  if (!mc || task.seedsOnly || !(Number.isInteger(mc.seeds) && Number.isInteger(parts) && parts > 1 && mc.seeds >= parts)) return [task]
  const n = parts,
    size = Math.floor(mc.seeds / n),
    extra = mc.seeds % n
  const out: T[] = []
  let from = 0
  for (let p = 0; p < n; p++) {
    const seeds = size + (p < extra ? 1 : 0)
    out.push({ ...task, monteCarlo: { ...mc, baseSeed: mc.baseSeed + from, seeds }, ...(p > 0 && { seedsOnly: true as const }) } as T)
    from += seeds
  }
  return out
}

/**
 * The parts of one task back as the whole task's result (`splitSeeds`): the first part's, with every part's seeds in order. A first
 * part that failed is the result as it is (the whole task stops there too: the expected-value run comes first); a later part that
 * fails while the first ran is an error (fail fast: the same setup built in the first part).
 */
export function mergeSeeds<O extends SeedOut>(parts: O[]): O {
  const [first, ...rest] = parts
  if (rest.length === 0 || first.error !== undefined) return first
  const bad = rest.find(r => r.error !== undefined || !r.monteCarlo)
  if (bad) throw new Error(`a seeded part of task ${first.id} failed while its first part ran: ${bad.error ?? 'no seeds returned'}`)
  return { ...first, monteCarlo: [...first.monteCarlo!, ...rest.flatMap(r => r.monteCarlo!)] } as O
}
