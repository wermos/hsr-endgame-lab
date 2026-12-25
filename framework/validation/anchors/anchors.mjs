// The pure part of the anchor runner (standards S3): load and check anchor files, read a quantity from a NouSR result, and
// classify it against the game's observed value. No I/O beyond reading the anchor files; run.mjs runs the scenarios.
// Tested by anchors.test.mjs.
//
// Sign convention: miss = sim - observed (unit "abs") or sim / observed - 1 (unit "rel"); positive = the sim's number is the
// higher one (for a clear cycle or a clear AV: the sim is slower; for points or a stat: the sim is higher; for an action's AV: the
// sim's action comes later).

import fs from 'node:fs'
import path from 'node:path'
import { showFlat, showPct } from '../../relics/display.ts'

export const KINDS = ['clear_cycle', 'clear_av', 'wave_av', 'wave_cycle', 'points', 'stat', 'action_av', 'enemy_action_av']
/** Ally action kinds in the result's `runs[].actions[].kind` (an `action_av` anchor may filter on one or several). */
export const ACTION_KINDS = ['basic', 'skill', 'ultimate', 'follow_up', 'elation_skill']
/** Kinds that read when something happened (AV of the battle), shown to 0.1 AV. */
const AV_KINDS = ['clear_av', 'wave_av', 'action_av', 'enemy_action_av']
/** Result stats the NouSR result echoes per member (`teams[].members[].stats`), and how the character screen shows each. */
export const STATS = { spd: 'flat', hp: 'flat', def: 'flat', err: 'pct', effect_res: 'pct' }

const isNum = x => typeof x === 'number' && Number.isFinite(x)
const isPair = x => Array.isArray(x) && x.length === 2 && x.every(isNum) && x[0] <= x[1]

/** Problems with one anchor object (empty = valid). `file` is its file name, which must be `<id>.json`. */
export function anchorProblems(a, file) {
  const p = []
  const need = (k, ok, what) => {
    if (!ok(a[k])) p.push(`${k}: ${what}`)
  }
  const str = x => typeof x === 'string' && x.trim() !== ''
  need('id', x => str(x) && /^[a-z0-9-]+$/.test(x), 'a lowercase id (a-z, 0-9, -)')
  if (file !== undefined && str(a.id) && file !== `${a.id}.json`) p.push(`id: file name ${file} is not ${a.id}.json`)
  need('ledger', str, 'the ledger row(s) it cites')
  need('source', str, 'the recording or showcase file')
  need('scenario', x => str(x) && !path.isAbsolute(x) && x.endsWith('.scenario.json'), 'a *.scenario.json path relative to the repository')
  need('team', str, 'the team id in the scenario')
  need('quantity', x => x && KINDS.includes(x.kind), `{ kind: ${KINDS.join(' | ')} }`)
  const q = a.quantity ?? {}
  if (['wave_av', 'wave_cycle'].includes(q.kind) && !(Number.isInteger(q.wave) && q.wave >= 1))
    p.push('quantity.wave: a wave number from 1')
  if (q.kind === 'stat') {
    if (!str(q.member)) p.push('quantity.member: the member key')
    if (!(q.stat in STATS)) p.push(`quantity.stat: one of ${Object.keys(STATS).join(', ')}`)
  }
  // Action timings (job as-n3-calib, 2026-12-18): the AV at which the nth matching action started. `action_av` reads the ally log
  // (`runs[].actions`, on unless --no-log); `enemy_action_av` reads the stage enemies' log (`runs[].enemy_actions`, run.mjs passes
  // --enemy-log). Matching by the enemy's stage name (its key in data/stages) and the attack id: one entry per part of a chain.
  const nth = x => Number.isInteger(x) && x >= 1
  if (q.kind === 'action_av') {
    if (!str(q.member)) p.push("quantity.member: the member key (or a memosprite's unit id)")
    if (!nth(q.nth)) p.push('quantity.nth: which matching action, from 1')
    if (q.action_kind !== undefined && ![q.action_kind].flat().every(k => ACTION_KINDS.includes(k)))
      p.push(`quantity.action_kind: one or a list of ${ACTION_KINDS.join(', ')}`)
    if (q.action !== undefined && !str(q.action)) p.push('quantity.action: the action name')
    if (q.min_av !== undefined && !isNum(q.min_av)) p.push('quantity.min_av: a number (AV)')
  }
  if (q.kind === 'enemy_action_av') {
    if (!str(q.enemy)) p.push("quantity.enemy: the enemy's stage name (its key in data/stages)")
    if (!str(q.attack)) p.push('quantity.attack: the attack id')
    if (!nth(q.nth)) p.push('quantity.nth: which matching action, from 1')
  }
  need(
    'observed',
    x => isNum(x) || (Array.isArray(x) && x.length >= 1 && x.every(isNum)),
    'a number, or a list of numbers (several recordings)',
  )
  need('unit', x => x === 'abs' || x === 'rel', '"abs" or "rel"')
  if (a.unit === 'rel' && [a.observed].flat().some(v => !(v > 0))) p.push('observed: must be > 0 for unit "rel"')
  need('tolerance', isPair, '[lo, hi] on the miss, lo <= hi')
  need('status', x => x === 'pass' || x === 'gap', '"pass" or "gap"')
  if (a.status === 'gap') {
    need('gap_reason', str, 'why the sim differs (required for a gap)')
    // null = no bound: the sim has no value today (it does not clear), so the gap cannot widen; it stays GAP until it PROMOTEs.
    need(
      'gap_bound',
      x => x === null || isPair(x),
      '[lo, hi]: the largest miss accepted while the gap is open, or null when the sim has no value today (required for a gap)',
    )
    // The bound need not contain the tolerance (Phainon's bar [-2, -1] excludes 0): a match is a PROMOTE whatever the bound.
    need('gap_bound_source', str, "where the bound comes from (an objective.ts bar, or today's miss)")
  } else if (a.gap_bound !== undefined) p.push('gap_bound: only for a gap')
  // A known failure (the user, 2026-12-08): a FAIL the user decided to keep as a failure rather than widen the bar. It is still
  // printed and counted as a failure (KNOWN-FAIL), but does not stop the gate; when the anchor no longer fails, the runner says
  // FIXED and exits 1 until the field is removed (with a ledger row), so the record cannot go stale.
  if (a.known_failure !== undefined) {
    const k = a.known_failure
    if (!(k && str(k.since) && str(k.decided) && str(k.reason)))
      p.push('known_failure: { since, decided, reason } (all strings), or leave it out')
  }
  return p
}

/** Every `*.json` anchor in `dir` (not recursive), sorted by id. Throws listing every problem found. */
export function loadAnchors(dir) {
  const files = fs
    .readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .sort()
  const anchors = []
  const problems = []
  for (const f of files) {
    let a
    try {
      a = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
    } catch (e) {
      problems.push(`${f}: ${e.message}`)
      continue
    }
    for (const x of anchorProblems(a, f)) problems.push(`${f}: ${x}`)
    anchors.push(a)
  }
  const ids = anchors.map(a => a.id)
  for (const id of new Set(ids)) if (ids.filter(x => x === id).length > 1) problems.push(`id ${id} is used twice`)
  if (problems.length) throw new Error(`anchor files:\n  ${problems.join('\n  ')}`)
  return anchors.sort((x, y) => x.id.localeCompare(y.id))
}

/**
 * The anchor's quantity from a NouSR result (the `-o` file of `cli.js run`). Returns { value, note }: value null when the run
 * has none (a team that did not clear, a missing wave); note says why. Throws when the team or member is not in the result
 * (a broken anchor, not a sim outcome).
 */
export function readQuantity(anchor, result) {
  const q = anchor.quantity
  if (q.kind === 'stat') {
    const team = result.teams?.find(t => t.id === anchor.team)
    if (!team) throw new Error(`${anchor.id}: team ${anchor.team} not in the result`)
    const m = team.members.find(x => x.key === q.member)
    if (!m) throw new Error(`${anchor.id}: member ${q.member} not in team ${anchor.team}`)
    const v = m.stats?.[q.stat]
    if (!isNum(v)) throw new Error(`${anchor.id}: the result has no stats.${q.stat} for ${q.member}`)
    // The character screen's display rule (framework/relics/display.ts, AGENTS.md R1): flat floored, percentages truncated.
    return {
      value: STATS[q.stat] === 'flat' ? Number(showFlat(v)) : Number.parseFloat(showPct(100 * v)),
      note: `exact ${STATS[q.stat] === 'flat' ? v.toFixed(2) : (100 * v).toFixed(3)}`,
    }
  }
  const run = result.runs?.find(r => r.team === anchor.team)
  if (!run) throw new Error(`${anchor.id}: team ${anchor.team} not in the result`)
  if (q.kind === 'action_av') {
    if (!Array.isArray(run.actions)) throw new Error(`${anchor.id}: the run has no actions (run without --no-log)`)
    const kinds = q.action_kind === undefined ? undefined : [q.action_kind].flat()
    const hits = run.actions.filter(
      a =>
        a.actor === q.member &&
        (kinds === undefined || kinds.includes(a.kind)) &&
        (q.action === undefined || a.action === q.action) &&
        (q.min_av === undefined || a.at >= q.min_av),
    )
    const a = hits[q.nth - 1]
    return a ? { value: a.at, note: `${a.action}, cycle ${a.cycle}` } : { value: null, note: `${hits.length} matching action(s)` }
  }
  if (q.kind === 'enemy_action_av') {
    if (!Array.isArray(run.enemy_actions)) throw new Error(`${anchor.id}: the run has no enemy_actions (run with --enemy-log)`)
    const hits = run.enemy_actions.filter(a => a.name === q.enemy && a.attack === q.attack)
    const a = hits[q.nth - 1]
    return a
      ? {
          value: a.at,
          note: `${a.enemy}; with ${
            run.enemy_actions
              .filter(b => b.enemy === a.enemy && b.at === a.at && b.attack !== a.attack)
              .map(b => b.attack)
              .join(' + ') || 'nothing else'
          } at that AV`,
        }
      : { value: null, note: `${hits.length} matching action(s)` }
  }
  const s = run.stage
  if (!s) throw new Error(`${anchor.id}: the run has no stage (not a real-stage scenario)`)
  if (q.kind === 'points') {
    if (!s.score) throw new Error(`${anchor.id}: the stage has no score (not PF / AS)`)
    return { value: s.score.points, note: s.cleared ? `cleared at ${s.cleared_at.toFixed(1)} AV` : 'not cleared' }
  }
  if (q.kind === 'clear_cycle')
    return s.cleared
      ? { value: s.clear_cycle, note: `at ${s.cleared_at.toFixed(1)} AV` }
      : { value: null, note: `not cleared${run.downed?.length ? `, ${run.downed.length} downed` : ''}` }
  if (q.kind === 'clear_av')
    return s.cleared ? { value: s.cleared_at, note: `cycle ${s.clear_cycle}` } : { value: null, note: 'not cleared' }
  // wave_av: AV from the start of the wave (a MoC wave change restarts the clock, EN2): this wave's clear minus the previous one's.
  const w = s.waves?.find(x => x.wave === q.wave)
  // A wave the team reached but did not clear is listed without cleared_at ({ "wave": 2 }).
  if (!w || !isNum(w.cleared_at)) return { value: null, note: `wave ${q.wave} not cleared` }
  if (q.kind === 'wave_cycle') return { value: w.cycle, note: `wave ${q.wave} at ${w.cleared_at.toFixed(1)} AV` }
  const prev = q.wave === 1 ? 0 : s.waves.find(x => x.wave === q.wave - 1)?.cleared_at
  if (!isNum(prev)) return { value: null, note: `wave ${q.wave - 1} has no clear` }
  return { value: w.cleared_at - prev, note: `cleared at ${w.cleared_at.toFixed(1)} AV of the battle, cycle ${w.cycle}` }
}

/** The miss as an interval [lo, hi]: one point per observed value, so several recordings give a range. */
export function missInterval(value, observed, unit) {
  const obs = [observed].flat()
  const miss = obs.map(o => (unit === 'rel' ? value / o - 1 : value - o))
  return [Math.min(...miss), Math.max(...miss)]
}

/**
 * PASS: the miss is within the tolerance against at least one observation (the sim matches a recorded result).
 * A declared pass outside the tolerance: FAIL. A declared gap: inside the tolerance -> PROMOTE (move it into the gate as a
 * pass); otherwise every observation's miss inside gap_bound -> GAP (documented, fine); outside -> FAIL (the gap widened).
 * No value (the sim did not clear) is outside every tolerance and bound: FAIL, except a gap whose gap_bound is null (GAP).
 * With `known_failure`: a FAIL is KNOWN-FAIL (does not stop the gate); any other verdict is FIXED (stops it: remove the field).
 */
export function classify(anchor, value) {
  const v = classifyBare(anchor, value)
  if (anchor.known_failure === undefined) return v
  return { ...v, status: v.status === 'FAIL' ? 'KNOWN-FAIL' : 'FIXED' }
}

function classifyBare(anchor, value) {
  if (value === null || !isNum(value)) return { status: anchor.status === 'gap' && anchor.gap_bound === null ? 'GAP' : 'FAIL', miss: null }
  const [lo, hi] = missInterval(value, anchor.observed, anchor.unit)
  const [tlo, thi] = anchor.tolerance
  const within = lo <= thi && hi >= tlo
  if (anchor.status === 'pass') return { status: within ? 'PASS' : 'FAIL', miss: [lo, hi] }
  if (within) return { status: 'PROMOTE', miss: [lo, hi] }
  if (anchor.gap_bound === null) return { status: 'GAP', miss: [lo, hi] }
  const [blo, bhi] = anchor.gap_bound
  return { status: blo <= lo && hi <= bhi ? 'GAP' : 'FAIL', miss: [lo, hi] }
}

// ------------------------------------------------------------------------------------------------ random-target spread
// The spread mode (`run.mjs --spread`, user decision 2026-12-09 (a) / (c), ledger 140): each anchor's scenario also runs as
// NouSR's Monte Carlo over random enemy targets (`cli.js run --random <n>`, DESIGN.md "Random targets on crowds"); the
// expected-value (EV) run stays the sim's number, and the seeds show how far target luck alone moves the anchored quantity.

/**
 * Kinds a Monte Carlo seed can move: every kind but `stat` (a character screen does not depend on targets) and the action timings
 * (a seed's summary has no action log).
 */
export const SPREAD_KINDS = KINDS.filter(k => !['stat', 'action_av', 'enemy_action_av'].includes(k))

/**
 * Each seed of a Monte Carlo run (`runs[].monte_carlo.per_seed`) as a result `readQuantity` can read: the seed's clear, clear
 * cycle, waves and points in the shape of the EV run's `stage`. Throws when the run has no Monte Carlo block.
 */
export function seedResults(anchor, result) {
  const run = result.runs?.find(r => r.team === anchor.team)
  if (!run) throw new Error(`${anchor.id}: team ${anchor.team} not in the result`)
  const mc = run.monte_carlo
  if (!mc || !Array.isArray(mc.per_seed)) throw new Error(`${anchor.id}: the run has no monte_carlo.per_seed (run with --random <n>)`)
  return mc.per_seed.map(s => ({
    seed: s.seed,
    result: {
      runs: [
        {
          team: anchor.team,
          stage: {
            cleared: s.cleared,
            cleared_at: s.cleared_at,
            clear_cycle: s.clear_cycle,
            waves: s.waves ?? [],
            ...(s.points !== undefined && { score: { points: s.points } }),
          },
        },
      ],
    },
  }))
}

/** Percentile of a sorted list by linear interpolation between order statistics (as NouSR's `spread`, src/run/monteCarlo.ts). */
export function quantile(sorted, p) {
  const x = p * (sorted.length - 1)
  const lo = Math.floor(x)
  const hi = Math.min(sorted.length - 1, lo + 1)
  if (sorted[lo] === sorted[hi]) return sorted[lo] // also Infinity, where the interpolation would give NaN
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (x - lo)
}

/**
 * The spread of an anchor's quantity over the seeds. `seeds` = each seed's value (null = none: the seed did not clear, or did
 * not clear that wave). A seed with no value counts as later than every value (a clear cycle or AV that never came), so it
 * sits at the top of the percentiles (null in the output = not reached). Returns:
 *   ev, n, none (seeds without a value), mean / sd / min / max over the seeds with a value, p5 / p50 / p95 over all seeds,
 *   rel_to_ev: p5 and p95 against the EV in the anchor's unit (abs: seed - ev; rel: seed / ev - 1; null without an EV),
 *   game: per observed value the share of seeds at or below it and at or above it, and `beyond` = the share on the far side
 *   of the game value seen from the EV (the seeds at least as far from the EV as the game, in its direction; when the game
 *   equals the EV: the seeds equal to it).
 */
export function spreadOf(anchor, ev, seeds) {
  if (!SPREAD_KINDS.includes(anchor.quantity.kind))
    throw new Error(`${anchor.id}: a ${anchor.quantity.kind} anchor has no random-target spread`)
  if (!seeds.length) throw new Error(`${anchor.id}: no seeds`)
  const vals = seeds.map(v => (v === null ? Infinity : v))
  const sorted = [...vals].sort((a, b) => a - b)
  const got = vals.filter(Number.isFinite)
  const n = vals.length
  const mean = got.length ? got.reduce((t, v) => t + v, 0) / got.length : null
  const sd = got.length > 1 ? Math.sqrt(got.reduce((t, v) => t + (v - mean) ** 2, 0) / (got.length - 1)) : got.length ? 0 : null
  const fin = x => (Number.isFinite(x) ? x : null)
  const p = q => fin(quantile(sorted, q))
  const rel = x => (x === null || !isNum(ev) ? null : anchor.unit === 'rel' ? x / ev - 1 : x - ev)
  const share = f => vals.filter(f).length / n
  const game = [anchor.observed].flat().map(o => {
    const below = share(v => v <= o),
      above = share(v => v >= o)
    const evv = isNum(ev) ? ev : Infinity // no EV value: the sim never got there, so the game is below it
    return { value: o, at_or_below: below, at_or_above: above, beyond: o < evv ? below : o > evv ? above : share(v => v === o) }
  })
  return {
    ev: isNum(ev) ? ev : null,
    n,
    none: n - got.length,
    mean,
    sd,
    min: got.length ? Math.min(...got) : null,
    max: got.length ? Math.max(...got) : null,
    p5: p(0.05),
    p50: p(0.5),
    p95: p(0.95),
    rel_to_ev: { p5: rel(p(0.05)), p95: rel(p(0.95)) },
    game,
  }
}

/** One spread report line: the EV, the game, the seeds' mean and 5-95% range, and where the game value falls among the seeds. */
export function spreadLine(anchor, s) {
  const k = anchor.quantity.kind
  const what = {
    clear_cycle: 'clear cycle',
    clear_av: 'clear AV',
    points: 'points',
    wave_av: `wave ${anchor.quantity.wave} AV`,
    wave_cycle: `wave ${anchor.quantity.wave} cycle`,
  }[k]
  const num = v =>
    v === null
      ? 'none'
      : k === 'clear_av' || k === 'wave_av'
        ? v.toFixed(1)
        : k === 'points'
          ? Math.round(v).toLocaleString('en-US')
          : Number.isInteger(v)
            ? String(v)
            : v.toFixed(2)
  const pct = x => `${(100 * x).toFixed(1)}%`
  const relTxt =
    s.rel_to_ev.p5 === null
      ? ''
      : ` = EV ${fmt(s.rel_to_ev.p5, anchor.unit, k)}..${s.rel_to_ev.p95 === null ? 'none' : fmt(s.rel_to_ev.p95, anchor.unit, k)}`
  const games = s.game
    .map(g => `game ${num(g.value)}: ${pct(g.beyond)} of seeds at or beyond it (<= ${pct(g.at_or_below)}, >= ${pct(g.at_or_above)})`)
    .join('; ')
  return `${anchor.id.padEnd(40)} ${what}: EV ${num(s.ev)} | seeds mean ${num(s.mean)}, 5-95% ${num(s.p5)}..${num(s.p95)}${relTxt}${s.none ? `, ${s.none}/${s.n} without a value` : ''} | ${games}`
}

/**
 * Staleness of a stored spread file against today's engine: a list of warnings (empty = current). `stored` = the file's
 * object; `nousr` = tools/nousr's HEAD commit; `anchors` = the anchors loaded now (ids missing from the file are listed).
 */
export function spreadStaleness(stored, nousr, anchors) {
  const w = []
  if (stored.nousr?.commit !== nousr)
    w.push(`made on NouSR ${String(stored.nousr?.commit).slice(0, 7)}, tools/nousr is at ${String(nousr).slice(0, 7)}`)
  if (stored.nousr?.dirty) w.push('made on a NouSR tree with uncommitted changes')
  const have = new Set((stored.anchors ?? []).map(a => a.id))
  const missing = anchors.filter(a => SPREAD_KINDS.includes(a.quantity.kind) && !have.has(a.id)).map(a => a.id)
  if (missing.length) w.push(`no spread for ${missing.join(', ')}`)
  return w
}

/** A number as a line shows it: relative misses in percent, AVs to 0.1, counts whole. */
export function fmt(x, unit, kind) {
  if (unit === 'rel') return `${x >= 0 ? '+' : ''}${(100 * x).toFixed(1)}%`
  const digits = AV_KINDS.includes(kind) ? 1 : Number.isInteger(x) ? 0 : 1
  return `${x >= 0 ? '+' : ''}${x.toFixed(digits)}`
}

const plain = (v, kind) => (AV_KINDS.includes(kind) ? v.toFixed(1) : Number.isInteger(v) ? v.toLocaleString('en-US') : String(v))

const actionWhat = q =>
  `${q.member} ${q.action ?? [q.action_kind ?? 'action'].flat().join('/')} #${q.nth} AV${q.min_av === undefined ? '' : ` (counted from ${q.min_av} AV)`}`

/** One report line for an anchor. */
export function line(anchor, value, note, verdict) {
  const k = anchor.quantity.kind
  const what = {
    clear_cycle: 'clear cycle',
    clear_av: 'clear AV',
    points: 'points',
    wave_av: `wave ${anchor.quantity.wave} AV`,
    wave_cycle: `wave ${anchor.quantity.wave} cycle`,
    stat: `${anchor.quantity.member} ${anchor.quantity.stat}`,
    action_av: actionWhat(anchor.quantity),
    enemy_action_av: `${anchor.quantity.attack} #${anchor.quantity.nth} AV`,
  }[k]
  const obs = [anchor.observed]
    .flat()
    .map(v => plain(v, k))
    .join(' / ')
  const sim = value === null ? 'none' : plain(value, k)
  const range = m => (m[0] === m[1] ? fmt(m[0], anchor.unit, k) : `${fmt(m[0], anchor.unit, k)}..${fmt(m[1], anchor.unit, k)}`)
  const miss = verdict.miss ? `miss ${range(verdict.miss)}` : 'no value'
  const bound = anchor.gap_bound === null ? 'none' : anchor.status === 'gap' ? range(anchor.gap_bound) : ''
  const bars = `tol ${range(anchor.tolerance)}${anchor.status === 'gap' ? `, gap bound ${bound}` : ''}`
  return `${verdict.status.padEnd(8)} ${anchor.id.padEnd(40)} ${what}: sim ${sim} vs game ${obs} (${miss}; ${bars}) [${note}]`
}
