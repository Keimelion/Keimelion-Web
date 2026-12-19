'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { saveSession } from '@/data-access/_shared/auth-storage'
import { login } from '@/data-access/auth/auth.api'
import { changePassword } from '@/data-access/users/users.api'

export const PasswordChangeOutcomes = {
  SESSION_RENEWED: 'session_renewed',
  SESSION_ENDED: 'session_ended',
} as const

type PasswordChangeOutcome = (typeof PasswordChangeOutcomes)[keyof typeof PasswordChangeOutcomes]

interface PasswordChangeRequest {
  email: string
  currentPassword: string
  newPassword: string
}

export function useChangePassword(): UseMutationResult<
  PasswordChangeOutcome,
  Error,
  PasswordChangeRequest
> {
  return useMutation({
    mutationFn: changePasswordAndRenewSession,
    meta: { silent: true },
  })
}

async function changePasswordAndRenewSession({
  email,
  currentPassword,
  newPassword,
}: PasswordChangeRequest): Promise<PasswordChangeOutcome> {
  await changePassword({ currentPassword, newPassword })
  return renewSessionWithNewPassword(email, newPassword)
}

async function renewSessionWithNewPassword(
  email: string,
  password: string,
): Promise<PasswordChangeOutcome> {
  try {
    const { accessToken, refreshToken, user } = await login({ email, password })
    saveSession(accessToken, refreshToken, user)
    return PasswordChangeOutcomes.SESSION_RENEWED
  } catch {
    return PasswordChangeOutcomes.SESSION_ENDED
  }
}
