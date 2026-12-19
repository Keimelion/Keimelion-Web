import {
  getRemainingQuantity,
  getShopUrl,
  isItemReserved,
} from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'

interface GiftCardLiveMode {
  kind: 'live'
  reservedByMeIds: ReadonlySet<string>
  justReservedIds: ReadonlySet<string>
  unwrappingId: string | null
  releasedId: string | null
  onUnwrapped: () => void
  onReserve: (listItem: PublicListItem) => void
  onCancel: (listItem: PublicListItem) => void
}

export interface GiftSelectionMode {
  selectedIds: ReadonlySet<string>
  onToggle: (listItem: PublicListItem) => void
}

interface GiftCardExampleMode {
  kind: 'example'
  selection: GiftSelectionMode | null
  isInMyLists: (listItem: PublicListItem) => boolean
  onAdd: (listItem: PublicListItem) => void
  onLongPress: (listItem: PublicListItem) => void
}

export type GiftCardMode = GiftCardLiveMode | GiftCardExampleMode

export const GiftStatuses = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  YOURS: 'yours',
  EXAMPLE: 'example',
} as const

interface GiftViewBase {
  remaining: number
  shopUrl: string | null
}

export type GiftStatus = (typeof GiftStatuses)[keyof typeof GiftStatuses]

export interface GiftView extends GiftViewBase {
  status: GiftStatus
  isJustReserved: boolean
  isUnwrapping: boolean
}

export function resolveGiftView(listItem: PublicListItem, mode: GiftCardMode): GiftView {
  if (mode.kind === 'example') {
    return {
      status: GiftStatuses.EXAMPLE,
      remaining: listItem.quantityDesired,
      shopUrl: getShopUrl(listItem),
      isJustReserved: false,
      isUnwrapping: false,
    }
  }
  const base: GiftViewBase = {
    remaining: getRemainingQuantity(listItem),
    shopUrl: getShopUrl(listItem),
  }
  if (mode.reservedByMeIds.has(listItem.id)) {
    return {
      ...base,
      status: GiftStatuses.YOURS,
      isJustReserved: mode.justReservedIds.has(listItem.id),
      isUnwrapping: false,
    }
  }
  if (isItemReserved(listItem) && mode.releasedId !== listItem.id) {
    return {
      ...base,
      status: GiftStatuses.RESERVED,
      isJustReserved: false,
      isUnwrapping: false,
    }
  }
  return {
    ...base,
    status: GiftStatuses.AVAILABLE,
    isJustReserved: false,
    isUnwrapping: mode.unwrappingId === listItem.id,
  }
}
