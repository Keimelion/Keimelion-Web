'use client'

import { ThumbSizes } from '@/components/shared/thumb'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import { getCheapestPrice } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'

interface PublicItemRowProps {
  listItem: PublicListItem
  action: React.ReactNode
}

export function PublicItemRow({ listItem, action }: PublicItemRowProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <li className="flex min-w-0 items-center gap-3 rounded-[20px] bg-raised py-2.5 pr-3 pl-2.5 lg:gap-4 lg:p-3">
      <ItemThumb listItem={listItem} size={ThumbSizes.MD} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-[15px] leading-[19px] font-bold wrap-anywhere lg:text-base">
          {listItem.name}
        </p>
        <PublicItemMeta listItem={listItem} />
        {listItem.creatorNote === null ? null : (
          <p className="font-hand text-[19px] leading-[18px] font-semibold text-hand wrap-anywhere">
            {t('public_list.item.note', { note: listItem.creatorNote })}
          </p>
        )}
      </div>
      {action}
    </li>
  )
}

interface PublicItemMetaProps {
  listItem: PublicListItem
}

function PublicItemMeta({ listItem }: PublicItemMetaProps): React.JSX.Element | null {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCheapestPrice(listItem)
  const parts = [
    price === null
      ? null
      : t('public_list.item.from_price', { price: formatPrice(price.amount, price.currency) }),
    listItem.quantityDesired > 1
      ? t('public_list.item.quantity', { count: listItem.quantityDesired })
      : null,
  ].filter((part) => part !== null)
  if (parts.length === 0) return null
  return (
    <p className="font-mono text-xs text-muted-foreground">{parts.join(t('common.separator'))}</p>
  )
}
