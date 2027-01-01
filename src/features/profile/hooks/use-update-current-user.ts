'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type {
  CurrentUserDetailParsed,
  UsersUpdateProfileRequestInput,
} from '@keimelion/sdk/schemas'
import { updateCurrentUser } from '@/data-access/users/users.api'
import { writeCurrentUser } from '@/features/profile/current-user-cache'

export function useUpdateCurrentUser(): UseMutationResult<
  CurrentUserDetailParsed,
  Error,
  UsersUpdateProfileRequestInput
> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UsersUpdateProfileRequestInput) => updateCurrentUser(input),
    meta: { silent: true },
    onSuccess: (user) => {
      writeCurrentUser(queryClient, user)
    },
  })
}
