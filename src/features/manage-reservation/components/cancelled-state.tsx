'use client'

import type { ReservationDetailParsed } from '@keimelion/sdk/schemas'
import Link from 'next/link'
import { WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { Button } from '@/components/ui/button'
import { ReservationOutcome } from '@/features/manage-reservation/components/reservation-outcome'
import { ReservedGiftArt } from '@/features/manage-reservation/components/reserved-gift-art'
import type { ReservedGiftContext } from '@/features/manage-reservation/hooks/use-reserved-gift-context'
import { getGiftName, getOwnerName } from '@/features/manage-reservation/manage-reservation'
import { buildPublicListPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface CancelledStateProps {
  reservation: ReservationDetailParsed
  context: ReservedGiftContext
  shouldTakeFocus: boolean
}

export function CancelledState({
  reservation,
  context,
  shouldTakeFocus,
}: CancelledStateProps): React.JSX.Element {
  const t = useTranslate()
  const ownerName = getOwnerName(reservation)
  const gift = getGiftName(reservation, context)
  return (
    <ReservationOutcome
      art={
        <ReservedGiftArt
          reservation={reservation}
          context={context}
          mode={WrappedGiftModes.UNWRAP}
        />
      }
      kicker={t('manage_reservation.cancelled.kicker')}
      title={t('manage_reservation.cancelled.title')}
      description={
        ownerName === null
          ? t('manage_reservation.cancelled.description_no_owner', { gift })
          : t('manage_reservation.cancelled.description', { gift, owner: ownerName })
      }
      shouldTakeFocus={shouldTakeFocus}
    >
      <Button asChild className="w-full">
        <Link href={buildPublicListPath(reservation.list.slug)}>
          {t('manage_reservation.cancelled.back_to_list')}
        </Link>
      </Button>
    </ReservationOutcome>
  )
}
