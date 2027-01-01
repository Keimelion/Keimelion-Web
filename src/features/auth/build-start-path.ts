import type { ExternalAttempt } from '@/features/auth/external-sign-in'
import { AppPaths, buildLinkedAccountsPath } from '@/lib/app-paths'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'

export function buildStartPath(
  { startPath, returnPath }: ExternalAttempt,
  failureParams?: Record<string, string>,
): string {
  if (startPath === AppPaths.PROFILE) return buildLinkedAccountsPath(failureParams)
  return buildAuthPathKeepingReturn(startPath, returnPath, failureParams)
}
