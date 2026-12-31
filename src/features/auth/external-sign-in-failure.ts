import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import { resolveErrorCodeMessageId } from '@/features/auth/auth-form-errors'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { SIGN_IN_ERROR_PARAM, SIGN_IN_PROVIDER_PARAM } from '@/lib/app-paths'
import type { PageSearchParams } from '@/lib/append-search'
import type { MessageId } from '@/lib/i18n/messages'
import { readSearchParam } from '@/lib/login-return-path'

export interface ExternalSignInFailure {
  providerName: string
  messageId: MessageId
}

export function buildFailedSignInParams(
  provider: ExternalProvider,
  error: Error | null,
): Record<string, string> {
  return {
    [SIGN_IN_PROVIDER_PARAM]: provider,
    [SIGN_IN_ERROR_PARAM]: error instanceof ApiError ? error.code : ErrorCode.INVALID_OAUTH_CODE,
  }
}

export function readExternalSignInFailure(
  searchParams: PageSearchParams,
  offeredProviders: OfferedProvider[],
): ExternalSignInFailure | null {
  const errorCode = readSearchParam(searchParams, SIGN_IN_ERROR_PARAM)
  const slug = readSearchParam(searchParams, SIGN_IN_PROVIDER_PARAM)
  const offeredProvider = offeredProviders.find(({ provider }) => provider === slug)
  if (errorCode === null || offeredProvider === undefined) return null
  return {
    providerName: EXTERNAL_PROVIDER_DETAILS[offeredProvider.provider].name,
    messageId: resolveFailureMessageId(errorCode),
  }
}

function resolveFailureMessageId(errorCode: string): MessageId {
  switch (errorCode) {
    case ErrorCode.OAUTH_EMAIL_TAKEN:
      return 'auth.external.email_taken'
    case ErrorCode.OAUTH_EMAIL_NOT_VERIFIED:
      return 'auth.external.email_not_verified'
    case ErrorCode.OAUTH_PROVIDER_UNAVAILABLE:
      return 'auth.external.provider_unavailable'
    case ErrorCode.UNAUTHORIZED:
      return 'auth.external.account_deleted'
    default:
      return resolveErrorCodeMessageId(errorCode)
  }
}
