'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateListItemSortOrder } from '@/data-access/list-items/list-items.api'
import { applySortOrderUpdates, computeSortOrderUpdates } from '@/features/list-editor/item-order'
import type { SortOrderUpdate } from '@/features/list-editor/item-order'
import { buildPublicListQueryKey } from '@/features/public-list/hooks/use-public-list'
import type { PublicList, PublicListItem } from '@/features/public-list/public-list'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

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
  const mutation = useMutation<unknown, Error, ReorderVariables, ReorderContext>({
    mutationFn: ({ updates }) => saveSortOrders(updates),
    meta: { silent: true },
    onMutate: async ({ orderedItems, updates }) => {
      await queryClient.cancelQueries({ queryKey })
      const previousList = queryClient.getQueryData<PublicList>(queryKey)
      if (previousList !== undefined) {
        queryClient.setQueryData<PublicList>(queryKey, {
          ...previousList,
          items: applySortOrderUpdates(orderedItems, updates),
        })
      }
      return { previousList }
    },
    onError: async (_error, _variables, context) => {
      if (context?.previousList !== undefined) {
        queryClient.setQueryData(queryKey, context.previousList)
      }
      notifyError({ title: translate('lists.editor.reorder_error') })
      await queryClient.invalidateQueries({ queryKey })
    },
  })
  return {
    reorderItems: (orderedItems, movedItemId) => {
      const updates = computeSortOrderUpdates(orderedItems, movedItemId)
      mutation.mutate({ orderedItems, updates })
    },
  }
}

async function saveSortOrders(updates: readonly SortOrderUpdate[]): Promise<unknown> {
  return Promise.all(updates.map(({ id, sortOrder }) => updateListItemSortOrder(id, sortOrder)))
}
