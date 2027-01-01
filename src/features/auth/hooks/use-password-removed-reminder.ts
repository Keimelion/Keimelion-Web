'use client'

import { useSyncExternalStore } from 'react'
import { useStoredUserId } from '@/features/auth/hooks/use-stored-user-id'
import { forgetPasswordRemoved, hasPasswordRemovedReminder } from '@/lib/password-removed-reminder'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

interface PasswordRemovedReminder {
  isShown: boolean
  dismiss: () => void
}

export function usePasswordRemovedReminder(): PasswordRemovedReminder {
  const userId = useStoredUserId()
  const isShown = useSyncExternalStore(
    subscribeToStorage,
    () => userId !== null && hasPasswordRemovedReminder(userId),
    isShownOnServer,
  )
  return {
    isShown,
    dismiss: () => {
      if (userId !== null) forgetPasswordRemoved(userId)
    },
  }
}

function isShownOnServer(): boolean {
  return false
}
