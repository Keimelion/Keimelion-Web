import { SmallObjects, TallObjects } from './pick-gift-contents'
import type { GiftObjectName } from './pick-gift-contents'

export type TapCounts = Partial<Record<GiftObjectName, number>>

export const BLOOM_CYCLE_TAPS = 6

export function countTap(counts: TapCounts, name: GiftObjectName): TapCounts {
  const nextCounts = { ...counts, [name]: (counts[name] ?? 0) + 1 }
  const plantTaps = counts[SmallObjects.PLANT]
  if (name !== TallObjects.PINWHEEL || plantTaps === undefined) return nextCounts
  return { ...nextCounts, [SmallObjects.PLANT]: skipToBarePlant(plantTaps) }
}

function skipToBarePlant(plantTaps: number): number {
  return Math.ceil(plantTaps / BLOOM_CYCLE_TAPS) * BLOOM_CYCLE_TAPS
}

export function isLampLit(counts: TapCounts): boolean {
  return (counts[TallObjects.LAMP] ?? 0) % 2 === 1
}
