export type FighterKind = 'idle' | 'walk' | 'jump' | 'crouch' | 'attack' | 'blockstun' | 'ko' | 'special' | 'super' | 'win'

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
  type: 'hit' | 'block' | 'ko' | 'special' | 'super' | 'round' | 'match' | 'timer'
  attackerIndex?: number
  defenderIndex?: number
  damage?: number
  attack?: AttackDef
  round?: number
  winner?: number
  reason?: string
}
