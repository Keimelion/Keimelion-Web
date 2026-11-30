'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query'
import { PAGINATION_DEFAULT_LIMIT } from '@keimelion/sdk/schemas'
import type { ListsListResponseParsed } from '@keimelion/sdk/schemas'
import { useEffect } from 'react'
import { fetchLists } from '@/data-access/lists/lists.api'
import { hasVisibleList } from '@/features/lists/my-lists'

const LISTS_QUERY_KEY = ['lists'] as const

const MY_LISTS_QUERY_KEY = [...LISTS_QUERY_KEY, 'mine'] as const
const FIRST_PAGE = 1
const NEWEST_FIRST = 'createdAt:desc'

export function useMyLists(): UseInfiniteQueryResult<InfiniteData<ListsListResponseParsed>> {
  const listsQuery = useInfiniteQuery({
    queryKey: MY_LISTS_QUERY_KEY,
    queryFn: ({ pageParam }) =>
      fetchLists({ page: pageParam, limit: PAGINATION_DEFAULT_LIMIT, sort: NEWEST_FIRST }),
    initialPageParam: FIRST_PAGE,
    getNextPageParam: ({ pagination }) =>
      pagination.page < pagination.totalPages ? pagination.page + 1 : null,
  })
  const { data, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = listsQuery
  const lastPage = data?.pages.at(-1)
  const isLastPageHidden = lastPage !== undefined && !hasVisibleList(lastPage)
  const shouldSkipHiddenPage =
    isLastPageHidden && hasNextPage && !isFetchingNextPage && !isFetchNextPageError

  useEffect(() => {
    if (!shouldSkipHiddenPage) return
    void fetchNextPage()
  }, [shouldSkipHiddenPage, fetchNextPage])

  return listsQuery
}
