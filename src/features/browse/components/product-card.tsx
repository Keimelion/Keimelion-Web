'use client'

import { BookmarkIcon, PlusIcon } from '@/components/icons'
import { ThumbSizes } from '@/components/shared/thumb'
import { isCatalogItemInMyLists } from '@/features/browse/browse'
import type { CatalogItem } from '@/features/browse/browse'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { CatalogItemMeta } from './catalog-item-meta'
import { CatalogThumb } from './catalog-thumb'

interface ProductCardProps {
  item: CatalogItem
  onOpen: () => void
  onAdd: () => void
}

export function ProductCard({ item, onOpen, onAdd }: ProductCardProps): React.JSX.Element {
  const t = useTranslate()
  const isInMyLists = isCatalogItemInMyLists(item)
  return (
    <li className="relative flex min-w-0 flex-col gap-2 rounded-card bg-raised p-2 shadow-card transition-[translate,box-shadow] duration-200 ease-soft-out hover:-translate-y-1 hover:shadow-float">
      <CatalogThumb item={item} size={ThumbSizes.PRODUCT} />
      {isInMyLists ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 left-3.5 -rotate-6 rounded-pill bg-raised px-2.5 font-hand text-xl leading-7 font-semibold text-hand shadow-card"
        >
          {t('browse.card.wanted')}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-col gap-0.5 px-1.5 pb-1.5">
        <h3 className="font-sans text-sm leading-[18px] font-bold tracking-normal">
          <button
            type="button"
            onClick={onOpen}
            className="block w-full cursor-pointer truncate text-left outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
          >
            {item.name}
          </button>
        </h3>
        <CatalogItemMeta item={item} />
      </div>
      <button
        type="button"
        onClick={onAdd}
        className={cn(
          'touch-target absolute top-[94px] right-4 z-10 inline-flex size-9 items-center justify-center rounded-pill shadow-float transition-press outline-none focus-ring active:scale-95',
          isInMyLists
            ? 'bg-brand text-on-brand hover:bg-brand-deep dark:hover:bg-brand dark:hover:brightness-110'
            : 'bg-raised text-ink hover:text-brand',
        )}
      >
        {isInMyLists ? (
          <BookmarkIcon className="size-[18px] fill-current" />
        ) : (
          <PlusIcon className="size-[18px]" />
        )}
        <span className="sr-only">
          {isInMyLists
            ? t('browse.card.add_again', { name: item.name })
            : t('browse.card.add', { name: item.name })}
        </span>
      </button>
    </li>
  )
}
