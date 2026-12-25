/**
 * The search (stage-sim-spec.md, "Optimizer"): coordinate descent over (member, slot) plus set-changing moves, with an
 * outside judge (the team sim) scoring whole team builds. Nothing here knows about NouSR or Fribbels: the caller gives
 * the pool, a cheap per-member proxy for pre-ranking candidates, and `evaluate`. That keeps it testable with a synthetic
 * inventory (search.test.ts) and deterministic: candidates are ordered by (proxy desc, uid asc), coordinates are visited
 * in a fixed order, and a move is taken only when it is strictly better than the current build (first one wins ties).
 */

import type { ClearInfo } from './objective'

export const SLOTS = ['Head', 'Hands', 'Body', 'Feet', 'Planar Sphere', 'Link Rope'] as const
export const RELIC_SLOTS = ['Head', 'Hands', 'Body', 'Feet'] as const
export const PLANAR_SLOTS = ['Planar Sphere', 'Link Rope'] as const

export interface Item {
  uid: string
  slot: string
  /** Set name. */
  set: string
}

/** member key -> slot -> relic uid. Holds every member of the team (optimized or not). */
export type Build = Record<string, Record<string, string>>

export interface Evaluation {
  /** The objective (higher is better). */
  score: number
  /** The objective per enemy count (or per stage), for the report. */
  parts: number[]
  /** Downed allies summed over the runs. A move may not increase it. */
  downed: number
  /** Set when the build cannot be run (e.g. a 2-piece of a set the sim has no module for). */
  error?: string
  /** Per part, the stage run's clear as NouSR reports it (objective.ts `ClearInfo`; for the prune rule's cycle test). */
  stages?: Array<ClearInfo | undefined>
  /** Node x seed attempt values (attempts.ts), for a `beats` rule. */
  values?: number[][]
}

/** A set-changing move: 4-piece relic set, 2+2 relic sets, or a 2-piece planar set. */
export type SetPlan = { kind: 'relic4'; sets: [string] } | { kind: 'relic22'; sets: [string, string] } | { kind: 'planar'; sets: [string] }

export interface Change {
  member: string
  slot: string
  from: string
  to: string
}

export interface Move {
  member: string
  kind: 'slot' | 'set'
  description: string
  changes: Change[]
  before: Evaluation
  after: Evaluation
  /** after.score / before.score - 1 */
  gain: number
}

export interface SearchInput {
  /** Members whose relics may change, in the order they are visited. */
  members: string[]
  start: Build
  /** The pool, including every relic in `start`. */
  items: Item[]
  /** Cheap pre-ranking score of one relic for one member (higher = better). */
  proxy: (member: string, uid: string) => number
  /** Candidates per (member, slot): best `sameSet` of the current piece's set and best `otherSet` of any other set. */
  perSlot?: { sameSet: number; otherSet: number }
  /** Only try a slot candidate whose proxy beats the current piece's (default true). */
  requireProxyGain?: boolean
  setPlans?: Record<string, SetPlan[]>
  /** Scores builds; must return one evaluation per build, in order. */
  evaluate: (builds: Build[]) => Promise<Evaluation[]>
  /** Most builds to evaluate, the start included. */
  maxEvaluations: number
  /** Accept a move only when its gain is above this (relative, default 0). */
  minGain?: number
  /**
   * When set, a candidate qualifies when it beats the current build by this rule instead of by score x (1 + minGain) (the chance
   * search: attempts.ts `decide` on the evaluations' `values`, maintenance plan 2.1); among those that qualify the highest score wins.
   */
  beats?: (cand: Evaluation, cur: Evaluation) => boolean
  /**
   * A hard constraint checked before a candidate is evaluated (no sim spent on it): false = never try this build.
   * Used for "no character's SPD may drop" (optimize.ts --spd-floor).
   */
  accept?: (build: Build) => boolean
  log?: (line: string) => void
}

export interface SearchResult {
  start: Evaluation
  best: Build
  final: Evaluation
  moves: Move[]
  /** Builds evaluated (cache hits not counted). */
  evaluations: number
  /**
   * Empty slots of the start build given a baseline piece before the search: the best free piece by proxy (user 2026-12-25).
   * `start` is evaluated with them on.
   */
  filled: Change[]
  passes: number
  stoppedBy: 'converged' | 'budget'
}

export const buildKey = (b: Build): string =>
  Object.keys(b)
    .sort()
    .map(m => `${m}:${SLOTS.map(s => b[m][s] ?? '-').join(',')}`)
    .join('|')

const clone = (b: Build): Build => Object.fromEntries(Object.entries(b).map(([m, s]) => [m, { ...s }]))

export function holderOf(b: Build, uid: string): { member: string; slot: string } | undefined {
  for (const [member, slots] of Object.entries(b)) for (const [slot, u] of Object.entries(slots)) if (u === uid) return { member, slot }
  return undefined
}

export interface Filled {
  key: string
  slot: string
  uid: string
}

/**
 * Empty slots of `keys` in `at` given a baseline piece (maintenance plan 2.3: the proxy weights are measured on this build): per
 * member and slot in order, the best piece by `proxy` that nobody in the build wears, ties by uid, as the search's own baseline.
 */
export function fillEmpty(
  items: Item[],
  at: Build,
  keys: string[],
  proxy: (key: string, uid: string) => number,
): { build: Build; filled: Filled[] } {
  const build = clone(at)
  const filled: Filled[] = []
  for (const key of keys) {
    for (const slot of SLOTS) {
      if (!build[key] || build[key][slot] !== undefined) continue
      let best: { uid: string; v: number } | undefined
      for (const it of items) {
        if (it.slot !== slot || holderOf(build, it.uid)) continue
        const v = proxy(key, it.uid)
        if (!best || v > best.v || (v === best.v && it.uid < best.uid)) best = { uid: it.uid, v }
      }
      if (!best) continue
      build[key][slot] = best.uid
      filled.push({ key, slot, uid: best.uid })
    }
  }
  return { build, filled }
}

/**
 * Puts `uid` on `member` in `slot`. If another member wears it, that member gets `member`'s previous piece (a swap), so a
 * relic is never on two characters.
 */
export function assign(b: Build, member: string, slot: string, uid: string): { build: Build; changes: Change[] } {
  const out = clone(b)
  const prev = out[member][slot]
  if (prev === uid) return { build: out, changes: [] }
  const changes: Change[] = [{ member, slot, from: prev ?? '', to: uid }]
  const h = holderOf(out, uid)
  if (h && h.member !== member) {
    if (h.slot !== slot) throw new Error(`relic ${uid} is in ${h.slot}, asked for ${slot}`)
    if (prev === undefined) delete out[h.member][slot]
    else out[h.member][slot] = prev
    changes.push({ member: h.member, slot, from: uid, to: prev ?? '' })
  }
  out[member][slot] = uid
  return { build: out, changes }
}

interface Candidate {
  build: Build
  changes: Change[]
  kind: 'slot' | 'set'
  description: string
}

export async function search(input: SearchInput): Promise<SearchResult> {
  const log = input.log ?? (() => {})
  const per = input.perSlot ?? { sameSet: 3, otherSet: 2 }
  const requireGain = input.requireProxyGain ?? true
  const minGain = input.minGain ?? 0
  const items = new Map(input.items.map(i => [i.uid, i]))
  const optimized = new Set(input.members)
  for (const m of input.members) if (!input.start[m]) throw new Error(`member "${m}" is not in the start build`)
  for (const slots of Object.values(input.start)) {
    for (const uid of Object.values(slots)) if (!items.has(uid)) throw new Error(`relic ${uid} of the start build is not in the pool`)
  }
  // Relics worn by members that are not optimized stay where they are.
  const locked = new Set<string>()
  for (const [m, slots] of Object.entries(input.start)) if (!optimized.has(m)) for (const u of Object.values(slots)) locked.add(u)
  const bySlot = new Map<string, Item[]>()
  for (const i of input.items) if (!locked.has(i.uid)) (bySlot.get(i.slot) ?? bySlot.set(i.slot, []).get(i.slot)!).push(i)

  // Proxy-ranked lists per (member, slot), computed once (the proxy does not depend on the build).
  const ranked = new Map<string, Item[]>()
  const rankedFor = (member: string, slot: string): Item[] => {
    const k = `${member}\u0000${slot}`
    let r = ranked.get(k)
    if (!r) {
      const score = new Map((bySlot.get(slot) ?? []).map(i => [i.uid, input.proxy(member, i.uid)]))
      r = [...(bySlot.get(slot) ?? [])].sort(
        (a, b) => score.get(b.uid)! - score.get(a.uid)! || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0),
      )
      ranked.set(k, r)
    }
    return r
  }

  const cache = new Map<string, Evaluation>()
  let evaluations = 0
  let outOfBudget = false
  /** Evaluates what is not cached yet, within the budget. Returns undefined for builds the budget did not reach. */
  async function evalAll(builds: Build[]): Promise<(Evaluation | undefined)[]> {
    const keys = builds.map(buildKey)
    const todo: number[] = []
    const seen = new Set<string>()
    for (let i = 0; i < builds.length; i++) {
      if (cache.has(keys[i]) || seen.has(keys[i])) continue
      if (evaluations + todo.length >= input.maxEvaluations) {
        outOfBudget = true
        break
      }
      seen.add(keys[i])
      todo.push(i)
    }
    if (todo.length) {
      const res = await input.evaluate(todo.map(i => builds[i]))
      if (res.length !== todo.length) throw new Error(`evaluate returned ${res.length} results for ${todo.length} builds`)
      todo.forEach((i, j) => cache.set(keys[i], res[j]))
      evaluations += todo.length
    }
    return keys.map(k => cache.get(k))
  }

  let cur = clone(input.start)
  // An empty slot (the character wears no piece there) gets a baseline: the best free piece by proxy that the constraint
  // accepts (user 2026-12-25: "you can just put any old piece and use it as a baseline"). Without one, every candidate there
  // ranked as another set's and only the top --other-set were tried (ledger 232: Bronya's Link Rope); with one, the slot is
  // searched like any other.
  const filled: Change[] = []
  for (const member of input.members) {
    for (const slot of SLOTS) {
      if (cur[member][slot] !== undefined) continue
      for (const i of rankedFor(member, slot)) {
        if (holderOf(cur, i.uid)) continue // a teammate's piece would only move the empty slot
        const { build, changes } = assign(cur, member, slot, i.uid)
        if (input.accept && !input.accept(build)) continue
        cur = build
        filled.push(...changes)
        log(`  ${member} ${slot} is empty: baseline ${i.uid} (${i.set}), the best free piece by proxy`)
        break
      }
    }
  }
  const [startEval] = await evalAll([cur])
  if (!startEval) throw new Error('budget too small to evaluate the start build')
  if (startEval.error) throw new Error(`the start build cannot be run: ${startEval.error}`)
  let curEval = startEval
  const moves: Move[] = []
  log(`start: ${fmt(curEval.score)}`)

  const slotCandidates = (member: string, slot: string): Candidate[] => {
    const curUid = cur[member][slot]
    const curItem = curUid === undefined ? undefined : items.get(curUid)
    const floor = curUid === undefined ? -Infinity : input.proxy(member, curUid)
    const same: Candidate[] = [],
      other: Candidate[] = []
    for (const i of rankedFor(member, slot)) {
      if (i.uid === curUid) continue
      if (requireGain && !(input.proxy(member, i.uid) > floor)) break
      const isSame = !!curItem && i.set === curItem.set
      if (isSame ? same.length >= per.sameSet : other.length >= per.otherSet) continue
      const { build, changes } = assign(cur, member, slot, i.uid)
      // A constrained-out piece does not use up a candidate place: the next one by proxy is tried instead.
      if (input.accept && !input.accept(build)) continue
      ;(isSame ? same : other).push({
        build,
        changes,
        kind: 'slot' as const,
        description: `${slot}: ${curUid ?? '(empty)'} -> ${i.uid} (${i.set})`,
      })
      if (same.length >= per.sameSet && other.length >= per.otherSet) break
    }
    return [...same, ...other]
  }

  /**
   * Set moves. Each plan is tried twice: with the best pieces by proxy, and with the best pieces nobody else in the
   * build wears (taking a teammate's piece swaps theirs away, which can sink an otherwise good set move).
   */
  const setCandidates = (member: string): Candidate[] => {
    const out: Candidate[] = []
    const seen = new Set<string>()
    for (const freeOnly of [false, true]) {
      const best = (slot: string, set: string) =>
        rankedFor(member, slot).find(i => {
          if (i.set !== set) return false
          if (!freeOnly) return true
          const h = holderOf(cur, i.uid)
          return !h || h.member === member
        })
      for (const plan of input.setPlans?.[member] ?? []) {
        let picks: Array<[string, Item]> | undefined
        if (plan.kind === 'planar' || plan.kind === 'relic4') {
          const slots = plan.kind === 'planar' ? PLANAR_SLOTS : RELIC_SLOTS
          const p = slots.map(s => [s, best(s, plan.sets[0])] as [string, Item | undefined])
          if (p.every(([, i]) => i)) picks = p as Array<[string, Item]>
        } else {
          const [a, b] = plan.sets
          let bestSum = -Infinity
          for (let x = 0; x < 4; x++)
            for (let y = x + 1; y < 4; y++) {
              const p = RELIC_SLOTS.map((s, k) => [s, best(s, k === x || k === y ? a : b)] as [string, Item | undefined])
              if (!p.every(([, i]) => i)) continue
              const sum = p.reduce((t, [, i]) => t + input.proxy(member, i!.uid), 0)
              if (sum > bestSum) {
                bestSum = sum
                picks = p as Array<[string, Item]>
              }
            }
        }
        if (!picks) continue
        let build = cur
        const changes: Change[] = []
        for (const [slot, i] of picks) {
          const r = assign(build, member, slot, i.uid)
          build = r.build
          changes.push(...r.changes)
        }
        const key = buildKey(build)
        if (!changes.length || seen.has(key)) continue
        seen.add(key)
        out.push({
          build,
          changes,
          kind: 'set',
          description: `${plan.kind === 'relic22' ? '2+2' : plan.kind === 'relic4' ? '4-pc' : 'planar'} ${plan.sets.join(' + ')}${freeOnly ? ' (unworn pieces)' : ''}`,
        })
      }
    }
    return out
  }

  let passes = 0
  for (;;) {
    passes++
    let improved = false
    for (const member of input.members) {
      for (const coord of [...SLOTS, 'sets'] as const) {
        const all = coord === 'sets' ? setCandidates(member) : slotCandidates(member, coord)
        const cands = input.accept ? all.filter(c => input.accept!(c.build)) : all
        if (!cands.length) continue
        const res = await evalAll(cands.map(c => c.build))
        let pick = -1
        for (let i = 0; i < cands.length; i++) {
          const e = res[i]
          if (!e || e.error || e.downed > curEval.downed) continue
          if (input.beats) {
            if (input.beats(e, curEval) && (pick < 0 || e.score > res[pick]!.score)) pick = i
            continue
          }
          const ref = pick < 0 ? curEval.score * (1 + minGain) : res[pick]!.score
          if (e.score > ref) pick = i
        }
        if (pick >= 0) {
          const c = cands[pick],
            after = res[pick]!
          const move: Move = {
            member,
            kind: c.kind,
            description: c.description,
            changes: c.changes,
            before: curEval,
            after,
            gain: input.beats ? (after.score - curEval.score) / Math.abs(curEval.score) : after.score / curEval.score - 1,
          }
          moves.push(move)
          log(`  + ${member} ${c.description}: ${fmt(curEval.score)} -> ${fmt(after.score)} (${(100 * move.gain).toFixed(2)}%)`)
          cur = c.build
          curEval = after
          improved = true
        }
        if (outOfBudget) return { start: startEval, best: cur, final: curEval, moves, evaluations, filled, passes, stoppedBy: 'budget' }
      }
    }
    log(`pass ${passes} done: ${fmt(curEval.score)}, ${evaluations} builds evaluated`)
    if (!improved) return { start: startEval, best: cur, final: curEval, moves, evaluations, filled, passes, stoppedBy: 'converged' }
  }
}

export interface PruneInput {
  /** Members whose changes may be put back (a piece held by a member outside `keys` is never taken). */
  keys: string[]
  build: Build
  /** What "put back" means: the account's pieces. */
  original: Build
  evaluate: (builds: Build[]) => Promise<Evaluation[]>
  /** Whether a put-back build is good enough, compared with the search's result `ref` (not the last step: no drift). */
  keep: (cand: Evaluation, ref: Evaluation, build: Build) => boolean
  /** A hard constraint (e.g. the SPD floor / turn order). */
  accept?: (b: Build) => boolean
  maxPasses?: number
}

/**
 * Drops relic changes that buy (almost) nothing: the clear AV is a step function, so the search also takes moves that only
 * move the overkill tie-break, and small gains are within model noise. Each changed slot, in member/slot order, goes back to
 * the account's piece (a swap when another member in `keys` holds it); kept when it passes `accept`, adds no downed ally and
 * `keep(new, ref)` holds. Passes repeat until nothing changes (at most `maxPasses`). One sim per try. Deterministic.
 */
export async function pruneNoOps(p: PruneInput): Promise<{ build: Build; reverted: Change[] }> {
  let cur: Build = clone(p.build)
  const [ref] = await p.evaluate([cur])
  let curEval = ref
  const keys = new Set(p.keys)
  const reverted: Change[] = []
  for (let pass = 0; pass < (p.maxPasses ?? 3); pass++) {
    let changed = false
    for (const k of p.keys)
      for (const s of SLOTS) {
        const orig = p.original[k]?.[s],
          now = cur[k]?.[s]
        if (!orig || orig === now) continue
        const h = holderOf(cur, orig)
        if (h && (!keys.has(h.member) || h.slot !== s)) continue
        const { build: cand, changes } = assign(cur, k, s, orig)
        if (p.accept && !p.accept(cand)) continue
        const [e] = await p.evaluate([cand])
        if (e.error || e.downed > curEval.downed || !p.keep(e, ref, cand)) continue
        reverted.push(...changes)
        cur = cand
        curEval = e
        changed = true
      }
    if (!changed) break
  }
  return { build: cur, reverted }
}

const fmt = (x: number) => (Math.abs(x) < 1000 ? x.toFixed(5) : Math.round(x).toLocaleString('en-US'))
