import { describe, expect, it } from 'vitest'
import { applyAction, keyLegend, resetPressed } from './session'
import { createMatch, type FighterInput } from './engine'
import { ROSTER } from './roster'
import type { Action } from '../input/keyboard'

function fakeApp(): { input: [FighterInput, FighterInput] } {
  createMatch(ROSTER[0], ROSTER[1])
  return {
    input: [
      { left: false, right: false, up: false, down: false, light: false, medium: false, heavy: false, block: false, special: false, super: false },
      { left: false, right: false, up: false, down: false, light: false, medium: false, heavy: false, block: false, special: false, super: false }
    ]
  }
}

describe('session', () => {
  it('applies an action to the correct player', () => {
    const app = fakeApp() as unknown as Parameters<typeof resetPressed>[0]
    resetPressed(app)
    applyAction(app, 'right', 0)
    expect(app.input[0].right).toBe(true)
    expect(app.input[1].right).toBe(false)
  })

  it('resets both player inputs', () => {
    const app = fakeApp() as unknown as Parameters<typeof resetPressed>[0]
    applyAction(app, 'heavy', 0)
    applyAction(app, 'left', 1)
    resetPressed(app)
    expect(app.input[0].heavy).toBe(false)
    expect(app.input[1].left).toBe(false)
  })

  it('lists the controls', () => {
    expect(keyLegend()).toContain('P1:')
    expect(keyLegend()).toContain('P2:')
  })

  it('handles every action without throwing', () => {
    const app = fakeApp() as unknown as Parameters<typeof resetPressed>[0]
    const actions: Action[] = ['left', 'right', 'up', 'down', 'light', 'medium', 'heavy', 'block', 'special', 'super']
    for (const action of actions) {
      resetPressed(app)
      applyAction(app, action, 0)
    }
  })
})
