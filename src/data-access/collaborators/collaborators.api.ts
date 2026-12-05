import type {
  CollaboratorDetailParsed,
  CollaboratorsAcceptInviteResponseParsed,
  CollaboratorsListInvitesQueryInput,
  CollaboratorsListInvitesResponseParsed,
  ReceivedInviteSummaryParsed,
} from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function previewListInvite(token: string): Promise<ReceivedInviteSummaryParsed> {
  const { invite } = await apiClient.collaborators.previewInvite({ token })
  return invite
}

export async function acceptListInvite(
  token: string,
): Promise<CollaboratorsAcceptInviteResponseParsed> {
  return apiClient.collaborators.acceptInvite({ token })
}

export async function declineListInvite(token: string): Promise<void> {
  await apiClient.collaborators.declineInvite({ token })
}

export async function fetchMyListInvites(
  query: CollaboratorsListInvitesQueryInput,
): Promise<CollaboratorsListInvitesResponseParsed> {
  return apiClient.collaborators.listMyInvites(query)
}

export async function acceptListInviteById(
  inviteId: string,
): Promise<CollaboratorsAcceptInviteResponseParsed> {
  return apiClient.collaborators.acceptInviteById(inviteId)
}

export async function declineListInviteById(inviteId: string): Promise<void> {
  await apiClient.collaborators.declineInviteById(inviteId)
}

export interface InviteListEditorInput {
  listId: string
  email: string
}

export async function inviteListEditor({
  listId,
  email,
}: InviteListEditorInput): Promise<CollaboratorDetailParsed> {
  const { invite } = await apiClient.collaborators.createInvite(listId, { email })
  return invite
}

export interface ListInviteInput {
  listId: string
  inviteId: string
}

export async function resendListInvite({
  listId,
  inviteId,
}: ListInviteInput): Promise<CollaboratorDetailParsed> {
  const { invite } = await apiClient.collaborators.resendInvite(listId, inviteId)
  return invite
}

export async function revokeListInvite({ listId, inviteId }: ListInviteInput): Promise<void> {
  await apiClient.collaborators.revokeInvite(listId, inviteId)
}

export interface ListEditorInput {
  listId: string
  userId: string
}

export async function removeListEditor({ listId, userId }: ListEditorInput): Promise<void> {
  await apiClient.collaborators.remove(listId, userId)
}

export async function leaveList(listId: string): Promise<void> {
  await apiClient.collaborators.leave(listId)
}
