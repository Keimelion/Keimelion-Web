'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { getRefreshToken } from '@/data-access/_shared/auth-storage'
import { refreshAccessToken } from '@/data-access/_shared/client'
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/hooks/use-current-user'
import { resolvePostVerificationPath } from '@/features/auth/post-verification-path'
import { AppPaths } from '@/lib/app-paths'

export function useConfirmEmailVerified(): UseMutationResult<boolean, Error, void> {
  const router = useRouter()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: resumeVerifiedSession,
    meta: { silent: true },
    onSuccess: (isSessionResumed) => {
      queryClient.removeQueries({ queryKey: CURRENT_USER_QUERY_KEY })
      router.replace(isSessionResumed ? resolvePostVerificationPath() : AppPaths.LOGIN)
    },
  })
}

async function resumeVerifiedSession(): Promise<boolean> {
  if (getRefreshToken() === null) return false
  await refreshAccessToken()
  return true
}
