import { OccasionSlugs } from '@/lib/occasions/occasion-paper'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'
import { MainObjects, SmallObjects, TallObjects } from './gift-object-names'
import type { MainObject, SmallObject, TallObject } from './gift-object-names'

export interface GiftPool {
  tall: readonly TallObject[]
  main: readonly MainObject[]
  small: readonly SmallObject[]
}

export const MIXED_POOL: GiftPool = {
  tall: [TallObjects.LAMP, TallObjects.BALLOONS, TallObjects.UKULELE, TallObjects.PINWHEEL],
  main: [MainObjects.TEDDY_BEAR, MainObjects.RABBIT, MainObjects.ROBOT, MainObjects.CAKE],
  small: [
    SmallObjects.PLANT,
    SmallObjects.BOOKS,
    SmallObjects.BALL,
    SmallObjects.LETTER,
    SmallObjects.CAMERA,
  ],
}

export const OCCASION_POOLS: Readonly<Record<OccasionSlug, GiftPool>> = {
  [OccasionSlugs.WEDDING]: {
    tall: [TallObjects.VASE, TallObjects.BALLOONS, TallObjects.CHAMPAGNE],
    main: [MainObjects.CAKE, MainObjects.LOVEBIRDS],
    small: [SmallObjects.CAMERA, SmallObjects.LETTER, SmallObjects.RING_BOX],
  },
  [OccasionSlugs.BIRTH]: {
    tall: [TallObjects.LAMP, TallObjects.PINWHEEL, TallObjects.BALLOONS, TallObjects.GIRAFFE],
    main: [MainObjects.TEDDY_BEAR, MainObjects.ROBOT, MainObjects.RABBIT],
    small: [
      SmallObjects.BABY_BOTTLE,
      SmallObjects.BALL,
      SmallObjects.BOOKS,
      SmallObjects.BABY_RATTLE,
    ],
  },
  [OccasionSlugs.BIRTHDAY]: {
    tall: [TallObjects.UKULELE, TallObjects.BALLOONS, TallObjects.PINWHEEL],
    main: [MainObjects.CAKE, MainObjects.JACK_IN_THE_BOX],
    small: [
      SmallObjects.ROLLER_SKATE,
      SmallObjects.BOOKS,
      SmallObjects.LETTER,
      SmallObjects.PARTY_POPPER,
    ],
  },
  [OccasionSlugs.FIRST_HOME]: {
    tall: [TallObjects.LAMP, TallObjects.VASE, TallObjects.CUCKOO_CLOCK, TallObjects.RUG],
    main: [MainObjects.RETRO_TV, MainObjects.COOKING_POT, MainObjects.TOASTER],
    small: [SmallObjects.PLANT, SmallObjects.BOOKS, SmallObjects.HOUSE_KEYS],
  },
  [OccasionSlugs.OTHER]: {
    tall: [TallObjects.UKULELE, TallObjects.PINWHEEL, TallObjects.BALLOONS],
    main: [MainObjects.BACKPACK, MainObjects.GLOBE],
    small: [SmallObjects.CAMERA, SmallObjects.BOOKS, SmallObjects.COMPASS],
  },
}

const POOL_BY_SLUG: ReadonlyMap<string, GiftPool> = new Map(Object.entries(OCCASION_POOLS))

export function getOccasionPool(occasionSlug: string | null): GiftPool | null {
  if (occasionSlug === null) return null
  return POOL_BY_SLUG.get(occasionSlug) ?? null
}
