'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { deleteList } from '@/data-access/lists/lists.api'
import { CATALOG_QUERY_KEY } from '@/features/browse/browse-query-keys'
import { MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'

export function useDeleteList(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (listId: string) => deleteList(listId),
    meta: { silent: true },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MY_LISTS_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEY })
    },
  })
}
