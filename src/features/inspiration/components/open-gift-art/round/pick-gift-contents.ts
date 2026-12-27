export const TallObjects = {
  LAMP: 'lamp',
  BALLOONS: 'balloons',
  UKULELE: 'ukulele',
  PINWHEEL: 'pinwheel',
} as const

export type TallObject = (typeof TallObjects)[keyof typeof TallObjects]

export const MainObjects = {
  TEDDY_BEAR: 'teddy-bear',
  RABBIT: 'rabbit',
  ROBOT: 'robot',
  CAKE: 'cake',
} as const

export type MainObject = (typeof MainObjects)[keyof typeof MainObjects]

export const RareObjects = { CHAMELEON: 'chameleon' } as const

export type RareObject = (typeof RareObjects)[keyof typeof RareObjects]

export const SmallObjects = {
  PLANT: 'plant',
  BOOKS: 'books',
  BALL: 'ball',
  LETTER: 'letter',
  CAMERA: 'camera',
} as const

export type SmallObject = (typeof SmallObjects)[keyof typeof SmallObjects]

export type GiftObjectName = TallObject | MainObject | RareObject | SmallObject

export interface GiftContents {
  tall: readonly TallObject[]
  main: readonly (MainObject | RareObject)[]
  small: readonly SmallObject[]
}

const SIDE_COUNT = 2
const RARE_OBJECT_CHANCE = 0.05

export function pickGiftContents(): GiftContents {
  return {
    tall: pickRandom(Object.values(TallObjects), SIDE_COUNT),
    main:
      Math.random() < RARE_OBJECT_CHANCE
        ? [RareObjects.CHAMELEON]
        : pickRandom(Object.values(MainObjects), 1),
    small: pickRandom(Object.values(SmallObjects), SIDE_COUNT),
  }
}

function pickRandom<T>(values: readonly T[], count: number): T[] {
  const remaining = [...values]
  return Array.from({ length: count }).flatMap(() =>
    remaining.splice(Math.floor(Math.random() * remaining.length), 1),
  )
}
