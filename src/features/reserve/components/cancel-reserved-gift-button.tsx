'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useCancelReservation } from '@/features/manage-reservation/hooks/use-cancel-reservation'
import type { ReserveConfirmation } from '@/features/reserve/hooks/use-reserve-flow'
import { useTranslate } from '@/lib/i18n/use-translate'

interface CancelReservedGiftButtonProps {
  listSlug: string
  confirmation: ReserveConfirmation
  onCancelled: () => void
}

export function CancelReservedGiftButton({
  listSlug,
  confirmation,
  onCancelled,
}: CancelReservedGiftButtonProps): React.JSX.Element {
  const t = useTranslate()
  const router = useRouter()
  const { cancel, isPending } = useCancelReservation({
    reservationId: confirmation.reservationId,
    reservationToken: confirmation.reservationToken,
    listSlug,
    onSettledAway: () => {
      onCancelled()
      router.refresh()
    },
  })
  return (
    <Button
      variant="ghost"
      className="w-full text-danger shadow-[inset_0_0_0_1.5px_var(--rule)]"
      isLoading={isPending}
      onClick={cancel}
    >
      {t('manage_reservation.card.cancel')}
    </Button>
  )
}
