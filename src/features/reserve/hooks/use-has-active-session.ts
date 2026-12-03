'use client'

import { useSyncExternalStore } from 'react'
import { getSessionState, SessionStates } from '@/data-access/_shared/auth-storage'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export function useHasActiveSession(): boolean {
  return useSyncExternalStore(subscribeToStorage, readHasActiveSession, readServerHasActiveSession)
}

function readHasActiveSession(): boolean {
  return getSessionState() === SessionStates.ACTIVE
}

function readServerHasActiveSession(): boolean {
  return false
}
