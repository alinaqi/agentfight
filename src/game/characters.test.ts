import { describe, expect, it } from 'vitest'
import { ROSTER, getCharacter, moveList } from './roster'
import { createMatch, createFighter } from './engine'

describe('roster', () => {
  it('has exactly the six requested agents', () => {
    expect(ROSTER.map((c) => c.id)).toEqual(['claude', 'codex', 'antigravity', 'kimi', 'zcode', 't3'])
  })

  it('gives every agent a unique special and super name', () => {
    const specials = new Set(ROSTER.map((c) => c.moveList.special))
    const supers = new Set(ROSTER.map((c) => c.moveList.super))
    expect(specials.size).toBe(ROSTER.length)
    expect(supers.size).toBe(ROSTER.length)
  })

  it('gives every agent a distinct type and a story', () => {
    const archetypes = new Set(ROSTER.map((c) => c.archetype))
    expect(archetypes.size).toBe(ROSTER.length)
    for (const char of ROSTER) {
      expect(char.story.trim().length).toBeGreaterThan(40)
    }
  })

  it('looks up an agent by id case-insensitively', () => {
    expect(getCharacter('CODEX')?.name).toBe('Codex')
    expect(getCharacter('missing')).toBeUndefined()
  })

  it('builds a move list from roster data', () => {
    const list = moveList(ROSTER[0])
    expect(list).toContain('Claude Code')
    expect(list).toContain('All-Rounder')
    expect(list).toContain('Special')
    expect(list).toContain('Super')
    expect(list).toContain('Story')
  })

  it('creates fighters for every agent without exceptions', () => {
    for (const char of ROSTER) {
      const f = createFighter(char, 100, 1, 0)
      expect(f.char.id).toBe(char.id)
      expect(f.hp).toBe(char.health)
    }
  })

  it('keeps light < medium < heavy damage for every agent', () => {
    for (const char of ROSTER) {
      expect(char.attacks.light.damage).toBeLessThan(char.attacks.medium.damage)
      expect(char.attacks.medium.damage).toBeLessThan(char.attacks.heavy.damage)
    }
  })

  it('can start a match with any two agents', () => {
    const match = createMatch(ROSTER[0], ROSTER[5])
    expect(match.fighters[0].char.id).toBe('claude')
    expect(match.fighters[1].char.id).toBe('t3')
  })

  it('gives agents distinct gameplay archetypes (projectiles, armor, launchers, low/overhead mixups)', () => {
    const hasProjectile = ROSTER.filter((c) => c.special.projectile || c.superMove.projectile)
    const hasArmor = ROSTER.filter((c) => c.attacks.heavy.armor || c.special.armor || c.superMove.armor)
    const hasLauncher = ROSTER.filter((c) => c.attacks.heavy.launch || c.special.launch || c.superMove.launch)
    const hasLow = ROSTER.filter((c) => Object.values(c.attacks).some((a) => a.guard === 'low') || c.special.guard === 'low')
    const hasOverhead = ROSTER.filter((c) => Object.values(c.attacks).some((a) => a.guard === 'overhead') || c.special.guard === 'overhead')
    expect(hasProjectile.length).toBeGreaterThanOrEqual(2)
    expect(hasArmor.map((c) => c.id)).toContain('zcode')
    expect(hasLauncher.map((c) => c.id)).toContain('antigravity')
    expect(hasLow.length).toBeGreaterThanOrEqual(2)
    expect(hasOverhead.length).toBeGreaterThanOrEqual(2)
  })
})
