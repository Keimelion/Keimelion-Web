'use client'

import { Tag } from '@/components/shared/tag'
import { getItemChangeTone, ItemChangeKinds } from '@/features/item-sheet/item-changes'
import type { ItemChange } from '@/features/item-sheet/item-changes'
import type { FormatPriceFn } from '@/lib/i18n/use-format-price'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import type { TranslateFn } from '@/lib/i18n/use-translate'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { ItemPrice } from '@/lib/item-price'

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
  switch (change.kind) {
    case ItemChangeKinds.PRICE_DROPPED:
      return t('item_sheet.changes.price_dropped', {
        amount: formatPriceDelta(change.priceDelta, formatPrice),
      })
    case ItemChangeKinds.PRICE_UP:
      return t('item_sheet.changes.price_up', {
        amount: formatPriceDelta(change.priceDelta, formatPrice),
      })
    case ItemChangeKinds.LOW_STOCK:
      return t('item_sheet.changes.low_stock')
    case ItemChangeKinds.OUT_OF_STOCK:
      return t('item_sheet.changes.out_of_stock')
    case ItemChangeKinds.BROKEN_LINK:
      return t('item_sheet.changes.broken_link')
    default:
      return change satisfies never
  }
}

function formatPriceDelta(priceDelta: ItemPrice, formatPrice: FormatPriceFn): string {
  return formatPrice(Math.abs(priceDelta.amount), priceDelta.currency)
}
