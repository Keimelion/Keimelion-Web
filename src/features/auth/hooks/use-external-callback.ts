'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import type { CurrentUserDetailParsed, ExternalLoginResponseParsed } from '@keimelion/sdk/schemas'
import { getStoredUser, saveSession } from '@/data-access/_shared/auth-storage'
import { loginWithProvider } from '@/data-access/auth/auth.api'
import { linkProvider } from '@/data-access/users/users.api'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { buildFailedSignInParams } from '@/features/auth/external-sign-in-failure'
import { ExternalReturnKinds, takeExternalReturn } from '@/features/auth/external-sign-in'
import type { AuthorizedExternalReturn, ExternalAttempt } from '@/features/auth/external-sign-in'
import { SignInNoticeKinds, showSignInNotice } from '@/features/auth/sign-in-notice-store'
import { writeCurrentUser } from '@/features/profile/current-user-cache'
import { AppPaths, buildLinkedAccountsPath } from '@/lib/app-paths'
import { holdAtLeast } from '@/lib/hold-at-least'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'
import { rememberPasswordRemoved } from '@/lib/password-removed-reminder'

const MIN_SIGNING_IN_MS = 1500
const SIGNED_IN_USER_CHANGED = 'The signed-in user changed while linking a provider'

interface ExternalSession {
  user: CurrentUserDetailParsed
  nextPath: string
}

export function useExternalCallback(provider: ExternalProvider): void {
  const router = useRouter()
  const queryClient = useQueryClient()
  const setLocale = useLocaleStore((state) => state.setLocale)
  const hasReadUrlRef = useRef(false)
  const { mutate } = useMutation({
    mutationFn: async (externalReturn: AuthorizedExternalReturn) =>
      holdAtLeast(completeExternalReturn(provider, externalReturn), MIN_SIGNING_IN_MS),
    meta: { silent: true, skipUnauthorizedRedirect: true },
    onSuccess: ({ user, nextPath }) => {
      setLocale(user.locale)
      queryClient.clear()
      writeCurrentUser(queryClient, user)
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

async function completeExternalReturn(
  provider: ExternalProvider,
  externalReturn: AuthorizedExternalReturn,
): Promise<ExternalSession> {
  if (externalReturn.linkingUserId === null) return openExternalSession(provider, externalReturn)
  return linkToCurrentUser(provider, externalReturn)
}

async function linkToCurrentUser(
  provider: ExternalProvider,
  { code, codeVerifier, linkingUserId }: AuthorizedExternalReturn,
): Promise<ExternalSession> {
  if (getStoredUser()?.id !== linkingUserId) throw new Error(SIGNED_IN_USER_CHANGED)
  const user = await linkProvider(provider, { code, codeVerifier })
  showSignInNotice({
    kind: SignInNoticeKinds.PROVIDER_LINKED,
    providerName: EXTERNAL_PROVIDER_DETAILS[provider].name,
  })
  return { user, nextPath: AppPaths.PROFILE }
}

async function openExternalSession(
  provider: ExternalProvider,
  { code, codeVerifier, returnPath }: AuthorizedExternalReturn,
): Promise<ExternalSession> {
  const session = await loginWithProvider(provider, { code, codeVerifier, acceptsTerms: true })
  const { accessToken, refreshToken, user, isNewAccount } = session
  saveSession(accessToken, refreshToken, user)
  announceNewLink(provider, session)
  return { user, nextPath: returnPath ?? (isNewAccount ? AppPaths.NEW_LIST : AppPaths.LISTS) }
}

function announceNewLink(
  provider: ExternalProvider,
  { user, isNewlyLinked, isPasswordRemoved }: ExternalLoginResponseParsed,
): void {
  if (isPasswordRemoved) {
    rememberPasswordRemoved(user.id)
    return
  }
  if (!isNewlyLinked || !user.hasPassword) return
  showSignInNotice({
    kind: SignInNoticeKinds.PROVIDER_ADDED,
    providerName: EXTERNAL_PROVIDER_DETAILS[provider].name,
  })
}

function buildStartPath(
  { startPath, returnPath }: ExternalAttempt,
  failureParams?: Record<string, string>,
): string {
  if (startPath === AppPaths.PROFILE) return buildLinkedAccountsPath(failureParams)
  return buildAuthPathKeepingReturn(startPath, returnPath, failureParams)
}
