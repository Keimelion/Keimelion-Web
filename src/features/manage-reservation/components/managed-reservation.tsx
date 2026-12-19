'use client'

import type { ReservationDetailParsed } from '@keimelion/sdk/schemas'
import { useState } from 'react'
import { CancelSheet } from '@/features/manage-reservation/components/cancel-sheet'
import { CancelledState } from '@/features/manage-reservation/components/cancelled-state'
import { InvalidLink } from '@/features/manage-reservation/components/invalid-link'
import { ManageCard } from '@/features/manage-reservation/components/manage-card'
import type { LoadedReservation } from '@/features/manage-reservation/hooks/use-reservation'
import { useCancelReservation } from '@/features/manage-reservation/hooks/use-cancel-reservation'
import type { CancelReservation } from '@/features/manage-reservation/hooks/use-cancel-reservation'
import { useReservedGiftContext } from '@/features/manage-reservation/hooks/use-reserved-gift-context'
import type { ReservedGiftContext } from '@/features/manage-reservation/hooks/use-reserved-gift-context'
import { getGiftName } from '@/features/manage-reservation/manage-reservation'

interface ManagedReservationProps {
  loaded: LoadedReservation
  canLogIn: boolean
}

export function ManagedReservation({
  loaded,
  canLogIn,
}: ManagedReservationProps): React.JSX.Element {
  const { reservation, reservationToken } = loaded
  const context = useReservedGiftContext(reservation)
  const cancellation = useCancelReservation({
    reservationId: reservation.id,
    reservationToken,
    listSlug: reservation.list.slug,
  })
  if (cancellation.isCancelled || loaded.isCancelled) {
    return (
      <CancelledState
        reservation={reservation}
        context={context}
        shouldTakeFocus={cancellation.isCancelled}
      />
    )
  }
  if (cancellation.isGone) {
    return (
      <InvalidLink
        reservationId={reservation.id}
        listSlug={reservation.list.slug}
        canLogIn={canLogIn}
        shouldTakeFocus
      />
    )
  }
  return <ManageView reservation={reservation} context={context} cancellation={cancellation} />
}

interface ManageViewProps {
  reservation: ReservationDetailParsed
  context: ReservedGiftContext
  cancellation: CancelReservation
}

function ManageView({ reservation, context, cancellation }: ManageViewProps): React.JSX.Element {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  return (
    <>
      <ManageCard
        reservation={reservation}
        context={context}
        onCancel={() => {
          setIsConfirmOpen(true)
        }}
      />
      <CancelSheet
        giftName={getGiftName(reservation, context)}
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        isPending={cancellation.isPending}
        onConfirm={cancellation.cancel}
      />
    </>
  )
}
