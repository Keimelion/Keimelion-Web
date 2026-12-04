import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import { isConnectionError } from '@/lib/api-errors'
import type { MessageId } from '@/lib/i18n/messages'

const GONE_RESERVATION_CODES: readonly string[] = [
  ErrorCode.RESERVATION_TOKEN_INVALID,
  ErrorCode.NOT_FOUND,
  ErrorCode.FORBIDDEN,
]

export function isReservationGone(error: unknown): boolean {
  return error instanceof ApiError && GONE_RESERVATION_CODES.includes(error.code)
}

export function resolveCancelErrorMessageId(error: unknown): MessageId {
  if (isConnectionError(error)) return 'manage_reservation.errors.unreachable'
  if (error instanceof ApiError && error.code === ErrorCode.RATE_LIMIT_EXCEEDED) {
    return 'manage_reservation.errors.too_many_attempts'
  }
  return 'manage_reservation.errors.unexpected'
}
