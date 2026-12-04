'use client'

import { ShopOfferList } from '@/components/shared/shop-offer-list'
import { listWhereToBuy } from '@/features/item-sheet/item-sheet'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'

interface WhereToBuyProps {
  listItem: PublicListItem
}

export function WhereToBuy({ listItem }: WhereToBuyProps): React.JSX.Element | null {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  return (
    <ShopOfferList
      title={t('item_sheet.where_to_buy')}
      offers={listWhereToBuy(listItem).map((offer) => ({
        id: offer.id,
        shopName: offer.shopName ?? t('item_sheet.shop_unknown'),
        priceLabel:
          offer.price === null ? null : formatPrice(offer.price.amount, offer.price.currency),
        href: offer.url,
        linkLabel: t('item_sheet.offer_link', { name: listItem.name }),
      }))}
    />
  )
}
