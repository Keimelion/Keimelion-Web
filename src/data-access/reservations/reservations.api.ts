import type {
  ReservationsCreateRequestInput,
  ReservationsCreateResponseParsed,
} from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function createReservation(
  input: ReservationsCreateRequestInput,
): Promise<ReservationsCreateResponseParsed> {
  return apiClient.reservations.create(input)
}
