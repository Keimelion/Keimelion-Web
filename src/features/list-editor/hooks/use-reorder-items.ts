'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateListItemSortOrder } from '@/data-access/list-items/list-items.api'
import { applySortOrderUpdates, computeSortOrderUpdates } from '@/features/list-editor/item-order'
import type { SortOrderUpdate } from '@/features/list-editor/item-order'
import { buildPublicListQueryKey } from '@/features/public-list/hooks/use-public-list'
import type { PublicList, PublicListItem } from '@/features/public-list/public-list'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

const REORDER_MUTATION_KEY = 'reorder-list-items'

const MAX_CONCURRENT_SAVES = 4

interface ReorderVariables {
  orderedItems: readonly PublicListItem[]
  updates: readonly SortOrderUpdate[]
}

interface ReorderContext {
  previousList: PublicList | undefined
}

interface ItemsReordering {
  reorderItems: (orderedItems: readonly PublicListItem[], movedItemId: string) => void
}

export function useReorderItems(slug: string): ItemsReordering {
  const queryClient = useQueryClient()
  const queryKey = buildPublicListQueryKey(slug)
  const mutationKey = [REORDER_MUTATION_KEY, slug]
  const mutation = useMutation<unknown, Error, ReorderVariables, ReorderContext>({
    mutationKey,
    scope: { id: `${REORDER_MUTATION_KEY}:${slug}` },
    mutationFn: ({ updates }) => saveSortOrders(updates),
    meta: { silent: true },
    onMutate: async ({ orderedItems, updates }) => {
      await queryClient.cancelQueries({ queryKey })
      const previousList = queryClient.getQueryData<PublicList>(queryKey)
      queryClient.setQueryData<PublicList>(queryKey, (currentList) =>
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
