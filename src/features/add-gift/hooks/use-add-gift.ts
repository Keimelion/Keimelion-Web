'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { addListItem } from '@/data-access/lists/lists.api'
import type { AddedListItem } from '@/data-access/lists/lists.api'
import type { AddGiftRequest } from '@/features/add-gift/add-gift'
import { putGiftInCache, refreshListItems } from '@/features/lists/list-items-cache'
import type { GiftProduct } from '@/features/lists/list-items-cache'

export function useAddGift(
  listId: string,
): UseMutationResult<AddedListItem, Error, AddGiftRequest> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ product, photo }: AddGiftRequest) =>
      addListItem({ listId, product, image: photo }),
    meta: { silent: true },
    onSuccess: async (listItem) => {
      await putGiftInCache(queryClient, listItem, toGiftProduct(listItem))
      await refreshListItems(queryClient, listId)
    },
  })
}

function toGiftProduct({ item, source }: AddedListItem): GiftProduct {
  return { ...item, sources: source === null ? [] : [source], categories: [], tags: [] }
}
