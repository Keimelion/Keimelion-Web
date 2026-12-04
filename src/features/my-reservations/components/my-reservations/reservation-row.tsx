'use client'

import { useIsPresent } from 'motion/react'
import Link from 'next/link'
import { useCallback, useRef, useState } from 'react'
import { Thumb, ThumbSizes } from '@/components/shared/thumb'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { Button } from '@/components/ui/button'
import { MyReservationsLayouts } from '@/features/my-reservations/my-reservations'
import type {
  MyReservation,
  MyReservationsLayout,
} from '@/features/my-reservations/my-reservations'
import { getCategoryIcon } from '@/features/public-list/category-icon'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import { getCheapestPrice, getShopUrl } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { buildReservationPath } from '@/lib/app-paths'
import { getTimeAgo, useFormatTimeAgo } from '@/lib/i18n/use-format-time-ago'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getGiftPattern } from '@/lib/occasions/gift-pattern'
import { getItemPaper } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { NEW_TAB_TARGET, SHOP_LINK_REL } from '@/lib/shop-link'
import { cn } from '@/lib/utils'

const NO_CATEGORIES: readonly string[] = []

interface ReservationRowProps {
  myReservation: MyReservation
  listItem: PublicListItem | null
  paper: OccasionPaper
  now: number
  layout: MyReservationsLayout
  onCancel: (myReservation: MyReservation) => void
}

export function ReservationRow({
  myReservation,
  listItem,
  paper,
  now,
  layout,
  onCancel,
}: ReservationRowProps): React.JSX.Element {
  const t = useTranslate()
  const isPresent = useIsPresent()
  const [isUnwrapping, setIsUnwrapping] = useState(false)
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
  const giftName = myReservation.listItem.name
  const isSection = layout === MyReservationsLayouts.SECTION
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-[18px] py-2.5 pr-3 pl-2.5',
        isSection ? 'gap-3.5 bg-surface' : 'bg-raised',
      )}
    >
      <WrappedGift
        paper={paper}
        pattern={getGiftPattern(myReservation.listItem.id)}
        mode={isUnwrapping ? WrappedGiftModes.UNWRAP : WrappedGiftModes.STATIC}
        onDone={requestCancel}
        className="size-16 shrink-0 rounded-[14px]"
      >
        <ReservedThumb myReservation={myReservation} listItem={listItem} />
      </WrappedGift>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Link
          href={buildReservationPath(myReservation.reservation.id)}
          className="w-fit max-w-full truncate rounded-sm text-[15px] leading-5 font-bold text-ink outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {giftName}
        </Link>
        <ReservationMeta myReservation={myReservation} listItem={listItem} now={now} />
      </div>
      <div
        className={cn(
          'flex shrink-0 items-center',
          isSection ? 'gap-1' : 'flex-col items-end gap-1.5',
        )}
      >
        <ShopLink listItem={listItem} giftName={giftName} />
        <button
          type="button"
          disabled={isUnwrapping}
          onClick={() => {
            hasRequestedCancelRef.current = false
            setIsUnwrapping(true)
          }}
          className={cn(
            'touch-target cursor-pointer rounded-pill px-1.5 font-bold text-danger transition-press outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50',
            isSection ? 'text-sm' : 'text-[13px]',
          )}
        >
          {t('my_reservations.row.cancel')}{' '}
          <span className="sr-only">
            {t('my_reservations.row.cancel_details', { gift: giftName })}
          </span>
        </button>
      </div>
    </div>
  )
}

interface ReservedThumbProps {
  myReservation: MyReservation
  listItem: PublicListItem | null
}

function ReservedThumb({ myReservation, listItem }: ReservedThumbProps): React.JSX.Element {
  if (listItem !== null) return <ItemThumb listItem={listItem} size={ThumbSizes.MD} />
  const { id, name, image } = myReservation.listItem
  if (image === null) {
    return (
      <Thumb
        kind="drawing"
        size={ThumbSizes.MD}
        paper={getItemPaper(id)}
        icon={getCategoryIcon(NO_CATEGORIES)}
      />
    )
  }
  return <Thumb kind="photo" size={ThumbSizes.MD} src={image.urls.sm} alt={name} />
}

interface ReservationMetaProps {
  myReservation: MyReservation
  listItem: PublicListItem | null
  now: number
}

function ReservationMeta({
  myReservation,
  listItem,
  now,
}: ReservationMetaProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const formatTimeAgo = useFormatTimeAgo()
  const timeAgo = getTimeAgo(myReservation.reservation.createdAt, now)
  const reserved =
    timeAgo === null
      ? t('my_reservations.row.reserved_just_now')
      : t('my_reservations.row.reserved_ago', { ago: formatTimeAgo(timeAgo) })
  const price = listItem === null ? null : getCheapestPrice(listItem)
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
  listItem: PublicListItem | null
  giftName: string
}

function ShopLink({ listItem, giftName }: ShopLinkProps): React.JSX.Element | null {
  const t = useTranslate()
  const shopUrl = listItem === null ? null : getShopUrl(listItem)
  if (shopUrl === null) return null
  return (
    <Button variant="light" size="sm" asChild>
      <a href={shopUrl} target={NEW_TAB_TARGET} rel={SHOP_LINK_REL}>
        {t('public_list.item.shop')}{' '}
        <span className="sr-only">{t('my_reservations.row.shop_details', { gift: giftName })}</span>
      </a>
    </Button>
  )
}
