'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListItemDetailParsed, ListsAddItemByIdRequestInput } from '@keimelion/sdk/schemas'
import { updateListItemQuantity } from '@/data-access/list-items/list-items.api'
import { addCatalogItemToList } from '@/data-access/lists/lists.api'
import { readAlreadyInList } from '@/features/add-gift/add-gift'
import { isAlreadyInListError } from '@/features/browse/browse'
import { rememberLastUsedList } from '@/features/lists/last-used-list'
import { putGiftInCache, refreshListItems } from '@/features/lists/list-items-cache'
import type { GiftProduct } from '@/features/lists/list-items-cache'

export interface AddToListTarget {
  id: string
  title: string
}

export type ItemToAdd = Omit<ListsAddItemByIdRequestInput, 'quantityDesired'>

export interface AddToListRequest {
  list: AddToListTarget
  item: ItemToAdd
  product: GiftProduct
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
    onSuccess: async (listItem, { list, product }) => {
      rememberLastUsedList(userId, list.id)
      await putGiftInCache(queryClient, listItem, product)
      void refreshListItems(queryClient, list.id)
    },
    onError: (error, { list }) => {
      if (isAlreadyInListError(error)) void refreshListItems(queryClient, list.id)
    },
  })
}
