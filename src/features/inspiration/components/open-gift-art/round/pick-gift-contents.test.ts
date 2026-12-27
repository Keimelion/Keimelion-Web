import { afterEach, describe, expect, it, vi } from 'vitest'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'
import { OCCASION_POOLS } from './occasion-pools'
import { MainObjects, RareObjects, SmallObjects, TallObjects } from './gift-object-names'
import { pickGiftContents, pickNextGiftContents } from './pick-gift-contents'

const ALMOST_ONE = 0.999

afterEach(() => {
  vi.restoreAllMocks()
})

describe('pickGiftContents', () => {
  it.each([0, ALMOST_ONE])(
    'never puts the same object twice in the gift (random = %s)',
    (random) => {
      vi.spyOn(Math, 'random').mockReturnValue(random)

      const { tall, main, small } = pickGiftContents(null)

      expect(new Set(tall).size).toBe(2)
      expect(main).toHaveLength(1)
      expect(new Set(small).size).toBe(2)
    },
  )

  it('hides the chameleon in about one gift out of twenty', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.049)
    expect(pickGiftContents(null).main).toEqual([RareObjects.CHAMELEON])

    vi.spyOn(Math, 'random').mockReturnValue(0.05)
    expect(pickGiftContents(null).main).toEqual([MainObjects.TEDDY_BEAR])
  })

  it('changes with the draw', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(pickGiftContents(null)).toEqual({
      tall: [TallObjects.LAMP, TallObjects.BALLOONS],
      main: [RareObjects.CHAMELEON],
      small: [SmallObjects.PLANT, SmallObjects.BOOKS],
    })

    vi.spyOn(Math, 'random').mockReturnValue(ALMOST_ONE)
    expect(pickGiftContents(null)).toEqual({
      tall: [TallObjects.PINWHEEL, TallObjects.UKULELE],
      main: [MainObjects.CAKE],
      small: [SmallObjects.CAMERA, SmallObjects.LETTER],
    })
  })

  it.each(Object.entries(OCCASION_POOLS))(
    'fills a %s gift with five different objects of the occasion, never the chameleon',
    (occasionSlug, pool) => {
      for (const random of [0, 0.5, ALMOST_ONE]) {
        vi.spyOn(Math, 'random').mockReturnValue(random)

        const { tall, main, small } = pickGiftContents(occasionSlug)

        expect(new Set([...tall, ...main, ...small]).size).toBe(5)
        expect(pool.tall).toEqual(expect.arrayContaining([...tall]))
        expect(pool.main).toEqual(expect.arrayContaining([...main]))
        expect(pool.small).toEqual(expect.arrayContaining([...small]))
      }
    },
  )

  it('falls back to the random mix for an occasion without its own objects', () => {
    vi.spyOn(Math, 'random').mockReturnValue(ALMOST_ONE)

    expect(pickGiftContents('retirement')).toEqual(pickGiftContents(null))
  })
})

describe('pickNextGiftContents', () => {
  it('draws again when the gift would hold the same objects as the previous one', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0)
    const previousContents = pickGiftContents(OccasionSlugs.FIRST_HOME)
    const randomCallsPerGift = random.mock.calls.length
    random.mockReturnValue(ALMOST_ONE)
    Array.from({ length: randomCallsPerGift }).forEach(() => random.mockReturnValueOnce(0))

    const nextContents = pickNextGiftContents(OccasionSlugs.FIRST_HOME, previousContents)

    expect(nextContents.main).not.toEqual(previousContents.main)
  })
})
