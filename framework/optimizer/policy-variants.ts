/**
 * Per-node policy variants (ledger 80, 82 / 84): the same team may play differently on different nodes, so a team's action policy
 * (NouSR DESIGN.md S4: an ordered rule list, the first rule that applies is taken) is a node setting like a kit option. A variant is
 * a named list of rule edits applied to the team's `policy` array of its scenario (sim.ts `loadScenario`, override `policy`); the
 * Starward optimizer searches every declared variant per team x node in step (0), judges the pick with the setting check (0b) and
 * carries it through the relic search and the joint step. Its setting label part is `policy=<name>`; `base` = the scenario as is.
 *
 * Declared in `policy-variants.json` (next to this file; `--policy-variants <file>|none`):
 *   { "variants": { "<name>": { "source": "ledger 80", "note": "...", "edits": [ <edit>, ... ] } },
 *     "teams":    { "<team id>": ["<name>", ...], "*": [...] },  (base is always searched first, never listed; "*": every team)
 *     "default":  ["<name>", ...] }                              (optional: those variants' edits are part of base, so of every
 *                                                                 team's play and of every variant, applied last)
 * The one-line switch (job as-n2-calib round 2): a variant named in "default" is how every team plays; listed under "*" it is a
 * searched alternative for every team (the setting check decides, as for any variant).
 *
 * Edits address rules by `match` = fields that must all be equal (`unit` and `use` required; also `target`, `enemy_target`, `when`
 * compared as JSON with object keys sorted), exactly one rule matching unless `nth` (0-based among the matches) picks one. A missing or ambiguous match
 * is an error: a scenario that changed under a variant must not be run silently with a half-applied variant.
 *   { "op": "insert", "before" | "after": <match>, "rule": <rule> }   (neither: appended at the end)
 *   { "op": "remove", "match": <match> }
 *   { "op": "replace", "match": <match>, "rule": <rule> }
 *   { "op": "when", "match": <match>, "when": [<condition>, ...] }     (the rule's conditions replaced; [] = none)
 *   { "op": "condition", "match": <match>, "set": <condition> }        (the condition with the same `what` replaced, else added)
 *   { "op": "condition", "match": <match>, "drop": "<what>" }          (the condition with that `what` removed; must exist)
 *   { "op": "survival", "healers": ["<key>", ...] }                     (survival-aware play, generated from the policy: `withSurvival`)
 * Edits run in order, each on the result of the previous one. Plain Node (no NouSR imports): `node --test policy-variants.test.ts`.
 */
import { readFileSync } from 'node:fs'

export interface Condition {
  what: string
  [k: string]: unknown
}
export interface Rule {
  unit: string
  use: string
  when?: Condition[]
  [k: string]: unknown
}
export interface Match {
  unit: string
  use: string
  nth?: number
  [k: string]: unknown
}
export type PolicyEdit =
  | { op: 'insert'; before?: Match; after?: Match; rule: Rule }
  | { op: 'remove'; match: Match }
  | { op: 'replace'; match: Match; rule: Rule }
  | { op: 'when'; match: Match; when: Condition[] }
  | { op: 'condition'; match: Match; set?: Condition; drop?: string }
  | { op: 'survival'; healers: string[] }

/** The scenario override (sim.ts ScenarioOverrides.policy): the edits themselves, so the sim cache key holds the variant's content. */
export interface PolicyOverride {
  team: string
  variant: string
  edits: PolicyEdit[]
}
export interface PolicyVariant {
  name: string
  edits: PolicyEdit[]
  source?: string
  note?: string
}

export const BASE_VARIANT = 'base'
/** The `teams` key whose variants every team searches (also teams the file does not list). */
export const ALL_TEAMS = '*'
const NAME = /^[A-Za-z0-9_-]+$/

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T
const describe = (m: Match) => JSON.stringify(m)
/** JSON with object keys sorted, so a match's `when: [{ min: 2, what: ... }]` equals a rule written `{ what: ..., min: 2 }` (review PV-9). */
const canon = (x: unknown): string =>
  JSON.stringify(x, (_k, v: unknown) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : v,
  )

/** Index of the rule `m` addresses (exactly one match, or the nth). */
export function findRule(policy: Rule[], m: Match): number {
  if (!m || typeof m.unit !== 'string' || typeof m.use !== 'string')
    throw new Error(`policy edit: a match needs unit and use (${JSON.stringify(m)})`)
  const { nth, ...fields } = m
  const hits = policy.flatMap((r, i) => (Object.entries(fields).every(([k, v]) => canon(r[k]) === canon(v)) ? [i] : []))
  if (nth !== undefined) {
    if (!Number.isInteger(nth) || nth < 0 || nth >= hits.length)
      throw new Error(`policy edit: match ${describe(m)}: nth ${nth} but ${hits.length} rule(s) match`)
    return hits[nth]
  }
  if (hits.length !== 1)
    throw new Error(`policy edit: match ${describe(m)} addresses ${hits.length} rules (needs exactly one; add fields or nth)`)
  return hits[0]
}

function checkRule(r: Rule, what: string): Rule {
  if (!r || typeof r.unit !== 'string' || typeof r.use !== 'string')
    throw new Error(`policy edit: ${what} needs a rule with unit and use (${JSON.stringify(r)})`)
  return clone(r)
}

/** The policy after the edits, in order (a new array; the input is not changed). */
export function applyPolicyEdits(policy: Rule[], edits: PolicyEdit[]): Rule[] {
  const out = clone(policy)
  for (const e of edits) {
    switch (e.op) {
      case 'insert': {
        if (e.before && e.after) throw new Error('policy edit insert: before or after, not both')
        const rule = checkRule(e.rule, 'insert')
        if (e.before) out.splice(findRule(out, e.before), 0, rule)
        else if (e.after) out.splice(findRule(out, e.after) + 1, 0, rule)
        else out.push(rule)
        break
      }
      case 'remove':
        out.splice(findRule(out, e.match), 1)
        break
      case 'replace':
        out[findRule(out, e.match)] = checkRule(e.rule, 'replace')
        break
      case 'when': {
        if (!Array.isArray(e.when)) throw new Error(`policy edit when: "when" must be a list (match ${describe(e.match)})`)
        const i = findRule(out, e.match)
        if (e.when.length) out[i].when = clone(e.when)
        else delete out[i].when
        break
      }
      case 'condition': {
        if ((e.set === undefined) === (e.drop === undefined))
          throw new Error(`policy edit condition: set or drop, exactly one (match ${describe(e.match)})`)
        const r = out[findRule(out, e.match)]
        const when = r.when ?? []
        if (e.set) {
          if (typeof e.set.what !== 'string') throw new Error(`policy edit condition: set needs "what" (match ${describe(e.match)})`)
          const j = when.findIndex(c => c.what === e.set!.what)
          if (j >= 0) when[j] = clone(e.set)
          else when.push(clone(e.set))
          r.when = when
        } else {
          const j = when.findIndex(c => c.what === e.drop)
          if (j < 0) throw new Error(`policy edit condition: no condition "${e.drop}" on ${describe(e.match)}`)
          when.splice(j, 1)
          if (when.length) r.when = when
          else delete r.when
        }
        break
      }
      case 'survival': {
        if (!Array.isArray(e.healers) || e.healers.some(h => typeof h !== 'string'))
          throw new Error('policy edit survival: "healers" must be a list of member keys')
        const next = withSurvival(out, e.healers)
        out.splice(0, out.length, ...next)
        break
      }
      default:
        throw new Error(`policy edit: unknown op "${(e as { op?: unknown }).op}"`)
    }
  }
  return out
}

/**
 * Survival-aware play (job as-n2-calib round 2; NouSR DESIGN.md "Survival-aware play"): `policy` with its rules inserted (a copy). Every rule fires
 * only while an ally stands below 0 HP (`team.allies_below_zero` >= 1: a `negative-hp` stage's Death Rattle), so on any other stage
 * the play is the scenario's own. The characters are the units with a Basic ATK rule; `healers` (member keys) are those whose Skill
 * heals the team.
 * - Heal: each healer in the team uses its Skill (SP >= 1), before the first rule that is not an Ultimate.
 * - Aim: every other character uses its Skill (at its own Skill rule's SP minimum, at least 1; at least 2 with a healer: one kept
 *   for the heal) or its Basic ATK on the enemy closest to a Weakness Break (`enemy_target` `lowest-toughness-first`), before its own
 *   first Skill or Basic rule. On AS Node 2 an Arm's Break heals allies below 0 HP (recordings rec-0030 / rec-0041).
 * - Keep a Skill Point for the healer: with a healer in the team, the others use their Basic ATK at SP <= 1.
 * The rules replace the others' conditions while an ally is below 0 (a kit's own Skill conditions do not carry over; an ally target does).
 */
export function withSurvival(policy: Rule[], healers: string[]): Rule[] {
  const below: Condition = { what: 'team.allies_below_zero', min: 1 }
  const sp = (min?: number, max?: number): Condition => ({
    what: 'team.skill_points',
    ...(min !== undefined && { min }),
    ...(max !== undefined && { max }),
  })
  const characters = new Set(policy.filter(r => r.use === 'basic').map(r => r.unit))
  const healing = [...characters].filter(u => healers.includes(u))
  const aim = 'lowest-toughness-first'
  const out: Rule[] = []
  const done = new Set<string>()
  let healed = false
  for (const r of policy) {
    if (r.use !== 'ultimate' && !healed) {
      healed = true
      for (const h of healing) out.push({ unit: h, use: 'skill', when: [below, sp(1)] })
    }
    const m = r.unit
    if (r.use !== 'ultimate' && characters.has(m) && !healing.includes(m) && !done.has(m) && (r.use === 'skill' || r.use === 'basic')) {
      done.add(m)
      const skillRule = policy.find(x => x.unit === m && x.use === 'skill')
      const k = Number(skillRule?.when?.find(c => c.what === 'team.skill_points')?.min ?? 0)
      // An ally-targeted Skill (Sparkle's, Sunday's) keeps its rule's ally.
      if (skillRule)
        out.push({
          unit: m,
          use: 'skill',
          ...(skillRule.target !== undefined && { target: skillRule.target }),
          enemy_target: aim,
          when: [below, sp(Math.max(k, healing.length ? 2 : 1))],
        })
      out.push({ unit: m, use: 'basic', enemy_target: aim, when: healing.length ? [below, sp(undefined, 1)] : [below] })
    }
    out.push(clone(r))
  }
  return out
}

/**
 * The variants file -> per team, the variants to search: base first, then the listed ones in order, then those listed under "*"
 * (every team; the map holds them under `ALL_TEAMS` for teams the file does not list: `variantsFor`). The "default" variants' edits
 * are base's and come last in every variant (after its own edits, whose matches address the scenario's rules). Checks names (label-safe: letters, digits, _ and -), that every listed variant is
 * defined, that base is never redefined or listed, and that a default variant is not also searched.
 */
export function parsePolicyVariants(json: unknown): Map<string, PolicyVariant[]> {
  const f = json as {
    variants?: Record<string, { edits?: PolicyEdit[]; source?: string; note?: string }>
    teams?: Record<string, string[]>
    default?: string[]
  }
  if (!f || typeof f !== 'object' || typeof f.variants !== 'object' || typeof f.teams !== 'object')
    throw new Error('policy variants: needs "variants" and "teams" objects')
  for (const [name, v] of Object.entries(f.variants!)) {
    if (!NAME.test(name)) throw new Error(`policy variants: name "${name}" must be letters, digits, _ or -`)
    if (name === BASE_VARIANT) throw new Error(`policy variants: "${BASE_VARIANT}" is the scenario's own policy and cannot be defined`)
    if (!Array.isArray(v?.edits) || !v.edits.length) throw new Error(`policy variants: "${name}" needs a non-empty "edits" list`)
  }
  const defaults = f.default ?? []
  if (!Array.isArray(defaults) || new Set(defaults).size !== defaults.length)
    throw new Error('policy variants: "default" must be a list of variant names, each once')
  for (const n of defaults) if (!f.variants![n]) throw new Error(`policy variants: "default" lists "${n}", which is not defined`)
  const baseEdits = defaults.flatMap(n => f.variants![n].edits!)
  const base: PolicyVariant = {
    name: BASE_VARIANT,
    edits: baseEdits,
    ...(defaults.length ? { note: `default play: ${defaults.join(', ')}` } : {}),
  }
  const variant = (team: string, n: string): PolicyVariant => {
    if (n === BASE_VARIANT) throw new Error(`policy variants: team "${team}": "${BASE_VARIANT}" is always searched; do not list it`)
    if (defaults.includes(n)) throw new Error(`policy variants: team "${team}" lists "${n}", which is in "default" (base already plays it)`)
    const v = f.variants![n]
    if (!v) throw new Error(`policy variants: team "${team}" lists "${n}", which is not defined`)
    return { name: n, edits: [...v.edits!, ...baseEdits], ...(v.source && { source: v.source }), ...(v.note && { note: v.note }) }
  }
  const all = f.teams![ALL_TEAMS] ?? []
  const out = new Map<string, PolicyVariant[]>()
  for (const [team, names] of Object.entries(f.teams!)) {
    if (!Array.isArray(names) || !names.length) throw new Error(`policy variants: team "${team}" needs a list of variant names`)
    if (new Set(names).size !== names.length) throw new Error(`policy variants: team "${team}" lists a variant twice`)
    const listed = team === ALL_TEAMS ? names : [...names, ...all.filter(n => !names.includes(n))]
    out.set(team, [base, ...listed.map(n => variant(team, n))])
  }
  if (!out.has(ALL_TEAMS) && baseEdits.length) out.set(ALL_TEAMS, [base])
  return out
}

/** A team's variants (base first), from its own list or the "*" one; undefined when the file has neither (base = the scenario as is). */
export const variantsFor = (variants: Map<string, PolicyVariant[]>, team: string): PolicyVariant[] | undefined =>
  variants.get(team) ?? variants.get(ALL_TEAMS)
/** `--policy-variants <file>|none`: the file's variants, or none. */
export function loadPolicyVariants(file: string | undefined): Map<string, PolicyVariant[]> {
  if (!file || file === 'none') return new Map()
  return parsePolicyVariants(JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, '')))
}

/** The scenario override for a variant (undefined for a variant without edits: base with no "default", the scenario as is, and the sim cache key unchanged). */
export const policyOverride = (team: string, v: PolicyVariant): PolicyOverride | undefined =>
  v.edits.length ? { team, variant: v.name, edits: v.edits } : undefined
