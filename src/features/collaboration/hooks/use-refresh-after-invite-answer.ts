'use client'

import { useQueryClient } from '@tanstack/react-query'
import { MY_INVITES_QUERY_KEY } from '@/features/collaboration/collaboration'
import { MY_LISTS_QUERY_KEY, VIEWED_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'

export function useRefreshAfterInviteAnswer(): () => Promise<void> {
  const queryClient = useQueryClient()
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: MY_INVITES_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: MY_LISTS_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: VIEWED_LISTS_QUERY_KEY }),
    ])
  }
}
