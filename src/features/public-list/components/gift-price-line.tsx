'use client'

import { usePriceLabel } from '@/features/public-list/hooks/use-price-label'
import { countShops } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface GiftPriceLineProps {
  listItem: PublicListItem
  className: string
}

export function GiftPriceLine({
  listItem,
  className,
}: GiftPriceLineProps): React.JSX.Element | null {
  const t = useTranslate()
  const priceLabel = usePriceLabel(listItem)
  const shopCount = countShops(listItem)
  if (priceLabel === null && shopCount === 0) return null
  return (
    <p
      className={cn(
        'flex min-w-0 flex-wrap items-baseline gap-x-1.5 font-mono text-[11.5px] leading-[18px] text-muted-foreground lg:block lg:text-xs',
        className,
      )}
    >
      {priceLabel === null ? null : (
        <span className="text-[12.5px] text-ink lg:text-xs lg:text-muted-foreground">
          {priceLabel}
        </span>
      )}
      {priceLabel === null || shopCount === 0 ? null : (
        <span className="hidden whitespace-pre lg:inline">{t('common.separator')}</span>
      )}
      {shopCount === 0 ? null : <span>{t('browse.card.shops', { count: shopCount })}</span>}
    </p>
  )
}
