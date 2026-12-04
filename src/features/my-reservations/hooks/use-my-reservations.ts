'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query'
import { PAGINATION_DEFAULT_LIMIT } from '@keimelion/sdk/schemas'
import type { UsersListReservationsResponseParsed } from '@keimelion/sdk/schemas'
import { fetchMyReservations } from '@/data-access/users/users.api'
import { MY_RESERVATIONS_QUERY_KEY } from '@/features/reserve/hooks/use-my-reserved-item-ids'

const FIRST_PAGE = 1
const NEWEST_FIRST = 'createdAt:desc'

export const MY_RESERVATIONS_LIST_QUERY_KEY = [...MY_RESERVATIONS_QUERY_KEY, 'all'] as const

export function useMyReservations(): UseInfiniteQueryResult<
  InfiniteData<UsersListReservationsResponseParsed>
> {
  return useInfiniteQuery({
    queryKey: MY_RESERVATIONS_LIST_QUERY_KEY,
    queryFn: ({ pageParam }) =>
      fetchMyReservations({ page: pageParam, limit: PAGINATION_DEFAULT_LIMIT, sort: NEWEST_FIRST }),
    initialPageParam: FIRST_PAGE,
    getNextPageParam: ({ pagination }) =>
      pagination.page < pagination.totalPages ? pagination.page + 1 : null,
  })
}
