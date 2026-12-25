/**
 * Relic optimizer, judged by the NouSR team sim (framework/endgame/stage-sim-spec.md, "Optimizer"). Commands:
 *
 *   Starward:  node dist/optimize.js --starward moc-1037-12 [--current elation,herta_anaxa,archer_fuxuan] [--top 3]   (starward.ts)
 *   Upgrade:   node dist/optimize.js --upgrade runs/starward-moc-1037-12.json[,...]   (upgrade.ts)
 *   Recon:     node dist/optimize.js --recon <same files>   (recon.ts)
 *   Stat sweep: node dist/optimize.js --stat-sweep <same files> --who "Sparkle@moc" --slot Hands --sweep "SPD:-3,0,3"   (statsweep.ts)
 *   Farm plans: node dist/optimize.js --farm-plans <same files>   (farmplans.ts: "farm X for N weeks"; replaced --farm 2026-12-24)
 *   Set ceiling: node dist/optimize.js --set-ceiling <character|all> [--starward-runs <same files>]   (setceiling.ts)
 *   Common:    [--workers N] (default 8; user 2026-12-26)
 *
 * The single-team / roster optimizer (--scenario, --roster, --compare, --bench) and its damage / dpav objectives were retired on
 * 2026-12-26 (user, maintenance plan 2.7): Starward covers rosters on real stages; the code is in git history.
 * Advice only: nothing is written anywhere except the commands' own reports.
 */
import { isMainThread, parentPort, workerData } from 'node:worker_threads'
import { arg } from './cli'
import { workerMain, type WorkerConfig } from './sim'
import { starward } from './starward'
import { recon } from './recon'
import { farmPlans } from './farmplans'
import { statSweep } from './statsweep'
import { upgrade } from './upgrade'
import { DEFAULT_STARWARD_RUNS, setCeiling } from './setceiling'

const RETIRED = ['scenario', 'roster', 'compare', 'bench']

async function main(): Promise<void> {
  if (arg('starward')) {
    await starward(new URL(import.meta.url), arg('starward')!)
    return
  }
  if (arg('upgrade')) {
    await upgrade(
      new URL(import.meta.url),
      arg('upgrade')!
        .split(',')
        .map(s => s.trim()),
    )
    return
  }
  if (arg('recon')) {
    await recon(
      new URL(import.meta.url),
      arg('recon')!
        .split(',')
        .map(s => s.trim()),
    )
    return
  }
  if (arg('set-ceiling')) {
    await setCeiling(
      new URL(import.meta.url),
      arg('set-ceiling')!,
      (arg('starward-runs')?.split(',') ?? DEFAULT_STARWARD_RUNS).map(s => s.trim()),
    )
    return
  }
  if (process.argv.includes('--farm')) throw new Error('--farm was retired on 2026-12-24 (user): use --farm-plans (farmplans.ts)')
  if (arg('stat-sweep')) {
    await statSweep(
      new URL(import.meta.url),
      arg('stat-sweep')!
        .split(',')
        .map(s => s.trim()),
    )
    return
  }
  if (arg('farm-plans')) {
    await farmPlans(
      new URL(import.meta.url),
      arg('farm-plans')!
        .split(',')
        .map(s => s.trim()),
    )
    return
  }
  const old = RETIRED.find(r => process.argv.includes(`--${r}`))
  if (old) throw new Error(`--${old} was retired on 2026-12-26 (user, maintenance plan 2.7): use --starward (rosters on real stages)`)
  throw new Error(
    'give a command: --starward <period-floor>, --upgrade / --recon / --stat-sweep / --farm-plans <starward runs>, or --set-ceiling <character|all>',
  )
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
