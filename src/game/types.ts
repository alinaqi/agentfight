export interface AttackDef {
  damage: number
  range: number
  hitstun: number
  blockstun: number
  knockback: number
  meterGain: number
  startup: number
  active: number
  recovery: number
  chipRatio?: number
  /** Strike height in world units above the fighter's feet. */
  height?: readonly [bottom: number, top: number]
  guard?: 'mid' | 'low' | 'overhead'
  lunge?: number
  launch?: number
  armor?: boolean
  /** Floors a grounded defender (sweeps, throws, supers). */
  knockdown?: boolean
  /** Unblockable grab that only connects on a grounded, neutral target. */
  throw?: boolean
  projectile?: { speed: number; height: number; radius: number }
  /** Kind of signature move; drives the special rules in supers.ts. */
  style?: MoveStyle
  /** Hits the move can land, spread over its active time (rushes, beams). */
  hits?: number
  /** Seconds of strike invulnerability from the start of the move. */
  invuln?: number
}

/** Counter stance, multi-hit rush, long-range pull, piercing beam, unblockable grab, cross-up warp. */
export type MoveStyle = 'counter' | 'barrage' | 'pull' | 'beam' | 'grab' | 'teleport'

/** Fighting-game archetype that describes how an agent plays. */
export type FighterArchetype = 'All-Rounder' | 'Rushdown' | 'Aerialist' | 'Zoner' | 'Bruiser' | 'Speedster'

export interface CharacterDef {
  id: string
  name: string
  glyph: string
  color: string
  health: number
  walkSpeed: number
  jumpVelocity: number
  /** Play-style classification shown on the select screen and move list. */
  archetype: FighterArchetype
  attacks: Record<'light' | 'medium' | 'heavy', AttackDef>
  special: AttackDef
  superMove: AttackDef
  moveList: {
    special: string
    super: string
  }
  tagline: string
  /** One-paragraph backstory for the agent. */
  story: string
}

export interface MatchEvent {
  type: 'hit' | 'block' | 'throw' | 'tech' | 'counter' | 'ko' | 'special' | 'super' | 'round' | 'match' | 'timer'
  attackerIndex?: number
  defenderIndex?: number
  damage?: number
  attack?: AttackDef
  round?: number
  winner?: number
  reason?: string
}
