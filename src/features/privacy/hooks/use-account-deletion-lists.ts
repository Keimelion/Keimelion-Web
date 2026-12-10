'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { PAGINATION_MAX_LIMIT } from '@keimelion/sdk/schemas'
import type { ListsListResponseParsed } from '@keimelion/sdk/schemas'
import { fetchLists } from '@/data-access/lists/lists.api'
import { MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'

const ACCOUNT_DELETION_LISTS_QUERY_KEY = [...MY_LISTS_QUERY_KEY, 'account-deletion'] as const
const FIRST_PAGE = 1
const TITLE_ORDER = 'title:asc'
const ALWAYS_STALE = 0

export function useAccountDeletionLists(): UseQueryResult<ListsListResponseParsed> {
  return useQuery({
    queryKey: ACCOUNT_DELETION_LISTS_QUERY_KEY,
    queryFn: () => fetchLists({ page: FIRST_PAGE, limit: PAGINATION_MAX_LIMIT, sort: TITLE_ORDER }),
    staleTime: ALWAYS_STALE,
  })
}
