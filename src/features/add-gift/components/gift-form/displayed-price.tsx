'use client'

import { Tag, TagTones } from '@/components/shared/tag'
import { countShops, getCheapestPrice } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'

const SEVERAL_SHOPS = 2

interface DisplayedPriceProps {
  listItem: PublicListItem
}

export function DisplayedPrice({ listItem }: DisplayedPriceProps): React.JSX.Element | null {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCheapestPrice(listItem)
  if (price === null) return null
  return (
    <p className="flex flex-col gap-1">
      <span className="text-sm font-bold">{t('item_sheet.displayed_price')}</span>
      <span className="flex items-center gap-2">
        <span className="font-mono text-base">{formatPrice(price.amount, price.currency)}</span>
        {countShops(listItem) >= SEVERAL_SHOPS ? (
          <Tag tone={TagTones.SUCCESS}>{t('item_sheet.cheapest')}</Tag>
        ) : null}
      </span>
    </p>
  )
}
