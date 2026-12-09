import { ItemStatuses } from '@keimelion/sdk/enums'
import type { PublicListItem } from '@/features/public-list/public-list'

export interface GivenProgress {
  given: number
  wanted: number
}

export function getGivenProgress(listItem: PublicListItem): GivenProgress | null {
  const wanted = listItem.quantityDesired
  const given =
    listItem.itemStatus === ItemStatuses.RESERVED
      ? wanted
      : Math.min(listItem.quantityReservedTotal, wanted)
  if (given === 0) return null
  return { given, wanted }
}

export function isFullyGiven({ given, wanted }: GivenProgress): boolean {
  return given >= wanted
}
