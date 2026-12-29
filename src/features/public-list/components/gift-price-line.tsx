'use client'

import { usePriceLabel } from '@/features/public-list/hooks/use-price-label'
import { countShops } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'

interface GiftPriceLineProps {
  listItem: PublicListItem
}

export function GiftPriceLine({ listItem }: GiftPriceLineProps): React.JSX.Element | null {
  const t = useTranslate()
  const priceLabel = usePriceLabel(listItem)
  const shopCount = countShops(listItem)
  if (priceLabel === null && shopCount === 0) return null
  return (
    <p className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 font-mono text-[11.5px] leading-[18px] text-muted-foreground lg:flex-col lg:text-[12.5px] lg:leading-[21px]">
      {priceLabel === null ? null : (
        <span className="text-[12.5px] text-ink lg:text-[13.5px]">{priceLabel}</span>
      )}
      {shopCount === 0 ? null : <span>{t('browse.card.shops', { count: shopCount })}</span>}
    </p>
  )
}
