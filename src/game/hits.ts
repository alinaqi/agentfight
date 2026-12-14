import { interruptAttack } from './attacks'
import { knockDown, pushVelocity } from './movement'
import { STAGE_LEFT, STAGE_RIGHT, setState, type EngineState, type FighterState } from './state'
import type { AttackDef } from './types'

export interface HitSpec {
  attackerIndex: number
  attack: AttackDef
  /** Unused legacy field kept for callers; knockback comes from the attack. */
  targetX?: number
  direction?: number
  blocked?: boolean
  impact?: { x: number; y: number }
}

export interface HitResult {
  damage: number
  blocked: boolean
  ko: boolean
  super: boolean
}

const SUPER_METER_MAX = 100
const METER_DRAIN_PER_HIT = 4
const CHIP_RATIO = 0.18
const COMBO_SCALE_STEP = 0.1
const MIN_COMBO_SCALE = 0.4
const AIR_POP = 320

export function isBlocking(f: FighterState): boolean {
  return f.state === 'block' || (f.state === 'blockstun' && f.hitstun <= 0 && f.blockstun > 0)
}

export function applyHit(state: EngineState, spec: HitSpec): HitResult {
  const defender = state.fighters[1 - spec.attackerIndex]
  const blocked = spec.blocked ?? isBlocking(defender)
  const result = blocked ? applyBlock(state, spec) : applyCleanHit(state, spec)
  if (defender.hp <= 0) knockOut(state, spec)
  return result
}

function knockOut(state: EngineState, spec: HitSpec): void {
  const defender = state.fighters[1 - spec.attackerIndex]
  defender.hp = 0
  interruptAttack(defender)
  setState(defender, 'ko')
  defender.hitstun = 0
  defender.blockstun = 0
  defender.onGround = false
  defender.vy = -560
  defender.push = pushVelocity(140) * directionOf(state, spec)
  state.hitstop = 0.3
  state.shake = 14
  state.events.push({ type: 'ko', attackerIndex: spec.attackerIndex, defenderIndex: defender.index })
}

function directionOf(state: EngineState, spec: HitSpec): number {
  return spec.direction ?? state.fighters[spec.attackerIndex].facing
}

/** Knock the defender back; a cornered defender pushes the attacker away instead. */
function pushApart(state: EngineState, spec: HitSpec, distance: number): void {
  const attacker = state.fighters[spec.attackerIndex]
  const defender = state.fighters[1 - spec.attackerIndex]
  const direction = directionOf(state, spec)
  const room = direction > 0 ? STAGE_RIGHT - defender.x : defender.x - STAGE_LEFT
  defender.push = pushVelocity(distance) * direction
  if (spec.attack.projectile || room >= distance) return
  attacker.push = -pushVelocity(distance - room) * direction
}

export function applyCleanHit(state: EngineState, spec: HitSpec): HitResult {
  const attacker = state.fighters[spec.attackerIndex]
  const defender = state.fighters[1 - spec.attackerIndex]
  const reeling = defender.hitstun > 0 || defender.state === 'juggle'
  defender.comboCount = reeling ? defender.comboCount + 1 : 1
  const scale = Math.max(MIN_COMBO_SCALE, 1 - (defender.comboCount - 1) * COMBO_SCALE_STEP)
  const damage = Math.round(spec.attack.damage * scale)
  defender.hp = Math.max(0, defender.hp - damage)
  defender.comboDamage = reeling ? defender.comboDamage + damage : damage
  pushApart(state, spec, spec.attack.knockback)
  if (!defender.armor || spec.attack.throw) react(defender, spec.attack)
  defender.meter = Math.max(0, defender.meter - METER_DRAIN_PER_HIT)
  attacker.meter = Math.min(SUPER_METER_MAX, attacker.meter + spec.attack.meterGain)
  const superHit = attacker.attackKind === 'super' || spec.attack === attacker.char.superMove
  record(state, spec, { kind: 'hit', damage })
  state.shake = Math.min(12, state.shake + 4 + damage / 50)
  state.hitstop = superHit ? 0.16 : spec.attack.throw ? 0.1 : 0.06
  return { damage, blocked: false, ko: defender.hp === 0, super: superHit }
}

function react(d: FighterState, attack: AttackDef): void {
  interruptAttack(d)
  d.guard = null
  d.crouching = false
  d.blockstun = 0
  d.hitstun = attack.hitstun
  if (attack.launch || !d.onGround) {
    d.onGround = false
    d.vy = -(attack.launch ?? AIR_POP)
    d.vx = 0
    return setState(d, 'juggle')
  }
  if (attack.knockdown) return knockDown(d)
  setState(d, 'hitstun')
  d.stateTime = 0
}

export function applyBlock(state: EngineState, spec: HitSpec): HitResult {
  const attacker = state.fighters[spec.attackerIndex]
  const defender = state.fighters[1 - spec.attackerIndex]
  const damage = Math.max(1, Math.round(spec.attack.damage * (spec.attack.chipRatio ?? CHIP_RATIO)))
  defender.hp = Math.max(0, defender.hp - damage)
  defender.blockstun = spec.attack.blockstun
  defender.vx = 0
  setState(defender, 'blockstun')
  defender.stateTime = 0
  pushApart(state, spec, spec.attack.knockback * 0.8)
  attacker.meter = Math.min(SUPER_METER_MAX, attacker.meter + Math.round(spec.attack.meterGain / 2))
  record(state, spec, { kind: 'block', damage })
  state.shake = Math.min(12, state.shake + 1)
  state.hitstop = 0.04
  return { damage, blocked: true, ko: defender.hp === 0, super: false }
}

function record(state: EngineState, spec: HitSpec, hit: { kind: 'hit' | 'block'; damage: number }): void {
  const defender = state.fighters[1 - spec.attackerIndex]
  const type = hit.kind === 'hit' && spec.attack.throw ? 'throw' : hit.kind
  state.events.push({ type, attackerIndex: spec.attackerIndex, defenderIndex: defender.index, damage: hit.damage, attack: spec.attack })
  const at = spec.impact ?? { x: defender.x, y: 500 + defender.y - 110 }
  state.lastHit = { kind: hit.kind, x: at.x, y: at.y, damage: hit.damage, defenderIndex: defender.index, attack: spec.attack }
  state.impactTime = 0
  state.timeScale = 1
}
