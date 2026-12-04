'use client'

import type { ReservationDetailParsed } from '@keimelion/sdk/schemas'
import Link from 'next/link'
import { Callout, CalloutTones } from '@/components/shared/callout'
import { WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { ReservedGiftContext } from '@/features/manage-reservation/hooks/use-reserved-gift-context'
import { getGiftName, getOwnerName } from '@/features/manage-reservation/manage-reservation'
import { ReservedGiftArt } from '@/features/manage-reservation/components/reserved-gift-art'
import { ReservedListCard } from '@/features/manage-reservation/components/reserved-list-card'
import { getCheapestPrice } from '@/features/public-list/public-list'
import { ShopButton } from '@/features/reserve/components/shop-button'
import { buildPublicListPath } from '@/lib/app-paths'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ManageCardProps {
  reservation: ReservationDetailParsed
  context: ReservedGiftContext
  onCancel: () => void
}

export function ManageCard({ reservation, context, onCancel }: ManageCardProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <article className="flex flex-col items-center gap-4 text-center">
      <GiftHeading reservation={reservation} context={context} />
      <ReservedListCard listTitle={reservation.list.title} context={context} />
      <ManageActions reservation={reservation} context={context} />
      <PlansChanged
        ownerName={getOwnerName(reservation)}
        giftName={getGiftName(reservation, context)}
        onCancel={onCancel}
      />
      <p className="text-xs leading-[17px] text-muted-foreground">
        {t('manage_reservation.card.private_note')}
      </p>
    </article>
  )
}

interface GiftMetaProps {
  reservation: ReservationDetailParsed
  context: ReservedGiftContext
}

function GiftHeading({ reservation, context }: GiftMetaProps): React.JSX.Element {
  const t = useTranslate()
  const ownerName = getOwnerName(reservation)
  return (
    <>
      <p className="font-hand text-[26px] leading-7 font-semibold text-hand">
        {ownerName === null
          ? t('manage_reservation.card.kicker')
          : t('manage_reservation.card.kicker_named', { owner: ownerName })}
      </p>
      <ReservedGiftArt reservation={reservation} context={context} mode={WrappedGiftModes.STATIC} />
      <div className="flex min-w-0 flex-col gap-1.5">
        <h1 className="text-[26px] leading-[30px] wrap-anywhere">
          {getGiftName(reservation, context)}
        </h1>
        <GiftMeta reservation={reservation} context={context} />
      </div>
    </>
  )
}

function GiftMeta({ reservation, context }: GiftMetaProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = context.listItem === null ? null : getCheapestPrice(context.listItem)
  const parts = [
    price === null
      ? null
      : t('public_list.item.from_price', { price: formatPrice(price.amount, price.currency) }),
    reservation.reserverName === null
      ? null
      : t('manage_reservation.card.reserved_by', { name: reservation.reserverName }),
    t('manage_reservation.card.quantity', { count: reservation.quantityBooked }),
  ].filter((part) => part !== null)
  return (
    <p className="font-mono text-[13px] text-muted-foreground wrap-anywhere">
      {parts.map((part, position) => (
        <span key={position}>
          {position === 0 ? null : <span aria-hidden="true">{t('common.separator')}</span>}
          {part}
        </span>
      ))}
    </p>
  )
}

function ManageActions({ reservation, context }: GiftMetaProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex w-full flex-col gap-2.5">
      {context.isLoading ? <Skeleton className="h-12 w-full rounded-pill" /> : null}
      {context.listItem === null ? null : <ShopButton listItem={context.listItem} />}
      <Button asChild variant="ghost" className="w-full">
        <Link href={buildPublicListPath(reservation.list.slug)}>
          {t('manage_reservation.card.see_list')}
        </Link>
      </Button>
    </div>
  )
}

interface PlansChangedProps {
  ownerName: string | null
  giftName: string
  onCancel: () => void
}

function PlansChanged({ ownerName, giftName, onCancel }: PlansChangedProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="w-full text-left">
      <Callout
        tone={CalloutTones.INFO}
        title={t('manage_reservation.card.plans_changed_title')}
        kicker={null}
        icon={null}
        onDismiss={null}
        action={
          <button
            type="button"
            onClick={onCancel}
            className="touch-target w-fit rounded-sm text-sm font-bold text-danger outline-none transition-press hover:text-danger-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {t('manage_reservation.card.cancel')}
          </button>
        }
      >
        {ownerName === null
          ? t('manage_reservation.card.plans_changed_description_no_owner', { gift: giftName })
          : t('manage_reservation.card.plans_changed_description', {
              gift: giftName,
              owner: ownerName,
            })}
      </Callout>
    </div>
  )
}
