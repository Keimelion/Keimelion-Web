'use client'

import { useMemo } from 'react'
import { useDeviceReservations } from '@/features/public-list/hooks/use-device-reservations'
import { useMyReservedItemIds } from '@/features/reserve/hooks/use-my-reserved-item-ids'

export function useReservedByMeIds(listSlug: string, isSignedIn: boolean): ReadonlySet<string> {
  const deviceReservations = useDeviceReservations()
  const myReservedItemIds = useMyReservedItemIds(listSlug, isSignedIn)
  return useMemo(
    () => new Set([...deviceReservations.keys(), ...myReservedItemIds]),
    [deviceReservations, myReservedItemIds],
  )
}
