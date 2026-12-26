'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { clearSession, getRefreshToken } from '@/data-access/_shared/auth-storage'
import { logout } from '@/data-access/auth/auth.api'
import { AppPaths } from '@/lib/app-paths'
import { replaceWithFullReload } from '@/lib/full-page-navigation'
import { forgetPendingInviteToken } from '@/lib/pending-invite'

export interface LogoutDestination {
  path: string
  keepsPendingInvite: boolean
}

const LOG_OUT_TO_HOME: LogoutDestination = { path: AppPaths.HOME, keepsPendingInvite: false }

export function useLogout(
  destination: LogoutDestination = LOG_OUT_TO_HOME,
): UseMutationResult<void, Error, void> {
  return useMutation({
    mutationFn: () => logout(getRefreshToken()),
    meta: { silent: true, skipUnauthorizedRedirect: true, skipEmailNotVerifiedRedirect: true },
    onSettled: () => {
      clearSession()
      if (!destination.keepsPendingInvite) forgetPendingInviteToken()
      replaceWithFullReload(destination.path)
    },
  })
}
