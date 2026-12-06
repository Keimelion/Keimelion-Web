'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { duplicateList } from '@/data-access/lists/lists.api'
import type { DuplicateListInput } from '@/data-access/lists/lists.api'
import { CATALOG_QUERY_KEY } from '@/features/browse/browse-query-keys'
import { askIfFirstList } from '@/features/lists/first-list-moment'
import { buildListDetailQueryKey, MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'

export function useDuplicateList(): UseMutationResult<ListDetailParsed, Error, DuplicateListInput> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: DuplicateListInput) => duplicateList(input),
    meta: { silent: true },
    onSuccess: (list) => {
      queryClient.setQueryData(buildListDetailQueryKey(list.id), list)
      void queryClient.invalidateQueries({ queryKey: MY_LISTS_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEY })
      void askIfFirstList()
    },
  })
}
