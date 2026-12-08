// The pure part of the anchor runner (standards S3): load and check anchor files, read a quantity from a NouSR result, and
// classify it against the game's observed value. No I/O beyond reading the anchor files; run.mjs runs the scenarios.
// Tested by anchors.test.mjs.
//
// Sign convention: miss = sim - observed (unit "abs") or sim / observed - 1 (unit "rel"); positive = the sim's number is the
// higher one (for a clear cycle or a clear AV: the sim is slower; for points or a stat: the sim is higher).

import fs from 'node:fs'
import path from 'node:path'
import { showFlat, showPct } from '../../relics/display.ts'

export const KINDS = ['clear_cycle', 'clear_av', 'wave_av', 'wave_cycle', 'points', 'stat']
/** Result stats the NouSR result echoes per member (`teams[].members[].stats`), and how the character screen shows each. */
export const STATS = { spd: 'flat', hp: 'flat', def: 'flat', err: 'pct', effect_res: 'pct' }

const isNum = x => typeof x === 'number' && Number.isFinite(x)
const isPair = x => Array.isArray(x) && x.length === 2 && x.every(isNum) && x[0] <= x[1]

/** Problems with one anchor object (empty = valid). `file` is its file name, which must be `<id>.json`. */
export function anchorProblems(a, file) {
  const p = []
  const need = (k, ok, what) => { if (!ok(a[k])) p.push(`${k}: ${what}`) }
  const str = x => typeof x === 'string' && x.trim() !== ''
  need('id', x => str(x) && /^[a-z0-9-]+$/.test(x), 'a lowercase id (a-z, 0-9, -)')
  if (file !== undefined && str(a.id) && file !== `${a.id}.json`) p.push(`id: file name ${file} is not ${a.id}.json`)
  need('ledger', str, 'the ledger row(s) it cites')
  need('source', str, 'the recording or showcase file')
  need('scenario', x => str(x) && !path.isAbsolute(x) && x.endsWith('.scenario.json'), 'a *.scenario.json path relative to the repository')
  need('team', str, 'the team id in the scenario')
  need('quantity', x => x && KINDS.includes(x.kind), `{ kind: ${KINDS.join(' | ')} }`)
  const q = a.quantity ?? {}
  if (['wave_av', 'wave_cycle'].includes(q.kind) && !(Number.isInteger(q.wave) && q.wave >= 1)) p.push('quantity.wave: a wave number from 1')
  if (q.kind === 'stat') {
    if (!str(q.member)) p.push('quantity.member: the member key')
    if (!(q.stat in STATS)) p.push(`quantity.stat: one of ${Object.keys(STATS).join(', ')}`)
  }
  need('observed', x => isNum(x) || (Array.isArray(x) && x.length >= 1 && x.every(isNum)), 'a number, or a list of numbers (several recordings)')
  need('unit', x => x === 'abs' || x === 'rel', '"abs" or "rel"')
  if (a.unit === 'rel' && [a.observed].flat().some(v => !(v > 0))) p.push('observed: must be > 0 for unit "rel"')
  need('tolerance', isPair, '[lo, hi] on the miss, lo <= hi')
  need('status', x => x === 'pass' || x === 'gap', '"pass" or "gap"')
  if (a.status === 'gap') {
    need('gap_reason', str, 'why the sim differs (required for a gap)')
    // null = no bound: the sim has no value today (it does not clear), so the gap cannot widen; it stays GAP until it PROMOTEs.
    need('gap_bound', x => x === null || isPair(x), '[lo, hi]: the largest miss accepted while the gap is open, or null when the sim has no value today (required for a gap)')
    // The bound need not contain the tolerance (Phainon's bar [-2, -1] excludes 0): a match is a PROMOTE whatever the bound.
    need('gap_bound_source', str, 'where the bound comes from (an objective.ts bar, or today\'s miss)')
  } else if (a.gap_bound !== undefined) p.push('gap_bound: only for a gap')
  // A known failure (the user, 2026-12-08): a FAIL the user decided to keep as a failure rather than widen the bar. It is still
  // printed and counted as a failure (KNOWN-FAIL), but does not stop the gate; when the anchor no longer fails, the runner says
  // FIXED and exits 1 until the field is removed (with a ledger row), so the record cannot go stale.
  if (a.known_failure !== undefined) {
    const k = a.known_failure
    if (!(k && str(k.since) && str(k.decided) && str(k.reason))) p.push('known_failure: { since, decided, reason } (all strings), or leave it out')
  }
  return p
}

/** Every `*.json` anchor in `dir` (not recursive), sorted by id. Throws listing every problem found. */
export function loadAnchors(dir) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()
  const anchors = []
  const problems = []
  for (const f of files) {
    let a
    try { a = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) } catch (e) { problems.push(`${f}: ${e.message}`); continue }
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
    return { value: STATS[q.stat] === 'flat' ? Number(showFlat(v)) : Number.parseFloat(showPct(100 * v)), note: `exact ${STATS[q.stat] === 'flat' ? v.toFixed(2) : (100 * v).toFixed(3)}` }
  }
  const run = result.runs?.find(r => r.team === anchor.team)
  if (!run) throw new Error(`${anchor.id}: team ${anchor.team} not in the result`)
  const s = run.stage
  if (!s) throw new Error(`${anchor.id}: the run has no stage (not a real-stage scenario)`)
  if (q.kind === 'points') {
    if (!s.score) throw new Error(`${anchor.id}: the stage has no score (not PF / AS)`)
    return { value: s.score.points, note: s.cleared ? `cleared at ${s.cleared_at.toFixed(1)} AV` : 'not cleared' }
  }
  if (q.kind === 'clear_cycle') return s.cleared ? { value: s.clear_cycle, note: `at ${s.cleared_at.toFixed(1)} AV` } : { value: null, note: `not cleared${run.downed?.length ? `, ${run.downed.length} downed` : ''}` }
  if (q.kind === 'clear_av') return s.cleared ? { value: s.cleared_at, note: `cycle ${s.clear_cycle}` } : { value: null, note: 'not cleared' }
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

/** A number as a line shows it: relative misses in percent, AVs to 0.1, counts whole. */
export function fmt(x, unit, kind) {
  if (unit === 'rel') return `${x >= 0 ? '+' : ''}${(100 * x).toFixed(1)}%`
  const digits = kind === 'clear_av' || kind === 'wave_av' ? 1 : (Number.isInteger(x) ? 0 : 1)
  return `${x >= 0 ? '+' : ''}${x.toFixed(digits)}`
}

const plain = (v, kind) => (kind === 'clear_av' || kind === 'wave_av' ? v.toFixed(1) : Number.isInteger(v) ? v.toLocaleString('en-US') : String(v))

/** One report line for an anchor. */
export function line(anchor, value, note, verdict) {
  const k = anchor.quantity.kind
  const what = { clear_cycle: 'clear cycle', clear_av: 'clear AV', points: 'points', wave_av: `wave ${anchor.quantity.wave} AV`, wave_cycle: `wave ${anchor.quantity.wave} cycle`, stat: `${anchor.quantity.member} ${anchor.quantity.stat}` }[k]
  const obs = [anchor.observed].flat().map(v => plain(v, k)).join(' / ')
  const sim = value === null ? 'none' : plain(value, k)
  const range = m => (m[0] === m[1] ? fmt(m[0], anchor.unit, k) : `${fmt(m[0], anchor.unit, k)}..${fmt(m[1], anchor.unit, k)}`)
  const miss = verdict.miss ? `miss ${range(verdict.miss)}` : 'no value'
  const bound = anchor.gap_bound === null ? 'none' : anchor.status === 'gap' ? range(anchor.gap_bound) : ''
  const bars = `tol ${range(anchor.tolerance)}${anchor.status === 'gap' ? `, gap bound ${bound}` : ''}`
  return `${verdict.status.padEnd(8)} ${anchor.id.padEnd(40)} ${what}: sim ${sim} vs game ${obs} (${miss}; ${bars}) [${note}]`
}
