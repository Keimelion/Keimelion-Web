'use client'

import { getCheapestPrice } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'

export function usePriceLabel(listItem: PublicListItem): string | null {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCheapestPrice(listItem)
  if (price === null) return null
  const label = t('public_list.item.from_price', {
    price: formatPrice(price.amount, price.currency),
  })
  return listItem.quantityDesired > 1 ? t('public_list.item.per_unit', { price: label }) : label
}
