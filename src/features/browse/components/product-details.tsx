'use client'

import { PlusIcon } from '@/components/icons'
import { ShopOfferList } from '@/components/shared/shop-offer-list'
import { Tag, TagTones } from '@/components/shared/tag'
import { ThumbSizes } from '@/components/shared/thumb'
import { Button } from '@/components/ui/button'
import { getCatalogItemPrice, listShopOffers } from '@/features/browse/browse'
import type { CatalogItem, ShopOffer } from '@/features/browse/browse'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { CatalogThumb } from './catalog-thumb'

interface ProductDetailsProps {
  item: CatalogItem
  onAdd: () => void
}

export function ProductDetails({ item, onAdd }: ProductDetailsProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCatalogItemPrice(item)
  return (
    <div className="flex min-w-0 flex-col gap-4 lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-7">
      <CatalogThumb item={item} size={ThumbSizes.PRODUCT_DETAIL} />
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <ul aria-label={t('browse.details.tags')} className="flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <li key={tag.id}>
                <Tag tone={TagTones.NEUTRAL}>{tag.name}</Tag>
              </li>
            ))}
          </ul>
          {price === null ? null : (
            <p className="shrink-0 font-mono text-lg">
              {t('browse.card.from_price', { price: formatPrice(price.amount, price.currency) })}
            </p>
          )}
        </div>
        {item.description === null ? null : (
          <p className="text-sm leading-[21px] text-muted-foreground lg:text-[15px] lg:leading-[23px]">
            {item.description}
          </p>
        )}
        <ShopOffers offers={listShopOffers(item.sources)} itemName={item.name} />
        <Button className="mt-2 w-full lg:mt-auto" onClick={onAdd}>
          <PlusIcon className="size-[18px]" />
          {t('browse.details.add')}
        </Button>
      </div>
    </div>
  )
}

interface ShopOffersProps {
  offers: readonly ShopOffer[]
  itemName: string
}

function ShopOffers({ offers, itemName }: ShopOffersProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  return (
    <ShopOfferList
      title={t('browse.details.where_to_buy')}
      offers={offers.map((offer) => ({
        id: offer.id,
        shopName: offer.shopName ?? t('browse.details.shop_unknown'),
        priceLabel:
          offer.price === null ? null : formatPrice(offer.price.amount, offer.price.currency),
        href: offer.url,
        linkLabel: t('browse.details.offer_link', { name: itemName }),
      }))}
    />
  )
}
