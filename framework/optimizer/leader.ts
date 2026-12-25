/**
 * The team leader a run's kit-option overrides imply (job reset-moc-1037, brief "Leader input").
 *
 * Dan Heng • Permansor Terrae's Technique makes the overworld leader his Bondmate at battle start (NouSR `danHengPT.ts`, framework
 * ledger 64), and since NouSR 82346b4 (AN-R2) the leader also sets Anaxa's Technique Type (`Battle.leader`, scenario
 * `teams[].leader`, default the first member). Starward searches the Bondmate as a kit variant (`dhpt.technique_bondmate=...`), so
 * a variant that names a member is the player walking into the fight with that member: the same run must have that member as its
 * leader, or a team with both (The Herta / Anaxa / Tribbie / DHPT) prices Anaxa's implant for one leader and DHPT's Bondmate for
 * another. `sim.ts` `loadScenario` applies this to every stage run with kit-option overrides (Starward, the value engine, banked
 * replays), so all of them agree.
 *
 * Kept free of NouSR runtime imports so `node --test` runs its test.
 */

/** The kit option that names the Technique Bondmate (Dan Heng • Permansor Terrae, 1414; schema/kit-options/1414.schema.json). */
export const BONDMATE_OPTION = 'technique_bondmate'

/**
 * The leader the overrides imply: the member a `technique_bondmate` override names, else undefined (the scenario's own leader).
 * Two overrides naming different members cannot both be the leader: an error.
 */
export function leaderOf(kitOptions: Record<string, Record<string, unknown>> | undefined): string | undefined {
  const named = new Set<string>()
  for (const [member, opts] of Object.entries(kitOptions ?? {})) {
    const v = opts[BONDMATE_OPTION]
    if (v === undefined) continue
    if (typeof v !== 'string' || v === '')
      throw new Error(`kitOptions: ${member}.${BONDMATE_OPTION} must be a member key, got ${JSON.stringify(v)}`)
    named.add(v)
  }
  if (named.size > 1)
    throw new Error(`kitOptions: ${BONDMATE_OPTION} names ${[...named].join(' and ')}; the overworld leader is one member`)
  return named.values().next().value
}
