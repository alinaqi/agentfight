import { getCharacter, ROSTER } from './roster'
import { createMatch, type EngineState, type FighterInput } from './state'
import { stepMatch } from './match'
import { drawAnnouncer, drawEffects, drawFighter, drawHud, drawParticles, drawProjectiles, preloadSprites, resetHud, type Particle } from '../render/canvas'
import { stageFor, type StageId } from './stages'
import { drawArena, drawStageLabel, drawWatermark, preloadArena } from '../render/arena'

export type Mode = 'menu' | 'select' | 'fight' | 'pause'
export type Difficulty = 'easy' | 'normal' | 'hard'

const IDLE_INPUT: FighterInput = { left: false, right: false, up: false, down: false, light: false, medium: false, heavy: false, block: false, special: false, super: false }
const MAX_PARTICLES = 160

export interface GameApp {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  mode: Mode
  state: EngineState
  particles: Particle[]
  input: [FighterInput, FighterInput]
  stage: StageId
  time: number
  lastTime: number
  fps: number
  memory: number
}

export function createApp(canvas: HTMLCanvasElement): GameApp {
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) throw new Error('Canvas 2D not supported')
  preloadSprites([ROSTER[0].id, ROSTER[1].id])
  const stage = stageFor(ROSTER[0].id, ROSTER[1].id)
  preloadArena(stage)
  return {
    canvas, ctx, mode: 'fight', state: createMatch(ROSTER[0], ROSTER[1]), particles: [],
    input: [{ ...IDLE_INPUT }, { ...IDLE_INPUT }], stage, time: 0, lastTime: performance.now(), fps: 0, memory: 0
  }
}

export function stepGame(app: GameApp, dt: number): void {
  if (app.mode === 'pause') return
  stepMatch(app.state, app.input, dt, (x, y, blocked) => spawnSparks(app, { x, y, blocked }))
  stepParticles(app, dt)
  app.time += dt
}

function spawnSparks(app: GameApp, hit: { x: number; y: number; blocked: boolean }): void {
  const count = hit.blocked ? 6 : 14
  const color = hit.blocked ? '#9be7ff' : '#ffd166'
  for (let i = 0; i < count && app.particles.length < MAX_PARTICLES; i += 1) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4
    const speed = 140 + Math.random() * 220
    app.particles.push({ x: hit.x, y: hit.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60, life: 0.35, color, size: hit.blocked ? 3 : 5 })
  }
}

function stepParticles(app: GameApp, dt: number): void {
  let kept = 0
  for (const p of app.particles) {
    p.life -= dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.vy += 900 * dt
    if (p.life > 0) app.particles[kept++] = p
  }
  app.particles.length = kept
}

export function renderGame(app: GameApp, dt: number): void {
  const { ctx, canvas, state } = app
  const w = canvas.width
  const h = canvas.height
  const shake = state.shake > 0 ? Math.sin(app.time * 90) * state.shake : 0
  ctx.save()
  ctx.translate(shake, shake * 0.3)
  drawArena(ctx, w, h, app.stage)
  for (const f of backToFront(state)) drawFighter(ctx, f, app.time)
  drawProjectiles(ctx, state)
  drawParticles(ctx, app.particles)
  drawEffects(ctx, state, app.time)
  ctx.restore()
  drawHud(ctx, state, w, dt)
  if (app.mode === 'fight' || app.mode === 'pause') drawAnnouncer(ctx, state, { w, h })
  if (state.state === 'intro' || app.mode !== 'fight') drawStageLabel(ctx, w, h, app.stage)
  drawWatermark(ctx, w, h)
  if (app.mode === 'pause') drawPause(ctx, w, h)
  const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory
  app.memory = mem ? mem.usedJSHeapSize / 1024 / 1024 : 0
  app.fps = dt > 0 ? app.fps * 0.9 + (1 / dt) * 0.1 : app.fps
}

/** The attacking fighter draws on top so strikes read clearly. */
function backToFront(state: EngineState): EngineState['fighters'] {
  const [a, b] = state.fighters
  return a.attackKind && !b.attackKind ? [b, a] : [a, b]
}

function drawPause(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = 'rgba(12,13,20,0.8)'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 36px SFMono-Regular, ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.fillText('PAUSED', w / 2, h / 2)
  ctx.font = '600 14px SFMono-Regular, ui-monospace, monospace'
  ctx.fillText('Esc to resume · M for menu', w / 2, h / 2 + 32)
}

export function setMode(app: GameApp, mode: Mode): void {
  app.mode = mode
}

export function restartMatch(app: GameApp): void {
  app.state = createMatch(app.state.fighters[0].char, app.state.fighters[1].char)
  app.particles.length = 0
  resetHud()
  app.mode = 'fight'
}

export function changeCharacters(app: GameApp, p1Id: string, p2Id: string): void {
  const p1 = getCharacter(p1Id) ?? ROSTER[0]
  const p2 = getCharacter(p2Id) ?? ROSTER[1]
  preloadSprites([p1.id, p2.id])
  app.stage = stageFor(p1.id, p2.id)
  preloadArena(app.stage)
  app.state = createMatch(p1, p2)
  app.particles.length = 0
  resetHud()
}
