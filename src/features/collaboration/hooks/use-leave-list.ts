'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { leaveList } from '@/data-access/collaborators/collaborators.api'
import { resolveMemberActionErrorId } from '@/features/collaboration/collaboration-errors'
import { CATALOG_QUERY_KEY } from '@/features/browse/browse-query-keys'
import { buildListDetailQueryKey, MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import { isSessionEnded } from '@/lib/api-errors'
import { AppPaths } from '@/lib/app-paths'
import { translate } from '@/lib/i18n/translate'
import { notifyError, notifySuccess } from '@/lib/notify'

interface LeaveListInput {
  listId: string
  listTitle: string
}

export function useLeaveList(): UseMutationResult<void, Error, LeaveListInput> {
  const queryClient = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: ({ listId }: LeaveListInput) => leaveList(listId),
    meta: { silent: true },
    onSuccess: async (_result, { listId, listTitle }) => {
      notifySuccess({ title: translate('collaboration.leave.done', { list: listTitle }) })
      router.replace(AppPaths.LISTS)
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: buildListDetailQueryKey(listId),
          refetchType: 'none',
        }),
        queryClient.invalidateQueries({ queryKey: MY_LISTS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEY }),
      ])
    },
    onError: (error) => {
      if (isSessionEnded(error)) return
      notifyError({
        title: translate('collaboration.leave.failed'),
        description: translate(resolveMemberActionErrorId(error)),
      })
    },
  })
}
