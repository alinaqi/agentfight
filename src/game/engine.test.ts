import { beforeEach, describe, expect, it } from 'vitest'
import {
  advanceHitstun,
  applyBlock,
  applyHit,
  createFighter,
  createMatch,
  faceOpponent,
  stepFighter,
  type EngineState,
  type FighterInput,
  type FighterState
} from './engine'
import type { CharacterDef } from './types'

const testChar: CharacterDef = {
  id: 'claude',
  name: 'Claude Code',
  glyph: 'C',
  color: '#e0a45c',
  health: 1000,
  walkSpeed: 320,
  jumpVelocity: -860,
  attacks: {
    light: { damage: 60, range: 70, hitstun: 0.16, blockstun: 0.08, knockback: 90, meterGain: 8, startup: 0.06, active: 0.08, recovery: 0.1 },
    medium: { damage: 90, range: 80, hitstun: 0.22, blockstun: 0.12, knockback: 140, meterGain: 12, startup: 0.1, active: 0.09, recovery: 0.16 },
    heavy: { damage: 140, range: 95, hitstun: 0.32, blockstun: 0.18, knockback: 220, meterGain: 18, startup: 0.16, active: 0.1, recovery: 0.24 }
  },
  special: { damage: 120, range: 210, hitstun: 0.3, blockstun: 0.16, knockback: 300, meterGain: 0, startup: 0.14, active: 0.12, recovery: 0.24 },
  superMove: { damage: 340, range: 260, hitstun: 0.5, blockstun: 0.28, knockback: 460, meterGain: 0, startup: 0.22, active: 0.2, recovery: 0.4 },
  moveList: {
    special: 'Quarter-circle + attack',
    super: 'Quarter-circle x2 + attack'
  },
  tagline: 'The careful one',
  archetype: 'All-Rounder',
  story: 'The veteran reviewer who never merges before reading the diff twice.'
}

const idle: FighterInput = {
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

describe('fighter basics', () => {
  let f: FighterState

  beforeEach(() => {
    f = createFighter(testChar, 200, 1, 0)
  })

  it('starts at full health with empty meter and idle state', () => {
    expect(f.hp).toBe(testChar.health)
    expect(f.meter).toBe(0)
    expect(f.state).toBe('idle')
    expect(f.facing).toBe(1)
  })

  it('walks toward the input direction and faces it', () => {
    stepFighter(f, { ...idle, right: true }, 1 / 60)
    expect(f.x).toBeGreaterThan(200)
    expect(f.facing).toBe(1)
    stepFighter(f, { ...idle, left: true }, 1 / 60)
    expect(f.facing).toBe(-1)
  })

  it('jumps then lands on the ground', () => {
    stepFighter(f, { ...idle, up: true }, 1 / 60)
    expect(f.state).toBe('jump')
    expect(f.vy).toBeLessThan(0)
    for (let i = 0; i < 120; i += 1) {
      stepFighter(f, idle, 1 / 60)
    }
    expect(f.state).toBe('idle')
    expect(f.y).toBe(0)
  })

  it('crouches while down is held', () => {
    stepFighter(f, { ...idle, down: true }, 1 / 60)
    expect(f.state).toBe('crouch')
  })

  it('advances hitstun toward zero', () => {
    f.hitstun = 0.2
    advanceHitstun(f, 0.05)
    expect(f.hitstun).toBeCloseTo(0.15)
  })

  it('cycles an attack from startup through active and recovery back to idle', () => {
    stepFighter(f, { ...idle, light: true }, 1 / 60)
    expect(f.state).toBe('attack')
    expect(f.attackPhase).toBe('startup')
    stepFighter(f, idle, 0.2)
    expect(f.attackPhase).toBe('active')
    stepFighter(f, idle, 0.2)
    expect(f.attackPhase).toBe('recovery')
    stepFighter(f, idle, 0.3)
    expect(f.state).toBe('idle')
    expect(f.attackKind).toBeNull()
  })

  it('starts a special and consumes meter', () => {
    f.meter = 100
    stepFighter(f, { ...idle, special: true }, 1 / 60)
    expect(f.state).toBe('special')
    expect(f.meter).toBe(75)
  })

  it('starts a super and consumes the full meter', () => {
    f.meter = 100
    stepFighter(f, { ...idle, super: true }, 1 / 60)
    expect(f.state).toBe('super')
    expect(f.meter).toBe(0)
  })

  it('does not start a special without meter', () => {
    f.meter = 10
    stepFighter(f, { ...idle, special: true }, 1 / 60)
    expect(f.state).not.toBe('special')
  })

  it('does not start a super without full meter', () => {
    f.meter = 50
    stepFighter(f, { ...idle, super: true }, 1 / 60)
    expect(f.state).not.toBe('super')
  })

  it('cannot act while in hitstun', () => {
    f.hitstun = 0.1
    stepFighter(f, { ...idle, right: true }, 1 / 60)
    expect(f.x).toBe(200)
  })

  it('cannot act while in blockstun and returns to idle', () => {
    f.blockstun = 0.01
    stepFighter(f, { ...idle, right: true }, 1 / 60)
    expect(f.x).toBe(200)
    expect(f.state).toBe('idle')
  })

  it('blocks when the block input is held', () => {
    stepFighter(f, { ...idle, block: true }, 1 / 60)
    expect(f.state).toBe('block')
  })
})

describe('combat resolution', () => {
  let state: EngineState
  let attacker: FighterState
  let defender: FighterState

  beforeEach(() => {
    state = createMatch(testChar, testChar)
    attacker = state.fighters[0]
    defender = state.fighters[1]
    attacker.x = 300
    defender.x = 350
  })

  it('applies damage, hitstun, knockback and meter on a clean hit', () => {
    const hit = applyHit(state, { attackerIndex: 0, attack: testChar.attacks.light, targetX: 40 })
    expect(hit.damage).toBeGreaterThan(0)
    expect(defender.hp).toBeLessThan(testChar.health)
    expect(defender.hitstun).toBeGreaterThan(0)
    expect(defender.push).toBeGreaterThan(0)
    expect(attacker.meter).toBe(testChar.attacks.light.meterGain)
    expect(state.events[0]?.type).toBe('hit')
  })

  it('drains the defender meter when they are hit', () => {
    defender.meter = 100
    applyHit(state, { attackerIndex: 0, attack: testChar.attacks.light, targetX: 40 })
    expect(defender.meter).toBeLessThan(100)
  })

  it('reduces a blocked attack to chip and applies blockstun', () => {
    defender.meter = 100
    const block = applyBlock(state, { attackerIndex: 0, attack: testChar.attacks.heavy, targetX: 40 })
    expect(block.damage).toBeLessThan(testChar.attacks.heavy.damage)
    expect(defender.hp).toBe(testChar.health - block.damage)
    expect(defender.state).toBe('blockstun')
    expect(defender.blockstun).toBe(testChar.attacks.heavy.blockstun)
  })

  it('knocks out a fighter when hp reaches zero and records the event', () => {
    defender.hp = 20
    applyHit(state, { attackerIndex: 0, attack: testChar.attacks.heavy, targetX: 40 })
    expect(defender.hp).toBe(0)
    expect(defender.state).toBe('ko')
    expect(state.events.some((e) => e.type === 'ko')).toBe(true)
  })

  it('faces the opponent automatically', () => {
    attacker.x = 500
    faceOpponent(attacker, defender)
    expect(attacker.facing).toBe(-1)
  })

  it('faceOpponent does not turn a knocked-out fighter', () => {
    attacker.state = 'ko'
    attacker.facing = 1
    faceOpponent(attacker, defender)
    expect(attacker.facing).toBe(1)
  })
})

describe('match flow', () => {
  it('starts at round 1 with full time and no winner', () => {
    const state = createMatch(testChar, testChar)
    expect(state.round).toBe(1)
    expect(state.timeLeft).toBe(99)
    expect(state.winner).toBeNull()
    expect(state.scores).toEqual([0, 0])
  })

  it('walks at its speed when moving toward contact', () => {
    const state = createMatch(testChar, testChar)
    state.fighters[0].x = 300
    state.fighters[1].x = 600
    const start = state.fighters[0].x
    for (let i = 0; i < 30; i += 1) {
      stepFighter(state.fighters[0], { ...idle, right: true }, 1 / 60)
    }
    expect(state.fighters[0].x - start).toBeCloseTo(testChar.walkSpeed * 0.5, 0)
  })
})

function hitBoxCheck(a: FighterState, b: FighterState, range: number): boolean {
  return Math.abs(a.x - b.x) <= range && b.state !== 'ko'
}

describe('attack reach', () => {
  it('a light attack cannot hit beyond its range', () => {
    const a = createFighter(testChar, 100, 1, 0)
    const b = createFighter(testChar, 400, -1, 1)
    expect(hitBoxCheck(a, b, testChar.attacks.light.range)).toBe(false)
  })

  it('a light attack can hit inside its range', () => {
    const a = createFighter(testChar, 300, 1, 0)
    const b = createFighter(testChar, 350, -1, 1)
    expect(hitBoxCheck(a, b, testChar.attacks.light.range)).toBe(true)
  })
})
