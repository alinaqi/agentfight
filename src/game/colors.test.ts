import { describe, expect, it } from 'vitest'
import { ROSTER } from './roster'

function brightness(hex: string): number {
  const r = Number.parseInt(hex.slice(1, 3), 16)
  const g = Number.parseInt(hex.slice(3, 5), 16)
  const b = Number.parseInt(hex.slice(5, 7), 16)
  return (r * 299 + g * 587 + b * 114) / 1000
}

describe('roster colors', () => {
  it('uses bright character colors so fighters stand out', () => {
    for (const c of ROSTER) {
      expect(brightness(c.color)).toBeGreaterThan(120)
    }
  })
})
