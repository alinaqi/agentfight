import { describe, expect, it } from 'vitest'
import { createMatch, type EngineState, type FighterInput } from './state'
import { stepMatch } from './match'
import { ROSTER } from './roster'

const DT = 1 / 60
const idle: FighterInput = { left: false, right: false, up: false, down: false, light: false, medium: false, heavy: false, block: false, special: false, super: false }
const claude = ROSTER[0]

function fight(p1x = 400, p2x = 470): EngineState {
  const s = createMatch(claude, claude)
  s.introTimer = 0
  s.state = 'fight'
  s.fighters[0].x = p1x
  s.fighters[1].x = p2x
  return s
}

function run(s: EngineState, frames: number, p1: Partial<FighterInput> = {}, p2: Partial<FighterInput> = {}): void {
  for (let i = 0; i < frames; i += 1) stepMatch(s, [{ ...idle, ...p1 }, { ...idle, ...p2 }], DT)
}

function press(s: EngineState, p1: Partial<FighterInput> = {}, p2: Partial<FighterInput> = {}): void {
  run(s, 1, p1, p2)
  run(s, 1)
}

describe('blocking', () => {
  it('blocks by holding away from the opponent', () => {
    const s = fight(840, 910)
    run(s, 1, { heavy: true }, { right: true })
    run(s, 30, {}, { right: true })
    expect(s.events.some((e) => e.type === 'block')).toBe(true)
    expect(s.events.some((e) => e.type === 'hit')).toBe(false)
  })

  it('does not turn around when walking backwards', () => {
    const s = fight()
    run(s, 10, {}, { right: true })
    expect(s.fighters[1].facing).toBe(-1)
  })

  it('a low attack beats a standing guard', () => {
    const s = fight(840, 910)
    s.fighters[0].char = ROSTER[5]
    run(s, 1, { medium: true }, { right: true })
    run(s, 30, {}, { right: true })
    expect(s.events.some((e) => e.type === 'hit')).toBe(true)
  })
})

describe('hit reactions', () => {
  it('puts a grounded defender into hitstun, not blockstun', () => {
    const s = fight()
    press(s, { light: true })
    run(s, 6)
    expect(s.fighters[1].state).toBe('hitstun')
  })

  it('counts combo hits while the defender is still reeling', () => {
    const s = fight()
    press(s, { light: true })
    run(s, 5)
    press(s, { medium: true })
    run(s, 12)
    expect(s.fighters[1].comboCount).toBeGreaterThanOrEqual(2)
  })

  it('juggles a launched defender and knocks them down on landing', () => {
    const s = fight()
    s.fighters[0].char = ROSTER[2]
    press(s, { heavy: true })
    run(s, 14)
    expect(['juggle', 'knockdown']).toContain(s.fighters[1].state)
    run(s, 60)
    expect(['knockdown', 'wakeup']).toContain(s.fighters[1].state)
  })

  it('is invulnerable while waking up and then recovers', () => {
    const s = fight()
    const d = s.fighters[1]
    d.state = 'knockdown'
    d.actionTimer = 0.01
    run(s, 2)
    expect(d.state).toBe('wakeup')
    expect(d.invuln).toBeGreaterThan(0)
    run(s, 60)
    expect(d.state).toBe('idle')
  })

  it('pushes the attacker back when the defender is cornered', () => {
    const s = fight(850, 920)
    press(s, { heavy: true })
    run(s, 30)
    expect(s.fighters[0].x).toBeLessThan(850)
  })
})

describe('offense', () => {
  it('cancels a connecting light attack into a heavier one', () => {
    const s = fight()
    press(s, { light: true })
    run(s, 5)
    press(s, { heavy: true })
    expect(s.fighters[0].attackKind).toBe('heavy')
  })

  it('cannot cancel a whiffed light attack', () => {
    const s = fight(200, 700)
    press(s, { light: true })
    run(s, 5)
    press(s, { heavy: true })
    expect(s.fighters[0].attackKind).toBe('light')
  })

  it('throws a close opponent with light + medium, through their guard', () => {
    const s = fight()
    press(s, { light: true, medium: true }, { block: true })
    run(s, 20, {}, { block: true })
    expect(s.events.some((e) => e.type === 'throw')).toBe(true)
    expect(s.fighters[1].hp).toBeLessThan(claude.health)
    expect(['knockdown', 'juggle']).toContain(s.fighters[1].state)
  })

  it('dashes on a double-tap forward, faster than walking', () => {
    const s = fight(200, 700)
    press(s, { right: true })
    press(s, { right: true })
    expect(s.fighters[0].state).toBe('dash')
    const start = s.fighters[0].x
    run(s, 6)
    expect(s.fighters[0].x - start).toBeGreaterThan(claude.walkSpeed * 6 * DT * 1.5)
  })

  it('backdashes with brief invulnerability', () => {
    const s = fight(400, 700)
    press(s, { left: true })
    press(s, { left: true })
    expect(s.fighters[0].state).toBe('backdash')
    expect(s.fighters[0].invuln).toBeGreaterThan(0)
  })

  it('commits to a jump arc', () => {
    const s = fight(200, 700)
    run(s, 1, { up: true, right: true })
    const vx = s.fighters[0].vx
    run(s, 5, { left: true })
    expect(vx).toBeGreaterThan(0)
    expect(s.fighters[0].vx).toBe(vx)
  })
})

describe('round flow', () => {
  it('holds a KO before awarding the round and resetting', () => {
    const s = fight()
    s.fighters[1].hp = 1
    press(s, { light: true })
    run(s, 10)
    expect(s.state).toBe('round_end')
    expect(s.fighters[1].state).toBe('ko')
    expect(s.roundWinner).toBe(0)
    run(s, 400)
    expect(s.scores).toEqual([1, 0])
    expect(s.round).toBe(2)
    expect(s.fighters[1].hp).toBe(claude.health)
  })

  it('ends a time-over draw instead of hanging', () => {
    const s = fight()
    s.timeLeft = 0.01
    run(s, 400)
    expect(s.scores).toEqual([1, 1])
    expect(s.round).toBe(2)
  })

  it('declares a match winner after two rounds', () => {
    const s = fight()
    s.scores = [1, 0]
    s.fighters[1].hp = 1
    press(s, { light: true })
    run(s, 400)
    expect(s.state).toBe('match_end')
    expect(s.winner).toBe(0)
  })
})
