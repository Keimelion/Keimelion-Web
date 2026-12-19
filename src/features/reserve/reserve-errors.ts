import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import type { MessageId } from '@/lib/i18n/messages'

export const GUEST_RESERVATION_FIELDS = ['reserverName', 'reserverEmail'] as const

export type GuestReservationField = (typeof GUEST_RESERVATION_FIELDS)[number]

const QUANTITY_FIELD = 'quantityBooked'

const VALIDATION_ERROR_CODES: readonly string[] = [
  ErrorCode.BAD_REQUEST,
  ErrorCode.UNPROCESSABLE_ENTITY,
]

const FIELD_ERROR_IDS: Readonly<Record<GuestReservationField, MessageId>> = {
  reserverName: 'reserve.guest.name_required',
  reserverEmail: 'reserve.guest.email_invalid',
}

export const ReserveErrorKinds = {
  CONFLICT: 'conflict',
  FIELD: 'field',
  ROOT: 'root',
} as const

interface ReserveConflictError {
  kind: typeof ReserveErrorKinds.CONFLICT
}

interface ReserveFieldError {
  kind: typeof ReserveErrorKinds.FIELD
  field: GuestReservationField
  messageId: MessageId
}

interface ReserveRootError {
  kind: typeof ReserveErrorKinds.ROOT
  messageId: MessageId
  isListOutdated: boolean
}

export type ReserveError = ReserveConflictError | ReserveFieldError | ReserveRootError

export function resolveReserveError(error: unknown): ReserveError {
  if (!(error instanceof ApiError)) return rootError('reserve.errors.unexpected')
  switch (error.code) {
    case ErrorCode.CONFLICT:
      return { kind: ReserveErrorKinds.CONFLICT }
    case ErrorCode.RESERVATION_REQUIRES_RESERVER_NAME:
      return fieldError('reserverName')
    case ErrorCode.RESERVATION_INCONSISTENT_INTENT:
      return rootError('reserve.errors.signed_in_elsewhere')
    case ErrorCode.INSPIRATION_LIST_NOT_RESERVABLE:
      return rootError('reserve.errors.example_list')
    case ErrorCode.NOT_FOUND:
      return {
        kind: ReserveErrorKinds.ROOT,
        messageId: 'reserve.errors.gone',
        isListOutdated: true,
      }
    case ErrorCode.RATE_LIMIT_EXCEEDED:
      return rootError('reserve.errors.too_many_attempts')
    case ClientErrorCode.NETWORK_ERROR:
    case ClientErrorCode.TIMEOUT:
      return rootError('reserve.errors.unreachable')
    default:
      return resolveValidationError(error)
  }
}

function resolveValidationError(error: ApiError): ReserveError {
  if (!VALIDATION_ERROR_CODES.includes(error.code)) return rootError('reserve.errors.unexpected')
  const rejectedPaths = error.issues.map((issue) => issue.path)
  const rejectedField = GUEST_RESERVATION_FIELDS.find((field) => rejectedPaths.includes(field))
  if (rejectedField !== undefined) return fieldError(rejectedField)
  if (rejectedPaths.includes(QUANTITY_FIELD)) {
    return {
      kind: ReserveErrorKinds.ROOT,
      messageId: 'reserve.errors.quantity_too_high',
      isListOutdated: true,
    }
  }
  return rootError('reserve.errors.unexpected')
}

function fieldError(field: GuestReservationField): ReserveFieldError {
  return { kind: ReserveErrorKinds.FIELD, field, messageId: FIELD_ERROR_IDS[field] }
}

function rootError(messageId: MessageId): ReserveRootError {
  return { kind: ReserveErrorKinds.ROOT, messageId, isListOutdated: false }
}
