'use client'

import { usePriceLabel } from '@/features/public-list/hooks/use-price-label'
import { countShops } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface GiftMetaProps {
  listItem: PublicListItem
  className: string
  shopsClassName?: string | undefined
}

export function GiftMeta({
  listItem,
  className,
  shopsClassName,
}: GiftMetaProps): React.JSX.Element | null {
  const t = useTranslate()
  const priceLabel = usePriceLabel(listItem)
  const shopCount = countShops(listItem)
  const parts = [
    priceLabel,
    listItem.quantityDesired > 1
      ? t('public_list.item.quantity_label', { count: listItem.quantityDesired })
      : null,
  ].filter((part) => part !== null)
  if (parts.length === 0 && shopCount === 0) return null
  return (
    <p className={cn('min-w-0 font-mono text-xs text-muted-foreground', className)}>
      {parts.join(t('common.separator'))}
      {shopCount === 0 ? null : (
        <span className={shopsClassName}>
          {parts.length === 0 ? null : t('common.separator')}
          {t('browse.card.shops', { count: shopCount })}
        </span>
      )}
    </p>
  )
}
