'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { deleteList } from '@/data-access/lists/lists.api'
import { removeListFromCache } from '@/features/lists/lists-cache'

export function useDeleteList(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (listId: string) => deleteList(listId),
    meta: { silent: true },
    onSuccess: (_result, listId) => removeListFromCache(queryClient, listId),
  })
}
