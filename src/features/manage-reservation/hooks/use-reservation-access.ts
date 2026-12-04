'use client'

import { useEffect, useRef, useState } from 'react'
import { getSessionState, SessionStates } from '@/data-access/_shared/auth-storage'
import {
  isReservationId,
  parseReservationToken,
} from '@/features/manage-reservation/manage-reservation.input-schemas'
import { findDeviceReservation } from '@/lib/device-reservations'
import { takeUrlFragment } from '@/lib/url-fragment'

export const ReservationAccessKinds = {
  TOKEN: 'token',
  SESSION: 'session',
  NONE: 'none',
} as const

type ReservationAccessKind = (typeof ReservationAccessKinds)[keyof typeof ReservationAccessKinds]

export interface ReservationAccess {
  kind: ReservationAccessKind
  token: string | null
  knownListSlug: string | null
}

export function useReservationAccess(reservationId: string): ReservationAccess | null {
  const urlFragmentRef = useRef<string | null>(null)
  const [access, setAccess] = useState<ReservationAccess | null>(null)

  useEffect(() => {
    urlFragmentRef.current ??= takeUrlFragment()
    setAccess(resolveReservationAccess(reservationId, urlFragmentRef.current))
  }, [reservationId])

  return access
}

function resolveReservationAccess(reservationId: string, urlFragment: string): ReservationAccess {
  if (!isReservationId(reservationId)) {
    return { kind: ReservationAccessKinds.NONE, token: null, knownListSlug: null }
  }
  const deviceReservation = findDeviceReservation(reservationId)
  const token = parseReservationToken(urlFragment) ?? deviceReservation?.token ?? null
  const knownListSlug = deviceReservation?.listSlug ?? null
  if (token !== null) return { kind: ReservationAccessKinds.TOKEN, token, knownListSlug }
  if (getSessionState() === SessionStates.ACTIVE) {
    return { kind: ReservationAccessKinds.SESSION, token: null, knownListSlug }
  }
  return { kind: ReservationAccessKinds.NONE, token: null, knownListSlug }
}
