'use client'

import { useMemo, useSyncExternalStore } from 'react'
import { parseDeviceReservations, readStoredDeviceReservations } from '@/lib/device-reservations'
import type { DeviceReservation } from '@/lib/device-reservations'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export function useDeviceReservations(): ReadonlyMap<string, DeviceReservation> {
  const storedReservations = useSyncExternalStore(
    subscribeToStorage,
    readStoredDeviceReservations,
    readNoServerReservations,
  )
  return useMemo(
    () =>
      new Map(
        parseDeviceReservations(storedReservations).map((reservation) => [
          reservation.listItemId,
          reservation,
        ]),
      ),
    [storedReservations],
  )
}

function readNoServerReservations(): null {
  return null
}
