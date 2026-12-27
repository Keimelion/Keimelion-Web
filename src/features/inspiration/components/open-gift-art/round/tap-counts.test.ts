import { describe, expect, it } from 'vitest'
import { BLOOM_CYCLE_TAPS, countTap } from './tap-counts'
import { SmallObjects, TallObjects } from './pick-gift-contents'

describe('countTap', () => {
  it('blows every flower off the plant when the pinwheel spins', () => {
    const counts = countTap({ [SmallObjects.PLANT]: 3 }, TallObjects.PINWHEEL)

    expect(counts).toEqual({ [TallObjects.PINWHEEL]: 1, [SmallObjects.PLANT]: BLOOM_CYCLE_TAPS })
  })

  it('does not count an untouched plant as tried when the pinwheel spins', () => {
    expect(countTap({}, TallObjects.PINWHEEL)).toEqual({ [TallObjects.PINWHEEL]: 1 })
  })

  it('leaves the flowers alone when another object is tapped', () => {
    const counts = countTap({ [SmallObjects.PLANT]: 3 }, SmallObjects.CAMERA)

    expect(counts[SmallObjects.PLANT]).toBe(3)
  })
})
