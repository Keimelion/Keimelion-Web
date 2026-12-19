import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import type { MessageId } from '@/lib/i18n/messages'

const FINAL_INVITE_ERROR_CODES: readonly string[] = [
  ErrorCode.COLLAB_INVITE_NOT_FOUND,
  ErrorCode.COLLAB_INVITE_EXPIRED,
  ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED,
  ErrorCode.COLLAB_ALREADY_MEMBER,
  ErrorCode.COLLAB_EMAIL_MISMATCH,
  ErrorCode.UNPROCESSABLE_ENTITY,
]

const SECONDS_PER_MINUTE = 60

export function isFinalInviteError(error: Error): boolean {
  return error instanceof ApiError && FINAL_INVITE_ERROR_CODES.includes(error.code)
}

export function resolveInviteResponseErrorId(error: Error): MessageId {
  if (!(error instanceof ApiError)) return 'collaboration.errors.unexpected'
  switch (error.code) {
    case ErrorCode.COLLAB_INVITE_NOT_FOUND:
    case ErrorCode.UNPROCESSABLE_ENTITY:
      return 'collaboration.errors.invite_not_found'
    case ErrorCode.COLLAB_INVITE_EXPIRED:
      return 'collaboration.errors.invite_expired'
    case ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED:
      return 'collaboration.errors.invite_already_resolved'
    case ErrorCode.COLLAB_EMAIL_MISMATCH:
      return 'collaboration.errors.email_mismatch'
    case ErrorCode.COLLAB_ALREADY_MEMBER:
      return 'collaboration.errors.already_editing'
    default:
      return resolveCommonErrorId(error)
  }
}

export function resolveInviteUnavailableTitleId(error: Error): MessageId {
  if (!(error instanceof ApiError)) return 'invites.accept.unavailable_error'
  switch (error.code) {
    case ErrorCode.COLLAB_INVITE_EXPIRED:
      return 'invites.accept.unavailable_expired'
    case ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED:
      return 'invites.accept.unavailable_resolved'
    case ErrorCode.COLLAB_INVITE_NOT_FOUND:
    case ErrorCode.UNPROCESSABLE_ENTITY:
      return 'invites.accept.unavailable_not_found'
    default:
      return 'invites.accept.unavailable_error'
  }
}

export function resolveMemberActionErrorId(error: Error): MessageId {
  if (!(error instanceof ApiError)) return 'collaboration.errors.unexpected'
  switch (error.code) {
    case ErrorCode.COLLAB_SELF_INVITE:
      return 'collaboration.errors.self_invite'
    case ErrorCode.COLLAB_ALREADY_MEMBER:
      return 'collaboration.errors.slot_taken'
    case ErrorCode.COLLAB_INVITE_NOT_FOUND:
      return 'collaboration.errors.invite_gone'
    case ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED:
      return 'collaboration.errors.invite_already_resolved'
    case ErrorCode.COLLAB_INVITE_RESEND_TOO_SOON:
      return 'collaboration.errors.resend_too_soon'
    case ErrorCode.COLLAB_MEMBER_NOT_FOUND:
      return 'collaboration.errors.member_gone'
    case ErrorCode.COLLAB_OWNER_CANNOT_LEAVE:
      return 'collaboration.errors.owner_cannot_leave'
    case ErrorCode.FORBIDDEN:
      return 'collaboration.errors.owner_only'
    case ErrorCode.NOT_FOUND:
      return 'collaboration.errors.list_gone'
    default:
      return resolveCommonErrorId(error)
  }
}

export function resolveResendErrorId(error: Error): MessageId {
  if (error instanceof ApiError && error.code === ErrorCode.COLLAB_ALREADY_MEMBER) {
    return 'collaboration.errors.resend_slot_taken'
  }
  return resolveMemberActionErrorId(error)
}

export function readResendWaitMinutes(error: Error): number | null {
  if (!(error instanceof ApiError) || error.code !== ErrorCode.COLLAB_INVITE_RESEND_TOO_SOON) {
    return null
  }
  const { retryAfterSeconds } = error.metadata
  if (typeof retryAfterSeconds !== 'number' || retryAfterSeconds <= 0) return null
  return Math.ceil(retryAfterSeconds / SECONDS_PER_MINUTE)
}

function resolveCommonErrorId(error: ApiError): MessageId {
  switch (error.code) {
    case ErrorCode.EMAIL_NOT_VERIFIED:
      return 'collaboration.errors.email_not_verified'
    case ErrorCode.RATE_LIMIT_EXCEEDED:
      return 'collaboration.errors.too_many_attempts'
    case ClientErrorCode.NETWORK_ERROR:
    case ClientErrorCode.TIMEOUT:
      return 'collaboration.errors.connection'
    default:
      return 'collaboration.errors.unexpected'
  }
}
