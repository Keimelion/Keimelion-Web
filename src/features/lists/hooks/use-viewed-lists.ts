'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query'
import type { UsersListViewedListsResponseParsed } from '@keimelion/sdk/schemas'
import { fetchViewedLists } from '@/data-access/users/users.api'
import { VIEWED_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'

const FIRST_PAGE = 1
const PAGE_SIZE = 12
const ALWAYS_STALE = 0

export function useViewedLists(): UseInfiniteQueryResult<
  InfiniteData<UsersListViewedListsResponseParsed>
> {
  return useInfiniteQuery({
    queryKey: VIEWED_LISTS_QUERY_KEY,
    queryFn: ({ pageParam }) => fetchViewedLists({ page: pageParam, limit: PAGE_SIZE }),
    initialPageParam: FIRST_PAGE,
    getNextPageParam: ({ pagination }) =>
      pagination.page < pagination.totalPages ? pagination.page + 1 : null,
    staleTime: ALWAYS_STALE,
  })
}
