/**
 * Is it worth levelling this relic for <character>?
 *
 * For every unequipped 5-star relic, enumerate its exact end states (outcomes.ts), put each one in the matching slot
 * of the character's current build, and price the build with Fribbels' kernel (oracle.ts). Report per relic:
 *   - P(beat): probability the finished relic gives more combo damage than the piece worn now
 *   - E[gain]: expected improvement if you equip it only when it wins = E[max(D, D0)] / D0 - 1
 *   - best / mean: best possible and average outcome vs current
 * Set bonuses are counted: a piece that breaks the current 4-piece is priced without it.
 *
 *   node dist/evaluate.js --char "The Herta" --team "Anaxa,Tribbie,Hyacine" [--enemies 1] [--slot Body]
 *                         [--top 20] [--min-p 0.01] [--json out.json]
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { makeOracle, type ExportFile, type ExportRelic } from './oracle'
import { outcomes, remainingUpgrades, subValue, type Substat } from './outcomes'
import type { ScannedRelic } from '../../tools/nousr/src/kernel/types'

/** The HSR folder: the nearest ancestor holding an archive_output-*.json (works from source and from dist/). */
const HSR = (() => {
  let d = import.meta.dirname
  for (let i = 0; i < 6; i++) {
    if (readdirSync(d).some(x => /^archive_output-.*\.json$/.test(x))) return d
    d = resolve(d, '..')
  }
  return resolve(import.meta.dirname, '../..')
})()

function arg(name: string, def?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? process.argv[i + 1] : def
}

function latestExport(): string {
  const f = readdirSync(HSR)
    .filter(x => /^archive_output-.*\.json$/.test(x))
    .sort()
    .at(-1)
  if (!f) throw new Error(`no archive_output-*.json in ${HSR}`)
  return join(HSR, f)
}

/** The relic as it would be when finished with these lines: +15, values from (count, step). */
function finished(r: ExportRelic, lines: Substat[]): ScannedRelic {
  const { preview_substats: _p, ...rest } = r
  return {
    ...rest,
    level: 15,
    substats: lines.map(l => ({ key: l.key, count: l.count, step: l.step, value: subValue(l.key, l.count, l.step) })),
  } as ScannedRelic
}

export interface Verdict {
  uid: string
  set: string
  slot: string
  main: string
  level: number
  lines: string
  pBeat: number
  expGain: number
  mean: number
  best: number
  states: number
}

function main(): void {
  const exp: ExportFile = JSON.parse(readFileSync(arg('export') ?? latestExport(), 'utf-8'))
  const team = (arg('team') ?? '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
  const oracle = makeOracle(exp, arg('char') ?? '', team, Number(arg('enemies', '1')))
  const onlySlot = arg('slot')
  const minP = Number(arg('min-p', '0'))
  const top = Number(arg('top', '20'))

  const equippedBySlot = new Map(oracle.equipped.map(r => [r.slot, r]))
  const f0 = oracle.evaluate(oracle.equipped).damage
  console.log(`${oracle.character.name}: combo ${JSON.stringify(oracle.weights)}, team ${team.join(', ') || '(none)'}`)
  console.log(`current build: ${Math.round(f0).toLocaleString('en-US')} combo damage`)

  // Which substat keys move damage at all (relative change > 1e-6 for one high roll on the Head piece).
  const head = equippedBySlot.get('Head')!
  const withHead = (subs: Substat[]) => oracle.evaluate(oracle.equipped.map(r => (r === head ? finished(head, subs) : r))).damage
  const bare = withHead([])
  const live = new Set<string>()
  for (const key of [
    'HP',
    'ATK',
    'DEF',
    'HP_',
    'ATK_',
    'DEF_',
    'SPD',
    'CRIT Rate_',
    'CRIT DMG_',
    'Break Effect_',
    'Effect Hit Rate_',
    'Effect RES_',
  ]) {
    if (Math.abs(withHead([{ key, count: 1, step: 2 }]) / bare - 1) > 1e-6) live.add(key)
  }
  console.log(`stats that change damage: ${[...live].join(', ')}`)
  // Self-check: rebuilding each worn +15 piece from its (count, step) must give back exactly the current damage.
  for (const cur of oracle.equipped.filter(r => r.level === 15)) {
    const d = oracle.evaluate(oracle.equipped.map(e => (e === cur ? finished(cur, cur.substats as Substat[]) : e))).damage
    if (Math.abs(d / f0 - 1) > 1e-9) throw new Error(`self-check failed on ${cur.slot}: ${d} vs ${f0}`)
  }

  const candidates = exp.relics.filter(
    r =>
      r.rarity === 5 && r.location === '' && (!onlySlot || r.slot.toLowerCase() === onlySlot.toLowerCase()) && equippedBySlot.has(r.slot),
  )
  const verdicts: Verdict[] = []
  let calls = 0
  const t0 = performance.now()

  for (const r of candidates) {
    const current = equippedBySlot.get(r.slot)!
    const price = (lines: Substat[]) => {
      calls++
      return oracle.evaluate(oracle.equipped.map(e => (e === current ? finished(r, lines) : e))).damage
    }
    const outs = outcomes(r)
    const left = remainingUpgrades(r)
    // Best case: every remaining upgrade (after a 3-liner's reveal) as a high roll on one live line.
    const start = outs[0].lines.map((l, i) => ({
      ...l,
      count: r.substats[i]?.count ?? r.preview_substats?.[0]?.count ?? 1,
      step: r.substats[i]?.step ?? r.preview_substats?.[0]?.step ?? 0,
    }))
    const ups = r.substats.length === 3 ? Math.max(0, left - 1) : left
    let best = -Infinity
    for (let i = 0; i < 4; i++) {
      if (!live.has(start[i].key) && i > 0) continue
      const lines = start.map((l, j) => (j === i ? { ...l, count: l.count + ups, step: l.step + 2 * ups } : l))
      best = Math.max(best, price(lines))
    }
    const lines =
      r.substats.map(s => `${s.key.replace('_', '%')} ${s.value.toFixed(1)}`).join(', ') +
      (r.preview_substats?.length ? ` (+${r.preview_substats[0].key.replace('_', '%')})` : '')
    const base: Omit<Verdict, 'pBeat' | 'expGain' | 'mean' | 'best' | 'states'> = {
      uid: r._uid,
      set: r.name ?? r.set_id,
      slot: r.slot,
      main: r.mainstat,
      level: r.level,
      lines,
    }
    if (best <= f0) {
      verdicts.push({ ...base, pBeat: 0, expGain: 0, mean: NaN, best: best / f0 - 1, states: 0 })
      continue
    }

    // Exact: merge outcomes that differ only in lines that don't move damage, price each distinct state once.
    const memo = new Map<string, number>()
    let pBeat = 0,
      eMax = 0,
      eMean = 0
    for (const o of outs) {
      const key = o.lines.map(l => (live.has(l.key) ? `${l.count}:${l.step}` : '-')).join('|')
      let d = memo.get(key)
      if (d === undefined) {
        d = price(o.lines)
        memo.set(key, d)
      }
      if (d > f0) pBeat += o.p
      eMax += o.p * Math.max(d, f0)
      eMean += o.p * d
    }
    verdicts.push({ ...base, pBeat, expGain: eMax / f0 - 1, mean: eMean / f0 - 1, best: best / f0 - 1, states: memo.size })
  }

  verdicts.sort((a, b) => b.expGain - a.expGain || b.pBeat - a.pBeat)
  const shown = verdicts.filter(v => v.pBeat >= minP && v.pBeat > 0).slice(0, top)
  const pct = (x: number) => (Number.isNaN(x) ? '   -  ' : `${x >= 0 ? '+' : ''}${(100 * x).toFixed(2)}%`).padStart(8)
  console.log(
    `\n${candidates.length} unequipped 5-star relics checked, ${verdicts.filter(v => v.pBeat > 0).length} can beat the current piece ` +
      `(${calls} kernel calls, ${((performance.now() - t0) / 1000).toFixed(1)} s)\n`,
  )
  console.log('  P(beat)   E[gain]     mean     best  slot / set / main / lv / substats')
  for (const v of shown) {
    console.log(
      `  ${(100 * v.pBeat).toFixed(1).padStart(6)}% ${pct(v.expGain)} ${pct(v.mean)} ${pct(v.best)}  ` +
        `${v.slot} · ${v.set} · ${v.main} · +${v.level} · ${v.lines}  [uid ${v.uid}]`,
    )
  }
  const out = arg('json')
  if (out) {
    writeFileSync(out, JSON.stringify({ character: oracle.character.name, team, current: f0, verdicts }, null, 2))
    console.log(`\nwrote ${out}`)
  }
}

main()
