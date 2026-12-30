'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ErrorCode } from '@keimelion/sdk/enums'
import type { OauthProvider } from '@keimelion/sdk/enums'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { saveSession } from '@/data-access/_shared/auth-storage'
import { loginWithOauth } from '@/data-access/auth/auth.api'
import { resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import { OauthReturnKinds, takeOauthReturn } from '@/features/auth/oauth-sign-in'
import type { AuthorizedOauthReturn } from '@/features/auth/oauth-sign-in'
import { hasErrorCode } from '@/lib/api-errors'
import { AppPaths } from '@/lib/app-paths'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import type { MessageId } from '@/lib/i18n/messages'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'

export interface OauthSignInFailure {
  titleId: MessageId
  descriptionId: MessageId
}

interface OauthCallback {
  failure: OauthSignInFailure | null
  loginPath: string
}

interface OauthSession {
  user: UserDetailParsed
  nextPath: string
}

export function useOauthCallback(provider: OauthProvider): OauthCallback {
  const router = useRouter()
  const queryClient = useQueryClient()
  const setLocale = useLocaleStore((state) => state.setLocale)
  const [loginPath, setLoginPath] = useState<string>(AppPaths.LOGIN)
  const [isReturnUnusable, setIsReturnUnusable] = useState(false)
  const hasReadUrlRef = useRef(false)
  const { mutate, error } = useMutation({
    mutationFn: async (oauthReturn: AuthorizedOauthReturn) =>
      openOauthSession(provider, oauthReturn),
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
    const oauthReturn = takeOauthReturn(provider)
    const returnLoginPath = buildAuthPathKeepingReturn(AppPaths.LOGIN, oauthReturn.returnPath)
    setLoginPath(returnLoginPath)
    switch (oauthReturn.kind) {
      case OauthReturnKinds.AUTHORIZED:
        mutate(oauthReturn)
        return
      case OauthReturnKinds.CANCELLED:
        router.replace(returnLoginPath)
        return
      default:
        setIsReturnUnusable(true)
    }
  }, [mutate, provider, router])

  return {
    failure: isReturnUnusable || error !== null ? resolveFailure(error) : null,
    loginPath,
  }
}

async function openOauthSession(
  provider: OauthProvider,
  { code, codeVerifier, returnPath }: AuthorizedOauthReturn,
): Promise<OauthSession> {
  const { accessToken, refreshToken, user, isNewAccount } = await loginWithOauth(provider, {
    code,
    codeVerifier,
  })
  saveSession(accessToken, refreshToken, user)
  return { user, nextPath: returnPath ?? (isNewAccount ? AppPaths.NEW_LIST : AppPaths.LISTS) }
}

function resolveFailure(error: Error | null): OauthSignInFailure {
  if (hasErrorCode(error, ErrorCode.OAUTH_EMAIL_TAKEN)) {
    return {
      titleId: 'auth.oauth.email_taken_title',
      descriptionId: 'auth.oauth.email_taken_description',
    }
  }
  if (hasErrorCode(error, ErrorCode.OAUTH_EMAIL_NOT_VERIFIED)) {
    return {
      titleId: 'auth.oauth.email_not_verified_title',
      descriptionId: 'auth.oauth.email_not_verified_description',
    }
  }
  return {
    titleId: 'auth.oauth.failed_title',
    descriptionId: hasErrorCode(error, ErrorCode.UNAUTHORIZED)
      ? 'auth.oauth.account_deleted'
      : resolveRequestErrorId(error),
  }
}
