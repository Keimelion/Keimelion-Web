'use client'

import { ThumbSizes } from '@/components/shared/thumb'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import { countShops, getCheapestPrice } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

export const GiftSummaryLayouts = {
  ROW: 'row',
  STACKED: 'stacked',
} as const

type GiftSummaryLayout = (typeof GiftSummaryLayouts)[keyof typeof GiftSummaryLayouts]

interface ReserveGiftSummaryProps {
  listItem: PublicListItem
  layout: GiftSummaryLayout
}

export function ReserveGiftSummary({
  listItem,
  layout,
}: ReserveGiftSummaryProps): React.JSX.Element {
  const isStacked = layout === GiftSummaryLayouts.STACKED
  return (
    <div className={cn('flex min-w-0 gap-3.5', isStacked ? 'flex-col self-start' : 'items-center')}>
      <ItemThumb listItem={listItem} size={isStacked ? ThumbSizes.CARD : ThumbSizes.MD} />
      <div className="flex min-w-0 flex-col">
        <p className="font-display text-xl leading-6 font-extrabold tracking-[-0.035em] wrap-anywhere">
          {listItem.name}
        </p>
        <GiftSummaryMeta listItem={listItem} />
      </div>
    </div>
  )
}

interface GiftSummaryMetaProps {
  listItem: PublicListItem
}

function GiftSummaryMeta({ listItem }: GiftSummaryMetaProps): React.JSX.Element | null {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCheapestPrice(listItem)
  const shopCount = countShops(listItem)
  const parts = [
    price === null
      ? null
      : t('public_list.item.from_price', { price: formatPrice(price.amount, price.currency) }),
    shopCount === 0 ? null : t('reserve.sheet.shops', { count: shopCount }),
  ].filter((part) => part !== null)
  if (parts.length === 0) return null
  return (
    <p className="font-mono text-[13px] text-muted-foreground">
      {parts.join(t('common.separator'))}
    </p>
  )
}
