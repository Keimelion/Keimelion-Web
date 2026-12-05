'use client'

import { useSyncExternalStore } from 'react'
import { getStoredUser } from '@/data-access/_shared/auth-storage'
import type { StoredUser } from '@/data-access/_shared/auth-storage'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export interface FeedbackSender {
  userId: string
  email: string
  name: string | null
}

export function useFeedbackSender(): FeedbackSender | null {
  const storedUser = useSyncExternalStore(subscribeToStorage, getStoredUser, readNoServerUser)
  if (storedUser === null) return null
  return { userId: storedUser.id, email: storedUser.email, name: storedUser.username }
}

function readNoServerUser(): StoredUser | null {
  return null
}
