import type { InspirationList } from '@/features/inspiration/inspiration'

const SMALL_VARIANT_MAX_WIDTH = 384
const MEDIUM_VARIANT_MAX_WIDTH = 828

export function pickCoverUrl(
  urls: NonNullable<InspirationList['cover']>['urls'],
  width: number,
): string {
  if (width <= SMALL_VARIANT_MAX_WIDTH) return urls.sm
  if (width <= MEDIUM_VARIANT_MAX_WIDTH) return urls.md
  return urls.lg
}
