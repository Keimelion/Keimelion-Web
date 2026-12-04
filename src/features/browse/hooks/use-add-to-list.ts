'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListItemDetailParsed } from '@keimelion/sdk/schemas'
import { addCatalogItemToList } from '@/data-access/lists/lists.api'
import { rememberLastUsedList } from '@/features/lists/last-used-list'
import { buildPublicListQueryKey } from '@/features/public-list/hooks/use-public-list'

export interface AddToListTarget {
  id: string
  slug: string
  title: string
}

export interface AddToListRequest {
  list: AddToListTarget
  itemId: string
  quantityDesired: number
}

export function useAddToList(
  userId: string,
): UseMutationResult<ListItemDetailParsed, Error, AddToListRequest> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ list, itemId, quantityDesired }: AddToListRequest) =>
      addCatalogItemToList({ listId: list.id, item: { itemId, quantityDesired } }),
    meta: { silent: true },
    onSuccess: async (_listItem, { list }) => {
      rememberLastUsedList(userId, list.id)
      await queryClient.invalidateQueries({ queryKey: buildPublicListQueryKey(list.slug) })
    },
  })
}
