import { MainObjects, SmallObjects, TallObjects } from './gift-object-names'
import type { TapCounts } from './tap-counts'

export interface GiftNudges {
  wind: number
  flash: number
  bounce: number
  cork: number
  rattle: number
  fright: number
}

export const NO_NUDGES: GiftNudges = {
  wind: 0,
  flash: 0,
  bounce: 0,
  cork: 0,
  rattle: 0,
  fright: 0,
}

export function getNudges(counts: TapCounts): GiftNudges {
  return {
    wind: counts[TallObjects.PINWHEEL] ?? 0,
    flash: counts[SmallObjects.CAMERA] ?? 0,
    bounce: counts[SmallObjects.BALL] ?? 0,
    cork: counts[TallObjects.CHAMPAGNE] ?? 0,
    rattle: counts[SmallObjects.BABY_RATTLE] ?? 0,
    fright: counts[MainObjects.JACK_IN_THE_BOX] ?? 0,
  }
}
