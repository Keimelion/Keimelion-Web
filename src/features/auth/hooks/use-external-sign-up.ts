'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import { saveSession } from '@/data-access/_shared/auth-storage'
import { signUpWithProvider } from '@/data-access/auth/auth.api'
import { buildStartPath } from '@/features/auth/build-start-path'
import { buildFailedSignInParams } from '@/features/auth/external-sign-in-failure'
import { useEnterExternalSession } from '@/features/auth/hooks/use-enter-external-session'
import type { ExternalSession } from '@/features/auth/hooks/use-enter-external-session'
import type { MissingExternalAccount } from '@/features/auth/missing-external-account'
import { AppPaths } from '@/lib/app-paths'

interface ExternalSignUp {
  createAccount: () => void
  isCreating: boolean
}

export function useExternalSignUp(
  provider: ExternalProvider,
  missingAccount: MissingExternalAccount,
): ExternalSignUp {
  const router = useRouter()
  const enterSession = useEnterExternalSession()
  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: async () => createExternalAccount(provider, missingAccount),
    meta: { silent: true },
    onSuccess: enterSession,
    onError: (error) => {
      router.replace(
        buildStartPath(missingAccount.attempt, buildFailedSignInParams(provider, error)),
      )
    },
  })
  return {
    createAccount: () => {
      mutate()
    },
    isCreating: isPending || isSuccess,
  }
}

async function createExternalAccount(
  provider: ExternalProvider,
  { signUpToken, attempt }: MissingExternalAccount,
): Promise<ExternalSession> {
  const { accessToken, refreshToken, user } = await signUpWithProvider(provider, { signUpToken })
  saveSession(accessToken, refreshToken, user)
  return { user, nextPath: attempt.returnPath ?? AppPaths.NEW_LIST }
}
