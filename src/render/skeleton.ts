/**
 * Skeleton geometry shared by the pose solver and the renderer.
 * Local frame: origin at the feet, +x is the facing direction, +y is down.
 * Segment angles are absolute: 0 points down, PI/2 points forward, PI points up.
 */
export const THIGH = 44
export const SHIN = 44
export const TORSO = 54
export const UPPER_ARM = 32
export const FOREARM = 32
export const NECK = 6
export const HEAD_R = 16

export interface Pose {
  hipX: number
  hipY: number
  /** When true the hip height is solved so the lower foot rests on the floor. */
  grounded: boolean
  /** Whole-body rotation around the hip (knockdown, juggle). */
  rot: number
  /** Torso angle from vertical; positive leans forward. */
  lean: number
  head: number
  aF1: number
  aF2: number
  aB1: number
  aB2: number
  lF1: number
  lF2: number
  lB1: number
  lB2: number
}

export interface Point {
  x: number
  y: number
}

export interface Joints {
  hip: Point
  shoulder: Point
  head: Point
  kneeF: Point
  footF: Point
  kneeB: Point
  footB: Point
  elbowF: Point
  handF: Point
  elbowB: Point
  handB: Point
}

const NAMES: (keyof Joints)[] = ['hip', 'shoulder', 'head', 'kneeF', 'footF', 'kneeB', 'footB', 'elbowF', 'handF', 'elbowB', 'handB']

export function createJoints(): Joints {
  const j = {} as Joints
  for (const name of NAMES) j[name] = { x: 0, y: 0 }
  return j
}

export function legHeight(a1: number, a2: number): number {
  return THIGH * Math.cos(a1) + SHIN * Math.cos(a2)
}

function extend(out: Point, from: Point, spec: { angle: number; length: number }): void {
  out.x = from.x + Math.sin(spec.angle) * spec.length
  out.y = from.y + Math.cos(spec.angle) * spec.length
}

function rotateAll(j: Joints, rot: number): void {
  if (rot === 0) return
  const c = Math.cos(rot)
  const s = Math.sin(rot)
  const { x: hx, y: hy } = j.hip
  for (const name of NAMES) {
    const p = j[name]
    const dx = p.x - hx
    const dy = p.y - hy
    p.x = hx + dx * c - dy * s
    p.y = hy + dx * s + dy * c
  }
}

/** Forward kinematics: world-local joint positions for a pose. */
export function jointPositions(p: Pose, out: Joints = createJoints()): Joints {
  const hipY = p.grounded ? -Math.max(legHeight(p.lF1, p.lF2), legHeight(p.lB1, p.lB2)) : p.hipY
  out.hip.x = p.hipX
  out.hip.y = hipY
  extend(out.shoulder, out.hip, { angle: Math.PI - p.lean, length: TORSO })
  extend(out.head, out.shoulder, { angle: Math.PI - p.lean - p.head, length: NECK + HEAD_R })
  extend(out.kneeF, out.hip, { angle: p.lF1, length: THIGH })
  extend(out.footF, out.kneeF, { angle: p.lF2, length: SHIN })
  extend(out.kneeB, out.hip, { angle: p.lB1, length: THIGH })
  extend(out.footB, out.kneeB, { angle: p.lB2, length: SHIN })
  extend(out.elbowF, out.shoulder, { angle: p.aF1, length: UPPER_ARM })
  extend(out.handF, out.elbowF, { angle: p.aF2, length: FOREARM })
  extend(out.elbowB, out.shoulder, { angle: p.aB1, length: UPPER_ARM })
  extend(out.handB, out.elbowB, { angle: p.aB2, length: FOREARM })
  rotateAll(out, p.rot)
  return out
}
