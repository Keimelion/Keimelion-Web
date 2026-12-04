'use client'

import { ErrorCode, ListVisibilities } from '@keimelion/sdk/enums'
import type { ListVisibility } from '@keimelion/sdk/enums'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { setListVisibility } from '@/data-access/lists/lists.api'
import { buildListDetailQueryKey, MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import { hasErrorCode, isConnectionError, isSessionEnded } from '@/lib/api-errors'
import type { MessageId } from '@/lib/i18n/messages'
import { translate } from '@/lib/i18n/translate'
import { notifyError, notifySuccess } from '@/lib/notify'

interface VisibilityContext {
  previousList: ListDetailParsed | undefined
}

export function useSetListVisibility(
  listId: string,
): UseMutationResult<ListDetailParsed, Error, ListVisibility, VisibilityContext> {
  const queryClient = useQueryClient()
  const queryKey = buildListDetailQueryKey(listId)
  return useMutation({
    mutationFn: (visibility: ListVisibility) => setListVisibility({ listId, visibility }),
    meta: { silent: true },
    onMutate: async (visibility) => {
      await queryClient.cancelQueries({ queryKey })
      const previousList = queryClient.getQueryData<ListDetailParsed>(queryKey)
      queryClient.setQueryData<ListDetailParsed>(queryKey, (list) =>
        list === undefined ? list : { ...list, visibility },
      )
      return { previousList }
    },
    onSuccess: (list) => {
      queryClient.setQueryData(queryKey, list)
      notifyVisibilityChanged(list.visibility)
    },
    onError: (error, _visibility, context) => {
      if (context?.previousList !== undefined) {
        queryClient.setQueryData(queryKey, context.previousList)
      }
      if (isSessionEnded(error)) return
      notifyError({
        title: translate('share.visibility.failed'),
        description: translate(resolveVisibilityErrorId(error)),
      })
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: MY_LISTS_QUERY_KEY })
    },
  })
}

function notifyVisibilityChanged(visibility: ListVisibility): void {
  if (visibility === ListVisibilities.PUBLIC) {
    notifySuccess({
      title: translate('share.visibility.made_public'),
      description: translate('share.visibility.made_public_description'),
    })
    return
  }
  notifySuccess({ title: translate('share.visibility.made_private') })
}

function resolveVisibilityErrorId(error: Error): MessageId {
  if (hasErrorCode(error, ErrorCode.FORBIDDEN)) return 'share.visibility.owner_only'
  if (hasErrorCode(error, ErrorCode.NOT_FOUND)) return 'share.visibility.list_gone'
  if (isConnectionError(error)) return 'share.visibility.connection'
  return 'share.visibility.server'
}
