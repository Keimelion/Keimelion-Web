'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { updateCurrentUser } from '@/data-access/users/users.api'
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/hooks/use-current-user'
import { writeCurrentUser } from '@/features/profile/current-user-cache'
import { isSessionEnded } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

interface MarketingOptInContext {
  previousUser: UserDetailParsed | undefined
}

export function useUpdateMarketingOptIn(): UseMutationResult<
  UserDetailParsed,
  Error,
  boolean,
  MarketingOptInContext
> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (isMarketingOptedIn: boolean) => updateCurrentUser({ isMarketingOptedIn }),
    meta: { silent: true },
    onMutate: async (isMarketingOptedIn) => {
      await queryClient.cancelQueries({ queryKey: CURRENT_USER_QUERY_KEY, exact: true })
      const previousUser = queryClient.getQueryData<UserDetailParsed>(CURRENT_USER_QUERY_KEY)
      if (previousUser !== undefined) {
        queryClient.setQueryData(CURRENT_USER_QUERY_KEY, { ...previousUser, isMarketingOptedIn })
      }
      return { previousUser }
    },
    onError: (error, _isMarketingOptedIn, context) => {
      if (context?.previousUser !== undefined) {
        queryClient.setQueryData(CURRENT_USER_QUERY_KEY, context.previousUser)
      }
      if (isSessionEnded(error)) return
      notifyError({ title: translate('profile.emails.save_failed') })
    },
    onSuccess: (user) => {
      writeCurrentUser(queryClient, user)
    },
  })
}
