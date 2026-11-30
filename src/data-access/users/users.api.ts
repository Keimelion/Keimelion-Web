import type {
  UserDetailParsed,
  UsersChangePasswordRequestInput,
  UsersListReservationsQueryInput,
  UsersListReservationsResponseParsed,
  UsersUpdateProfileRequestInput,
} from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function fetchCurrentUser(): Promise<UserDetailParsed> {
  const { user } = await apiClient.users.getProfile()
  return user
}

export async function updateCurrentUser(
  input: UsersUpdateProfileRequestInput,
): Promise<UserDetailParsed> {
  const { user } = await apiClient.users.updateProfile(input)
  return user
}

export async function changePassword(input: UsersChangePasswordRequestInput): Promise<void> {
  await apiClient.users.changePassword(input)
}

export async function fetchMyReservations(
  query: UsersListReservationsQueryInput,
): Promise<UsersListReservationsResponseParsed> {
  return apiClient.users.listReservations(query)
}
