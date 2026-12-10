'use client'

import { CheckIcon, PlusIcon } from '@/components/icons'
import { ThumbSizes } from '@/components/shared/thumb'
import { isCatalogItemInMyLists } from '@/features/browse/browse'
import type { CatalogItem } from '@/features/browse/browse'
import { useTranslate } from '@/lib/i18n/use-translate'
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
          className="pointer-events-none absolute top-3.5 left-3.5 rounded-pill bg-inverse px-2.5 py-1 text-xs font-bold text-on-inverse"
        >
          {t('browse.card.wanted')}
        </span>
      ) : null}
      <div className="flex min-w-0 items-start gap-2 px-1.5 pb-1.5">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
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
          className="touch-target relative z-10 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-pill bg-brand text-on-brand transition-press outline-none hover:bg-brand-deep focus-ring active:scale-95 dark:hover:bg-brand dark:hover:brightness-110"
        >
          {isInMyLists ? (
            <CheckIcon className="size-[18px]" />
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
    </li>
  )
}
