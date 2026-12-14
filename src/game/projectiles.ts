import { overlaps } from './collision'
import { body, canGuard, type Contact } from './combat'
import { FLOOR, type EngineState, type FighterState, type Projectile } from './state'
import type { AttackDef } from './types'

const STAGE_WIDTH = 960
/** A piercing beam pauses on contact before it can strike again. */
const BEAM_REHIT = 0.08

export function spawnProjectile(state: EngineState, f: FighterState, move: AttackDef): void {
  const p = move.projectile
  if (!p) return
  state.projectiles.push({ owner: f.index, attack: move, x: f.x + f.facing * 28, y: FLOOR - p.height, vx: f.facing * p.speed, radius: p.radius, remaining: move.range, hitsLeft: move.hits ?? 1, cooldown: 0 })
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

/** Each projectile loses one hit to the other: fireballs cancel, a beam pushes through. */
function clash(projectiles: Projectile[]): void {
  projectiles.forEach((a, i) => projectiles.slice(i + 1).forEach((b) => {
    if (a.owner === b.owner || a.remaining <= 0 || b.remaining <= 0) return
    if (Math.abs(a.x - b.x) >= a.radius + b.radius || Math.abs(a.y - b.y) >= a.radius + b.radius) return
    spend(a)
    spend(b)
  }))
}

function spend(p: Projectile): void {
  p.hitsLeft -= 1
  if (p.hitsLeft <= 0) p.remaining = 0
  else p.cooldown = BEAM_REHIT
}

export function stepProjectiles(state: EngineState, dt: number, contacts: Contact[]): void {
  for (const p of state.projectiles) {
    p.cooldown = Math.max(0, p.cooldown - dt)
    if (p.cooldown > 0) continue
    const contact = contactOf(state, p, advance(p, dt))
    if (!contact) continue
    contacts.push(contact)
    spend(p)
  }
  clash(state.projectiles)
  state.projectiles = state.projectiles.filter((p) => p.remaining > 0 && p.x >= 0 && p.x <= STAGE_WIDTH)
}
