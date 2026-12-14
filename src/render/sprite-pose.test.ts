import { describe, expect, it } from 'vitest'
import { createFighter, type FighterState } from '../game/state'
import { startAttack } from '../game/attacks'
import { ROSTER } from '../game/roster'
import { spritePose } from './sprite-pose'

function fighter(patch: Partial<FighterState> = {}): FighterState {
  return Object.assign(createFighter(ROSTER[0], 300, 1, 0), patch)
}

describe('spritePose', () => {
  it('maps neutral states', () => {
    expect(spritePose(fighter())).toBe('idle')
    expect(spritePose(fighter({ state: 'crouch', crouching: true }))).toBe('crouch')
    expect(spritePose(fighter({ state: 'jump', onGround: false }))).toBe('jump')
    expect(spritePose(fighter({ state: 'dash' }))).toBe('dash')
    expect(spritePose(fighter({ state: 'block' }))).toBe('block')
    expect(spritePose(fighter({ state: 'block', crouching: true }))).toBe('crouch')
  })

  it('alternates walk frames over time', () => {
    const poses = new Set([0, 0.1, 0.2, 0.3, 0.4].map((t) => spritePose(fighter({ state: 'walk', stateTime: t }))))
    expect(poses.has('walk')).toBe(true)
    expect(poses.has('idle')).toBe(true)
  })

  it('maps every attack kind to its own pose', () => {
    const pose = (kind: Parameters<typeof startAttack>[1], patch: Partial<FighterState> = {}): string => {
      const f = fighter(patch)
      startAttack(f, kind)
      return spritePose(f)
    }
    expect(pose('light')).toBe('jab')
    expect(pose('medium')).toBe('kick')
    expect(pose('heavy')).toBe('heavy')
    expect(pose('special')).toBe('special')
    expect(pose('super')).toBe('super')
    expect(pose('throw')).toBe('grab')
    expect(pose('heavy', { crouching: true })).toBe('sweep')
    expect(pose('light', { onGround: false })).toBe('kick')
  })

  it('maps damage states', () => {
    expect(spritePose(fighter({ state: 'hitstun' }))).toBe('hit')
    expect(spritePose(fighter({ state: 'juggle', onGround: false }))).toBe('hit')
    expect(spritePose(fighter({ state: 'knockdown' }))).toBe('down')
    expect(spritePose(fighter({ state: 'ko', onGround: true }))).toBe('down')
    expect(spritePose(fighter({ state: 'ko', onGround: false }))).toBe('hit')
    expect(spritePose(fighter({ state: 'wakeup' }))).toBe('crouch')
    expect(spritePose(fighter({ state: 'win' }))).toBe('win')
  })
})
