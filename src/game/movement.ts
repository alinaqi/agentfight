import { attackOf, bufferAttack, interruptAttack, pickAttack, startAttack, stepAttack } from './attacks'
import { STAGE_LEFT, STAGE_RIGHT, setState, type FighterInput, type FighterState } from './state'

const GRAVITY = 2400
const PUSH_DECAY = 9
const TAP_WINDOW = 0.22
const DASH = { time: 0.2, speed: 2.6 }
const BACKDASH = { time: 0.26, speed: 2.2, invuln: 0.14 }
const JUMP_CARRY = 1.15
const BACK_WALK = 0.8
export const KNOCKDOWN_TIME = 0.6
export const WAKEUP_TIME = 0.32

const TURNABLE = new Set(['idle', 'walk', 'crouch', 'block'])

export function faceOpponent(f: FighterState, other: FighterState): void {
  if (!f.onGround || !TURNABLE.has(f.state) || f.attackKind || f.hitstun > 0 || f.blockstun > 0) return
  if (other.x !== f.x) f.facing = other.x > f.x ? 1 : -1
}

export function advanceHitstun(f: FighterState, dt: number): void {
  f.hitstun = Math.max(0, f.hitstun - dt)
}

/** Advance one fighter. `lockFacing` keeps them facing the opponent (match play). */
export function stepFighter(f: FighterState, input: FighterInput, dt: number, lockFacing = false): void {
  f.stateTime += dt
  f.invuln = Math.max(0, f.invuln - dt)
  f.holdBack = false
  if (f.state === 'ko' || f.state === 'win') return moveFighter(f, dt)
  bufferAttack(f, input, dt)
  const direction = Number(input.right) - Number(input.left)
  const dash = trackTaps(f, direction, dt)
  if (!lockFacing && direction && f.onGround && TURNABLE.has(f.state) && !f.attackKind) f.facing = direction
  act(f, input, dash, dt)
  moveFighter(f, dt)
}

function act(f: FighterState, input: FighterInput, dash: number, dt: number): void {
  if (f.state === 'knockdown' || f.state === 'wakeup') return stepDown(f, dt)
  if (f.state === 'juggle') return
  if (f.hitstun > 0 || f.blockstun > 0) return stepStun(f, dt)
  if (f.attackKind) return stepAttack(f, dt)
  if (f.state === 'dash' || f.state === 'backdash') return stepDash(f, dt)
  stepNeutral(f, input, dash)
}

function trackTaps(f: FighterState, direction: number, dt: number): number {
  f.tapTime = Math.max(0, f.tapTime - dt)
  let dash = 0
  if (direction && direction !== f.lastDirection) {
    if (f.tapDirection === direction && f.tapTime > 0) {
      dash = direction
      f.tapTime = 0
    } else {
      f.tapDirection = direction
      f.tapTime = TAP_WINDOW
    }
  }
  f.lastDirection = direction
  return dash
}

function stepNeutral(f: FighterState, input: FighterInput, dash: number): void {
  const direction = Number(input.right) - Number(input.left)
  f.crouching = f.onGround && input.down
  const kind = pickAttack(f)
  if (kind) return startAttack(f, kind)
  if (!f.onGround) return setState(f, 'jump')
  f.holdBack = direction !== 0 && direction === -f.facing
  f.guard = input.block ? (f.crouching ? 'low' : 'high') : null
  if (f.guard) {
    f.vx = 0
    return setState(f, 'block')
  }
  if (dash && !f.crouching) return startDash(f, dash)
  if (input.up && !f.crouching) return startJump(f, direction)
  const speed = direction === f.facing ? 1 : BACK_WALK
  f.vx = f.crouching ? 0 : direction * f.char.walkSpeed * speed
  setState(f, f.crouching ? 'crouch' : direction ? 'walk' : 'idle')
}

function startJump(f: FighterState, direction: number): void {
  f.vy = f.char.jumpVelocity
  f.vx = direction * f.char.walkSpeed * JUMP_CARRY
  f.onGround = false
  f.crouching = false
  setState(f, 'jump')
}

function startDash(f: FighterState, direction: number): void {
  const forward = direction === f.facing
  const spec = forward ? DASH : BACKDASH
  setState(f, forward ? 'dash' : 'backdash')
  f.actionTimer = spec.time
  f.vx = direction * f.char.walkSpeed * spec.speed
  if (!forward) f.invuln = BACKDASH.invuln
}

function stepDash(f: FighterState, dt: number): void {
  f.actionTimer -= dt
  if (f.actionTimer > 0) return
  f.vx = 0
  setState(f, 'idle')
}

function stepStun(f: FighterState, dt: number): void {
  f.vx = 0
  advanceHitstun(f, dt)
  f.blockstun = Math.max(0, f.blockstun - dt)
  if (f.hitstun > 0 || f.blockstun > 0) return
  f.comboCount = 0
  f.guard = null
  setState(f, f.onGround ? 'idle' : 'jump')
}

function stepDown(f: FighterState, dt: number): void {
  f.vx = 0
  f.actionTimer -= dt
  if (f.actionTimer > 0) return
  if (f.state === 'wakeup') return setState(f, 'idle')
  setState(f, 'wakeup')
  f.actionTimer = WAKEUP_TIME
  f.invuln = WAKEUP_TIME + 0.1
  f.comboCount = 0
}

export function knockDown(f: FighterState): void {
  interruptAttack(f)
  setState(f, 'knockdown')
  f.hitstun = 0
  f.blockstun = 0
  f.actionTimer = KNOCKDOWN_TIME
  f.invuln = KNOCKDOWN_TIME + 0.05
}

function moveFighter(f: FighterState, dt: number): void {
  const lunge = f.attackPhase === 'active' ? (attackOf(f)?.lunge ?? 0) * f.facing : 0
  f.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, f.x + (f.vx + f.push + lunge) * dt))
  f.push *= Math.max(0, 1 - dt * PUSH_DECAY)
  if (f.onGround) return
  f.vy += GRAVITY * dt
  f.y += f.vy * dt
  if (f.y >= 0) land(f)
}

function land(f: FighterState): void {
  f.y = 0
  f.vy = 0
  f.vx = 0
  f.onGround = true
  if (f.state === 'ko') return
  if (f.state === 'juggle') return knockDown(f)
  if (f.airAttack && f.attackKind) interruptAttack(f)
  if (f.state === 'jump' || f.state === 'attack') setState(f, 'idle')
}

/** Push decays exponentially, so a velocity of distance × decay travels `distance`. */
export function pushVelocity(distance: number): number {
  return distance * PUSH_DECAY
}
