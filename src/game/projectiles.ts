import { overlaps } from './collision'
import { body, canGuard, type Contact } from './combat'
import { FLOOR, type EngineState, type FighterState, type Projectile } from './state'
import type { AttackDef } from './types'

const STAGE_WIDTH = 960

export function spawnProjectile(state: EngineState, f: FighterState, move: AttackDef): void {
  const p = move.projectile
  if (!p) return
  state.projectiles.push({ owner: f.index, attack: move, x: f.x + f.facing * 28, y: FLOOR - p.height, vx: f.facing * p.speed, radius: p.radius, remaining: move.range })
}

function advance(p: Projectile, dt: number): number {
  const oldX = p.x
  const travel = Math.min(p.remaining, Math.abs(p.vx) * dt)
  p.x += travel * Math.sign(p.vx)
  p.remaining -= travel
  return oldX
}

function contactOf(state: EngineState, p: Projectile, oldX: number): Contact | null {
  const target = state.fighters[1 - p.owner]
  if (target.invuln > 0 || target.state === 'ko') return null
  const hurtbox = body(target)
  const sweep = { left: Math.min(oldX, p.x) - p.radius, right: Math.max(oldX, p.x) + p.radius, top: p.y - p.radius, bottom: p.y + p.radius }
  if (!overlaps(sweep, hurtbox)) return null
  const direction = Math.sign(p.vx)
  const x = Math.max(hurtbox.left, Math.min(hurtbox.right, p.x))
  return { attackerIndex: p.owner, attack: p.attack, direction, blocked: canGuard(target, direction, p.attack.guard), impact: { x, y: p.y } }
}

/** Opposing projectiles that meet cancel each other out. */
function clash(projectiles: Projectile[]): void {
  for (const a of projectiles) {
    for (const b of projectiles) {
      if (a.owner === b.owner || a.remaining <= 0 || b.remaining <= 0) continue
      if (Math.abs(a.x - b.x) < a.radius + b.radius && Math.abs(a.y - b.y) < a.radius + b.radius) {
        a.remaining = 0
        b.remaining = 0
      }
    }
  }
}

export function stepProjectiles(state: EngineState, dt: number, contacts: Contact[]): void {
  for (const p of state.projectiles) {
    const oldX = advance(p, dt)
    const contact = contactOf(state, p, oldX)
    if (!contact) continue
    contacts.push(contact)
    p.remaining = 0
  }
  clash(state.projectiles)
  state.projectiles = state.projectiles.filter((p) => p.remaining > 0 && p.x >= 0 && p.x <= STAGE_WIDTH)
}
