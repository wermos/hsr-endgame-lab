/** Command-line helpers shared by optimize.ts and starward.ts. */
import { resolve } from 'node:path'
import type { ScenarioOverrides, TeamRef } from './sim'

export function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? process.argv[i + 1] : undefined
}
export const flag = (name: string) => process.argv.includes(`--${name}`)
export const num = (name: string, def: number) => (arg(name) === undefined ? def : Number(arg(name)))

/** "path:team" with a Windows drive letter allowed in the path (the team id is after the last colon). */
export function parseRef(s: string, ov: ScenarioOverrides): TeamRef {
  const i = s.lastIndexOf(':')
  const hasTeam = i > 1 && !/[\\/]/.test(s.slice(i + 1))
  return { scenarioPath: resolve(hasTeam ? s.slice(0, i) : s), teamId: hasTeam ? s.slice(i + 1) : '', overrides: { ...ov } }
}
