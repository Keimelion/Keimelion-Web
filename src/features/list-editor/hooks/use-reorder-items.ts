'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { reorderListItems } from '@/data-access/lists/lists.api'
import type { EditorItem, EditorItems } from '@/features/list-editor/list-editor'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

const REORDER_MUTATION_KEY = 'reorder-list-items'

interface ReorderContext {
  previousList: EditorItems | undefined
}

interface ItemsReordering {
  reorderItems: (orderedItems: readonly EditorItem[]) => void
}

export function useReorderItems(listId: string): ItemsReordering {
  const queryClient = useQueryClient()
  const queryKey = buildListItemsQueryKey(listId)
  const mutationKey = [REORDER_MUTATION_KEY, listId]
  const mutation = useMutation<unknown, Error, readonly EditorItem[], ReorderContext>({
    mutationKey,
    scope: { id: `${REORDER_MUTATION_KEY}:${listId}` },
    mutationFn: (orderedItems) =>
      reorderListItems({ listId, listItemIds: orderedItems.map(({ id }) => id) }),
    meta: { silent: true },
    onMutate: async (orderedItems) => {
      await queryClient.cancelQueries({ queryKey })
      const previousList = queryClient.getQueryData<EditorItems>(queryKey)
      queryClient.setQueryData<EditorItems>(queryKey, (currentList) =>
        currentList === undefined ? currentList : { ...currentList, items: [...orderedItems] },
      )
      return { previousList }
    },
    onError: (_error, _variables, context) => {
      const isOnlyReorder = queryClient.isMutating({ mutationKey }) <= 1
      if (isOnlyReorder && context?.previousList !== undefined) {
        queryClient.setQueryData(queryKey, context.previousList)
      }
      notifyError({ title: translate('lists.editor.reorder_error') })
    },
    onSettled: async () => {
      const isLastReorder = queryClient.isMutating({ mutationKey }) <= 1
      if (!isLastReorder) return
      await queryClient.invalidateQueries({ queryKey })
    },
  })
  return {
    reorderItems: (orderedItems) => {
      mutation.mutate(orderedItems)
    },
  }
}
