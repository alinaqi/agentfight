import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { attachKeyboard, keyToAction, onAction } from './keyboard'

function keyEvent(code: string, type: 'keydown' | 'keyup'): Event {
  return { type, code } as unknown as Event
}

describe('keyboard events', () => {
  let offKeyboard: (() => void) | undefined
  let offAction: (() => void) | undefined

  beforeEach(() => {
    vi.stubGlobal('window', {
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    })
  })

  afterEach(() => {
    offKeyboard?.()
    offAction?.()
    vi.unstubAllGlobals()
  })

  it('attaches and detaches keyboard listeners', () => {
    const win = window as unknown as { addEventListener: ReturnType<typeof vi.fn>; removeEventListener: ReturnType<typeof vi.fn> }
    offKeyboard = attachKeyboard()
    expect(win.addEventListener).toHaveBeenCalledWith('keydown', expect.any(Function))
    expect(win.addEventListener).toHaveBeenCalledWith('keyup', expect.any(Function))
    offKeyboard()
    expect(win.removeEventListener).toHaveBeenCalledWith('keydown', expect.any(Function))
  })

  it('notifies subscribers when an action is emitted', () => {
    const seen: Array<[string, number]> = []
    offAction = onAction((action, player) => seen.push([action, player]))
    offKeyboard = attachKeyboard()
    const win = window as unknown as { addEventListener: ReturnType<typeof vi.fn> }
    const down = win.addEventListener.mock.calls[0][1] as (e: Event) => void
    down(keyEvent('KeyA', 'keydown'))
    expect(seen).toContainEqual(['left', 0])
  })

  it('ignores keys outside both control sets', () => {
    expect(keyToAction('KeyZ', 0)).toBeNull()
    expect(keyToAction('KeyZ', 1)).toBeNull()
  })
})
