'use client'

import { queryOptions, useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { PAGINATION_MAX_LIMIT } from '@keimelion/sdk/schemas'
import { fetchLists } from '@/data-access/lists/lists.api'
import { MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import { keepFirstOfEachList } from '@/features/lists/my-lists'
import type { MyList } from '@/features/lists/my-lists'

const FIRST_PAGE = 1
const NEWEST_FIRST = 'createdAt:desc'

export const MY_LISTS_QUERY_OPTIONS = queryOptions({
  queryKey: MY_LISTS_QUERY_KEY,
  queryFn: fetchEveryList,
})

export function useMyLists(): UseQueryResult<MyList[]> {
  return useQuery(MY_LISTS_QUERY_OPTIONS)
}

async function fetchEveryList(): Promise<MyList[]> {
  return keepFirstOfEachList(await fetchListsFromPage(FIRST_PAGE))
}

async function fetchListsFromPage(page: number): Promise<MyList[]> {
  const { items, pagination } = await fetchLists({
    page,
    limit: PAGINATION_MAX_LIMIT,
    sort: NEWEST_FIRST,
  })
  if (page >= pagination.totalPages) return items
  return [...items, ...(await fetchListsFromPage(page + 1))]
}
