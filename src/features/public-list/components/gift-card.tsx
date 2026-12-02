'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { GiftMeta } from '@/features/public-list/components/gift-meta'
import { GiftThumb } from '@/features/public-list/components/gift-thumb'
import { QuantityTags } from '@/features/public-list/components/quantity-tags'
import { GiftStatuses, resolveGiftView } from '@/features/public-list/gift-card-view'
import type { GiftCardMode, GiftView } from '@/features/public-list/gift-card-view'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface GiftCardProps {
  listItem: PublicListItem
  paper: OccasionPaper
  mode: GiftCardMode
}

export function GiftCard({ listItem, paper, mode }: GiftCardProps): React.JSX.Element {
  const view = resolveGiftView(listItem, mode)
  return (
    <li
      className={cn(
        'flex min-w-0 items-center gap-3 rounded-[20px] bg-raised py-2.5 pr-3 pl-2.5 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:content-start lg:gap-x-3 lg:gap-y-1 lg:rounded-card lg:p-2.5 lg:shadow-card',
        view.status === GiftStatuses.RESERVED && 'opacity-(--reserved-opacity)',
      )}
    >
      <GiftThumb
        listItem={listItem}
        paper={paper}
        isWrapped={view.status !== GiftStatuses.AVAILABLE}
        className="lg:col-span-2 lg:mb-1.5"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:contents">
        <GiftDetails listItem={listItem} view={view} />
      </div>
      <div className="flex shrink-0 justify-end lg:order-5 lg:pr-1.5 lg:pb-1.5">
        <GiftAction listItem={listItem} view={view} mode={mode} />
      </div>
    </li>
  )
}

interface GiftDetailsProps {
  listItem: PublicListItem
  view: GiftView
}

function GiftDetails({ listItem, view }: GiftDetailsProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      <p className="text-[15px] leading-[19px] font-bold wrap-anywhere lg:order-1 lg:col-span-2 lg:px-1.5 lg:text-base">
        {listItem.name}
      </p>
      <GiftMeta
        listItem={listItem}
        shopUrl={view.shopUrl}
        className={cn(
          'lg:order-4 lg:self-center lg:px-1.5 lg:pb-1.5 lg:text-sm lg:text-ink',
          view.status === GiftStatuses.RESERVED && 'text-ink',
        )}
      />
      {listItem.creatorNote === null ? (
        <span aria-hidden="true" className="hidden lg:order-2 lg:col-span-2 lg:block lg:h-5" />
      ) : (
        <p className="font-hand text-[19px] leading-[18px] font-semibold text-hand wrap-anywhere lg:order-2 lg:col-span-2 lg:px-1.5 lg:text-xl lg:leading-5">
          {t('public_list.item.note', { note: listItem.creatorNote })}
        </p>
      )}
      {listItem.quantityDesired > 1 ? (
        <QuantityTags
          wanted={listItem.quantityDesired}
          remaining={view.remaining}
          className="mt-1 lg:order-3 lg:col-span-2 lg:px-1.5"
        />
      ) : null}
    </>
  )
}

interface GiftActionProps {
  listItem: PublicListItem
  view: GiftView
  mode: GiftCardMode
}

function GiftAction({ listItem, view, mode }: GiftActionProps): React.JSX.Element {
  const t = useTranslate()
  switch (view.status) {
    case GiftStatuses.RESERVED:
      return (
        <p className="text-[13px] font-bold lg:text-sm">{t('public_list.item.already_reserved')}</p>
      )
    case GiftStatuses.YOURS:
      return <ReservedByYou listItem={listItem} managePath={view.managePath} />
    case GiftStatuses.AVAILABLE:
      return (
        <Button
          size="sm"
          disabled={mode.kind === 'preview'}
          onClick={
            mode.kind === 'preview'
              ? undefined
              : () => {
                  mode.onReserve(listItem)
                }
          }
          className="disabled:bg-brand disabled:text-on-brand disabled:opacity-55"
        >
          {t('public_list.item.reserve')}
          <span className="sr-only"> {listItem.name}</span>
        </Button>
      )
    default:
      return view satisfies never
  }
}

interface ReservedByYouProps {
  listItem: PublicListItem
  managePath: string
}

function ReservedByYou({ listItem, managePath }: ReservedByYouProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col items-end gap-0.5">
      <p className="font-hand text-xl leading-5 font-semibold text-hand">
        {t('public_list.item.you_reserved')}
      </p>
      <Button asChild variant="ghost" size="sm">
        <Link href={managePath} prefetch={false}>
          {t('public_list.item.manage')}
          <span className="sr-only"> {listItem.name}</span>
        </Link>
      </Button>
    </div>
  )
}
