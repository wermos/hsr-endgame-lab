/**
 * Stat sweep (2026-12-24, user: explainability): what one wearer gains, in the sim, as one substat line of one worn piece changes.
 * The proxy's linear weights (proxy.ts, finite differences) read a breakpoint step as a slope; this shows the curve itself.
 *
 *   node dist/optimize.js --stat-sweep <starward run files> --who "Sparkle@pf" --slot Hands --sweep "SPD:-6,-3,0,1,2,3,6|CRIT DMG_:5.832"
 *
 * `--who <character name>[@moc|pf|as]`: every fielded placement of that character (in that mode). `--sweep <line>:<adds>|...`: the
 * export substat key (SPD, CRIT Rate_, CRIT DMG_, ATK_, ...) and the amounts added to the worn piece's line (a missing line is added).
 * Each variant is valued by the value engine (value.ts `value`: every HP scale, the mode's objective), printed as the mean change with
 * its standard error, in objective units and bars, with the wearer's SPD before / after; then the `--attempt-top` (5) variants with the largest
 * gain on seeded attempts (value.ts `attemptCompare`; user 2026-12-25). Read-only: writes nothing.
 * `sweep` is shared with the farm-plan report (farmplans.ts "What counts as a better piece": its sim check).
 */
import { arg, num } from './cli'
import { mocScoreOf } from './objective'
import { SUB_TO_STAT } from './proxy'
import { SLOTS } from './search'
import { setMocScore, splitKey } from './sim'
import { loadEngine } from './value'
import { sampleStats } from './value-rules'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

type Engine = Awaited<ReturnType<typeof loadEngine>>
export interface SweepItem {
  mi: number
  key: string
  slot: string
  line: string
  add: number
}
export interface SweepRow extends SweepItem {
  mean: number
  se: number
  bars: number
  spd?: { before: number; after: number }
  problem?: string
}

/** Fribbels stat name (ATK%, CRIT Rate, SPD, ...) -> export substat key (ATK_, CRIT Rate_, SPD, ...). */
export const STAT_TO_SUB: Record<string, string> = Object.fromEntries(Object.entries(SUB_TO_STAT).map(([k, v]) => [v, k]))

/** The worn piece of an item with `add` added to its `line` (a missing line is added). */
function sweepRelic(eng: Engine, it: SweepItem, i: number): ScanRelic {
  const base = eng.judge.relicOf(eng.build[it.key][it.slot])
  if (!base) throw new Error(`no worn ${it.slot} on ${it.key}`)
  const has = base.substats.some(s => s.key === it.line)
  const substats = has
    ? base.substats.map(s => (s.key === it.line ? { ...s, value: s.value + it.add } : s))
    : [...base.substats, { key: it.line, value: it.add }]
  return { ...base, substats, _uid: `sweep:${it.key}:${it.slot}:${it.line}:${it.add}:${i}` } as ScanRelic
}

/** Each item: the wearer's worn piece in `slot` with `add` added to its `line` (a missing line is added), valued on the engine. */
export async function sweep(eng: Engine, items: SweepItem[]): Promise<SweepRow[]> {
  if (!items.length) return []
  const vals = await eng.value(items.map((it, i) => ({ relic: sweepRelic(eng, it, i), placements: [{ m: it.mi, key: it.key }] })))
  return vals.map((v, i) => {
    const it = items[i],
      x = v.all[0],
      s = x.spd.find(y => y.key === it.key)
    const { mean, se } = sampleStats(x.deltas)
    const problem = x.error ?? x.infeasible
    return {
      ...it,
      mean,
      se,
      bars: Number.isFinite(mean) ? eng.toUnits(eng.modes[it.mi], it.key, mean) : NaN,
      ...(s && { spd: { before: s.before, after: s.after } }),
      ...(problem && { problem }),
    }
  })
}

export async function statSweep(entryUrl: URL, files: string[]): Promise<void> {
  const log = (s: string) => console.log(s)
  const who = arg('who'),
    slot = arg('slot') ?? 'Head',
    spec = arg('sweep')
  if (!who || !spec) throw new Error('--stat-sweep needs --who "<character>[@mode]" and --sweep "<line>:<adds>|..."')
  if (!(SLOTS as readonly string[]).includes(slot)) throw new Error(`--slot ${slot}: one of ${SLOTS.join(', ')}`)
  const [charName, modeName] = who.split('@')
  const lines = spec.split('|').map(p => {
    const [k, v] = p.split(':')
    return { key: k.trim(), adds: v.split(',').map(Number) }
  })
  if (lines.some(l => !l.key || l.adds.some(a => !Number.isFinite(a)))) throw new Error(`--sweep ${spec}: expected "<line>:<n>,<n>|..."`)
  // MoC counted as plain AV to clear (`--moc-score av`), as --farm-plans, whose report embeds this sweep (2026-12-25; before, the
  // stand-alone sweep ran under the Starward cycles cost).
  setMocScore(mocScoreOf(arg('moc-score'), 'av'))
  const eng = await loadEngine(entryUrl, files, { log: () => {} })
  const { ctx, modes, judge, build } = eng
  const name = (k: string) => ctx.charName(ctx.memberOf.get(k)!.m.character)
  const targets = modes.flatMap((m, mi) =>
    m.keys.filter(k => name(k) === charName && (!modeName || m.mode === modeName) && build[k][slot]).map(k => ({ mi, k })),
  )
  if (!targets.length) throw new Error(`no fielded placement of ${charName}${modeName ? ` in ${modeName}` : ''} with a ${slot}`)
  for (const { mi, k } of targets) {
    const m = modes[mi],
      base = judge.relicOf(build[k][slot])
    log(
      `${charName} ${m.mode.toUpperCase()} n${m.entries.indexOf(splitKey(k)[0]) + 1}, ${slot} ${base._uid}: ${base.substats.map(s => `${s.key} ${s.value}`).join(', ')}`,
    )
    const rows = await sweep(
      eng,
      lines.flatMap(l => l.adds.map(a => ({ mi, key: k, slot, line: l.key, add: a }))),
    )
    log(`  | Line | Added | Mean change (${m.mode === 'moc' ? 'AV, + = faster' : 'points'}) | +- SE | Bars | SPD before -> after |`)
    for (const r of rows)
      log(
        `  | ${r.line} | ${r.add} | ${r.problem ?? r.mean.toFixed(1)} | ${r.se.toFixed(1)} | ${Number.isFinite(r.bars) ? r.bars.toFixed(3) : '-'} | ${r.spd ? `${r.spd.before.toFixed(2)} -> ${r.spd.after.toFixed(2)}` : '-'} |`,
      )
    // By attempts (user 2026-12-25, attempt-pricing-design-2026-12.md option (a)): the --attempt-top variants with the largest gain.
    const topA = rows
      .map((r, i) => ({ r, i }))
      .filter(x => !x.r.problem && x.r.add !== 0 && Number.isFinite(x.r.bars))
      .sort((a, b) => b.r.bars - a.r.bars)
      .slice(0, num('attempt-top', 5))
    if (topA.length) {
      const res = await eng.attemptCompare(topA.map(({ r, i }) => ({ pl: { m: mi, key: k }, to: { relic: sweepRelic(eng, r, 1000 + i) } })))
      log(
        `  by attempts (top ${topA.length} by gain; expected best of ${eng.attempts} attempts on ${eng.attemptTask.seeds} seeds, crits / targets / ally CC drawn):`,
      )
      topA.forEach(({ r }, n) => log(`    ${r.line} ${r.add >= 0 ? '+' : ''}${r.add}: ${eng.attemptText(res[n])}`))
    }
  }
  await eng.close()
}
