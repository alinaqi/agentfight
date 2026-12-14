import type { AttackDef } from './types'
import type { AttackKind, FighterInput, FighterState } from './state'
import { setState } from './state'

export const SPECIAL_COST = 25
export const SUPER_COST = 100
const BUFFER_WINDOW = 0.12

/** Universal close-range grab: light + medium together. Beats guard, loses to jumps and stun. */
export const THROW: AttackDef = {
  damage: 130, range: 64, hitstun: 0.5, blockstun: 0, knockback: 70, meterGain: 10,
  startup: 0.05, active: 0.05, recovery: 0.4, height: [0, 170], throw: true, knockdown: true, launch: 420
}

const RANK: Record<AttackKind, number> = { throw: 0, light: 1, medium: 2, heavy: 3, special: 4, super: 5 }

const BIT = { light: 1, medium: 2, heavy: 4, special: 8, super: 16 } as const

const crouchCache = new WeakMap<AttackDef, AttackDef>()

/** Crouching normals hit low; the crouching heavy is a knockdown sweep. */
function crouching(def: AttackDef, kind: 'light' | 'medium' | 'heavy'): AttackDef {
  const cached = crouchCache.get(def)
  if (cached) return cached
  const low: AttackDef = {
    ...def, height: [4, 46], guard: 'low', range: def.range + 10, launch: undefined, armor: undefined,
    lunge: kind === 'heavy' ? 60 : undefined, knockdown: kind === 'heavy', hitstun: def.hitstun * 0.9
  }
  crouchCache.set(def, low)
  return low
}

export function attackFor(f: FighterState, kind: AttackKind): AttackDef {
  if (kind === 'throw') return THROW
  if (kind === 'special') return f.char.special
  if (kind === 'super') return f.char.superMove
  const def = f.char.attacks[kind]
  return f.crouching && f.onGround && !f.airAttack ? crouching(def, kind) : def
}

export function attackOf(f: FighterState): AttackDef | null {
  return f.attackKind ? attackFor(f, f.attackKind) : null
}

/** Record newly pressed buttons; presses a frame apart combine (for throws). */
export function bufferAttack(f: FighterState, input: FighterInput, dt: number): void {
  const buttons = +input.light | (+input.medium << 1) | (+input.heavy << 2) | (+input.special << 3) | (+input.super << 4)
  const pressed = buttons & ~f.heldAttack
  f.heldAttack = buttons
  f.bufferTime = Math.max(0, f.bufferTime - dt)
  if (f.bufferTime === 0) f.buffer = 0
  if (!pressed) return
  f.buffer |= pressed
  f.bufferTime = BUFFER_WINDOW
}

/** Highest-priority attack the buffered buttons and meter allow. */
export function pickAttack(f: FighterState): AttackKind | null {
  const b = f.buffer
  if (!b) return null
  if (f.onGround && b & BIT.super && f.meter >= SUPER_COST) return 'super'
  if (f.onGround && b & BIT.special && f.meter >= SPECIAL_COST) return 'special'
  if (f.onGround && (b & 3) === 3) return 'throw'
  if (b & BIT.heavy) return 'heavy'
  if (b & BIT.medium) return 'medium'
  return b & BIT.light ? 'light' : null
}

export function startAttack(f: FighterState, kind: AttackKind): void {
  const attack = attackFor(f, kind)
  if (kind === 'super') f.meter -= SUPER_COST
  if (kind === 'special') f.meter -= SPECIAL_COST
  setState(f, kind === 'special' || kind === 'super' || kind === 'throw' ? kind : 'attack')
  f.stateTime = 0
  f.attackKind = kind
  f.attackPhase = 'startup'
  f.attackTimer = attack.startup
  armMove(f, attack)
  f.airAttack = !f.onGround
  f.buffer = 0
  f.armor = attack.armor ?? false
  f.guard = null
  if (f.onGround) f.vx = 0
}

function armMove(f: FighterState, attack: AttackDef): void {
  f.attackHasHit = false
  f.hitsLeft = attack.hits ?? 1
  f.rehit = 0
  f.warped = false
  if (attack.invuln) f.invuln = attack.invuln
}

export function interruptAttack(f: FighterState): void {
  f.attackKind = null
  f.attackPhase = null
  f.attackTimer = 0
  f.armor = false
  f.airAttack = false
}

/** Chain into a stronger move once the current one has made contact. */
export function tryCancel(f: FighterState): boolean {
  if (upgradeToThrow(f)) return true
  if (!f.attackKind || !f.attackHasHit || f.attackPhase === 'startup' || f.airAttack) return false
  const next = pickAttack(f)
  if (!next || next === 'throw' || RANK[next] <= RANK[f.attackKind]) return false
  startAttack(f, next)
  return true
}

/** A jab whose medium partner arrives a frame late still becomes a throw. */
function upgradeToThrow(f: FighterState): boolean {
  if (f.attackKind !== 'light' || f.attackPhase !== 'startup' || !f.onGround) return false
  if (f.stateTime > 0.05 || !(f.buffer & BIT.medium)) return false
  startAttack(f, 'throw')
  return true
}

export function stepAttack(f: FighterState, dt: number): void {
  if (tryCancel(f)) return
  const attack = attackOf(f)
  f.attackTimer -= dt
  if (!attack || f.attackTimer > 0) return
  if (f.attackPhase === 'startup') {
    f.attackPhase = 'active'
    f.attackTimer = attack.active
  } else if (f.attackPhase === 'active') {
    f.attackPhase = 'recovery'
    f.attackTimer = attack.recovery
  } else {
    interruptAttack(f)
    setState(f, f.onGround ? 'idle' : 'jump')
  }
}
