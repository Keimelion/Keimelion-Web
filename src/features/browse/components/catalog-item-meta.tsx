'use client'

import { countCatalogItemShops, getCatalogItemPrice } from '@/features/browse/browse'
import type { CatalogItem } from '@/features/browse/browse'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface CatalogItemMetaProps {
  item: CatalogItem
  isPriceOnlyOnMobile: boolean
}

export function CatalogItemMeta({
  item,
  isPriceOnlyOnMobile,
}: CatalogItemMetaProps): React.JSX.Element | null {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCatalogItemPrice(item)
  const shopCount = countCatalogItemShops(item)
  const priceLabel =
    price === null
      ? null
      : t('browse.card.from_price', { price: formatPrice(price.amount, price.currency) })
  const shopLabel = shopCount === 0 ? null : t('browse.card.shops', { count: shopCount })
  if (priceLabel === null && shopLabel === null) return null
  return (
    <p className="font-mono text-[11px] leading-4 text-muted-foreground lg:text-xs">
      {priceLabel}
      {shopLabel === null ? null : (
        <span className={cn(isPriceOnlyOnMobile && priceLabel !== null && 'max-lg:hidden')}>
          {priceLabel === null ? null : t('common.separator')}
          {shopLabel}
        </span>
      )}
    </p>
  )
}
