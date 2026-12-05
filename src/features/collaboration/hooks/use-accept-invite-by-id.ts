'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { CollaboratorsAcceptInviteResponseParsed } from '@keimelion/sdk/schemas'
import { useRouter } from 'next/navigation'
import { acceptListInviteById } from '@/data-access/collaborators/collaborators.api'
import {
  isFinalInviteError,
  resolveInviteResponseErrorId,
} from '@/features/collaboration/collaboration-errors'
import { MY_INVITES_QUERY_KEY } from '@/features/collaboration/collaboration'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import { useRefreshAfterInviteAnswer } from '@/features/collaboration/hooks/use-refresh-after-invite-answer'
import { isSessionEnded } from '@/lib/api-errors'
import { buildListPath } from '@/lib/app-paths'
import { translate } from '@/lib/i18n/translate'
import { notifyError, notifySuccess } from '@/lib/notify'

export function useAcceptInviteById(): UseMutationResult<
  CollaboratorsAcceptInviteResponseParsed,
  Error,
  ReceivedInvite
> {
  const queryClient = useQueryClient()
  const router = useRouter()
  const refreshAfterInviteAnswer = useRefreshAfterInviteAnswer()
  return useMutation({
    mutationFn: (invite: ReceivedInvite) => acceptListInviteById(invite.id),
    meta: { silent: true, skipEmailNotVerifiedRedirect: true },
    onSuccess: async ({ invite: membership }, invite) => {
      notifySuccess({
        title: translate('collaboration.invitations.joined', { list: invite.list.title }),
      })
      router.push(buildListPath(membership.listId))
      await refreshAfterInviteAnswer()
    },
    onError: async (error) => {
      if (isSessionEnded(error)) return
      notifyError({
        title: translate('collaboration.invitations.accept_failed'),
        description: translate(resolveInviteResponseErrorId(error)),
      })
      if (isFinalInviteError(error)) {
        await queryClient.invalidateQueries({ queryKey: MY_INVITES_QUERY_KEY })
      }
    },
  })
}
