import type { FighterState, EngineState } from '../game/engine'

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

export function drawArena(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const gradient = ctx.createLinearGradient(0, 0, 0, h)
  gradient.addColorStop(0, '#3b0f2e')
  gradient.addColorStop(0.35, '#6b1d46')
  gradient.addColorStop(0.7, '#1b2b56')
  gradient.addColorStop(1, '#07101f')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, w, h)

  const horizon = h - 150

  const sunX = w * 0.28
  const sunY = horizon - 70
  const sun = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 70)
  sun.addColorStop(0, '#ffd166')
  sun.addColorStop(0.35, 'rgba(255,209,102,0.45)')
  sun.addColorStop(1, 'rgba(255,209,102,0)')
  ctx.fillStyle = sun
  ctx.beginPath()
  ctx.arc(sunX, sunY, 110, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = 'rgba(255,180,92,0.35)'
  ctx.lineWidth = 2
  for (let i = -8; i <= 8; i += 1) {
    const x = w / 2 + i * 90 + Math.sin(t * 2 + i) * 6
    ctx.beginPath()
    ctx.moveTo(x, horizon + 40)
    ctx.lineTo(x - 30, h)
    ctx.stroke()
  }

  ctx.fillStyle = 'rgba(8,6,20,0.4)'
  ctx.fillRect(0, horizon, w, h - horizon)
  const floor = ctx.createLinearGradient(0, horizon, 0, h)
  floor.addColorStop(0, '#ffb45c')
  floor.addColorStop(0.15, '#ff5bd0')
  floor.addColorStop(1, '#07101f')
  ctx.fillStyle = floor
  ctx.fillRect(0, horizon - 2, w, 4)
}

export function drawFighter(ctx: CanvasRenderingContext2D, f: FighterState, t: number): void {
  const cx = f.x
  const groundY = 500
  const fy = groundY - f.y - 190
  const color = f.char.color
  const bob = f.state === 'idle' ? Math.sin(t * 4) * 4 : 0
  const crouch = f.state === 'crouch' ? 22 : 0
  const hurt = f.hitstun > 0 || f.blockstun > 0 ? 6 : 0

  ctx.save()
  ctx.translate(cx, fy + bob)
  if (f.state === 'attack' || f.state === 'special' || f.state === 'super') {
    ctx.rotate(f.facing * 0.06 * Math.sin(t * 30))
  }
  if (f.state === 'ko') ctx.rotate(f.facing * -1.4)

  ctx.fillStyle = 'rgba(0,0,0,0.3)'
  ctx.beginPath()
  ctx.ellipse(0, 190 + crouch - hurt, 58, 16, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = color
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'
  ctx.lineWidth = 4
  ctx.shadowColor = color
  ctx.shadowBlur = 34
  ctx.beginPath()
  ctx.ellipse(0, 98 - crouch, 33, 42, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.shadowBlur = 0

  ctx.fillStyle = '#161823'
  ctx.beginPath()
  ctx.ellipse(f.facing * 10, 86 - crouch, 14, 10, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = 18
  ctx.fillRect(-20, 72 - crouch, 40, 68 - crouch)
  ctx.shadowBlur = 0
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 4
  ctx.strokeRect(-20, 72 - crouch, 40, 68 - crouch)

  ctx.strokeStyle = color
  ctx.lineWidth = 11
  ctx.shadowColor = color
  ctx.shadowBlur = 15
  ctx.beginPath()
  ctx.moveTo(-20, 86 - crouch)
  ctx.lineTo(-42, 126 - crouch)
  ctx.moveTo(20, 86 - crouch)
  ctx.lineTo(42, 126 - crouch)
  ctx.moveTo(-15, 140 - crouch)
  ctx.lineTo(-22, 190)
  ctx.moveTo(15, 140 - crouch)
  ctx.lineTo(22, 190)
  ctx.stroke()
  ctx.shadowBlur = 0

  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = 18
  ctx.font = '700 38px SFMono-Regular, ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.fillText(f.char.glyph, 0, 110 - crouch)
  ctx.shadowBlur = 0

  if (f.state === 'block') {
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(0, 96 - crouch, 58, 0, Math.PI * 2)
    ctx.stroke()
  }

  if (f.hp <= 0) {
    ctx.fillStyle = '#ffffff'
    ctx.font = '600 20px SFMono-Regular, ui-monospace, monospace'
    ctx.fillText('segfault', 0, -24)
  }
  ctx.restore()
}

export function drawHud(ctx: CanvasRenderingContext2D, state: EngineState, w: number): void {
  const [p1, p2] = state.fighters
  ctx.font = '600 11px SFMono-Regular, ui-monospace, monospace'
  ctx.fillStyle = '#e8e6f0'
  ctx.fillText(p1.char.name.toUpperCase(), 30, 22)
  ctx.textAlign = 'right'
  ctx.fillText(p2.char.name.toUpperCase(), w - 24, 22)
  ctx.textAlign = 'left'

  drawBar(ctx, 24, 30, 300, 12, p1.hp / p1.char.health, '#10b981')
  drawBar(ctx, w - 324, 30, 300, 12, p2.hp / p2.char.health, '#fb7185')
  drawBar(ctx, 24, 46, 300, 5, p1.meter / 100, p1.char.color)
  drawBar(ctx, w - 324, 46, 300, 5, p2.meter / 100, p2.char.color)

  ctx.fillStyle = '#ffffff'
  ctx.font = '700 34px SFMono-Regular, ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.fillText(String(Math.max(0, Math.ceil(state.timeLeft))), w / 2, 40)
  ctx.font = '600 11px SFMono-Regular, ui-monospace, monospace'
  ctx.fillText(`ROUND ${state.round}`, w / 2, 54)
}

function drawBar(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, ratio: number, color: string): void {
  ctx.fillStyle = '#0c0d14'
  ctx.fillRect(x, y, width, height)
  ctx.fillStyle = color
  ctx.fillRect(x, y, Math.max(0, width * Math.min(1, ratio)), height)
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'
  ctx.lineWidth = 1
  ctx.strokeRect(x, y, width, height)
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
  if (!state.lastHit) return
  const h = state.lastHit
  ctx.fillStyle = h.kind === 'block' ? '#ffffff' : '#ffd166'
  ctx.font = '700 18px SFMono-Regular, ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.fillText(`-${h.damage}`, h.x, h.y - 10)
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
  if (t < 1) {
    ctx.fillStyle = 'rgba(255,255,255,0.06)'
    ctx.fillRect(0, 0, 960, 540)
  }
}
