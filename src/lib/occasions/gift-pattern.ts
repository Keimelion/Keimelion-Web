import { hashSeed } from '@/lib/hash-seed'

export const GiftPatterns = {
  DOTS: 'dots',
  STRIPES: 'stripes',
  GINGHAM: 'gingham',
  CONFETTI: 'confetti',
  BOWS: 'bows',
  STARS: 'stars',
} as const

export type GiftPattern = (typeof GiftPatterns)[keyof typeof GiftPatterns]

export const GIFT_PATTERN_LIST: readonly GiftPattern[] = Object.values(GiftPatterns)

export function getGiftPattern(seed: string): GiftPattern {
  return GIFT_PATTERN_LIST[hashSeed(seed) % GIFT_PATTERN_LIST.length] ?? GiftPatterns.DOTS
}
