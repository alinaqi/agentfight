import type { EngineState } from '../game/state'
import { lookFor } from './looks'

import { drawFighter as drawRigFighter } from './fighter'
import { drawSpriteFighter } from './sprites'
import type { FighterState } from '../game/state'

export { preloadSprites, spriteUrl } from './sprites'

/** Illustrated sprite when loaded, vector rig as an instant fallback. */
export function drawFighter(ctx: CanvasRenderingContext2D, f: FighterState, t: number): void {
  if (!drawSpriteFighter(ctx, f, t)) drawRigFighter(ctx, f, t)
}
export { drawHud, resetHud } from './hud'
export { drawAnnouncer } from './announcer'

export interface RenderFrame {
  ctx: CanvasRenderingContext2D
  state: EngineState
  dt: number
  width: number
  height: number
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
  size: number
}

export function drawProjectiles(ctx: CanvasRenderingContext2D, state: EngineState): void {
  for (const p of state.projectiles) {
    const look = lookFor(state.fighters[p.owner]?.char.id ?? '')
    const dir = Math.sign(p.vx) || 1
    if (p.attack.style === 'beam') drawBeam(ctx, p, state.fighters[p.owner].x + dir * 30, look)
    ctx.globalAlpha = 0.3
    ctx.fillStyle = look.primary
    ctx.beginPath()
    ctx.ellipse(p.x - dir * p.radius, p.y, p.radius * 2.4, p.radius * 1.2, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = look.accent
    ctx.beginPath()
    ctx.arc(p.x + dir * 2, p.y, p.radius * 0.5, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** Piercing beams stretch from the caster's hands to the tip. */
function drawBeam(ctx: CanvasRenderingContext2D, p: EngineState['projectiles'][number], fromX: number, look: { primary: string; accent: string }): void {
  const left = Math.min(fromX, p.x)
  const width = Math.abs(p.x - fromX)
  ctx.globalAlpha = 0.35
  ctx.fillStyle = look.primary
  ctx.fillRect(left, p.y - p.radius, width, p.radius * 2)
  ctx.globalAlpha = 0.9
  ctx.fillStyle = look.accent
  ctx.fillRect(left, p.y - p.radius * 0.35, width, p.radius * 0.7)
  ctx.globalAlpha = 1
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life)
    ctx.fillStyle = p.color
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size)
  }
  ctx.globalAlpha = 1
}

export function drawEffects(ctx: CanvasRenderingContext2D, state: EngineState, t: number): void {
  if (!state.lastHit || state.impactTime > 0.6) return
  const h = state.lastHit
  ctx.globalAlpha = Math.max(0, 1 - state.impactTime / 0.6)
  ctx.fillStyle = h.kind === 'block' ? '#ffffff' : '#ffd166'
  ctx.font = '700 18px SFMono-Regular, ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.fillText(`-${h.damage}`, h.x, h.y - 10 - state.impactTime * 40)
  if (h.kind === 'hit') {
    ctx.strokeStyle = '#ffd166'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(h.x - 14, h.y)
    ctx.lineTo(h.x - 5, h.y)
    ctx.moveTo(h.x + 5, h.y)
    ctx.lineTo(h.x + 14, h.y)
    ctx.moveTo(h.x, h.y - 14)
    ctx.lineTo(h.x, h.y - 5)
    ctx.moveTo(h.x, h.y + 5)
    ctx.lineTo(h.x, h.y + 14)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  if (state.hitstop > 0 && t >= 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.06)'
    ctx.fillRect(0, 0, 960, 540)
  }
}
