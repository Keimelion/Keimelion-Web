'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { updateCurrentUser, uploadCurrentUserPhoto } from '@/data-access/users/users.api'
import { LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import { writeCurrentUser } from '@/features/profile/current-user-cache'
import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'

export function useUpdatePhoto(): UseMutationResult<UserDetailParsed, Error, File | null> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (photo: File | null) =>
      photo === null ? updateCurrentUser({ clearAvatar: true }) : uploadCurrentUserPhoto(photo),
    meta: { silent: true },
    onSuccess: (user, photo) => {
      writeCurrentUser(queryClient, user)
      void queryClient.invalidateQueries({ queryKey: LISTS_QUERY_KEY })
      notifySuccess({
        title: translate(photo === null ? 'profile.photo.removed' : 'profile.photo.saved'),
      })
    },
  })
}
