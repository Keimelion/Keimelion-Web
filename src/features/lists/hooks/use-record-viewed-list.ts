'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { recordViewedList } from '@/data-access/users/users.api'
import { VIEWED_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'

export function useRecordViewedList(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (slug: string) => recordViewedList(slug),
    meta: { silent: true, skipUnauthorizedRedirect: true, skipEmailNotVerifiedRedirect: true },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: VIEWED_LISTS_QUERY_KEY }),
  })
}
