/**
 * The sustain floor (ledger 242, user 2026-12-26 "Build all three"). Pure: no NouSR runtime imports, so `node --test` runs it.
 *
 * The relic screens price a stat by its sim-measured proxy on runs where nobody goes down (F-09), so a stat that only keeps the
 * team alive (Dan Heng PT's ATK, which sizes his shields) reads as nearly worthless there, and a screen happily trades it for SPD
 * or CRIT. On a node decided by survival that loses the fight: MoC 1036 Node 3 went from 61% of drawn runs cleared to 26% when
 * Dan Heng PT's Body main stat moved off ATK%, and to 4% with Body, Sphere and Rope off ATK%, while the no-downs run barely moved.
 * The attempts see the downs but only for the candidates they check, so the screens keep a floor, the way they keep the SPD floor:
 * for a character in `sustain-stats.json`, a piece may not carry less of the sustain stat than the piece it replaces.
 *
 * The amount of the stat a piece carries, in percent of the base stat: its STAT% (main + lines) + 100 x flat STAT / base, where
 * base = the character's base stat + the light cone's at level 80 (what the percentage multiplies). An empty slot carries 0.
 */

export type SustainStat = 'ATK' | 'HP' | 'DEF'
export interface Sustain {
  stat: SustainStat
  /** Character + light cone base stat at level 80. */
  base: number
}

/** The piece's sustain stat in percent of the base stat (stat vectors as proxy.ts `statVec`: `ATK%` in percent, `ATK` flat). */
export function sustainOf(s: Sustain, v: Record<string, number>): number {
  if (!(s.base > 0)) throw new Error(`sustain floor: base ${s.stat} must be positive, got ${s.base}`)
  return (v[`${s.stat}%`] ?? 0) + (100 * (v[s.stat] ?? 0)) / s.base
}

/** True when `piece` carries less of the sustain stat than `worn` (no floor for a character without one). */
export function lowersSustain(s: Sustain | undefined, piece: Record<string, number>, worn: Record<string, number>): boolean {
  return !!s && sustainOf(s, piece) < sustainOf(s, worn) - 1e-9
}

/** The table's entry for a character id, if any (`table` = sustain-stats.json without `_doc`). */
export function sustainStatOf(table: Record<string, unknown>, charId: string): SustainStat | undefined {
  const e = table[charId] as { stat?: string } | undefined
  if (!e) return undefined
  if (e.stat !== 'ATK' && e.stat !== 'HP' && e.stat !== 'DEF') throw new Error(`sustain-stats.json ${charId}: bad stat ${e.stat}`)
  return e.stat
}
