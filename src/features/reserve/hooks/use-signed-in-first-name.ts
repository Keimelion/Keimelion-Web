'use client'

import { useSyncExternalStore } from 'react'
import { getStoredUser } from '@/data-access/_shared/auth-storage'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export function useSignedInFirstName(): string | null {
  return useSyncExternalStore(subscribeToStorage, readStoredFirstName, readServerFirstName)
}

function readStoredFirstName(): string | null {
  return getStoredUser()?.username ?? null
}

function readServerFirstName(): null {
  return null
}
