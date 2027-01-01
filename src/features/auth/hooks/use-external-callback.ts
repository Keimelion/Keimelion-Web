'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { saveSession } from '@/data-access/_shared/auth-storage'
import { loginWithProvider } from '@/data-access/auth/auth.api'
import { buildFailedSignInParams } from '@/features/auth/external-sign-in-failure'
import { ExternalReturnKinds, takeExternalReturn } from '@/features/auth/external-sign-in'
import type { AuthorizedExternalReturn, ExternalAttempt } from '@/features/auth/external-sign-in'
import { AppPaths } from '@/lib/app-paths'
import { holdAtLeast } from '@/lib/hold-at-least'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'

const MIN_SIGNING_IN_MS = 1500

interface ExternalSession {
  user: UserDetailParsed
  nextPath: string
}

export function useExternalCallback(provider: ExternalProvider): void {
  const router = useRouter()
  const queryClient = useQueryClient()
  const setLocale = useLocaleStore((state) => state.setLocale)
  const hasReadUrlRef = useRef(false)
  const { mutate } = useMutation({
    mutationFn: async (externalReturn: AuthorizedExternalReturn) =>
      holdAtLeast(openExternalSession(provider, externalReturn), MIN_SIGNING_IN_MS),
    meta: { silent: true, skipUnauthorizedRedirect: true },
    onSuccess: ({ user, nextPath }) => {
      setLocale(user.locale)
      queryClient.clear()
      router.replace(nextPath)
      router.refresh()
    },
    onError: (loginError, attempt) => {
      router.replace(buildStartPath(attempt, buildFailedSignInParams(provider, loginError)))
    },
  })

  useEffect(() => {
    if (hasReadUrlRef.current) return
    hasReadUrlRef.current = true
    const externalReturn = takeExternalReturn(provider)
    switch (externalReturn.kind) {
      case ExternalReturnKinds.AUTHORIZED:
        mutate(externalReturn)
        return
      case ExternalReturnKinds.ABANDONED:
        router.replace(buildStartPath(externalReturn))
        return
      default:
        router.replace(buildStartPath(externalReturn, buildFailedSignInParams(provider, null)))
    }
  }, [mutate, provider, router])
}

async function openExternalSession(
  provider: ExternalProvider,
  { code, codeVerifier, returnPath }: AuthorizedExternalReturn,
): Promise<ExternalSession> {
  const { accessToken, refreshToken, user, isNewAccount } = await loginWithProvider(provider, {
    code,
    codeVerifier,
    acceptsTerms: true,
  })
  saveSession(accessToken, refreshToken, user)
  return { user, nextPath: returnPath ?? (isNewAccount ? AppPaths.NEW_LIST : AppPaths.LISTS) }
}

function buildStartPath(
  { startPath, returnPath }: ExternalAttempt,
  failureParams?: Record<string, string>,
): string {
  return buildAuthPathKeepingReturn(startPath, returnPath, failureParams)
}
