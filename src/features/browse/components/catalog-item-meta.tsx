'use client'

import { countCatalogItemShops, getCatalogItemPrice } from '@/features/browse/browse'
import type { CatalogItem } from '@/features/browse/browse'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'

interface CatalogItemMetaProps {
  item: CatalogItem
}

export function CatalogItemMeta({ item }: CatalogItemMetaProps): React.JSX.Element | null {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCatalogItemPrice(item)
  const shopCount = countCatalogItemShops(item)
  const parts = [
    price === null
      ? null
      : t('browse.card.from_price', { price: formatPrice(price.amount, price.currency) }),
    shopCount === 0 ? null : t('browse.card.shops', { count: shopCount }),
  ].filter((part) => part !== null)
  if (parts.length === 0) return null
  return (
    <p className="font-mono text-xs text-muted-foreground">{parts.join(t('common.separator'))}</p>
  )
}
