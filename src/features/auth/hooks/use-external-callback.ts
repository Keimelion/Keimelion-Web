'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ErrorCode } from '@keimelion/sdk/enums'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { saveSession } from '@/data-access/_shared/auth-storage'
import { loginWithProvider } from '@/data-access/auth/auth.api'
import { resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import { ExternalReturnKinds, takeExternalReturn } from '@/features/auth/external-sign-in'
import type { AuthorizedExternalReturn } from '@/features/auth/external-sign-in'
import { hasErrorCode } from '@/lib/api-errors'
import { AppPaths } from '@/lib/app-paths'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import type { MessageId } from '@/lib/i18n/messages'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'

export interface ExternalSignInFailure {
  titleId: MessageId
  descriptionId: MessageId
}

interface ExternalCallback {
  isAccountMissing: boolean
  failure: ExternalSignInFailure | null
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
  const [isReturnUnusable, setIsReturnUnusable] = useState(false)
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
      case ExternalReturnKinds.CANCELLED:
        router.replace(buildAuthPathKeepingReturn(AppPaths.LOGIN, externalReturn.returnPath))
        return
      default:
        setIsReturnUnusable(true)
    }
  }, [mutate, provider, router])

  return {
    isAccountMissing: hasErrorCode(error, ErrorCode.OAUTH_ACCOUNT_NOT_FOUND),
    failure: isReturnUnusable || error !== null ? resolveFailure(error) : null,
    returnPath,
  }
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

function resolveFailure(error: Error | null): ExternalSignInFailure {
  if (hasErrorCode(error, ErrorCode.OAUTH_EMAIL_TAKEN)) {
    return {
      titleId: 'auth.external.email_taken_title',
      descriptionId: 'auth.external.email_taken_description',
    }
  }
  if (hasErrorCode(error, ErrorCode.OAUTH_EMAIL_NOT_VERIFIED)) {
    return {
      titleId: 'auth.external.email_not_verified_title',
      descriptionId: 'auth.external.email_not_verified_description',
    }
  }
  return {
    titleId: 'auth.external.failed_title',
    descriptionId: hasErrorCode(error, ErrorCode.UNAUTHORIZED)
      ? 'auth.external.account_deleted'
      : resolveRequestErrorId(error),
  }
}
