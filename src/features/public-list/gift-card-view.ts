import {
  getRemainingQuantity,
  getShopUrl,
  isItemReserved,
} from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import type { DeviceReservation } from '@/lib/device-reservations'

interface GiftCardPreviewMode {
  kind: 'preview'
}

interface GiftCardLiveMode {
  kind: 'live'
  deviceReservations: ReadonlyMap<string, DeviceReservation>
  justReservedIds: ReadonlySet<string>
  onReserve: (listItem: PublicListItem) => void
}

export type GiftCardMode = GiftCardPreviewMode | GiftCardLiveMode

export const GiftStatuses = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  YOURS: 'yours',
} as const

interface GiftViewBase {
  remaining: number
  shopUrl: string | null
}

export type GiftStatus = (typeof GiftStatuses)[keyof typeof GiftStatuses]

export interface GiftView extends GiftViewBase {
  status: GiftStatus
  isJustReserved: boolean
}

export function resolveGiftView(listItem: PublicListItem, mode: GiftCardMode): GiftView {
  if (mode.kind === 'preview') {
    return {
      status: GiftStatuses.AVAILABLE,
      remaining: listItem.quantityDesired,
      shopUrl: null,
      isJustReserved: false,
    }
  }
  const isJustReserved = mode.justReservedIds.has(listItem.id)
  const base: GiftViewBase = {
    remaining: getRemainingQuantity(listItem),
    shopUrl: getShopUrl(listItem),
  }
  if (isJustReserved || mode.deviceReservations.has(listItem.id)) {
    return { ...base, status: GiftStatuses.YOURS, isJustReserved }
  }
  if (isItemReserved(listItem)) return { ...base, status: GiftStatuses.RESERVED, isJustReserved }
  return { ...base, status: GiftStatuses.AVAILABLE, isJustReserved }
}
