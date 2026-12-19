'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListDetailParsed, ListsCreateRequestInput } from '@keimelion/sdk/schemas'
import { createList } from '@/data-access/lists/lists.api'
import { askIfFirstList } from '@/features/lists/first-list-moment'
import { startEmptyGiftCache } from '@/features/lists/list-items-cache'
import { addListToCache } from '@/features/lists/lists-cache'
import { buildListDetailQueryKey } from '@/features/lists/lists-query-keys'

const NEW_LIST_ITEM_COUNT = 0

export function useCreateList(): UseMutationResult<
  ListDetailParsed,
  Error,
  ListsCreateRequestInput
> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ListsCreateRequestInput) => createList(input),
    meta: { silent: true },
    onSuccess: async (list) => {
      queryClient.setQueryData(buildListDetailQueryKey(list.id), list)
      startEmptyGiftCache(queryClient, list.id)
      void askIfFirstList()
      await addListToCache(queryClient, list, NEW_LIST_ITEM_COUNT)
    },
  })
}
