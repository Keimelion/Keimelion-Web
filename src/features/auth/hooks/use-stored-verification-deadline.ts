'use client'

import { useSyncExternalStore } from 'react'
import { getStoredUser } from '@/data-access/_shared/auth-storage'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export function useStoredVerificationDeadline(): number | null {
  return useSyncExternalStore(subscribeToStorage, readStoredDeadline, readServerDeadline)
}

function readStoredDeadline(): number | null {
  return getStoredUser()?.emailVerificationDeadlineAt?.getTime() ?? null
}

function readServerDeadline(): null {
  return null
}
