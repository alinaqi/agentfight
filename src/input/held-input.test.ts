import { beforeEach, describe, expect, it, vi } from 'vitest'
import { attachKeyboard, keyToAction, PLAYER1, PLAYER2, readHeldInput } from './keyboard'

function fakeKeyEvent(code: string, type: 'keydown' | 'keyup'): Event {
  return { type, code } as unknown as Event
}

describe('held input', () => {
  let calls: Array<[string, (e: Event) => void]>
  let detach: (() => void) | undefined

  beforeEach(() => {
    calls = []
    const win = {
      addEventListener: (type: string, fn: (e: Event) => void) => {
        calls.push([type, fn])
      },
      removeEventListener: () => undefined
    }
    vi.stubGlobal('window', win)
    detach = undefined
  })

  it('reports P1 movement from held keys', () => {
    const off = attachKeyboard()
    detach = off
    const down = calls.find(([type]) => type === 'keydown')?.[1]
    down?.(fakeKeyEvent(PLAYER1.keys.right, 'keydown'))
    expect(readHeldInput(0).right).toBe(true)
    expect(readHeldInput(0).left).toBe(false)
    detach?.()
  })

  it('clears P1 movement when the key is released', () => {
    const off = attachKeyboard()
    detach = off
    const down = calls.find(([type]) => type === 'keydown')?.[1]
    const up = calls.find(([type]) => type === 'keyup')?.[1]
    down?.(fakeKeyEvent(PLAYER1.keys.right, 'keydown'))
    readHeldInput(0)
    up?.(fakeKeyEvent(PLAYER1.keys.right, 'keyup'))
    expect(readHeldInput(0).right).toBe(false)
    detach?.()
  })

  it('still reports a tap released before the next sample, exactly once', () => {
    const off = attachKeyboard()
    detach = off
    const down = calls.find(([type]) => type === 'keydown')?.[1]
    const up = calls.find(([type]) => type === 'keyup')?.[1]
    down?.(fakeKeyEvent(PLAYER1.keys.light, 'keydown'))
    up?.(fakeKeyEvent(PLAYER1.keys.light, 'keyup'))
    expect(readHeldInput(0).light).toBe(true)
    expect(readHeldInput(0).light).toBe(false)
    detach?.()
  })

  it('keeps one player reading from consuming the other player\'s taps', () => {
    const off = attachKeyboard()
    detach = off
    const down = calls.find(([type]) => type === 'keydown')?.[1]
    const up = calls.find(([type]) => type === 'keyup')?.[1]
    down?.(fakeKeyEvent(PLAYER2.keys.heavy, 'keydown'))
    up?.(fakeKeyEvent(PLAYER2.keys.heavy, 'keyup'))
    readHeldInput(0)
    expect(readHeldInput(1).heavy).toBe(true)
    detach?.()
  })

  it('reports P2 attacks from held keys', () => {
    const off = attachKeyboard()
    detach = off
    const down = calls.find(([type]) => type === 'keydown')?.[1]
    down?.(fakeKeyEvent(PLAYER2.keys.heavy, 'keydown'))
    expect(readHeldInput(1).heavy).toBe(true)
    detach?.()
  })
})

describe('key mapping', () => {
  it('keeps P1 and P2 mappings independent', () => {
    expect(keyToAction('KeyA', 0)).toBe('left')
    expect(keyToAction('KeyA', 1)).toBeNull()
    expect(keyToAction('ArrowLeft', 1)).toBe('left')
  })
})
