'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListItemDetailParsed, ListsAddItemByIdRequestInput } from '@keimelion/sdk/schemas'
import { addCatalogItemToList } from '@/data-access/lists/lists.api'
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
}

export function useAddToList(
  userId: string,
): UseMutationResult<ListItemDetailParsed, Error, AddToListRequest> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ list, item, quantityDesired }: AddToListRequest) =>
      addCatalogItemToList({ listId: list.id, item: { ...item, quantityDesired } }),
    meta: { silent: true },
    onSuccess: async (_listItem, { list }) => {
      rememberLastUsedList(userId, list.id)
      await queryClient.invalidateQueries({ queryKey: buildListItemsQueryKey(list.id) })
    },
  })
}
