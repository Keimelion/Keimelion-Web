'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListItemDetailParsed, ListsAddItemByIdRequestInput } from '@keimelion/sdk/schemas'
import { updateListItemQuantity } from '@/data-access/list-items/list-items.api'
import { addCatalogItemToList } from '@/data-access/lists/lists.api'
import { readAlreadyInList } from '@/features/add-gift/add-gift'
import { isAlreadyInListError } from '@/features/browse/browse'
import { CATALOG_QUERY_KEY } from '@/features/browse/browse-query-keys'
import { rememberLastUsedList } from '@/features/lists/last-used-list'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'

export interface AddToListTarget {
  id: string
  title: string
}

export type ItemToAdd = Omit<ListsAddItemByIdRequestInput, 'quantityDesired'>

export interface AddToListRequest {
  list: AddToListTarget
  item: ItemToAdd
  quantityDesired: number
  isAddingMore: boolean
}

export function useAddToList(
  userId: string,
): UseMutationResult<ListItemDetailParsed, Error, AddToListRequest> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ list, item, quantityDesired, isAddingMore }: AddToListRequest) => {
      try {
        return await addCatalogItemToList({ listId: list.id, item: { ...item, quantityDesired } })
      } catch (error) {
        const existing = isAddingMore ? readAlreadyInList(error) : null
        if (existing === null) throw error
        return updateListItemQuantity(
          existing.listItemId,
          existing.quantityDesired + quantityDesired,
        )
      }
    },
    meta: { silent: true },
    onSuccess: async (_listItem, { list }) => {
      rememberLastUsedList(userId, list.id)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: buildListItemsQueryKey(list.id) }),
        queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEY }),
      ])
    },
    onError: (error) => {
      if (isAlreadyInListError(error))
        void queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEY })
    },
  })
}
