'use client'

import { useEffect, useRef, useState } from 'react'
import { getSessionState, SessionStates } from '@/data-access/_shared/auth-storage'
import {
  isReservationId,
  parseReservationToken,
} from '@/features/manage-reservation/manage-reservation.input-schemas'
import { findDeviceReservation } from '@/lib/device-reservations'
import { takeUrlFragment } from '@/lib/url-fragment'

const SESSION_CREDENTIAL = null

export type ReservationCredential = string | typeof SESSION_CREDENTIAL

export interface ReservationAccess {
  credentials: readonly ReservationCredential[]
  deviceToken: string | null
  knownListSlug: string | null
  canLogIn: boolean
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
    return { credentials: [], deviceToken: null, knownListSlug: null, canLogIn: false }
  }
  const deviceReservation = findDeviceReservation(reservationId)
  const deviceToken = deviceReservation?.token ?? null
  const isSignedIn = getSessionState() === SessionStates.ACTIVE
  return {
    credentials: listCredentials(parseReservationToken(urlFragment), deviceToken, isSignedIn),
    deviceToken,
    knownListSlug: deviceReservation?.listSlug ?? null,
    canLogIn: !isSignedIn,
  }
}

function listCredentials(
  linkToken: string | null,
  deviceToken: string | null,
  isSignedIn: boolean,
): ReservationCredential[] {
  const tokens = [linkToken, deviceToken].filter((token) => token !== null)
  const uniqueTokens = [...new Set(tokens)]
  return isSignedIn ? [...uniqueTokens, SESSION_CREDENTIAL] : uniqueTokens
}
