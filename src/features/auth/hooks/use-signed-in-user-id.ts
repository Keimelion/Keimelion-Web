'use client'

import { SessionStates } from '@/data-access/_shared/auth-storage'
import { useSessionState } from '@/features/auth/hooks/use-session-state'
import { useStoredUserId } from '@/features/auth/hooks/use-stored-user-id'

export function useSignedInUserId(): string | null {
  const sessionState = useSessionState()
  const storedUserId = useStoredUserId()
  return sessionState === SessionStates.ACTIVE ? storedUserId : null
}
