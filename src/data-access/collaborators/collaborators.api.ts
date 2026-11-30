import type { CollaboratorsAcceptInviteResponseParsed } from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function acceptListInvite(
  token: string,
): Promise<CollaboratorsAcceptInviteResponseParsed> {
  return apiClient.collaborators.acceptInvite({ token })
}
