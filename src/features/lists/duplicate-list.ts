import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import type { MessageId } from '@/lib/i18n/messages'

export function resolveDuplicateListErrorId(error: unknown): MessageId {
  if (!(error instanceof ApiError)) return 'lists.duplicate.error_unexpected'
  switch (error.code) {
    case ErrorCode.NOT_FOUND:
      return 'lists.duplicate.error_not_found'
    case ErrorCode.RATE_LIMIT_EXCEEDED:
      return 'lists.duplicate.error_rate_limit'
    case ClientErrorCode.NETWORK_ERROR:
    case ClientErrorCode.TIMEOUT:
      return 'lists.duplicate.error_connection'
    default:
      return 'lists.duplicate.error_unexpected'
  }
}
