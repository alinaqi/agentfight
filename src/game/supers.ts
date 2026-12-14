import { attackOf } from './attacks'
import type { Contact } from './combat'
import { applyHit } from './hits'
import { STAGE_LEFT, STAGE_RIGHT, type EngineState, type FighterState } from './state'

const WARP_GAP = 56
const COUNTER_RECOVERY = 0.25

/** A counter super is "listening" through its startup and active time. */
export function inCounterStance(f: FighterState): boolean {
  return f.attackKind === 'super' && f.attackPhase !== 'recovery' && attackOf(f)?.style === 'counter'
}

/**
 * A strike into a counter stance is cancelled. Melee is answered with the super itself,
 * unblockable; projectiles are simply absorbed. Throws beat counters.
 */
export function counterContact(state: EngineState, contact: Contact): boolean {
  const defender = state.fighters[1 - contact.attackerIndex]
  if (!inCounterStance(defender) || contact.attack.throw) return false
  state.events.push({ type: 'counter', attackerIndex: defender.index, defenderIndex: contact.attackerIndex })
  if (contact.attack.projectile) return true
  defender.facing = -contact.direction
  defender.attackPhase = 'recovery'
  defender.attackTimer = COUNTER_RECOVERY
  applyHit(state, { attackerIndex: defender.index, attack: defender.char.superMove, direction: defender.facing, blocked: false, impact: contact.impact })
  return true
}

/** Teleport supers reappear behind the target (in front of it when it is cornered). */
export function warpBehind(state: EngineState, f: FighterState): void {
  if (f.warped) return
  f.warped = true
  const target = state.fighters[1 - f.index]
  const side = Math.sign(target.x - f.x) || f.facing
  const behind = target.x + side * WARP_GAP
  const cornered = behind < STAGE_LEFT || behind > STAGE_RIGHT
  f.x = cornered ? target.x - side * WARP_GAP : behind
  f.facing = cornered ? side : -side
}
