'use client'

import { CheckIcon, PlusIcon } from '@/components/icons'
import { ThumbSizes } from '@/components/shared/thumb'
import type { CatalogItem } from '@/features/browse/browse'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { CatalogItemMeta } from './catalog-item-meta'
import { CatalogThumb } from './catalog-thumb'
import { InMyListTag } from './in-my-list-tag'

interface ProductCardProps {
  item: CatalogItem
  isInMyLists: boolean
  onOpen: () => void
  onAdd: () => void
}

export function ProductCard({
  item,
  isInMyLists,
  onOpen,
  onAdd,
}: ProductCardProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <li className="relative flex min-w-0 flex-col gap-2 rounded-[18px] bg-raised p-1.5 pb-2.5 shadow-card lg:gap-3 lg:rounded-card lg:p-2 lg:pb-3.5 transition-[translate,box-shadow] duration-200 ease-soft-out hover:-translate-y-1 hover:shadow-float">
      <CatalogThumb item={item} size={ThumbSizes.CATALOG} />
      {isInMyLists ? (
        <span aria-hidden="true" className="hidden lg:block">
          <InMyListTag className="absolute top-[18px] left-[18px]" />
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 items-center gap-1.5 px-1 lg:gap-2.5 lg:px-1.5">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="font-sans text-[13px] leading-4 font-bold tracking-normal lg:text-base lg:leading-6">
            <button
              type="button"
              onClick={onOpen}
              className="line-clamp-2 w-full cursor-pointer text-left wrap-anywhere lg:line-clamp-1 outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
            >
              {item.name}
            </button>
          </h3>
          <CatalogItemMeta item={item} isPriceOnlyOnMobile />
        </div>
        <button
          type="button"
          onClick={onAdd}
          className={cn(
            'touch-target relative z-10 inline-flex size-[30px] shrink-0 cursor-pointer items-center justify-center rounded-pill transition-press outline-none focus-ring active:scale-95 lg:size-[38px]',
            isInMyLists
              ? 'bg-inverse text-on-inverse lg:bg-surface lg:text-success lg:hover:bg-sunken'
              : 'bg-brand text-on-brand hover:bg-brand-deep dark:hover:bg-brand dark:hover:brightness-110',
          )}
        >
          {isInMyLists ? (
            <CheckIcon className="size-4 lg:size-[18px]" />
          ) : (
            <PlusIcon className="size-4 lg:size-[18px]" />
          )}
          <span className="sr-only">
            {isInMyLists
              ? t('browse.card.add_again', { name: item.name })
              : t('browse.card.add', { name: item.name })}
          </span>
        </button>
      </div>
    </li>
  )
}
