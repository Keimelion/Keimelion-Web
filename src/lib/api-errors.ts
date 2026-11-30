import { ApiError } from '@keimelion/sdk/client'
import type { ErrorCode } from '@keimelion/sdk/enums'

export function hasErrorCode(error: unknown, code: ErrorCode): error is ApiError {
  return error instanceof ApiError && error.code === code
}
