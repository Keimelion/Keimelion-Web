'use client'

import { useSearchParams } from 'next/navigation'
import { ErrorCode } from '@keimelion/sdk/enums'
import { SIGN_IN_ERROR_PARAM, SIGN_IN_PROVIDER_PARAM } from '@/lib/app-paths'
import type { LinkableProvider } from '@/features/profile/profile-user'

interface LinkFailure {
  linkable: LinkableProvider
  isAccountInUse: boolean
}

export function useLinkFailure(linkableProviders: LinkableProvider[]): LinkFailure | null {
  const searchParams = useSearchParams()
  const errorCode = searchParams.get(SIGN_IN_ERROR_PARAM)
  const slug = searchParams.get(SIGN_IN_PROVIDER_PARAM)
  const linkable = linkableProviders.find(({ provider }) => provider === slug)
  if (errorCode === null || linkable === undefined || linkable.isLinked) return null
  return { linkable, isAccountInUse: errorCode === ErrorCode.OAUTH_ACCOUNT_IN_USE }
}
