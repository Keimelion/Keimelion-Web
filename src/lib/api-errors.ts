import { ApiError } from '@keimelion/sdk/client'
import { HttpStatus } from '@keimelion/sdk/enums'
import type { ErrorCode } from '@keimelion/sdk/enums'

export function hasErrorCode(error: unknown, code: ErrorCode): error is ApiError {
  return error instanceof ApiError && error.code === code
}

export function isSessionEnded(error: unknown): boolean {
  return error instanceof ApiError && error.status === HttpStatus.UNAUTHORIZED
}
