'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { CollaboratorsAcceptInviteResponseParsed } from '@keimelion/sdk/schemas'
import { acceptListInvite } from '@/data-access/collaborators/collaborators.api'
import { useRefreshAfterInviteAnswer } from '@/features/collaboration/hooks/use-refresh-after-invite-answer'

export function useAcceptListInvite(): UseMutationResult<
  CollaboratorsAcceptInviteResponseParsed,
  Error,
  string
> {
  const refreshAfterInviteAnswer = useRefreshAfterInviteAnswer()
  return useMutation({
    mutationFn: (token: string) => acceptListInvite(token),
    meta: { silent: true, skipEmailNotVerifiedRedirect: true },
    onSuccess: refreshAfterInviteAnswer,
  })
}
