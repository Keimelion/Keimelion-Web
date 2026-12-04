'use client'

import { listShopOffers } from '@/features/browse/browse'
import { findItemChange } from '@/features/item-sheet/item-changes'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface NoLongerSoldNoteProps {
  listItem: PublicListItem
  className: string
}

export function NoLongerSoldNote({
  listItem,
  className,
}: NoLongerSoldNoteProps): React.JSX.Element | null {
  const t = useTranslate()
  const change = findItemChange(listItem)
  if (change === null) return null
  const offers = listShopOffers(listItem.item.sources)
  const goneOffer = offers.find(({ id }) => change.unavailableSourceIds.includes(id))
  if (goneOffer === undefined) return null
  const otherShopCount = offers.filter(({ id }) => !change.unavailableSourceIds.includes(id)).length
  return (
    <p className={cn('text-xs font-semibold text-muted-foreground', className)}>
      {t('public_list.item.no_longer_sold', {
        shop: goneOffer.shopName ?? t('item_sheet.shop_unknown'),
      })}
      {t('common.separator')}
      {t('public_list.item.other_shops', { count: otherShopCount })}
    </p>
  )
}
