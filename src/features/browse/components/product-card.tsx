'use client'

import { CheckIcon, PlusIcon } from '@/components/icons'
import { getCatalogItemPrice } from '@/features/browse/browse'
import type { CatalogItem } from '@/features/browse/browse'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { GiftWrap } from './gift-wrap'
import { ProductPicture } from './product-picture'

interface ProductCardProps {
  item: CatalogItem
  isInMyLists: boolean
  isJustAdded: boolean
  onOpen: () => void
  onAdd: () => void
}

export function ProductCard({
  item,
  isInMyLists,
  isJustAdded,
  onOpen,
  onAdd,
}: ProductCardProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCatalogItemPrice(item)
  return (
    <li className="product-card relative flex min-w-0 flex-col rounded-[24px] bg-raised p-2 shadow-card">
      <ProductPicture item={item}>
        {isInMyLists ? <GiftWrap isWrapping={isJustAdded} /> : null}
      </ProductPicture>
      <div className="flex flex-1 flex-col justify-between gap-2.5 px-2 pt-3.5 pb-2">
        <h3 className="min-h-9 font-sans text-[15px] leading-[18px] font-bold tracking-normal lg:min-h-[42px] lg:text-[17px] lg:leading-[21px]">
          <button
            type="button"
            onClick={onOpen}
            className="line-clamp-2 w-full cursor-pointer text-left wrap-anywhere outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
          >
            {item.name}
          </button>
        </h3>
        <div className="flex min-h-[46px] items-center justify-between gap-2">
          <p className="min-w-0 text-base leading-5 font-bold lg:text-lg">
            {price === null
              ? null
              : t('browse.card.from_price', { price: formatPrice(price.amount, price.currency) })}
          </p>
          <button
            type="button"
            onClick={onAdd}
            className={cn(
              'relative z-10 inline-flex h-[46px] min-w-[46px] shrink-0 cursor-pointer items-center justify-center gap-[7px] rounded-pill text-sm font-bold transition-press outline-none focus-ring active:scale-95',
              isInMyLists
                ? 'bg-inverse text-on-inverse lg:px-4'
                : 'bg-brand text-on-brand hover:scale-110 hover:rotate-90',
            )}
          >
            {isInMyLists ? (
              <>
                <CheckIcon className="size-[18px]" />
                <span className="hidden lg:inline">{t('browse.card.wrapped')}</span>{' '}
              </>
            ) : (
              <PlusIcon className="size-[18px]" />
            )}
            <span className="sr-only">
              {isInMyLists
                ? t('browse.card.add_again', { name: item.name })
                : t('browse.card.add', { name: item.name })}
            </span>
          </button>
        </div>
      </div>
    </li>
  )
}
