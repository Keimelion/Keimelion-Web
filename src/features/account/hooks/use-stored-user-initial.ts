'use client'

import { useSyncExternalStore } from 'react'
import { getStoredUser } from '@/data-access/_shared/auth-storage'
import { getUserInitial } from '@/features/account/user-identity'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export function useStoredUserInitial(): string | null {
  return useSyncExternalStore(subscribeToStorage, readStoredUserInitial, readServerInitial)
}

function readStoredUserInitial(): string | null {
  const user = getStoredUser()
  if (user === null) return null
  return getUserInitial(user)
}

function readServerInitial(): null {
  return null
}
