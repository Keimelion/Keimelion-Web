'use client'

import type { UseMutationResult } from '@tanstack/react-query'
import { removeListEditor } from '@/data-access/collaborators/collaborators.api'
import { useRemoveListMember } from '@/features/collaboration/hooks/use-remove-list-member'
import type { RemovalContext } from '@/features/collaboration/hooks/use-remove-list-member'
import type { ListEditor } from '@/features/collaboration/list-members'
import { translate } from '@/lib/i18n/translate'

export function useRemoveEditor(
  listId: string,
): UseMutationResult<void, Error, ListEditor, RemovalContext> {
  return useRemoveListMember<ListEditor>({
    listId,
    remove: ({ userId }) => removeListEditor({ listId, userId }),
    isRemoved: (collaborator, { userId }) => collaborator.user?.id === userId,
    describeSuccess: ({ name }) => ({ title: translate('collaboration.remove.done', { name }) }),
    describeFailure: ({ name }) => translate('collaboration.remove.failed', { name }),
  })
}
