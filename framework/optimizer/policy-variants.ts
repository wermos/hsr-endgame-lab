/**
 * Per-node policy variants (ledger 80, 82 / 84): the same team may play differently on different nodes, so a team's action policy
 * (NouSR DESIGN.md S4: an ordered rule list, the first rule that applies is taken) is a node setting like a kit option. A variant is
 * a named list of rule edits applied to the team's `policy` array of its scenario (sim.ts `loadScenario`, override `policy`); the
 * Starward optimizer searches every declared variant per team x node in step (0), judges the pick with the setting check (0b) and
 * carries it through the relic search and the joint step. Its setting label part is `policy=<name>`; `base` = the scenario as is.
 *
 * Declared in `policy-variants.json` (next to this file; `--policy-variants <file>|none`):
 *   { "variants": { "<name>": { "source": "ledger 80", "note": "...", "edits": [ <edit>, ... ] } },
 *     "teams":    { "<team id>": ["<name>", ...] } }            (base is always searched first, never listed)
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
 * Edits run in order, each on the result of the previous one. Plain Node (no NouSR imports): `node --test policy-variants.test.ts`.
 */
import { readFileSync } from 'node:fs'

export interface Condition { what: string, [k: string]: unknown }
export interface Rule { unit: string, use: string, when?: Condition[], [k: string]: unknown }
export interface Match { unit: string, use: string, nth?: number, [k: string]: unknown }
export type PolicyEdit =
  | { op: 'insert', before?: Match, after?: Match, rule: Rule }
  | { op: 'remove', match: Match }
  | { op: 'replace', match: Match, rule: Rule }
  | { op: 'when', match: Match, when: Condition[] }
  | { op: 'condition', match: Match, set?: Condition, drop?: string }

/** The scenario override (sim.ts ScenarioOverrides.policy): the edits themselves, so the sim cache key holds the variant's content. */
export interface PolicyOverride { team: string, variant: string, edits: PolicyEdit[] }
export interface PolicyVariant { name: string, edits: PolicyEdit[], source?: string, note?: string }

export const BASE_VARIANT = 'base'
const NAME = /^[A-Za-z0-9_-]+$/

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T
const describe = (m: Match) => JSON.stringify(m)
/** JSON with object keys sorted, so a match's `when: [{ min: 2, what: ... }]` equals a rule written `{ what: ..., min: 2 }` (review PV-9). */
const canon = (x: unknown): string => JSON.stringify(x, (_k, v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : v))

/** Index of the rule `m` addresses (exactly one match, or the nth). */
export function findRule(policy: Rule[], m: Match): number {
  if (!m || typeof m.unit !== 'string' || typeof m.use !== 'string') throw new Error(`policy edit: a match needs unit and use (${JSON.stringify(m)})`)
  const { nth, ...fields } = m
  const hits = policy.flatMap((r, i) => (Object.entries(fields).every(([k, v]) => canon(r[k]) === canon(v)) ? [i] : []))
  if (nth !== undefined) {
    if (!Number.isInteger(nth) || nth < 0 || nth >= hits.length) throw new Error(`policy edit: match ${describe(m)}: nth ${nth} but ${hits.length} rule(s) match`)
    return hits[nth]
  }
  if (hits.length !== 1) throw new Error(`policy edit: match ${describe(m)} addresses ${hits.length} rules (needs exactly one; add fields or nth)`)
  return hits[0]
}

function checkRule(r: Rule, what: string): Rule {
  if (!r || typeof r.unit !== 'string' || typeof r.use !== 'string') throw new Error(`policy edit: ${what} needs a rule with unit and use (${JSON.stringify(r)})`)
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
      case 'remove': out.splice(findRule(out, e.match), 1); break
      case 'replace': out[findRule(out, e.match)] = checkRule(e.rule, 'replace'); break
      case 'when': {
        if (!Array.isArray(e.when)) throw new Error(`policy edit when: "when" must be a list (match ${describe(e.match)})`)
        const i = findRule(out, e.match)
        if (e.when.length) out[i].when = clone(e.when)
        else delete out[i].when
        break
      }
      case 'condition': {
        if ((e.set === undefined) === (e.drop === undefined)) throw new Error(`policy edit condition: set or drop, exactly one (match ${describe(e.match)})`)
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
      default: throw new Error(`policy edit: unknown op "${(e as { op?: unknown }).op}"`)
    }
  }
  return out
}

/**
 * The variants file -> per team, the variants to search: base first, then the listed ones in order. Checks names (label-safe:
 * letters, digits, _ and -), that every listed variant is defined, and that base is never redefined or listed.
 */
export function parsePolicyVariants(json: unknown): Map<string, PolicyVariant[]> {
  const f = json as { variants?: Record<string, { edits?: PolicyEdit[], source?: string, note?: string }>, teams?: Record<string, string[]> }
  if (!f || typeof f !== 'object' || typeof f.variants !== 'object' || typeof f.teams !== 'object') throw new Error('policy variants: needs "variants" and "teams" objects')
  for (const [name, v] of Object.entries(f.variants!)) {
    if (!NAME.test(name)) throw new Error(`policy variants: name "${name}" must be letters, digits, _ or -`)
    if (name === BASE_VARIANT) throw new Error(`policy variants: "${BASE_VARIANT}" is the scenario's own policy and cannot be defined`)
    if (!Array.isArray(v?.edits) || !v.edits.length) throw new Error(`policy variants: "${name}" needs a non-empty "edits" list`)
  }
  const out = new Map<string, PolicyVariant[]>()
  for (const [team, names] of Object.entries(f.teams!)) {
    if (!Array.isArray(names) || !names.length) throw new Error(`policy variants: team "${team}" needs a list of variant names`)
    if (new Set(names).size !== names.length) throw new Error(`policy variants: team "${team}" lists a variant twice`)
    out.set(team, [{ name: BASE_VARIANT, edits: [] }, ...names.map((n) => {
      if (n === BASE_VARIANT) throw new Error(`policy variants: team "${team}": "${BASE_VARIANT}" is always searched; do not list it`)
      const v = f.variants![n]
      if (!v) throw new Error(`policy variants: team "${team}" lists "${n}", which is not defined`)
      return { name: n, edits: v.edits!, ...(v.source && { source: v.source }), ...(v.note && { note: v.note }) }
    })])
  }
  return out
}

/** `--policy-variants <file>|none`: the file's variants, or none. */
export function loadPolicyVariants(file: string | undefined): Map<string, PolicyVariant[]> {
  if (!file || file === 'none') return new Map()
  return parsePolicyVariants(JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, '')))
}

/** The scenario override for a variant (undefined for base: the scenario as is, and the sim cache key unchanged). */
export const policyOverride = (team: string, v: PolicyVariant): PolicyOverride | undefined => (v.edits.length ? { team, variant: v.name, edits: v.edits } : undefined)
