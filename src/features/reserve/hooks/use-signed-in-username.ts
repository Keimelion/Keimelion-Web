'use client'

import { useSyncExternalStore } from 'react'
import { getStoredUser } from '@/data-access/_shared/auth-storage'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export function useSignedInUsername(): string | null {
  return useSyncExternalStore(subscribeToStorage, readStoredUsername, readServerUsername)
}

function readStoredUsername(): string | null {
  return getStoredUser()?.username ?? null
}

function readServerUsername(): null {
  return null
}
