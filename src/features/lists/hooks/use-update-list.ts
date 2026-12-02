'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { updateList } from '@/data-access/lists/lists.api'
import type { UpdateListInput } from '@/data-access/lists/lists.api'
import { buildListDetailQueryKey, MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'

export function useUpdateList(): UseMutationResult<ListDetailParsed, Error, UpdateListInput> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateListInput) => updateList(input),
    meta: { silent: true },
    onSuccess: (list) => {
      queryClient.setQueryData(buildListDetailQueryKey(list.id), list)
      void queryClient.invalidateQueries({ queryKey: MY_LISTS_QUERY_KEY })
    },
  })
}
