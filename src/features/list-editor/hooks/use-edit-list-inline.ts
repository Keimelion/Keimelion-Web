'use client'

import type { ListDetailParsed, ListsUpdateRequestInput } from '@keimelion/sdk/schemas'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { updateList } from '@/data-access/lists/lists.api'
import { resolveListFormError } from '@/features/lists/list-form'
import { replaceListInCache } from '@/features/lists/lists-cache'
import { buildListDetailQueryKey } from '@/features/lists/lists-query-keys'
import { isSessionEnded } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

type InlineListChanges = Pick<ListsUpdateRequestInput, 'title' | 'description' | 'eventDate'>

interface InlineEditContext {
  previousList: ListDetailParsed | undefined
}

export function useEditListInline(
  listId: string,
): UseMutationResult<ListDetailParsed, Error, InlineListChanges, InlineEditContext> {
  const queryClient = useQueryClient()
  const queryKey = buildListDetailQueryKey(listId)
  return useMutation({
    mutationFn: (changes: InlineListChanges) => updateList({ listId, changes, coverImage: null }),
    meta: { silent: true },
    onMutate: async (changes) => {
      await queryClient.cancelQueries({ queryKey })
      const previousList = queryClient.getQueryData<ListDetailParsed>(queryKey)
      queryClient.setQueryData<ListDetailParsed>(queryKey, (list) =>
        list === undefined ? list : applyInlineChanges(list, changes),
      )
      return { previousList }
    },
    onSuccess: async (list) => {
      queryClient.setQueryData(queryKey, list)
      await replaceListInCache(queryClient, list)
    },
    onError: (error, _changes, context) => {
      if (context?.previousList !== undefined) {
        queryClient.setQueryData(queryKey, context.previousList)
      }
      if (isSessionEnded(error)) return
      notifyError({
        title: translate('lists.editor.inline.save_failed'),
        description: resolveListFormError(error).message,
      })
    },
  })
}

function applyInlineChanges(list: ListDetailParsed, changes: InlineListChanges): ListDetailParsed {
  return {
    ...list,
    title: changes.title ?? list.title,
    description: changes.description === undefined ? list.description : changes.description,
    eventDate: changes.eventDate === undefined ? list.eventDate : changes.eventDate,
  }
}
