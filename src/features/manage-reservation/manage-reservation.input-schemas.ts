import { reservationDetailSchema } from '@keimelion/sdk/schemas'
import { z } from 'zod'
import { readLinkToken } from '@/lib/url-fragment'

const reservationTokenSchema = z.string().trim().min(1)

export function parseReservationToken(urlFragment: string): string | null {
  const parsed = reservationTokenSchema.safeParse(readLinkToken(urlFragment))
  return parsed.success ? parsed.data : null
}

export function isReservationId(value: string): boolean {
  return reservationDetailSchema.shape.id.safeParse(value).success
}
