import type { Pose } from './skeleton'

export type PoseKey = Partial<Pose>

export const STANCE: Pose = {
  hipX: 0, hipY: -86, grounded: true, rot: 0, lean: 0.12, head: -0.05,
  aF1: 0.75, aF2: 2.3, aB1: 0.45, aB2: 2.0,
  lF1: 0.28, lF2: 0.05, lB1: -0.3, lB2: -0.12
}

export const CROUCH: PoseKey = {
  lean: 0.7, head: -0.25, aF1: 1.2, aF2: 2.5, aB1: 0.9, aB2: 2.2,
  lF1: 1.3, lF2: -0.4, lB1: 1.2, lB2: -0.6
}

export const TUCK: PoseKey = { lean: 0.25, lF1: 1.5, lF2: -0.3, lB1: 1.0, lB2: -0.8, aF1: 1.1, aB1: 0.8 }

export const DASH: PoseKey = { lean: 0.45, head: -0.2, aF1: 1.0, aF2: 1.9, aB1: -0.6, aB2: -0.1, lF1: 0.75, lF2: 0.15, lB1: -0.6, lB2: -0.4 }

export const BACKDASH: PoseKey = { lean: -0.3, head: 0.1, aF1: 0.3, aF2: 1.4, aB1: -0.4, aB2: 0.2, lF1: 0.5, lF2: 0.15, lB1: -0.1, lB2: 0.1 }

export const HIT: PoseKey = { lean: -0.45, head: -0.5, aF1: -0.4, aF2: 0.3, aB1: -0.7, aB2: -0.2, lF1: 0.4, lF2: 0.2, lB1: -0.4, lB2: -0.1 }

export const BLOCK: PoseKey = { lean: -0.05, head: 0.15, aF1: 1.0, aF2: 3.0, aB1: 0.8, aB2: 2.9 }

export const LOW_BLOCK: PoseKey = { ...CROUCH, aF1: 1.4, aF2: 2.9, aB1: 1.2, aB2: 2.8 }

export const LIMP: PoseKey = {
  grounded: false, hipY: -86, lean: 0, head: -0.6,
  aF1: -0.9, aF2: -0.6, aB1: -1.4, aB2: -1.2, lF1: 0.5, lF2: 0.2, lB1: -0.2, lB2: 0.25
}

export const LYING: PoseKey = {
  grounded: false, hipY: -14, rot: -Math.PI / 2, lean: 0, head: 0.2,
  aF1: 0.4, aF2: 0.6, aB1: -0.3, aB2: -0.4, lF1: 0.25, lF2: -0.1, lB1: -0.1, lB2: 0.1
}

export const WIN_FIST: PoseKey = { lean: -0.1, head: -0.25, aF1: 2.9, aF2: 3.1, aB1: 0.3, aB2: 1.3 }

export const WIN_CROSSED: PoseKey = { lean: -0.05, head: 0.1, aF1: 0.9, aF2: 2.6, aB1: 1.1, aB2: 2.7, lF1: 0.2, lB1: -0.2 }

export const THROW_REACH: PoseKey = { lean: 0.3, aF1: 1.5, aF2: 1.6, aB1: 1.35, aB2: 1.7, lF1: 0.55, lB1: -0.45 }

export const POWER_STANCE: PoseKey = { hipX: 16, lean: 0.3, head: -0.1, lF1: 0.7, lF2: 0.1, lB1: -0.65, lB2: -0.3 }

export const KICK_STANCE: PoseKey = { lean: -0.25, head: 0.1, lB1: -0.05, lB2: 0.05, aB1: -0.5, aB2: 0.4, aF1: 0.9, aF2: 2.4 }

export const AIR_KICK: PoseKey = { grounded: false, hipY: -90, lean: -0.1, lB1: 1.3, lB2: -0.6, aF1: 1.2, aF2: 2.6, aB1: -0.4 }

export function assign(p: Pose, key: PoseKey): void {
  Object.assign(p, key)
}

/** Blend numeric fields of `p` toward `key` by weight w (may extrapolate). */
export function blend(p: Pose, key: PoseKey, w: number): void {
  for (const k in key) {
    const name = k as keyof Pose
    const target = key[name]
    if (typeof target === 'number') (p[name] as number) += (target - (p[name] as number)) * w
    else if (target !== undefined && w >= 0.5) (p[name] as boolean) = target
  }
}
