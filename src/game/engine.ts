import type { AttackDef, CharacterDef, MatchEvent } from './types'

export type FighterAction = 'idle' | 'walk' | 'jump' | 'crouch' | 'attack' | 'block' | 'blockstun' | 'ko' | 'special' | 'super' | 'win'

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
  y: number
  vx: number
  vy: number
  facing: number
  state: FighterAction
  attackKind: 'light' | 'medium' | 'heavy' | 'special' | 'super' | null
  attackPhase: 'startup' | 'active' | 'recovery' | null
  attackTimer: number
  attackHasHit: boolean
  hitstun: number
  blockstun: number
  onGround: boolean
  specialTimer: number
  superTimer: number
  comboCount: number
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
  events: MatchEvent[]
  timeScale: number
  hitstop: number
  shake: number
  lastHit: {
    kind: 'hit' | 'block'
    x: number
    y: number
    damage: number
    defenderIndex: number
    attack: AttackDef | null
  } | null
}

export interface HitSpec {
  attackerIndex: number
  attack: AttackDef
  targetX: number
}

export interface HitResult {
  damage: number
  blocked: boolean
  ko: boolean
  super: boolean
}

const GRAVITY = 2400
const SUPER_METER_MAX = 100
const METER_DRAIN_PER_HIT = 4
const CHIP_RATIO = 0.18
const SPECIAL_COST = 25
const SUPER_COST = 100
const COMBO_SCALE_STEP = 0.08
const MAX_COMBO_SCALE = 0.5

export function createFighter(char: CharacterDef, x: number, facing: number, index: number): FighterState {
  return {
    index,
    char,
    hp: char.health,
    meter: 0,
    x,
    y: 0,
    vx: 0,
    vy: 0,
    facing: facing === 1 ? 1 : -1,
    state: 'idle',
    attackKind: null,
    attackPhase: null,
    attackTimer: 0,
    attackHasHit: false,
    hitstun: 0,
    blockstun: 0,
    onGround: true,
    specialTimer: 0,
    superTimer: 0,
    comboCount: 0
  }
}

export function createMatch(p1: CharacterDef, p2: CharacterDef): EngineState {
  return {
    fighters: [createFighter(p1, 360, 1, 0), createFighter(p2, 600, -1, 1)],
    round: 1,
    scores: [0, 0],
    timeLeft: 99,
    winner: null,
    state: 'intro',
    introTimer: 1.2,
    roundEndTimer: 0,
    events: [],
    timeScale: 1,
    hitstop: 0,
    shake: 0,
    lastHit: null
  }
}

export function faceOpponent(f: FighterState, other: FighterState): void {
  if (f.state === 'ko') return
  f.facing = other.x >= f.x ? 1 : -1
}

export function stepFighter(f: FighterState, input: FighterInput, dt: number): void {
  if (f.state === 'ko' || f.state === 'win') return

  if (f.hitstun > 0) {
    f.hitstun -= dt
    return
  }
  if (f.blockstun > 0) {
    f.blockstun -= dt
    if (f.blockstun <= 0) f.state = 'idle'
    return
  }
  if (f.state === 'attack' || f.state === 'special' || f.state === 'super') {
    stepAttack(f, dt)
    return
  }

  f.vx = 0
  if (input.block) {
    f.state = 'block'
  } else if (input.up && f.onGround) {
    f.state = 'jump'
    f.vy = f.char.jumpVelocity
    f.onGround = false
  } else if (input.down) {
    f.state = 'crouch'
  } else if (input.left !== input.right) {
    f.state = 'walk'
    f.vx = input.left ? -f.char.walkSpeed : f.char.walkSpeed
    if (f.vx < 0) f.facing = -1
    if (f.vx > 0) f.facing = 1
  } else {
    f.state = 'idle'
  }

  if (input.light || input.medium || input.heavy) {
    const kind = input.heavy ? 'heavy' : input.medium ? 'medium' : 'light'
    startAttack(f, kind, f.char.attacks[kind])
  }
  if (input.special && f.meter >= SPECIAL_COST) {
    startAttack(f, 'special', f.char.special)
    f.meter -= SPECIAL_COST
  }
  if (input.super && f.meter >= SUPER_COST) {
    startAttack(f, 'super', f.char.superMove)
    f.meter -= SUPER_COST
  }

  f.x += f.vx * dt
  if (f.x > 940) f.x = 940
  if (f.x < 20) f.x = 20
  applyGravity(f, dt)
}

function startAttack(f: FighterState, kind: FighterState['attackKind'], attack: AttackDef): void {
  f.state = kind === 'special' ? 'special' : kind === 'super' ? 'super' : 'attack'
  f.attackKind = kind
  f.attackPhase = 'startup'
  f.attackTimer = attack.startup
  f.attackHasHit = false
  f.comboCount = 0
}

function stepAttack(f: FighterState, dt: number): void {
  f.attackTimer -= dt
  const attack = currentAttack(f)
  if (!attack) {
    f.state = 'idle'
    f.attackKind = null
    f.attackPhase = null
    return
  }
  if (f.attackPhase === 'startup' && f.attackTimer <= 0) {
    f.attackPhase = 'active'
    f.attackTimer = attack.active
  } else if (f.attackPhase === 'active' && f.attackTimer <= 0) {
    f.attackPhase = 'recovery'
    f.attackTimer = attack.recovery
  } else if (f.attackPhase === 'recovery' && f.attackTimer <= 0) {
    f.state = 'idle'
    f.attackKind = null
    f.attackPhase = null
  }
}

function currentAttack(f: FighterState): AttackDef | null {
  if (f.attackKind === 'special') return f.char.special
  if (f.attackKind === 'super') return f.char.superMove
  if (f.attackKind === 'light' || f.attackKind === 'medium' || f.attackKind === 'heavy') {
    return f.char.attacks[f.attackKind]
  }
  return null
}

function applyGravity(f: FighterState, dt: number): void {
  if (f.onGround) {
    f.y = 0
    return
  }
  f.vy += GRAVITY * dt
  f.y += f.vy * dt
  if (f.y >= 0) {
    f.y = 0
    f.vy = 0
    f.onGround = true
    if (f.state === 'jump') f.state = 'idle'
  }
}

export function advanceHitstun(f: FighterState, dt: number): void {
  f.hitstun = Math.max(0, f.hitstun - dt)
}

export function applyHit(state: EngineState, spec: HitSpec): HitResult {
  const attacker = state.fighters[spec.attackerIndex]
  const defender = state.fighters[1 - spec.attackerIndex]
  const blocked = isBlocking(defender)
  const result = blocked
    ? applyBlock(state, spec)
    : applyCleanHit(state, spec)
  if (defender.hp <= 0) {
    defender.hp = 0
    defender.state = 'ko'
    state.events.push({ type: 'ko', attackerIndex: attacker.index, defenderIndex: defender.index })
  }
  return result
}

export function applyCleanHit(state: EngineState, spec: HitSpec): HitResult {
  const attacker = state.fighters[spec.attackerIndex]
  const defender = state.fighters[1 - spec.attackerIndex]
  const scale = Math.max(MAX_COMBO_SCALE, 1 - defender.comboCount * COMBO_SCALE_STEP)
  const damage = Math.round(spec.attack.damage * scale)
  const superHit = spec.attack === defender.char.superMove || attacker.attackKind === 'super'
  defender.hp = Math.max(0, defender.hp - damage)
  defender.hitstun = spec.attack.hitstun
  defender.state = 'blockstun'
  defender.x += spec.targetX * attacker.facing
  defender.meter = Math.max(0, defender.meter - METER_DRAIN_PER_HIT)
  attacker.meter = Math.min(SUPER_METER_MAX, attacker.meter + spec.attack.meterGain)
  defender.comboCount = defender.hitstun > 0 ? defender.comboCount + 1 : 0
  state.events.push({
    type: 'hit',
    attackerIndex: attacker.index,
    defenderIndex: defender.index,
    damage,
    attack: spec.attack
  })
  state.lastHit = {
    kind: 'hit',
    x: defender.x,
    y: defender.y - 30,
    damage,
    defenderIndex: defender.index,
    attack: spec.attack
  }
  state.shake = Math.min(12, state.shake + 4 + damage / 50)
  state.hitstop = superHit ? 0.16 : 0.06
  state.timeScale = 1
  return { damage, blocked: false, ko: defender.hp === 0, super: superHit }
}

export function applyBlock(state: EngineState, spec: HitSpec): HitResult {
  const attacker = state.fighters[spec.attackerIndex]
  const defender = state.fighters[1 - spec.attackerIndex]
  const ratio = spec.attack.chipRatio ?? CHIP_RATIO
  const damage = Math.max(1, Math.round(spec.attack.damage * ratio))
  defender.hp = Math.max(0, defender.hp - damage)
  defender.blockstun = spec.attack.blockstun
  defender.state = 'blockstun'
  attacker.meter = Math.min(SUPER_METER_MAX, attacker.meter + Math.round(spec.attack.meterGain / 2))
  state.events.push({
    type: 'block',
    attackerIndex: attacker.index,
    defenderIndex: defender.index,
    damage,
    attack: spec.attack
  })
  state.lastHit = {
    kind: 'block',
    x: defender.x - 20 * defender.facing,
    y: defender.y - 30,
    damage,
    defenderIndex: defender.index,
    attack: spec.attack
  }
  state.shake = Math.min(12, state.shake + 1)
  state.hitstop = 0.03
  state.timeScale = 1
  return { damage, blocked: true, ko: defender.hp === 0, super: false }
}

export function isBlocking(f: FighterState): boolean {
  return f.state === 'block' || f.state === 'blockstun'
}
