'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { clearSession } from '@/data-access/_shared/auth-storage'
import { deleteMyAccount } from '@/data-access/users/users.api'
import { AppPaths } from '@/lib/app-paths'
import { navigateWithFullReload } from '@/lib/full-page-navigation'
import { forgetPendingInviteToken } from '@/lib/pending-invite'

export function useDeleteAccount(): UseMutationResult<void, Error, void> {
  return useMutation({
    mutationFn: deleteMyAccount,
    meta: { silent: true },
    onSuccess: () => {
      clearSession()
      forgetPendingInviteToken()
      navigateWithFullReload(AppPaths.GOODBYE)
    },
  })
}
