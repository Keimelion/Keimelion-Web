'use client'

import { useMemo } from 'react'
import { useDeviceReservations } from '@/features/public-list/hooks/use-device-reservations'
import type { GiftReservation } from '@/features/public-list/public-list'
import { useMyReservedItems } from '@/features/reserve/hooks/use-my-reserved-items'

export function useMyGiftReservations(
  listSlug: string,
  isSignedIn: boolean,
): ReadonlyMap<string, GiftReservation> {
  const deviceReservations = useDeviceReservations()
  const myReservedItems = useMyReservedItems(listSlug, isSignedIn)
  return useMemo(() => {
    const reservations = new Map<string, GiftReservation>()
    myReservedItems.forEach(({ listItemId, reservationId }) => {
      reservations.set(listItemId, { reservationId, token: null })
    })
    deviceReservations.forEach(({ reservationId, token }, listItemId) => {
      reservations.set(listItemId, { reservationId, token })
    })
    return reservations
  }, [deviceReservations, myReservedItems])
}
