'use client'

import { useQueryClient } from '@tanstack/react-query'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useSyncExternalStore } from 'react'
import { getStoredUser } from '@/data-access/_shared/auth-storage'
import type { StoredUser } from '@/data-access/_shared/auth-storage'
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/hooks/use-current-user'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

export interface FeedbackSender {
  userId: string
  email: string
  name: string | null
}

export function useFeedbackSender(): FeedbackSender | null {
  const queryClient = useQueryClient()
  const storedUser = useSyncExternalStore(subscribeToStorage, getStoredUser, readNoServerUser)
  if (storedUser === null) return null
  const cachedUser = queryClient.getQueryData<UserDetailParsed>(CURRENT_USER_QUERY_KEY)
  return {
    userId: storedUser.id,
    email: storedUser.email,
    name: cachedUser?.firstName ?? storedUser.username,
  }
}

function readNoServerUser(): StoredUser | null {
  return null
}
