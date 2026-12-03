'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import type {
  ReservationsCreateRequestInput,
  ReservationsCreateResponseParsed,
} from '@keimelion/sdk/schemas'
import { createReservation } from '@/data-access/reservations/reservations.api'
import { ReserveErrorKinds, resolveReserveError } from '@/features/reserve/reserve-errors'
import { saveDeviceReservation } from '@/lib/device-reservations'

export function useReserveGift(
  listSlug: string,
): UseMutationResult<ReservationsCreateResponseParsed, Error, ReservationsCreateRequestInput> {
  const router = useRouter()
  return useMutation({
    mutationFn: (input: ReservationsCreateRequestInput) => createReservation(input),
    meta: { silent: true },
    onSuccess: ({ reservation, token }) => {
      if (token !== undefined) {
        saveDeviceReservation({
          reservationId: reservation.id,
          listSlug,
          listItemId: reservation.listItemId,
          token,
        })
      }
      router.refresh()
    },
    onError: (error) => {
      if (isListOutdated(error)) router.refresh()
    },
  })
}

function isListOutdated(error: Error): boolean {
  const reserveError = resolveReserveError(error)
  if (reserveError.kind === ReserveErrorKinds.CONFLICT) return true
  return reserveError.kind === ReserveErrorKinds.ROOT && reserveError.isListOutdated
}
