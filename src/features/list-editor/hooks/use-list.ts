'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { fetchList } from '@/data-access/lists/lists.api'
import { buildListDetailQueryKey } from '@/features/lists/lists-query-keys'

export function useList(listId: string): UseQueryResult<ListDetailParsed> {
  return useQuery({
    queryKey: buildListDetailQueryKey(listId),
    queryFn: () => fetchList(listId),
  })
}
