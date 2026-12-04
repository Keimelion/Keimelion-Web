'use client'

import { Tag } from '@/components/shared/tag'
import { getItemChangeTone, ItemChangeKinds } from '@/features/item-sheet/item-changes'
import type { ItemChange } from '@/features/item-sheet/item-changes'
import type { FormatPriceFn } from '@/lib/i18n/use-format-price'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import type { TranslateFn } from '@/lib/i18n/use-translate'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ItemChangeBadgeProps {
  change: ItemChange
}

export function ItemChangeBadge({ change }: ItemChangeBadgeProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  return (
    <Tag tone={getItemChangeTone(change.kind)} className="w-fit">
      {describeItemChange(change, t, formatPrice)}
    </Tag>
  )
}

function describeItemChange(
  change: ItemChange,
  t: TranslateFn,
  formatPrice: FormatPriceFn,
): string {
  const amount =
    change.priceDelta === null
      ? ''
      : formatPrice(Math.abs(change.priceDelta.amount), change.priceDelta.currency)
  switch (change.kind) {
    case ItemChangeKinds.PRICE_DROPPED:
      return t('item_sheet.changes.price_dropped', { amount })
    case ItemChangeKinds.PRICE_UP:
      return t('item_sheet.changes.price_up', { amount })
    case ItemChangeKinds.LOW_STOCK:
      return t('item_sheet.changes.low_stock')
    case ItemChangeKinds.OUT_OF_STOCK:
      return t('item_sheet.changes.out_of_stock')
    case ItemChangeKinds.BROKEN_LINK:
      return t('item_sheet.changes.broken_link')
    default:
      return change.kind satisfies never
  }
}
