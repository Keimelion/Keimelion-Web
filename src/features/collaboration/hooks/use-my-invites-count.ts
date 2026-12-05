'use client'

import { skipToken, useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { fetchMyListInvites } from '@/data-access/collaborators/collaborators.api'
import { MY_INVITES_COUNT_QUERY_KEY } from '@/features/collaboration/collaboration'

const FIRST_PAGE = 1
const SINGLE_ITEM_PAGE = 1

export function useMyInvitesCount(isEmailVerified: boolean): UseQueryResult<number> {
  return useQuery({
    queryKey: MY_INVITES_COUNT_QUERY_KEY,
    queryFn: isEmailVerified ? fetchMyInvitesCount : skipToken,
  })
}

async function fetchMyInvitesCount(): Promise<number> {
  const { pagination } = await fetchMyListInvites({ page: FIRST_PAGE, limit: SINGLE_ITEM_PAGE })
  return pagination.total
}
