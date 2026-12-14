import type { FighterState } from '../game/state'

export type SpritePoseName =
  | 'idle' | 'walk' | 'crouch' | 'jump' | 'jab' | 'kick' | 'heavy' | 'block'
  | 'hit' | 'down' | 'win' | 'special' | 'super' | 'sweep' | 'grab' | 'dash'

const WALK_FRAME = 0.16

const ATTACK_POSE: Record<string, SpritePoseName> = {
  light: 'jab', medium: 'kick', heavy: 'heavy', special: 'special', super: 'super', throw: 'grab'
}

function attackPose(f: FighterState): SpritePoseName {
  const kind = f.attackKind ?? 'light'
  if (f.airAttack) return 'kick'
  const normal = kind === 'light' || kind === 'medium' || kind === 'heavy'
  if (normal && f.crouching) return 'sweep'
  return ATTACK_POSE[kind]
}

/** Which illustrated pose to show for a fighter this frame. Pure: no drawing. */
export function spritePose(f: FighterState): SpritePoseName {
  if (f.attackKind) return attackPose(f)
  switch (f.state) {
    case 'ko': return f.onGround ? 'down' : 'hit'
    case 'knockdown': return 'down'
    case 'wakeup': return 'crouch'
    case 'hitstun':
    case 'juggle': return 'hit'
    case 'block':
    case 'blockstun': return f.crouching ? 'crouch' : 'block'
    case 'win': return 'win'
    case 'dash': return 'dash'
    case 'backdash': return 'walk'
    case 'jump': return 'jump'
    case 'crouch': return 'crouch'
    case 'walk': return Math.floor(f.stateTime / WALK_FRAME) % 2 === 0 ? 'walk' : 'idle'
    default: return f.onGround ? 'idle' : 'jump'
  }
}
