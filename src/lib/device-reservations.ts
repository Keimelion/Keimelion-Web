import { z } from 'zod'
import { notifyStorageSubscribers } from '@/lib/subscribe-to-storage'

export const DEVICE_RESERVATIONS_KEY = 'keimelion_reservations'

const storedReservationSchema = z.object({
  listSlug: z.string().min(1),
  listItemId: z.string().min(1),
  token: z.string().min(1),
})

type StoredReservation = z.infer<typeof storedReservationSchema>

export interface DeviceReservation extends StoredReservation {
  reservationId: string
}

export function readStoredDeviceReservations(): string | null {
  try {
    return localStorage.getItem(DEVICE_RESERVATIONS_KEY)
  } catch {
    return null
  }
}

export function parseDeviceReservations(storedReservations: string | null): DeviceReservation[] {
  if (storedReservations === null) return []
  return Object.entries(parseJsonRecord(storedReservations)).flatMap(([reservationId, entry]) => {
    const parsed = storedReservationSchema.safeParse(entry)
    return parsed.success ? [{ reservationId, ...parsed.data }] : []
  })
}

export function findDeviceReservation(reservationId: string): DeviceReservation | null {
  return (
    parseDeviceReservations(readStoredDeviceReservations()).find(
      (reservation) => reservation.reservationId === reservationId,
    ) ?? null
  )
}

export function saveDeviceReservation(reservation: DeviceReservation): void {
  writeDeviceReservations([
    ...parseDeviceReservations(readStoredDeviceReservations()).filter(
      ({ reservationId }) => reservationId !== reservation.reservationId,
    ),
    reservation,
  ])
}

export function forgetDeviceReservation(reservationId: string): void {
  const reservations = parseDeviceReservations(readStoredDeviceReservations())
  const remaining = reservations.filter(
    (reservation) => reservation.reservationId !== reservationId,
  )
  if (remaining.length === reservations.length) return
  writeDeviceReservations(remaining)
}

function writeDeviceReservations(reservations: readonly DeviceReservation[]): void {
  const storedReservations = Object.fromEntries(
    reservations.map(({ reservationId, ...reservation }) => [reservationId, reservation]),
  )
  try {
    localStorage.setItem(DEVICE_RESERVATIONS_KEY, JSON.stringify(storedReservations))
  } catch {
    return
  }
  notifyStorageSubscribers()
}

function parseJsonRecord(serialized: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(serialized)
    return isPlainObject(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
