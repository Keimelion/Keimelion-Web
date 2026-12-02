import { z } from 'zod'

export const DEVICE_RESERVATIONS_KEY = 'keimelion_reservations'

const deviceReservationSchema = z.object({
  reservationId: z.string().min(1),
  listItemId: z.string().min(1),
  token: z.string().min(1),
})

export type DeviceReservation = z.infer<typeof deviceReservationSchema>

export function readStoredDeviceReservations(): string | null {
  try {
    return localStorage.getItem(DEVICE_RESERVATIONS_KEY)
  } catch {
    return null
  }
}

export function parseDeviceReservations(storedReservations: string | null): DeviceReservation[] {
  if (storedReservations === null) return []
  const entries = parseJsonArray(storedReservations)
  return entries.flatMap((entry) => {
    const parsed = deviceReservationSchema.safeParse(entry)
    return parsed.success ? [parsed.data] : []
  })
}

function parseJsonArray(serialized: string): unknown[] {
  try {
    const parsed: unknown = JSON.parse(serialized)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}
