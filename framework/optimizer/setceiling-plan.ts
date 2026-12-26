/**
 * Pure parts of the set-ceiling analysis (setceiling.ts, `--set-ceiling`); tests: setceiling-plan.test.ts.
 *
 * - Options (what a character's pieces are relabelled to): a relic 4-piece (Head / Hands / Body / Feet), a planar 2-piece
 *   (Planar Sphere + Link Rope), a relic 2-piece probe (Head + Hands, one filler set each on Body / Feet: no other bonus) and a
 *   relic 2+2 (Head + Hands one set, Body + Feet another). Set bonuses do not depend on the slot, so a relabel keeps the exact
 *   stats and changes only the bonus (value-rules.ts `relabelSet`).
 * - "No bonus": the same pieces relabelled to sets with one piece each (no bonus of that kind at all), the reference that tells a
 *   set's own bonus from the loss of the current one (a gain that "no bonus" matches is step noise or a bonus that hurts).
 * - Owned lens: per option, the account's own pieces of the target set (any main stat; the best by the sim-derived proxy), not
 *   worn by another member of the same mode's roster (loadouts: a relic is exclusive inside one mode's roster only).
 * - Cost: expected drops until every slot to farm has a drop of the target set that is "at least as good" (probability q per drop
 *   of that set and slot over its main stats, estimated by the caller); drops of one domain are one stream, so the
 *   slots of one domain form a coupon-collector problem with unequal probabilities, solved exactly by inclusion-exclusion.
 * - Verdict: keep, re-equip an owned set, or farm a set (paired noise rule on the per-scale deltas: value-rules.ts `passes`).
 */
import { gainPasses } from './value-rules.ts'
import type { Domain } from '../relics/drops.ts'

export const RELIC4 = ['Head', 'Hands', 'Body', 'Feet'] as const
export const PLANAR2 = ['Planar Sphere', 'Link Rope'] as const

export interface SetRef {
  id: string
  name: string
}
export type OptionKind = 'relic' | 'planar'
/** A relabel option: per slot, the set its piece becomes. `bonus` = the sets whose bonus it makes (for labels and costs). */
export interface SetOption {
  kind: OptionKind
  label: string
  slots: Record<string, SetRef>
  bonus: SetRef[]
  probe?: boolean
  current?: boolean
  none?: boolean
}

// ------------------------------------------------------------------------------------------------------------- the sets

/**
 * The sets the sim can run (NouSR's equipment registry: a set with no module stops a scenario, equipment.ts `resolveEquipment`),
 * per kind, named as the game names them (domains.json) where a domain drops them; and the domains' sets that have no module
 * (cannot be simulated, reported). Sorted by id.
 */
export function modelledSets(
  mods: Array<{ type: 'relic' | 'ornament'; setId?: string; name: string }>,
  domains: Domain[],
): { relic: SetRef[]; planar: SetRef[]; unmodelled: SetRef[] } {
  const nameOf = new Map(domains.flatMap(d => d.sets.map(s => [s.id, s.name] as const)))
  const byId = (a: SetRef, b: SetRef) => Number(a.id) - Number(b.id) || (a.id < b.id ? -1 : 1)
  const of = (t: 'relic' | 'ornament') =>
    mods
      .filter(m => m.type === t && m.setId !== undefined)
      .map(m => ({ id: m.setId!, name: nameOf.get(m.setId!) ?? m.name }))
      .sort(byId)
  const have = new Set(mods.flatMap(m => (m.setId ? [m.setId] : [])))
  const unmodelled = domains
    .flatMap(d => d.sets)
    .filter(s => !have.has(s.id))
    .sort(byId)
  return { relic: of('relic'), planar: of('ornament'), unmodelled }
}

export const fourPiece = (s: SetRef): SetOption => ({
  kind: 'relic',
  label: `${s.name} (4)`,
  slots: Object.fromEntries(RELIC4.map(x => [x, s])),
  bonus: [s],
})
export const planarPair = (s: SetRef): SetOption => ({
  kind: 'planar',
  label: s.name,
  slots: Object.fromEntries(PLANAR2.map(x => [x, s])),
  bonus: [s],
})
/** 2-piece probe: `s` on Head + Hands, one filler set each on Body / Feet (one piece of a set gives nothing). */
export const twoPiece = (s: SetRef, fillers: [SetRef, SetRef]): SetOption => {
  if (fillers.some(f => f.id === s.id) || fillers[0].id === fillers[1].id)
    throw new Error(`twoPiece ${s.name}: fillers must be two other sets`)
  return {
    kind: 'relic',
    label: `${s.name} (2)`,
    slots: { Head: s, Hands: s, Body: fillers[0], Feet: fillers[1] },
    bonus: [s],
    probe: true,
  }
}
/** "No bonus" of a kind: each slot of the kind relabelled to a different filler set (lowest ids of `pool`), so no set has 2 pieces. */
export function noBonus(kind: OptionKind, pool: SetRef[]): SetOption {
  const slots = kind === 'relic' ? RELIC4 : PLANAR2
  const xs = [...pool].sort((a, b) => Number(a.id) - Number(b.id)).filter((x, i, a) => a.findIndex(y => y.id === x.id) === i)
  if (xs.length < slots.length) throw new Error(`noBonus ${kind}: needs ${slots.length} distinct sets`)
  return { kind, label: 'no bonus (reference)', slots: Object.fromEntries(slots.map((s, i) => [s, xs[i]])), bonus: [], none: true }
}
export const twoPlusTwo = (a: SetRef, b: SetRef): SetOption => {
  if (a.id === b.id) throw new Error(`twoPlusTwo: ${a.name} twice (that is the 4-piece)`)
  return { kind: 'relic', label: `${a.name} (2) + ${b.name} (2)`, slots: { Head: a, Hands: a, Body: b, Feet: b }, bonus: [a, b] }
}
/**
 * The six ways to lay a 2+2 over Head / Hands / Body / Feet (which two slots take `a`): same bonus, but the owned lens and the cost
 * depend on the slots (setceiling.ts picks the one with the fewest missing pieces / the lowest TP). The first is `twoPlusTwo(a, b)`.
 */
export function assignments22(a: SetRef, b: SetRef): SetOption[] {
  const base = twoPlusTwo(a, b)
  const pairs: Array<[number, number]> = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  return pairs.map(([i, j]) => ({ ...base, slots: Object.fromEntries(RELIC4.map((s, n) => [s, n === i || n === j ? a : b])) }))
}
/** Two filler sets for the 2-piece probe: the lowest ids among `pool` other than `s` and `avoid`. */
export function fillersFor(s: SetRef, pool: SetRef[], avoid: string[] = []): [SetRef, SetRef] {
  const xs = [...pool].filter(x => x.id !== s.id && !avoid.includes(x.id)).sort((a, b) => Number(a.id) - Number(b.id))
  if (xs.length < 2) throw new Error(`fillersFor ${s.name}: fewer than two other sets`)
  return [xs[0], xs[1]]
}
/** The 2+2 pairs to simulate: every pair among the `k` 2-piece probes with the highest units (> 0 only: a 2-piece that adds nothing cannot make a pair worth more than its partner's 4-piece). */
export function topPairs(xs: Array<{ set: SetRef; units: number }>, k: number): Array<[SetRef, SetRef]> {
  const top = xs
    .filter(x => x.units > 0)
    .sort((a, b) => b.units - a.units)
    .slice(0, k)
    .map(x => x.set)
  return top.flatMap((a, i) => top.slice(i + 1).map(b => [a, b] as [SetRef, SetRef]))
}

/** The relabelled pieces: each option slot's worn piece with its set changed (stats untouched), uid from `uidOf`. */
export function relabelPieces<T extends { set_id: string; name?: string; _uid?: string }>(
  worn: Record<string, T>,
  o: SetOption,
  uidOf: (slot: string, s: SetRef) => string,
): T[] {
  return Object.entries(o.slots).map(([slot, s]) => {
    const r = worn[slot]
    if (!r) throw new Error(`relabelPieces: no worn piece in ${slot}`)
    return { ...r, set_id: s.id, name: s.name, _uid: uidOf(slot, s) }
  })
}

/** The option that makes the character's current bonus (its pieces relabelled to their own sets: must change nothing). */
export function currentOption(kind: OptionKind, worn: Record<string, { set_id: string; name?: string }>): SetOption {
  const slots = kind === 'relic' ? RELIC4 : PLANAR2
  const refs = Object.fromEntries(slots.map(s => [s, { id: worn[s].set_id, name: worn[s].name ?? worn[s].set_id }]))
  const counts = new Map<string, number>()
  for (const s of slots) counts.set(worn[s].set_id, (counts.get(worn[s].set_id) ?? 0) + 1)
  const bonus = [...counts].filter(([, n]) => n >= 2).map(([id]) => refs[slots.find(s => worn[s].set_id === id)!])
  const label = bonus.length
    ? bonus.map(b => `${b.name} (${kind === 'planar' ? 2 : counts.get(b.id)! >= 4 ? 4 : 2})`).join(' + ')
    : 'no bonus'
  // `current`: the caller re-derives it per build (a character may wear other sets on another mode's build).
  return { kind, label: `current: ${label}`, slots: refs, bonus, current: true }
}

// ------------------------------------------------------------------------------------------------------------- owned lens

/**
 * `spd`: the piece's flat SPD (main stat + lines); `sus`: its sustain stat for a shield / heal unit (sustain.ts, ledger 242). When
 * both sides give one, an owned piece may not carry less than the worn one.
 */
export interface OwnedPiece {
  uid: string
  set_id: string
  slot: string
  mainstat: string
  level: number
  proxy: number
  spd?: number
  sus?: number
}
export interface WornPiece {
  uid: string
  set_id: string
  mainstat: string
  spd?: number
  sus?: number
}

/**
 * The account's own pieces for an option: per option slot, the worn piece when it already is the target set, else the owned piece
 * of the target set (any main stat: the proxy weighs main stats too, and the real build is simulated), not in `unavailable` (worn
 * by another member of the mode), not carrying less of a shield / heal unit's sustain stat (sustain.ts) and not carrying less flat SPD than the worn piece (the SPD floor, the SPD-lowering rule, decisions.md 2026-12-06: the engine does
 * not count SPD-lowering builds), with the highest proxy (ties: higher level, then lower uid). `missing` = slots with no such
 * piece. `changed` = the slots whose piece changes.
 */
export function ownedChoice(
  o: SetOption,
  worn: Record<string, WornPiece>,
  owned: OwnedPiece[],
  unavailable: ReadonlySet<string>,
): { pieces: Record<string, string>; changed: string[]; missing: string[] } {
  const pieces: Record<string, string> = {},
    changed: string[] = [],
    missing: string[] = []
  for (const [slot, s] of Object.entries(o.slots)) {
    const w = worn[slot]
    if (w.set_id === s.id) {
      pieces[slot] = w.uid
      continue
    }
    const c = owned
      .filter(
        p =>
          p.slot === slot &&
          p.set_id === s.id &&
          !unavailable.has(p.uid) &&
          (p.spd === undefined || w.spd === undefined || p.spd >= w.spd - 1e-9) &&
          (p.sus === undefined || w.sus === undefined || p.sus >= w.sus - 1e-9),
      )
      .sort((a, b) => b.proxy - a.proxy || b.level - a.level || Number(a.uid) - Number(b.uid))[0]
    if (c) {
      pieces[slot] = c.uid
      changed.push(slot)
    } else missing.push(slot)
  }
  return { pieces, changed, missing }
}

// ------------------------------------------------------------------------------------------------------------- cost

/**
 * Expected number of draws until each of k disjoint outcomes (per-draw probabilities `ps`, sum <= 1) has come up at least once:
 * E[N] = sum over non-empty subsets J of (-1)^(|J|+1) / sum_{j in J} p_j (P(N > n) by inclusion-exclusion, summed over n).
 * 0 for no outcome; Infinity when an outcome has probability 0.
 */
export function expectedDraws(ps: number[]): number {
  if (!ps.length) return 0
  if (ps.some(p => !(p > 0))) return Infinity
  const tot = ps.reduce((t, p) => t + p, 0)
  if (tot > 1 + 1e-9) throw new Error(`expectedDraws: probabilities sum to ${tot} > 1`)
  if (ps.length > 12) throw new Error('expectedDraws: more than 12 outcomes')
  let e = 0
  for (let mask = 1; mask < 1 << ps.length; mask++) {
    let s = 0,
      bits = 0
    for (let j = 0; j < ps.length; j++)
      if (mask & (1 << j)) {
        s += ps[j]
        bits++
      }
    e += (bits % 2 ? 1 : -1) / s
  }
  return e
}

/**
 * A slot to farm: a drop of `setId` from `domain` in `slot` that is at least as good with probability `q`. With `main` the drop must
 * have that main stat (q is conditional on it); without, q is already averaged over the slot's main stats (sum of odds x q per main).
 */
export interface Need {
  domain: Domain
  setId: string
  slot: string
  main?: string
  q: number
}

/** Per-drop probability of a Need: set share x slot share x main-stat odds (1 without `main`) x q (drops.ts: 1/2 per set, uniform slots). */
export function needProb(n: Need, mainOdds: Record<string, Array<[string, number]>>): number {
  if (!n.domain.sets.some(s => s.id === n.setId)) throw new Error(`${n.domain.id} does not drop set ${n.setId}`)
  if (!n.domain.slots.includes(n.slot)) throw new Error(`${n.domain.id} does not drop ${n.slot}`)
  const pm = n.main === undefined ? 1 : mainOdds[n.slot]?.find(([k]) => k === n.main)?.[1]
  if (pm === undefined) throw new Error(`${n.slot}: no main stat ${n.main}`)
  return (1 / n.domain.sets.length) * (1 / n.domain.slots.length) * pm * n.q
}

/**
 * Expected TP to complete the needs: per domain the expected drops (`expectedDraws` over its needs) x TP per five-star drop
 * (tpCost / fiveStarsPerRun[kind]); domains are farmed one after another, so their TP add up.
 */
export function expectedTp(
  needs: Need[],
  mainOdds: Record<string, Array<[string, number]>>,
  fiveStarsPerRun: Record<'cavern' | 'planar', number>,
): { tp: number; perDomain: Array<{ domain: Domain; drops: number; tp: number }> } {
  const byDomain = new Map<string, Need[]>()
  for (const n of needs) byDomain.set(n.domain.id, [...(byDomain.get(n.domain.id) ?? []), n])
  const perDomain = [...byDomain.values()].map(ns => {
    const d = ns[0].domain
    const drops = expectedDraws(ns.map(n => needProb(n, mainOdds)))
    return { domain: d, drops, tp: (drops * d.tpCost) / fiveStarsPerRun[d.kind] }
  })
  return { tp: perDomain.reduce((t, x) => t + x.tp, 0), perDomain }
}

/** q from `hits` of `n` draws, its binomial standard error, and the value used for costs: a zero count uses the rule-of-three bound 3/n (so the TP is a lower bound, flagged). */
export function qOf(hits: number, n: number): { q: number; se: number; used: number; bound: boolean } {
  if (!(n > 0) || hits < 0 || hits > n) throw new Error(`qOf(${hits}, ${n})`)
  const q = hits / n
  return { q, se: Math.sqrt((q * (1 - q)) / n), used: hits ? q : 3 / n, bound: hits === 0 }
}

/** Gain per 1,000 TP (0 when nothing needs farming: the gain is free). */
export const perKiloTp = (units: number, tp: number): number => (tp > 0 ? (1000 * units) / tp : 0)

// ------------------------------------------------------------------------------------------------------------- verdict

/** One option's result in one mode (the character's node there), from value.ts `PlacementValue`. */
export interface ModeScore {
  deltas: number[]
  /** The mode's roster value per scale (value.ts `rosterBase`), for the 1% bar. */
  base: number[]
  units: number
  se: number
  worth: boolean
  significant: boolean
  spdLowering: boolean
  infeasible?: string
  error?: string
}
type PerMode = Array<ModeScore | undefined>

/** Whether a mode's result is usable at all (simulated, no refusal, and not SPD-lowering unless allowed: the SPD-lowering rule, decisions.md 2026-12-06). */
const usable = (x: ModeScore | undefined, allowSpd: boolean): x is ModeScore =>
  !!x && !x.infeasible && !x.error && (allowSpd || !x.spdLowering) && Number.isFinite(x.units)
/** Units that count in a mode: a significant gain, else 0 (a loss is floored at 0: with loadouts a mode keeps its old pieces). */
export const countedIn = (x: ModeScore | undefined, allowSpd = false): number =>
  usable(x, allowSpd) && x.significant ? Math.max(0, x.units) : 0
/** Account value of an option: summed over modes (loadouts: one set serves every mode it helps). */
export const totalUnits = (pm: PerMode, allowSpd = false): number => pm.reduce((t, x) => t + countedIn(x, allowSpd), 0)
/** Passes the benefit check (significant and >= 1% of the roster) in at least one mode. */
export const worthAny = (pm: PerMode, allowSpd = false): boolean => pm.some(x => usable(x, allowSpd) && x.worth)

/**
 * `a` beats `b` (b undefined = the current build, all zeros): in some mode, the paired per-scale difference passes the benefit check
 * (`passes`: mean > k x SE and >= minRel of the roster). A mode `a` cannot use does not count; a mode `b` cannot use counts as 0.
 */
export function beats(a: PerMode, b: PerMode | undefined, minRel: number, k: number, allowSpd = false): boolean {
  return a.some((x, m) => {
    if (!usable(x, allowSpd)) return false
    const y = b?.[m]
    // Paired per HP scale (value-rules.ts `gainPasses`).
    return gainPasses(x, usable(y, allowSpd) ? y : undefined, x.base, minRel, k)
  })
}

export interface Candidate {
  option: SetOption
  ceiling: PerMode
  /** The owned lens: complete = every slot has an owned piece (then perMode is its simulation). */
  owned?: { complete: boolean; perMode?: PerMode; missing: string[] }
  /** Expected TP to farm the missing / not-as-good slots; `unfarmable` when no domain drops a target set. */
  cost?: { tp: number; domains: string[]; bound: boolean } | { unfarmable: string }
}
/** The "no bonus" reference of the kind (its per-mode results), when simulated: a ceiling must also beat it (`setVerdict`). */
export type Reference = PerMode | undefined
export type VerdictKind = 'keep' | 're-equip' | 'farm'
export interface Verdict {
  kind: VerdictKind
  text: string
  farm?: Candidate
  reequip?: Candidate
  unfarmable?: Candidate
}

const fmt = (x: number) => x.toFixed(2)
const tpText = (tp: number, bound: boolean) =>
  Number.isFinite(tp) ? `~${bound ? '>=' : ''}${Math.round(tp).toLocaleString('en-US')} TP` : 'never (a slot cannot drop at least as good)'
const isCost = (c: Candidate['cost']): c is { tp: number; domains: string[]; bound: boolean } => !!c && 'tp' in c

/**
 * The verdict for one character and one kind (relic or planar):
 *  - farm Y when the best farmable ceiling Y beats the current build AND beats the best owned alternative (paired, `beats`), and
 *    its account value is larger; "meanwhile re-equip X" when an owned alternative also beats the current build;
 *  - re-equip X when the best complete owned alternative beats the current build (and no farm target beats it);
 *  - keep otherwise. A better ceiling that no domain drops, or whose expected TP is over `maxTp` (out of reach), is named
 *    (`unfarmable`), never recommended.
 */
export function setVerdict(cands: Candidate[], minRel: number, k: number, allowSpd = false, maxTp = Infinity, none?: Reference): Verdict {
  const owned = cands
    .filter(
      c =>
        c.owned?.complete &&
        c.owned.perMode &&
        beats(c.owned.perMode, undefined, minRel, k, allowSpd) &&
        worthAny(c.owned.perMode, allowSpd),
    )
    .sort((a, b) => totalUnits(b.owned!.perMode!, allowSpd) - totalUnits(a.owned!.perMode!, allowSpd))
  const ceil0 = cands
    .filter(c => beats(c.ceiling, undefined, minRel, k, allowSpd) && worthAny(c.ceiling, allowSpd))
    .sort((a, b) => totalUnits(b.ceiling, allowSpd) - totalUnits(a.ceiling, allowSpd))
  // A ceiling that "no bonus" matches gains from dropping the current set, not from its own bonus (step noise, or a bonus that hurts).
  const ceil = ceil0.filter(c => !none || beats(c.ceiling, none, minRel, k, allowSpd))
  const noOwn = ceil0.find(c => !ceil.includes(c))
  const O = owned[0]
  const farmable = ceil.filter(c => isCost(c.cost) && Number.isFinite(c.cost.tp) && c.cost.tp <= maxTp)
  const top = ceil[0]
  const unfarmable = top && !farmable.includes(top) ? top : undefined
  const oU = O ? totalUnits(O.owned!.perMode!, allowSpd) : 0
  const F = farmable.find(c => !O || (totalUnits(c.ceiling, allowSpd) > oU && beats(c.ceiling, O.owned!.perMode, minRel, k, allowSpd)))
  const why = (c: Candidate) =>
    isCost(c.cost)
      ? Number.isFinite(c.cost.tp)
        ? `out of reach: ${tpText(c.cost.tp, c.cost.bound)} at ${c.cost.domains.join(' + ')}`
        : 'a slot never drops at least as good'
      : c.cost
        ? c.cost.unfarmable
        : 'cannot be farmed'
  const note =
    (unfarmable
      ? ` (the best ceiling, ${unfarmable.option.label} +${fmt(totalUnits(unfarmable.ceiling, allowSpd))} bars, ${why(unfarmable)})`
      : '') +
    (noOwn && (!ceil[0] || totalUnits(noOwn.ceiling, allowSpd) > totalUnits(ceil[0].ceiling, allowSpd))
      ? ` (${noOwn.option.label} +${fmt(totalUnits(noOwn.ceiling, allowSpd))} bars is not counted: "no bonus" does as well, so the gain is from dropping the current set, not from its bonus)`
      : '')
  if (F && isCost(F.cost)) {
    const c = F.cost,
      u = totalUnits(F.ceiling, allowSpd)
    const text = `farm ${F.option.label} at ${c.domains.join(' + ') || '(nothing to farm)'} (${tpText(c.tp, c.bound)} for +${fmt(u)} bars, ${fmt(perKiloTp(u, c.tp))} per 1,000 TP)${O ? `; meanwhile re-equip owned ${O.option.label} (+${fmt(oU)} bars)` : ''}${note}`
    return { kind: 'farm', text, farm: F, ...(O && { reequip: O }), ...(unfarmable && { unfarmable }) }
  }
  if (O)
    return {
      kind: 're-equip',
      text: `re-equip owned ${O.option.label} (+${fmt(oU)} bars)${note}`,
      reequip: O,
      ...(unfarmable && { unfarmable }),
    }
  return { kind: 'keep', text: `keep${note}`, ...(unfarmable && { unfarmable }) }
}
