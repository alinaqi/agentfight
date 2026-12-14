import { describe, expect, it } from 'vitest'
import { cpuInput, createCpu } from './cpu'
import { createFighter } from './state'
import { startAttack } from './attacks'
import { ROSTER } from './roster'

const always = (): number => 0
function pair(meX: number, oppX: number) {
  const me = createFighter(ROSTER[0], meX, oppX > meX ? 1 : -1, 1)
  const opp = createFighter(ROSTER[1], oppX, oppX > meX ? -1 : 1, 0)
  return { me, opp, projectiles: [] }
}

describe('cpu', () => {
  it('produces an input for every difficulty', () => {
    for (const difficulty of ['easy', 'normal', 'hard'] as const) {
      const input = cpuInput(createCpu(difficulty), pair(100, 300), 0.5)
      expect(input).toHaveProperty('left')
      expect(input).toHaveProperty('block')
    }
  })

  it('thinks faster on hard than easy', () => {
    const easy = createCpu('easy')
    const hard = createCpu('hard')
    cpuInput(easy, pair(100, 300), 0.5)
    cpuInput(hard, pair(100, 300), 0.5)
    expect(hard.thinkTimer).toBeLessThan(easy.thinkTimer)
  })

  it('approaches from far away', () => {
    const input = cpuInput(createCpu('hard', always), pair(100, 600), 0.01)
    expect(input.right).toBe(true)
  })

  it('guards against an incoming strike by holding back', () => {
    const view = pair(400, 470)
    startAttack(view.opp, 'heavy')
    const input = cpuInput(createCpu('hard', always), view, 0.01)
    expect(input.left).toBe(true)
    expect(input.light || input.medium || input.heavy).toBe(false)
  })

  it('crouch-guards a low attack', () => {
    const view = pair(400, 470)
    view.opp.crouching = true
    startAttack(view.opp, 'medium')
    const input = cpuInput(createCpu('hard', always), view, 0.01)
    expect(input.down).toBe(true)
  })

  it('anti-airs a close jump-in', () => {
    const view = pair(400, 480)
    view.opp.onGround = false
    view.opp.y = -120
    view.opp.state = 'jump'
    const input = cpuInput(createCpu('hard', always), view, 0.01)
    expect(input.heavy).toBe(true)
  })

  it('punishes a whiffed attack in recovery', () => {
    const view = pair(400, 480)
    startAttack(view.opp, 'heavy')
    view.opp.attackPhase = 'recovery'
    view.opp.attackTimer = 0.2
    const input = cpuInput(createCpu('hard', always), view, 0.01)
    expect(input.light || input.medium || input.heavy || input.super).toBe(true)
  })
})
