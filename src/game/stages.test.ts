import { describe, expect, it } from 'vitest'
import { ROSTER } from './roster'
import { STAGES, stageFor, stageLabel } from './stages'

describe('stages', () => {
  it('has two San Francisco and two Beijing locations', () => {
    const cities = Object.values(STAGES).map((s) => s.city)
    expect(cities.filter((c) => c === 'San Francisco')).toHaveLength(2)
    expect(cities.filter((c) => c === 'Beijing')).toHaveLength(2)
  })

  it('fights in Beijing whenever a Chinese model (Kimi or Zcode) is in the match', () => {
    for (const other of ROSTER.map((c) => c.id)) {
      expect(STAGES[stageFor('kimi', other)].city).toBe('Beijing')
      expect(STAGES[stageFor(other, 'zcode')].city).toBe('Beijing')
    }
  })

  it('lets P1 host in San Francisco otherwise', () => {
    expect(stageFor('claude', 'codex')).toBe('golden-gate')
    expect(stageFor('codex', 'claude')).toBe('california-street')
    expect(stageFor('t3', 'antigravity')).toBe('california-street')
  })

  it('labels a stage with its city', () => {
    expect(stageLabel('temple-of-heaven')).toBe('Temple of Heaven · Beijing')
  })
})
