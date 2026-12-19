'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ReservationDetailParsed } from '@keimelion/sdk/schemas'
import { fetchReservation } from '@/data-access/reservations/reservations.api'
import type {
  ReservationAccess,
  ReservationCredential,
} from '@/features/manage-reservation/hooks/use-reservation-access'
import { isReservationGone } from '@/features/manage-reservation/manage-reservation-errors'
import { runWithFreshSession } from '@/features/manage-reservation/manage-reservation-session'
import { forgetDeviceReservation, saveDeviceReservation } from '@/lib/device-reservations'

const RESERVATIONS_QUERY_KEY = ['reservations'] as const

export interface LoadedReservation {
  reservation: ReservationDetailParsed
  reservationToken: string | null
  isCancelled: boolean
}

export function buildReservationQueryKey(reservationId: string): readonly string[] {
  return [...RESERVATIONS_QUERY_KEY, reservationId]
}

export function useReservation(
  reservationId: string,
  access: ReservationAccess | null,
): UseQueryResult<LoadedReservation> {
  return useQuery({
    queryKey: buildReservationQueryKey(reservationId),
    queryFn: () =>
      loadReservation(reservationId, access?.credentials ?? [], access?.deviceToken ?? null),
    enabled: (query) =>
      access !== null && access.credentials.length > 0 && query.state.data?.isCancelled !== true,
  })
}

async function loadReservation(
  reservationId: string,
  credentials: readonly ReservationCredential[],
  deviceToken: string | null,
): Promise<LoadedReservation> {
  const [reservationToken = null, ...fallbackCredentials] = credentials
  try {
    const reservation = await runWithFreshSession(reservationToken, () =>
      fetchReservation(reservationId, reservationToken),
    )
    if (reservationToken !== null) rememberOnDevice(reservation, reservationToken)
    return { reservation, reservationToken, isCancelled: false }
  } catch (error) {
    if (!isReservationGone(error)) throw error
    if (reservationToken !== null && reservationToken === deviceToken) {
      forgetDeviceReservation(reservationId)
    }
    if (fallbackCredentials.length === 0) throw error
    return loadReservation(reservationId, fallbackCredentials, deviceToken)
  }
}

function rememberOnDevice(reservation: ReservationDetailParsed, token: string): void {
  saveDeviceReservation({
    reservationId: reservation.id,
    listSlug: reservation.list.slug,
    listItemId: reservation.listItem.id,
    token,
  })
}
