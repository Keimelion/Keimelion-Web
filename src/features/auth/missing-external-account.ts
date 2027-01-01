import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import { externalAccountNotFoundMetadataSchema } from '@keimelion/sdk/schemas'
import type { ExternalAccountNotFoundMetadataParsed } from '@keimelion/sdk/schemas'
import type { ExternalAttempt } from '@/features/auth/external-sign-in'

export interface MissingExternalAccount extends ExternalAccountNotFoundMetadataParsed {
  attempt: ExternalAttempt
}

export function readMissingAccount(
  error: unknown,
  attempt: ExternalAttempt,
): MissingExternalAccount | null {
  if (!(error instanceof ApiError) || error.code !== ErrorCode.OAUTH_ACCOUNT_NOT_FOUND) return null
  const metadata = externalAccountNotFoundMetadataSchema.safeParse(error.metadata)
  return metadata.success ? { ...metadata.data, attempt } : null
}
