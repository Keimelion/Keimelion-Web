'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { updateList } from '@/data-access/lists/lists.api'
import type { UpdateListInput } from '@/data-access/lists/lists.api'
import { replaceListInCache } from '@/features/lists/lists-cache'
import { buildListDetailQueryKey } from '@/features/lists/lists-query-keys'

export function useUpdateList(): UseMutationResult<ListDetailParsed, Error, UpdateListInput> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateListInput) => updateList(input),
    meta: { silent: true },
    onSuccess: async (list) => {
      queryClient.setQueryData(buildListDetailQueryKey(list.id), list)
      await replaceListInCache(queryClient, list)
    },
  })
}
