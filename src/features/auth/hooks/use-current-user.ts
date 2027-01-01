'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import { getRefreshToken, saveStoredUser } from '@/data-access/_shared/auth-storage'
import { fetchCurrentUser } from '@/data-access/users/users.api'

export const CURRENT_USER_QUERY_KEY = ['users', 'me'] as const
const REFETCH_INTERVAL_MS = 60 * 60 * 1000

export function useCurrentUser(): UseQueryResult<CurrentUserDetailParsed> {
  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: fetchAndStoreCurrentUser,
    refetchOnWindowFocus: 'always',
    refetchInterval: REFETCH_INTERVAL_MS,
  })
}

async function fetchAndStoreCurrentUser(): Promise<CurrentUserDetailParsed> {
  const user = await fetchCurrentUser()
  if (getRefreshToken() !== null) saveStoredUser(user)
  return user
}
