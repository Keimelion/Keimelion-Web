'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { resolveMemberActionErrorId } from '@/features/collaboration/collaboration-errors'
import { buildListDetailQueryKey, MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import { isSessionEnded } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import type { NotifyInput } from '@/lib/notify'
import { notifyError, notifySuccess } from '@/lib/notify'

type Collaborator = ListDetailParsed['collaborators'][number]

export interface RemovalContext {
  previousList: ListDetailParsed | undefined
}

export interface ListMemberRemoval<TMember> {
  listId: string
  remove: (member: TMember) => Promise<void>
  isRemoved: (collaborator: Collaborator, member: TMember) => boolean
  describeSuccess: (member: TMember) => NotifyInput
  describeFailure: (member: TMember) => string
}

export function useRemoveListMember<TMember>({
  listId,
  remove,
  isRemoved,
  describeSuccess,
  describeFailure,
}: ListMemberRemoval<TMember>): UseMutationResult<void, Error, TMember, RemovalContext> {
  const queryClient = useQueryClient()
  const queryKey = buildListDetailQueryKey(listId)
  return useMutation({
    mutationFn: remove,
    meta: { silent: true },
    onMutate: async (member) => {
      await queryClient.cancelQueries({ queryKey })
      const previousList = queryClient.getQueryData<ListDetailParsed>(queryKey)
      queryClient.setQueryData<ListDetailParsed>(queryKey, (list) =>
        list === undefined
          ? list
          : {
              ...list,
              collaborators: list.collaborators.filter(
                (collaborator) => !isRemoved(collaborator, member),
              ),
            },
      )
      return { previousList }
    },
    onSuccess: (_result, member) => {
      notifySuccess(describeSuccess(member))
    },
    onError: (error, member, context) => {
      if (context?.previousList !== undefined) {
        queryClient.setQueryData(queryKey, context.previousList)
      }
      if (isSessionEnded(error)) return
      notifyError({
        title: describeFailure(member),
        description: translate(resolveMemberActionErrorId(error)),
      })
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: MY_LISTS_QUERY_KEY }),
      ]),
  })
}
