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
import { readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'

/** The part of a Starward setting this axis reads and extends. */
export interface PickSetting {
  label: string
  isDefault: boolean
  picks?: Record<string, string>
}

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
    out = out.flatMap(s =>
      members.map((m, mi) => ({
        ...s,
        label: [s.label, pickLabel(id, m)].filter(Boolean).join(' + '),
        isDefault: s.isDefault && mi === 0,
        picks: { ...s.picks, [id]: m },
      })),
    )
  }
  return out
}

/**
 * A setting label given without a part for some pick the stage asks for (a `--banked team@node:setting` written before the axis, or
 * by hand) read as the default pick for it: those parts appended as `withPickSettings` writes them (`policy=n1_video` ->
 * `policy=n1_video + nemesis=archer`). Labels that already name every pick are returned as they are.
 */
export function withDefaultPicks(label: string, pickIds: readonly string[], members: readonly string[]): string {
  const named = new Set(
    label
      .split(' + ')
      .map(s => /^([a-z][a-z0-9_]*)=/.exec(s.trim())?.[1])
      .filter(Boolean),
  )
  const missing = pickIds.filter(id => !named.has(id))
  if (missing.length && !members.length) throw new Error(`player picks ${missing.join(', ')}: the team has no members`)
  return [label, ...missing.map(id => pickLabel(id, members[0]!))].filter(Boolean).join(' + ')
}

/** The member keys of team `teamId` (empty = the first team) in a scenario file, in party order. */
export function teamMembers(scenarioPath: string, teamId: string): string[] {
  const raw = JSON.parse(readFileSync(scenarioPath, 'utf8').replace(/^﻿/, '')) as {
    teams: Array<{ id: string; members: Array<{ key: string }> }>
  }
  const t = teamId ? raw.teams.find(x => x.id === teamId) : raw.teams[0]
  if (!t) throw new Error(`${scenarioPath}: no team "${teamId}"`)
  return t.members.map(m => m.key)
}

/**
 * The line-up order as a Starward setting axis (F12, fixes-pending-2026-12.md; user 2026-12-19 "if the datamine and recordings support
 * something then we should make those changes"). Lushaka, the Sunken Seas (set 317, 2 pieces) gives the line-up's FIRST character +12%
 * ATK when the wearer is not first (game text; NouSR `lushakaTheSunkenSeas.ts` reads `battle.members[0]`; recording rec-2038: Anaxa in
 * slot 1 had the +12%, ledger 219). So which member stands first is a choice the player makes in the line-up screen. The pick id `lead`
 * is not a stage pick: the run moves that member to the front of the team (sim.ts `loadScenario`) and does not pass it to NouSR.
 */
export const LEAD_PICK = 'lead'
const LUSHAKA_SET = '317'

/** `<folder>/archive_output-*.json` -> the newest match (sorted name), as NouSR's `resolveAccountPath`. */
function accountFile(scenarioPath: string, account: string): string {
  const full = resolve(dirname(scenarioPath), account)
  const name = basename(full)
  if (!name.includes('*')) return full
  const [head, tail] = [name.slice(0, name.indexOf('*')), name.slice(name.lastIndexOf('*') + 1)]
  const hits = readdirSync(dirname(full))
    .filter(f => f.startsWith(head) && f.endsWith(tail) && f.length >= head.length + tail.length)
    .sort()
  if (!hits.length) throw new Error(`${scenarioPath}: account "${account}" matches no file`)
  return resolve(dirname(full), hits.at(-1)!)
}

/**
 * The members of team `teamId` wearing 2 pieces of Lushaka, the Sunken Seas: equipped relics in the scenario's account export (or the
 * member's own relic list of uids / relic objects).
 */
export function lushakaWearers(scenarioPath: string, teamId: string): string[] {
  type Relic = { _uid?: string; set_id?: string; location?: string }
  const raw = JSON.parse(readFileSync(scenarioPath, 'utf8').replace(/^﻿/, '')) as {
    account?: string
    teams: Array<{ id: string; members: Array<{ key: string; character: string; relics?: unknown }> }>
  }
  const t = teamId ? raw.teams.find(x => x.id === teamId) : raw.teams[0]
  if (!t) throw new Error(`${scenarioPath}: no team "${teamId}"`)
  let relics: Relic[] | undefined
  const exportRelics = (): Relic[] => {
    if (relics === undefined) {
      if (typeof raw.account !== 'string') throw new Error(`${scenarioPath}: no account export to read the worn relics from`)
      relics = (JSON.parse(readFileSync(accountFile(scenarioPath, raw.account), 'utf8').replace(/^﻿/, '')) as { relics: Relic[] }).relics
    }
    return relics
  }
  return t.members
    .filter(m => {
      const worn: Relic[] = Array.isArray(m.relics)
        ? m.relics.map(r => (typeof r === 'string' ? (exportRelics().find(x => x._uid === r) ?? {}) : (r as Relic)))
        : m.relics === undefined || m.relics === 'equipped'
          ? exportRelics().filter(r => r.location === m.character)
          : []
      return worn.filter(r => r.set_id === LUSHAKA_SET).length >= 2
    })
    .map(m => m.key)
}

/**
 * The members worth putting first: none when no member wears Lushaka (the order changes nothing the axis is for); else the scenario's
 * first member (the default, today's order) and every other member that does not wear it (a wearer in front gives no one the +12%).
 * One member alone = no choice (e.g. every teammate of the first wears it).
 */
export function leadCandidates(members: readonly string[], wearers: readonly string[]): string[] {
  if (!wearers.length || !members.length) return []
  const out = [members[0]!, ...members.slice(1).filter(m => !wearers.includes(m))]
  return out.length > 1 ? out : []
}

/** The team's members with `lead` moved to the front, the others in their order. Stops on a key that is not a member. */
export function withLead<M extends { key: string }>(members: readonly M[], lead: string): M[] {
  const i = members.findIndex(m => m.key === lead)
  if (i < 0) throw new Error(`lead=${lead}: no such member (${members.map(m => m.key).join(', ')})`)
  return [members[i]!, ...members.filter((_, j) => j !== i)]
}
