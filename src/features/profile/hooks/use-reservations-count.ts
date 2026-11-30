'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { fetchMyReservations } from '@/data-access/users/users.api'
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/hooks/use-current-user'

const RESERVATIONS_COUNT_QUERY_KEY = [...CURRENT_USER_QUERY_KEY, 'reservations', 'count'] as const
const FIRST_PAGE = 1
const SINGLE_ITEM_PAGE = 1

export function useReservationsCount(): UseQueryResult<number> {
  return useQuery({
    queryKey: RESERVATIONS_COUNT_QUERY_KEY,
    queryFn: fetchReservationsCount,
  })
}

async function fetchReservationsCount(): Promise<number> {
  const { pagination } = await fetchMyReservations({ page: FIRST_PAGE, limit: SINGLE_ITEM_PAGE })
  return pagination.total
}
