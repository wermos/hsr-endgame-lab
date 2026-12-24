/**
 * Relic optimizer, judged by the NouSR team sim (framework/endgame/stage-sim-spec.md, "Optimizer").
 *
 *   One team:  node dist/optimize.js --scenario ../nousr/elation-team-moc12-node3.scenario.json [--team elation]
 *              node dist/optimize.js --scenario ../nousr/archer-team.scenario.json --team archer_fuxuan --stage moc-1036-12-node2
 *   A roster:  node dist/optimize.js --roster ../nousr/a.scenario.json:team,../nousr/b.scenario.json:team
 *   Starward:  node dist/optimize.js --starward moc-1036-12 [--current elation,herta_anaxa,archer_fuxuan] [--top 3]   (starward.ts)
 *   Upgrade:   node dist/optimize.js --upgrade runs/starward-moc-1036-12.json,runs/starward-pf-2028-4.json,runs/starward-as-3023-4.json   (upgrade.ts)
 *   Recon:     node dist/optimize.js --recon <same files>   (recon.ts)
 *   Stat sweep: node dist/optimize.js --stat-sweep <same files> --who "Sparkle@pf" --slot Hands --sweep "SPD:-3,0,3"   (statsweep.ts)
 *   Farm plans: node dist/optimize.js --farm-plans <same files>   (farmplans.ts: "farm X for N weeks"; replaced --farm 2026-12-24)
 *   Set ceiling: node dist/optimize.js --set-ceiling <character|all> [--starward-runs <same files>]   (setceiling.ts: is the best set one never farmed?)
 *   Options:   [--objective damage|av] [--stage <id>] [--targeting highest-hp|lowest-hp-first|lowest-max-hp-first]
 *              [--members sw,sparxie | elation/sw] [--enemies 1,3,5] [--profile generic-moc] [--cycles 5] [--budget 400]
 *              [--no-spd-floor] [--free-budget N] [--workers N] [--unequipped-only] [--min-level 0] [--same-set 3]
 *              [--other-set 2] [--set-plans 4] [--no-proxy-filter] [--start-from out.json] [--json out.json]
 *
 * Objective (objective.ts): 'av' = penalised action value to clear a real stage (lower is better; a run that does not
 * clear, clears over the limit or loses allies is penalised and reported); 'damage' = total damage in the scenario's cycles
 * summed over its enemy counts (the old objective). Default: 'av' when every team fights a stage, else 'damage'.
 * SPD floor (default on; CLAUDE.md "damage at equal-or-better SPD"): phase A never lowers an optimized character's SPD;
 * phase B continues without the floor and its moves are listed apart as SPD-lowering (not recommended until checked).
 * Pool [user, 2026-12-04]: every relic on the account (loadouts); inside the roster no relic is used twice and every
 * character / light cone must be distinct. A move may not add downed allies. Advice only: nothing is written anywhere
 * except --json.
 */
import { writeFileSync, readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { isMainThread, parentPort, workerData } from 'node:worker_threads'
import { arg, flag, num, parseRef } from './cli'
import {
  ConflictError, conflictsOf, fmtEval, loadCtx, makeSpd, memberWeights, NOISE, objectiveFor, pct, printBuilds, printDiff, printMoves, relicsFor,
  searchTwoPhase, setPlansOf, weightLines,
} from './core'
import { keepWithin, pruneRuns } from './objective'
import type { Build, Move } from './search'
import { evaluateTeams, makeRosterEvaluator, runProvenance, SimPool, splitKey, workerMain, type Objective, type ScenarioOverrides, type TeamRef, type WorkerConfig } from './sim'
import { starward } from './starward'
import { recon } from './recon'
import { farmPlans } from './farmplans'
import { statSweep } from './statsweep'
import { upgrade } from './upgrade'
import { DEFAULT_STARWARD_RUNS, setCeiling } from './setceiling'

/** One team's numbers in a roster summary: its objective value summed over its runs, before and after. */
interface TeamSummary { team: string, scenario: string, before: number, after: number }
interface RosterSummary { teams: TeamSummary[], sims: number, wallSeconds: number, objective: Objective }

async function main(): Promise<void> {
  const ov: ScenarioOverrides = {
    ...(arg('enemies') && { counts: arg('enemies')!.split(',').map(Number) }),
    ...(arg('profile') && { profile: arg('profile') }),
    ...(arg('cycles') && { cycles: Number(arg('cycles')) }),
    ...(arg('stage') && { stage: arg('stage') }),
    ...(arg('targeting') && { targeting: arg('targeting') }),
  }
  if (arg('starward')) { await starward(new URL(import.meta.url), arg('starward')!); return }
  if (arg('upgrade')) { await upgrade(new URL(import.meta.url), arg('upgrade')!.split(',').map(s => s.trim())); return }
  if (arg('recon')) { await recon(new URL(import.meta.url), arg('recon')!.split(',').map(s => s.trim())); return }
  if (arg('set-ceiling')) { await setCeiling(new URL(import.meta.url), arg('set-ceiling')!, (arg('starward-runs')?.split(',') ?? DEFAULT_STARWARD_RUNS).map(s => s.trim())); return }
  if (process.argv.includes('--farm')) throw new Error('--farm was retired on 2026-12-24 (user): use --farm-plans (farmplans.ts)')
  if (arg('stat-sweep')) { await statSweep(new URL(import.meta.url), arg('stat-sweep')!.split(',').map(s => s.trim())); return }
  if (arg('farm-plans')) { await farmPlans(new URL(import.meta.url), arg('farm-plans')!.split(',').map(s => s.trim())); return }
  if (arg('compare')) {
    await compareRosters(arg('compare')!.split(';').map(r => r.split(',').map(s => parseRef(s.trim(), ov))))
    return
  }
  const refs: TeamRef[] = arg('roster')
    ? arg('roster')!.split(',').map(s => parseRef(s.trim(), ov))
    : arg('scenario') ? [{ ...parseRef(arg('scenario')!, ov), ...(arg('team') && { teamId: arg('team')! }) }]
      : (() => { throw new Error('give --scenario <file> [--team id], --roster <file:team>,..., --compare "<roster>;<roster>;..." or --starward <moc-period-floor>') })()
  await optimizeRoster(refs)
}

/**
 * Candidate rosters side by side (each optimized jointly, or with --no-optimize run on current builds). Ranked by the
 * objective: damage summed over teams (each over its enemy counts), or total penalised AV to clear.
 */
async function compareRosters(rosters: TeamRef[][]): Promise<void> {
  const rows: Array<{ name: string, summary?: RosterSummary, problem?: string }> = []
  for (const refs of rosters) {
    const name = refs.map(r => `${r.scenarioPath.split(/[\\/]/).at(-1)!.replace('.scenario.json', '')}:${r.teamId || '(first)'}`).join(' + ')
    console.log(`\n${'='.repeat(100)}\nRoster: ${name}\n${'='.repeat(100)}`)
    try {
      rows.push({ name, summary: await optimizeRoster(refs.map(r => ({ ...r }))) })
    } catch (e) {
      if (!(e instanceof ConflictError)) throw e
      console.log(`  NOT FIELDABLE: ${e.message}`)
      rows.push({ name, problem: e.message })
    }
  }
  const obj = rows.find(r => r.summary)?.summary?.objective ?? 'damage'
  const show = (x: number) => (obj === 'av' ? `AV ${(-x).toFixed(1)}` : fmtEval(obj, { parts: [], sum: x, downed: 0 }))
  console.log(`\n${'='.repeat(100)}\nRoster comparison (${obj === 'av' ? 'penalised AV to clear, summed over teams' : `${obj} summed over each team's enemy counts`}; before = current builds, after = optimized)`)
  const ok = rows.filter(r => r.summary).sort((a, b) => sumOf(b.summary!, 'after') - sumOf(a.summary!, 'after'))
  for (const r of ok) {
    const s = r.summary!
    console.log(`  ${show(sumOf(s, 'after')).padStart(11)} (now ${show(sumOf(s, 'before'))})  ${r.name}`)
    console.log(`            ${s.teams.map(t => `${t.team} ${show(t.before)} -> ${show(t.after)}`).join('; ')}`)
  }
  for (const r of rows.filter(x => x.problem)) console.log(`  not fieldable: ${r.name}: ${r.problem!.replace(/\s+/g, ' ')}`)
}
const sumOf = (s: RosterSummary, k: 'before' | 'after') => s.teams.reduce((t, x) => t + x[k], 0)

async function optimizeRoster(refs: TeamRef[]): Promise<RosterSummary> {
  const t0 = performance.now()
  const ctx = loadCtx(refs, { minLevel: num('min-level', 0), unequippedOnly: flag('unequipped-only') })
  const objective = objectiveFor(ctx, arg('objective'))
  const single = ctx.entries.length === 1
  const label = (k: string) => { const [t, m] = splitKey(k); return single ? m : `${ctx.entries[t].team.id}/${m}` }
  const conflicts = conflictsOf(ctx, ctx.entries.map(e => e.idx))
  if (conflicts.length) throw new ConflictError(`the roster cannot be fielded together:\n  - ${conflicts.join('\n  - ')}`)

  const allKeys = [...ctx.memberOf.keys()]
  const start: Build = Object.fromEntries(Object.entries(ctx.original).map(([k, v]) => [k, { ...v }]))
  if (arg('start-from')) {
    const prev = JSON.parse(readFileSync(arg('start-from')!, 'utf8')) as { best: Record<string, Record<string, string>> }
    for (const [lab, slots] of Object.entries(prev.best)) {
      const k = allKeys.find(x => label(x) === lab)
      if (!k) throw new Error(`--start-from: no member "${lab}" here`)
      start[k] = { ...slots }
    }
    const worn = Object.values(start).flatMap(s => Object.values(s))
    if (new Set(worn).size !== worn.length) throw new Error('--start-from: a relic is on two members')
  }
  const optimized = arg('members')
    ? arg('members')!.split(',').map(s => s.trim()).flatMap(s => {
      const hits = allKeys.filter(k => label(k) === s || splitKey(k)[1] === s || `${ctx.entries[splitKey(k)[0]].team.id}/${splitKey(k)[1]}` === s)
      if (!hits.length) throw new Error(`no member "${s}" (members: ${allKeys.map(label).join(', ')})`)
      return hits
    })
    : allKeys

  const counted = (why: string) => [...ctx.reason.values()].filter(x => x === why).length
  console.log(`Optimizer — ${single ? 'one team' : `roster of ${ctx.entries.length} teams`}, objective: ${objective === 'av' ? 'penalised AV to clear (lower is better)' : objective === 'dpav' ? 'damage per AV, averaged over cut-offs at each cycle end from cycle 3' : 'total damage'}`)
  for (const e of ctx.entries) {
    console.log(`  ${e.team.id} (${e.sc.name ?? e.ref.scenarioPath}): ${e.team.members.map(m => `${m.key} = ${ctx.charName(m.character)}`).join(', ')}`)
    const st = e.sc.enemies.stage
    console.log(st
      ? `    fight: stage ${st.stage.id} (${st.stage.waves.length} waves), targeting ${st.targeting}, Big Help ${st.bigHelp ? 'on' : 'off'}, simulated up to ${e.sc.battle.cycles} cycles, period ${e.sc.battle.period ?? 'none'}`
      : `    fight: ${e.sc.enemies.profile}, enemy counts ${e.sc.enemies.counts.join('/')}, ${e.sc.battle.cycles} cycles, period ${e.sc.battle.period ?? 'none'}`)
  }
  console.log(`  optimizing: ${optimized.map(label).join(', ')}`)
  console.log(`  pool: ${ctx.items.length} relics (${counted('unequipped')} unequipped, ${counted('roster')} on the roster, ${counted('loadout')} worn by others — usable via loadouts; ${ctx.unreadable} unreadable)`)
  for (const n of ctx.notes) console.log(`  note: ${n}`)

  const counts = ctx.entries.map(e => e.sc.enemies.counts)
  const cfg: WorkerConfig = { role: 'sim-worker', teams: refs }
  const pool = new SimPool(new URL(import.meta.url), cfg, arg('workers') === undefined ? undefined : num('workers', 0))
  console.log(`  ${pool.size} worker threads`)
  try {
    const startRelics = ctx.entries.map(e => relicsFor(ctx, start, e.idx))
    if (arg('bench')) {
      const rounds = Number(arg('bench'))
      const job = startRelics.map((relics, team) => ({ team, relics }))
      await evaluateTeams(pool, counts, Array.from({ length: pool.size }, () => job).flat(), objective)
      const tb = performance.now()
      await evaluateTeams(pool, counts, Array.from({ length: Math.max(rounds, pool.size) }, () => job).flat(), objective)
      const n = Math.max(rounds, pool.size) * counts.flat().length, s = (performance.now() - tb) / 1000
      console.log(`bench: ${n} sims in ${s.toFixed(1)} s = ${(n / s).toFixed(2)} sims/s on ${pool.size} workers (${(1000 * s * pool.size / n).toFixed(0)} ms per sim per worker)`)
      return { teams: [], sims: pool.sims, wallSeconds: (performance.now() - t0) / 1000, objective }
    }
    const tStart = performance.now()
    const base = await evaluateTeams(pool, counts, startRelics.map((relics, team) => ({ team, relics })), objective)
    base.forEach((b, t) => { if (b.error) throw new Error(`team ${ctx.entries[t].team.id} cannot run as it is: ${b.error}`) })
    ctx.entries.forEach((e, t) => console.log(`  start ${e.team.id}: ${objective !== 'av' ? `${fmtEval(objective, base[t])} (${counts[t].map((c, i) => `${c}: ${fmtEval(objective, { parts: [], sum: base[t].parts[i], downed: 0 })}`).join(', ')})` : fmtEval(objective, base[t])}, ${base[t].downed} downed`))
    console.log(`  start runs: ${counts.flat().length} sims in ${((performance.now() - tStart) / 1000).toFixed(1)} s wall (in parallel)`)
    if (flag('no-optimize')) {
      return { teams: ctx.entries.map((e, t) => ({ team: e.team.id, scenario: relative(process.cwd(), e.ref.scenarioPath), before: base[t].sum, after: base[t].sum })), sims: pool.sims, wallSeconds: (performance.now() - t0) / 1000, objective }
    }

    const w = await memberWeights(ctx, pool, counts, objective, optimized, start, new Map(base.map((b, i) => [i, b])), num('min-weight', objective === 'av' ? 0 : 0.003))
    console.log(`\nProxy weights from the sim (${w.probes} probe builds, ${w.seconds.toFixed(1)} s): ${objective === 'av' ? 'relative cut in penalised AV' : 'team damage change'} per mid roll (per 1% for main-only stats)`)
    for (const l of weightLines(w, optimized, k => base[splitKey(k)[0]].sum, label)) console.log(`  ${l}`)
    const setPlans = setPlansOf(ctx, optimized, num('set-plans', 4), l => console.log(`  ${l}`), label)

    console.log('\nSearch:')
    const budget = num('budget', 400)
    const judge = makeRosterEvaluator(pool, counts, ctx.relicOf, base.map(b => b.sum), objective)
    const spd = makeSpd(ctx)
    const floorOn = !flag('no-spd-floor')
    const spdFloor = floorOn ? Object.fromEntries(optimized.map(k => [k, spd(k, start[k])])) : undefined
    const res = await searchTwoPhase(ctx, {
      keys: optimized, start, weights: w.weights, setPlans, evaluate: judge.evaluate, budget,
      freeBudget: num('free-budget', Math.round(budget / 2)), ...(spdFloor && { spdFloor }), spd,
      ...(objective === 'av' && !flag('no-prune') && { prune: { original: ctx.original, keep: (e, ref) => keepWithin(pruneRuns(e), pruneRuns(ref), num('prune-tol', 0.005)) } }),
      perSlot: { sameSet: num('same-set', 3), otherSet: num('other-set', 2) }, requireProxyGain: !flag('no-proxy-filter'),
      log: (l) => console.log(`  ${l.replace(/(\d+)\/(\w+)/g, (s, t, m) => (ctx.entries[Number(t)] ? label(`${t}/${m}`) : s))}`),
    })
    const wall = (performance.now() - t0) / 1000
    const safe = res.safe
    const teamEval = (b: Build, t: number) => judge.teamEval(b, t)

    const show = (b: Build) => ctx.entries.map((e, t) => `${e.team.id}: ${fmtEval(objective, teamEval(b, t))}`).join('; ')
    const v = (x: number) => fmtEval(objective, { parts: [], sum: x, downed: 0 })
    const diff = (a: number, b: number) => objective !== 'av' ? `${v(a)} -> ${v(b)} (${pct(b / a - 1)})` : `penalised AV ${(-a).toFixed(2)} -> ${(-b).toFixed(2)} (${pct(b / a - 1)})`
    console.log(`\nResult${floorOn ? ' (SPD floor: no optimized character\'s SPD drops)' : ''} (${safe.stoppedBy === 'converged' ? 'converged' : `stopped by the budget (${budget} builds)`}, ${safe.passes} passes)`)
    console.log(`  before: ${show(start)}`)
    console.log(`  after:  ${show(safe.best)}`)
    ctx.entries.forEach((e, t) => { const a = teamEval(start, t)!.sum, b = teamEval(safe.best, t)!.sum; console.log(`  ${e.team.id}: ${diff(a, b)}`) })
    console.log(`  ${pool.sims} sims (${judge.teamSims()} team builds simulated, ${w.probes} probe builds), ${wall.toFixed(0)} s wall, ${(pool.sims / pool.busyMs * 1000).toFixed(1)} sims/s on ${pool.size} workers`)

    const gainView = (m: Move): Move => (single || objective === 'av' ? m : { ...m, gain: m.after.score - m.before.score })
    console.log(`\nAccepted moves (gain = relative ${objective === 'av' ? 'cut in total penalised AV' : 'score change'}):`)
    printMoves(res.first.moves.map(gainView), start, label, spd)
    if (res.pruned?.length) console.log(`  pruned (put back to the account's piece: within --prune-tol of the result, no clear in a later cycle): ${res.pruned.map(p => `${label(p.member)} ${p.slot} ${p.from}→${p.to}`).join('; ')}`)

    const flags: string[] = []
    console.log('')
    const predictions = printBuilds(ctx, optimized, start, safe.best, label, flags)
    for (const m of res.first.moves.map(gainView)) if (m.gain < NOISE && !res.pruned?.some(p => m.changes.some(c => c.member === p.member && c.slot === p.slot && c.to === p.from))) flags.push(`move "${label(m.member)}: ${m.description}" gains ${pct(m.gain)}, below 0.5% (low priority)`)
    if (res.free) {
      console.log(`\nSPD-LOWERING changes (phase B: from the result above without the SPD floor, no-ops pruned; NOT recommended until the SPD question is settled):`)
      if (printDiff(optimized, safe.best, res.free.best, label, spd)) console.log(`  together: ${show(res.free.best)} (${pct(res.free.final.score / safe.final.score - 1)} score)`)
    }
    console.log('\nFlags:')
    if (!flags.length) console.log('  (none)')
    for (const f of flags) console.log(`  - ${f}`)

    const out = arg('json')
    if (out) {
      const lab = (b: Build) => Object.fromEntries(Object.entries(b).map(([k, v]) => [label(k), v]))
      const mv = (ms: Move[]) => ms.map(m => ({ member: label(m.member), kind: m.kind, description: m.description, changes: m.changes.map(c => ({ ...c, member: label(c.member) })), gain: gainView(m).gain }))
      writeFileSync(out, JSON.stringify({
        provenance: runProvenance(ctx.exportPath, [...new Set(ctx.entries.flatMap(e => (e.sc.enemies.stage ? [e.sc.enemies.stage.stage.id] : [])))], { objective }),
        objective, teams: ctx.entries.map(e => ({ scenario: relative(process.cwd(), e.ref.scenarioPath), team: e.team.id, stage: e.sc.enemies.stage?.stage.id, counts: e.sc.enemies.counts, cycles: e.sc.battle.cycles })),
        optimized: optimized.map(label), before: safe.start, after: safe.final, start: lab(start), best: lab(safe.best),
        stages: { before: ctx.entries.map((_, t) => teamEval(start, t)?.stages), after: ctx.entries.map((_, t) => teamEval(safe.best, t)?.stages) },
        moves: mv(safe.moves), spdLowering: res.free ? { moves: mv(res.free.moves), best: lab(res.free.best), after: res.free.final } : undefined,
        weights: Object.fromEntries(Object.entries(w.weights).map(([k, v]) => [label(k), v])), predictions, flags,
        sims: pool.sims, builds: safe.evaluations, probes: w.probes, wallSeconds: wall, stoppedBy: safe.stoppedBy,
      }))
      console.log(`\nwrote ${out}`)
    }
    return {
      teams: ctx.entries.map((e, t) => ({ team: e.team.id, scenario: relative(process.cwd(), e.ref.scenarioPath), before: teamEval(start, t)!.sum, after: teamEval(safe.best, t)!.sum })),
      sims: pool.sims, wallSeconds: wall, objective,
    }
  } finally {
    await pool.close()
  }
}

// Entry (last, so every constant above is initialized): a worker runs sims; the main thread runs the optimizer.
if (!isMainThread && (workerData as WorkerConfig | undefined)?.role === 'sim-worker') {
  workerMain(parentPort!, workerData as WorkerConfig)
} else {
  try {
    await main()
  } catch (e) {
    console.error(`optimize: ${(e as Error).stack ?? (e as Error).message}`)
    process.exit(2) // not exitCode: a failed run's sim workers would keep the process alive (a hung detached run)
  }
}
