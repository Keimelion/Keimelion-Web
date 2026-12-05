'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { declineListInvite } from '@/data-access/collaborators/collaborators.api'
import { useRefreshAfterInviteAnswer } from '@/features/collaboration/hooks/use-refresh-after-invite-answer'

export function useDeclineListInvite(): UseMutationResult<void, Error, string> {
  const refreshAfterInviteAnswer = useRefreshAfterInviteAnswer()
  return useMutation({
    mutationFn: (token: string) => declineListInvite(token),
    meta: { silent: true },
    onSuccess: refreshAfterInviteAnswer,
  })
}
