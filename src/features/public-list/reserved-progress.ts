import { isItemReserved } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'

const FULL_SHARE = 1

export interface ReservedProgress {
  reserved: number
  share: number
  total: number
}

interface ReservedProgressInput {
  items: readonly PublicListItem[]
  reservedByMeIds: ReadonlySet<string>
  releasedId: string | null
}

export function getReservedProgress({
  items,
  reservedByMeIds,
  releasedId,
}: ReservedProgressInput): ReservedProgress {
  const shares = items.map((listItem) => {
    if (listItem.id === releasedId && listItem.quantityDesired <= 1) return 0
    const myShare = reservedByMeIds.has(listItem.id) ? FULL_SHARE / listItem.quantityDesired : 0
    return Math.max(getReservedShare(listItem), myShare)
  })
  return {
    reserved: shares.filter((share) => share >= FULL_SHARE).length,
    share: shares.reduce((sum, share) => sum + share, 0),
    total: items.length,
  }
}

function getReservedShare(listItem: PublicListItem): number {
  if (isItemReserved(listItem)) return FULL_SHARE
  return Math.min(FULL_SHARE, listItem.quantityReservedTotal / listItem.quantityDesired)
}
