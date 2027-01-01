import type { QueryClient } from '@tanstack/react-query'
import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import { getRefreshToken, saveStoredUser } from '@/data-access/_shared/auth-storage'
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/hooks/use-current-user'

export function writeCurrentUser(queryClient: QueryClient, user: CurrentUserDetailParsed): void {
  queryClient.setQueryData(CURRENT_USER_QUERY_KEY, user)
  if (getRefreshToken() !== null) saveStoredUser(user)
}
