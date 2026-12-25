/**
 * Shared pieces of the optimizer CLI (optimize.ts) and the Starward roster mode (starward.ts): loading teams and the
 * relic pool, sim-derived proxy weights, the search with the SPD floor, and the build report with predictions.
 *
 * Member keys are `<entry index>/<member key>` (sim.ts `rosterKey`); an entry is one team on one fight (a scenario's
 * enemies, or a stage given by --stage / Starward). Entries index into one shared SimPool's teams.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { FribbelsKernel } from '../../tools/nousr/src/kernel/fribbels/fribbelsKernel'
import type { KernelUnit } from '../../tools/nousr/src/kernel/types'
import type { ScanRelic, Scenario, Team } from '../../tools/nousr/src/scenario/types'
import { resolveAccountPath } from '../../tools/nousr/src/scenario/load'
import { makeOracle, type ExportFile, type ExportRelic } from '../relics/oracle'
import { SUB_VALUES } from '../relics/outcomes'
import { normName, poolReason, rosterConflicts, type PoolReason } from './pool'
import { dot, elementOf, parseRelic, setPlansFor, simWeights, statVec, SUB_TO_STAT, type StatVec } from './proxy'
import {
  fillEmpty,
  holderOf,
  pruneNoOps,
  search,
  SLOTS,
  type Build,
  type Evaluation,
  type Filled,
  type Item,
  type Move,
  type SearchResult,
  type SetPlan,
} from './search'
import {
  evaluateTeams,
  findTeam,
  loadScenario,
  rosterKey,
  splitKey,
  stagePoints,
  type Objective,
  type SimPool,
  type TeamEval,
  type TeamRef,
} from './sim'

export const M = (x: number) => `${(x / 1e6).toFixed(2)}M`
export const pct = (x: number) => `${x >= 0 ? '+' : ''}${(100 * x).toFixed(2)}%`
export const NOISE = 0.005

export interface Entry {
  idx: number
  ref: TeamRef
  sc: Scenario
  team: Team
  exportPath: string
}
export interface MemberInfo {
  entry: Entry
  m: Team['members'][number]
}

export interface Ctx {
  exp: ExportFile
  source: string
  exportPath: string
  kernel: FribbelsKernel
  notes: string[]
  entries: Entry[]
  memberOf: Map<string, MemberInfo>
  units: Map<string, KernelUnit>
  /** Every entry's members as they are now (the account's builds). */
  original: Build
  relicByUid: Map<string, ExportRelic>
  vec: Map<string, StatVec>
  items: Item[]
  reason: Map<string, PoolReason>
  unreadable: number
  lcCopies: Map<string, number>
  relicOf: (uid: string) => ScanRelic
  charName: (id: string) => string
}

/** "AV 302.3 (C3)" per run for a MoC stage eval, points for PF / AS. */
export function fmtEval(objective: Objective, e: TeamEval | undefined): string {
  if (!e) return '-'
  if (e.error) return `error: ${e.error.slice(0, 80)}`
  if (objective === 'score') {
    // PF: the game's (capped) points, and the uncapped value when they differ (objective.ts `uncappedPoints`, user 2026-12-06).
    return (e.stages ?? [])
      .map(s => {
        if (!s) return '-'
        const unc = s.mode === 'pf' ? stagePoints(s, 'uncapped') : NaN
        return `${Math.round(s.points ?? NaN).toLocaleString('en-US')} pts${Number.isFinite(unc) && Math.round(unc) !== Math.round(s.points ?? NaN) ? ` (unc. ${Math.round(unc).toLocaleString('en-US')})` : ''}${s.downed ? ` ${s.downed} DOWNED` : ''}`
      })
      .join(', ')
  }
  return (e.stages ?? [])
    .map(s =>
      !s
        ? '-'
        : s.cleared
          ? `AV ${s.clearedAt!.toFixed(1)} (C${s.cycle}, game ${s.cycle! - 1})${s.withinLimit ? '' : ' OVER LIMIT'}${s.downed ? ` ${s.downed} DOWNED` : ''}`
          : `NOT CLEARED (${(
              100 *
              (1 -
                s.waveHp.reduce((t, h) => t + h.left, 0) /
                  Math.max(
                    1,
                    s.waveHp.reduce((t, h) => t + h.max, 0),
                  ))
            ).toFixed(0)}% of reported HP dealt, waves ${s.wavesCleared}/${s.waves})${s.downed ? ` ${s.downed} DOWNED` : ''}`,
    )
    .join(', ')
}

export function loadCtx(
  refs: TeamRef[],
  o: {
    minLevel?: number
    unequippedOnly?: boolean
    startFrom?: Record<string, Record<string, string>>
    labelOf?: (k: string) => string
  } = {},
): Ctx {
  const kernel = new FribbelsKernel()
  const entries: Entry[] = refs.map((ref, idx) => {
    const sc = loadScenario(ref.scenarioPath, ref.overrides, ref.teamId)
    const team = findTeam(sc, ref.teamId)
    ref.teamId = team.id
    const raw = JSON.parse(readFileSync(ref.scenarioPath, 'utf8').replace(/^﻿/, '')) as { account?: string }
    if (typeof raw.account !== 'string') throw new Error(`${ref.scenarioPath}: the scenario must name its account export by path`)
    return { idx, ref, sc, team, exportPath: resolveAccountPath(dirname(ref.scenarioPath), raw.account) }
  })
  const exportPath = entries[0].exportPath
  for (const e of entries)
    if (e.exportPath !== exportPath) throw new Error(`the scenarios use different exports (${exportPath} vs ${e.exportPath})`)
  const exp = JSON.parse(readFileSync(exportPath, 'utf8').replace(/^﻿/, '')) as ExportFile
  const notes: string[] = []
  const newest = readdirSync(dirname(exportPath))
    .filter(x => /^archive_output-.*\.json$/.test(x))
    .sort()
    .at(-1)
  if (newest && resolve(dirname(exportPath), newest) !== exportPath)
    notes.push(`a newer export exists (${newest}); the scenarios use ${exportPath}`)
  const charName = (id: string) => (exp.characters.find(c => c.id === id)?.name ?? id).replace(/<[^>]*>/g, '')
  const lcCopies = new Map<string, number>()
  for (const lc of exp.light_cones) lcCopies.set(lc.id, (lcCopies.get(lc.id) ?? 0) + 1)

  const memberOf = new Map<string, MemberInfo>()
  const original: Build = {}
  for (const e of entries)
    for (const m of e.team.members) {
      const k = rosterKey(e.idx, m.key)
      memberOf.set(k, { entry: e, m })
      if (!Array.isArray(m.relics))
        throw new Error(`${e.team.id}/${m.key} runs on "${m.relics}" relics; the optimizer needs scanned relics ("equipped" or a list)`)
      original[k] = {}
      for (const r of m.relics) {
        if (!r._uid) throw new Error(`${e.team.id}/${m.key}: a relic without _uid`)
        original[k][r.slot] = r._uid
      }
    }
  const rosterChars = new Set([...memberOf.values()].map(x => x.m.character))
  const relicByUid = new Map(exp.relics.map(r => [r._uid, r]))
  const reason = new Map<string, PoolReason>()
  const vec = new Map<string, StatVec>()
  const items: Item[] = []
  let unreadable = 0
  for (const r of exp.relics) {
    const why = poolReason(r, { rosterChars, minLevel: o.minLevel ?? 0, unequippedOnly: o.unequippedOnly ?? false })
    if (!why) continue
    try {
      const p = parseRelic(exp.source, r as unknown as ScanRelic)
      vec.set(r._uid, statVec(p))
      items.push({ uid: r._uid, slot: r.slot, set: p.set })
      reason.set(r._uid, why)
    } catch {
      unreadable++
    }
  }
  for (const [k, slots] of Object.entries(original))
    for (const uid of Object.values(slots)) {
      if (!vec.has(uid)) throw new Error(`${k} wears relic ${uid}, which is not in the export or not readable`)
    }
  const relicOf = (uid: string): ScanRelic => {
    const r = relicByUid.get(uid)
    if (!r) throw new Error(`no relic ${uid}`)
    return r as unknown as ScanRelic
  }
  const units = new Map<string, KernelUnit>(
    [...memberOf].map(([k, { m }]) => [
      k,
      {
        characterId: kernel.characterId(m.character, m.abilityVersion),
        eidolon: m.eidolon,
        ex: m.affinitiveEidolon ? 1 : 0,
        lightConeId: m.lightCone.id,
        superimposition: m.lightCone.superimposition,
      },
    ]),
  )
  return {
    exp,
    source: exp.source,
    exportPath,
    kernel,
    notes,
    entries,
    memberOf,
    units,
    original,
    relicByUid,
    vec,
    items,
    reason,
    unreadable,
    lcCopies,
    relicOf,
    charName,
  }
}

/** Why these entries cannot be fielded together (a character twice, a light cone beyond the copies owned). */
export function conflictsOf(ctx: Ctx, idxs: number[]): string[] {
  return rosterConflicts(
    idxs.flatMap(i =>
      ctx.entries[i].team.members.map(m => ({
        team: ctx.entries[i].team.id,
        key: m.key,
        character: m.character,
        lightCone: m.lightCone.id,
      })),
    ),
    ctx.lcCopies,
    ctx.charName,
  )
}

export const keysOf = (ctx: Ctx, idx: number) => [...ctx.memberOf.keys()].filter(k => splitKey(k)[0] === idx)
export const subBuild = (b: Build, keys: string[]): Build => Object.fromEntries(keys.map(k => [k, { ...b[k] }]))

/** One entry's member relics in a build, for `evaluateTeams`. */
export function relicsFor(ctx: Ctx, b: Build, idx: number): Record<string, ScanRelic[]> {
  return Object.fromEntries(keysOf(ctx, idx).map(k => [splitKey(k)[1], Object.values(b[k]).map(ctx.relicOf)]))
}

/** Character-screen SPD of a member with these relics (Fribbels' basic stats, as predict.ts), cached. */
export function makeSpd(ctx: Ctx): (key: string, slots: Record<string, string>) => number {
  const cache = new Map<string, number>()
  return (key, slots) => {
    const uids = SLOTS.map(s => slots[s] ?? '')
    const ck = `${ctx.memberOf.get(key)!.m.character}|${ctx.units.get(key)!.lightConeId}|${uids.join(',')}`
    let v = cache.get(ck)
    if (v === undefined) {
      const panel = ctx.kernel.basicStats(ctx.units.get(key)!, {
        source: ctx.source,
        relics: uids.filter(Boolean).map(ctx.relicOf),
      } as never) as unknown as Record<string, number>
      v = panel.SPD
      cache.set(ck, v)
    }
    return v
  }
}

export interface Weights {
  weights: Record<string, StatVec>
  probes: number
  seconds: number
  zeroed: number
  /** Empty slots measured with a baseline piece in them (maintenance plan 2.3). */
  filled: Filled[]
}

/**
 * Sim-derived proxy weights for `keys`, from each key's entry at build `at` (whose evaluations are `base`, by entry index).
 * A member with an empty slot is measured again on the build with the search's baseline pieces in its team's empty slots
 * (maintenance plan 2.3, user 2026-12-26): an empty slot has no main stat to swap, so ERR on a Link Rope, Outgoing Healing
 * on a Body and element DMG on a Sphere would otherwise weigh 0 there (ledger 232: Bronya's Link Rope).
 */
export async function memberWeights(
  ctx: Ctx,
  pool: SimPool,
  counts: number[][],
  objective: Objective,
  keys: string[],
  at: Build,
  base: Map<number, TeamEval>,
  minRel = 0,
): Promise<Weights> {
  const t0 = performance.now()
  const idxs = [...new Set(keys.map(k => splitKey(k)[0]))]
  const all: Array<Record<string, ScanRelic[]>> = []
  const baseSum: number[] = []
  for (const i of idxs) {
    all[i] = relicsFor(ctx, at, i)
    baseSum[i] = base.get(i)!.sum
  }
  const measure = (ks: string[], rel: Array<Record<string, ScanRelic[]>>, sums: number[]) =>
    simWeights(
      ks.map(k => ({
        key: k,
        member: splitKey(k)[1],
        team: splitKey(k)[0],
        worn: rel[splitKey(k)[0]][splitKey(k)[1]],
        element: elementOf(ctx.units.get(k)!.characterId),
        unit: ctx.units.get(k)!,
      })),
      rel,
      sums,
      ctx.source,
      ctx.kernel,
      b => evaluateTeams(pool, counts, b, objective),
    )
  const first = await measure(keys, all, baseSum)
  const weights = first.weights
  let probes = first.probes
  const { build: filledAt, filled } = fillEmpty(ctx.items, at, keys, (k, u) => dot(weights[k] ?? {}, ctx.vec.get(u)!))
  if (filled.length) {
    const again = [...new Set(filled.map(f => f.key))]
    const tIdx = [...new Set(again.map(k => splitKey(k)[0]))]
    const allF: Array<Record<string, ScanRelic[]>> = []
    for (const i of tIdx) allF[i] = relicsFor(ctx, filledAt, i)
    const evs = await evaluateTeams(
      pool,
      counts,
      tIdx.map(i => ({ team: i, relics: allF[i] })),
      objective,
    )
    tIdx.forEach((i, j) => {
      if (evs[j].error) throw new Error(`the build with baseline pieces in the empty slots cannot be run: ${evs[j].error}`)
      baseSum[i] = evs[j].sum
    })
    const second = await measure(again, allF, baseSum)
    for (const k of again) weights[k] = second.weights[k]
    probes += second.probes + tIdx.length
  }
  // Noise floor (coordinator's SPD investigation, 2026-12-05): a finite-difference weight on a step-function objective
  // has noise of ~1-1.5% per bump; substat weights below `minRel` of the base per mid roll are treated as zero.
  let zeroed = 0
  if (minRel > 0)
    for (const k of keys) {
      const w = weights[k],
        b = Math.abs(baseSum[splitKey(k)[0]])
      for (const [sub, stat] of Object.entries(SUB_TO_STAT)) {
        if (['ATK', 'HP', 'DEF'].includes(sub) || w[stat] === undefined) continue
        if (Math.abs(w[stat] * (SUB_VALUES[sub][0] + SUB_VALUES[sub][1])) / b < minRel) {
          w[stat] = 0
          if (stat.endsWith('%')) w[stat.slice(0, -1)] = 0
          zeroed++
        }
      }
    }
  return { weights, probes, seconds: (performance.now() - t0) / 1000, zeroed, filled }
}

/** One line per member: the objective's change per mid roll (per 1% for main-only stats), relative to |base|. */
export function weightLines(w: Weights, keys: string[], base: (k: string) => number, label: (k: string) => string): string[] {
  return keys.map(k => {
    const ww = w.weights[k],
      b = Math.abs(base(k))
    const shown = Object.entries(SUB_TO_STAT)
      .filter(([sub]) => !['ATK', 'HP', 'DEF'].includes(sub))
      .map(([sub, stat]) => [stat, ((ww[stat] ?? 0) * (SUB_VALUES[sub][0] + SUB_VALUES[sub][1])) / b] as const)
    const main = Object.keys(ww)
      .filter(s => /Energy|Healing|DMG Boost/.test(s))
      .map(s => [s, ww[s] / b] as const)
    return `${label(k).padEnd(18)} ${
      [...shown, ...main]
        .filter(([, v]) => Math.abs(v) >= 5e-5)
        .sort((a, c) => c[1] - a[1])
        .map(
          ([s, v]) =>
            `${s.replace('Energy Regeneration Rate', 'ERR').replace('Outgoing Healing Boost', 'OHB').replace(' DMG Boost', '%')} ${pct(v)}`,
        )
        .join(', ') || '(nothing moves the score)'
    }`
  })
}

export function setPlansOf(
  ctx: Ctx,
  keys: string[],
  maxPlans: number,
  log?: (l: string) => void,
  label: (k: string) => string = k => k,
): Record<string, SetPlan[]> {
  const out: Record<string, SetPlan[]> = {}
  for (const k of keys) {
    const { plans, skipped } = setPlansFor(ctx.units.get(k)!.characterId, maxPlans, maxPlans)
    out[k] = plans
    if (skipped.length && log) log(`${label(k)}: Fribbels-recommended sets with no NouSR module (not tried): ${skipped.join(', ')}`)
  }
  return out
}

export interface SearchOpts {
  keys: string[]
  start: Build
  weights: Record<string, StatVec>
  setPlans: Record<string, SetPlan[]>
  /** search.ts `SearchInput.evaluate`. */
  evaluate: (builds: Build[]) => Promise<import('./search').Evaluation[]>
  budget: number
  /** Phase B budget (no SPD floor, from phase A's result); 0 = skip. Used only with `spdFloor`. */
  freeBudget: number
  /** Each optimized member's SPD may not drop below this (phase A). Undefined = no floor (one phase). */
  spdFloor?: Record<string, number>
  spd: (key: string, slots: Record<string, string>) => number
  /** After phase A (and B), put back changes whose loss keep accepts (search.ts pruneNoOps). */
  prune?: { original: Build; keep: (cand: Evaluation, ref: Evaluation, b: Build) => boolean }
  perSlot: { sameSet: number; otherSet: number }
  requireProxyGain: boolean
  /** Accept a move only above this relative gain (search.ts `minGain`). */
  minGain?: number
  /** search.ts `beats`: the chance search's decision rule. */
  beats?: (cand: Evaluation, cur: Evaluation) => boolean
  /** Relics the search may not use (banked.ts: a banked MoC node's pieces). None of them may be in `start`. */
  exclude?: Set<string>
  /** Members held as they are (in `start`, never changed; their pieces are never taken): a banked team in a joint search. */
  frozen?: Set<string>
  log?: (l: string) => void
}

export interface TwoPhase {
  /** Phase A (with the SPD floor) or the only phase, after pruning no-op changes (`pruneNoOps`). */
  safe: SearchResult
  /** Phase A as the search left it (before pruning). */
  first: SearchResult
  /** Slots put back to the account's piece by the prune. */
  pruned?: Array<{ member: string; slot: string; from: string; to: string }>
  /** Phase B: from `safe.best` without the floor; its moves are the SPD-lowering ones (and what they enable). */
  free?: SearchResult
}

/** The search, in two phases when an SPD floor is given (stage-sim-spec / the caller: SPD-lowering moves are reported apart). */
export async function searchTwoPhase(ctx: Ctx, o: SearchOpts): Promise<TwoPhase> {
  const proxy = (member: string, uid: string) => dot(o.weights[member], ctx.vec.get(uid)!)
  const members = o.frozen ? o.keys.filter(k => !o.frozen!.has(k)) : o.keys
  const items = o.exclude?.size ? ctx.items.filter(it => !o.exclude!.has(it.uid)) : ctx.items
  const common = {
    members,
    items,
    proxy,
    perSlot: o.perSlot,
    requireProxyGain: o.requireProxyGain,
    setPlans: o.setPlans,
    evaluate: o.evaluate,
    log: o.log,
    ...(o.minGain !== undefined && { minGain: o.minGain }),
    ...(o.beats && { beats: o.beats }),
  }
  const floor = o.spdFloor
  const order = spdOrderPairs(ctx, o.keys)
  // Hard constraints in both phases: turn-order rules (e.g. Archer slower than Sparkle).
  const hard = (b: Build) => order.every(([slow, fast]) => o.spd(slow, b[slow]) < o.spd(fast, b[fast]))
  const accept = (b: Build) => hard(b) && (!floor || o.keys.every(k => floor[k] === undefined || o.spd(k, b[k]) >= floor[k] - 1e-9))
  const first = await search({ ...common, start: o.start, maxEvaluations: o.budget, accept })
  let safe = first
  let pruned: TwoPhase['pruned']
  if (o.prune) {
    const p = await pruneNoOps({
      keys: members,
      build: first.best,
      original: o.prune.original,
      evaluate: o.evaluate,
      keep: o.prune.keep,
      accept,
    })
    if (p.reverted.length) {
      const [e] = await o.evaluate([p.build])
      safe = { ...first, best: p.build, final: e }
    }
    pruned = p.reverted
  }
  if (!floor || o.freeBudget <= 0) return { safe, first, pruned }
  o.log?.('phase B (no SPD floor):')
  let free = await search({ ...common, start: safe.best, maxEvaluations: o.freeBudget, accept: hard })
  if (o.prune) {
    // Phase B's no-op changes go back to the phase A pieces.
    const p = await pruneNoOps({
      keys: members,
      build: free.best,
      original: safe.best,
      evaluate: o.evaluate,
      keep: o.prune.keep,
      accept: hard,
    })
    if (p.reverted.length) {
      const [e] = await o.evaluate([p.build])
      free = { ...free, best: p.build, final: e }
    }
  }
  return { safe, first, pruned, free }
}

/** Slot changes from one build to another, with each changed member's SPD before/after (phase B report). */
export function printDiff(
  keys: string[],
  from: Build,
  to: Build,
  label: (k: string) => string,
  spd: (k: string, s: Record<string, string>) => number,
  print = console.log,
): number {
  let n = 0
  for (const k of keys) {
    const ch = SLOTS.filter(s => from[k][s] !== to[k][s])
    if (!ch.length) continue
    n++
    const a = spd(k, from[k]),
      b = spd(k, to[k])
    print(`  ${label(k)}: ${ch.map(s => `${s} ${from[k][s]}→${to[k][s]}`).join('; ')}   [SPD ${a.toFixed(2)} → ${b.toFixed(2)}]`)
  }
  if (!n) print('  (none)')
  return n
}

/**
 * Turn-order rules the search must keep (coordinator's SPD investigation, 2026-12-05): [slower character, faster character].
 * Archer (1015) below Sparkle (1306): her Skill advances him 50% every time, so his own SPD is irrelevant below her
 * cadence and catastrophic above it (his turn comes before hers: Skills without her buff; node 2 clear 302 -> 451 AV at
 * Archer 152 / Sparkle 134). We keep Archer's character-screen SPD strictly below Sparkle's — conservative (the measured
 * edge was ~149 with Sparkle at 134), and re-checked on every build since Sparkle's SPD moves too.
 */
export const SPD_ORDER: Array<[string, string]> = [['1015', '1306']]

/** The SPD_ORDER pairs among `keys`, within one entry (team). */
export function spdOrderPairs(ctx: Ctx, keys: string[]): Array<[string, string]> {
  const out: Array<[string, string]> = []
  for (const [slowId, fastId] of SPD_ORDER) {
    for (const slow of keys) {
      if (ctx.memberOf.get(slow)!.m.character !== slowId) continue
      const fast = [...ctx.memberOf.keys()].find(k => splitKey(k)[0] === splitKey(slow)[0] && ctx.memberOf.get(k)!.m.character === fastId)
      if (fast && keys.includes(fast)) out.push([slow, fast])
    }
  }
  return out
}

// ---------------------------------------------------------------------------------------------------------------- report

// Character-screen formatting, as framework/relics/predict.ts does it (ledger P1–P4: the game truncates).
const pctRow = (v: number) => `${(Math.floor(1000 * v + 1e-3) / 10).toFixed(1)}%  (exact ${(100 * v).toFixed(3)})`
export const PANEL_ROWS: Array<[string, string, (v: number) => string]> = [
  ['HP', 'HP', v => String(Math.floor(v))],
  ['ATK', 'ATK', v => String(Math.floor(v))],
  ['DEF', 'DEF', v => String(Math.floor(v))],
  ['SPD', 'SPD', v => `${Math.floor(v)}  (exact ${v.toFixed(2)})`],
  ['CR', 'CRIT Rate', pctRow],
  ['CD', 'CRIT DMG', pctRow],
  ['BE', 'Break Effect', pctRow],
  ['EHR', 'Effect Hit Rate', pctRow],
  ['RES', 'Effect RES', pctRow],
  ['ERR', 'Energy Regen', pctRow],
  ['OHB', 'Outgoing Healing', pctRow],
  ['elation', 'Elation', pctRow],
]

export interface Prediction {
  member: string
  character: string
  equip: string[]
  now: Record<string, number>
  after: Record<string, number>
}

/**
 * Prints the recommended relics of `keys` (from -> to) and the predicted character-screen stats of each changed member;
 * returns the predictions and appends flags (unlevelled relics, SPD drops, loadout notes, characters in two teams.json teams).
 */
export function printBuilds(
  ctx: Ctx,
  keys: string[],
  from: Build,
  to: Build,
  label: (k: string) => string,
  flags: string[],
  print = console.log,
): Prediction[] {
  const fmtSubs = (r: ExportRelic) =>
    r.substats
      .map(
        s =>
          `${(SUB_TO_STAT[s.key] ?? s.key).replace('CRIT Rate', 'CR').replace('CRIT DMG', 'CD').replace('Break Effect', 'BE').replace('Effect Hit Rate', 'EHR').replace('Effect RES', 'RES')} ${s.value.toFixed(1)}`,
      )
      .join(', ')
  const where = (uid: string): string => {
    const h = holderOf(from, uid)
    if (h) return `from ${label(h.member)}`
    const loc = ctx.relicByUid.get(uid)!.location
    return loc ? `worn by ${ctx.charName(loc)} now` : 'unequipped'
  }
  const changed = keys.filter(k => SLOTS.some(s => from[k][s] !== to[k][s]))
  print('Recommended relics (* = changed from the account now):')
  for (const k of keys) {
    const m = ctx.memberOf.get(k)!.m
    print(`  ${label(k)} (${ctx.charName(m.character)})${changed.includes(k) ? '' : ' — unchanged'}`)
    if (!changed.includes(k)) continue
    for (const s of SLOTS) {
      const uid = to[k][s]
      const r = ctx.relicByUid.get(uid)
      // A slot the account leaves empty (Bronya has no Link Rope) and the build keeps empty.
      if (!r) {
        print(`    ${uid !== from[k][s] ? '*' : ' '} ${s.padEnd(13)} ${'-'.padStart(6)}  (empty)`)
        continue
      }
      const p = parseRelic(ctx.source, r as unknown as ScanRelic)
      const isNew = uid !== from[k][s]
      print(
        `    ${isNew ? '*' : ' '} ${s.padEnd(13)} ${uid.padStart(6)}  ${p.set} · ${p.main.stat} ${p.main.value.toFixed(1)} · +${r.level} · ${fmtSubs(r)}${isNew ? `   (${where(uid)})` : ''}`,
      )
      if (isNew && r.level < 15)
        flags.push(`${label(k)} ${s}: relic ${uid} is +${r.level} (priced as it is now; levelling it would add more)`)
    }
  }
  print('Predicted character-screen stats after equipping (falsifiable; same pipeline as framework/relics/predict.ts):')
  if (!changed.length) print('  (nothing changes)')
  const teamsJson = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../teams.json'), 'utf8')) as {
    teams: Array<{ id: string; members: string[] }>
  }
  const predictions: Prediction[] = []
  for (const k of changed) {
    const m = ctx.memberOf.get(k)!.m
    const o = makeOracle(ctx.exp, m.character, [])
    // An empty slot has no relic: the panel takes the pieces there are ("six or fewer", relics/oracle.ts).
    const worn = (b: Build) => SLOTS.map(s => ctx.relicByUid.get(b[k][s])).filter((r): r is ExportRelic => r !== undefined)
    const now = o.panel(worn(from)),
      aft = o.panel(worn(to))
    const equip = SLOTS.filter(s => from[k][s] !== to[k][s]).map(s => to[k][s])
    predictions.push({ member: label(k), character: ctx.charName(m.character), equip, now, after: aft })
    print(`  ${ctx.charName(m.character)} — re-run: node ../relics/dist/predict.js --char "${m.character}" --equip ${equip.join(',')}`)
    for (const [key, lab, f] of PANEL_ROWS) {
      const a = f(now[key] ?? 0),
        b = f(aft[key] ?? 0)
      if (a !== b || key === 'SPD') print(`    ${lab.padEnd(16)} ${a.padStart(26)}  →  ${b}`)
    }
    if (aft.SPD < now.SPD - 1e-6) flags.push(`${label(k)}: SPD drops ${now.SPD.toFixed(2)} → ${aft.SPD.toFixed(2)}`)
    const inTeams = teamsJson.teams.filter(t => t.members.some(n => normName(n) === normName(ctx.charName(m.character)))).map(t => t.id)
    if (inTeams.length > 1)
      flags.push(
        `${ctx.charName(m.character)} is in teams.json teams ${inTeams.join(' and ')}: with loadouts each team can keep its own build, but those teams cannot share one endgame roster as they stand`,
      )
    const moved = SLOTS.map(s => to[k][s]).filter(u => !holderOf(from, u) && ctx.reason.get(u) === 'loadout')
    if (moved.length)
      flags.push(
        `${label(k)}: uses relic(s) ${moved.join(', ')} now worn outside the roster — fine with loadouts, but those characters lose them in any roster that fields both`,
      )
  }
  return predictions
}

/**
 * Prints moves with their gains, replaying them from `start` to show each touched member's character-screen SPD change.
 * `extra(m)` may add a note per move (e.g. the clear AV before/after).
 */
export function printMoves(
  moves: Move[],
  start: Build,
  label: (k: string) => string,
  spd: (k: string, s: Record<string, string>) => number,
  extra: (m: Move) => string = () => '',
  print = console.log,
): void {
  if (!moves.length) {
    print('  (none)')
    return
  }
  const cur: Build = Object.fromEntries(Object.entries(start).map(([k, v]) => [k, { ...v }]))
  for (const m of moves) {
    const touched = [...new Set(m.changes.map(c => c.member))]
    const before = Object.fromEntries(touched.map(k => [k, spd(k, cur[k])]))
    for (const c of m.changes) {
      if (c.to) cur[c.member][c.slot] = c.to
      else delete cur[c.member][c.slot]
    }
    const spdNote = touched
      .map(k => {
        const a = before[k],
          b = spd(k, cur[k])
        return Math.abs(a - b) > 1e-6 ? `${label(k)} SPD ${a.toFixed(1)}→${b.toFixed(1)}` : ''
      })
      .filter(Boolean)
      .join(', ')
    print(`  ${pct(m.gain).padStart(7)}  ${label(m.member)}: ${m.description}${m.gain < NOISE ? '   [below 0.5%]' : ''}${extra(m)}`)
    print(
      `           ${m.changes.map(c => `${label(c.member)} ${c.slot} ${c.from || '-'}→${c.to || '-'}`).join('; ')}${spdNote ? `   [${spdNote}]` : ''}`,
    )
  }
}
