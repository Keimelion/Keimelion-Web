'use client'

import { useQueryClient } from '@tanstack/react-query'
import { CATALOG_QUERY_KEY } from '@/features/browse/browse-query-keys'
import { MY_INVITES_QUERY_KEY } from '@/features/collaboration/collaboration'
import { MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'

export function useRefreshAfterInviteAnswer(): () => Promise<void> {
  const queryClient = useQueryClient()
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: MY_INVITES_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: MY_LISTS_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEY }),
    ])
  }
}
