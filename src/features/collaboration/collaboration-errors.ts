import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import { resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import type { MessageId } from '@/lib/i18n/messages'

const FINAL_INVITE_ERROR_CODES: readonly string[] = [
  ErrorCode.COLLAB_INVITE_NOT_FOUND,
  ErrorCode.COLLAB_INVITE_EXPIRED,
  ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED,
  ErrorCode.COLLAB_ALREADY_MEMBER,
  ErrorCode.COLLAB_EMAIL_MISMATCH,
]

export function isFinalInviteError(error: Error): boolean {
  return error instanceof ApiError && FINAL_INVITE_ERROR_CODES.includes(error.code)
}

export function resolveAcceptInviteErrorId(error: Error): MessageId {
  if (!(error instanceof ApiError)) return resolveRequestErrorId(error)
  switch (error.code) {
    case ErrorCode.COLLAB_INVITE_NOT_FOUND:
      return 'invites.accept.errors.not_found'
    case ErrorCode.COLLAB_INVITE_EXPIRED:
      return 'invites.accept.errors.expired'
    case ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED:
      return 'invites.accept.errors.already_resolved'
    case ErrorCode.COLLAB_EMAIL_MISMATCH:
      return 'invites.accept.errors.email_mismatch'
    case ErrorCode.COLLAB_ALREADY_MEMBER:
      return 'invites.accept.errors.already_member'
    default:
      return resolveRequestErrorId(error)
  }
}
