import { getCharacter, ROSTER } from './roster'
import { createMatch, faceOpponent, stepFighter, type EngineState, type FighterInput } from './engine'
import { drawArena, drawEffects, drawFighter, drawHud, drawParticles, type Particle } from '../render/canvas'

export type Mode = 'menu' | 'select' | 'fight' | 'pause'
export type Difficulty = 'easy' | 'normal' | 'hard'

const IDLE_INPUT: FighterInput = {
  left: false,
  right: false,
  up: false,
  down: false,
  light: false,
  medium: false,
  heavy: false,
  block: false,
  special: false,
  super: false
}

export interface GameApp {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  mode: Mode
  state: EngineState
  particles: Particle[]
  input: [FighterInput, FighterInput]
  time: number
  lastTime: number
  fps: number
  memory: number
}

export function createApp(canvas: HTMLCanvasElement): GameApp {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D not supported')
  const state = createMatch(ROSTER[0], ROSTER[1])
  return {
    canvas,
    ctx,
    mode: 'fight',
    state,
    particles: [],
    input: [{ ...IDLE_INPUT }, { ...IDLE_INPUT }],
    time: 0,
    lastTime: performance.now(),
    fps: 0,
    memory: 0
  }
}

export function stepGame(app: GameApp, dt: number): void {
  if (app.mode === 'pause') return
  const state = app.state
  if (state.hitstop > 0) {
    state.hitstop -= dt
    return
  }
  if (state.introTimer > 0) {
    state.introTimer -= dt
    return
  }
  if (state.timeLeft > 0) state.timeLeft -= dt
  if (state.timeLeft <= 0) {
    state.timeLeft = 0
    state.events.push({ type: 'timer' })
    endRound(state)
    return
  }
  faceOpponent(state.fighters[0], state.fighters[1])
  faceOpponent(state.fighters[1], state.fighters[0])
  stepFighter(state.fighters[0], app.input[0], dt)
  stepFighter(state.fighters[1], app.input[1], dt)
  resolveActiveAttacks(state)
  stepParticles(app, dt)
  app.time += dt
  app.state.shake = Math.max(0, app.state.shake - dt * 40)
}

function resolveActiveAttacks(state: EngineState): void {
  for (const f of state.fighters) {
    if (f.attackPhase !== 'active' || f.attackHasHit) continue
    const other = state.fighters[1 - f.index]
    const attack = f.attackKind === 'special' ? f.char.special : f.attackKind === 'super' ? f.char.superMove : f.attackKind ? f.char.attacks[f.attackKind] : null
    if (!attack) continue
    const distance = Math.abs(f.x - other.x)
    if (distance <= attack.range && other.state !== 'ko') {
      f.attackHasHit = true
      const hit = hitOpponent(state, f.index, attack)
      const x = f.x + (other.x - f.x) / 2
      spawnHitParticles(appFromState(state), x, other.y ? 300 : 350, hit)
    }
  }
}

function hitOpponent(state: EngineState, attackerIndex: number, attack: import('../game/types').AttackDef): import('../game/engine').HitResult {
  const defender = state.fighters[1 - attackerIndex]
  const targetX = 30
  void defender
  const result = defender.state === 'block'
    ? applyBlockOnly(state, attackerIndex, attack)
    : applyCleanOnly(state, attackerIndex, attack, targetX)
  state.events.push({
    type: result.blocked ? 'block' : 'hit',
    attackerIndex,
    defenderIndex: defender.index,
    damage: result.damage,
    attack
  })
  if (defender.hp <= 0) {
    defender.hp = 0
    defender.state = 'ko'
    state.events.push({ type: 'ko', attackerIndex, defenderIndex: defender.index })
  }
  return result
}

function applyBlockOnly(state: EngineState, attackerIndex: number, attack: import('../game/types').AttackDef): import('../game/engine').HitResult {
  const attacker = state.fighters[attackerIndex]
  const defender = state.fighters[1 - attackerIndex]
  const damage = Math.max(1, Math.round(attack.damage * 0.18))
  defender.hp = Math.max(0, defender.hp - damage)
  defender.blockstun = attack.blockstun
  defender.state = 'blockstun'
  attacker.meter = Math.min(100, attacker.meter + Math.round(attack.meterGain / 2))
  state.lastHit = { kind: 'block', x: defender.x - 20 * defender.facing, y: 300, damage, defenderIndex: defender.index, attack }
  state.shake = Math.min(12, state.shake + 1)
  return { damage, blocked: true, ko: defender.hp === 0, super: false }
}

function applyCleanOnly(state: EngineState, attackerIndex: number, attack: import('../game/types').AttackDef, targetX: number): import('../game/engine').HitResult {
  const attacker = state.fighters[attackerIndex]
  const defender = state.fighters[1 - attackerIndex]
  const damage = Math.round(attack.damage)
  defender.hp = Math.max(0, defender.hp - damage)
  defender.hitstun = attack.hitstun
  defender.state = 'blockstun'
  defender.x += targetX * attacker.facing
  defender.meter = Math.max(0, defender.meter - 4)
  attacker.meter = Math.min(100, attacker.meter + attack.meterGain)
  state.lastHit = { kind: 'hit', x: defender.x, y: 300, damage, defenderIndex: defender.index, attack }
  state.shake = Math.min(12, state.shake + 4 + damage / 50)
  state.hitstop = attacker.attackKind === 'super' ? 0.16 : 0.06
  return { damage, blocked: false, ko: defender.hp === 0, super: attacker.attackKind === 'super' }
}

function spawnHitParticles(app: GameApp, x: number, y: number, hit: { damage: number; blocked: boolean }): void {
  const color = hit.blocked ? '#ffffff' : '#ffd166'
  for (let i = 0; i < 8; i += 1) {
    app.particles.push({
      x,
      y,
      vx: Math.cos((i / 8) * Math.PI * 2) * 120,
      vy: Math.sin((i / 8) * Math.PI * 2) * 120,
      life: 0.3,
      color,
      size: 4
    })
  }
}

function stepParticles(app: GameApp, dt: number): void {
  for (const p of app.particles) {
    p.life -= dt
    p.x += p.vx * dt
    p.y += p.vy * dt
  }
  app.particles = app.particles.filter((p) => p.life > 0)
}

function endRound(state: EngineState): void {
  const p1 = state.fighters[0]
  const p2 = state.fighters[1]
  if (p1.hp === p2.hp) return
  const winner = p1.hp > p2.hp ? 0 : 1
  state.scores[winner] += 1
  state.events.push({ type: 'round', round: state.round, winner })
  if (state.scores[winner] >= 2) {
    state.winner = winner
    state.state = 'match_end'
    state.events.push({ type: 'match', winner })
  } else {
    state.round += 1
    resetRound(state)
  }
}

function resetRound(state: EngineState): void {
  state.timeLeft = 99
  state.introTimer = 0.8
  state.hitstop = 0
  state.lastHit = null
  state.fighters[0].hp = state.fighters[0].char.health
  state.fighters[0].meter = 0
  state.fighters[0].x = 360
  state.fighters[0].y = 0
  state.fighters[0].state = 'idle'
  state.fighters[1].hp = state.fighters[1].char.health
  state.fighters[1].meter = 0
  state.fighters[1].x = 600
  state.fighters[1].y = 0
  state.fighters[1].state = 'idle'
}

function appFromState(_state: EngineState): GameApp {
  return currentApp
}

let currentApp: GameApp

export function bindApp(app: GameApp): void {
  currentApp = app
}

export function renderGame(app: GameApp, dt: number): void {
  const { ctx, canvas } = app
  const w = canvas.width
  const h = canvas.height
  ctx.clearRect(0, 0, w, h)
  const shakeX = app.state.shake > 0 ? Math.sin(app.time * 90) * app.state.shake : 0
  ctx.save()
  ctx.translate(shakeX, 0)
  drawArena(ctx, w, h, app.time)
  drawFighter(ctx, app.state.fighters[0], app.time)
  drawFighter(ctx, app.state.fighters[1], app.time)
  drawParticles(ctx, app.particles)
  drawEffects(ctx, app.state, app.time - Math.floor(app.time))
  ctx.restore()
  drawHud(ctx, app.state, w)
  if (app.state.state === 'match_end') {
    drawEnd(ctx, app.state, w, h)
  }
  if (app.state.introTimer > 0) {
    ctx.fillStyle = 'rgba(12,13,20,0.7)'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#ffffff'
    ctx.font = '700 48px SFMono-Regular, ui-monospace, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(app.state.fighters[0].char.name.toUpperCase(), w / 2, h / 2 - 30)
    ctx.fillText('VS', w / 2, h / 2 + 30)
    ctx.fillText(app.state.fighters[1].char.name.toUpperCase(), w / 2, h / 2 + 90)
    ctx.font = '600 16px SFMono-Regular, ui-monospace, monospace'
    ctx.fillText('READY?', w / 2, h / 2 + 150)
  }
  if (app.mode === 'pause') {
    ctx.fillStyle = 'rgba(12,13,20,0.8)'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#ffffff'
    ctx.font = '700 32px SFMono-Regular, ui-monospace, monospace'
    ctx.textAlign = 'center'
    ctx.fillText('PAUSED', w / 2, h / 2)
  }
  const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory
  const memory = mem ? mem.usedJSHeapSize / 1024 / 1024 : 0
  app.memory = memory
  app.fps = dt > 0 ? 1 / dt : 0
}

function drawEnd(ctx: CanvasRenderingContext2D, state: EngineState, w: number, h: number): void {
  ctx.fillStyle = 'rgba(12,13,20,0.75)'
  ctx.fillRect(0, 0, w, h)
  const winner = state.winner === null ? '' : state.fighters[state.winner].char.name.toUpperCase()
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 42px SFMono-Regular, ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.fillText(`${winner} WINS`, w / 2, h / 2)
  ctx.font = '600 16px SFMono-Regular, ui-monospace, monospace'
  ctx.fillText('Press R to rematch', w / 2, h / 2 + 40)
}

export function setMode(app: GameApp, mode: Mode): void {
  app.mode = mode
}

export function restartMatch(app: GameApp): void {
  app.state = createMatch(app.state.fighters[0].char, app.state.fighters[1].char)
  app.mode = 'fight'
}

export function changeCharacters(app: GameApp, p1Id: string, p2Id: string): void {
  const p1 = getCharacter(p1Id) ?? ROSTER[0]
  const p2 = getCharacter(p2Id) ?? ROSTER[1]
  app.state = createMatch(p1, p2)
}
