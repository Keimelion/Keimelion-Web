'use client'

import { useRouter } from 'next/navigation'
import { CancelSheet } from '@/features/manage-reservation/components/cancel-sheet'
import { useCancelReservation } from '@/features/manage-reservation/hooks/use-cancel-reservation'
import type { GiftReservation, PublicListItem } from '@/features/public-list/public-list'

interface CancelGiftSheetProps {
  listItem: PublicListItem
  reservation: GiftReservation
  listSlug: string
  onClose: () => void
}

export function CancelGiftSheet({
  listItem,
  reservation,
  listSlug,
  onClose,
}: CancelGiftSheetProps): React.JSX.Element {
  const router = useRouter()
  const { cancel, isPending } = useCancelReservation({
    reservationId: reservation.reservationId,
    reservationToken: reservation.token,
    listSlug,
    onSettledAway: () => {
      onClose()
      router.refresh()
    },
  })
  return (
    <CancelSheet
      giftName={listItem.name}
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      isPending={isPending}
      onConfirm={cancel}
    />
  )
}
