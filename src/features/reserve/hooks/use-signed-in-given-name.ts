'use client'

import { useSyncExternalStore } from 'react'
import { getStoredUser } from '@/data-access/_shared/auth-storage'
import { getUserGivenName } from '@/features/account/user-identity'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export function useSignedInGivenName(): string | null {
  return useSyncExternalStore(subscribeToStorage, readStoredGivenName, readServerGivenName)
}

function readStoredGivenName(): string | null {
  const user = getStoredUser()
  if (user === null) return null
  return getUserGivenName(user)
}

function readServerGivenName(): null {
  return null
}
