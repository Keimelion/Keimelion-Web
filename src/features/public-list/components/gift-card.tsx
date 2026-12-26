'use client'

import { motion } from 'motion/react'
import { BowIcon, ExternalIcon } from '@/components/icons'
import { WrappedGiftModes } from '@/components/shared/wrapped-gift'
import type { WrappedGiftMode } from '@/components/shared/wrapped-gift'
import { Button } from '@/components/ui/button'
import { GiftMeta } from '@/features/public-list/components/gift-meta'
import { GiftThumb } from '@/features/public-list/components/gift-thumb'
import { QuantityBars } from '@/features/public-list/components/quantity-bars'
import { GiftStatuses, resolveGiftView } from '@/features/public-list/gift-card-view'
import type { GiftCardMode, GiftView } from '@/features/public-list/gift-card-view'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { MotionDurations, MotionEasings, useShouldReduceMotion } from '@/lib/motion'
import type { MotionPreset } from '@/lib/motion'
import { NEW_TAB_TARGET, SHOP_LINK_REL } from '@/lib/shop-link'
import { cn } from '@/lib/utils'

const JUST_RESERVED_TEXT_DELAY_S = 0.9
const JUST_RESERVED_TEXT_RISE_PX = 6

const JUST_RESERVED_ARRIVAL: MotionPreset = {
  initial: { opacity: 0, y: JUST_RESERVED_TEXT_RISE_PX },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: MotionDurations.M,
    delay: JUST_RESERVED_TEXT_DELAY_S,
    ease: MotionEasings.STANDARD,
  },
}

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
        'relative flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-[20px] bg-raised py-2.5 pr-3 pl-2.5 lg:flex-col lg:flex-nowrap lg:items-stretch lg:gap-x-2 lg:gap-y-[3px] lg:rounded-card lg:p-2 lg:pb-3.5 lg:shadow-card',
        view.shopUrl !== null && 'lg:hover:shadow-float',
      )}
    >
      <GiftThumb
        listItem={listItem}
        paper={paper}
        wrapMode={resolveWrapMode(view)}
        onWrapDone={view.isUnwrapping ? mode.onUnwrapped : null}
        className={cn('lg:mb-[7px]', view.status === GiftStatuses.RESERVED && 'opacity-75')}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:contents">
        <GiftDetails listItem={listItem} view={view} />
      </div>
      {view.shopUrl !== null ? (
        <a
          href={view.shopUrl}
          target={NEW_TAB_TARGET}
          rel={SHOP_LINK_REL}
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0 rounded-[inherit]"
        />
      ) : null}
      <div className="relative flex w-full items-center justify-between gap-2 lg:order-5 lg:mt-auto lg:pt-1.5 lg:px-1.5">
        {view.shopUrl === null ? null : <ShopButton listItem={listItem} shopUrl={view.shopUrl} />}
        <div className="ml-auto">
          <GiftAction listItem={listItem} view={view} mode={mode} />
        </div>
      </div>
    </li>
  )
}

function resolveWrapMode(view: GiftView): WrappedGiftMode | null {
  if (view.isUnwrapping) return WrappedGiftModes.UNWRAP
  if (view.status === GiftStatuses.AVAILABLE) return null
  return view.isJustReserved ? WrappedGiftModes.WRAP : WrappedGiftModes.STATIC
}

interface GiftDetailsProps {
  listItem: PublicListItem
  view: GiftView
}

function GiftDetails({ listItem, view }: GiftDetailsProps): React.JSX.Element {
  return (
    <>
      <p
        className={cn(
          'text-[15px] leading-[19px] font-bold wrap-anywhere lg:order-1 lg:px-1.5 lg:text-base lg:leading-6',
          view.status === GiftStatuses.RESERVED && 'text-muted-foreground',
        )}
      >
        {listItem.name}
      </p>
      {listItem.creatorNote === null ? null : (
        <p className="font-hand text-[19px] leading-[18px] font-semibold text-hand wrap-anywhere lg:order-2 lg:px-1.5 lg:leading-5">
          {listItem.creatorNote}
        </p>
      )}
      {view.status === GiftStatuses.YOURS ? (
        <YoursLine isJustReserved={view.isJustReserved} />
      ) : null}
      {listItem.quantityDesired > 1 ? (
        <QuantityBars
          wanted={listItem.quantityDesired}
          remaining={view.remaining}
          className="mt-1 lg:order-3 lg:mt-0 lg:px-1.5"
        />
      ) : null}
      <GiftMeta listItem={listItem} hasQuantity={false} className="lg:order-4 lg:px-1.5" />
    </>
  )
}

interface YoursLineProps {
  isJustReserved: boolean
}

function YoursLine({ isJustReserved }: YoursLineProps): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  return (
    <motion.p
      className="font-hand text-[19px] leading-5 font-semibold text-success lg:order-2 lg:px-1.5"
      {...(isJustReserved && !shouldReduceMotion ? JUST_RESERVED_ARRIVAL : {})}
    >
      {t('public_list.item.you_reserved')}
    </motion.p>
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
        <p className="text-[13px] font-bold text-muted-foreground">
          {t('public_list.item.already_reserved')}
        </p>
      )
    case GiftStatuses.YOURS:
      return <CancelButton listItem={listItem} mode={mode} />
    case GiftStatuses.AVAILABLE:
      return (
        <Button
          size="sm"
          onClick={() => {
            mode.onReserve(listItem)
          }}
          className="px-3"
        >
          <BowIcon />
          {t('public_list.item.reserve')}
          <span className="sr-only"> {listItem.name}</span>
        </Button>
      )
    default:
      return view.status satisfies never
  }
}

interface ShopButtonProps {
  listItem: PublicListItem
  shopUrl: string
}

function ShopButton({ listItem, shopUrl }: ShopButtonProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Button variant="ghost" size="sm" className="px-3" asChild>
      <a href={shopUrl} target={NEW_TAB_TARGET} rel={SHOP_LINK_REL}>
        {t('public_list.item.shop')}
        <span className="sr-only">
          {' '}
          {listItem.name} {t('public_list.item.opens_in_new_tab')}
        </span>
        <ExternalIcon />
      </a>
    </Button>
  )
}

interface CancelButtonProps {
  listItem: PublicListItem
  mode: GiftCardMode
}

function CancelButton({ listItem, mode }: CancelButtonProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Button
      variant="ghost"
      size="sm"
      className="px-3 text-danger shadow-[inset_0_0_0_1.5px_var(--rule)]"
      onClick={() => {
        mode.onCancel(listItem)
      }}
    >
      {t('my_reservations.row.cancel')} <span className="sr-only">{listItem.name}</span>
    </Button>
  )
}
