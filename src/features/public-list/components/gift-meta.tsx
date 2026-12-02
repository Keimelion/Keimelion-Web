'use client'

import { Fragment } from 'react'
import { getCheapestPrice } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

const SHOP_LINK_REL = 'sponsored noopener noreferrer'
const NEW_TAB_TARGET = '_blank'

interface GiftMetaProps {
  listItem: PublicListItem
  shopUrl: string | null
  className: string
}

export function GiftMeta({
  listItem,
  shopUrl,
  className,
}: GiftMetaProps): React.JSX.Element | null {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCheapestPrice(listItem)
  const parts = [
    price === null
      ? null
      : t('public_list.item.from_price', { price: formatPrice(price.amount, price.currency) }),
    listItem.quantityDesired > 1
      ? t('public_list.item.quantity_label', { count: listItem.quantityDesired })
      : null,
    shopUrl === null ? null : <ShopLink key="shop" listItem={listItem} shopUrl={shopUrl} />,
  ].filter((part) => part !== null)
  if (parts.length === 0) return null
  return (
    <p className={cn('font-mono text-xs text-muted-foreground', className)}>
      {parts.map((part, position) => (
        <Fragment key={position}>
          {position === 0 ? null : t('common.separator')}
          {part}
        </Fragment>
      ))}
    </p>
  )
}

interface ShopLinkProps {
  listItem: PublicListItem
  shopUrl: string
}

function ShopLink({ listItem, shopUrl }: ShopLinkProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <a
      href={shopUrl}
      target={NEW_TAB_TARGET}
      rel={SHOP_LINK_REL}
      className="touch-target font-sans font-semibold text-ink underline underline-offset-4"
    >
      {t('public_list.item.shop')}
      <span className="sr-only">
        {' '}
        {listItem.name} {t('public_list.item.opens_in_new_tab')}
      </span>
    </a>
  )
}
