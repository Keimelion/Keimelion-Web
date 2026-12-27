import { describe, expect, it } from 'vitest'
import { MainObjects, SmallObjects, TallObjects } from './gift-object-names'
import { NO_NUDGES, getNudges } from './gift-nudges'

describe('getNudges', () => {
  it('leaves everything at rest before the first click', () => {
    expect(getNudges({})).toEqual(NO_NUDGES)
  })

  it('passes the clicks of the champagne, the rattle and the jack-in-the-box on to the others', () => {
    const counts = {
      [TallObjects.CHAMPAGNE]: 1,
      [SmallObjects.BABY_RATTLE]: 2,
      [MainObjects.JACK_IN_THE_BOX]: 3,
    }

    expect(getNudges(counts)).toEqual({ ...NO_NUDGES, cork: 1, rattle: 2, fright: 3 })
  })
})
