'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { CollaboratorsAcceptInviteResponseParsed } from '@keimelion/sdk/schemas'
import { acceptListInvite } from '@/data-access/collaborators/collaborators.api'

export function useAcceptListInvite(): UseMutationResult<
  CollaboratorsAcceptInviteResponseParsed,
  Error,
  string
> {
  return useMutation({
    mutationFn: (token: string) => acceptListInvite(token),
    meta: { silent: true, skipEmailNotVerifiedRedirect: true },
  })
}
