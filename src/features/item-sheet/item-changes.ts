import { TagTones } from '@/components/shared/tag'
import type { TagTone } from '@/components/shared/tag'
import type { PublicListItem } from '@/features/public-list/public-list'
import { FeatureFlags, isFeatureEnabled } from '@/lib/flags'
import type { ItemPrice } from '@/lib/item-price'

export const ItemChangeKinds = {
  PRICE_DROPPED: 'price-dropped',
  PRICE_UP: 'price-up',
  LOW_STOCK: 'low-stock',
  OUT_OF_STOCK: 'out-of-stock',
  BROKEN_LINK: 'broken-link',
} as const

type ItemChangeKind = (typeof ItemChangeKinds)[keyof typeof ItemChangeKinds]

type PriceChangeKind = typeof ItemChangeKinds.PRICE_DROPPED | typeof ItemChangeKinds.PRICE_UP

interface PriceChange {
  kind: PriceChangeKind
  priceDelta: ItemPrice
  unavailableSourceIds: readonly string[]
}

interface AvailabilityChange {
  kind: Exclude<ItemChangeKind, PriceChangeKind>
  unavailableSourceIds: readonly string[]
}

export type ItemChange = PriceChange | AvailabilityChange

const NO_CHANGE = null

export function findItemChange(listItem: PublicListItem): ItemChange | null {
  if (!isFeatureEnabled(FeatureFlags.ITEM_CHANGES)) return NO_CHANGE
  return detectItemChangeAwaitingApiSignals(listItem)
}

export function getItemChangeTone(kind: ItemChangeKind): TagTone {
  switch (kind) {
    case ItemChangeKinds.PRICE_DROPPED:
      return TagTones.SUCCESS
    case ItemChangeKinds.PRICE_UP:
    case ItemChangeKinds.LOW_STOCK:
      return TagTones.WARNING
    case ItemChangeKinds.OUT_OF_STOCK:
    case ItemChangeKinds.BROKEN_LINK:
      return TagTones.DANGER
    default:
      return kind satisfies never
  }
}

export function needsFixing(change: ItemChange): boolean {
  return getItemChangeTone(change.kind) === TagTones.DANGER
}

function detectItemChangeAwaitingApiSignals(_listItem: PublicListItem): ItemChange | null {
  return NO_CHANGE
}
