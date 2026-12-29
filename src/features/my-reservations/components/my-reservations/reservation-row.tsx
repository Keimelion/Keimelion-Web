'use client'

import { useIsPresent } from 'motion/react'
import Link from 'next/link'
import { useCallback, useRef, useState } from 'react'
import { ExternalIcon } from '@/components/icons'
import { Thumb, ThumbSizes } from '@/components/shared/thumb'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { Button } from '@/components/ui/button'
import { CancelSheet } from '@/features/manage-reservation/components/cancel-sheet'
import { MyReservationsLayouts } from '@/features/my-reservations/my-reservations'
import type {
  MyReservation,
  MyReservationsLayout,
} from '@/features/my-reservations/my-reservations'
import { getGiftThumbStyle } from '@/lib/gift-thumb'
import { getSourcesShopUrl } from '@/features/public-list/public-list'
import { buildReservationPath } from '@/lib/app-paths'
import { getTimeAgo, useFormatTimeAgo } from '@/lib/i18n/use-format-time-ago'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getCheapestSourcePrice } from '@/lib/item-price'
import { getGiftPattern } from '@/lib/occasions/gift-pattern'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { NEW_TAB_TARGET, SHOP_LINK_REL } from '@/lib/shop-link'
import { cn } from '@/lib/utils'

const DECORATIVE_ALT = ''

interface ReservationRowProps {
  myReservation: MyReservation
  paper: OccasionPaper
  now: number
  layout: MyReservationsLayout
  onCancel: (myReservation: MyReservation) => void
}

export function ReservationRow({
  myReservation,
  paper,
  now,
  layout,
  onCancel,
}: ReservationRowProps): React.JSX.Element {
  const t = useTranslate()
  const isPresent = useIsPresent()
  const [isUnwrapping, setIsUnwrapping] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [wasPresent, setWasPresent] = useState(isPresent)
  const hasRequestedCancelRef = useRef(false)
  if (isPresent !== wasPresent) {
    setWasPresent(isPresent)
    if (isPresent) setIsUnwrapping(false)
  }
  const requestCancel = useCallback(() => {
    if (hasRequestedCancelRef.current) return
    hasRequestedCancelRef.current = true
    onCancel(myReservation)
  }, [onCancel, myReservation])
  const confirmCancel = (): void => {
    setIsConfirmOpen(false)
    if (isUnwrapping) return
    hasRequestedCancelRef.current = false
    setIsUnwrapping(true)
  }
  const giftName = myReservation.listItem.name
  const isSection = layout === MyReservationsLayouts.SECTION
  return (
    <div
      className={cn(
        'relative flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 lg:flex-nowrap',
        isSection
          ? 'border-b border-rule/60 px-1 lg:gap-x-3.5'
          : 'rounded-[18px] bg-raised pr-3 pl-2.5',
      )}
    >
      <WrappedGift
        paper={paper}
        pattern={getGiftPattern(myReservation.listItem.id)}
        mode={isUnwrapping ? WrappedGiftModes.UNWRAP : WrappedGiftModes.STATIC}
        onDone={requestCancel}
        className="size-[52px] shrink-0 rounded-[12px]"
      >
        <ReservedThumb myReservation={myReservation} />
      </WrappedGift>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Link
          href={buildReservationPath(myReservation.reservation.id)}
          className="w-fit max-w-full truncate rounded-sm text-[15px] leading-5 font-bold text-ink outline-none after:absolute after:inset-0 after:rounded-[18px] hover:underline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
        >
          {giftName}
        </Link>
        <ReservationMeta myReservation={myReservation} now={now} />
      </div>
      <div className="flex w-full items-center justify-end gap-2 *:relative *:z-10 lg:w-auto lg:shrink-0">
        <ShopLink myReservation={myReservation} />
        <Button
          variant="light"
          size="sm"
          className="bg-danger-soft text-danger shadow-none hover:bg-danger-soft hover:brightness-95 dark:hover:brightness-110"
          onClick={() => {
            if (isUnwrapping) return
            setIsConfirmOpen(true)
          }}
        >
          {t('my_reservations.row.cancel')} <span className="sr-only">{giftName}</span>
        </Button>
        <CancelSheet
          giftName={giftName}
          open={isConfirmOpen}
          onOpenChange={setIsConfirmOpen}
          isPending={false}
          onConfirm={confirmCancel}
        />
      </div>
    </div>
  )
}

interface ReservedThumbProps {
  myReservation: MyReservation
}

function ReservedThumb({ myReservation }: ReservedThumbProps): React.JSX.Element {
  const { image, categories } = myReservation.listItem
  if (image === null) {
    const categorySlugs = categories.map(({ slug }) => slug)
    return <Thumb kind="drawing" size={ThumbSizes.ROW} {...getGiftThumbStyle(categorySlugs)} />
  }
  return <Thumb kind="photo" size={ThumbSizes.ROW} src={image.urls.sm} alt={DECORATIVE_ALT} />
}

interface ReservationMetaProps {
  myReservation: MyReservation
  now: number
}

function ReservationMeta({ myReservation, now }: ReservationMetaProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const formatTimeAgo = useFormatTimeAgo()
  const timeAgo = getTimeAgo(myReservation.reservation.createdAt, now)
  const reserved =
    timeAgo === null
      ? t('my_reservations.row.reserved_just_now')
      : t('my_reservations.row.reserved_ago', { ago: formatTimeAgo(timeAgo) })
  const price = getCheapestSourcePrice(myReservation.listItem.sources)
  return (
    <p className="font-mono text-xs text-muted-foreground">
      {price === null
        ? reserved
        : t('my_reservations.row.meta', {
            price: formatPrice(price.amount, price.currency),
            reserved,
          })}
    </p>
  )
}

interface ShopLinkProps {
  myReservation: MyReservation
}

function ShopLink({ myReservation }: ShopLinkProps): React.JSX.Element | null {
  const t = useTranslate()
  const shopUrl = getSourcesShopUrl(myReservation.listItem.sources)
  if (shopUrl === null) return null
  const giftName = myReservation.listItem.name
  return (
    <Button variant="ghost" size="sm" asChild>
      <a href={shopUrl} target={NEW_TAB_TARGET} rel={SHOP_LINK_REL}>
        {t('public_list.item.shop')} <ExternalIcon />
        <span className="sr-only">{t('my_reservations.row.shop_details', { gift: giftName })}</span>
      </a>
    </Button>
  )
}
