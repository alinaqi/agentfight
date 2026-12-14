import type { GameApp, Difficulty } from './app'
import { createCpu, cpuInput } from './cpu'
import { createMatch, type FighterInput } from './engine'
import { ROSTER } from './roster'
import { PLAYER1, PLAYER2, type Action } from '../input/keyboard'

const IDLE: FighterInput = {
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

export interface Session {
  app: GameApp
  cpu: ReturnType<typeof createCpu>
  difficulty: Difficulty
  p1Id: string
  p2Id: string
}

export function createSession(app: GameApp, difficulty: Difficulty = 'normal', p1Id = ROSTER[0].id, p2Id = ROSTER[1].id): Session {
  return { app, cpu: createCpu(), difficulty, p1Id, p2Id }
}

export function applyAction(app: GameApp, action: Action, player: number): void {
  const input = app.input[player]
  if (action === 'left') input.left = true
  if (action === 'right') input.right = true
  if (action === 'up') input.up = true
  if (action === 'down') input.down = true
  if (action === 'light') input.light = true
  if (action === 'medium') input.medium = true
  if (action === 'heavy') input.heavy = true
  if (action === 'block') input.block = true
  if (action === 'special') input.special = true
  if (action === 'super') input.super = true
}

export function resetPressed(app: GameApp): void {
  app.input[0] = { ...IDLE }
  app.input[1] = { ...IDLE }
}

export function cpuTick(session: Session, dt: number): void {
  const input = cpuInput(session.cpu, session.app.state.fighters[1].x, session.app.state.fighters[0].x, dt, session.difficulty)
  session.app.input[1] = input
}

export function keyLegend(): string {
  return [
    'P1: A/D move · W jump · S crouch · E block · F/G/H attack · Q special · R super',
    'P2: Arrows move · ↑ jump · ↓ crouch · Numpad0 block · Numpad1/2/3 attack · Numpad4 special · Numpad5 super'
  ].join('\n')
}

export { PLAYER1, PLAYER2, createMatch }
