import type { EngineState, FighterState } from '../game/state'

const FONT = 'SFMono-Regular, ui-monospace, monospace'
const BAR = { width: 360, height: 18, y: 26, margin: 24 }
const TRAIL_SPEED = 0.6
const COMBO_LINGER = 1.2

/** Red "recent damage" segment that drains after the health bar, per player. */
const trail = [1, 1]
const combo = [{ hits: 0, damage: 0, age: 99 }, { hits: 0, damage: 0, age: 99 }]

interface BarSpec { x: number; ratio: number; trail: number; flip: boolean }

function healthBar(ctx: CanvasRenderingContext2D, spec: BarSpec): void {
  const { width, height, y } = BAR
  const fill = (ratio: number, color: string): void => {
    const w = width * Math.max(0, Math.min(1, ratio))
    ctx.fillStyle = color
    ctx.fillRect(spec.flip ? spec.x + width - w : spec.x, y, w, height)
  }
  ctx.fillStyle = '#0c0d14'
  ctx.fillRect(spec.x - 2, y - 2, width + 4, height + 4)
  fill(spec.trail, '#ff3b5c')
  fill(spec.ratio, spec.ratio > 0.3 ? '#ffd166' : '#ff8a3d')
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'
  ctx.lineWidth = 2
  ctx.strokeRect(spec.x - 2, y - 2, width + 4, height + 4)
}

function meterBar(ctx: CanvasRenderingContext2D, f: FighterState, x: number, t: number): void {
  const y = BAR.y + BAR.height + 8
  const width = BAR.width * 0.6
  const left = f.index === 0 ? x : x + BAR.width - width
  const full = f.meter >= 100
  ctx.fillStyle = '#0c0d14'
  ctx.fillRect(left, y, width, 8)
  ctx.fillStyle = full ? (Math.sin(t * 16) > 0 ? '#ffffff' : f.char.color) : f.char.color
  const w = width * Math.min(1, f.meter / 100)
  ctx.fillRect(f.index === 0 ? left : left + width - w, y, w, 8)
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  for (const stop of [0.25, 0.5, 0.75]) ctx.fillRect(left + width * stop, y, 1, 8)
  ctx.font = `700 10px ${FONT}`
  ctx.textAlign = f.index === 0 ? 'left' : 'right'
  ctx.fillText(full ? 'SUPER READY' : f.meter >= 25 ? 'SPECIAL' : '', f.index === 0 ? left + width + 8 : left - 8, y + 8)
}

function pips(ctx: CanvasRenderingContext2D, state: EngineState, w: number): void {
  for (const i of [0, 1]) {
    for (let n = 0; n < 2; n += 1) {
      const x = i === 0 ? w / 2 - 54 - n * 16 : w / 2 + 54 + n * 16
      ctx.fillStyle = state.scores[i] > n ? '#ffd166' : 'rgba(255,255,255,0.18)'
      ctx.beginPath()
      ctx.arc(x, 64, 5, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function names(ctx: CanvasRenderingContext2D, state: EngineState, w: number): void {
  const [p1, p2] = state.fighters
  ctx.font = `800 13px ${FONT}`
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'left'
  ctx.fillText(`${p1.char.name.toUpperCase()} · ${p1.char.archetype.toUpperCase()}`, BAR.margin, 18)
  ctx.textAlign = 'right'
  ctx.fillText(`${p2.char.name.toUpperCase()} · ${p2.char.archetype.toUpperCase()}`, w - BAR.margin, 18)
}

function timer(ctx: CanvasRenderingContext2D, state: EngineState, w: number): void {
  ctx.fillStyle = '#0c0d14'
  ctx.fillRect(w / 2 - 34, 14, 68, 40)
  ctx.fillStyle = state.timeLeft < 10 ? '#ff5f7a' : '#ffffff'
  ctx.font = `800 32px ${FONT}`
  ctx.textAlign = 'center'
  ctx.fillText(String(Math.ceil(state.timeLeft)), w / 2, 46)
}

function updateTrails(state: EngineState, dt: number): void {
  state.fighters.forEach((f, i) => {
    const ratio = f.hp / f.char.health
    trail[i] = ratio >= trail[i] ? ratio : Math.max(ratio, trail[i] - TRAIL_SPEED * dt * (f.hitstun > 0 ? 0.2 : 1))
  })
}

export function drawHud(ctx: CanvasRenderingContext2D, state: EngineState, w: number, dt = 1 / 60): void {
  updateTrails(state, dt)
  names(ctx, state, w)
  state.fighters.forEach((f, i) => {
    const x = i === 0 ? BAR.margin : w - BAR.margin - BAR.width
    healthBar(ctx, { x, ratio: f.hp / f.char.health, trail: trail[i], flip: i === 1 })
    meterBar(ctx, f, x, state.impactTime + state.timeLeft)
  })
  timer(ctx, state, w)
  pips(ctx, state, w)
  drawCombos(ctx, state, { w, dt })
}

/** "N HITS" counter on the attacker's side, lingering after the combo ends. */
function drawCombos(ctx: CanvasRenderingContext2D, state: EngineState, view: { w: number; dt: number }): void {
  state.fighters.forEach((defender, i) => {
    const c = combo[1 - i]
    if (defender.comboCount >= 2) Object.assign(c, { hits: defender.comboCount, damage: defender.comboDamage, age: 0 })
    else c.age += view.dt
    if (c.hits < 2 || c.age > COMBO_LINGER) return
    ctx.globalAlpha = Math.min(1, (COMBO_LINGER - c.age) * 3)
    const x = i === 1 ? 40 : view.w - 40
    ctx.textAlign = i === 1 ? 'left' : 'right'
    ctx.fillStyle = '#ffd166'
    ctx.font = `900 ${40 + Math.min(16, c.hits * 2)}px ${FONT}`
    ctx.fillText(`${c.hits} HITS`, x, 150)
    ctx.font = `700 14px ${FONT}`
    ctx.fillStyle = '#ffffff'
    ctx.fillText(`${c.damage} DAMAGE`, x, 172)
    ctx.globalAlpha = 1
  })
}

export function resetHud(): void {
  trail[0] = 1
  trail[1] = 1
  combo.forEach((c) => Object.assign(c, { hits: 0, damage: 0, age: 99 }))
}
