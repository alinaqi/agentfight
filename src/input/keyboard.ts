export interface KeyBinding {
  label: string
  code: string
}

export interface ControlSet {
  name: string
  keys: Record<string, string>
}

export const PLAYER1: ControlSet = {
  name: 'P1',
  keys: {
    left: 'KeyA',
    right: 'KeyD',
    up: 'KeyW',
    down: 'KeyS',
    light: 'KeyF',
    medium: 'KeyG',
    heavy: 'KeyH',
    block: 'KeyE',
    special: 'KeyQ',
    super: 'KeyR'
  }
}

export const PLAYER2: ControlSet = {
  name: 'P2',
  keys: {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    up: 'ArrowUp',
    down: 'ArrowDown',
    light: 'Numpad1',
    medium: 'Numpad2',
    heavy: 'Numpad3',
    block: 'Numpad0',
    special: 'Numpad4',
    super: 'Numpad5'
  }
}

export type Action = 'left' | 'right' | 'up' | 'down' | 'light' | 'medium' | 'heavy' | 'block' | 'special' | 'super'

const pressed = new Set<string>()
const listeners = new Set<(action: Action, player: number) => void>()

export function keyToAction(code: string, player: number): Action | null {
  const set = player === 0 ? PLAYER1 : PLAYER2
  for (const [action, key] of Object.entries(set.keys)) {
    if (key === code) return action as Action
  }
  return null
}

export function attachKeyboard(): () => void {
  const down = (event: KeyboardEvent): void => {
    if (event.code === 'Space') event.preventDefault()
    if (pressed.has(event.code)) return
    pressed.add(event.code)
    for (const player of [0, 1]) {
      const action = keyToAction(event.code, player)
      if (action) listeners.forEach((fn) => fn(action, player))
    }
  }
  const up = (event: KeyboardEvent): void => {
    pressed.delete(event.code)
  }
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  return () => {
    window.removeEventListener('keydown', down)
    window.removeEventListener('keyup', up)
  }
}

export function onAction(fn: (action: Action, player: number) => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function setPressed(action: Action, player: number): void {
  listeners.forEach((fn) => fn(action, player))
}
