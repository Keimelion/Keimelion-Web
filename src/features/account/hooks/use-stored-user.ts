'use client'

import { useSyncExternalStore } from 'react'
import { getStoredUser } from '@/data-access/_shared/auth-storage'
import type { StoredUser } from '@/data-access/_shared/auth-storage'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export function useStoredUser(): StoredUser | null {
  return useSyncExternalStore(subscribeToStorage, getStoredUser, readServerUser)
}

function readServerUser(): null {
  return null
}
