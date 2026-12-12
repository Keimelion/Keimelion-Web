'use client'

import { useMutation, useMutationState, useQueryClient } from '@tanstack/react-query'
import type { InfiniteData, Mutation } from '@tanstack/react-query'
import type { UsersListReservationsResponseParsed } from '@keimelion/sdk/schemas'
import { useMemo } from 'react'
import { cancelReservation } from '@/data-access/reservations/reservations.api'
import { buildReservationQueryKey } from '@/features/manage-reservation/hooks/use-reservation'
import {
  isReservationGone,
  resolveCancelErrorMessageId,
} from '@/features/manage-reservation/manage-reservation-errors'
import { runWithFreshSession } from '@/features/manage-reservation/manage-reservation-session'
import { MY_RESERVATIONS_LIST_QUERY_KEY } from '@/features/my-reservations/hooks/use-my-reservations'
import type { MyReservation } from '@/features/my-reservations/my-reservations'
import { buildPublicListQueryKey } from '@/features/public-list/hooks/use-public-list'
import { MY_RESERVATIONS_QUERY_KEY } from '@/features/reserve/hooks/use-my-reserved-items'
import { forgetDeviceReservation } from '@/lib/device-reservations'
import { translate } from '@/lib/i18n/translate'
import { notifyError, notifySuccess } from '@/lib/notify'

const CANCEL_MY_RESERVATION_MUTATION_KEY = [...MY_RESERVATIONS_QUERY_KEY, 'cancel'] as const
const NO_RESERVATION_TOKEN = null

export interface CancelMyReservation {
  cancel: (reservation: MyReservation) => void
  cancellingIds: ReadonlySet<string>
}

export function useCancelMyReservation(): CancelMyReservation {
  const queryClient = useQueryClient()
  const cancellingIdList = useMutationState({
    filters: { mutationKey: CANCEL_MY_RESERVATION_MUTATION_KEY, status: 'pending' },
    select: readReservationId,
  })
  const cancellingIds = useMemo(() => new Set(cancellingIdList), [cancellingIdList])

  const refreshReservations = async ({ reservation, list }: MyReservation): Promise<void> => {
    forgetDeviceReservation(reservation.id)
    queryClient.removeQueries({ queryKey: buildReservationQueryKey(reservation.id) })
    queryClient.setQueryData<InfiniteData<UsersListReservationsResponseParsed>>(
      MY_RESERVATIONS_LIST_QUERY_KEY,
      (data) => removeReservation(data, reservation.id),
    )
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: MY_RESERVATIONS_QUERY_KEY }),
      queryClient.invalidateQueries({
        queryKey: buildPublicListQueryKey(list.slug),
        refetchType: 'none',
      }),
    ])
  }

  const finishCancel = async (myReservation: MyReservation): Promise<void> => {
    notifySuccess({
      title: translate('my_reservations.cancel.done', { gift: myReservation.listItem.name }),
    })
    await refreshReservations(myReservation)
  }

  const mutation = useMutation({
    mutationKey: CANCEL_MY_RESERVATION_MUTATION_KEY,
    networkMode: 'always',
    meta: { silent: true },
    mutationFn: (myReservation: MyReservation) =>
      runWithFreshSession(NO_RESERVATION_TOKEN, () =>
        cancelReservation(myReservation.reservation.id, NO_RESERVATION_TOKEN),
      ),
    onSuccess: (_result, myReservation) => finishCancel(myReservation),
    onError: async (error, myReservation) => {
      if (isReservationGone(error)) {
        await finishCancel(myReservation)
        return
      }
      notifyError({
        title: translate('my_reservations.cancel.failed', { gift: myReservation.listItem.name }),
        description: translate(resolveCancelErrorMessageId(error)),
      })
    },
  })

  return {
    cancel: (myReservation) => {
      const reservationId = myReservation.reservation.id
      const pendingCancelCount = queryClient.isMutating({
        mutationKey: CANCEL_MY_RESERVATION_MUTATION_KEY,
        predicate: (pendingMutation) => readReservationId(pendingMutation) === reservationId,
      })
      if (pendingCancelCount > 0) return
      mutation.mutate(myReservation)
    },
    cancellingIds,
  }
}

function removeReservation(
  data: InfiniteData<UsersListReservationsResponseParsed> | undefined,
  reservationId: string,
): InfiniteData<UsersListReservationsResponseParsed> | undefined {
  if (data === undefined) return data
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items.filter(({ reservation }) => reservation.id !== reservationId),
    })),
  }
}

function readReservationId(mutation: Mutation<unknown, unknown>): string {
  return (mutation.state.variables as MyReservation).reservation.id
}
