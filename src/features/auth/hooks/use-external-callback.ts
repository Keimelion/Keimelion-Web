'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ErrorCode } from '@keimelion/sdk/enums'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { saveSession } from '@/data-access/_shared/auth-storage'
import { loginWithProvider } from '@/data-access/auth/auth.api'
import { buildFailedSignInParams } from '@/features/auth/external-sign-in-failure'
import { ExternalReturnKinds, takeExternalReturn } from '@/features/auth/external-sign-in'
import type { AuthorizedExternalReturn, ExternalAttempt } from '@/features/auth/external-sign-in'
import { hasErrorCode } from '@/lib/api-errors'
import { AppPaths } from '@/lib/app-paths'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'

interface ExternalCallback {
  isAccountMissing: boolean
  returnPath: string | null
}

interface ExternalSession {
  user: UserDetailParsed
  nextPath: string
}

export function useExternalCallback(provider: ExternalProvider): ExternalCallback {
  const router = useRouter()
  const queryClient = useQueryClient()
  const setLocale = useLocaleStore((state) => state.setLocale)
  const [returnPath, setReturnPath] = useState<string | null>(null)
  const hasReadUrlRef = useRef(false)
  const { mutate, error } = useMutation({
    mutationFn: async (externalReturn: AuthorizedExternalReturn) =>
      openExternalSession(provider, externalReturn),
    meta: { silent: true, skipUnauthorizedRedirect: true },
    onSuccess: ({ user, nextPath }) => {
      setLocale(user.locale)
      queryClient.clear()
      router.replace(nextPath)
      router.refresh()
    },
    onError: (loginError, attempt) => {
      if (isAccountMissing(loginError)) return
      router.replace(buildStartPath(attempt, buildFailedSignInParams(provider, loginError)))
    },
  })

  useEffect(() => {
    if (hasReadUrlRef.current) return
    hasReadUrlRef.current = true
    const externalReturn = takeExternalReturn(provider)
    setReturnPath(externalReturn.returnPath)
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

  return { isAccountMissing: isAccountMissing(error), returnPath }
}

async function openExternalSession(
  provider: ExternalProvider,
  { code, codeVerifier, acceptsTerms, returnPath }: AuthorizedExternalReturn,
): Promise<ExternalSession> {
  const { accessToken, refreshToken, user, isNewAccount } = await loginWithProvider(provider, {
    code,
    codeVerifier,
    acceptsTerms,
  })
  saveSession(accessToken, refreshToken, user)
  return { user, nextPath: returnPath ?? (isNewAccount ? AppPaths.NEW_LIST : AppPaths.LISTS) }
}

function isAccountMissing(error: Error | null): boolean {
  return hasErrorCode(error, ErrorCode.OAUTH_ACCOUNT_NOT_FOUND)
}

function buildStartPath(
  { acceptsTerms, returnPath }: ExternalAttempt,
  failureParams?: Record<string, string>,
): string {
  const startPath = acceptsTerms ? AppPaths.SIGNUP : AppPaths.LOGIN
  return buildAuthPathKeepingReturn(startPath, returnPath, failureParams)
}
