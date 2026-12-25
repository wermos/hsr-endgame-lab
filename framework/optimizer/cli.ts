/** Command-line helpers shared by optimize.ts and starward.ts. */
import { resolve } from 'node:path'
import type { ScenarioOverrides, TeamRef } from './sim'

/**
 * Every option the run read, with the value it used (a default included when `num` gave one; null = not given), for the run's
 * provenance (provenance.ts, review F-14): `optionsRead()` at write time lists them all.
 */
const used = new Map<string, unknown>()
export const optionsRead = (): Record<string, unknown> => Object.fromEntries([...used].sort(([a], [b]) => (a < b ? -1 : 1)))

export function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`)
  const v = i >= 0 ? process.argv[i + 1] : undefined
  if (v !== undefined || !used.has(name)) used.set(name, v ?? null)
  return v
}
export const flag = (name: string) => {
  const v = process.argv.includes(`--${name}`)
  used.set(name, v)
  return v
}
export const num = (name: string, def: number) => {
  const v = arg(name) === undefined ? def : Number(arg(name))
  used.set(name, v)
  return v
}

/** "path:team" with a Windows drive letter allowed in the path (the team id is after the last colon). */
export function parseRef(s: string, ov: ScenarioOverrides): TeamRef {
  const i = s.lastIndexOf(':')
  const hasTeam = i > 1 && !/[\\/]/.test(s.slice(i + 1))
  return { scenarioPath: resolve(hasTeam ? s.slice(0, i) : s), teamId: hasTeam ? s.slice(i + 1) : '', overrides: { ...ov } }
}
