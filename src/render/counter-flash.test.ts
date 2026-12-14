import { describe, expect, it } from 'vitest'
import { createMatch } from '../game/state'
import { ROSTER } from '../game/roster'
import { counterFlash } from './announcer'

describe('counter callout', () => {
  it('shows briefly after a counter, on the countering side', () => {
    const s = createMatch(ROSTER[0], ROSTER[1])
    expect(counterFlash(s)).toBeNull()
    s.events.push({ type: 'counter', attackerIndex: 1 }, { type: 'hit', attackerIndex: 1, damage: 300 })
    s.impactTime = 0.1
    expect(counterFlash(s)).toEqual({ side: 1, age: 0.1 })
    s.impactTime = 1.2
    expect(counterFlash(s)).toBeNull()
  })
})
