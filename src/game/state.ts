import type { AttackDef, CharacterDef, MatchEvent } from './types'

export type FighterAction =
  | 'idle' | 'walk' | 'jump' | 'crouch' | 'dash' | 'backdash'
  | 'attack' | 'special' | 'super' | 'throw'
  | 'block' | 'blockstun' | 'hitstun' | 'juggle' | 'knockdown' | 'wakeup'
  | 'ko' | 'win'

export type AttackKind = 'light' | 'medium' | 'heavy' | 'special' | 'super' | 'throw'

export interface FighterInput {
  left: boolean
  right: boolean
  up: boolean
  down: boolean
  light: boolean
  medium: boolean
  heavy: boolean
  block: boolean
  special: boolean
  super: boolean
}

export interface FighterState {
  index: number
  char: CharacterDef
  hp: number
  meter: number
  x: number
  /** Height above the floor; negative is up. */
  y: number
  vx: number
  vy: number
  facing: number
  state: FighterAction
  /** Seconds spent in the current `state`; drives animation. */
  stateTime: number
  attackKind: AttackKind | null
  attackPhase: 'startup' | 'active' | 'recovery' | null
  attackTimer: number
  attackHasHit: boolean
  /** Hits the current move may still land, and the gap before the next one. */
  hitsLeft: number
  rehit: number
  /** A teleport move has already relocated. */
  warped: boolean
  /** Attack began in the air; landing cancels it. */
  airAttack: boolean
  hitstun: number
  blockstun: number
  onGround: boolean
  specialTimer: number
  superTimer: number
  comboCount: number
  comboDamage: number
  crouching: boolean
  guard: 'high' | 'low' | null
  /** Holding away from the opponent: blocks like Street Fighter. */
  holdBack: boolean
  push: number
  armor: boolean
  heldAttack: number
  buffer: number
  bufferTime: number
  /** Seconds of strike/throw invulnerability (wakeup, backdash). */
  invuln: number
  /** Seconds left in dash, knockdown or wakeup. */
  actionTimer: number
  lastDirection: number
  tapDirection: number
  tapTime: number
}

export interface Projectile {
  owner: number
  attack: AttackDef
  x: number
  y: number
  vx: number
  radius: number
  remaining: number
  hitsLeft: number
  cooldown: number
}

export interface EngineState {
  fighters: [FighterState, FighterState]
  round: number
  scores: [number, number]
  timeLeft: number
  winner: number | null
  state: 'intro' | 'fight' | 'round_end' | 'match_end'
  introTimer: number
  roundEndTimer: number
  /** Winner of the round being shown, -1 for a draw. */
  roundWinner: number | null
  roundReason: 'ko' | 'time' | 'draw' | null
  events: MatchEvent[]
  timeScale: number
  hitstop: number
  shake: number
  impactTime: number
  projectiles: Projectile[]
  lastHit: {
    kind: 'hit' | 'block'
    x: number
    y: number
    damage: number
    defenderIndex: number
    attack: AttackDef | null
  } | null
}

export const FLOOR = 500
export const STAGE_LEFT = 32
export const STAGE_RIGHT = 928
export const ROUND_TIME = 99

export function createFighter(char: CharacterDef, x: number, facing: number, index: number): FighterState {
  return {
    index, char, hp: char.health, meter: 0, x, y: 0, vx: 0, vy: 0,
    facing: facing === 1 ? 1 : -1, state: 'idle', stateTime: 0,
    attackKind: null, attackPhase: null, attackTimer: 0, attackHasHit: false, hitsLeft: 0, rehit: 0, warped: false, airAttack: false,
    hitstun: 0, blockstun: 0, onGround: true, specialTimer: 0, superTimer: 0,
    comboCount: 0, comboDamage: 0, crouching: false, guard: null, holdBack: false,
    push: 0, armor: false, heldAttack: 0, buffer: 0, bufferTime: 0,
    invuln: 0, actionTimer: 0, lastDirection: 0, tapDirection: 0, tapTime: 0
  }
}

export function createMatch(p1: CharacterDef, p2: CharacterDef): EngineState {
  return {
    fighters: [createFighter(p1, 360, 1, 0), createFighter(p2, 600, -1, 1)],
    round: 1, scores: [0, 0], timeLeft: ROUND_TIME, winner: null,
    state: 'intro', introTimer: 1.2, roundEndTimer: 0, roundWinner: null, roundReason: null,
    events: [], timeScale: 1, hitstop: 0, shake: 0, impactTime: 0, projectiles: [], lastHit: null
  }
}

/** Change state and restart its animation clock. */
export function setState(f: FighterState, next: FighterAction): void {
  if (f.state !== next) f.stateTime = 0
  f.state = next
}
