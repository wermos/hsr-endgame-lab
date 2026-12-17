/**
 * Player picks as a Starward setting axis (job nemesis-pick, 2026-12-15; user 2026-12-14: build now, search after the perf merge). A
 * stage event that asks the player to pick a character (MoC 1037 Node 1: the Harbinger of Death's Gene Duplication, BattleEvent 20029
 * `LightSelect`, pick id `nemesis`) is a node setting like a kit option: per team x node, one setting per character member, searched only
 * on stages that declare the pick (NouSR `stagePicks`, from the stage file's interaction `pick`). The setting label part is
 * `<pick id>=<member key>` (e.g. `nemesis=sunday`, value-rules.ts `parseSettingLabel` reads it back); the run applies it through the
 * scenario override `picks` (sim.ts `loadScenario` -> NouSR `teams[].picks`). The default (`isDefault`) is today's rule: the team's
 * first member (the first standing character at the first Gene Duplication; NouSR IN-GAME CHECK H37-1), listed first.
 * Plain Node (no NouSR imports): `node --test player-picks.test.ts`.
 */
import { readFileSync } from 'node:fs'

/** The part of a Starward setting this axis reads and extends. */
export interface PickSetting { label: string, isDefault: boolean, picks?: Record<string, string> }

/** The label part of one pick: `nemesis=sunday`. */
export const pickLabel = (id: string, member: string): string => `${id}=${member}`

/**
 * Every setting x every pick id the stage asks for x every member (in team order; the first member = the default). No pick ids (a stage
 * without such an event): the settings unchanged, so nothing else is searched there.
 */
export function withPickSettings<S extends PickSetting>(settings: S[], pickIds: readonly string[], members: readonly string[]): S[] {
  if (pickIds.length && !members.length) throw new Error(`player picks ${pickIds.join(', ')}: the team has no members`)
  let out = settings
  for (const id of pickIds) {
    out = out.flatMap(s => members.map((m, mi) => ({
      ...s, label: [s.label, pickLabel(id, m)].filter(Boolean).join(' + '), isDefault: s.isDefault && mi === 0, picks: { ...s.picks, [id]: m },
    })))
  }
  return out
}

/**
 * A setting label given without a part for some pick the stage asks for (a `--banked team@node:setting` written before the axis, or
 * by hand) read as the default pick for it: those parts appended as `withPickSettings` writes them (`policy=n1_video` ->
 * `policy=n1_video + nemesis=archer`). Labels that already name every pick are returned as they are.
 */
export function withDefaultPicks(label: string, pickIds: readonly string[], members: readonly string[]): string {
  const named = new Set(label.split(' + ').map(s => /^([a-z][a-z0-9_]*)=/.exec(s.trim())?.[1]).filter(Boolean))
  const missing = pickIds.filter(id => !named.has(id))
  if (missing.length && !members.length) throw new Error(`player picks ${missing.join(', ')}: the team has no members`)
  return [label, ...missing.map(id => pickLabel(id, members[0]!))].filter(Boolean).join(' + ')
}

/** The member keys of team `teamId` (empty = the first team) in a scenario file, in party order. */
export function teamMembers(scenarioPath: string, teamId: string): string[] {
  const raw = JSON.parse(readFileSync(scenarioPath, 'utf8').replace(/^﻿/, '')) as { teams: Array<{ id: string, members: Array<{ key: string }> }> }
  const t = teamId ? raw.teams.find(x => x.id === teamId) : raw.teams[0]
  if (!t) throw new Error(`${scenarioPath}: no team "${teamId}"`)
  return t.members.map(m => m.key)
}
