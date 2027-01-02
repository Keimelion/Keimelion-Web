'use client'

import { CheckIcon, PlusIcon } from '@/components/icons'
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
    <div
      className={cn(
        'relative flex min-w-0 flex-col rounded-[20px] bg-raised p-1.5 shadow-card lg:rounded-[26px] lg:p-[9px]',
        getShopUrl(listItem) !== null && 'lg:hover:shadow-float',
      )}
    >
      <ItemThumb
        listItem={listItem}
        size={ThumbSizes.CARD}
        className="grow max-lg:max-h-60 lg:max-h-80"
      />
      {mode.isInMyLists(listItem) ? (
        <InMyListTag className="absolute top-3 right-3 lg:top-4 lg:right-4" />
      ) : null}
      <div className="flex min-w-0 items-start gap-1.5 px-[5px] pt-2.5 pb-[5px] lg:items-center lg:gap-2.5 lg:px-2 lg:pt-3 lg:pb-1.5">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <GiftName listItem={listItem} />
          <GiftMeta
            listItem={listItem}
            className="font-sans text-sm"
            shopsClassName="max-[760px]:hidden"
          />
        </div>
        <AddButton listItem={listItem} mode={mode} />
      </div>
      {listItem.creatorNote === null ? null : <CreatorNote note={listItem.creatorNote} />}
    </div>
  )
}

interface GiftNameProps {
  listItem: PublicListItem
}

function GiftName({ listItem }: GiftNameProps): React.JSX.Element {
  const t = useTranslate()
  const shopUrl = getShopUrl(listItem)
  return (
    <h3 className="font-sans text-[15px] leading-[19px] font-bold tracking-normal wrap-anywhere lg:text-[16.5px] lg:leading-[21px]">
      {shopUrl === null ? (
        listItem.name
      ) : (
        <a
          href={shopUrl}
          target={NEW_TAB_TARGET}
          rel={SHOP_LINK_REL}
          className="outline-none after:absolute after:inset-0 after:rounded-[20px] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus lg:after:rounded-[26px]"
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
        'relative z-10 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-pill transition-press outline-none focus-ring active:scale-95 lg:size-[46px]',
        isInMyLists
          ? 'bg-inverse text-on-inverse'
          : 'bg-brand text-on-brand hover:bg-brand-deep dark:hover:bg-brand dark:hover:brightness-110',
      )}
    >
      {isInMyLists ? <CheckIcon className="size-5" /> : <PlusIcon className="size-5" />}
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
    <div className="mt-1 flex min-w-0 flex-col rounded-[15px] bg-brand-soft px-2.5 py-2 text-on-brand-soft lg:rounded-[17px] lg:px-[13px] lg:py-2.5">
      <p className="text-[12.5px] leading-[17px] font-bold">{t('inspiration.gift.why')}</p>
      <p className="font-hand text-xl leading-[22px] font-bold wrap-anywhere lg:text-[22px] lg:leading-6">
        {note}
      </p>
    </div>
  )
}
