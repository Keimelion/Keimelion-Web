'use client'

import { skipToken, useInfiniteQuery } from '@tanstack/react-query'
import type { UseInfiniteQueryResult } from '@tanstack/react-query'
import { PAGINATION_DEFAULT_LIMIT } from '@keimelion/sdk/schemas'
import { fetchMyListInvites } from '@/data-access/collaborators/collaborators.api'
import { MY_INVITES_LIST_QUERY_KEY } from '@/features/collaboration/collaboration'
import type { MyInvitesPages } from '@/features/collaboration/collaboration'

const FIRST_PAGE = 1

export function useMyInvites(isEmailVerified: boolean): UseInfiniteQueryResult<MyInvitesPages> {
  return useInfiniteQuery({
    queryKey: MY_INVITES_LIST_QUERY_KEY,
    queryFn: isEmailVerified
      ? ({ pageParam }) => fetchMyListInvites({ page: pageParam, limit: PAGINATION_DEFAULT_LIMIT })
      : skipToken,
    initialPageParam: FIRST_PAGE,
    getNextPageParam: ({ pagination }) =>
      pagination.page < pagination.totalPages ? pagination.page + 1 : null,
  })
}
