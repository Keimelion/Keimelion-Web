'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateListItemSortOrder } from '@/data-access/list-items/list-items.api'
import { applySortOrderUpdates, computeSortOrderUpdates } from '@/features/list-editor/item-order'
import type { SortOrderUpdate } from '@/features/list-editor/item-order'
import type { EditorItems } from '@/features/list-editor/list-editor'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'
import type { PublicListItem } from '@/features/public-list/public-list'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

const REORDER_MUTATION_KEY = 'reorder-list-items'

const MAX_CONCURRENT_SAVES = 4

interface ReorderVariables {
  orderedItems: readonly PublicListItem[]
  updates: readonly SortOrderUpdate[]
}

interface ReorderContext {
  previousList: EditorItems | undefined
}

interface ItemsReordering {
  reorderItems: (orderedItems: readonly PublicListItem[], movedItemId: string) => void
}

export function useReorderItems(listId: string): ItemsReordering {
  const queryClient = useQueryClient()
  const queryKey = buildListItemsQueryKey(listId)
  const mutationKey = [REORDER_MUTATION_KEY, listId]
  const mutation = useMutation<unknown, Error, ReorderVariables, ReorderContext>({
    mutationKey,
    scope: { id: `${REORDER_MUTATION_KEY}:${listId}` },
    mutationFn: ({ updates }) => saveSortOrders(updates),
    meta: { silent: true },
    onMutate: async ({ orderedItems, updates }) => {
      await queryClient.cancelQueries({ queryKey })
      const previousList = queryClient.getQueryData<EditorItems>(queryKey)
      queryClient.setQueryData<EditorItems>(queryKey, (currentList) =>
        currentList === undefined
          ? currentList
          : { ...currentList, items: applySortOrderUpdates(orderedItems, updates) },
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
    reorderItems: (orderedItems, movedItemId) => {
      const updates = computeSortOrderUpdates(orderedItems, movedItemId)
      if (updates.length === 0) return
      mutation.mutate({ orderedItems, updates })
    },
  }
}

async function saveSortOrders(updates: readonly SortOrderUpdate[]): Promise<void> {
  const batches = Array.from(
    { length: Math.ceil(updates.length / MAX_CONCURRENT_SAVES) },
    (_batch, position) =>
      updates.slice(position * MAX_CONCURRENT_SAVES, (position + 1) * MAX_CONCURRENT_SAVES),
  )
  for (const batch of batches) {
    await Promise.all(batch.map(({ id, sortOrder }) => updateListItemSortOrder(id, sortOrder)))
  }
}
