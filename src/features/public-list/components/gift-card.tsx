'use client'

import { motion } from 'motion/react'
import { BowIcon, ExternalIcon } from '@/components/icons'
import { WrappedGiftModes } from '@/components/shared/wrapped-gift'
import type { WrappedGiftMode } from '@/components/shared/wrapped-gift'
import { Button } from '@/components/ui/button'
import { GiftPriceLine } from '@/features/public-list/components/gift-price-line'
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

const ACTION_CLASS_NAME = 'px-3 max-lg:min-h-11 max-lg:w-full max-lg:text-[15px]'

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
        'relative flex min-w-0 flex-col rounded-[20px] bg-raised p-2 shadow-card lg:gap-y-[3px] lg:rounded-card lg:pb-3.5',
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
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 px-2 pt-3 lg:contents">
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
      <div className="px-2 pt-2.5 pb-2 lg:relative lg:order-5 lg:mt-auto lg:flex lg:items-center lg:justify-between lg:gap-2 lg:px-1.5 lg:pt-1.5 lg:pb-0">
        {view.shopUrl === null ? null : <ShopButton listItem={listItem} shopUrl={view.shopUrl} />}
        <div className="lg:ml-auto">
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
          'text-[15.5px] leading-5 font-bold wrap-anywhere lg:order-1 lg:px-1.5 lg:text-base lg:leading-6',
          view.status === GiftStatuses.RESERVED && 'text-muted-foreground',
        )}
      >
        {listItem.name}
      </p>
      {listItem.creatorNote === null ? null : (
        <p className="font-hand text-[21px] leading-6 font-semibold text-hand wrap-anywhere lg:order-2 lg:px-1.5 lg:text-[19px] lg:leading-5">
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
      <GiftPriceLine
        listItem={listItem}
        className="mt-auto pt-2.5 lg:order-4 lg:mt-0 lg:px-1.5 lg:pt-0"
      />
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
      className="font-hand text-[21px] leading-6 font-semibold text-success lg:order-2 lg:px-1.5 lg:text-[19px] lg:leading-5"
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
        <p className="text-center text-[14.5px] leading-11 font-semibold text-muted-foreground lg:text-[13px] lg:leading-6 lg:font-bold">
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
          className={ACTION_CLASS_NAME}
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
    <Button
      variant="ghost"
      size="sm"
      className="px-3 max-lg:absolute max-lg:top-3.5 max-lg:right-3.5 max-lg:size-9 max-lg:bg-raised max-lg:px-0"
      asChild
    >
      <a href={shopUrl} target={NEW_TAB_TARGET} rel={SHOP_LINK_REL}>
        <span className="max-lg:sr-only">{t('public_list.item.shop')}</span>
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
      className={cn(ACTION_CLASS_NAME, 'text-danger shadow-[inset_0_0_0_1.5px_var(--rule)]')}
      onClick={() => {
        mode.onCancel(listItem)
      }}
    >
      {t('my_reservations.row.cancel')} <span className="sr-only">{listItem.name}</span>
    </Button>
  )
}
