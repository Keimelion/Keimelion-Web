'use client'

import { useSyncExternalStore } from 'react'
import { getSessionState, SessionStates } from '@/data-access/_shared/auth-storage'
import type { SessionState } from '@/data-access/_shared/auth-storage'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export function useSessionState(): SessionState {
  return useSyncExternalStore(subscribeToStorage, getSessionState, readServerSessionState)
}

function readServerSessionState(): SessionState {
  return SessionStates.NONE
}
