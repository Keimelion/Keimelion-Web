'use client'

import { countShops, getCheapestPrice } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface GiftMetaProps {
  listItem: PublicListItem
  hasQuantity: boolean
  className: string
}

export function GiftMeta({
  listItem,
  hasQuantity,
  className,
}: GiftMetaProps): React.JSX.Element | null {
  const t = useTranslate()
  const priceLabel = usePriceLabel(listItem)
  const shopCount = countShops(listItem)
  const parts = [
    priceLabel,
    hasQuantity && listItem.quantityDesired > 1
      ? t('public_list.item.quantity_label', { count: listItem.quantityDesired })
      : null,
    shopCount === 0 ? null : t('browse.card.shops', { count: shopCount }),
  ].filter((part) => part !== null)
  if (parts.length === 0) return null
  return (
    <p className={cn('min-w-0 font-mono text-xs text-muted-foreground', className)}>
      {parts.join(t('common.separator'))}
    </p>
  )
}

function usePriceLabel(listItem: PublicListItem): string | null {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCheapestPrice(listItem)
  if (price === null) return null
  const label = t('public_list.item.from_price', {
    price: formatPrice(price.amount, price.currency),
  })
  return listItem.quantityDesired > 1 ? t('public_list.item.per_unit', { price: label }) : label
}
