'use client'

import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { PAGINATION_MAX_LIMIT } from '@keimelion/sdk/schemas'
import { fetchMyReservations } from '@/data-access/users/users.api'
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/hooks/use-current-user'
import { useHasActiveSession } from '@/features/reserve/hooks/use-has-active-session'

const FIRST_PAGE = 1
const NO_RESERVED_ITEM_IDS: readonly string[] = []

export const MY_RESERVATIONS_QUERY_KEY = [...CURRENT_USER_QUERY_KEY, 'reservations'] as const

function buildMyReservedItemIdsQueryKey(listSlug: string): readonly string[] {
  return [...MY_RESERVATIONS_QUERY_KEY, 'list', listSlug]
}

export function useMyReservedItemIds(listSlug: string, isSignedIn: boolean): ReadonlySet<string> {
  const hasActiveSession = useHasActiveSession()
  const { data } = useQuery({
    queryKey: buildMyReservedItemIdsQueryKey(listSlug),
    queryFn: () => fetchMyReservedItemIds(listSlug, FIRST_PAGE),
    enabled: isSignedIn && hasActiveSession,
  })
  const reservedItemIds = data ?? NO_RESERVED_ITEM_IDS
  return useMemo(() => new Set(reservedItemIds), [reservedItemIds])
}

interface MyReservationInput {
  queryClient: QueryClient
  listSlug: string
  listItemId: string
}

export function rememberMyReservation({
  queryClient,
  listSlug,
  listItemId,
}: MyReservationInput): void {
  queryClient.setQueryData<readonly string[]>(
    buildMyReservedItemIdsQueryKey(listSlug),
    (reservedItemIds) => [...(reservedItemIds ?? NO_RESERVED_ITEM_IDS), listItemId],
  )
  void queryClient.invalidateQueries({ queryKey: MY_RESERVATIONS_QUERY_KEY })
}

async function fetchMyReservedItemIds(listSlug: string, page: number): Promise<readonly string[]> {
  const { items, pagination } = await fetchMyReservations({ page, limit: PAGINATION_MAX_LIMIT })
  const reservedItemIds = items
    .filter(({ list }) => list.slug === listSlug)
    .map(({ listItem }) => listItem.id)
  if (page >= pagination.totalPages) return reservedItemIds
  return [...reservedItemIds, ...(await fetchMyReservedItemIds(listSlug, page + 1))]
}
