/**
 * Down risk next to Starward's rosters (user decision 2026-12-09, brief starward-down-column): the chance that a character is
 * downed, per node and for a roster, read from NouSR's death-risk replay (tools/nousr/src/battle/deathRisk.ts, `nousr run
 * --death-risk`; framework ledger 68). SHOWN ONLY: it never enters a price, a ranking or a verdict (decision "Random targets
 * (2026-12-09)": the expected-value run stays the price, no Monte Carlo inside the pricing).
 *
 * What a number means:
 * - Per node: the share of `trials` replays of the node's expected-value run (EV crits; enemy hits never crit, DESIGN.md decision
 *   8) with random enemy targets in which at least one character was downed. Memosprites do not count. The 95% interval is the
 *   engine's Wilson interval on that share. The replay keeps the EV run's timeline (a downed ally still acts; nothing reacts to who
 *   was really hit): the engine's own approximations (`DEATH_RISK_APPROXIMATIONS`) apply.
 * - Not measured ("n/a"): a run where the stage allowed negative HP (`negative-hp`: AS 3023 node 2). There DMG takes HP below 0 and
 *   downs no one, in the run and in the replay, so a 0% would read as safe when it is not measured (gap-sensitivity-engine-2026-12.md).
 * - Per roster: P(no down on any node) = the product over its measured nodes of (1 - P(down)), the nodes taken as independent
 *   (separate fights). Its interval multiplies the nodes' interval ends: a conservative band, not an exact 95% interval.
 *   A node not measured is left out of the product and named.
 * - "EV k down": the expected-value run itself ended with k characters downed (the priced run already counts that).
 *
 * Plain data in, plain data out (no NouSR runtime imports), so `node --test downrisk.test.ts` runs it directly.
 */

/** The replay's options (NouSR `DeathRiskOptions`). */
export interface DownRiskOptions {
  trials: number
  seed: number
  bounce: 'aggro' | 'uniform'
}

/**
 * Default replays per run (the gap-measure report's count): 2,000 gives a 95% interval of about +-2.2 points at 50%, +-1.3 at 10%.
 * Cost measured 2026-12-09 with the EV run included: 12 PF / 10 MoC / 9 AS team x node runs in 2 / 1 / 1 s on 3 workers.
 */
export const DEFAULT_DOWN_TRIALS = 2000
/** Fixed seed (NouSR's `--seed` default), so a rerun reproduces every number. */
export const DOWN_SEED = 1

/** What a worker returns for one run's replay (sim.ts `SimOut.deathRisk`). */
export interface RunDownRisk {
  trials: number
  seed: number
  bounce: 'aggro' | 'uniform'
  /** Trials in which no character was downed, and the engine's 95% Wilson interval on that share. */
  clean: number
  cleanLow: number
  cleanHigh: number
  /** Negative HP was allowed during the run (a negative-hp stage): the replay downs no one there. */
  negativeHp: boolean
  /** Per party member (memosprites included, marked by kind): the share of trials in which it was downed. */
  units: Array<{ unit: string; kind: string; pDowned: number }>
  /** The most frequent downs: member, enemy attack, when, share of trials. */
  top: Array<{ unit: string; enemyName: string; attack: string; cycle: number; wave: number; p: number }>
  /** What the run did that the replay does not reproduce (NouSR trace notes). */
  notes: string[]
}

/** One team x node's down risk as shown. */
export type NodeDown =
  | {
      kind: 'measured'
      p: number
      k: number
      n: number
      low: number
      high: number
      evDowned: number
      top: RunDownRisk['top']
      notes: string[]
    }
  | { kind: 'na'; why: string; evDowned: number; notes: string[] }
  | { kind: 'error'; why: string }

/** A roster's chance of no downed character over its nodes (independent nodes). */
export interface RosterDown {
  /** NaN when no node is measured or a node failed. */
  p: number
  low: number
  high: number
  /** 1-based node numbers left out of the product, with the reason. */
  left: Array<{ node: number; why: string }>
}

const isProb = (x: number) => Number.isFinite(x) && x >= 0 && x <= 1

/** Fail fast (CLAUDE.md "Fail fast", 2026-12-08): an invalid number from the replay stops the run instead of showing a wrong share. */
function check(r: RunDownRisk): void {
  const bad = (what: string) => {
    throw new Error(
      `down risk: invalid replay result (${what}): ${JSON.stringify({ trials: r.trials, clean: r.clean, cleanLow: r.cleanLow, cleanHigh: r.cleanHigh })}`,
    )
  }
  if (!Number.isInteger(r.trials) || r.trials <= 0) bad('trials must be a positive whole number')
  if (!Number.isInteger(r.clean) || r.clean < 0 || r.clean > r.trials) bad('clean trials must be a whole number from 0 to trials')
  if (!isProb(r.cleanLow) || !isProb(r.cleanHigh) || r.cleanLow > r.clean / r.trials + 1e-9 || r.cleanHigh < r.clean / r.trials - 1e-9)
    bad('interval must hold the share and lie in [0, 1]')
  for (const u of r.units) if (!isProb(u.pDowned)) bad(`${u.unit}'s share downed is not in [0, 1]`)
}

/**
 * A node's down risk from its run's replay. `evDowned` = characters downed in the EV run; `error` = the run failed (no replay).
 */
export function nodeDown(r: RunDownRisk | undefined, evDowned: number, error?: string): NodeDown {
  if (error !== undefined) return { kind: 'error', why: error }
  if (!r) return { kind: 'error', why: 'no replay result' }
  if (!Number.isInteger(evDowned) || evDowned < 0) throw new Error(`down risk: invalid EV downed count ${evDowned}`)
  check(r)
  if (r.negativeHp) return { kind: 'na', why: 'negative HP allowed: the replay downs no one', evDowned, notes: r.notes }
  const k = r.trials - r.clean
  // Causes of character downs only (memosprite downs do not count, as in P(down)).
  const characters = new Set(r.units.filter(u => u.kind === 'character').map(u => u.unit))
  const top = r.top.filter(t => characters.has(t.unit))
  return { kind: 'measured', p: k / r.trials, k, n: r.trials, low: 1 - r.cleanHigh, high: 1 - r.cleanLow, evDowned, top, notes: r.notes }
}

/** P(no down on any node) = product over the measured nodes of (1 - P(down)); interval from the nodes' interval ends. */
export function rosterDown(nodes: NodeDown[]): RosterDown {
  const left: RosterDown['left'] = []
  let p = 1,
    low = 1,
    high = 1,
    measured = 0,
    failed = false
  nodes.forEach((d, i) => {
    if (d.kind === 'measured') {
      p *= 1 - d.p
      low *= 1 - d.high
      high *= 1 - d.low
      measured++
    } else {
      left.push({ node: i + 1, why: d.kind === 'na' ? 'not measured (negative HP)' : `error: ${d.why}` })
      if (d.kind === 'error') failed = true
    }
  })
  if (failed || measured === 0) return { p: NaN, low: NaN, high: NaN, left }
  return { p, low, high, left }
}

/** A probability as a percentage with one decimal (0% and 100% exact). */
export function pct(x: number): string {
  if (!isProb(x)) return '?'
  if (x === 0) return '0%'
  if (x === 1) return '100%'
  return `${(100 * x).toFixed(1)}%`
}

/** A node's cell in a roster line: "48.1%", "48.1% (EV 2 down)", "n/a", "error". */
export function nodeCell(d: NodeDown): string {
  if (d.kind === 'error') return 'error'
  const ev = d.evDowned > 0 ? ` (EV ${d.evDowned} down)` : ''
  return d.kind === 'na' ? `n/a${ev}` : `${pct(d.p)}${ev}`
}

/** The line under a roster: per node P(down), then P(no down) with its band and the nodes left out. */
export function rosterLine(nodes: NodeDown[]): string {
  const r = rosterDown(nodes)
  const per = nodes.map((d, i) => `n${i + 1} ${nodeCell(d)}`).join(' | ')
  const tot = Number.isNaN(r.p) ? 'P(no down) n/a' : `P(no down) ${pct(r.p)} (${pct(r.low)}-${pct(r.high)})`
  const out = r.left.length ? `; ${r.left.map(l => `n${l.node} ${l.why}`).join(', ')}` : ''
  return `P(down) ${per} -> ${tot}${out}`
}

/**
 * A node in detail: "n2 48.1% (962/2000, 95% 45.9%-50.3%); top cause archer: <enemy> <attack> (cycle 4, wave 2: 31.2% of replays)"
 * (the single member x enemy attack that downs a character most often).
 */
export function nodeDetail(d: NodeDown, node: number): string {
  if (d.kind === 'error') return `n${node} error: ${d.why}`
  const ev = d.evDowned > 0 ? `; the EV run itself ends with ${d.evDowned} downed` : ''
  if (d.kind === 'na') return `n${node} n/a (${d.why})${ev}`
  const t = d.top[0]
  const most = t ? `; top cause ${t.unit}: ${t.enemyName} ${t.attack} (cycle ${t.cycle}, wave ${t.wave}: ${pct(t.p)} of replays)` : ''
  return `n${node} ${pct(d.p)} (${d.k}/${d.n}, 95% ${pct(d.low)}-${pct(d.high)})${most}${ev}`
}

/**
 * The replay options from the command line: `--down-risk <n>` replays per run (default 2,000), `--no-down-risk` = off (undefined).
 * The seed is fixed (`DOWN_SEED`); bounces by aggro, as the engine (DESIGN.md decision 4).
 */
export function downRiskOptions(o: {
  flag: (name: string) => boolean
  arg: (name: string) => string | undefined
}): DownRiskOptions | undefined {
  const off = o.flag('no-down-risk')
  const given = o.arg('down-risk')
  if (off && given !== undefined) throw new Error('--down-risk and --no-down-risk: give one')
  if (off) return undefined
  const trials = given === undefined ? DEFAULT_DOWN_TRIALS : Number(given)
  if (!Number.isInteger(trials) || trials <= 0 || trials > 1e6)
    throw new Error(`--down-risk ${given}: replays per run must be a whole number from 1 to 1,000,000`)
  return { trials, seed: DOWN_SEED, bounce: 'aggro' }
}

/** The header printed once before the first down-risk line. */
export function downRiskHeader(o: DownRiskOptions): string {
  return (
    `Down risk (shown only: not used in pricing or ranking; --no-down-risk skips it): P(down) = share of ${o.trials.toLocaleString('en-US')} replays ` +
    `(seed ${o.seed}) of each node's expected-value run with random enemy targets (EV crits, enemy hits do not crit) in which a character ` +
    "(not a memosprite) is downed; P(no down) = product over the nodes, taken as independent (band from the nodes' 95% intervals); " +
    'n/a = negative HP allowed on the node (the replay downs no one there: not measured; its clear-or-wipe measure is the "clears" share on the chance-per-attempt line)'
  )
}
