'use client'

import { BowIcon, CheckIcon, PlusIcon } from '@/components/icons'
import { ThumbSizes } from '@/components/shared/thumb'
import { InMyListTag } from '@/features/browse/components/in-my-list-tag'
import { GiftMeta } from '@/features/public-list/components/gift-meta'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import { getShopUrl } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { NEW_TAB_TARGET, SHOP_LINK_REL } from '@/lib/shop-link'
import { cn } from '@/lib/utils'

export interface InspirationGiftMode {
  isInMyLists: (listItem: PublicListItem) => boolean
  onAdd: (listItem: PublicListItem) => void
}

interface InspirationGiftCardProps {
  listItem: PublicListItem
  mode: InspirationGiftMode
}

export function InspirationGiftCard({
  listItem,
  mode,
}: InspirationGiftCardProps): React.JSX.Element {
  return (
    <li className="relative flex min-w-0 flex-col gap-2 rounded-[18px] bg-raised p-1.5 pb-2.5 shadow-card lg:gap-2.5 lg:rounded-card lg:p-2">
      <ItemThumb listItem={listItem} size={ThumbSizes.CATALOG} />
      {mode.isInMyLists(listItem) ? (
        <InMyListTag className="absolute top-3 right-3 lg:top-4 lg:right-4" />
      ) : null}
      <div className="flex min-w-0 items-center gap-1.5 px-1 lg:px-1.5">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <GiftName listItem={listItem} />
          <GiftMeta listItem={listItem} hasQuantity className="lg:text-[13px]" />
        </div>
        <AddButton listItem={listItem} mode={mode} />
      </div>
      {listItem.creatorNote === null ? null : <CreatorNote note={listItem.creatorNote} />}
    </li>
  )
}

interface GiftNameProps {
  listItem: PublicListItem
}

function GiftName({ listItem }: GiftNameProps): React.JSX.Element {
  const t = useTranslate()
  const shopUrl = getShopUrl(listItem)
  return (
    <h3 className="font-sans text-[13px] leading-[18px] font-bold tracking-normal wrap-anywhere lg:text-base lg:leading-6">
      {shopUrl === null ? (
        listItem.name
      ) : (
        <a
          href={shopUrl}
          target={NEW_TAB_TARGET}
          rel={SHOP_LINK_REL}
          className="touch-target rounded-sm underline-offset-4 outline-none hover:underline focus-ring"
        >
          {listItem.name}
          <span className="sr-only"> {t('public_list.item.opens_in_new_tab')}</span>
        </a>
      )}
    </h3>
  )
}

interface AddButtonProps {
  listItem: PublicListItem
  mode: InspirationGiftMode
}

function AddButton({ listItem, mode }: AddButtonProps): React.JSX.Element {
  const t = useTranslate()
  const isInMyLists = mode.isInMyLists(listItem)
  return (
    <button
      type="button"
      onClick={() => {
        mode.onAdd(listItem)
      }}
      className={cn(
        'touch-target inline-flex size-[30px] shrink-0 cursor-pointer items-center justify-center rounded-pill transition-press outline-none focus-ring active:scale-95 lg:size-9',
        isInMyLists
          ? 'bg-inverse text-on-inverse'
          : 'bg-brand text-on-brand hover:bg-brand-deep dark:hover:bg-brand dark:hover:brightness-110',
      )}
    >
      {isInMyLists ? <CheckIcon className="size-4" /> : <PlusIcon className="size-4" />}
      <span className="sr-only">
        {t('inspiration.gift.add')} {listItem.name}
      </span>
    </button>
  )
}

interface CreatorNoteProps {
  note: string
}

function CreatorNote({ note }: CreatorNoteProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl bg-brand-soft px-2.5 py-2 text-on-brand-soft lg:rounded-[14px] lg:px-3 lg:py-2.5">
      <p className="flex items-center gap-1.5 text-[10px] leading-4 font-bold tracking-wide uppercase lg:text-[11px]">
        <BowIcon className="hidden size-3.5 lg:block" />
        {t('inspiration.gift.why')}
      </p>
      <p className="font-hand text-lg leading-5 font-semibold wrap-anywhere lg:text-xl lg:leading-[22px]">
        {note}
      </p>
    </div>
  )
}
