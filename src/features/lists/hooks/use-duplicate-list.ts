'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { duplicateList } from '@/data-access/lists/lists.api'
import type { DuplicateListInput } from '@/data-access/lists/lists.api'
import { askIfFirstList } from '@/features/lists/first-list-moment'
import { addListToCache, readCachedItemCount } from '@/features/lists/lists-cache'
import { buildListDetailQueryKey } from '@/features/lists/lists-query-keys'

const UNKNOWN_COPY_ITEM_COUNT = 0

export function useDuplicateList(): UseMutationResult<ListDetailParsed, Error, DuplicateListInput> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: DuplicateListInput) => duplicateList(input),
    meta: { silent: true },
    onSuccess: async (list, { listId }) => {
      queryClient.setQueryData(buildListDetailQueryKey(list.id), list)
      void askIfFirstList()
      const sourceItemCount = readCachedItemCount(queryClient, listId)
      await addListToCache(queryClient, list, sourceItemCount ?? UNKNOWN_COPY_ITEM_COUNT)
    },
  })
}
