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
}

export interface CharacterDef {
  id: string
  name: string
  glyph: string
  color: string
  health: number
  walkSpeed: number
  jumpVelocity: number
  attacks: Record<'light' | 'medium' | 'heavy', AttackDef>
  special: AttackDef
  superMove: AttackDef
  moveList: {
    special: string
    super: string
  }
  tagline: string
}

export interface MatchEvent {
  type: 'hit' | 'block' | 'throw' | 'tech' | 'ko' | 'special' | 'super' | 'round' | 'match' | 'timer'
  attackerIndex?: number
  defenderIndex?: number
  damage?: number
  attack?: AttackDef
  round?: number
  winner?: number
  reason?: string
}
