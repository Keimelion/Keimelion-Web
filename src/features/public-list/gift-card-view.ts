import {
  getRemainingQuantity,
  getShopUrl,
  isItemReserved,
} from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { buildManageReservationPath } from '@/lib/app-paths'
import type { DeviceReservation } from '@/lib/device-reservations'

interface GiftCardPreviewMode {
  kind: 'preview'
}

interface GiftCardLiveMode {
  kind: 'live'
  deviceReservations: ReadonlyMap<string, DeviceReservation>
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

interface OpenGiftView extends GiftViewBase {
  status: typeof GiftStatuses.AVAILABLE | typeof GiftStatuses.RESERVED
}

interface YourGiftView extends GiftViewBase {
  status: typeof GiftStatuses.YOURS
  managePath: string
}

export type GiftView = OpenGiftView | YourGiftView

export function resolveGiftView(listItem: PublicListItem, mode: GiftCardMode): GiftView {
  if (mode.kind === 'preview') {
    return { status: GiftStatuses.AVAILABLE, remaining: listItem.quantityDesired, shopUrl: null }
  }
  const base: GiftViewBase = {
    remaining: getRemainingQuantity(listItem),
    shopUrl: getShopUrl(listItem),
  }
  const deviceReservation = mode.deviceReservations.get(listItem.id) ?? null
  if (deviceReservation !== null) {
    return {
      ...base,
      status: GiftStatuses.YOURS,
      managePath: buildManageReservationPath(
        deviceReservation.reservationId,
        deviceReservation.token,
      ),
    }
  }
  if (isItemReserved(listItem)) return { ...base, status: GiftStatuses.RESERVED }
  return { ...base, status: GiftStatuses.AVAILABLE }
}
