/**
 * Stat sweep (2026-12-24, user: explainability): what one wearer gains, in the sim, as one substat line of one worn piece changes.
 * The proxy's linear weights (proxy.ts, finite differences) read a breakpoint step as a slope; this shows the curve itself.
 *
 *   node dist/optimize.js --stat-sweep <starward run files> --who "Sparkle@pf" --slot Hands --sweep "SPD:-6,-3,0,1,2,3,6|CRIT DMG_:5.832"
 *
 * `--who <character name>[@moc|pf|as]`: every fielded placement of that character (in that mode). `--sweep <line>:<adds>|...`: the
 * export substat key (SPD, CRIT Rate_, CRIT DMG_, ATK_, ...) and the amounts added to the worn piece's line (a missing line is added).
 * Each variant is valued by the value engine (value.ts `value`: every HP scale, the mode's objective), printed as the mean change with
 * its standard error, in objective units and bars, with the wearer's SPD before / after. Read-only: writes nothing.
 */
import { arg } from './cli'
import { SLOTS } from './search'
import { splitKey } from './sim'
import { loadEngine } from './value'
import { sampleStats } from './value-rules'
import type { ScanRelic } from '../../tools/nousr/src/scenario/types'

export async function statSweep(entryUrl: URL, files: string[]): Promise<void> {
  const log = (s: string) => console.log(s)
  const who = arg('who'), slot = arg('slot') ?? 'Head', spec = arg('sweep')
  if (!who || !spec) throw new Error('--stat-sweep needs --who "<character>[@mode]" and --sweep "<line>:<adds>|..."')
  if (!(SLOTS as readonly string[]).includes(slot)) throw new Error(`--slot ${slot}: one of ${SLOTS.join(', ')}`)
  const [charName, modeName] = who.split('@')
  const lines = spec.split('|').map(p => { const [k, v] = p.split(':'); return { key: k.trim(), adds: v.split(',').map(Number) } })
  if (lines.some(l => !l.key || l.adds.some(a => !Number.isFinite(a)))) throw new Error(`--sweep ${spec}: expected "<line>:<n>,<n>|..."`)
  const eng = await loadEngine(entryUrl, files, { log: () => {} })
  const { ctx, modes, judge, build, sampleOf } = { ...eng, sampleOf: sampleStats }
  const name = (k: string) => ctx.charName(ctx.memberOf.get(k)!.m.character)
  const targets = modes.flatMap((m, mi) => m.keys.filter(k => name(k) === charName && (!modeName || m.mode === modeName) && build[k][slot]).map(k => ({ mi, k })))
  if (!targets.length) throw new Error(`no fielded placement of ${charName}${modeName ? ` in ${modeName}` : ''} with a ${slot}`)
  for (const { mi, k } of targets) {
    const m = modes[mi], base = judge.relicOf(build[k][slot])
    log(`${charName} ${m.mode.toUpperCase()} n${m.entries.indexOf(splitKey(k)[0]) + 1}, ${slot} ${base._uid}: ${base.substats.map(s => `${s.key} ${s.value}`).join(', ')}`)
    const variants = lines.flatMap(l => l.adds.map(a => ({ l: l.key, a })))
    const relicOf = (l: string, a: number, i: number): ScanRelic => {
      const has = base.substats.some(s => s.key === l)
      const substats = has ? base.substats.map(s => (s.key === l ? { ...s, value: s.value + a } : s)) : [...base.substats, { key: l, value: a }]
      return { ...base, substats, _uid: `sweep:${k}:${i}` }
    }
    const vals = await eng.value(variants.map((v, i) => ({ relic: relicOf(v.l, v.a, i), placements: [{ m: mi, key: k }] })))
    log(`  | Line | Added | Mean change (${m.mode === 'moc' ? 'AV, + = faster' : 'points'}) | +- SE | Bars | SPD before -> after |`)
    vals.forEach((v, i) => {
      const x = v.all[0], s = x.spd.find(y => y.key === k)
      const { mean, se } = sampleOf(x.deltas)
      log(`  | ${variants[i].l} | ${variants[i].a} | ${x.error ?? x.infeasible ?? mean.toFixed(1)} | ${se.toFixed(1)} | ${Number.isFinite(mean) ? eng.toUnits(m, k, mean).toFixed(3) : '-'} | ${s ? `${s.before.toFixed(2)} -> ${s.after.toFixed(2)}` : '-'} |`)
    })
  }
  await eng.close()
}
