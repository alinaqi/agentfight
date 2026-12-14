export interface KeyBinding {
  label: string
  code: string
}

export interface ControlSet {
  name: string
  keys: Record<string, string>
  /** Second binding per action, e.g. for keyboards without a numpad. */
  alt?: Record<string, string>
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
  },
  alt: {
    light: 'Comma',
    medium: 'Period',
    heavy: 'Slash',
    block: 'Semicolon',
    special: 'Quote',
    super: 'BracketRight'
  }
}

export type Action = 'left' | 'right' | 'up' | 'down' | 'light' | 'medium' | 'heavy' | 'block' | 'special' | 'super'

export interface HeldInput {
  left: boolean
  right: boolean
  up: boolean
  down: boolean
  light: boolean
  medium: boolean
  heavy: boolean
  block: boolean
  special: boolean
  super: boolean
}

const held = new Set<string>()
const listeners = new Set<(action: Action, player: number) => void>()

export function readHeldInput(player: number): HeldInput {
  const set = player === 0 ? PLAYER1 : PLAYER2
  const on = (action: Action): boolean => held.has(set.keys[action]) || (set.alt?.[action] !== undefined && held.has(set.alt[action]))
  return {
    left: on('left'),
    right: on('right'),
    up: on('up'),
    down: on('down'),
    light: on('light'),
    medium: on('medium'),
    heavy: on('heavy'),
    block: on('block'),
    special: on('special'),
    super: on('super')
  }
}

export function keyToAction(code: string, player: number): Action | null {
  const set = player === 0 ? PLAYER1 : PLAYER2
  for (const keys of [set.keys, set.alt ?? {}]) {
    for (const [action, key] of Object.entries(keys)) {
      if (key === code) return action as Action
    }
  }
  return null
}

export function attachKeyboard(): () => void {
  const down = (event: KeyboardEvent): void => {
    if (event.code === 'Space' || keyToAction(event.code, 0) || keyToAction(event.code, 1)) event.preventDefault?.()
    const wasHeld = held.has(event.code)
    held.add(event.code)
    for (const player of [0, 1]) {
      const action = keyToAction(event.code, player)
      if (action && !wasHeld) listeners.forEach((fn) => fn(action, player))
    }
  }
  const up = (event: KeyboardEvent): void => {
    held.delete(event.code)
  }
  const blur = (): void => held.clear()
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', blur)
  return () => {
    window.removeEventListener('keydown', down)
    window.removeEventListener('keyup', up)
    window.removeEventListener('blur', blur)
  }
}

export function onAction(fn: (action: Action, player: number) => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function setPressed(action: Action, player: number): void {
  listeners.forEach((fn) => fn(action, player))
}
