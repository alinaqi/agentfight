import { describe, expect, it } from 'vitest'
import { cpuInput, createCpu } from './cpu'

describe('cpu', () => {
  it('produces an input without throwing for every difficulty', () => {
    for (const difficulty of ['easy', 'normal', 'hard'] as const) {
      const cpu = createCpu()
      const input = cpuInput(cpu, 100, 300, 0.5, difficulty)
      expect(input).toHaveProperty('left')
      expect(input).toHaveProperty('right')
      expect(input).toHaveProperty('light')
      expect(input).toHaveProperty('block')
    }
  })

  it('acts faster on hard than easy', () => {
    const easy = createCpu()
    const hard = createCpu()
    cpuInput(easy, 100, 300, 0.5, 'easy')
    cpuInput(hard, 100, 300, 0.5, 'hard')
    expect(hard.thinkTimer).toBeLessThan(easy.thinkTimer)
  })

  it('tends to approach from far away', () => {
    const cpu = createCpu()
    cpu.thinkTimer = 0
    const input = cpuInput(cpu, 100, 400, 0.01, 'hard')
    expect(input.right).toBe(true)
  })
})
