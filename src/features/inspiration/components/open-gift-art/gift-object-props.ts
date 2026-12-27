import { SmallObjects, TallObjects } from './pick-gift-contents'
import type { GiftObjectName } from './pick-gift-contents'

export type TapCounts = Partial<Record<GiftObjectName, number>>

export interface GiftNudges {
  wind: number
  flash: number
  bounce: number
}

export const NO_NUDGES: GiftNudges = { wind: 0, flash: 0, bounce: 0 }

export interface GiftObjectProps {
  taps: number
  nudges: GiftNudges
}

export function getNudges(counts: TapCounts): GiftNudges {
  return {
    wind: counts[TallObjects.PINWHEEL] ?? 0,
    flash: counts[SmallObjects.CAMERA] ?? 0,
    bounce: counts[SmallObjects.BALL] ?? 0,
  }
}

export function isLampLit(counts: TapCounts): boolean {
  return (counts[TallObjects.LAMP] ?? 0) % 2 === 1
}
