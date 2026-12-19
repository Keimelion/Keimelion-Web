import { describe, expect, it } from 'vitest'
import { buildFlapSequence } from './split-flap-sequence'

describe('buildFlapSequence', () => {
  it('rolls through the digits in order and stops on the right one', () => {
    expect(buildFlapSequence(2, 0)).toEqual([5, 6, 7, 8, 9, 0, 1, 2])
  })

  it('stops the columns one after the other, from left to right', () => {
    const lengths = [0, 1, 2].map((column) => buildFlapSequence(9, column).length)

    expect(lengths).toEqual([8, 13, 18])
    expect(buildFlapSequence(9, 2).at(-1)).toBe(9)
  })
})
