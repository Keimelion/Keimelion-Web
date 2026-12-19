import type { ReservationAccessOptions } from '@keimelion/sdk/client'
import type {
  ReservationDetailParsed,
  ReservationsCreateRequestInput,
  ReservationsCreateResponseParsed,
} from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function createReservation(
  input: ReservationsCreateRequestInput,
): Promise<ReservationsCreateResponseParsed> {
  return apiClient.reservations.create(input)
}

export async function fetchReservation(
  reservationId: string,
  reservationToken: string | null,
): Promise<ReservationDetailParsed> {
  const { reservation } = await apiClient.reservations.get(
    reservationId,
    buildAccessOptions(reservationToken),
  )
  return reservation
}

export async function cancelReservation(
  reservationId: string,
  reservationToken: string | null,
): Promise<void> {
  await apiClient.reservations.delete(reservationId, buildAccessOptions(reservationToken))
}

function buildAccessOptions(reservationToken: string | null): ReservationAccessOptions {
  return reservationToken === null ? {} : { reservationToken }
}
