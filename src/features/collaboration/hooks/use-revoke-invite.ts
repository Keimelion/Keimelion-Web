'use client'

import type { UseMutationResult } from '@tanstack/react-query'
import { revokeListInvite } from '@/data-access/collaborators/collaborators.api'
import { useRemoveListMember } from '@/features/collaboration/hooks/use-remove-list-member'
import type { RemovalContext } from '@/features/collaboration/hooks/use-remove-list-member'
import type { OpenInvite } from '@/features/collaboration/list-members'
import { translate } from '@/lib/i18n/translate'

export function useRevokeInvite(
  listId: string,
): UseMutationResult<void, Error, OpenInvite, RemovalContext> {
  return useRemoveListMember<OpenInvite>({
    listId,
    remove: ({ inviteId }) => revokeListInvite({ listId, inviteId }),
    isRemoved: (collaborator, { inviteId }) => collaborator.inviteId === inviteId,
    describeSuccess: ({ email }) => ({
      title: translate('collaboration.revoke.done'),
      description: translate('collaboration.revoke.done_description', { email }),
    }),
    describeFailure: () => translate('collaboration.revoke.failed'),
  })
}
