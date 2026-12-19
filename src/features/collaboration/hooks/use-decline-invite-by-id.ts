'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { declineListInviteById } from '@/data-access/collaborators/collaborators.api'
import {
  isFinalInviteError,
  resolveInviteResponseErrorId,
} from '@/features/collaboration/collaboration-errors'
import {
  MY_INVITES_COUNT_QUERY_KEY,
  MY_INVITES_LIST_QUERY_KEY,
  MY_INVITES_QUERY_KEY,
  removeInviteFromPages,
} from '@/features/collaboration/collaboration'
import type { MyInvitesPages, ReceivedInvite } from '@/features/collaboration/collaboration'
import { isSessionEnded } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import { notifyError, notifySuccess } from '@/lib/notify'

interface DeclineContext {
  previousInvites: MyInvitesPages | undefined
  previousCount: number | undefined
}

export function useDeclineInviteById(): UseMutationResult<
  void,
  Error,
  ReceivedInvite,
  DeclineContext
> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (invite: ReceivedInvite) => declineListInviteById(invite.id),
    meta: { silent: true },
    onMutate: async (invite) => {
      await queryClient.cancelQueries({ queryKey: MY_INVITES_QUERY_KEY })
      const previousInvites = queryClient.getQueryData<MyInvitesPages>(MY_INVITES_LIST_QUERY_KEY)
      const previousCount = queryClient.getQueryData<number>(MY_INVITES_COUNT_QUERY_KEY)
      queryClient.setQueryData<MyInvitesPages>(MY_INVITES_LIST_QUERY_KEY, (data) =>
        removeInviteFromPages(data, invite.id),
      )
      queryClient.setQueryData<number>(MY_INVITES_COUNT_QUERY_KEY, (count) =>
        count === undefined ? count : Math.max(0, count - 1),
      )
      return { previousInvites, previousCount }
    },
    onSuccess: (_result, invite) => {
      notifySuccess({
        title: translate('collaboration.invitations.declined', { list: invite.list.title }),
      })
    },
    onError: (error, _invite, context) => {
      if (!isFinalInviteError(error) && context !== undefined) {
        queryClient.setQueryData(MY_INVITES_LIST_QUERY_KEY, context.previousInvites)
        queryClient.setQueryData(MY_INVITES_COUNT_QUERY_KEY, context.previousCount)
      }
      if (isSessionEnded(error)) return
      notifyError({
        title: translate('collaboration.invitations.decline_failed'),
        description: translate(resolveInviteResponseErrorId(error)),
      })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: MY_INVITES_QUERY_KEY }),
  })
}
