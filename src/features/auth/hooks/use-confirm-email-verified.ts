'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { getRefreshToken, getStoredUser } from '@/data-access/_shared/auth-storage'
import { refreshAccessToken } from '@/data-access/_shared/client'
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/hooks/use-current-user'
import {
  resolvePostVerificationLoginPath,
  resolvePostVerificationPath,
} from '@/features/auth/post-verification-path'
import { isSessionEnded } from '@/lib/api-errors'
import { navigateWithFullReload } from '@/lib/full-page-navigation'

const ConfirmationOutcomes = {
  SESSION_RESUMED: 'session_resumed',
  LOGIN_REQUIRED: 'login_required',
  SESSION_ENDED: 'session_ended',
} as const

type ConfirmationOutcome = (typeof ConfirmationOutcomes)[keyof typeof ConfirmationOutcomes]

interface ConfirmationResult {
  outcome: ConfirmationOutcome
  nextPath: string
}

export function useConfirmEmailVerified(): UseMutationResult<ConfirmationResult, Error, void> {
  const router = useRouter()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: resumeVerifiedSession,
    meta: { silent: true },
    onSuccess: ({ outcome, nextPath }) => {
      queryClient.removeQueries({ queryKey: CURRENT_USER_QUERY_KEY })
      if (outcome === ConfirmationOutcomes.SESSION_ENDED) {
        navigateWithFullReload(nextPath)
        return
      }
      router.replace(nextPath)
    },
  })
}

async function resumeVerifiedSession(): Promise<ConfirmationResult> {
  const viewerId = getStoredUser()?.id ?? null
  if (getRefreshToken() === null) {
    return {
      outcome: ConfirmationOutcomes.LOGIN_REQUIRED,
      nextPath: resolvePostVerificationLoginPath(viewerId),
    }
  }
  try {
    await refreshAccessToken()
    return {
      outcome: ConfirmationOutcomes.SESSION_RESUMED,
      nextPath: resolvePostVerificationPath(viewerId),
    }
  } catch (refreshError: unknown) {
    if (!isSessionEnded(refreshError)) throw refreshError
    return {
      outcome: ConfirmationOutcomes.SESSION_ENDED,
      nextPath: resolvePostVerificationLoginPath(viewerId),
    }
  }
}
