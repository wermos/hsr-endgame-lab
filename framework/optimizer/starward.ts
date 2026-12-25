/**
 * Starward roster mode (stage-sim-spec.md "Roster choice"; user 2026-12-05): which teams to field, which node each plays,
 * the node's settings (Pure Fiction Cacophony / Apocalyptic Shadow Finality's Axiom, kit options such as Pearl's
 * `technique_target`) and the relics, scored by the team sim on the real stages of one period.
 *
 *   node dist/optimize.js --starward moc-1036-12 | pf-2028-4 | as-3023-4
 *        [--candidates file:team,...] [--current elation,herta_anaxa,archer_fuxuan] [--top 3] [--budget-entry 200]
 *        [--banked team@node[:setting],...]   (MoC: nodes already cleared, with the setting played; banked.ts)
 *        [--budget-joint 300] [--free-budget 150] [--stage-cycles N] [--targeting ...] [--kit-variants "team:member.option=a|b;..."]
 *        [--policy-variants file|none]   (policy-variants.ts: named rule edits of a team's policy, searched per node; default
 *        policy-variants.json next to this file)
 *        [--no-optimize] [--entry-builds previous.json] [--workers N] [--json out.json] [--hp-scale f] [--eidolon key=n,...]
 *        (--entry-builds reuses builds by team@node, not by setting: a reused build may have been optimized under another setting)
 *        [--no-setting-check]   (keeps the x1 setting picks unchecked; not for recommendations)
 *        [--no-lead-search]     (keeps every team in its scenario order; default: teams with a Lushaka, the Sunken Seas wearer search lead=<member>)
 *        [--min-chance 0.2] [--attempts 3] [--mc-seeds 200] [--mc-seed 1]   (the setting check by chance, value-rules.ts: a pick
 *        replaces the default when one attempt beats the default's result with a chance whose 95% lower bound >= min-chance; Monte
 *        Carlo at the stage's own HP, enemy targets, crits, the enemies' targets of allies and their Imprisonment of allies drawn; user
 *        2026-12-10)
 *        [--no-early-stop]   (plays every seed: by default the setting check and the chance search look at their seeds in four looks
 *        and stop a comparison at a look where it is clear at z = 3, value-rules.ts LOOK_Z; user 2026-12-14)
 *        [--no-gate] [--gate-by attempts|scales] [--gate-seeds 200] [--fail-cycles 30] [--gate-min 0.01]   (robust.ts: every
 *        recommended move must clearly raise the roster's expected banked result after --attempts tries, read off seeded attempts
 *        (user 2026-12-25, attempt-pricing-design-2026-12.md option B), and by >= gate-min, or it is undone; --gate-by scales: the
 *        older check at enemy HP scales [--gate-scales 0.96,0.98,1,1.02,1.04])
 *        [--no-final-pass] [--final-per-slot 3]   (finalpass.ts, user 2026-12-25: before the benefit check, every slot of each
 *        roster's recommended build against its top free pieces by proxy and the account's own piece, priced by the same attempts)
 *        [--rosters "t1,t2,t3" --check-moves "team/member=uid,uid;..."]   (check moves already made: the current
 *        build against that alternative, with the same benefit check)
 *        [--down-risk 2000 | --no-down-risk]   (downrisk.ts: P(down) per node and P(no down) per roster next to every printed roster,
 *        from NouSR's death-risk replay; shown only, never priced or ranked; user 2026-12-09)
 *
 * Mode (from the period id): moc = least cycles (objective.ts `rosterTotals`, game "Cycles Used" count, <= 12 over the 3
 * nodes for full stars); pf / as = most points summed over the 3 nodes against the Starward lines (`scoreTotals`).
 *
 * Steps: (0) every candidate team on every node under every setting (stage buff x kit variant x policy variant x player pick: the
 * last only on a stage that asks for one, player-picks.ts, label `nemesis=<member>`) with current builds;
 * per team x node the best setting at enemy HP x1, which replaces the DEFAULT (the scenario's own kit options and base policy at the
 * pick's stage buff) only when it passes the setting check by chance (0b; user 2026-12-10, setting-choice-design-2026-12.md 2b / V2:
 * one attempt beats the default's result with a 95%-lower-bound chance >= --min-chance and more often than the default's own attempts
 * do (the fair version: Newcombe lower bound of the difference > 0), the default kept as the fallback);
 * (1) the matrix of those; (2) each team x node optimized on its own (whole account, SPD floor), for the x1 pick AND its default (1b):
 * every setting on both searched builds, the best (setting, build) pair checked by chance against the default's best pair;
 * (3) every conflict-free roster x assignment ranked on
 * the independent optima; (4) the current roster and the top others re-optimized jointly (relics exclusive inside the
 * roster), SPD floor first, then a phase B without it reported apart; then the final pass by attempts (each slot against a few
 * pieces, finalpass.ts) and the benefit check by attempts (robust.ts), both on seeded attempts (user 2026-12-25, option B). --banked team@node (MoC, user 2026-12-10): a cleared node's
 * team is pinned to it in every roster, keeps its setting (`team@node:setting`, the one it cleared with, user 2026-12-12; none
 * given = the default) and relics, and its members' relics are out of every other team's pool
 * (steps 2-4: moving them would reset the node). In step 2 a team of the current roster also leaves its roster-mates' relics alone.
 * Chance search (MoC, user 2026-12-10; value-rules.ts `chanceSearchApplies`): where the x1 pick's EV build already clears in fewer
 * cycles than the default's, EV cannot rank builds that keep that clear, so step 2 searches the pick's relics once more, scored by how
 * many seeded attempts (--chance-seeds 100, seeds apart from the check's) beat the default's result; a move must keep the EV clear and
 * gain over --chance-min-gain (0.1, relative); a candidate stops at a look once it clearly cannot get there, and a build that loses the
 * EV clear plays no seeds (it scores 0). A revert pass then puts moves back on the account's pieces while the count does not drop,
 * one slot or the whole account build at once (revert.ts). The found build is held through the joint search and exempt from the EV
 * benefit check (the setting check by chance judges it); the roster report recommends its moves only when they raise the chance
 * (Newcombe lower bound > 0). --chance-budget 60 builds; --no-chance-search skips it. Every result carries its margin to the Starward lines
 * and the error-bar verdict (objective.ts `verdict`: a node whose team or setting changes must beat its bar, several such nodes in
 * quadrature; relic moves inside unchanged teams are judged by the noise rule of the benefit check; user 2026-12-06, F-06 / F-07).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { loadStage, stagePicks } from '../../tools/nousr/src/stage/stage'
import { stageBuffChoices } from '../../tools/nousr/src/modes/stageBuffs'
import { LEAD_PICK, leadCandidates, lushakaWearers, teamMembers, withDefaultPicks, withPickSettings } from './player-picks'
import { arg, flag, num, parseRef } from './cli'
import {
  conflictsOf,
  fmtEval,
  keysOf,
  loadCtx,
  makeSpd,
  memberWeights,
  printBuilds,
  printDiff,
  printMoves,
  relicsFor,
  searchTwoPhase,
  setPlansOf,
  spdOrderPairs,
  subBuild,
  type Prediction,
} from './core'
import {
  bestPerRoster,
  errorBar,
  gameCycles,
  mocScoreOf,
  pfScoreOf,
  keepScore,
  keepWithin,
  mergeBuilds,
  nodeChanges,
  pruneRuns,
  rankBy,
  rosterRange,
  rosterTotals,
  scoreTotals,
  STARWARD,
  verdict,
  type Assignment,
  type Mode,
  type NodeResult,
  type ScoreNode,
} from './objective'
import { dot } from './proxy'
import { excludedFor, parseBanked, parseBankedSettings, relicsOf } from './banked'
import { revertWhileNotWorse } from './revert'
import { downRiskHeader, downRiskOptions, nodeDetail, nodeDown, rosterDown, rosterLine, type NodeDown } from './downrisk'
import { encode } from './simcache'
import { DEFAULT_MIN_REL, DEFAULT_SCALES, gateByAttempts, gateMoves, type GateResult } from './robust'
import { attemptValue, chanceOfTotal, expectedBestOf, lowerIsBetter } from './attempts'
import { finalPass, type FinalMove } from './finalpass'
import { scaledJudge } from './value'
import {
  adoptSetting,
  cannotReach,
  LOOK_Z,
  parseBankedResult,
  chancePreferred,
  interimVerdict,
  looksOf,
  newcombe,
  chanceScore,
  chanceSearchApplies,
  chanceToBeat,
  clearByCycle,
  DEFAULT_ATTEMPTS,
  DEFAULT_MC_SEEDS,
  DEFAULT_MIN_CHANCE,
  DEFAULT_NOISE_K,
  expectedBanked,
  median,
  withAttempts,
  clearShare,
  type BeatRef,
  type SeedOutcome,
} from './value-rules'
import { BASE_VARIANT, loadPolicyVariants, policyOverride, type PolicyOverride, variantsFor } from './policy-variants'
import type { Build, Evaluation, SearchResult } from './search'
import {
  evaluateTeams,
  getMocScore,
  getPfScore,
  makeRosterEvaluator,
  rosterKey,
  runProvenance,
  setMocScore,
  setPfScore,
  SimPool,
  splitKey,
  stagePoints,
  type MonteCarloTask,
  type Objective,
  type SimTask,
  type TeamEval,
  type TeamRef,
  type WorkerConfig,
} from './sim'

const HERE = resolve(import.meta.dirname, '..')
/** The folder Starward runs from (framework/optimizer): a run's --candidates paths resolve against it. */
export const OPTIMIZER_DIR = HERE
/**
 * Candidate teams (framework/teams.json and its variants), all on the newest export (`archive_output-*.json`). The Elation
 * team is set up as the user plays it (lineup order, SW LV.999 as Pearl's technique target; recording 21.56.14.24, ledger 41).
 * Scenarios that reproduce a recorded run (as-user-run-*, *-moc12-* anchors) stay pinned to that day's export.
 */
const DEFAULT_CANDIDATES = [
  '../nousr/elation-team.scenario.json:elation',
  '../nousr/elation-team.scenario.json:elation_emc',
  '../nousr/herta-anaxa.scenario.json:herta_anaxa',
  'teams/herta-dhpt.scenario.json:herta_dhpt',
  '../nousr/archer-team.scenario.json:archer_fuxuan',
  '../nousr/archer-team.scenario.json:archer_hyacine',
  '../nousr/archer-team.scenario.json:archer_robin',
  '../nousr/archer-team.scenario.json:archer_rmc',
  '../nousr/phainon-team.scenario.json:phainon_dhpt_sunday_sparkle',
  '../nousr/herta-herta.scenario.json:herta_herta',
  '../nousr/herta-herta.scenario.json:herta_herta_dhpt',
  // Ruan Mei / Bronya candidates (user 2026-12-09, added at MoC 1037, job reset-moc-1037): each in Robin's slot of the Archer team, in
  // Sparkle's slot of the Phainon team (so Phainon no longer shares Sparkle with Archer), and Ruan Mei in DHPT's slot of the Herta team
  // (so it leaves DHPT to Phainon). The original Silver Wolf (1006) is not a candidate yet: her light cone (Before the Tutorial
  // Mission Starts, 22000) has no equipment module and her Skill's Weakness implant is not modelled (the kit stops on a stage).
  '../nousr/ruanmei-team.scenario.json:archer_ruanmei',
  '../nousr/bronya-team.scenario.json:archer_bronya',
  '../nousr/phainon-supports.scenario.json:phainon_dhpt_sunday_bronya',
  '../nousr/phainon-supports.scenario.json:phainon_dhpt_sunday_ruanmei',
  'teams/herta-ruanmei.scenario.json:herta_ruanmei',
]
/** The default candidates as absolute paths (recon.ts finds a team's scenario here). */
export const DEFAULT_CANDIDATES_ABS = DEFAULT_CANDIDATES.map(c => resolve(HERE, c))
const NODES = 3
/**
 * Play choices searched per team x node by default (kit options with a finite domain): Pearl's Technique target (user's
 * recording, ledger 41), The Herta's Enhanced Skill aim (user, 2026-12-06: most stacks vs the boss) and Dan Heng PT's
 * Technique Bondmate (the overworld leader at battle start; every other member, ledger 64). A Bondmate variant also makes that member
 * the run's leader (leader.ts, applied in sim.ts `loadScenario`), so Anaxa's Technique Type follows the same choice (AN-R2).
 */
const DEFAULT_KIT_VARIANTS = [
  'elation:pearl.technique_target=sw|sparxie|yaoguang',
  ...['herta_anaxa', 'herta_dhpt', 'herta_herta', 'herta_herta_dhpt', 'herta_ruanmei'].map(t => `${t}:the_herta.aim=most-stacks|boss`),
  'herta_dhpt:dhpt.technique_bondmate=the_herta|anaxa|tribbie',
  'herta_herta_dhpt:dhpt.technique_bondmate=the_herta|herta|tribbie',
  'phainon_dhpt_sunday_sparkle:dhpt.technique_bondmate=phainon|sunday|sparkle',
  'phainon_dhpt_sunday_bronya:dhpt.technique_bondmate=phainon|sunday|bronya',
  'phainon_dhpt_sunday_ruanmei:dhpt.technique_bondmate=phainon|sunday|ruanmei',
].join(';')
/** Policy variants searched per team x node by default (policy-variants.ts; ledger 80: Archer + Robin on MoC n1, 82 / 84: an SP reserve for The Herta). */
const DEFAULT_POLICY_VARIANTS = resolve(HERE, 'policy-variants.json')
/** Simulated cycles per node: MoC runs to the cap; PF (4-cycle limit) and AS (2,000 AV timer) end themselves. */
export const CYCLES: Record<Mode, number> = { moc: 30, pf: 5, as: 21 }

/** One run setting of a team on a node. */
interface Setting {
  label: string
  stageBuff?: number
  stageBuffName?: string
  buffModelled?: boolean
  kitOptions?: Record<string, Record<string, unknown>>
  policy?: PolicyOverride
  /** Player picks for the stage's events (player-picks.ts; e.g. `{ nemesis: 'sunday' }`), only on a stage that asks for them. */
  picks?: Record<string, string>
  /** The scenario's own play at this stage buff: every kit option at its first (the scenario's) value, base policy (review PV-1). */
  isDefault: boolean
  /** The policy variant's rules in words (policy-variants.json `note`), when the setting plays one (review PV-5). */
  policyNote?: string
}

/** Per-mode maths: the node result, roster totals, prune rule and how to print them. */
interface ModeSpec {
  mode: Mode
  objective: Objective
  node(e: TeamEval | undefined): NodeResult & ScoreNode
  totals(nodes: Array<NodeResult & ScoreNode>): { cost: number; tier: string; cycles?: number; gap?: number; points?: number }
  /** A roster's headline number: game cycles (MoC, lower better) or points (higher better). */
  headline(t: ReturnType<ModeSpec['totals']>): number
  /** A node's headline number for the error-bar range: game cycles or points. */
  perNode(n: NodeResult & ScoreNode): number
  /** The prune rule (search.ts pruneNoOps): MoC reads NouSR's cycles from the evaluations' stages (review F-03), PF / AS the parts. */
  keep(cand: Evaluation, ref: Evaluation, tol: number, roster: boolean): boolean
  describe(t: ReturnType<ModeSpec['totals']>): string
}

function specFor(mode: Mode): ModeSpec {
  if (mode === 'moc') {
    return {
      mode,
      objective: 'av',
      node: e => {
        const s = e?.stages?.[0]
        if (!e || e.error || !s) return { cost: Infinity, cleared: false, downed: 0, points: NaN }
        return {
          cost: s.cost,
          cleared: s.cleared,
          ...(s.clearedAt !== undefined && { clearedAt: s.clearedAt }),
          ...(s.cycle !== undefined && { cycle: s.cycle }),
          ...(s.waveClears && { waveClears: s.waveClears }),
          downed: s.downed,
          points: NaN,
        }
      },
      totals: ns => rosterTotals(ns),
      headline: t => t.cycles ?? Infinity,
      perNode: n => (n.cycle !== undefined && n.cleared ? gameCycles(n.cycle) : Infinity),
      keep: (cand, ref, tol, roster) => keepWithin(pruneRuns(cand), pruneRuns(ref), tol, roster ? STARWARD.target : undefined),
      describe: t =>
        `${Number.isFinite(t.cycles!) ? t.cycles : 'X'} cycles (${t.tier}${t.gap! > 0 && Number.isFinite(t.gap!) ? `; ${t.gap!.toFixed(1)} AV short of ${STARWARD.target}` : ''})`,
    }
  }
  return {
    mode,
    objective: 'score',
    node: e => {
      const s = e?.stages?.[0]
      if (!e || e.error || !s || s.points === undefined) return { cost: Infinity, cleared: false, downed: 0, points: NaN }
      const points = stagePoints(s)
      return { cost: -points, cleared: s.cleared, downed: s.downed, points }
    },
    totals: ns => scoreTotals(ns, mode),
    headline: t => t.points ?? NaN,
    perNode: n => n.points,
    keep: (cand, ref, tol, roster) => keepScore(cand.parts, ref.parts, tol, roster ? mode : undefined),
    describe: t => `${Number.isFinite(t.points!) ? Math.round(t.points!).toLocaleString('en-US') : 'X'} pts (${t.tier})`,
  }
}

export function modeOf(prefix: string): Mode {
  const m = /^(moc|pf|as)-/.exec(prefix)?.[1]
  if (!m) throw new Error(`--starward ${prefix}: the period id must start with moc-, pf- or as-`)
  return m as Mode
}

/** "team:member.option=a|b;..." -> per team, the kit option variants (first = the scenario's own unless listed). */
function parseKitVariants(s: string | undefined): Map<string, Array<{ member: string; option: string; values: string[] }>> {
  const out = new Map<string, Array<{ member: string; option: string; values: string[] }>>()
  for (const part of (s ?? '')
    .split(';')
    .map(x => x.trim())
    .filter(Boolean)) {
    const m = /^([^:]+):([^.]+)\.([^=]+)=(.+)$/.exec(part)
    if (!m) throw new Error(`--kit-variants: "${part}" is not team:member.option=a|b`)
    const list = out.get(m[1]) ?? []
    list.push({ member: m[2], option: m[3], values: m[4].split('|').map(x => x.trim()) })
    out.set(m[1], list)
  }
  return out
}

export async function starward(entryUrl: URL, prefix: string): Promise<void> {
  const t0 = performance.now()
  const mode = modeOf(prefix)
  // PF points as decisions for this period count them (objective.ts `pfPoints`; user 2026-12-06): expected game points under
  // the error bar by default.
  setPfScore(pfScoreOf(arg('pf-score'), 'expected'))
  // MoC as the Starward objective (game cycles first; objective.ts MocScore, 2026-12-06): --moc-score av is for relic investments.
  setMocScore(mocScoreOf(arg('moc-score'), 'cycles'))
  const spec = specFor(mode)
  const cands = (arg('candidates')?.split(',') ?? DEFAULT_CANDIDATES.map(c => resolve(HERE, c))).map(s => s.trim())
  const nodes = Array.from({ length: NODES }, (_, n) => `${prefix}-node${n + 1}`)
  const stages = nodes.map(id => loadStage(id))
  const cycles = num('stage-cycles', CYCLES[mode])
  // --eidolon robin=2[,key=n]: price an eidolon the account does not have (members by key, every candidate team that has them).
  const eidolons = arg('eidolon')
    ? Object.fromEntries(
        arg('eidolon')!
          .split(',')
          .map(kv => {
            const [k, v] = kv.split('=')
            return [k!.trim(), Number(v)]
          }),
      )
    : undefined
  const baseOv = {
    cycles,
    ...(arg('targeting') && { targeting: arg('targeting') }),
    ...(arg('hp-scale') && { hpScale: num('hp-scale', 1) }),
    ...(eidolons && { eidolons }),
  }
  // Pearl's Technique target (the Archetype at battle start): every other member of her team, the scenario's choice first.
  const kitVariants = parseKitVariants(arg('kit-variants') ?? DEFAULT_KIT_VARIANTS)
  // Policy variants (policy-variants.ts): per team, base (the scenario's own policy) first, then the declared rule-edit sets.
  const policyVariants = loadPolicyVariants(arg('policy-variants') ?? DEFAULT_POLICY_VARIANTS)

  // Settings per candidate x node: stage buff (PF / AS) x kit variants.
  const settingsOf = (teamId: string, node: number): Setting[] => {
    const buffs: Setting[] =
      mode === 'moc'
        ? [{ label: '', isDefault: true }]
        : stageBuffChoices(stages[node]).map(b => ({
            label: b.name,
            stageBuff: b.id,
            stageBuffName: b.name,
            buffModelled: b.known,
            isDefault: true,
          }))
    if (!buffs.length) throw new Error(`${nodes[node]} offers no stage buff`)
    let out = buffs
    for (const v of kitVariants.get(teamId) ?? []) {
      out = out.flatMap(s =>
        v.values.map((val, vi) => ({
          ...s,
          label: [s.label, `${v.member}.${v.option}=${val}`].filter(Boolean).join(' + '),
          isDefault: s.isDefault && vi === 0,
          kitOptions: { ...s.kitOptions, [v.member]: { ...s.kitOptions?.[v.member], [v.option]: val } },
        })),
      )
    }
    // A file default (e.g. survival-aware play) is in base's edits: base is still the default setting. The label names the variant
    // only when there is a choice (a team with base alone, under a default, keeps its labels: --banked items stay valid).
    const pv = variantsFor(policyVariants, teamId)
    if (pv) {
      out = out.flatMap(s =>
        pv.map(v => {
          const p = policyOverride(teamId, v)
          const label = pv.length > 1 ? [s.label, `policy=${v.name}`].filter(Boolean).join(' + ') : s.label
          return {
            ...s,
            label,
            isDefault: s.isDefault && v.name === BASE_VARIANT,
            ...(p && { policy: p }),
            ...(p && v.note && { policyNote: v.note }),
          }
        }),
      )
    }
    // Player picks (player-picks.ts, job nemesis-pick): only where the stage asks for one (MoC 1037 n1: `nemesis`), every member.
    out = withPickSettings(out, picksOf[node], membersOf(teamId))
    // The line-up order (player-picks.ts LEAD_PICK, F12): only for a team with a Lushaka wearer; default = the scenario's order.
    return withPickSettings(out, leadsOf(teamId).length ? [LEAD_PICK] : [], leadsOf(teamId))
  }
  const picksOf = stages.map(s => stagePicks(s))
  /** Every pick id of team x node: the stage's, then `lead` where the team searches its line-up order. */
  const pickIdsOf = (teamId: string, node: number): string[] => [...picksOf[node], ...(leadsOf(teamId).length ? [LEAD_PICK] : [])]
  const leadCache = new Map<string, string[]>()
  const leadsOf = (teamId: string): string[] => {
    let l = leadCache.get(teamId)
    if (l === undefined) {
      if (flag('no-lead-search')) l = []
      else {
        const ref = parseRef(
          cands.find(x => parseRef(x, {}).teamId === teamId)!,
          {},
        )
        l = leadCandidates(membersOf(teamId), lushakaWearers(ref.scenarioPath, ref.teamId))
      }
      leadCache.set(teamId, l)
    }
    return l
  }
  const memberCache = new Map<string, string[]>()
  const membersOf = (teamId: string): string[] => {
    let m = memberCache.get(teamId)
    if (m === undefined) {
      const c = cands.find(x => parseRef(x, {}).teamId === teamId)
      if (c === undefined) throw new Error(`no candidate for team ${teamId}`)
      const ref = parseRef(c, {})
      memberCache.set(teamId, (m = teamMembers(ref.scenarioPath, ref.teamId)))
    }
    return m
  }
  const refs: TeamRef[] = []
  const entryOf: number[][][] = [] // [cand][node][setting] -> entry index
  const settingOfEntry: Setting[] = []
  for (const c of cands) {
    const teamId = parseRef(c, {}).teamId
    const perNode: number[][] = []
    for (let n = 0; n < NODES; n++) {
      perNode.push(
        settingsOf(teamId, n).map(s => {
          settingOfEntry.push(s)
          refs.push(
            parseRef(c, {
              ...baseOv,
              stage: nodes[n],
              ...(s.stageBuff !== undefined && { stageBuff: s.stageBuff }),
              ...(s.kitOptions && { kitOptions: s.kitOptions }),
              ...(s.policy && { policy: s.policy }),
              ...(s.picks && { picks: s.picks }),
            }),
          )
          return refs.length - 1
        }),
      )
    }
    entryOf.push(perNode)
  }
  const ctx = loadCtx(refs, { minLevel: num('min-level', 0), unequippedOnly: flag('unequipped-only') })
  const teamIds = cands.map((_, c) => ctx.entries[entryOf[c][0][0]].team.id)
  if (new Set(teamIds).size !== teamIds.length) throw new Error(`candidate team ids must be distinct: ${teamIds.join(', ')}`)
  const chosen: number[][] = entryOf.map(perNode => perNode.map(s => s[0]))
  const idxOf = (team: string, node: number) => chosen[teamIds.indexOf(team)][node]
  const nodeOfEntry = (idx: number) => entryOf.flatMap(p => p.map((s, n) => (s.includes(idx) ? n : -1))).find(n => n >= 0)!
  const settingTag = (idx: number) => settingOfEntry[idx].label
  /** The default setting of a node entry's team x node at the same stage buff (review PV-1): the scenario's own kit options, base policy. */
  const defaultOf = (idx: number): number => {
    const ss = entryOf.flatMap(p => p).find(x => x.includes(idx))!
    return ss.find(j => settingOfEntry[j].isDefault && settingOfEntry[j].stageBuff === settingOfEntry[idx].stageBuff) ?? ss[0]
  }
  /** The policy notes of a setting, for roster headers and reports (review PV-5). */
  const policyText = (idx: number) =>
    settingOfEntry[idx].policy ? `${settingOfEntry[idx].policy!.variant}: ${settingOfEntry[idx].policyNote ?? '(no note)'}` : ''
  const tag = (idx: number) => `${ctx.entries[idx].team.id}@n${nodeOfEntry(idx) + 1}`
  const rosterLabel = (k: string) => `${ctx.entries[splitKey(k)[0]].team.id}/${splitKey(k)[1]}`
  const current = (arg('current') ?? 'elation,herta_anaxa,archer_fuxuan').split(',').map(s => s.trim())
  for (const t of current) if (!teamIds.includes(t)) throw new Error(`--current: no candidate team "${t}" (${teamIds.join(', ')})`)
  // Banked MoC nodes (banked.ts): pinned team per node; its entries' roster keys and the relics they wear are locked.
  const banked = parseBanked(arg('banked'), teamIds, NODES)
  if (banked.some(t => t !== undefined) && mode !== 'moc')
    throw new Error('--banked: MoC only (Pure Fiction / Apocalyptic Shadow nodes can be replayed)')
  for (const t of banked)
    if (t !== undefined && !current.includes(t)) throw new Error(`--banked: "${t}" is not in --current (${current.join(', ')})`)
  const isBanked = (c: number, n: number) => banked[n] === teamIds[c]
  // The setting a banked node was cleared with (`team@node:setting`, user 2026-12-12); none given = its default is replayed.
  const bankedSetting = parseBankedSettings(arg('banked'), teamIds, NODES).map((label, n) => {
    if (label === undefined) return undefined
    const ss = entryOf[teamIds.indexOf(banked[n]!)][n]
    // A label without the stage's player pick (e.g. written before the axis) means the default pick (player-picks.ts).
    // (`lead` too: its default, the scenario's first member, is `leadsOf(..)[0]` = `membersOf(..)[0]`.)
    const full = withDefaultPicks(label, pickIdsOf(banked[n]!, n), membersOf(banked[n]!))
    const hit = ss.find(i => settingTag(i) === label) ?? ss.find(i => settingTag(i) === full)
    if (hit !== undefined && settingTag(hit) !== label)
      console.log(`  note: --banked ${banked[n]}@${n + 1}:${label} names no player pick; replayed as "${full}" (the default pick)`)
    if (hit === undefined) throw new Error(`--banked: ${banked[n]}@${n + 1} has no setting "${label}" (${ss.map(settingTag).join(' | ')})`)
    return hit
  })
  const bankedKeys = new Set(banked.flatMap((t, n) => (t === undefined ? [] : entryOf[teamIds.indexOf(t)][n].flatMap(i => keysOf(ctx, i)))))
  const locked = relicsOf(ctx.original, bankedKeys)

  const what =
    mode === 'moc'
      ? `full stars at <= ${STARWARD.target} cycles used (game count) of ${STARWARD.pool}`
      : `most points over the 3 nodes; Starward lines ${mode === 'pf' ? '60,000 / 75,000 / 90,000, Prismatic 99,000' : '6,000 / 7,800 / 9,900, Prismatic 10,200'}`
  console.log(`Starward roster optimizer — ${mode.toUpperCase()} ${prefix}, nodes ${nodes.join(', ')}; ${what}`)
  if (mode === 'moc') console.log(`  MoC counted as: ${getMocScore()} (--moc-score cycles|av; objective.ts MocScore)`)
  if (mode === 'pf')
    console.log(
      `  PF points counted as: ${getPfScore()} (--pf-score capped|expected|uncapped; objective.ts pfPoints); tables show the game's (capped) points with the uncapped value beside them`,
    )
  for (let n = 0; n < NODES; n++) {
    const e = ctx.entries[entryOf[0][n][0]]
    const st = e.sc.enemies.stage!
    console.log(
      `  node ${n + 1}: ${st.stage.waves.map((w, i) => `wave ${i + 1}: ${w.enemies.join(' + ')}`).join(' | ')}; period ${e.sc.battle.period ?? 'none'}; Big Help ${st.bigHelp ? 'on' : 'off'}; targeting ${st.targeting}`,
    )
    if (mode !== 'moc')
      console.log(
        `    buffs: ${stageBuffChoices(stages[n])
          .map(b => `${b.id} "${b.name}"${b.known ? '' : ' (NOT MODELLED: runs without effect)'}`)
          .join(', ')}`,
      )
  }
  console.log(
    `  candidates: ${teamIds.map((t, c) => `${t} (${ctx.entries[entryOf[c][0][0]].team.members.map(m => ctx.charName(m.character)).join(', ')})`).join('; ')}`,
  )
  console.log(`  current roster: ${current.join(' + ')}; simulated up to ${cycles} cycles per node`)
  if (locked.size)
    console.log(
      `  banked (--banked): ${banked
        .map((t, n) => (t ? `n${n + 1} ${t} [${bankedSetting[n] !== undefined ? settingTag(bankedSetting[n]!) : 'default setting'}]` : ''))
        .filter(Boolean)
        .join(', ')}: pinned, setting and relics kept; their ${locked.size} relics are locked for every other team`,
    )
  for (const [t, vs] of kitVariants)
    console.log(`  kit variants searched for ${t}: ${vs.map(v => `${v.member}.${v.option} in {${v.values.join(', ')}}`).join('; ')}`)
  for (let n = 0; n < NODES; n++) {
    for (const id of picksOf[n])
      console.log(
        `  player pick "${id}" searched on node ${n + 1} (every member of each team; default = the first member, NouSR H37-1): ${teamIds.map(t => `${t} {${membersOf(t).join(', ')}}`).join('; ')}`,
      )
  }
  const leadTeams = teamIds.filter(t => leadsOf(t).length)
  if (leadTeams.length)
    console.log(
      `  line-up order searched (Lushaka, the Sunken Seas gives slot 1 +12% ATK; lead=<member>, default = the scenario's first; --no-lead-search): ${leadTeams.map(t => `${t} {${leadsOf(t).join(', ')}}`).join('; ')}`,
    )
  const searchedPolicies = teamIds.flatMap(t => {
    const pv = variantsFor(policyVariants, t)
    return pv ? [[t, pv] as const] : []
  })
  for (const [t, vs] of searchedPolicies)
    console.log(
      `  policy variants searched for ${t}: ${vs.map(v => `${v.name}${v.note ? ` (${v.note}; ${v.source ?? ''})` : ''}`).join('; ')}`,
    )
  for (const n of ctx.notes) console.log(`  note: ${n}`)
  const warnings = new Set<string>()
  for (const e of ctx.entries) for (const u of e.sc.enemies.stage!.stage.unmodelled) warnings.add(`${e.sc.enemies.stage!.stage.id}: ${u}`)
  for (const w of warnings) console.log(`  not modelled: ${w}`)
  console.log(
    `  error bars: ${[...new Set(teamIds.flatMap(t => Array.from({ length: NODES }, (_, n) => errorBar(mode, t, n + 1).note)))].join('; ')}`,
  )
  // Down risk (downrisk.ts; user 2026-12-09): next to every printed roster, computed after its ranking; never priced or ranked.
  const drOpts = downRiskOptions({ flag, arg })
  console.log(`  ${drOpts ? downRiskHeader(drOpts) : 'down risk: off (--no-down-risk)'}`)

  const counts = ctx.entries.map(e => e.sc.enemies.counts)
  const cfg: WorkerConfig = { role: 'sim-worker', teams: refs }
  const pool = new SimPool(entryUrl, cfg, arg('workers') === undefined ? undefined : num('workers', 0))
  const conflicts = (teams: string[]) =>
    conflictsOf(
      ctx,
      teams.map(t => idxOf(t, 0)),
    )
  const downCache = new Map<string, NodeDown>()
  const downStats = { runs: 0, ms: 0 }
  /**
   * P(down) of team x node entries on the given builds: each run once more with its death-risk replay, through the pool (and the sim
   * cache across runs). The replay's own run must equal the priced run `ev` (the recorder only listens), or the run stops.
   */
  const downOf = async (items: Array<{ idx: number; build: Build; ev: TeamEval | undefined }>): Promise<NodeDown[]> => {
    const keyOf = (x: { idx: number; build: Build }) => `${x.idx}|${JSON.stringify(keysOf(ctx, x.idx).map(k => x.build[k]))}`
    const todo = new Map<string, (typeof items)[number]>()
    for (const x of items) if (!downCache.has(keyOf(x))) todo.set(keyOf(x), x)
    if (todo.size) {
      const t = performance.now()
      const list = [...todo]
      const tasks: SimTask[] = list.map(([, x], id) => {
        if (counts[x.idx].length !== 1)
          throw new Error(`down risk: ${tag(x.idx)} runs ${counts[x.idx].length} enemy counts, a stage node runs one`)
        return { id, team: x.idx, relics: relicsFor(ctx, x.build, x.idx), count: counts[x.idx][0], deathRisk: drOpts! }
      })
      const res = await pool.run(tasks)
      list.forEach(([k, x], i) => {
        const o = res[i],
          priced = x.ev && !x.ev.error ? x.ev.stages?.[0] : undefined
        if (!o.error && priced && encode(o.stage) !== encode(priced))
          throw new Error(`down risk: the replayed run of ${tag(x.idx)} [${settingTag(x.idx)}] differs from the priced run`)
        downCache.set(k, nodeDown(o.deathRisk, o.downed, o.error))
      })
      downStats.runs += list.length
      downStats.ms += performance.now() - t
    }
    return items.map(x => downCache.get(keyOf(x))!)
  }
  /** Down risk of rosters (entry per node) on a build per entry; undefined with --no-down-risk. */
  const rosterDowns = async (
    rosters: number[][],
    buildOf: (i: number) => Build,
    evOf: (i: number) => TeamEval | undefined,
  ): Promise<NodeDown[][] | undefined> => {
    if (!drOpts) return undefined
    const flat = await downOf(rosters.flat().map(i => ({ idx: i, build: buildOf(i), ev: evOf(i) })))
    return rosters.map((_, r) => flat.slice(r * NODES, (r + 1) * NODES))
  }
  const downJson = (ds: NodeDown[] | undefined) => ds && { nodes: ds, roster: rosterDown(ds) }
  // The setting check by chance (value-rules.ts; user 2026-12-10, setting-choice-design-2026-12.md 2b / V2).
  const minChance = num('min-chance', DEFAULT_MIN_CHANCE),
    attempts = num('attempts', DEFAULT_ATTEMPTS),
    minRel = num('gate-min', DEFAULT_MIN_REL)
  if (!(minChance >= 0 && minChance <= 1)) throw new Error(`--min-chance takes a chance in [0, 1], got ${minChance}`)
  if (!(Number.isInteger(attempts) && attempts >= 1)) throw new Error(`--attempts takes a whole number >= 1, got ${attempts}`)
  const mcTask: MonteCarloTask = {
    seeds: num('mc-seeds', DEFAULT_MC_SEEDS),
    baseSeed: num('mc-seed', 1),
    crits: true,
    allyTargets: true,
    allyCc: true,
  }
  if (!(Number.isInteger(mcTask.seeds) && mcTask.seeds >= 1 && Number.isInteger(mcTask.baseSeed)))
    throw new Error(`--mc-seeds takes a whole number >= 1 and --mc-seed a whole number; got ${mcTask.seeds} / ${mcTask.baseSeed}`)
  // Early stopping (user 2026-12-14, value-rules.ts LOOK_Z): the setting check and the chance search look at their seeds in four looks.
  const earlyStop = !flag('no-early-stop')
  /** Each build's seeds played so far, by base seed, entry and build (seed i is the same battle whichever look plays it). */
  const mcStore = new Map<string, SeedOutcome[] | { error: string }>()
  const mcStats = { runs: 0, ms: 0, seeds: 0 }
  /** Wall time and seeds played per step (the summary's "time by step" line; 2026-12-25, the third speed pass). */
  const steps: Array<{ step: string; seconds: number; seeds: number }> = []
  let stepAt = { step: '', t: performance.now(), seeds: 0 }
  const step = (name: string) => {
    const now = performance.now()
    if (stepAt.step) steps.push({ step: stepAt.step, seconds: (now - stepAt.t) / 1000, seeds: mcStats.seeds - stepAt.seeds })
    stepAt = { step: name, t: now, seeds: mcStats.seeds }
  }
  /**
   * The first `n` seeds of `task` for team x node entries on the given builds (sim.ts `SimTask.monteCarlo`), through the pool and the
   * sim cache: only the seeds not yet played run, as one task per build from the next seed on.
   */
  const mcPrefix = async (
    items: Array<{ idx: number; build: Build }>,
    n: number,
    task: MonteCarloTask = mcTask,
  ): Promise<Array<SeedOutcome[] | { error: string }>> => {
    const keyOf = (x: { idx: number; build: Build }) =>
      `${task.baseSeed}|${x.idx}|${JSON.stringify(keysOf(ctx, x.idx).map(k => x.build[k]))}`
    const todo = new Map<string, { x: (typeof items)[number]; from: number }>()
    for (const x of items) {
      const k = keyOf(x),
        have = mcStore.get(k)
      if (have === undefined || (Array.isArray(have) && have.length < n))
        todo.set(k, { x, from: have === undefined ? 0 : (have as SeedOutcome[]).length })
    }
    if (todo.size) {
      const t = performance.now()
      const list = [...todo]
      const res = await pool.run(
        list.map(([, { x, from }], id) => {
          if (counts[x.idx].length !== 1)
            throw new Error(`setting check: ${tag(x.idx)} runs ${counts[x.idx].length} enemy counts, a stage node runs one`)
          return {
            id,
            team: x.idx,
            relics: relicsFor(ctx, x.build, x.idx),
            count: counts[x.idx][0],
            monteCarlo: { ...task, seeds: n - from, baseSeed: task.baseSeed + from },
          }
        }),
      )
      list.forEach(([k, { from }], i) => {
        const r = res[i]
        mcStore.set(
          k,
          r.error !== undefined ? { error: r.error } : [...((mcStore.get(k) as SeedOutcome[] | undefined) ?? []), ...r.monteCarlo!],
        )
        mcStats.seeds += n - from
      })
      mcStats.runs += list.length
      mcStats.ms += performance.now() - t
    }
    return items.map(x => {
      const v = mcStore.get(keyOf(x))!
      return Array.isArray(v) ? v.slice(0, n) : v
    })
  }
  /** Every seed of `task` (the reports and the joint search's chances: no early stop). */
  const mcOf = (items: Array<{ idx: number; build: Build }>, task: MonteCarloTask = mcTask) => mcPrefix(items, task.seeds, task)
  // The benefit check (robust.ts): by attempts since 2026-12-25 (user, option B of attempt-pricing-design-2026-12.md), each move's gain
  // the change in the roster's expected banked result after --attempts tries on the setting check's seeds; --gate-by scales: the HP scales.
  const gateBy = arg('gate-by') ?? 'attempts'
  if (gateBy !== 'attempts' && gateBy !== 'scales') throw new Error(`--gate-by takes attempts or scales, got ${gateBy}`)
  const gateSeeds = num('gate-seeds', mcTask.seeds),
    failCycles = num('fail-cycles', cycles)
  if (!(Number.isInteger(gateSeeds) && gateSeeds >= 2)) throw new Error(`--gate-seeds takes a whole number >= 2, got ${gateSeeds}`)
  if (!(failCycles > 0 && Number.isFinite(failCycles)))
    throw new Error(`--fail-cycles takes a positive number of cycles, got ${failCycles}`)
  /** Per build, node x seed attempt values (attempts.ts: MoC game Cycles Used, a node not cleared counting --fail-cycles; PF / AS points). */
  /** As `attemptValuesFor`, a build the sim refuses (or one of whose seeds fails) as `{ error }` instead of stopping the run. */
  const attemptValuesOrError =
    (idxs: number[], n = gateSeeds) =>
    async (builds: Build[]): Promise<Array<number[][] | { error: string }>> => {
      const res = await mcPrefix(
        builds.flatMap(b => idxs.map(i => ({ idx: i, build: b }))),
        n,
      )
      return builds.map((_, bi) => {
        const nodes: number[][] = []
        for (const [k, i] of idxs.entries()) {
          const r = res[bi * idxs.length + k]
          if (!Array.isArray(r)) return { error: `${tag(i)} failed to run (${r.error})` }
          const bad = r.find(x => x.error !== undefined)
          if (bad) return { error: `a seeded attempt of ${tag(i)} failed (${bad.error})` }
          nodes.push(r.map(x => attemptValue(x, mode, failCycles)))
        }
        return nodes
      })
    }
  /** Per build, node x seed attempt values; fail fast when a build cannot be priced (the benefit check's builds all ran before). */
  const attemptValuesFor =
    (idxs: number[], n = gateSeeds) =>
    async (builds: Build[]): Promise<number[][][]> =>
      (await attemptValuesOrError(idxs, n)(builds)).map(v => {
        if (!Array.isArray(v)) throw new Error(`benefit check by attempts: ${v.error}`)
        return v
      })
  /** One benefit check of `rec` against `ref` on the roster entries `idxs` (by attempts, or with the scale judge `judgeB`). */
  const gateOf = (ref: Build, rec: Build, idxs: number[], judgeB?: ReturnType<typeof benefitJudge>): Promise<GateResult> =>
    judgeB
      ? gateMoves(ref, rec, judgeB.valueFor(idxs), { scales: judgeB.scales, minRel: judgeB.minRel, noiseK: judgeB.noiseK })
      : gateByAttempts(ref, rec, attemptValuesFor(idxs), { attempts, mode, minRel, noiseK: num('noise-k', DEFAULT_NOISE_K) })
  const gateJudge = (idxs: number[]) => (gateBy === 'scales' ? benefitJudge(idxs) : undefined)
  const gateRule = (judgeB?: ReturnType<typeof benefitJudge>) =>
    judgeB
      ? `enemy Max HP x ${judgeB.scales.join(' / ')}; a move stays only if its mean gain > ${judgeB.noiseK} x SE over the paired scales (--noise-k, user 2026-12-06) and >= ${(100 * judgeB.minRel).toFixed(1)}% on average`
      : `by attempts (user 2026-12-25): a move stays only if it raises the roster's expected banked result after ${attempts} attempt${attempts === 1 ? '' : 's'} (best of ${attempts}; ${mode === 'moc' ? `game Cycles Used, a node not cleared counting ${failCycles}` : 'points'}) by > ${num('noise-k', DEFAULT_NOISE_K)} x SE (paired bootstrap over ${gateSeeds} seeds, crits / targets / ally CC drawn) and by >= ${(100 * minRel).toFixed(1)}% of the current builds' total`
  type Played = { idx: number; build: Build; ev: TeamEval | undefined }
  /**
   * V2: the pick's chance that one attempt beats the default's result (MoC: fewer cycles than the default's EV clear; PF / AS: >= gate-min
   * more points than the default's median seed), its 95% interval, the verdict, the chance with R attempts and the expected banked result.
   */
  interface Chance {
    ref: BeatRef
    pickFails: boolean
    defFails: boolean
    error?: string
    chance?: ReturnType<typeof chanceToBeat>
    defChance?: ReturnType<typeof chanceToBeat>
    diff?: { diff: number; low: number; high: number }
    preferred?: boolean
    pR?: number
    banked?: number
    pickByCycle?: Array<{ cycles: number; p: number }>
    defByCycle?: Array<{ cycles: number; p: number }>
    pickMedian?: number
    defMedian?: number
    /** Early stopping: the seeds per play the verdict was decided on (fewer than --mc-seeds when an interim look was clear). */
    seeds?: number
    interim?: 'pass' | 'fail'
  }
  /** The check on the first `n` seeds of each play (`n` = --mc-seeds: today's check); `interim`: the early-stop verdict at that look. */
  const chanceAt = async (pick: Played, def: Played, n: number): Promise<Chance & { decided: boolean }> => {
    const [ps, ds] = await mcPrefix([pick, def], n)
    const defStage = def.ev && !def.ev.error ? def.ev.stages?.[0] : undefined
    const ref: BeatRef =
      mode === 'moc'
        ? { mode, ...(defStage?.cleared && defStage.cycle !== undefined && { cycle: defStage.cycle }) }
        : { mode, points: Array.isArray(ds) ? median(ds.map(x => x.points ?? NaN)) : NaN }
    const pickFails = !!pick.ev?.error || !Array.isArray(ps) || ps.some(x => x.error !== undefined)
    const defFails = !!def.ev?.error || !Array.isArray(ds)
    if (!Array.isArray(ps)) return { ref, pickFails, defFails, error: ps.error, decided: true }
    const chance = chanceToBeat(ps, ref, minRel)
    // The fair version (user 2026-12-10): the default's own seeds on the same event; the pick must beat that chance too.
    const defChance = Array.isArray(ds) ? chanceToBeat(ds, ref, minRel) : undefined
    const verdict = defChance ? chancePreferred(chance, defChance, minChance) : undefined
    const defaultValue = ref.mode === 'moc' ? (ref.cycle !== undefined ? gameCycles(ref.cycle) : NaN) : ref.points
    // An interim look decides only when clear at LOOK_Z; its verdict then agrees with today's rule on the same seeds (stricter bounds).
    const last = n >= mcTask.seeds
    const interim = last ? undefined : interimVerdict(chance, defChance, minChance)
    return {
      ref,
      pickFails,
      defFails,
      chance,
      ...(defChance && { defChance }),
      ...(verdict && { diff: verdict.diff }),
      seeds: n,
      ...(interim && { interim }),
      decided: last || interim !== undefined,
      preferred: interim !== undefined ? interim === 'pass' : verdict ? verdict.preferred : chance.low >= minChance,
      pR: withAttempts(chance.p, attempts),
      ...(Number.isFinite(defaultValue) && { banked: expectedBanked(ps, ref, minRel, attempts, defaultValue) }),
      ...(mode === 'moc' && { pickByCycle: clearByCycle(ps), ...(Array.isArray(ds) && { defByCycle: clearByCycle(ds) }) }),
      ...(mode !== 'moc' &&
        Array.isArray(ds) && { pickMedian: median(ps.map(x => x.points ?? NaN)), defMedian: median(ds.map(x => x.points ?? NaN)) }),
    }
  }
  /**
   * Setting checks, all looks at once (one pool call per look for every check still open): each stops at the first clear interim look
   * (value-rules.ts `interimVerdict`) or at the last look, today's check on every seed. `--no-early-stop`: the last look only.
   */
  const chanceChecks = async (list: Array<[Played, Played]>): Promise<Chance[]> => {
    const out = new Array<Chance>(list.length)
    let open = list.map((_, i) => i)
    for (const n of earlyStop ? looksOf(mcTask.seeds) : [mcTask.seeds]) {
      await mcPrefix(
        open.flatMap(i => list[i]),
        n,
      )
      const next: number[] = []
      for (const i of open) {
        const { decided, ...r } = await chanceAt(list[i][0], list[i][1], n)
        if (decided) out[i] = r
        else next.push(i)
      }
      open = next
      if (!open.length) break
    }
    return out
  }
  const pct = (x: number) => `${(100 * x).toFixed(1)}%`
  /** Only the cycles where the chance rises (cumulative), so a long tail of single seeds stays short. */
  const byCycleText = (xs: Array<{ cycles: number; p: number }> | undefined) => {
    const steps = (xs ?? []).filter((x, k, a) => x.p > (k ? a[k - 1].p : 0))
    if (!steps.length) return 'never clears'
    const shown = steps.length > 6 ? [...steps.slice(0, 5), steps[steps.length - 1]] : steps
    return shown.map((x, k) => `${k === 5 && steps.length > 6 ? '... ' : ''}<=${x.cycles}: ${pct(x.p)}`).join(', ')
  }
  const chanceText = (r: Chance): string => {
    if (r.chance === undefined) return `the pick's seeded runs fail (${r.error ?? 'error'})`
    const refText =
      r.ref.mode === 'moc'
        ? r.ref.cycle !== undefined
          ? `the default's ${gameCycles(r.ref.cycle)} Cycles Used`
          : 'the default (no clear)'
        : `the default's median ${Number.isFinite(r.ref.points) ? Math.round(r.ref.points).toLocaleString('en-US') : '-'} pts by ${pct(minRel)}`
    const c = r.chance,
      dc = r.defChance,
      df = r.diff
    return (
      `one attempt beats ${refText}: pick ${c.k}/${c.n} = ${pct(c.p)} (95% ${pct(c.low)}-${pct(c.high)}; needs >= ${pct(minChance)} at the low end)${c.errors ? `, ${c.errors} seeds FAILED to run` : ''}` +
      (dc && df
        ? `, default ${dc.k}/${dc.n} = ${pct(dc.p)}; pick - default ${pct(df.diff)} (95% ${pct(df.low)} to ${pct(df.high)}; needs > 0 at the low end)`
        : ', default seeds failed to run') +
      `; with ${attempts} attempts ${pct(r.pR!)}${dc ? ` (default ${pct(withAttempts(dc.p, attempts))})` : ''}` +
      (r.banked !== undefined
        ? `, expected banked ${r.ref.mode === 'moc' ? `${r.banked.toFixed(2)} cycles` : `${Math.round(r.banked).toLocaleString('en-US')} pts`}`
        : '') +
      (r.interim ? `; stopped early: a clear ${r.interim} after ${r.seeds} of ${mcTask.seeds} seeds each` : '')
    )
  }
  const chanceDetail = (r: Chance): string | undefined =>
    r.chance === undefined
      ? undefined
      : mode === 'moc'
        ? `P(clear by game cycle k) per attempt: pick ${byCycleText(r.pickByCycle)}; default ${byCycleText(r.defByCycle)}`
        : r.pickMedian !== undefined
          ? `median seed points: pick ${Math.round(r.pickMedian).toLocaleString('en-US')}, default ${Math.round(r.defMedian!).toLocaleString('en-US')}`
          : undefined
  /** One node's seeded runs in words: MoC P(clear by game cycle k), PF / AS the share of attempts that clear and the median and 5-95% of the points. */
  const nodeChanceText = (x: SeedOutcome[] | { error: string }): string => {
    if (!Array.isArray(x)) return `error: ${x.error}`
    const failed = x.filter(s => s.error !== undefined).length
    const tail = failed ? ` (${failed} seeds FAILED)` : ''
    if (mode === 'moc') return `${byCycleText(clearByCycle(x))}${tail}`
    const pts = x
      .map(s => s.points ?? NaN)
      .filter(Number.isFinite)
      .sort((a, b) => a - b)
    const q = (f: number) => pts[Math.min(pts.length - 1, Math.floor(f * pts.length))]
    const c = clearShare(x)
    const clears = c ? `clears ${pct(c.p)} (${c.k}/${c.n}, 95% ${pct(c.low)}-${pct(c.high)}), ` : ''
    return pts.length
      ? `${clears}median ${Math.round(median(pts)).toLocaleString('en-US')} pts (5-95% ${Math.round(q(0.05)).toLocaleString('en-US')}-${Math.round(q(0.95)).toLocaleString('en-US')})${tail}`
      : `no points${tail}`
  }
  const chanceJson = (r: Chance) => ({
    ref: r.ref,
    ...(r.chance && { chance: r.chance, preferred: r.preferred, withAttempts: r.pR, attempts, minChance }),
    ...(r.interim && { stoppedEarly: { verdict: r.interim, seeds: r.seeds } }),
    ...(r.defChance && { defaultChance: r.defChance, difference: r.diff }),
    ...(r.banked !== undefined && { expectedBanked: r.banked }),
    ...(r.pickByCycle && { pickByCycle: r.pickByCycle }),
    ...(r.defByCycle && { defaultByCycle: r.defByCycle }),
    ...(r.error && { error: r.error }),
  })
  const better = (a: TeamEval | undefined, b: TeamEval | undefined) =>
    (a && !a.error ? a.sum : -Infinity) > (b && !b.error ? b.sum : -Infinity) + 1e-9
  const out: Record<string, unknown> = {
    prefix,
    mode,
    nodes,
    candidates: teamIds,
    current,
    ...(mode === 'moc' ? { target: STARWARD.target } : {}),
    ...(locked.size && {
      banked: Object.fromEntries(banked.flatMap((t, n) => (t ? [[`n${n + 1}`, t]] : []))),
      lockedRelics: [...locked].sort(),
    }),
    // The searched variants' edits by team and name: value.ts resolves a label's policy=<name> here (upgrade / Recon re-read runs).
    ...(searchedPolicies.length && {
      policyVariants: Object.fromEntries(searchedPolicies.map(([t, vs]) => [t, Object.fromEntries(vs.map(v => [v.name, v.edits]))])),
    }),
  }
  const rank = (result: (t: string, n: number) => NodeResult & ScoreNode) =>
    rankBy(teamIds, NODES, result, conflicts, spec.totals, undefined, banked)
  type A = Assignment<NodeResult & ScoreNode, ReturnType<ModeSpec['totals']>>
  const rangeText = (a: { teams: string[]; nodes: Array<NodeResult & ScoreNode> }) => {
    const [lo, hi] = rosterRange(mode, a.teams, a.nodes.map(spec.perNode))
    return mode === 'moc'
      ? `game ${lo}-${hi} cycles`
      : `game ${Math.round(lo).toLocaleString('en-US')}-${Math.round(hi).toLocaleString('en-US')} pts`
  }
  try {
    step('(0) settings')
    // (0) Every team on every node under every setting, as it is.
    const all = ctx.entries.map(e => e.idx)
    const baseList = await evaluateTeams(
      pool,
      counts,
      all.map(i => ({ team: i, relics: relicsFor(ctx, ctx.original, i) })),
      spec.objective,
    )
    const base = new Map(all.map((i, j) => [i, baseList[j]]))
    for (const [i, e] of base) if (e.error) console.log(`  ERROR ${tag(i)} [${settingTag(i)}]: ${e.error}`)
    const settingRows: unknown[] = []
    const multi = entryOf.some(p => p.some(s => s.length > 1))
    if (multi)
      console.log(
        `\n(0) Settings on current builds (${all.length} sims, ${((performance.now() - t0) / 1000).toFixed(0)} s so far); best per team x node kept (ties keep the first = the scenario's own):`,
      )
    const pairs: Array<{
      row: Record<string, unknown>
      label: string
      c: number
      n: number
      ss: number[]
      best: number
      def: number
      runner: number
    }> = []
    entryOf.forEach((perNode, c) =>
      perNode.forEach((ss, n) => {
        // Played already: replayed under the setting it was cleared with (--banked team@node:setting), else the default; never re-picked.
        if (isBanked(c, n)) {
          chosen[c][n] = bankedSetting[n] ?? defaultOf(ss[0])
          return
        }
        let best = ss[0]
        for (const i of ss) if (better(base.get(i), base.get(best))) best = i
        chosen[c][n] = best // provisional: the x1 pick; 0b keeps it only when it passes against the default (PV-1)
        if (ss.length > 1) {
          console.log(
            `  ${teamIds[c].padEnd(28)} n${n + 1}: ${ss.map(i => `${settingTag(i)} ${fmtEval(spec.objective, base.get(i))}${i === best ? ' <- x1' : ''}`).join(' | ')}`,
          )
          const row: Record<string, unknown> = {
            team: teamIds[c],
            node: n + 1,
            settings: ss.map(i => ({
              setting: settingTag(i),
              result: base.get(i)?.stages?.[0],
              chosen: i === best,
              default: settingOfEntry[i].isDefault,
            })),
          }
          settingRows.push(row)
          let runner = ss.find(i => i !== best)!
          for (const i of ss) if (i !== best && better(base.get(i), base.get(runner))) runner = i
          pairs.push({ row, label: `${teamIds[c]} n${n + 1}`, c, n, ss, best, def: defaultOf(best), runner })
        }
      }),
    )
    out.settingsBase = settingRows
    // Review F-08 / PV-1 / PV-7: the x1 pick is a lucky kill step as often as not. A pick that is not the default replaces the default
    // only when it passes the setting check by chance (user 2026-12-10, V2): one attempt beats the default's result with a chance whose
    // 95% lower bound is >= --min-chance, from seeded runs at the stage's own HP (independent of the x1 run that made the pick).
    if (pairs.length && flag('no-setting-check'))
      console.log('\n(0b) Setting check OFF (--no-setting-check): the x1 picks are kept unchecked; not for recommendations')
    step('(0b) setting check')
    if (pairs.length && !flag('no-setting-check')) {
      const tC = performance.now()
      const own = (i: number): Played => ({ idx: i, build: subBuild(ctx.original, keysOf(ctx, i)), ev: base.get(i) })
      const checks = pairs.filter(p => p.best !== p.def)
      const checked = new Map(checks.map((p, k) => [p, k]))
      const results = await chanceChecks(checks.map(p => [own(p.best), own(p.def)]))
      console.log(`
(0b) Setting check by chance (user 2026-12-10): a pick other than the default replaces it only when ONE attempt beats the default's result with a chance whose 95% lower bound is >= ${pct(minChance)} (--min-chance) AND above the default's own chance of the same (Newcombe 95% lower bound of the difference > 0); ${mcTask.seeds} seeds (--mc-seeds)${earlyStop ? ` in looks of ${looksOf(mcTask.seeds).join(' / ')}, stopping at a look where the verdict is clear at z = 3 (user 2026-12-14; --no-early-stop plays every seed)` : ', every seed (--no-early-stop)'} at the stage's own HP, enemy targets, crits, the enemies' targets of allies and their Imprisonment of allies drawn; current builds; the default stays the fallback (${((performance.now() - tC) / 1000).toFixed(0)} s)`)
      for (const p of pairs) {
        const head = `  ${p.label.padEnd(32)} `
        if (p.best === p.def) {
          console.log(`${head}x1 pick = the default ${settingTag(p.def) || '(default)'}`)
          continue
        }
        const r = results[checked.get(p)!]
        const d = adoptSetting({
          pick: p.best,
          def: p.def,
          ...(r.chance && { preferred: r.preferred }),
          pickFails: r.pickFails,
          defFails: r.defFails,
        })
        chosen[p.c][p.n] = d.chosen
        ;(p.row.settings as Array<{ chosen: boolean }>).forEach((x, k) => {
          x.chosen = p.ss[k] === d.chosen
        })
        p.row.adoption = {
          x1Pick: settingTag(p.best),
          default: settingTag(p.def),
          chosen: settingTag(d.chosen),
          why: d.why,
          ...chanceJson(r),
        }
        console.log(
          `${head}${settingTag(p.best)} vs the default ${settingTag(p.def) || '(default)'}: ${d.why === 'passed' ? 'PASSES -> played' : d.why === 'default fails' ? 'the default fails to run -> pick played' : 'does not pass -> the DEFAULT is played'}; ${chanceText(r)}`,
        )
        const detail = chanceDetail(r)
        if (detail) console.log(`${''.padEnd(head.length)}${detail}`)
      }
    }
    // Review PV-2: the settings the step-1 baseline is ranked under (the roster verdicts compare a later setting change with these).
    const baseChosen = chosen.map(p => [...p])

    step('(1) current builds')
    console.log(`\n(1) Current builds, each team on each node (best setting):`)
    printMatrix(teamIds, i => `${fmtEval(spec.objective, base.get(i))}${settingTag(i) ? ` [${settingTag(i)}]` : ''}`, idxOf)
    const baseRank = rank((t, n) => spec.node(base.get(idxOf(t, n))))
    const baseRosters = bestPerRoster(baseRank.ranked)
    const baseDowns = await rosterDowns(
      baseRosters.slice(0, 12).map(a => a.teams.map((t, n) => idxOf(t, n))),
      () => ctx.original,
      i => base.get(i),
    )
    console.log('\nRosters on current builds (best assignment of each roster):')
    printRanking(baseRosters, 12, baseDowns)
    for (const u of baseRank.unfieldable.filter((x, i, a) => a.findIndex(y => y.why.join() === x.why.join()) === i).slice(0, 6))
      console.log(`  not fieldable: ${u.teams.join(' + ')}: ${u.why[0]}`)
    out.base = {
      matrix: matrixJson(teamIds, idxOf, base),
      rosters: baseRosters.map((a, k) => ({ ...assignJson(a), ...(baseDowns?.[k] && { downRisk: downJson(baseDowns[k]) }) })),
    }
    if (arg('check-moves')) {
      // Moves the user already made (or is weighing), checked like a recommendation: --rosters "t1,t2,t3" (node order) and
      // --check-moves "team/member=uid,uid;..." = the relics the member would wear INSTEAD of the current ones. Each move
      // from that alternative to the current build is undone in turn at every HP scale (robust.ts).
      const teams = (arg('rosters') ?? '')
        .split(';')[0]
        .split(',')
        .map(t => t.trim())
        .filter(Boolean)
      if (teams.length !== NODES) throw new Error('--check-moves needs --rosters "team1,team2,team3" (one roster, node order)')
      const idxs = teams.map((t, n) => idxOf(t, n))
      const keys = idxs.flatMap(i => keysOf(ctx, i))
      const cur = subBuild(ctx.original, keys)
      const alt = subBuild(ctx.original, keys)
      for (const part of arg('check-moves')!
        .split(';')
        .map(x => x.trim())
        .filter(Boolean)) {
        const [who, list] = part.split('=')
        const k = keys.find(x => rosterLabel(x) === who.trim())
        if (!k) throw new Error(`--check-moves: no member "${who}" in this roster (${keys.map(rosterLabel).join(', ')})`)
        for (const uid of list.split(',').map(x => x.trim())) alt[k][ctx.relicOf(uid).slot] = uid
      }
      const judgeB = gateJudge(idxs)
      try {
        const g = await gateOf(alt, cur, idxs, judgeB)
        console.log('')
        console.log(
          `Check of the current build against --check-moves (${teams.map((t, n) => `n${n + 1} ${t} [${settingTag(idxOf(t, n))}]`).join(', ')}; ${gateRule(judgeB)}):`,
        )
        printGate(g)
        out.checkMoves = { teams, alternative: alt, gateBy, kept: g.kept, dropped: g.dropped }
      } finally {
        await judgeB?.close()
      }
      return
    }
    if (flag('no-optimize')) return

    // (2) Each team x node on its own (chosen settings only).
    const spd = makeSpd(ctx)
    const sharedCache = new Map<string, TeamEval>()
    const baseline = all.map(i => base.get(i)!.sum)
    const judge = makeRosterEvaluator(pool, counts, ctx.relicOf, baseline, spec.objective, sharedCache)
    // 1b (user 2026-12-10): relics are searched for the x1 pick AND its default, so each play is judged on its own best build.
    const live = [...new Set([...chosen.flat(), ...pairs.flatMap(p => [p.best, p.def])])]
      .sort((a, b) => a - b)
      .filter(i => !base.get(i)!.error)
    const liveKeys = live.flatMap(i => keysOf(ctx, i))
    step('(2) weights and per-team searches')
    const tW = performance.now()
    const w = await memberWeights(ctx, pool, counts, spec.objective, liveKeys, ctx.original, base)
    console.log(`\n(2) Proxy weights: ${w.probes} probe builds in ${((performance.now() - tW) / 1000).toFixed(0)} s`)
    if (w.filled.length)
      console.log(
        `    measured with a baseline piece in each empty slot (maintenance plan 2.3): ${w.filled.map(f => `${rosterLabel(f.key)} ${f.slot} ${f.uid}`).join(', ')}`,
      )
    const setPlans = setPlansOf(ctx, liveKeys, num('set-plans', 4))
    const pruneTol = num('prune-tol', 0.005)
    const pruneFor = (roster: boolean) =>
      flag('no-prune')
        ? {}
        : { prune: { original: ctx.original, keep: (e: Evaluation, ref: Evaluation) => spec.keep(e, ref, pruneTol, roster) } }
    const perSlot = { sameSet: num('same-set', 3), otherSet: num('other-set', 2) }
    const floorOf = (keys: string[], b: Build) => Object.fromEntries(keys.map(k => [k, Math.min(spd(k, ctx.original[k]), spd(k, b[k]))]))
    const indep = new Map<number, { best: Build; res?: SearchResult }>()
    const teamOfEntry = (i: number) => entryOf.findIndex(p => p.some(ss => ss.includes(i)))
    const reuseFile = arg('entry-builds')
      ? (JSON.parse(readFileSync(arg('entry-builds')!, 'utf8')) as {
          independent?: { entries: Record<string, Record<string, Record<string, string>>> }
          entries?: Record<string, Record<string, Record<string, string>>>
        })
      : undefined
    const reuse = reuseFile && { entries: reuseFile.independent?.entries ?? reuseFile.entries ?? {} }
    const tS = performance.now()
    // What step 2 may not use for an entry: the banked teams' relics, and for a team of the current roster its roster-mates' relics
    // (the roster it is fielded in; review of 2026-12-10: the 1b build of n1_video borrowed Anaxa's and Yao Guang's pieces).
    const mateKeys = (c: number) =>
      current.includes(teamIds[c]) ? current.filter(t => t !== teamIds[c]).flatMap(t => keysOf(ctx, entryOf[teamIds.indexOf(t)][0][0])) : []
    const excludeOf = (i: number) =>
      excludedFor(new Set([...locked, ...relicsOf(ctx.original, mateKeys(teamOfEntry(i)))]), ctx.original, keysOf(ctx, i))
    await Promise.all(
      live.map(async i => {
        const keys = keysOf(ctx, i)
        const start = subBuild(ctx.original, keys)
        if (keys.some(k => bankedKeys.has(k))) {
          indep.set(i, { best: start })
          return
        } // banked: kept as it cleared
        const prev = reuse?.entries[tag(i)]
        if (prev) {
          indep.set(i, { best: Object.fromEntries(keys.map(k => [k, { ...prev[splitKey(k)[1]] }])) })
          return
        }
        const r = await searchTwoPhase(ctx, {
          keys,
          start,
          weights: w.weights,
          setPlans,
          evaluate: judge.evaluate,
          budget: num('budget-entry', 200),
          freeBudget: 0,
          spdFloor: floorOf(keys, start),
          spd,
          perSlot,
          requireProxyGain: !flag('no-proxy-filter'),
          ...pruneFor(false),
          exclude: excludeOf(i),
        })
        indep.set(i, { best: r.safe.best, res: r.safe })
      }),
    )
    // Entry order, not search-finish order, so settingsOptimized / independent.entries are the same on every run.
    const searched = [...indep].sort((a, b) => a[0] - b[0])
    indep.clear()
    for (const [i, x] of searched) indep.set(i, x)
    await judge.evaluate([...indep.values()].map(x => x.best))
    // Chance search (header; user 2026-12-10): the x1 pick's relics searched once more by the seeded chance, where EV cannot rank them.
    const chanceBuilt = new Map<number, Build>(),
      chanceRef = new Map<number, { ref: BeatRef; label: string }>()
    const chanceRows: unknown[] = []
    if (!flag('no-setting-check') && !flag('no-chance-search')) {
      const searchTask: MonteCarloTask = { ...mcTask, seeds: num('chance-seeds', 100), baseSeed: mcTask.baseSeed + 1_000_000 }
      const stageOf = (i: number, b: Build) => {
        const ev = judge.teamEval(b, i)
        return ev && !ev.error ? ev.stages?.[0] : undefined
      }
      for (const p of pairs) {
        if (p.best === p.def || !indep.has(p.best) || !indep.has(p.def)) continue
        if (banked.includes(teamIds[p.c])) continue // pinned to its banked node: its other nodes are never played
        const i = p.best,
          keys = keysOf(ctx, i),
          start = indep.get(i)!.best
        const ps = stageOf(i, start),
          ds = stageOf(p.def, indep.get(p.def)!.best)
        if (!ps || !chanceSearchApplies(mode, ps, ds)) continue
        const ref: BeatRef = { mode: 'moc', ...(ds?.cleared && ds.cycle !== undefined && { cycle: ds.cycle }) }
        const tC = performance.now()
        /**
         * Seeds that beat the default, look by look (user 2026-12-14): a build whose EV run loses the start's clear scores 0 whatever
         * its seeds do (chanceScore), so its seeds are not played (exact); with a `bar` (a search step's), a build stops at the first
         * look where even its upper-bound chance cannot get its score above the bar (value-rules.ts `cannotReach`; its score so far
         * is <= bar, so the search does not take it); the others play every seed.
         */
        const score = async (builds: Build[], bar?: number): Promise<Evaluation[]> => {
          const evs = await judge.evaluate(builds)
          const out = builds.map((b, k): Evaluation => ({
            score: 0,
            parts: [0],
            downed: evs[k].downed,
            ...(evs[k].error !== undefined && { error: evs[k].error }),
          }))
          let open = builds.map((_, k) => k).filter(k => evs[k].error === undefined && chanceScore(0, stageOf(i, builds[k]), ps) > 0)
          const N = searchTask.seeds
          for (const n of earlyStop && bar !== undefined ? looksOf(N) : [N]) {
            const seeds = await mcPrefix(
              open.map(k => ({ idx: i, build: builds[k] })),
              n,
              searchTask,
            )
            const next: number[] = []
            open.forEach((k, j) => {
              const sk = seeds[j]
              if (!Array.isArray(sk)) {
                out[k] = { ...out[k], error: sk.error }
                return
              }
              const beat = chanceToBeat(sk, ref, minRel).k
              if (n < N && !cannotReach(beat, n, N, bar!)) {
                next.push(k)
                return
              }
              out[k] = { ...out[k], score: chanceScore(beat, stageOf(i, builds[k]), ps), parts: [beat] }
            })
            open = next
            if (!open.length) break
          }
          return out
        }
        const r = await searchTwoPhase(ctx, {
          keys,
          start,
          weights: w.weights,
          setPlans,
          evaluate: score,
          budget: num('chance-budget', 60),
          freeBudget: 0,
          spdFloor: floorOf(keys, start),
          spd,
          perSlot,
          requireProxyGain: false,
          minGain: num('chance-min-gain', 0.1),
          exclude: excludeOf(i),
        })
        const k0 = r.safe.start.parts[0],
          n = searchTask.seeds
        const searched = r.safe.final.parts[0] > k0 ? r.safe.best : start
        // Revert pass (revert.ts): moves EV wanted but the chance does not need go back to the account's pieces (ties revert).
        const rv = await revertWhileNotWorse(searched, ctx.original, keys, excludeOf(i), async bs => (await score(bs)).map(e => e.score))
        const final = rv.build,
          k1 = (await score([final]))[0].parts[0]
        const took = JSON.stringify(final) !== JSON.stringify(start)
        const label = ref.cycle !== undefined ? `${gameCycles(ref.cycle)} Cycles Used` : 'result (no clear)'
        console.log(
          `  chance search ${tag(i)} [${settingTag(i)}]: ${k0}/${n} -> ${k1}/${n} search seeds beat the default's ${label}; ${r.safe.evaluations} + ${rv.evaluations} builds (search + revert, ${rv.reverted.length} reverted), ${((performance.now() - tC) / 1000).toFixed(0)} s${took ? '' : '; step 2 build kept'}`,
        )
        if (took) {
          printDiff(keys, start, final, rosterLabel, spd, l => console.log(`  ${l}`))
          indep.set(i, { best: final })
        }
        // Held either way: EV cannot rank builds that keep this clear, so the joint prune and the EV benefit check would undo
        // EV-neutral moves the chance depends on (probe 6: Rin's 4-piece Eagle, 32% -> 8.5% per attempt).
        chanceBuilt.set(i, final)
        chanceRef.set(i, { ref, label })
        chanceRows.push({
          entry: tag(i),
          setting: settingTag(i),
          searchSeeds: n,
          baseSeed: searchTask.baseSeed,
          before: k0,
          after: k1,
          evaluations: r.safe.evaluations + rv.evaluations,
          reverted: rv.reverted.map(x => ({ ...x, key: rosterLabel(x.key) })),
          changed: took,
          ...(took && { build: Object.fromEntries(keys.map(k => [splitKey(k)[1], final[k]])) }),
        })
      }
      if (chanceRows.length) out.chanceSearch = chanceRows
    }
    // Settings re-checked on the optimized build: the same relics under the node's other settings.
    const moved = (b: Build, from: number, to: number): Build =>
      Object.fromEntries(Object.entries(b).map(([k, s]) => [rosterKey(to, splitKey(k)[1]), { ...s }]))
    const recheck: unknown[] = []
    const others = [...indep].flatMap(([i, x]) => {
      const c = teamOfEntry(i),
        n = nodeOfEntry(i)
      if (isBanked(c, n)) return []
      return entryOf[c][n].filter(j => j !== i).map(j => ({ i, j, b: moved(x.best, i, j) }))
    })
    if (others.length) {
      await judge.evaluate(others.map(o => o.b))
      // Per team x node (1b): every setting on every searched build (the x1 pick's and the default's); the best (setting, build) pair at
      // x1 is played when it is the default's, else it must pass the check by chance against the default's best pair (V2).
      const buildFor = (i: number, j: number): Build => (j === i ? indep.get(i)!.best : moved(indep.get(i)!.best, i, j))
      const groups = new Map<string, { c: number; n: number; searchedOn: number[] }>()
      for (const [i] of searched) {
        const c = teamOfEntry(i),
          n = nodeOfEntry(i)
        if (isBanked(c, n)) continue
        const g = groups.get(`${c}|${n}`) ?? { c, n, searchedOn: [] }
        g.searchedOn.push(i)
        groups.set(`${c}|${n}`, g)
      }
      // Each team x node's best pairs first, then every check by chance in one batch (each pair is decided on its own seeds, so the
      // batch gives each the result it gets alone; the looks fill the pool together), then the choices in group order.
      const plans = [...groups.values()].map(({ c, n, searchedOn }) => {
        const cands = searchedOn.flatMap(i => entryOf[c][n].map(j => ({ i, j, b: buildFor(i, j), ev: judge.teamEval(buildFor(i, j), j) })))
        let best = cands[0]
        for (const x of cands) if (better(x.ev, best.ev)) best = x
        const def = defaultOf(best.j)
        let defPair = cands.find(x => x.j === def)!
        for (const x of cands) if (x.j === def && better(x.ev, defPair.ev)) defPair = x
        return { c, n, searchedOn, cands, best, def, defPair, check: best.j !== def && !flag('no-setting-check') }
      })
      const checkedPlans = plans.filter(x => x.check)
      const checkResults = await chanceChecks(
        checkedPlans.map(x => [
          { idx: x.best.j, build: x.best.b, ev: x.best.ev },
          { idx: x.def, build: x.defPair.b, ev: x.defPair.ev },
        ]),
      )
      for (const { c, n, searchedOn, cands, best, def, defPair, check } of plans) {
        const r = check ? checkResults[checkedPlans.findIndex(x => x.c === c && x.n === n)] : undefined
        const d = adoptSetting({
          pick: best.j,
          def,
          ...(r?.chance && { preferred: r.preferred }),
          ...(r && { pickFails: r.pickFails, defFails: r.defFails }),
        })
        const fin = d.chosen === best.j ? best : defPair
        const was = chosen[c][n]
        const row = cands.map(x => ({ setting: settingTag(x.j), build: settingTag(x.i), result: x.ev?.stages?.[0] }))
        recheck.push({
          team: teamIds[c],
          node: n + 1,
          kept: settingTag(fin.j),
          keptBuild: settingTag(fin.i),
          was: settingTag(was),
          x1Pick: settingTag(best.j),
          x1PickBuild: settingTag(best.i),
          default: settingTag(def),
          defaultBuild: settingTag(defPair.i),
          why: d.why,
          ...(r && chanceJson(r)),
          settings: row,
        })
        if (best.j !== def) {
          const head = `  setting check on the optimized builds: ${teamIds[c]}@n${n + 1} `
          console.log(
            `${head}x1 pick ${settingTag(best.j)} (relics searched for ${settingTag(best.i) || '(default)'}; ${fmtEval(spec.objective, best.ev)}) vs the default ${settingTag(def) || '(default)'} (relics searched for ${settingTag(defPair.i) || '(default)'}; ${fmtEval(spec.objective, defPair.ev)}): ${d.why}${r ? `; ${chanceText(r)}` : ''}`,
          )
          const detail = r && chanceDetail(r)
          if (detail) console.log(`${''.padEnd(head.length)}${detail}`)
        }
        // The played pair's build, under its setting's entry; the other searched entries of this team x node leave the table.
        for (const i of searchedOn) if (i !== fin.j) indep.delete(i)
        indep.set(fin.j, { best: fin.b })
        if (fin.i !== fin.j) {
          // Same members under another setting: they keep the proxy weights and set plans measured for the searched entry.
          for (const k of keysOf(ctx, fin.i)) {
            const nk = rosterKey(fin.j, splitKey(k)[1])
            w.weights[nk] = w.weights[k]
            setPlans[nk] = setPlans[k]
          }
        }
        chosen[c][n] = fin.j
        if (fin.j !== was)
          console.log(`  setting changed on the optimized builds: ${teamIds[c]}@n${n + 1} ${settingTag(was)} -> ${settingTag(fin.j)}`)
      }
      out.settingsOptimized = recheck
    }
    // Entries on their chance-searched build (moved or not): held in the joint search, exempt from the EV benefit check.
    const chanceKeys = new Set(
      [...indep]
        .filter(([i, x]) => chanceBuilt.has(i) && JSON.stringify(x.best) === JSON.stringify(chanceBuilt.get(i)))
        .flatMap(([i]) => keysOf(ctx, i)),
    )
    const indepEval = new Map<number, TeamEval>()
    for (const [i, x] of indep) indepEval.set(i, judge.teamEval(x.best, i)!)
    console.log(
      `    searched ${live.length} team x node entries in ${((performance.now() - tS) / 1000).toFixed(0)} s (${judge.teamSims()} team builds simulated so far, SPD floor on)`,
    )
    console.log(
      `\nEach team x node optimized on its own (whole account available${locked.size ? ' but the banked relics' : ''}; a current-roster team leaves its roster-mates' relics; current -> optimized [setting]):`,
    )
    printMatrix(
      teamIds,
      i =>
        `${fmtEval(spec.objective, base.get(i))} -> ${fmtEval(spec.objective, indepEval.get(i))}${settingTag(i) ? ` [${settingTag(i)}]` : ''}`,
      idxOf,
    )
    const indepRank = rank((t, n) => spec.node(indepEval.get(idxOf(t, n)) ?? base.get(idxOf(t, n))))
    const perRoster = bestPerRoster(indepRank.ranked)
    const indepDowns = await rosterDowns(
      perRoster.slice(0, 12).map(a => a.teams.map((t, n) => idxOf(t, n))),
      i => indep.get(i)?.best ?? ctx.original,
      i => indepEval.get(i) ?? base.get(i),
    )
    console.log('\nRosters on team-by-team optimized builds (optimistic: two teams may want the same relic; best assignment of each):')
    printRanking(perRoster, 12, indepDowns)
    out.independent = {
      matrix: matrixJson(teamIds, idxOf, indepEval),
      rosters: perRoster.map((a, k) => ({ ...assignJson(a), ...(indepDowns?.[k] && { downRisk: downJson(indepDowns[k]) }) })),
      entries: Object.fromEntries(
        [...indep]
          .filter(([i]) => chosen.flat().includes(i))
          .map(([i, x]) => [tag(i), Object.fromEntries(keysOf(ctx, i).map(k => [splitKey(k)[1], x.best[k]]))]),
      ),
      settings: Object.fromEntries(chosen.flatMap(p => p).map(i => [tag(i), settingTag(i)])),
    }

    // (3)+(4) Joint re-optimization of the current roster and the top others.
    const curKey = [...current].sort().join('|')
    const picks: A[] = []
    if (arg('rosters')) {
      for (const r of arg('rosters')!.split(';')) {
        const teams = r.split(',').map(s => s.trim())
        const a = indepRank.ranked.find(x => x.teams.join('|') === teams.join('|'))
        if (!a) throw new Error(`--rosters: "${r}" is not a fieldable assignment of the candidates`)
        picks.push(a)
      }
    } else {
      const curBest = perRoster.find(a => [...a.teams].sort().join('|') === curKey)
      if (curBest) picks.push(curBest)
      else console.log(`  the current roster ${current.join(' + ')} is not fieldable`)
      for (const a of perRoster) {
        if (picks.length >= num('top', 3) + (curBest ? 1 : 0)) break
        if (!picks.includes(a)) picks.push(a)
      }
    }
    const jointFrom = arg('joint-from')
      ? ((
          JSON.parse(readFileSync(arg('joint-from')!, 'utf8')) as {
            joint?: Array<{ teams: string[]; best: Record<string, Record<string, string>> }>
          }
        ).joint ?? [])
      : []
    step('(3) joint search')
    console.log(
      `\n(3) Joint re-optimization of ${picks.length} rosters (relics exclusive inside each roster), SPD floor, then phase B without it`,
    )
    const tJ = performance.now()
    const joint = await Promise.all(
      picks.map(async a => {
        const idxs = a.teams.map((t, n) => idxOf(t, n))
        const keys = idxs.flatMap(i => keysOf(ctx, i))
        const gain = (i: number) => Math.abs((indepEval.get(i)?.sum ?? base.get(i)!.sum) - base.get(i)!.sum)
        const pinnedFirst = (i: number) => (keysOf(ctx, i).some(k => bankedKeys.has(k) || chanceKeys.has(k)) ? 0 : 1)
        const order = [...idxs].sort((x, y) => pinnedFirst(x) - pinnedFirst(y) || gain(y) - gain(x)).flatMap(i => keysOf(ctx, i))
        const optimizedB: Build = {}
        for (const i of idxs) for (const k of keysOf(ctx, i)) optimizedB[k] = { ...(indep.get(i)?.best[k] ?? ctx.original[k]) }
        const spdIn = (uid: string | undefined) => (uid ? (ctx.vec.get(uid)?.SPD ?? 0) : 0)
        const origOk: Build = Object.fromEntries(
          Object.entries(ctx.original).map(([k, s]) => [
            k,
            Object.fromEntries(Object.entries(s).filter(([slot, u]) => !optimizedB[k] || spdIn(u) >= spdIn(optimizedB[k][slot]))),
          ]),
        )
        const merged = mergeBuilds(order, optimizedB, origOk, (member, slot, taken) => {
          const need = spdIn(optimizedB[member][slot])
          let best: string | undefined,
            bv = -Infinity,
            fastest: string | undefined,
            fv = -Infinity
          for (const it of ctx.items) {
            if (it.slot !== slot || taken.has(it.uid) || (locked.has(it.uid) && !bankedKeys.has(member))) continue
            const s = spdIn(it.uid)
            if (s > fv) {
              fv = s
              fastest = it.uid
            }
            if (s < need) continue
            const v = dot(w.weights[member] ?? {}, ctx.vec.get(it.uid)!)
            if (v > bv) {
              bv = v
              best = it.uid
            }
          }
          return best ?? fastest
        })
        const baseTotals = spec.totals(idxs.map(i => spec.node(base.get(i))))
        const aggregate = (evals: TeamEval[]) => {
          const t = spec.totals(evals.map(spec.node))
          return spec.objective === 'score' ? t.points! / Math.max(1, baseTotals.points!) : baseTotals.cost / t.cost
        }
        const jj = makeRosterEvaluator(pool, counts, ctx.relicOf, baseline, spec.objective, sharedCache, aggregate)
        const prevJoint = jointFrom.find(p => p.teams.join('|') === a.teams.join('|'))
        const start = prevJoint
          ? Object.fromEntries(keys.map(k => [k, { ...prevJoint.best[rosterLabel(k)] }]))
          : subBuild(merged.build, keys)
        if (prevJoint) console.log(`  ${a.teams.join(' / ')}: joint search starts from --joint-from's recommended build`)
        for (const k of keys) {
          const s0 = spd(k, ctx.original[k]),
            s1 = spd(k, start[k])
          if (s1 < s0 - 1e-9)
            console.log(
              `  WARNING ${a.teams.join(' / ')}: ${rosterLabel(k)} starts the joint search below the account's SPD (${s0.toFixed(2)} -> ${s1.toFixed(2)}); its floor is the start's`,
            )
        }
        const r = await searchTwoPhase(ctx, {
          keys,
          start,
          weights: w.weights,
          setPlans,
          evaluate: jj.evaluate,
          budget: num('budget-joint', 300),
          freeBudget: num('free-budget', 150),
          spdFloor: floorOf(keys, start),
          spd,
          perSlot,
          requireProxyGain: !flag('no-proxy-filter'),
          ...pruneFor(true),
          frozen: new Set(keys.filter(k => bankedKeys.has(k) || chanceKeys.has(k))),
        })
        await jj.evaluate([subBuild(ctx.original, keys), subBuild(merged.build, keys)])
        const totalsOf = (b: Build) => spec.totals(idxs.map(i => spec.node(jj.teamEval(b, i))))
        return { a, idxs, keys, merged, r, jj, totalsOf, baseTotals }
      }),
    )
    console.log(`    ${((performance.now() - tJ) / 1000).toFixed(0)} s`)

    // (4) Final pass by attempts (finalpass.ts; user 2026-12-25, option B): every slot of each roster's recommended build against the
    // top --final-per-slot free pieces by proxy and the account's own piece, priced by the roster's expected banked result after
    // --attempts tries on the benefit check's seeds (EV proposes, attempts decide: ledger 232, Bronya's Link Rope).
    const finalRows: unknown[] = []
    if (!flag('no-final-pass')) {
      const tF = performance.now()
      const perSlotF = num('final-per-slot', 3)
      if (!(Number.isInteger(perSlotF) && perSlotF >= 1)) throw new Error(`--final-per-slot takes a whole number >= 1, got ${perSlotF}`)
      const looks = earlyStop ? looksOf(gateSeeds) : [gateSeeds]
      const noiseK = num('noise-k', DEFAULT_NOISE_K)
      step('(4) final pass')
      console.log('')
      console.log(
        `(4) Final pass by attempts (user 2026-12-25): each slot against its top ${perSlotF} free pieces by proxy and the account's piece; a piece is taken when it raises the roster's expected banked result after ${attempts} attempt${attempts === 1 ? '' : 's'} by > ${noiseK} x SE over ${gateSeeds} seeds (looks at ${looks.join(' / ')}) and by >= ${(100 * minRel).toFixed(1)}%`,
      )
      for (const j of joint) {
        const start = j.r.safe.best
        const order = spdOrderPairs(ctx, j.keys),
          floor = floorOf(j.keys, start)
        const accept = (b: Build) =>
          order.every(([slow, fast]) => spd(slow, b[slow]) < spd(fast, b[fast])) && j.keys.every(k => spd(k, b[k]) >= floor[k] - 1e-9)
        const candidates = (key: string, slot: string, cur: Build): string[] => {
          const worn = new Set(Object.values(cur).flatMap(x => Object.values(x)))
          const free = (u: string | undefined) => u !== undefined && !worn.has(u) && !locked.has(u)
          const ranked = ctx.items
            .filter(it => it.slot === slot && free(it.uid))
            .map(it => ({ uid: it.uid, v: dot(w.weights[key] ?? {}, ctx.vec.get(it.uid)!) }))
            .sort((a, b) => b.v - a.v || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0))
          const own = ctx.original[key]?.[slot]
          return [...ranked.slice(0, perSlotF).map(x => x.uid), ...(free(own) ? [own!] : [])]
        }
        const fr = await finalPass({
          keys: j.keys.filter(k => !bankedKeys.has(k)),
          start,
          candidates,
          values: (bs, n) => attemptValuesOrError(j.idxs, n)(bs),
          looks,
          attempts,
          mode,
          minRel,
          noiseK,
          lookZ: LOOK_Z,
          accept,
        })
        const desc = (m: FinalMove) =>
          `${rosterLabel(m.key)} ${m.slot} ${m.from || '-'} -> ${m.to}: expected banked ${m.gain.toFixed(2)} ${mode === 'moc' ? 'cycles' : 'pts'} better (SE ${m.se.toFixed(2)})`
        console.log(
          `  ${j.a.teams.join(' / ')}: ${fr.tried} candidate pieces, ${fr.seeds.toLocaleString('en-US')} seeded attempts asked; ${fr.moves.length ? fr.moves.map(desc).join('; ') : 'no piece clearly better'}`,
        )
        // Seed use (maintenance plan 2.11): candidates priced at each look, and where each taken piece stood in its slot's list.
        console.log(
          `    seed use: candidates priced per look ${looks.map((n, i) => `${n}: ${fr.reached[i]}`).join(', ')}${fr.moves.length ? `; taken pieces' place ${fr.moves.map(m => (m.to === ctx.original[m.key]?.[m.slot] ? 'own' : `#${m.rank}`)).join(', ')} (of top ${perSlotF} by proxy + own)` : ''}`,
        )
        if (fr.refused.length)
          console.log(
            `    skipped (the sim refused the build): ${fr.refused.map(x => `${rosterLabel(x.key)} ${x.slot} ${x.uid}: ${x.error.slice(0, 140)}`).join('; ')}`,
          )
        if (fr.moves.length) {
          printDiff(j.keys, start, fr.build, rosterLabel, spd, l => console.log(`    ${l}`))
          j.r.safe.best = fr.build
          await j.jj.evaluate([fr.build])
        }
        finalRows.push({
          roster: j.a.teams,
          tried: fr.tried,
          seeds: fr.seeds,
          reached: looks.map((n, i) => ({ look: n, candidates: fr.reached[i] })),
          refused: fr.refused.map(x => ({ ...x, key: rosterLabel(x.key) })),
          moves: fr.moves.map(m => ({ ...m, key: rosterLabel(m.key) })),
        })
      }
      console.log(`    ${((performance.now() - tF) / 1000).toFixed(0)} s`)
      out.finalPass = finalRows
    }

    // (5) Benefit check (robust.ts): each move of each recommended build, undone, judged by attempts (or at enemy Max HP scales).
    const gates = new Map<number, GateResult>()
    if (!flag('no-gate')) {
      step('(5) benefit check')
      const tG = performance.now()
      const judgeB = gateJudge([...new Set(joint.flatMap(j => j.idxs))])
      try {
        for (const [ji, j] of joint.entries()) {
          // A chance-searched member's moves are judged by the setting check by chance, not here: its build is the reference.
          const ref0 = subBuild(ctx.original, j.keys)
          for (const k of j.keys) if (chanceKeys.has(k)) ref0[k] = { ...j.r.safe.best[k] }
          const g = await gateOf(ref0, j.r.safe.best, j.idxs, judgeB)
          gates.set(ji, g)
          if (JSON.stringify(g.build) !== JSON.stringify(j.r.safe.best)) {
            j.r.safe.best = g.build
            await j.jj.evaluate([g.build])
          }
        }
      } finally {
        await judgeB?.close()
      }
      console.log('')
      console.log(`(5) Benefit check: ${gateRule(judgeB)} (${((performance.now() - tG) / 1000).toFixed(0)} s)`)
    }

    // Down risk of each joint roster on its current and recommended builds (one batch each; after the benefit check set the builds).
    const jointDowns = drOpts
      ? await (async () => {
          const cur = await rosterDowns(
            joint.map(j => j.idxs),
            () => ctx.original,
            i => base.get(i),
          )
          const rec = await downOf(
            joint.flatMap(j => j.idxs.map(i => ({ idx: i, build: j.r.safe.best, ev: j.jj.teamEval(j.r.safe.best, i) }))),
          )
          return joint.map((_, k) => ({ current: cur![k], recommended: rec.slice(k * NODES, (k + 1) * NODES) }))
        })()
      : undefined
    // Chance per attempt of each joint roster's recommended build, per node under its played setting (shown, never priced; user
    // 2026-12-10): the same seeded runs as the setting check.
    const jointChances = flag('no-setting-check')
      ? undefined
      : await mcOf(joint.flatMap(j => j.idxs.map(i => ({ idx: i, build: j.r.safe.best }))))
    // Held entries whose relics moved: EV sees no gain, so the moves are shown with the chance per attempt they buy (check's seeds).
    const heldOf = (j: (typeof joint)[number]) =>
      j.idxs.filter(
        i =>
          chanceRef.has(i) &&
          keysOf(ctx, i).every(k => chanceKeys.has(k)) &&
          keysOf(ctx, i).some(k => JSON.stringify(j.r.safe.best[k]) !== JSON.stringify(ctx.original[k])),
      )
    const heldItems = joint.flatMap(j =>
      heldOf(j).flatMap(i => [
        { idx: i, build: ctx.original },
        { idx: i, build: j.r.safe.best },
      ]),
    )
    const heldSeeds = heldItems.length ? await mcOf(heldItems) : []
    let heldAt = 0
    step('reports')
    const reports: unknown[] = []
    for (const j of joint) {
      const { a, idxs, keys, r, jj, totalsOf } = j
      const orig = subBuild(ctx.original, keys)
      const jd = jointDowns?.[joint.indexOf(j)]
      const tb = totalsOf(orig),
        tm = totalsOf(j.merged.build),
        ts = totalsOf(r.safe.best),
        tf = r.free ? totalsOf(r.free.best) : undefined
      console.log(
        `\n${'='.repeat(110)}\nRoster ${a.teams.map((t, n) => `node ${n + 1}: ${t}${settingTag(idxs[n]) ? ` [${settingTag(idxs[n])}]` : ''}`).join(', ')}\n${'='.repeat(110)}`,
      )
      // Review PV-5: a policy variant is an instruction to the player: its rules in words, per node that plays one.
      for (let n = 0; n < NODES; n++) if (policyText(idxs[n])) console.log(`  node ${n + 1} plays policy ${policyText(idxs[n])}`)
      const row = (name: string, b: Build, t: ReturnType<typeof totalsOf>) =>
        console.log(
          `  ${name.padEnd(30)} ${idxs.map(i => fmtEval(spec.objective, jj.teamEval(b, i)).padEnd(24)).join(' ')} total ${spec.describe(t)}`,
        )
      console.log(`  ${''.padEnd(30)} ${idxs.map((i, n) => `node ${n + 1}: ${ctx.entries[i].team.id}`.padEnd(24)).join(' ')}`)
      row('current builds', orig, tb)
      row('merged team-by-team optima', j.merged.build, tm)
      row('joint, SPD floor (recommended)', r.safe.best, ts)
      if (r.free && tf) row('+ SPD-lowering moves', r.free.best, tf)
      const changedTeams = [
        ...new Set(
          keys.filter(k => JSON.stringify(r.safe.best[k]) !== JSON.stringify(orig[k])).map(k => ctx.entries[splitKey(k)[0]].team.id),
        ),
      ]
      const nodesOf = (b: Build) => idxs.map(i => spec.node(jj.teamEval(b, i)))
      // Same roster, same settings: only relics move, so the noise rule (benefit check above) judges them, not the bar (F-07).
      const v = verdict(
        mode,
        a.teams.map((t, n) => ({
          node: n + 1,
          fromTeam: t,
          toTeam: t,
          from: spec.perNode(nodesOf(orig)[n]),
          to: spec.perNode(nodesOf(r.safe.best)[n]),
          swapped: false,
          relics: changedTeams.includes(t),
        })),
      )
      console.log(
        `  error bars: current ${rangeText({ teams: a.teams, nodes: nodesOf(orig) })}; recommended ${rangeText({ teams: a.teams, nodes: nodesOf(r.safe.best) })}`,
      )
      const held = keys.filter(k => chanceKeys.has(k)).map(rosterLabel)
      if (held.length)
        console.log(
          `  chance-searched in step 2 (held in the joint search, not EV benefit-checked; the setting check by chance judged them): ${held.join(', ')}`,
        )
      const heldRows = heldOf(j).map(i => {
        const [cur, rec] = [heldSeeds[heldAt++], heldSeeds[heldAt++]]
        if (!Array.isArray(cur) || !Array.isArray(rec))
          return { entry: tag(i), error: ((Array.isArray(cur) ? rec : cur) as { error: string }).error }
        const { ref, label } = chanceRef.get(i)!,
          c = chanceToBeat(cur, ref, minRel),
          b = chanceToBeat(rec, ref, minRel),
          d = newcombe(b.k, b.n, c.k, c.n)
        console.log(
          `  relic moves for the chance (EV sees none): ${tag(i)}: one attempt beats the default's ${label}: current relics ${c.k}/${c.n} = ${pct(c.p)} -> recommended ${b.k}/${b.n} = ${pct(b.p)} (difference ${pct(d.diff)}, 95% ${pct(d.low)} to ${pct(d.high)})`,
        )
        return { entry: tag(i), current: { k: c.k, n: c.n }, recommended: { k: b.k, n: b.n }, difference: d, raises: d.low > 0 }
      })
      // The moves are recommended for the chance only when they raise it (Newcombe lower bound of the difference > 0, the setting
      // check's fair rule, user 2026-12-10); otherwise the team keeps its relics (MoC 1037 n1 2026-12-19: 52% -> 37%, ledger P57).
      const raising = heldRows.filter(h => 'raises' in h && h.raises).map(h => h.entry)
      const notRaising = heldRows.filter(h => !('raises' in h && h.raises)).map(h => h.entry)
      const forChance =
        (raising.length
          ? `; EV verdict only: the relic moves of ${raising.join(', ')} are recommended for the chance per attempt (line above)`
          : '') +
        (notRaising.length
          ? `; NOT recommended: the relic moves of ${notRaising.join(', ')} do not clearly raise the chance per attempt (line above): keep that team's current relics`
          : '')
      console.log(
        `  build verdict: ${v.text}${forChance} (teams changed: ${changedTeams.join(', ') || 'none'})${r.safe.stoppedBy === 'budget' ? '; search NOT converged (stopped by its budget): the best found, not the optimum (review F-11)' : ''}`,
      )
      if (jd) {
        console.log(`  down risk, recommended build (not priced): ${rosterLine(jd.recommended)}`)
        for (let n = 0; n < NODES; n++) console.log(`    ${nodeDetail(jd.recommended[n], n + 1)}`)
        const notes = [
          ...new Set(jd.recommended.flatMap(d => (d.kind === 'error' ? [] : d.notes)).filter(x => !x.startsWith('negative HP allowed'))),
        ]
        if (notes.length) console.log(`    replay notes: ${notes.join('; ')}`)
        if (encode(jd.current) !== encode(jd.recommended)) console.log(`  down risk, current builds: ${rosterLine(jd.current)}`)
      }
      const jc = jointChances?.slice(joint.indexOf(j) * NODES, (joint.indexOf(j) + 1) * NODES)
      if (jc)
        console.log(
          `  chance per attempt, recommended build (not priced; ${mcTask.seeds} seeds, crits and targets drawn): ${jc.map((x, n) => `n${n + 1} ${nodeChanceText(x)}`).join(' | ')}`,
        )
      if (j.merged.lost.length)
        console.log(
          `  relic conflicts resolved at the joint start: ${j.merged.lost.map(l => `${rosterLabel(l.member)} ${l.slot} wanted ${l.wanted}, got ${l.got}`).join('; ')}`,
        )
      console.log(
        `  search: ${r.safe.evaluations} builds (${r.safe.stoppedBy}, ${r.safe.passes} passes${r.safe.filled.length ? `; empty slots started from a baseline piece: ${r.safe.filled.map(c => `${rosterLabel(c.member)} ${c.slot} ${c.to}`).join(', ')}` : ''})${r.free ? `, phase B ${r.free.evaluations} builds (${r.free.stoppedBy})` : ''}`,
      )
      const g = gates.get(joint.indexOf(j))
      if (g) {
        console.log('')
        printGate(g)
      }
      console.log('\nMoves of the joint search from the merged start (gain = relative change in the roster objective):')
      printMoves(r.first.moves, j.merged.build, rosterLabel, spd)
      if (r.pruned?.length)
        console.log(
          `  pruned (put back to the account's piece: within --prune-tol per node, roster target not worse): ${r.pruned.map(p => `${rosterLabel(p.member)} ${p.slot} ${p.from}→${p.to}`).join('; ')}`,
        )
      const flags: string[] = []
      console.log('')
      const preds = printBuilds(ctx, keys, orig, r.safe.best, rosterLabel, flags)
      if (r.free) {
        console.log(
          '\nSPD-LOWERING changes (phase B from the recommended build, no-ops pruned; NOT recommended until the SPD question is settled):',
        )
        printDiff(keys, r.safe.best, r.free.best, rosterLabel, spd)
      }
      for (let n = 0; n < NODES; n++) {
        const s = settingOfEntry[idxs[n]]
        if (s.stageBuff !== undefined && s.buffModelled === false)
          flags.push(`node ${n + 1}: the chosen buff "${s.stageBuffName}" is NOT modelled (ran without effect)`)
      }
      console.log('\nFlags:')
      for (const f of flags.length ? flags : ['(none)']) console.log(`  - ${f}`)
      reports.push({
        teams: a.teams,
        nodes: idxs.map(i => tag(i)),
        settings: idxs.map(i => settingOfEntry[i]),
        policies: idxs.map(i => policyText(i) || null),
        totals: { current: tb, merged: tm, recommended: ts, withSpdLowering: tf },
        // Review F-11: a search that stopped on its budget has not converged; the build is the best found, not the optimum.
        search: {
          stoppedBy: r.safe.stoppedBy,
          evaluations: r.safe.evaluations,
          filled: r.safe.filled,
          passes: r.safe.passes,
          converged: r.safe.stoppedBy === 'converged',
          ...(r.free && { phaseB: { stoppedBy: r.free.stoppedBy, evaluations: r.free.evaluations } }),
        },
        ranges: {
          current: rosterRange(mode, a.teams, nodesOf(orig).map(spec.perNode)),
          recommended: rosterRange(mode, a.teams, nodesOf(r.safe.best).map(spec.perNode)),
        },
        verdict: v,
        changedTeams,
        stages: {
          current: idxs.map(i => jj.teamEval(orig, i)?.stages?.[0]),
          recommended: idxs.map(i => jj.teamEval(r.safe.best, i)?.stages?.[0]),
          withSpdLowering: r.free ? idxs.map(i => jj.teamEval(r.free!.best, i)?.stages?.[0]) : undefined,
        },
        best: Object.fromEntries(keys.map(k => [rosterLabel(k), r.safe.best[k]])),
        pruned: r.pruned,
        moves: r.first.moves.map(m => ({
          member: rosterLabel(m.member),
          description: m.description,
          gain: m.gain,
          changes: m.changes.map(c => ({ ...c, member: rosterLabel(c.member) })),
        })),
        spdLowering:
          r.free &&
          Object.fromEntries(
            keys
              .filter(k => JSON.stringify(r.free!.best[k]) !== JSON.stringify(r.safe.best[k]))
              .map(k => [
                rosterLabel(k),
                { from: r.safe.best[k], to: r.free!.best[k], spd: [spd(k, r.safe.best[k]), spd(k, r.free!.best[k])] },
              ]),
          ),
        predictions: preds as Prediction[],
        flags,
        conflictsResolved: j.merged.lost,
        ...(heldRows.length && { chanceMoves: heldRows }),
        benefitCheck: g && { kept: g.kept, dropped: g.dropped, evaluated: g.evaluated },
        ...(jd && { downRisk: { current: downJson(jd.current), recommended: downJson(jd.recommended) } }),
        ...(jc && {
          chance: jc.map(x =>
            Array.isArray(x)
              ? mode === 'moc'
                ? { byCycle: clearByCycle(x) }
                : { medianPoints: median(x.map(s => s.points ?? NaN)), clear: clearShare(x) }
              : x,
          ),
        }),
      })
    }
    out.joint = reports
    console.log(
      `\n${'='.repeat(110)}\nSummary (recommended = joint, SPD floor; per node and total; ${mode === 'moc' ? `game cycles, full stars at <= ${STARWARD.target}` : 'points'})`,
    )
    const sorted = [...joint].sort((x, y) => x.totalsOf(x.r.safe.best).cost - y.totalsOf(y.r.safe.best).cost)
    for (const j of sorted) {
      const show = (b: Build) => {
        const ns = j.idxs.map(i => spec.node(j.jj.teamEval(b, i)))
        const t = spec.totals(ns)
        const per = ns.map(n =>
          mode === 'moc'
            ? n.cleared && n.cycle !== undefined
              ? String(gameCycles(n.cycle))
              : 'X'
            : Number.isFinite(n.points)
              ? Math.round(n.points).toLocaleString('en-US')
              : 'X',
        )
        return `${per.join('+')} = ${mode === 'moc' ? (Number.isFinite(t.cycles!) ? t.cycles : 'X') : Number.isFinite(t.points!) ? Math.round(t.points!).toLocaleString('en-US') : 'X'}`
      }
      console.log(
        `  ${j.a.teams.join(' / ').padEnd(64)} now ${show(subBuild(ctx.original, j.keys)).padEnd(22)} recommended ${show(j.r.safe.best).padEnd(22)}${j.r.free ? ` +SPD-lowering ${show(j.r.free.best)}` : ''}${[...j.a.teams].sort().join('|') === curKey ? '   <- current roster' : ''}`,
      )
      const jd = jointDowns?.[joint.indexOf(j)]
      if (jd) console.log(`      recommended: ${rosterLine(jd.recommended)}`)
      const slower = j.keys.filter(k => spd(k, j.r.safe.best[k]) < spd(k, ctx.original[k]) - 1e-9)
      if (slower.length)
        console.log(
          `      recommended build lowers SPD vs the account for: ${slower.map(k => `${rosterLabel(k)} ${spd(k, ctx.original[k]).toFixed(1)}->${spd(k, j.r.safe.best[k]).toFixed(1)}`).join(', ')}`,
        )
    }
    step('finalists')
    // Finalists by attempts (user 2026-12-25, option B): each roster's recommended build priced by its expected banked result after
    // --attempts tries (best of k per node, attempts.ts) and, MoC, P(full stars) = the chance the nodes' banked results sum to <= the
    // target, on the benefit check's seeds. A banked node counts its --banked-result (else its EV result) on every seed.
    const bankedRes = parseBankedResult(arg('banked-result'))
    const finalists: Array<{ j: (typeof joint)[number]; perNode: number[]; total: number; pFull?: number; error?: string }> = []
    for (const j of sorted) {
      try {
        const [vals] = await attemptValuesFor(j.idxs)([j.r.safe.best])
        const nodes = vals.map((v, n) => {
          if (!banked[n]) return v
          const ev = spec.node(j.jj.teamEval(j.r.safe.best, j.idxs[n]))
          const fixed =
            bankedRes.get(n + 1) ??
            (mode === 'moc' ? (ev.cleared && ev.cycle !== undefined ? gameCycles(ev.cycle) : failCycles) : ev.points)
          return v.map(() => fixed)
        })
        const perNode = nodes.map(v => expectedBestOf(v, attempts, lowerIsBetter(mode)))
        finalists.push({
          j,
          perNode,
          total: perNode.reduce((t, x) => t + x, 0),
          ...(mode === 'moc' && { pFull: chanceOfTotal(nodes, attempts, STARWARD.target) }),
        })
      } catch (e) {
        finalists.push({ j, perNode: [], total: NaN, error: (e as Error).message })
      }
    }
    const rankF = (x: (typeof finalists)[number]) => (x.error ? Infinity : mode === 'moc' ? -(x.pFull ?? 0) * 1e6 + x.total : -x.total)
    finalists.sort((x, y) => rankF(x) - rankF(y))
    const fmtV = (v: number) => (mode === 'moc' ? v.toFixed(2) : Math.round(v).toLocaleString('en-US'))
    console.log(`
Finalists by attempts (user 2026-12-25): expected banked result after ${attempts} attempt${attempts === 1 ? '' : 's'} per node (best of ${attempts}; ${mode === 'moc' ? `game Cycles Used, a node not cleared counting ${failCycles}; banked nodes at their result` : 'points'}), ${gateSeeds} seeds; ${mode === 'moc' ? `ranked by P(full stars: <= ${STARWARD.target} in total), then the expected total` : 'ranked by the expected total'}`)
    for (const f of finalists) {
      const tagC = [...f.j.a.teams].sort().join('|') === curKey ? '   <- current roster' : ''
      if (f.error) {
        console.log(`  ${f.j.a.teams.join(' / ').padEnd(64)} not priced: ${f.error}${tagC}`)
        continue
      }
      console.log(
        `  ${f.j.a.teams.join(' / ').padEnd(64)} ${f.perNode.map(fmtV).join(' + ')} = ${fmtV(f.total)}${f.pFull !== undefined ? `, P(full stars) ${(100 * f.pFull).toFixed(1)}%` : ''}${tagC}`,
      )
    }
    out.finalists = finalists.map(f => ({
      teams: f.j.a.teams,
      perNode: f.perNode,
      total: f.total,
      ...(f.pFull !== undefined && { pFullStars: f.pFull }),
      ...(f.error && { error: f.error }),
    }))
    // Roster verdicts against the current roster on its current builds (the user's baseline).
    // Baseline = the current roster in its best assignment ON CURRENT BUILDS (step 1), not the assignment its optimized
    // builds prefer (that one can be worse on current builds and would inflate every gain).
    const cur = joint.find(j => [...j.a.teams].sort().join('|') === curKey)
    const curBase = bestPerRoster(baseRank.ranked).find(a => [...a.teams].sort().join('|') === curKey)
    if (cur && curBase) {
      const curTotals = curBase.totals
      console.log(`\nAgainst the current roster on current builds (${spec.describe(curTotals)}):`)
      const verdicts: unknown[] = []
      for (const j of sorted) {
        const ts = j.totalsOf(j.r.safe.best)
        const teamsChanged = [
          ...new Set([
            ...j.a.teams.filter(t => !current.includes(t)),
            ...current.filter(t => !j.a.teams.includes(t)),
            ...j.keys
              .filter(k => JSON.stringify(j.r.safe.best[k]) !== JSON.stringify(ctx.original[k]))
              .map(k => ctx.entries[splitKey(k)[0]].team.id),
            ...j.a.teams.filter((t, n) => curBase.teams[n] !== t),
          ]),
        ]
        // A team's node in this roster when it plays one (a team only in the current roster: node unknown, the widest bar).
        // Per node (F-06 / F-07): a node whose team (or setting) changes from the current roster's carries its bar (quadrature
        // over such nodes); a node with the same team and setting but other relics is judged by the noise rule (benefit check).
        const bestNodes = j.idxs.map(i => spec.node(j.jj.teamEval(j.r.safe.best, i)))
        // PV-2: the baseline's settings as step 1 ranked it (baseChosen), not the live table a step-2 switch has changed.
        const v = verdict(
          mode,
          nodeChanges({
            fromTeams: curBase.teams,
            toTeams: j.a.teams,
            fromSettings: curBase.teams.map((t, n) => settingTag(baseChosen[teamIds.indexOf(t)][n])),
            toSettings: j.idxs.map(settingTag),
            from: curBase.nodes.map(spec.perNode),
            to: bestNodes.map(spec.perNode),
            relics: j.idxs.map(i => keysOf(ctx, i).some(k => JSON.stringify(j.r.safe.best[k]) !== JSON.stringify(ctx.original[k]))),
          }),
        )
        console.log(`  ${j.a.teams.join(' / ').padEnd(64)} ${spec.describe(ts)}: ${v.text}`)
        verdicts.push({ teams: j.a.teams, totals: ts, verdict: v, teamsChanged })
      }
      out.vsCurrent = { current: curTotals, verdicts }
    }
    step('')
    const wall = (performance.now() - t0) / 1000
    console.log(
      `time by step: ${steps.map(x => `${x.step} ${x.seconds.toFixed(0)} s${x.seeds ? ` (${x.seeds.toLocaleString('en-US')} seeds)` : ''}`).join('; ')}`,
    )
    out.steps = steps
    console.log(
      `\n${pool.sims} sims, ${wall.toFixed(0)} s wall, ${((pool.sims / pool.busyMs) * 1000).toFixed(1)} sims/s on ${pool.size} workers`,
    )
    out.sims = pool.sims
    out.wallSeconds = wall
  } finally {
    await pool.close()
    if (mcStats.runs) {
      console.log(
        `setting check by chance: ${mcStats.runs} runs, ${mcStats.seeds.toLocaleString('en-US')} seeds played (${mcTask.seeds} per check${earlyStop ? ', early stop on' : ''}), ${(mcStats.ms / 1000).toFixed(0)} s wall (in the total above)`,
      )
      out.settingCheck = {
        ...mcTask,
        minChance,
        attempts,
        minRel,
        earlyStop,
        runs: mcStats.runs,
        seedsPlayed: mcStats.seeds,
        wallSeconds: mcStats.ms / 1000,
      }
    }
    if (drOpts) {
      console.log(
        `down risk: ${downStats.runs} runs with ${drOpts.trials.toLocaleString('en-US')} replays each, ${(downStats.ms / 1000).toFixed(0)} s wall (in the total above)`,
      )
      out.downRisk = { ...drOpts, note: downRiskHeader(drOpts), runs: downStats.runs, wallSeconds: downStats.ms / 1000 }
    }
    const file = arg('json')
    if (file) {
      writeFileSync(
        file,
        JSON.stringify({
          provenance: runProvenance(ctx.exportPath, [prefix], {
            pfScore: getPfScore(),
            mocScore: getMocScore(),
            policyVariants: basename(arg('policy-variants') ?? DEFAULT_POLICY_VARIANTS),
          }),
          ...out,
        }),
      )
      console.log(`wrote ${file}`)
    }
  }

  /** Sims for the benefit check: the given entries at every enemy Max HP scale, in their own pool (robust.ts; value.ts `scaledJudge`). */
  function benefitJudge(entries: number[]) {
    const scales = arg('gate-scales') ? arg('gate-scales')!.split(',').map(Number) : [...DEFAULT_SCALES]
    const minRel = num('gate-min', DEFAULT_MIN_REL)
    const judge = scaledJudge(
      entryUrl,
      ctx,
      refs,
      entries,
      scales,
      () => spec.objective,
      arg('workers') === undefined ? undefined : num('workers', 0),
    )
    /** Roster value per build and scale (higher is better: points, or minus the cost). */
    const valueFor =
      (idxs: number[]) =>
      async (builds: Build[]): Promise<number[][]> => {
        await judge.ensure(builds.flatMap(b => idxs.map(i => ({ build: b, entry: i }))))
        return builds.map(b =>
          scales.map((_, si) => {
            const t = spec.totals(idxs.map(i => spec.node(judge.teamEval(b, si, i))))
            return spec.objective === 'score' ? t.points! : -t.cost
          }),
        )
      }
    return { scales, minRel, noiseK: num('noise-k', DEFAULT_NOISE_K), valueFor, close: () => judge.close() }
  }
  function printGate(g: GateResult): void {
    const desc = (c: { member: string; slot: string; from: string; to: string }) =>
      `${rosterLabel(c.member)} ${c.slot} ${c.from || '-'}→${c.to || '-'}`
    const unit = mode === 'moc' ? 'cycles' : 'pts'
    const num1 = (x: number) => (Math.abs(x) >= 100 ? Math.round(x).toLocaleString('en-US') : x.toFixed(2))
    const line = (k: { changes: Array<Parameters<typeof desc>[0]>; gains: number[]; mean: number; se?: number }) =>
      k.se !== undefined
        ? `${k.changes.map(desc).join(' + ')}: expected banked ${num1(k.gains[0])} ${unit} better (SE ${num1(k.se)}), ${(100 * k.mean).toFixed(2)}% of the total`
        : `${k.changes.map(desc).join(' + ')}: mean ${(100 * k.mean).toFixed(2)}%, per scale ${k.gains.map(x => (Math.abs(x) >= 100 ? Math.round(x).toLocaleString('en-US') : x.toFixed(1))).join(' / ')}`
    const byAttempts = [...g.kept, ...g.dropped].some(k => k.se !== undefined)
    console.log(
      `Benefit check (each move undone; ${byAttempts ? `the roster's expected banked result after ${attempts} attempt${attempts === 1 ? '' : 's'} it buys` : `roster ${spec.objective === 'score' ? 'points' : 'minus cost'} lost per HP scale`}; ${g.evaluated} builds):`,
    )
    for (const k of g.kept) console.log(`  KEPT     ${line(k)}`)
    for (const k of g.dropped) console.log(`  DROPPED  ${line(k)}`)
    if (!g.kept.length && !g.dropped.length) console.log('  (no moves)')
  }
  function printMatrix(teams: string[], cell: (idx: number) => string, idx: (t: string, n: number) => number): void {
    for (const t of teams)
      console.log(`  ${t.padEnd(28)} ${Array.from({ length: NODES }, (_, n) => `n${n + 1}: ${cell(idx(t, n))}`).join(' | ')}`)
  }
  /** `downs[k]`: the k-th roster's down risk (downrisk.ts), printed on the line under it. */
  function printRanking(list: A[], n: number, downs?: NodeDown[][]): void {
    list.slice(0, n).forEach((a, k) => {
      const per = a.nodes
        .map(x =>
          mode === 'moc'
            ? x.cleared && x.cycle !== undefined
              ? String(gameCycles(x.cycle))
              : 'X'
            : Number.isFinite(x.points)
              ? Math.round(x.points).toLocaleString('en-US')
              : 'X',
        )
        .join('+')
      console.log(
        `  ${spec.describe(a.totals).padEnd(62)} (${per}; ${rangeText(a)})   ${a.teams.map((t, n) => `n${n + 1} ${t}`).join(', ')}${[...a.teams].sort().join('|') === [...current].sort().join('|') ? '   <- current roster' : ''}`,
      )
      if (downs?.[k]) console.log(`      ${rosterLine(downs[k])}`)
    })
  }
  function assignJson(a: A) {
    return {
      teams: a.teams,
      totals: a.totals,
      range: rosterRange(mode, a.teams, a.nodes.map(spec.perNode)),
      nodes: a.nodes,
      settings: a.teams.map((t, n) => settingTag(idxOf(t, n))),
    }
  }
  function matrixJson(teams: string[], idx: (t: string, n: number) => number, m: Map<number, TeamEval>) {
    return Object.fromEntries(
      teams.map(t => [t, Array.from({ length: NODES }, (_, n) => ({ setting: settingTag(idx(t, n)), ...m.get(idx(t, n))?.stages?.[0] }))]),
    )
  }
}
