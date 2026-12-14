import { attackOf } from './attacks'
import { overlaps, type Box } from './collision'
import { applyHit } from './hits'
import { stepProjectiles, spawnProjectile } from './projectiles'
import { counterContact, warpBehind } from './supers'
import { FLOOR, STAGE_LEFT, STAGE_RIGHT, type EngineState, type FighterState } from './state'
import type { AttackDef } from './types'

export { FLOOR }
export const BODY_HALF_WIDTH = 26
const PUSHBOX_HALF_WIDTH = 24

export type ImpactFn = (x: number, y: number, blocked: boolean) => void

export interface Contact {
  attackerIndex: number
  attack: AttackDef
  direction: number
  blocked: boolean
  impact: { x: number; y: number }
}

const BODY_HEIGHT = { stand: 164, crouch: 92, air: 120, down: 34 }
const DOWN_STATES = new Set(['knockdown', 'ko'])
const NO_GUARD = new Set(['juggle', 'knockdown', 'wakeup', 'dash', 'backdash', 'hitstun', 'ko'])
const UNTHROWABLE = new Set(['juggle', 'knockdown', 'wakeup', 'hitstun', 'blockstun', 'ko'])

/** Hurtbox: shrinks when crouching, airborne or floored. */
export function body(f: FighterState): Box {
  const feet = FLOOR + f.y
  const height = DOWN_STATES.has(f.state) && f.onGround ? BODY_HEIGHT.down
    : f.crouching ? BODY_HEIGHT.crouch : f.onGround ? BODY_HEIGHT.stand : BODY_HEIGHT.air
  const reach = DOWN_STATES.has(f.state) ? 60 : BODY_HALF_WIDTH
  return { left: f.x - reach, right: f.x + reach, top: feet - height, bottom: feet }
}

/** Grounded fighters cannot walk through each other, but can jump over each other. */
export function separate(a: FighterState, b: FighterState, aWasLeft: boolean): void {
  if (DOWN_STATES.has(a.state) || DOWN_STATES.has(b.state)) return
  const x = body(a)
  const y = body(b)
  if (x.bottom <= y.top + 20 || y.bottom <= x.top + 20) return
  const left = aWasLeft ? a : b
  const right = aWasLeft ? b : a
  const minDistance = PUSHBOX_HALF_WIDTH * 2
  const gap = minDistance - (right.x - left.x)
  if (gap <= 0) return
  left.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT - minDistance, left.x - gap / 2))
  right.x = Math.min(STAGE_RIGHT, left.x + minDistance)
  left.x = right.x - minDistance
}

function defaultHeight(f: FighterState): readonly [number, number] {
  if (!f.onGround) return [5, 78]
  if (f.crouching) return [5, 36]
  return f.attackKind === 'light' ? [92, 125] : [56, 116]
}

/** Hitbox: from just in front of the body out to the move's range, at the move's height. */
export function strikeBox(f: FighterState, move: AttackDef): Box {
  const height = move.height ?? defaultHeight(f)
  const start = f.x + f.facing * 12
  const end = f.x + f.facing * move.range
  const feet = FLOOR + f.y
  return { left: Math.min(start, end), right: Math.max(start, end), top: feet - height[1], bottom: feet - height[0] }
}

function guardLevel(f: FighterState, move: AttackDef): AttackDef['guard'] {
  if (move.guard) return move.guard
  if (!f.onGround) return 'overhead'
  return f.crouching && !move.height ? 'low' : 'mid'
}

/** Guard needs the block button, holding back, or ongoing blockstun, at the right height. */
export function canGuard(f: FighterState, direction: number, level?: AttackDef['guard']): boolean {
  if (!f.onGround || f.facing === direction || f.attackKind || NO_GUARD.has(f.state)) return false
  if (!f.guard && !f.holdBack && f.blockstun <= 0) return false
  const low = f.crouching || f.guard === 'low'
  if (level === 'low') return low
  return level === 'overhead' ? !low : true
}

function throwable(f: FighterState): boolean {
  return f.onGround && f.hitstun <= 0 && f.blockstun <= 0 && !UNTHROWABLE.has(f.state)
}

function strike(state: EngineState, f: FighterState): Contact | null {
  const move = attackOf(f)
  if (f.attackPhase !== 'active' || f.hitsLeft <= 0 || f.rehit > 0 || !move || move.style === 'counter') return null
  if (move.projectile) {
    f.attackHasHit = true
    f.hitsLeft = 0
    spawnProjectile(state, f, move)
    return null
  }
  if (move.style === 'teleport') warpBehind(state, f)
  const target = state.fighters[1 - f.index]
  if (target.invuln > 0 || target.state === 'ko') return null
  if (move.throw && !throwable(target)) return null
  const hitbox = strikeBox(f, move)
  const hurtbox = body(target)
  if (!overlaps(hitbox, hurtbox)) return null
  landed(f, move)
  const blocked = !move.throw && canGuard(target, f.facing, guardLevel(f, move))
  return { attackerIndex: f.index, attack: move, direction: f.facing, blocked, impact: centre(hitbox, hurtbox) }
}

/** Multi-hit moves re-arm after an even share of their active time. */
function landed(f: FighterState, move: AttackDef): void {
  f.attackHasHit = true
  f.hitsLeft -= 1
  f.rehit = move.active / (move.hits ?? 1)
}

function centre(a: Box, b: Box): { x: number; y: number } {
  return { x: (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2, y: (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2 }
}

/** Two simultaneous throws break apart instead of connecting. */
function throwTech(state: EngineState, contacts: Contact[]): boolean {
  if (contacts.length !== 2 || !contacts.every((c) => c.attack.throw)) return false
  for (const f of state.fighters) f.push = -f.facing * 900
  state.events.push({ type: 'tech' })
  return true
}

/** Collect contacts before applying stun so simultaneous strikes can trade. */
export function resolveCombat(state: EngineState, dt: number, onImpact: ImpactFn = () => undefined): void {
  const contacts: Contact[] = []
  for (const f of state.fighters) {
    f.rehit = Math.max(0, f.rehit - dt)
    const contact = strike(state, f)
    if (contact) contacts.push(contact)
  }
  stepProjectiles(state, dt, contacts)
  if (throwTech(state, contacts)) return
  for (const contact of contacts) {
    if (state.fighters[1 - contact.attackerIndex].hp <= 0 || counterContact(state, contact)) continue
    const hit = applyHit(state, { ...contact })
    onImpact(contact.impact.x, contact.impact.y, hit.blocked)
  }
}
