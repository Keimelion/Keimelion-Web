'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { CollaboratorDetailParsed } from '@keimelion/sdk/schemas'
import { resendListInvite } from '@/data-access/collaborators/collaborators.api'
import {
  readResendWaitMinutes,
  resolveResendErrorId,
} from '@/features/collaboration/collaboration-errors'
import type { OpenInvite } from '@/features/collaboration/list-members'
import { buildListDetailQueryKey } from '@/features/lists/lists-query-keys'
import { isSessionEnded } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import { notifyError, notifySuccess, notifyWarning } from '@/lib/notify'

export function useResendInvite(
  listId: string,
): UseMutationResult<CollaboratorDetailParsed, Error, OpenInvite> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ inviteId }: OpenInvite) => resendListInvite({ listId, inviteId }),
    meta: { silent: true },
    onSuccess: async (_invite, { email }) => {
      notifySuccess({
        title: translate('collaboration.resend.sent', { email }),
        description: translate('collaboration.resend.previous_link'),
      })
      await queryClient.invalidateQueries({ queryKey: buildListDetailQueryKey(listId) })
    },
    onError: async (error) => {
      if (isSessionEnded(error)) return
      const waitMinutes = readResendWaitMinutes(error)
      if (waitMinutes !== null) {
        notifyWarning({
          title: translate('collaboration.resend.too_soon_title'),
          description: translate('collaboration.resend.too_soon', { minutes: waitMinutes }),
        })
        return
      }
      notifyError({
        title: translate('collaboration.resend.failed'),
        description: translate(resolveResendErrorId(error)),
      })
      await queryClient.invalidateQueries({ queryKey: buildListDetailQueryKey(listId) })
    },
  })
}
