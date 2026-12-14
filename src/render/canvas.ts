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

let arenaCache: { canvas: HTMLCanvasElement; w: number; h: number } | null = null

function paintSky(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const gradient = ctx.createLinearGradient(0, 0, 0, h)
  gradient.addColorStop(0, '#3b0f2e')
  gradient.addColorStop(0.35, '#6b1d46')
  gradient.addColorStop(0.7, '#1b2b56')
  gradient.addColorStop(1, '#07101f')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, w, h)
  const sunX = w * 0.28
  const sunY = h - 220
  const sun = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 110)
  sun.addColorStop(0, '#ffd166')
  sun.addColorStop(0.35, 'rgba(255,209,102,0.45)')
  sun.addColorStop(1, 'rgba(255,209,102,0)')
  ctx.fillStyle = sun
  ctx.fillRect(sunX - 110, sunY - 110, 220, 220)
}

function paintFloor(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const horizon = h - 150
  ctx.fillStyle = 'rgba(8,6,20,0.4)'
  ctx.fillRect(0, horizon, w, h - horizon)
  ctx.fillStyle = '#ff7ac8'
  ctx.fillRect(0, horizon - 2, w, 4)
}

/** Static backdrop is painted once to an offscreen canvas and blitted each frame. */
function arenaBackdrop(w: number, h: number): HTMLCanvasElement | null {
  if (arenaCache && arenaCache.w === w && arenaCache.h === h) return arenaCache.canvas
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  paintSky(ctx, w, h)
  paintFloor(ctx, w, h)
  arenaCache = { canvas, w, h }
  return canvas
}

export function drawArena(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const backdrop = arenaBackdrop(w, h)
  if (backdrop) ctx.drawImage(backdrop, 0, 0)
  else paintSky(ctx, w, h)
  const horizon = h - 150
  ctx.strokeStyle = 'rgba(255,180,92,0.35)'
  ctx.lineWidth = 2
  ctx.beginPath()
  for (let i = -8; i <= 8; i += 1) {
    const x = w / 2 + i * 90 + Math.sin(t * 2 + i) * 6
    ctx.moveTo(x, horizon + 40)
    ctx.lineTo(x - 30, h)
  }
  ctx.stroke()
}

export function drawProjectiles(ctx: CanvasRenderingContext2D, state: EngineState): void {
  for (const p of state.projectiles) {
    const look = lookFor(state.fighters[p.owner]?.char.id ?? '')
    const dir = Math.sign(p.vx) || 1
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
