import type { FighterAction, FighterState } from '../game/state'
import { attackPose } from './pose-attack'
import {
  BACKDASH, BLOCK, CROUCH, DASH, HIT, LIMP, LOW_BLOCK, LYING, STANCE, TUCK, WIN_CROSSED, WIN_FIST,
  assign, blend
} from './pose-keys'
import type { Pose } from './skeleton'

export { jointPositions, createJoints, type Joints, type Pose, type Point } from './skeleton'
export { attackDef, attackExtension, strikeTarget } from './pose-attack'

type PoseFn = (p: Pose, f: FighterState, t: number) => void

const POSE: Pose = { ...STANCE }

function idle(p: Pose, _f: FighterState, t: number): void {
  const breath = Math.sin(t * 2.6)
  p.lean += breath * 0.03
  p.aF2 += breath * 0.08
  p.aB2 += breath * 0.06
  p.lF1 += 0.05 * (1 + breath)
  p.lB2 -= 0.04 * (1 + breath)
}

function walk(p: Pose, f: FighterState): void {
  const dir = Math.sign(f.vx * f.facing) || 1
  const ph = f.stateTime * 10 * dir
  const s = Math.sin(ph)
  p.lF1 = 0.1 + 0.5 * s
  p.lB1 = 0.1 - 0.5 * s
  p.lF2 = p.lF1 - 0.45 * Math.max(0, Math.cos(ph))
  p.lB2 = p.lB1 - 0.45 * Math.max(0, -Math.cos(ph))
  p.aB1 += 0.25 * s
  p.lean += 0.06 * dir
}

function jump(p: Pose, f: FighterState): void {
  p.grounded = false
  p.hipY = -88
  blend(p, TUCK, 0.3 + 0.7 * (1 - Math.min(1, Math.abs(f.vy) / 700)))
}

function guard(p: Pose, f: FighterState): void {
  assign(p, f.guard === 'low' || f.crouching ? LOW_BLOCK : BLOCK)
  if (f.state === 'blockstun') p.lean -= 0.18 * (1 - Math.min(1, f.stateTime / 0.15))
}

function hitstun(p: Pose, f: FighterState): void {
  if (f.crouching) assign(p, CROUCH)
  blend(p, HIT, 1 - Math.min(1, f.stateTime / 0.35) * 0.45)
}

function juggle(p: Pose, f: FighterState): void {
  assign(p, LIMP)
  p.rot = -0.3 - Math.min(1.25, f.stateTime * 3)
}

function knockdown(p: Pose, f: FighterState): void {
  assign(p, LYING)
  p.hipY = -14 - Math.max(0, 14 - f.stateTime * 70)
}

function wakeup(p: Pose, f: FighterState): void {
  const k = Math.min(1, f.stateTime / 0.3)
  if (k >= 1) return
  assign(p, LYING)
  blend(p, STANCE, k)
  p.grounded = false
  p.hipY = -14 - 72 * k
  p.rot = -Math.PI / 2 * (1 - k)
}

function ko(p: Pose, f: FighterState): void {
  if (f.onGround && f.y >= 0) return assign(p, LYING)
  assign(p, LIMP)
  p.rot = -Math.min(Math.PI / 2, f.stateTime * 4)
}

function win(p: Pose, f: FighterState, t: number): void {
  assign(p, f.char.id.length % 2 === 0 ? WIN_FIST : WIN_CROSSED)
  p.aF2 += Math.sin(t * 6) * 0.08
  p.hipX = 0
}

const HANDLERS: Record<FighterAction, PoseFn> = {
  idle, walk, jump,
  crouch: (p) => assign(p, CROUCH),
  dash: (p) => assign(p, DASH),
  backdash: (p) => assign(p, BACKDASH),
  attack: attackPose, special: attackPose, super: attackPose, throw: attackPose,
  block: guard, blockstun: guard, hitstun, juggle, knockdown, wakeup, ko, win
}

/** Pure pose solver. Returns a shared object: read it before the next call. */
export function poseFor(f: FighterState, t: number): Pose {
  assign(POSE, STANCE)
  HANDLERS[f.state](POSE, f, t)
  return POSE
}
