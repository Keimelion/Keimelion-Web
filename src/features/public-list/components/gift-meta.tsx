'use client'

import { GiftStatuses } from '@/features/public-list/gift-card-view'
import type { GiftView } from '@/features/public-list/gift-card-view'
import { countShops, getCheapestPrice } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { NEW_TAB_TARGET, SHOP_LINK_REL } from '@/lib/shop-link'
import { cn } from '@/lib/utils'

interface GiftMetaProps {
  listItem: PublicListItem
  view: GiftView
  className: string
}

export function GiftMeta({ listItem, view, className }: GiftMetaProps): React.JSX.Element | null {
  const t = useTranslate()
  const isOnOneLine = view.status === GiftStatuses.YOURS
  const parts = [
    { key: 'price', content: usePriceLabel(listItem) },
    {
      key: 'quantity',
      content:
        view.status === GiftStatuses.EXAMPLE && listItem.quantityDesired > 1
          ? t('public_list.item.quantity_label', { count: listItem.quantityDesired })
          : null,
    },
    {
      key: 'shops',
      content: countShops(listItem) === 0 ? null : <Shops listItem={listItem} view={view} />,
    },
  ].filter(({ content }) => content !== null)
  if (parts.length === 0) return null
  return (
    <p className={cn('min-w-0 font-mono text-xs text-muted-foreground', className)}>
      {parts.map(({ key, content }, position) => (
        <span
          key={key}
          className={cn(
            !isOnOneLine && 'lg:block lg:leading-6',
            key === 'shops' && 'whitespace-nowrap',
          )}
        >
          {position === 0 ? null : (
            <span aria-hidden="true" className={cn(!isOnOneLine && 'lg:hidden')}>
              {t('common.separator')}
            </span>
          )}
          {content}
        </span>
      ))}
    </p>
  )
}

function usePriceLabel(listItem: PublicListItem): string | null {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCheapestPrice(listItem)
  if (price === null) return null
  const label = t('public_list.item.from_price', {
    price: formatPrice(price.amount, price.currency),
  })
  return listItem.quantityDesired > 1 ? t('public_list.item.per_unit', { price: label }) : label
}

interface ShopsProps {
  listItem: PublicListItem
  view: GiftView
}

const STATUSES_WITHOUT_SHOP_LINK: ReadonlySet<GiftView['status']> = new Set([
  GiftStatuses.RESERVED,
  GiftStatuses.YOURS,
])

function Shops({ listItem, view }: ShopsProps): React.JSX.Element {
  const t = useTranslate()
  const label = t('browse.card.shops', { count: countShops(listItem) })
  if (view.shopUrl === null || STATUSES_WITHOUT_SHOP_LINK.has(view.status)) return <>{label}</>
  return (
    <a
      href={view.shopUrl}
      target={NEW_TAB_TARGET}
      rel={SHOP_LINK_REL}
      className="touch-target rounded-sm underline decoration-rule-strong underline-offset-4 outline-none hover:text-ink hover:decoration-current focus-ring"
    >
      {label}
      <span className="sr-only">
        {' '}
        {listItem.name} {t('public_list.item.opens_in_new_tab')}
      </span>
    </a>
  )
}
