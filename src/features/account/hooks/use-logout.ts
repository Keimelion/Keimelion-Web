'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { clearSession, getRefreshToken } from '@/data-access/_shared/auth-storage'
import { logout } from '@/data-access/auth/auth.api'
import { AppPaths } from '@/lib/app-paths'
import { getActiveLocale } from '@/lib/i18n/active-locale'
import { localizePath } from '@/lib/i18n/localized-path'
import { forgetPendingInviteToken } from '@/lib/pending-invite'

export interface LogoutDestination {
  path: string
  keepsPendingInvite: boolean
}

const LOG_OUT_TO_HOME: LogoutDestination = { path: AppPaths.HOME, keepsPendingInvite: false }

export function useLogout(
  destination: LogoutDestination = LOG_OUT_TO_HOME,
): UseMutationResult<void, Error, void> {
  const queryClient = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: () => logout(getRefreshToken()),
    meta: { silent: true, skipUnauthorizedRedirect: true, skipEmailNotVerifiedRedirect: true },
    onSettled: () => {
      clearSession()
      if (!destination.keepsPendingInvite) forgetPendingInviteToken()
      queryClient.clear()
      router.replace(localizePath(destination.path, getActiveLocale()))
      router.refresh()
    },
  })
}
