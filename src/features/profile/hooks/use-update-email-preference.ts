'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { QueryClient, UseMutationResult } from '@tanstack/react-query'
import type { EmailPreferencesParsed, UserDetailParsed } from '@keimelion/sdk/schemas'
import { updateCurrentUser } from '@/data-access/users/users.api'
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/hooks/use-current-user'
import { writeCurrentUser } from '@/features/profile/current-user-cache'
import { isSessionEnded } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import { notifyError, notifySuccess } from '@/lib/notify'

export type EmailPreference = keyof EmailPreferencesParsed

const EMAIL_PREFERENCES_MUTATION_KEY = [...CURRENT_USER_QUERY_KEY, 'email-preferences'] as const
const SETTLING_MUTATION_COUNT = 1

interface EmailPreferenceContext {
  previousValue: boolean | null
}

export function useUpdateEmailPreference(
  preference: EmailPreference,
): UseMutationResult<UserDetailParsed, Error, boolean, EmailPreferenceContext> {
  const queryClient = useQueryClient()
  const mutationKey = [...EMAIL_PREFERENCES_MUTATION_KEY, preference]
  const hasNewerToggle = (): boolean =>
    queryClient.isMutating({ mutationKey, exact: true }) > SETTLING_MUTATION_COUNT
  const hasOtherPendingToggle = (): boolean =>
    queryClient.isMutating({ mutationKey: EMAIL_PREFERENCES_MUTATION_KEY }) >
    SETTLING_MUTATION_COUNT
  return useMutation({
    mutationKey,
    mutationFn: (isEnabled: boolean) =>
      updateCurrentUser({ emailPreferences: { [preference]: isEnabled } }),
    meta: { silent: true },
    onMutate: async (isEnabled) => {
      await queryClient.cancelQueries({ queryKey: CURRENT_USER_QUERY_KEY, exact: true })
      const previousValue = readEmailPreference(queryClient, preference)
      writeEmailPreference(queryClient, preference, isEnabled)
      return { previousValue }
    },
    onError: (error, _isEnabled, context) => {
      const previousValue = context?.previousValue ?? null
      if (!hasNewerToggle() && previousValue !== null) {
        writeEmailPreference(queryClient, preference, previousValue)
      }
      if (isSessionEnded(error)) return
      if (!hasOtherPendingToggle()) {
        void queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY, exact: true })
      }
      notifyError({ title: translate('profile.emails.save_failed') })
    },
    onSuccess: (user) => {
      if (!hasNewerToggle()) notifySuccess({ title: translate('profile.emails.saved') })
      if (hasOtherPendingToggle()) return
      writeCurrentUser(queryClient, user)
    },
  })
}

function readEmailPreference(
  queryClient: QueryClient,
  preference: EmailPreference,
): boolean | null {
  const user = queryClient.getQueryData<UserDetailParsed>(CURRENT_USER_QUERY_KEY)
  return user?.emailPreferences[preference] ?? null
}

function writeEmailPreference(
  queryClient: QueryClient,
  preference: EmailPreference,
  isEnabled: boolean,
): void {
  queryClient.setQueryData<UserDetailParsed>(CURRENT_USER_QUERY_KEY, (user) =>
    user === undefined
      ? user
      : { ...user, emailPreferences: { ...user.emailPreferences, [preference]: isEnabled } },
  )
}
