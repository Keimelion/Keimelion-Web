'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'
import { cancelReservation } from '@/data-access/reservations/reservations.api'
import { buildReservationQueryKey } from '@/features/manage-reservation/hooks/use-reservation'
import type { LoadedReservation } from '@/features/manage-reservation/hooks/use-reservation'
import {
  isReservationGone,
  resolveCancelErrorMessageId,
} from '@/features/manage-reservation/manage-reservation-errors'
import { runWithFreshSession } from '@/features/manage-reservation/manage-reservation-session'
import { buildPublicListQueryKey } from '@/features/public-list/hooks/use-public-list'
import { MY_RESERVATIONS_QUERY_KEY } from '@/features/reserve/hooks/use-my-reserved-items'
import { forgetDeviceReservation } from '@/lib/device-reservations'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

interface CancelReservationInput {
  reservationId: string
  reservationToken: string | null
  listSlug: string
  onSettledAway?: () => void
}

export interface CancelReservation {
  cancel: () => void
  isPending: boolean
  isCancelled: boolean
  isGone: boolean
}

export function useCancelReservation({
  reservationId,
  reservationToken,
  listSlug,
  onSettledAway,
}: CancelReservationInput): CancelReservation {
  const queryClient = useQueryClient()
  const isRequestedRef = useRef(false)
  const mutation = useMutation({
    mutationFn: () =>
      runWithFreshSession(reservationToken, () =>
        cancelReservation(reservationId, reservationToken),
      ),
    meta: { silent: true },
    onSuccess: () => {
      forgetDeviceReservation(reservationId)
      queryClient.setQueryData<LoadedReservation>(
        buildReservationQueryKey(reservationId),
        (loaded) => (loaded === undefined ? undefined : { ...loaded, isCancelled: true }),
      )
      void queryClient.invalidateQueries({ queryKey: buildPublicListQueryKey(listSlug) })
      void queryClient.invalidateQueries({ queryKey: MY_RESERVATIONS_QUERY_KEY })
      onSettledAway?.()
    },
    onError: (error) => {
      isRequestedRef.current = false
      if (isReservationGone(error)) {
        forgetDeviceReservation(reservationId)
        void queryClient.invalidateQueries({ queryKey: MY_RESERVATIONS_QUERY_KEY })
        onSettledAway?.()
        return
      }
      notifyError({ title: translate(resolveCancelErrorMessageId(error)) })
    },
  })
  return {
    cancel: () => {
      if (isRequestedRef.current) return
      isRequestedRef.current = true
      mutation.mutate()
    },
    isPending: mutation.isPending,
    isCancelled: mutation.isSuccess,
    isGone: mutation.error !== null && isReservationGone(mutation.error),
  }
}
