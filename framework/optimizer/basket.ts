/**
 * The long-term value basket (maintenance plan 2.2, user 2026-12-26): which Starward runs the value commands price over.
 * `basket` = the live period's unfinished modes plus recent periods of the modes that remain (basket.json); `current` = the live
 * period only (the emergency switch); anything else is a comma list of run files, as before. Paths stay as written (relative to
 * framework/optimizer, where the commands run), so reports carry no home path.
 *
 * A recent period is priced with its run's roster and settings on what each character wears NOW (`<file>@now`, value.ts): its run's
 * recommended build is from an older export (relics since salvaged or moved), and the question is what a relic adds to today's account.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/** The suffix that prices a run's roster on the export's current wear instead of the run's build (value.ts `loadEngine`). */
export const WEAR_NOW = '@now'

export interface Basket {
  live: string[]
  recent: string[]
}

/** The run files for a command's argument (`dir`: where basket.json is, framework/optimizer); recent basket runs get `@now`. */
export function runFiles(spec: string, dir: string, basket?: Basket): string[] {
  const b = spec === 'basket' || spec === 'current' ? (basket ?? readBasket(dir)) : undefined
  const list = !b ? spec.split(',') : spec === 'basket' ? [...b.live, ...b.recent.map(f => f.trim() + WEAR_NOW)] : b.live
  const files = list.map(s => s.trim()).filter(Boolean)
  if (!files.length) throw new Error(`no Starward runs for "${spec}"`)
  const bare = files.map(f => splitWear(f).file)
  if (new Set(bare).size !== bare.length) throw new Error(`a Starward run is listed twice in "${spec}"`)
  return files
}

/** `runs/x.json@now` -> { file: 'runs/x.json', wearNow: true }. */
export const splitWear = (f: string): { file: string; wearNow: boolean } =>
  f.endsWith(WEAR_NOW) ? { file: f.slice(0, -WEAR_NOW.length), wearNow: true } : { file: f, wearNow: false }

export function readBasket(dir: string): Basket {
  const b = JSON.parse(readFileSync(resolve(dir, 'basket.json'), 'utf8')) as Partial<Basket>
  if (!Array.isArray(b.live) || !Array.isArray(b.recent)) throw new Error('basket.json needs "live" and "recent" lists')
  return { live: b.live, recent: b.recent }
}
