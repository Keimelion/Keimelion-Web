import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function fetchCurrentUser(): Promise<UserDetailParsed> {
  const { user } = await apiClient.users.getProfile()
  return user
}
