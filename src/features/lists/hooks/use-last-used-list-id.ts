'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { readLastUsedListId } from '@/features/lists/last-used-list'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export function useLastUsedListId(userId: string | null): string | null {
  const readForUser = useCallback(
    (): string | null => (userId === null ? null : readLastUsedListId(userId)),
    [userId],
  )
  return useSyncExternalStore(subscribeToStorage, readForUser, readServerLastUsedListId)
}

function readServerLastUsedListId(): null {
  return null
}
