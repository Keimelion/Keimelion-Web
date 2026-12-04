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

export interface ItemChange {
  kind: ItemChangeKind
  priceDelta: ItemPrice | null
  unavailableSourceIds: readonly string[]
}

const NO_CHANGE = null

export function findItemChange(listItem: PublicListItem): ItemChange | null {
  if (!isFeatureEnabled(FeatureFlags.ITEM_CHANGES)) return NO_CHANGE
  return detectItemChange(listItem)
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

// TODO(KEI-207): read the price, stock and broken-link signals from the API once change detection ("alerte prix") ships; no API ticket is filed yet.
function detectItemChange(_listItem: PublicListItem): ItemChange | null {
  return NO_CHANGE
}
