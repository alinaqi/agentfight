import { attackOf } from '../game/attacks'
import type { FighterState } from '../game/state'
import type { AttackDef } from '../game/types'
import { AIR_KICK, CROUCH, KICK_STANCE, POWER_STANCE, THROW_REACH, assign, blend } from './pose-keys'
import { TORSO, legHeight, type Pose } from './skeleton'

const THROW_TIMING = { startup: 0.08, active: 0.1, recovery: 0.25 }
const MAX_AIM = 130

/** Same move data the engine collides with, including throws and crouching variants. */
export function attackDef(f: FighterState): AttackDef | null {
  return attackOf(f)
}

/** -0.3..0 while winding up, 1 while active, decaying 1..0 through recovery. */
export function attackExtension(f: FighterState): number {
  const timing = attackDef(f) ?? THROW_TIMING
  if (f.attackPhase === 'active') return 1
  if (f.attackPhase === 'startup') return -0.3 * (1 - clamp01(f.attackTimer / Math.max(0.001, timing.startup)))
  if (f.attackPhase === 'recovery') return clamp01(f.attackTimer / Math.max(0.001, timing.recovery))
  return 0
}

/** Where the strike lands, relative to the feet: x forward, h above the floor. */
export function strikeTarget(f: FighterState, a: AttackDef | null): { x: number; h: number } {
  if (!a) return { x: 60, h: 110 }
  if (a.projectile) return { x: 80, h: a.projectile.height }
  const band = a.height ?? (!f.onGround ? [5, 78] : f.crouching ? [5, 36] : f.attackKind === 'light' ? [92, 125] : [56, 116])
  return { x: Math.min(MAX_AIM, a.range), h: (band[0] + band[1]) / 2 }
}

export function attackPose(p: Pose, f: FighterState): void {
  const ext = attackExtension(f)
  if (f.attackKind === 'throw') return throwPose(p, f, ext)
  const a = attackDef(f)
  const target = strikeTarget(f, a)
  if (!f.onGround) return airPose(p, target, ext)
  if (f.crouching) assign(p, CROUCH)
  if (f.attackKind === 'medium' || target.h < 50) return kickPose(p, target, ext)
  punchPose(p, { target, ext, both: Boolean(a?.projectile) || f.attackKind === 'super' })
}

function aimAngle(from: { x: number; y: number }, target: { x: number; h: number }): number {
  return Math.atan2(target.x - from.x, -target.h - from.y)
}

function punchPose(p: Pose, opts: { target: { x: number; h: number }; ext: number; both: boolean }): void {
  const { target, ext } = opts
  blend(p, POWER_STANCE, ext)
  const hipY = -Math.max(legHeight(p.lF1, p.lF2), legHeight(p.lB1, p.lB2))
  const shoulder = { x: p.hipX + TORSO * Math.sin(p.lean), y: hipY - TORSO * Math.cos(p.lean) }
  const aim = aimAngle(shoulder, target)
  p.aF1 += (aim - p.aF1) * ext
  p.aF2 += (aim - p.aF2) * ext
  if (!opts.both) return
  p.aB1 += (aim + 0.12 - p.aB1) * ext
  p.aB2 += (aim + 0.12 - p.aB2) * ext
}

function kickPose(p: Pose, target: { x: number; h: number }, ext: number): void {
  if (target.h >= 50) blend(p, KICK_STANCE, ext)
  const hip = { x: p.hipX, y: -legHeight(p.lB1, p.lB2) }
  const aim = aimAngle(hip, target)
  p.lF1 += (aim - p.lF1) * ext
  p.lF2 += (aim - p.lF2) * ext
}

function airPose(p: Pose, target: { x: number; h: number }, ext: number): void {
  assign(p, AIR_KICK)
  p.lF1 = 1.2
  p.lF2 = -0.4
  const aim = aimAngle({ x: p.hipX, y: p.hipY }, target)
  const w = Math.max(0, ext)
  p.lF1 += (aim - p.lF1) * w
  p.lF2 += (aim - p.lF2) * w
}

function throwPose(p: Pose, f: FighterState, ext: number): void {
  blend(p, THROW_REACH, Math.max(0.2, Math.abs(ext)))
  if (f.attackPhase !== 'recovery') return
  p.lean -= 0.5 * ext
  p.aF1 -= 1.2 * ext
  p.aB1 -= 1.2 * ext
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}
