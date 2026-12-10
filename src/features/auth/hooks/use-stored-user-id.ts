'use client'

import { useSyncExternalStore } from 'react'
import { getStoredUser } from '@/data-access/_shared/auth-storage'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export function useStoredUserId(): string | null {
  return useSyncExternalStore(subscribeToStorage, readStoredUserId, readServerUserId)
}

function readStoredUserId(): string | null {
  return getStoredUser()?.id ?? null
}

function readServerUserId(): null {
  return null
}
