import { describe, expect, it } from 'vitest'
import { FIXED_STEP, drainSteps } from './loop'

describe('fixed-step loop', () => {
  it('runs one step per 60 Hz frame', () => {
    expect(drainSteps(1 / 60).steps).toBe(1)
  })

  it('runs a step only every other 120 Hz frame', () => {
    const first = drainSteps(1 / 120)
    expect(first.steps).toBe(0)
    expect(drainSteps(first.rest + 1 / 120).steps).toBe(1)
  })

  it('catches up after a slow frame but caps the spiral', () => {
    expect(drainSteps(FIXED_STEP * 3.5).steps).toBe(3)
    expect(drainSteps(1).steps).toBe(5)
    expect(drainSteps(1).rest).toBe(0)
  })
})
