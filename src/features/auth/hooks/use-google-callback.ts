'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ErrorCode } from '@keimelion/sdk/enums'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { saveSession } from '@/data-access/_shared/auth-storage'
import { loginWithGoogle } from '@/data-access/auth/auth.api'
import { resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import { GoogleReturnKinds, takeGoogleReturn } from '@/features/auth/google-sign-in'
import type { AuthorizedGoogleReturn } from '@/features/auth/google-sign-in'
import { hasErrorCode } from '@/lib/api-errors'
import { AppPaths } from '@/lib/app-paths'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import type { MessageId } from '@/lib/i18n/messages'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'

export interface GoogleSignInFailure {
  titleId: MessageId
  descriptionId: MessageId
}

interface GoogleCallback {
  failure: GoogleSignInFailure | null
  loginPath: string
}

interface GoogleSession {
  user: UserDetailParsed
  nextPath: string
}

export function useGoogleCallback(): GoogleCallback {
  const router = useRouter()
  const queryClient = useQueryClient()
  const setLocale = useLocaleStore((state) => state.setLocale)
  const [loginPath, setLoginPath] = useState<string>(AppPaths.LOGIN)
  const [isReturnUnusable, setIsReturnUnusable] = useState(false)
  const hasReadUrlRef = useRef(false)
  const { mutate, error } = useMutation({
    mutationFn: openGoogleSession,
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
    const googleReturn = takeGoogleReturn()
    const returnLoginPath = buildAuthPathKeepingReturn(AppPaths.LOGIN, googleReturn.returnPath)
    setLoginPath(returnLoginPath)
    switch (googleReturn.kind) {
      case GoogleReturnKinds.AUTHORIZED:
        mutate(googleReturn)
        return
      case GoogleReturnKinds.CANCELLED:
        router.replace(returnLoginPath)
        return
      default:
        setIsReturnUnusable(true)
    }
  }, [mutate, router])

  return {
    failure: isReturnUnusable || error !== null ? resolveFailure(error) : null,
    loginPath,
  }
}

async function openGoogleSession({
  code,
  codeVerifier,
  returnPath,
}: AuthorizedGoogleReturn): Promise<GoogleSession> {
  const { accessToken, refreshToken, user, isNewAccount } = await loginWithGoogle({
    code,
    codeVerifier,
  })
  saveSession(accessToken, refreshToken, user)
  return { user, nextPath: returnPath ?? (isNewAccount ? AppPaths.NEW_LIST : AppPaths.LISTS) }
}

function resolveFailure(error: Error | null): GoogleSignInFailure {
  if (hasErrorCode(error, ErrorCode.OAUTH_EMAIL_TAKEN)) {
    return {
      titleId: 'auth.google.email_taken_title',
      descriptionId: 'auth.google.email_taken_description',
    }
  }
  if (hasErrorCode(error, ErrorCode.OAUTH_EMAIL_NOT_VERIFIED)) {
    return {
      titleId: 'auth.google.email_not_verified_title',
      descriptionId: 'auth.google.email_not_verified_description',
    }
  }
  return {
    titleId: 'auth.google.failed_title',
    descriptionId: hasErrorCode(error, ErrorCode.UNAUTHORIZED)
      ? 'auth.google.account_deleted'
      : resolveRequestErrorId(error),
  }
}
