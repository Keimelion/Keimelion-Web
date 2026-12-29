import { describe, expect, it } from 'vitest'
import { strikeBall } from './strike-ball'

describe('strikeBall', () => {
  it('sends the ball away from the side that was hit', () => {
    expect(strikeBall({ x: -0.8, y: 0 }).speedRadiiPerS).toBeGreaterThan(0)
    expect(strikeBall({ x: 0.8, y: 0 }).speedRadiiPerS).toBeLessThan(0)
  })

  it('throws the ball higher when it is hit from below', () => {
    const fromBelow = strikeBall({ x: 0, y: 0.6 })
    const fromAbove = strikeBall({ x: 0, y: -0.8 })

    expect(fromBelow.jumpRadii).toBeGreaterThan(fromAbove.jumpRadii)
  })
})
