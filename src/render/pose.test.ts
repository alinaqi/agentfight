import { describe, expect, it } from 'vitest'
import { createFighter, type FighterAction, type FighterState } from '../game/state'
import { ROSTER } from '../game/roster'
import { jointPositions, poseFor, type Joints } from './pose'
import { lookFor } from './looks'

const ACTIONS: FighterAction[] = [
  'idle', 'walk', 'jump', 'crouch', 'dash', 'backdash', 'attack', 'special', 'super', 'throw',
  'block', 'blockstun', 'hitstun', 'juggle', 'knockdown', 'wakeup', 'ko', 'win'
]

function fighter(patch: Partial<FighterState> = {}): FighterState {
  return Object.assign(createFighter(ROSTER[0], 300, 1, 0), patch)
}

function joints(f: FighterState): Joints {
  return { ...jointPositions(poseFor(f, 0.5)) }
}

function top(j: Joints): number {
  return Math.min(j.head.y, j.handF.y, j.handB.y)
}

describe('poseFor', () => {
  it('produces finite joints for every action', () => {
    for (const state of ACTIONS) {
      for (const attackKind of ['light', 'medium', 'heavy', 'special', 'super', 'throw'] as const) {
        const j = joints(fighter({ state, attackKind, attackPhase: 'active', attackTimer: 0.05 }))
        for (const p of Object.values(j)) {
          expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true)
        }
      }
    }
  })

  it('keeps a standing fighter about 165px tall with feet on the floor', () => {
    const j = joints(fighter())
    expect(-j.head.y).toBeGreaterThan(145)
    expect(-j.head.y).toBeLessThan(185)
    expect(Math.max(j.footF.y, j.footB.y)).toBeCloseTo(0, 0)
  })

  it('crouches lower than idle', () => {
    const idle = joints(fighter())
    const crouch = joints(fighter({ state: 'crouch', crouching: true }))
    expect(crouch.head.y).toBeGreaterThan(idle.head.y + 40)
    expect(Math.max(crouch.footF.y, crouch.footB.y)).toBeCloseTo(0, 0)
  })

  it('extends the striking limb further on an active heavy than at idle', () => {
    const idle = joints(fighter())
    const heavy = joints(fighter({ state: 'attack', attackKind: 'heavy', attackPhase: 'active', attackTimer: 0.05 }))
    const reach = (j: Joints): number => Math.max(j.handF.x, j.footF.x)
    expect(reach(heavy)).toBeGreaterThan(reach(idle) + 25)
  })

  it('lies near-horizontal when knocked down', () => {
    const j = joints(fighter({ state: 'knockdown', stateTime: 0.3 }))
    expect(Math.abs(j.head.y - j.hip.y)).toBeLessThan(30)
    expect(Math.abs(j.head.x - j.hip.x)).toBeGreaterThan(50)
    expect(top(j)).toBeGreaterThan(-60)
  })

  it('raises the guard arms when blocking', () => {
    const idle = joints(fighter())
    const block = joints(fighter({ state: 'block', guard: 'high' }))
    expect(block.handF.y).toBeLessThan(idle.handF.y)
  })
})

describe('looks', () => {
  it('defines a distinct look for every roster agent', () => {
    const primaries = new Set(ROSTER.map((c) => lookFor(c.id).primary))
    expect(primaries.size).toBe(ROSTER.length)
    for (const c of ROSTER) expect(lookFor(c.id).id).toBe(c.id)
  })

  it('falls back for unknown ids', () => {
    expect(lookFor('nope').primary).toMatch(/^#/)
  })
})
