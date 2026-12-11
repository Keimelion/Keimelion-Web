'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { QueryClient, UseMutationResult } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import type {
  ReservationsCreateRequestInput,
  ReservationsCreateResponseParsed,
} from '@keimelion/sdk/schemas'
import { createReservation } from '@/data-access/reservations/reservations.api'
import { rememberMyReservation } from '@/features/reserve/hooks/use-my-reserved-items'
import { ReserveErrorKinds, resolveReserveError } from '@/features/reserve/reserve-errors'
import { saveDeviceReservation } from '@/lib/device-reservations'

export type ReserveGiftMutation = UseMutationResult<
  ReservationsCreateResponseParsed,
  Error,
  ReservationsCreateRequestInput
>

interface ReserveGiftInput {
  listSlug: string
  onReserved: (listItemId: string) => void
}

export function useReserveGift({ listSlug, onReserved }: ReserveGiftInput): ReserveGiftMutation {
  const router = useRouter()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ReservationsCreateRequestInput) => createReservation(input),
    meta: { silent: true },
    onSuccess: (response) => {
      rememberReservation({ queryClient, listSlug, response })
      onReserved(response.reservation.listItemId)
      router.refresh()
    },
    onError: (error) => {
      if (isListOutdated(error)) router.refresh()
    },
  })
}

interface RememberReservationInput {
  queryClient: QueryClient
  listSlug: string
  response: ReservationsCreateResponseParsed
}

function rememberReservation({
  queryClient,
  listSlug,
  response: { reservation, token },
}: RememberReservationInput): void {
  if (token === undefined) {
    rememberMyReservation({
      queryClient,
      listSlug,
      listItemId: reservation.listItemId,
      reservationId: reservation.id,
    })
    return
  }
  saveDeviceReservation({
    reservationId: reservation.id,
    listSlug,
    listItemId: reservation.listItemId,
    token,
  })
}

function isListOutdated(error: Error): boolean {
  const reserveError = resolveReserveError(error)
  if (reserveError.kind === ReserveErrorKinds.CONFLICT) return true
  return reserveError.kind === ReserveErrorKinds.ROOT && reserveError.isListOutdated
}
