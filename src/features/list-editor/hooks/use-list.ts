'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { fetchList } from '@/data-access/lists/lists.api'

const LIST_DETAIL_QUERY_KEY = ['lists', 'detail'] as const

export function useList(listId: string): UseQueryResult<ListDetailParsed> {
  return useQuery({
    queryKey: [...LIST_DETAIL_QUERY_KEY, listId],
    queryFn: () => fetchList(listId),
  })
}
