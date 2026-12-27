import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  MainObjects,
  RareObjects,
  SmallObjects,
  TallObjects,
  pickGiftContents,
} from './pick-gift-contents'

const ALMOST_ONE = 0.999

afterEach(() => {
  vi.restoreAllMocks()
})

describe('pickGiftContents', () => {
  it.each([0, ALMOST_ONE])(
    'never puts the same object twice in the gift (random = %s)',
    (random) => {
      vi.spyOn(Math, 'random').mockReturnValue(random)

      const { tall, main, small } = pickGiftContents()

      expect(new Set(tall).size).toBe(2)
      expect(main).toHaveLength(1)
      expect(new Set(small).size).toBe(2)
    },
  )

  it('hides the chameleon in about one gift out of twenty', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.049)
    expect(pickGiftContents().main).toEqual([RareObjects.CHAMELEON])

    vi.spyOn(Math, 'random').mockReturnValue(0.05)
    expect(pickGiftContents().main).toEqual([MainObjects.TEDDY_BEAR])
  })

  it('changes with the draw', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(pickGiftContents()).toEqual({
      tall: [TallObjects.LAMP, TallObjects.BALLOONS],
      main: [RareObjects.CHAMELEON],
      small: [SmallObjects.PLANT, SmallObjects.BOOKS],
    })

    vi.spyOn(Math, 'random').mockReturnValue(ALMOST_ONE)
    expect(pickGiftContents()).toEqual({
      tall: [TallObjects.PINWHEEL, TallObjects.UKULELE],
      main: [MainObjects.CAKE],
      small: [SmallObjects.CAMERA, SmallObjects.LETTER],
    })
  })
})
