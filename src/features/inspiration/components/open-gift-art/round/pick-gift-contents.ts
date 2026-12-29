import { RareObjects } from './gift-object-names'
import type {
  GiftObjectName,
  MainObject,
  RareObject,
  SmallObject,
  TallObject,
} from './gift-object-names'
import { MIXED_POOL, getOccasionPool } from './occasion-pools'
import type { GiftPool } from './occasion-pools'

export interface GiftContents {
  tall: readonly TallObject[]
  main: readonly (MainObject | RareObject)[]
  small: readonly SmallObject[]
}

const SIDE_COUNT = 2
const RARE_OBJECT_CHANCE = 0.05
const MAX_DRAWS = 10

export function pickGiftContents(occasionSlug: string | null): GiftContents {
  const occasionPool = getOccasionPool(occasionSlug)
  if (occasionPool === null) return pickMixedContents()
  return drawFromPool(occasionPool)
}

export function pickNextGiftContents(
  occasionSlug: string | null,
  previousContents: GiftContents | null,
): GiftContents {
  const draws = Array.from({ length: MAX_DRAWS }, () => pickGiftContents(occasionSlug))
  const [firstDraw = pickGiftContents(occasionSlug)] = draws
  if (previousContents === null) return firstDraw
  return draws.find((contents) => !hasSameObjects(contents, previousContents)) ?? firstDraw
}

function hasSameObjects(contents: GiftContents, otherContents: GiftContents): boolean {
  const otherNames = new Set(listObjects(otherContents))
  return listObjects(contents).every((name) => otherNames.has(name))
}

function listObjects({ tall, main, small }: GiftContents): GiftObjectName[] {
  return [...tall, ...main, ...small]
}

function pickMixedContents(): GiftContents {
  const isRare = Math.random() < RARE_OBJECT_CHANCE
  const contents = drawFromPool(MIXED_POOL)
  return isRare ? { ...contents, main: [RareObjects.CHAMELEON] } : contents
}

function drawFromPool({ tall, main, small }: GiftPool): GiftContents {
  return {
    tall: pickRandom(tall, SIDE_COUNT),
    main: pickRandom(main, 1),
    small: pickRandom(small, SIDE_COUNT),
  }
}

function pickRandom<T>(values: readonly T[], count: number): T[] {
  const remaining = [...values]
  return Array.from({ length: count }).flatMap(() =>
    remaining.splice(Math.floor(Math.random() * remaining.length), 1),
  )
}
