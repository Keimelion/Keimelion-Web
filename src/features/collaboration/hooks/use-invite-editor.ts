'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { CollaboratorDetailParsed } from '@keimelion/sdk/schemas'
import { inviteListEditor } from '@/data-access/collaborators/collaborators.api'
import { buildListDetailQueryKey, MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'

export function useInviteEditor(
  listId: string,
): UseMutationResult<CollaboratorDetailParsed, Error, string> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (email: string) => inviteListEditor({ listId, email }),
    meta: { silent: true },
    onSuccess: async (_invite, email) => {
      notifySuccess({
        title: translate('collaboration.invite.sent', { email }),
        description: translate('collaboration.invite.sent_description'),
      })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: buildListDetailQueryKey(listId) }),
        queryClient.invalidateQueries({ queryKey: MY_LISTS_QUERY_KEY }),
      ])
    },
  })
}
