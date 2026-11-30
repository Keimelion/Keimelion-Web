import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import type { ApiErrorCode } from '@keimelion/sdk/client'
import { HttpStatus } from '@keimelion/sdk/enums'
import type { ErrorCode } from '@keimelion/sdk/enums'

const CONNECTION_ERROR_CODES: readonly ApiErrorCode[] = [
  ClientErrorCode.NETWORK_ERROR,
  ClientErrorCode.TIMEOUT,
]

export function hasErrorCode(error: unknown, code: ErrorCode): error is ApiError {
  return error instanceof ApiError && error.code === code
}

export function isSessionEnded(error: unknown): boolean {
  return error instanceof ApiError && error.status === HttpStatus.UNAUTHORIZED
}

export function isConnectionError(error: unknown): boolean {
  return error instanceof ApiError && CONNECTION_ERROR_CODES.includes(error.code)
}
