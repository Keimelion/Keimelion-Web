'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import type { ExternalLoginResponseParsed } from '@keimelion/sdk/schemas'
import { getStoredUser, saveSession } from '@/data-access/_shared/auth-storage'
import { loginWithProvider } from '@/data-access/auth/auth.api'
import { linkProvider } from '@/data-access/users/users.api'
import { buildStartPath } from '@/features/auth/build-start-path'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { buildFailedSignInParams } from '@/features/auth/external-sign-in-failure'
import { ExternalReturnKinds, takeExternalReturn } from '@/features/auth/external-sign-in'
import type { AuthorizedExternalReturn } from '@/features/auth/external-sign-in'
import { useEnterExternalSession } from '@/features/auth/hooks/use-enter-external-session'
import type { ExternalSession } from '@/features/auth/hooks/use-enter-external-session'
import { readMissingAccount } from '@/features/auth/missing-external-account'
import type { MissingExternalAccount } from '@/features/auth/missing-external-account'
import { SignInNoticeKinds, showSignInNotice } from '@/features/auth/sign-in-notice-store'
import { AppPaths } from '@/lib/app-paths'
import { holdAtLeast } from '@/lib/hold-at-least'
import { rememberPasswordRemoved } from '@/lib/password-removed-reminder'

const MIN_SIGNING_IN_MS = 1500
const SIGNED_IN_USER_CHANGED = 'The signed-in user changed while linking a provider'

type ExternalOutcome = ExternalSession | MissingExternalAccount

export function useExternalCallback(provider: ExternalProvider): MissingExternalAccount | null {
  const router = useRouter()
  const enterSession = useEnterExternalSession()
  const hasReadUrlRef = useRef(false)
  const { mutate, data: outcome } = useMutation({
    mutationFn: async (externalReturn: AuthorizedExternalReturn) =>
      holdAtLeast(completeExternalReturn(provider, externalReturn), MIN_SIGNING_IN_MS),
    meta: { silent: true, skipUnauthorizedRedirect: true },
    onSuccess: (result) => {
      if (!isMissingAccount(result)) enterSession(result)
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

  return outcome !== undefined && isMissingAccount(outcome) ? outcome : null
}

function isMissingAccount(outcome: ExternalOutcome): outcome is MissingExternalAccount {
  return 'signUpToken' in outcome
}

async function completeExternalReturn(
  provider: ExternalProvider,
  externalReturn: AuthorizedExternalReturn,
): Promise<ExternalOutcome> {
  if (externalReturn.linkingUserId !== null) return linkToCurrentUser(provider, externalReturn)
  try {
    return await openExternalSession(provider, externalReturn)
  } catch (error) {
    const missingAccount = readMissingAccount(error, externalReturn)
    if (missingAccount === null) throw error
    return missingAccount
  }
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
  { code, codeVerifier, returnPath, startPath }: AuthorizedExternalReturn,
): Promise<ExternalSession> {
  const acceptsTerms = startPath === AppPaths.SIGNUP
  const session = await loginWithProvider(provider, { code, codeVerifier, acceptsTerms })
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
