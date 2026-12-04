'use client'

import { ChevronRightIcon, PlusIcon } from '@/components/icons'
import { Tag, TagTones } from '@/components/shared/tag'
import { ThumbSizes } from '@/components/shared/thumb'
import { Button } from '@/components/ui/button'
import { getCatalogItemPrice, listShopOffers } from '@/features/browse/browse'
import type { CatalogItem, ShopOffer } from '@/features/browse/browse'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { CatalogThumb } from './catalog-thumb'

const SHOP_LINK_REL = 'sponsored noopener noreferrer'
const NEW_TAB_TARGET = '_blank'
const OFFER_ROW_CLASS_NAME =
  'flex min-h-11 items-center justify-between gap-3 py-2.5 shadow-[inset_0_-1px_0_var(--rule)]'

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
        <ShopOffers offers={listShopOffers(item)} itemName={item.name} />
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

function ShopOffers({ offers, itemName }: ShopOffersProps): React.JSX.Element | null {
  const t = useTranslate()
  if (offers.length === 0) return null
  return (
    <section className="flex flex-col">
      <h3 className="font-mono text-label tracking-normal text-muted-foreground uppercase">
        {t('browse.details.where_to_buy')}
      </h3>
      <ul>
        {offers.map((offer) => (
          <ShopOfferRow key={offer.id} offer={offer} itemName={itemName} />
        ))}
      </ul>
    </section>
  )
}

interface ShopOfferRowProps {
  offer: ShopOffer
  itemName: string
}

function ShopOfferRow({ offer, itemName }: ShopOfferRowProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const shopName = offer.shopName ?? t('browse.details.shop_unknown')
  const priceLabel =
    offer.price === null ? null : formatPrice(offer.price.amount, offer.price.currency)
  const content = (
    <>
      <span className="min-w-0 truncate text-sm font-semibold">{shopName}</span>
      <span className="flex shrink-0 items-center gap-2">
        {priceLabel === null ? null : <span className="font-mono text-sm">{priceLabel}</span>}
        {offer.url === null ? null : <ChevronRightIcon className="size-4" />}
      </span>
    </>
  )
  if (offer.url === null) return <li className={OFFER_ROW_CLASS_NAME}>{content}</li>
  return (
    <li>
      <a
        href={offer.url}
        target={NEW_TAB_TARGET}
        rel={SHOP_LINK_REL}
        className={cn(
          OFFER_ROW_CLASS_NAME,
          'outline-none hover:text-brand focus-visible:outline-2 focus-visible:outline-focus',
        )}
      >
        {content}
        <span className="sr-only">{t('browse.details.offer_link', { name: itemName })}</span>
      </a>
    </li>
  )
}
