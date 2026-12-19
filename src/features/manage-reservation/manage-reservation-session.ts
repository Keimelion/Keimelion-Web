import { ApiError } from '@keimelion/sdk/client'
import { HttpStatus } from '@keimelion/sdk/enums'
import { refreshAccessToken } from '@/data-access/_shared/client'

export async function runWithFreshSession<Result>(
  reservationToken: string | null,
  request: () => Promise<Result>,
): Promise<Result> {
  try {
    return await request()
  } catch (error) {
    if (reservationToken !== null || !isForbidden(error)) throw error
    await refreshAccessToken()
    return request()
  }
}

function isForbidden(error: unknown): boolean {
  return error instanceof ApiError && error.status === HttpStatus.FORBIDDEN
}
