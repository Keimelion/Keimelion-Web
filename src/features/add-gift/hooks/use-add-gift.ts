'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListItemDetailParsed } from '@keimelion/sdk/schemas'
import { addListItem } from '@/data-access/lists/lists.api'
import type { AddGiftRequest } from '@/features/add-gift/add-gift'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'

export function useAddGift(
  listId: string,
): UseMutationResult<ListItemDetailParsed, Error, AddGiftRequest> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ product, photo }: AddGiftRequest) =>
      addListItem({ listId, product, image: photo }),
    meta: { silent: true },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: buildListItemsQueryKey(listId) })
    },
  })
}
