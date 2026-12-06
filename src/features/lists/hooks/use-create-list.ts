'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListDetailParsed, ListsCreateRequestInput } from '@keimelion/sdk/schemas'
import { createList } from '@/data-access/lists/lists.api'
import { askIfFirstList } from '@/features/lists/first-list-moment'
import { buildListDetailQueryKey, MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'

export function useCreateList(): UseMutationResult<
  ListDetailParsed,
  Error,
  ListsCreateRequestInput
> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ListsCreateRequestInput) => createList(input),
    meta: { silent: true },
    onSuccess: (list) => {
      queryClient.setQueryData(buildListDetailQueryKey(list.id), list)
      void queryClient.invalidateQueries({ queryKey: MY_LISTS_QUERY_KEY })
      void askIfFirstList()
    },
  })
}
