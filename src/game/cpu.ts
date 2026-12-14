import type { FighterInput } from '../game/engine'
import type { Difficulty } from '../game/app'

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

export interface CpuState {
  thinkTimer: number
  action: keyof typeof IDLE
}

export function createCpu(): CpuState {
  return { thinkTimer: 0, action: 'block' }
}

export function cpuInput(cpu: CpuState, myX: number, otherX: number, dt: number, difficulty: Difficulty): FighterInput {
  cpu.thinkTimer -= dt
  if (cpu.thinkTimer <= 0) {
    cpu.thinkTimer = decisionDelay(difficulty)
    cpu.action = chooseAction(myX, otherX, difficulty)
  }
  const input: FighterInput = { ...IDLE }
  const action = cpu.action
  if (action === 'left') input.left = true
  if (action === 'right') input.right = true
  if (action === 'up') input.up = true
  if (action === 'down') input.down = true
  if (action === 'block') input.block = true
  if (action === 'light') input.light = true
  if (action === 'medium') input.medium = true
  if (action === 'heavy') input.heavy = true
  if (action === 'special') input.special = true
  if (action === 'super') input.super = true
  return input
}

function chooseAction(myX: number, otherX: number, difficulty: Difficulty): keyof typeof IDLE {
  const distance = Math.abs(myX - otherX)
  const toward = myX < otherX ? 'right' : 'left'
  const away = myX < otherX ? 'left' : 'right'
  if (distance > 250) return difficulty === 'hard' ? toward : Math.random() < 0.7 ? toward : 'block'
  if (distance < 70) {
    const options: Array<keyof typeof IDLE> = difficulty === 'easy'
      ? ['light', 'block', 'block', 'medium']
      : ['light', 'medium', 'heavy', 'block', 'special']
    return options[Math.floor(Math.random() * options.length)]
  }
  const options: Array<keyof typeof IDLE> = difficulty === 'easy'
    ? [toward, 'light', 'block']
    : difficulty === 'normal'
      ? [toward, toward, 'light', 'medium', 'block', away]
      : [toward, toward, 'light', 'medium', 'heavy', 'special', 'block', 'super']
  return options[Math.floor(Math.random() * options.length)]
}

function decisionDelay(difficulty: Difficulty): number {
  if (difficulty === 'easy') return 0.35
  if (difficulty === 'normal') return 0.22
  return 0.12
}
