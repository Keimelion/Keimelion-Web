'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ReservationDetailParsed } from '@keimelion/sdk/schemas'
import { fetchReservation } from '@/data-access/reservations/reservations.api'
import { ReservationAccessKinds } from '@/features/manage-reservation/hooks/use-reservation-access'
import type { ReservationAccess } from '@/features/manage-reservation/hooks/use-reservation-access'
import { isReservationGone } from '@/features/manage-reservation/manage-reservation-errors'
import { forgetDeviceReservation, saveDeviceReservation } from '@/lib/device-reservations'

const RESERVATIONS_QUERY_KEY = ['reservations'] as const

export function useReservation(
  reservationId: string,
  access: ReservationAccess | null,
): UseQueryResult<ReservationDetailParsed> {
  return useQuery({
    queryKey: [...RESERVATIONS_QUERY_KEY, reservationId, access?.kind ?? null],
    queryFn: () => loadReservation(reservationId, access?.token ?? null),
    enabled: access !== null && access.kind !== ReservationAccessKinds.NONE,
  })
}

async function loadReservation(
  reservationId: string,
  reservationToken: string | null,
): Promise<ReservationDetailParsed> {
  try {
    const reservation = await fetchReservation(reservationId, reservationToken)
    if (reservationToken !== null) rememberOnDevice(reservation, reservationToken)
    return reservation
  } catch (error) {
    if (isReservationGone(error)) forgetDeviceReservation(reservationId)
    throw error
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
