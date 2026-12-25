/**
 * Content-keyed sim cache across runs (research-search-2026-12.md idea E1; perf-2026-12.md). A sim's result is a pure function of
 * the code, the data and its inputs, so a re-run (a larger `--upgrade --top`, `--recon` after `--upgrade`, a Starward re-run)
 * takes the sims an earlier run already did from disk.
 *
 * - **Key** = SHA-256 of: the version (the bundle that runs, every file under tools/nousr/data, the Node version) + the scenario
 *   file's text and the account export it names + team id + overrides (stage, buff, kit options, enemy HP scale, ...) + the enemy
 *   count + each replaced member's relics by content (`_uid`, `location`, `lock`, `discard` left out: the simulation does not read
 *   them, NouSR kernel/fribbels/scannedRelics.ts) + the death-risk replay's options when the task asks for one (downrisk.ts; a task
 *   without them keeps the key it always had). Paths are not in the key, so a moved checkout keeps its cache.
 * - **Value** = the raw `SimOut` (without its task id), independent of the objective and of `--pf-score`. Runs that ended in an
 *   error are not stored.
 * - **Check:** about 1 in 100 hits (chosen by key, so the same ones each time) is simulated again and must match to the bit, or
 *   the run stops (`SimCacheMismatch`). The sims are deterministic, so any mismatch means a key misses an input.
 * - **Off** with `--no-cache`, and for `--self-test` (its relic copies differ from the worn pieces only by uid, so every one
 *   would be a hit and the self-test would test nothing).
 * - **Storage:** `framework/optimizer/.simcache/<version>.jsonl` (git-ignored), one line per sim, appended; read once when a pool
 *   starts. A torn line (two processes appending at once) is skipped, never trusted.
 */
import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

/** What the cache needs from sim.ts (kept structural so this file has no NouSR runtime imports and `node --test` runs it). */
export interface CacheTask {
  id: number
  team: number
  relics: Record<string, ScanRelic[]>
  count: number
  deathRisk?: object
  monteCarlo?: object
}
export interface CacheOut {
  id: number
  error?: string
}
export interface CacheTeamRef {
  scenarioPath: string
  teamId: string
  overrides: object
}

export class SimCacheMismatch extends Error {}

const sha = (s: string | Buffer) => createHash('sha256').update(s).digest('hex')

/** JSON that keeps every number exactly: -0, NaN and the infinities (which plain JSON loses) are written as tagged strings. */
export const encode = (v: unknown): string =>
  JSON.stringify(v, (_k, x: unknown) =>
    typeof x === 'number' && (!Number.isFinite(x) || Object.is(x, -0)) ? `\u0000num:${Object.is(x, -0) ? '-0' : String(x)}` : x,
  )
export const decode = <T>(s: string): T =>
  JSON.parse(s, (_k, x: unknown) => (typeof x === 'string' && x.startsWith('\u0000num:') ? Number(x.slice(5)) : x)) as T
const IGNORED_RELIC_FIELDS = new Set(['_uid', 'location', 'lock', 'discard'])

/** A relic as the simulation sees it: every field but the four it does not read, keys sorted. */
export function relicContent(r: ScanRelic): string {
  const o = r as unknown as Record<string, unknown>
  return JSON.stringify(
    Object.keys(o)
      .filter(k => !IGNORED_RELIC_FIELDS.has(k))
      .sort()
      .map(k => [k, o[k]]),
  )
}

/** The cache key of one task, given the key of its pool team (`teamKey`). */
export function taskKey(teamKey: string, task: Pick<CacheTask, 'relics' | 'count' | 'deathRisk' | 'monteCarlo'>): string {
  const members = Object.keys(task.relics)
    .sort()
    .map(m => [m, task.relics[m].map(relicContent).sort()])
  const sorted = (o: object) =>
    Object.keys(o)
      .sort()
      .map(k => [k, (o as Record<string, unknown>)[k]])
  // Keys of tasks without the Monte Carlo option are the old ones (entries cached before it stay valid).
  const mc = task.monteCarlo === undefined ? [] : [['monteCarlo', sorted(task.monteCarlo)]]
  if (task.deathRisk === undefined && !mc.length) return sha(JSON.stringify([teamKey, task.count, members]))
  return sha(JSON.stringify([teamKey, task.count, members, ...(task.deathRisk === undefined ? [] : [sorted(task.deathRisk)]), ...mc]))
}

/** Whether a hit with this key is simulated again (about 1 in `every`). */
export const recheck = (key: string, every = 100): boolean => parseInt(key.slice(0, 8), 16) % every === 0

/** The version: everything a sim's result depends on besides its own inputs. */
export function codeVersion(bundle: string, dataDirs: string[]): string {
  const h = createHash('sha256')
  h.update(process.version)
  h.update(readFileSync(bundle))
  for (const dir of dataDirs) {
    h.update(`\u0000dir ${dataDirs.indexOf(dir)}`)
    const files = (readdirSync(dir, { recursive: true }) as string[]).map(String).sort()
    for (const f of files) {
      const p = join(dir, f)
      if (!statSync(p).isFile()) continue
      h.update(`\u0000${f.replace(/\\/g, '/')}\u0000`)
      h.update(readFileSync(p))
    }
  }
  return h.digest('hex').slice(0, 16)
}

export interface SimCacheOptions {
  file: string
  /** One key per pool team: scenario text + account + team id + overrides (built by `teamKeys`). */
  teamKeys: string[]
  /** Re-simulate about 1 in this many hits (0 = never). */
  recheckEvery?: number
}

/** The team keys of a pool: scenario text, the account export it names, team id and overrides. */
const fileHashes = new Map<string, string>()
export function teamKeys(refs: CacheTeamRef[], accountOf: (scenarioPath: string, scenarioText: string) => string | undefined): string[] {
  const read = (p: string) => {
    let t = fileHashes.get(p)
    if (t === undefined) {
      t = sha(readFileSync(p))
      fileHashes.set(p, t)
    }
    return t
  }
  return refs.map(r => {
    const text = readFileSync(r.scenarioPath, 'utf8')
    const account = accountOf(r.scenarioPath, text)
    return sha(JSON.stringify([sha(text), account && existsSync(account) ? read(account) : null, r.teamId, r.overrides]))
  })
}

export class SimCache<O extends CacheOut> {
  private readonly map = new Map<string, Omit<O, 'id'>>()
  hits = 0
  misses = 0
  rechecked = 0
  private readonly o: SimCacheOptions
  constructor(o: SimCacheOptions) {
    this.o = o
    if (existsSync(o.file)) {
      for (const line of readFileSync(o.file, 'utf8').split('\n')) {
        if (!line) continue
        try {
          const [k, v] = decode<[string, Omit<O, 'id'>]>(line)
          if (typeof k === 'string' && v && typeof v === 'object') this.map.set(k, v)
        } catch {
          /* torn line: skipped */
        }
      }
    }
  }

  get size(): number {
    return this.map.size
  }

  /** Runs `tasks` through the cache: hits from the map (a few re-simulated and compared), misses through `simulate`. */
  async run<T extends CacheTask>(tasks: T[], simulate: (tasks: T[]) => Promise<O[]>): Promise<O[]> {
    const keys = tasks.map(t => taskKey(this.o.teamKeys[t.team], t))
    const out = new Array<O>(tasks.length)
    const todo: number[] = []
    const checks: number[] = []
    tasks.forEach((t, i) => {
      const v = this.map.get(keys[i])
      if (v === undefined) {
        todo.push(i)
        return
      }
      this.hits++
      // A fresh copy per hit: a caller may change what it gets.
      out[i] = { ...decode<Omit<O, 'id'>>(encode(v)), id: t.id } as O
      if (this.o.recheckEvery && recheck(keys[i], this.o.recheckEvery)) checks.push(i)
    })
    this.misses += todo.length
    const run = [...todo, ...checks]
    if (!run.length) return out
    const res = await simulate(run.map(i => tasks[i]))
    const lines: string[] = []
    run.forEach((i, n) => {
      const r = res[n]
      if (n >= todo.length) {
        this.rechecked++
        const { id: _a, ...fresh } = r
        const { id: _b, ...kept } = out[i]
        if (encode(fresh) !== encode(kept)) {
          throw new SimCacheMismatch(
            `sim cache: a re-simulated hit differs from the stored result (key ${keys[i].slice(0, 12)}): the key misses an input. Run with --no-cache, and delete ${this.o.file}.`,
          )
        }
        return
      }
      out[i] = r
      if (r.error === undefined) {
        const { id: _id, ...v } = r
        const line = encode([keys[i], v])
        // Kept as read back from the line, so a hit in this process equals a hit in the next one.
        this.map.set(keys[i], decode<[string, Omit<O, 'id'>]>(line)[1])
        lines.push(line)
      }
    })
    if (lines.length) {
      mkdirSync(dirname(this.o.file), { recursive: true })
      appendFileSync(this.o.file, lines.join('\n') + '\n')
    }
    return out
  }
}

let versionMemo: { key: string; version: string } | undefined

/**
 * The cache for a pool running `bundle` on `teams`, or undefined when caching is off (`--no-cache`, `--self-test`). The version is
 * computed once per process. `accountOf` names the export a scenario reads (sim.ts passes NouSR's own resolver).
 */
export function openSimCache<O extends CacheOut>(
  bundle: URL,
  teams: CacheTeamRef[],
  o: { dataDirs: string[]; accountOf: (scenarioPath: string, scenarioText: string) => string | undefined },
): SimCache<O> | undefined {
  if (process.argv.includes('--no-cache') || process.argv.includes('--self-test')) return undefined
  const file = fileURLToPath(bundle)
  const key = JSON.stringify([file, o.dataDirs])
  if (versionMemo?.key !== key) versionMemo = { key, version: codeVersion(file, o.dataDirs) }
  const dir = resolve(dirname(file), '..', '.simcache')
  return new SimCache<O>({ file: join(dir, `${versionMemo.version}.jsonl`), teamKeys: teamKeys(teams, o.accountOf), recheckEvery: 100 })
}
