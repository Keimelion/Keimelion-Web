'use client'

import { Button } from '@/components/ui/button'
import { getCheapestPrice, getShopUrl } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'

const SHOP_LINK_REL = 'sponsored noopener noreferrer'
const NEW_TAB_TARGET = '_blank'

interface ShopButtonProps {
  listItem: PublicListItem
}

export function ShopButton({ listItem }: ShopButtonProps): React.JSX.Element | null {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const shopUrl = getShopUrl(listItem)
  if (shopUrl === null) return null
  const price = getCheapestPrice(listItem)
  return (
    <Button asChild className="w-full">
      <a href={shopUrl} target={NEW_TAB_TARGET} rel={SHOP_LINK_REL}>
        {price === null
          ? t('reserve.done.go_to_shop_no_price')
          : t('reserve.done.go_to_shop', { price: formatPrice(price.amount, price.currency) })}
        <span className="sr-only"> {t('public_list.item.opens_in_new_tab')}</span>
      </a>
    </Button>
  )
}
