import type {
  UserDetailParsed,
  UsersChangePasswordRequestInput,
  UsersConfirmEmailChangeRequestInput,
  UsersExportQueryInput,
  UsersListReservationsQueryInput,
  UsersListReservationsResponseParsed,
  UsersListViewedListsQueryInput,
  UsersListViewedListsResponseParsed,
  UsersRequestEmailChangeRequestInput,
  UsersUpdateProfileRequestInput,
} from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

const IMAGE_FIELD = 'image'

const ZIP_EXPORT_QUERY: UsersExportQueryInput = { format: 'csv' }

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

export async function uploadCurrentUserPhoto(photo: File): Promise<UserDetailParsed> {
  const formData = new FormData()
  formData.set(IMAGE_FIELD, photo)
  const { user } = await apiClient.users.updateProfile(formData)
  return user
}

export async function changePassword(input: UsersChangePasswordRequestInput): Promise<void> {
  await apiClient.users.changePassword(input)
}

export async function requestEmailChange(
  input: UsersRequestEmailChangeRequestInput,
): Promise<void> {
  await apiClient.users.requestEmailChange(input)
}

export async function confirmEmailChange(
  input: UsersConfirmEmailChangeRequestInput,
): Promise<void> {
  await apiClient.users.confirmEmailChange(input)
}

export async function fetchMyReservations(
  query: UsersListReservationsQueryInput,
): Promise<UsersListReservationsResponseParsed> {
  return apiClient.users.listReservations(query)
}

export async function fetchViewedLists(
  query: UsersListViewedListsQueryInput,
): Promise<UsersListViewedListsResponseParsed> {
  return apiClient.users.listViewedLists(query)
}

export async function recordViewedList(slug: string): Promise<void> {
  await apiClient.users.recordViewedList(slug)
}

export async function removeViewedList(slug: string): Promise<void> {
  await apiClient.users.removeViewedList(slug)
}

export async function exportMyDataArchive(): Promise<Blob> {
  return apiClient.users.exportData(ZIP_EXPORT_QUERY)
}

export async function deleteMyAccount(): Promise<void> {
  await apiClient.users.deleteAccount()
}
