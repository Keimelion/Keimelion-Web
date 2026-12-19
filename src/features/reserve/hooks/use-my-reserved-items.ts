'use client'

import { useQuery } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { PAGINATION_MAX_LIMIT } from '@keimelion/sdk/schemas'
import { fetchMyReservations } from '@/data-access/users/users.api'
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/hooks/use-current-user'
import { useHasActiveSession } from '@/features/reserve/hooks/use-has-active-session'

const FIRST_PAGE = 1
const NO_RESERVED_ITEMS: readonly MyReservedItem[] = []

export interface MyReservedItem {
  listItemId: string
  reservationId: string
}

export const MY_RESERVATIONS_QUERY_KEY = [...CURRENT_USER_QUERY_KEY, 'reservations'] as const

function buildMyReservedItemsQueryKey(listSlug: string): readonly string[] {
  return [...MY_RESERVATIONS_QUERY_KEY, 'list', listSlug]
}

export function useMyReservedItems(
  listSlug: string,
  isSignedIn: boolean,
): readonly MyReservedItem[] {
  const hasActiveSession = useHasActiveSession()
  const { data } = useQuery({
    queryKey: buildMyReservedItemsQueryKey(listSlug),
    queryFn: () => fetchMyReservedItems(listSlug, FIRST_PAGE),
    enabled: isSignedIn && hasActiveSession,
  })
  return data ?? NO_RESERVED_ITEMS
}

interface MyReservationInput {
  queryClient: QueryClient
  listSlug: string
  listItemId: string
  reservationId: string
}

export function rememberMyReservation({
  queryClient,
  listSlug,
  listItemId,
  reservationId,
}: MyReservationInput): void {
  queryClient.setQueryData<readonly MyReservedItem[]>(
    buildMyReservedItemsQueryKey(listSlug),
    (reservedItems) => [...(reservedItems ?? NO_RESERVED_ITEMS), { listItemId, reservationId }],
  )
  void queryClient.invalidateQueries({ queryKey: MY_RESERVATIONS_QUERY_KEY })
}

export function forgetMyReservation({
  queryClient,
  listSlug,
  reservationId,
}: Omit<MyReservationInput, 'listItemId'>): void {
  queryClient.setQueryData<readonly MyReservedItem[]>(
    buildMyReservedItemsQueryKey(listSlug),
    (reservedItems) => reservedItems?.filter((item) => item.reservationId !== reservationId),
  )
  void queryClient.invalidateQueries({ queryKey: MY_RESERVATIONS_QUERY_KEY })
}

async function fetchMyReservedItems(
  listSlug: string,
  page: number,
): Promise<readonly MyReservedItem[]> {
  const { items, pagination } = await fetchMyReservations({ page, limit: PAGINATION_MAX_LIMIT })
  const reservedItems = items
    .filter(({ list }) => list.slug === listSlug)
    .map(({ listItem, reservation }) => ({
      listItemId: listItem.id,
      reservationId: reservation.id,
    }))
  if (page >= pagination.totalPages) return reservedItems
  return [...reservedItems, ...(await fetchMyReservedItems(listSlug, page + 1))]
}
