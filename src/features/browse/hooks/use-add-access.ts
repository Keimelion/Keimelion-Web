'use client'

import { SessionStates } from '@/data-access/_shared/auth-storage'
import { useSessionState } from '@/features/auth/hooks/use-session-state'

export const AddAccesses = {
  SIGNUP_GATE: 'signup-gate',
  CONFIRM_EMAIL: 'confirm-email',
  LIST_PICKER: 'list-picker',
} as const

export type AddAccess = (typeof AddAccesses)[keyof typeof AddAccesses]

export function useAddAccess(): AddAccess {
  const sessionState = useSessionState()
  if (sessionState === SessionStates.EMAIL_NOT_VERIFIED) return AddAccesses.CONFIRM_EMAIL
  if (sessionState === SessionStates.ACTIVE) return AddAccesses.LIST_PICKER
  return AddAccesses.SIGNUP_GATE
}
