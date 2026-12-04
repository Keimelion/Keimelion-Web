'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListItemDetailParsed } from '@keimelion/sdk/schemas'
import { updateListItemQuantity } from '@/data-access/list-items/list-items.api'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'

interface GiftQuantityChange {
  listItemId: string
  quantityDesired: number
}

export function useUpdateGiftQuantity(
  listId: string,
): UseMutationResult<ListItemDetailParsed, Error, GiftQuantityChange> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ listItemId, quantityDesired }: GiftQuantityChange) =>
      updateListItemQuantity(listItemId, quantityDesired),
    meta: { silent: true },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: buildListItemsQueryKey(listId) })
    },
  })
}
