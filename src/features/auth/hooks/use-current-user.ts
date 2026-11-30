'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { getRefreshToken, saveStoredUser } from '@/data-access/_shared/auth-storage'
import { fetchCurrentUser } from '@/data-access/users/users.api'

export const CURRENT_USER_QUERY_KEY = ['users', 'me'] as const

export function useCurrentUser(): UseQueryResult<UserDetailParsed> {
  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: fetchAndStoreCurrentUser,
    refetchOnWindowFocus: 'always',
  })
}

async function fetchAndStoreCurrentUser(): Promise<UserDetailParsed> {
  const user = await fetchCurrentUser()
  if (getRefreshToken() !== null) saveStoredUser(user)
  return user
}
