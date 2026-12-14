import { describe, expect, it } from 'vitest'
import { createMatch, type EngineState, type FighterInput } from './state'
import { stepMatch } from './match'
import { getCharacter, ROSTER } from './roster'

const DT = 1 / 60
const idle: FighterInput = { left: false, right: false, up: false, down: false, light: false, medium: false, heavy: false, block: false, special: false, super: false }

function fight(p1: string, p2: string, p1x = 400, p2x = 470): EngineState {
  const s = createMatch(getCharacter(p1)!, getCharacter(p2)!)
  s.introTimer = 0
  s.state = 'fight'
  s.fighters[0].x = p1x
  s.fighters[1].x = p2x
  s.fighters[0].meter = 100
  return s
}

function run(s: EngineState, frames: number, p1: Partial<FighterInput> = {}, p2: Partial<FighterInput> = {}): void {
  for (let i = 0; i < frames; i += 1) stepMatch(s, [{ ...idle, ...p1 }, { ...idle, ...p2 }], DT)
}

const superHits = (s: EngineState) => s.events.filter((e) => (e.type === 'hit' || e.type === 'throw') && e.attackerIndex === 0 && e.attack === s.fighters[0].char.superMove)

describe('super move types', () => {
  it('gives every agent a different kind of super', () => {
    const styles = ROSTER.map((c) => c.superMove.style)
    expect(new Set(styles).size).toBe(ROSTER.length)
    expect(styles.every(Boolean)).toBe(true)
  })

  it('Claude counters: a strike into the stance is cancelled and punished', () => {
    const s = fight('claude', 'codex')
    run(s, 1, { super: true })
    run(s, 4)
    run(s, 1, {}, { heavy: true })
    run(s, 40)
    expect(s.fighters[0].hp).toBe(s.fighters[0].char.health)
    expect(s.fighters[1].hp).toBeLessThan(s.fighters[1].char.health - 200)
    expect(s.events.some((e) => e.type === 'counter' && e.attackerIndex === 0)).toBe(true)
  })

  it('Claude whiffing the counter is left open to punishment', () => {
    const s = fight('claude', 'codex')
    run(s, 1, { super: true })
    run(s, 40)
    run(s, 1, {}, { heavy: true })
    run(s, 30)
    expect(s.fighters[0].hp).toBeLessThan(s.fighters[0].char.health)
    expect(s.events.some((e) => e.type === 'counter')).toBe(false)
  })

  it('Codex barrage lands a flurry of hits', () => {
    const s = fight('codex', 'claude')
    run(s, 1, { super: true })
    run(s, 120)
    expect(superHits(s).length).toBeGreaterThanOrEqual(5)
  })

  it('Antigravity gravity well pulls a distant opponent in and lifts them', () => {
    const s = fight('antigravity', 'claude', 300, 600)
    run(s, 1, { super: true })
    for (let i = 0; i < 60 && superHits(s).length === 0; i += 1) run(s, 1)
    expect(superHits(s).length).toBe(1)
    run(s, 20)
    expect(s.fighters[1].x).toBeLessThan(560)
    expect(s.fighters[1].onGround).toBe(false)
  })

  it('Kimi beam pierces and hits several times', () => {
    const s = fight('kimi', 'claude', 200, 700)
    run(s, 1, { super: true })
    run(s, 120)
    expect(superHits(s).length).toBeGreaterThanOrEqual(3)
  })

  it('Zcode command grab cannot be blocked', () => {
    const s = fight('zcode', 'claude', 400, 480)
    run(s, 1, { super: true }, { block: true })
    run(s, 60, {}, { block: true })
    expect(superHits(s).length).toBe(1)
    expect(s.events.some((e) => e.type === 'block')).toBe(false)
    expect(s.fighters[1].hp).toBeLessThan(s.fighters[1].char.health - 250)
  })

  it('T3 teleports behind the opponent and crosses up their guard', () => {
    const s = fight('t3', 'claude', 300, 600)
    run(s, 1, { super: true }, { block: true })
    run(s, 40, {}, { block: true })
    expect(s.fighters[0].x).toBeGreaterThan(s.fighters[1].x)
    expect(superHits(s).length).toBe(1)
    expect(s.events.some((e) => e.type === 'block')).toBe(false)
  })
})
