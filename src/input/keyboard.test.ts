import { describe, expect, it } from 'vitest'
import { keyToAction, PLAYER1, PLAYER2 } from './keyboard'

describe('keyboard', () => {
  it('maps P1 keys to actions', () => {
    expect(keyToAction('KeyA', 0)).toBe('left')
    expect(keyToAction('KeyH', 0)).toBe('heavy')
    expect(keyToAction('KeyQ', 0)).toBe('special')
  })

  it('maps P2 keys to actions', () => {
    expect(keyToAction('ArrowLeft', 1)).toBe('left')
    expect(keyToAction('Numpad3', 1)).toBe('heavy')
    expect(keyToAction('Numpad5', 1)).toBe('super')
  })

  it('gives P2 numpad-free alternates', () => {
    expect(keyToAction('Comma', 1)).toBe('light')
    expect(keyToAction('Slash', 1)).toBe('heavy')
    expect(keyToAction('BracketRight', 1)).toBe('super')
    expect(keyToAction('Comma', 0)).toBeNull()
  })

  it('does not leak a P1 key to P2', () => {
    expect(keyToAction('KeyA', 1)).toBeNull()
    expect(keyToAction('ArrowLeft', 0)).toBeNull()
  })

  it('exposes control sets with all ten actions', () => {
    const actions = ['left', 'right', 'up', 'down', 'light', 'medium', 'heavy', 'block', 'special', 'super']
    expect(Object.keys(PLAYER1.keys).sort()).toEqual(actions.sort())
    expect(Object.keys(PLAYER2.keys).sort()).toEqual(actions.sort())
  })
})
