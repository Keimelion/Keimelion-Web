'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import { updateCurrentUser, uploadCurrentUserPhoto } from '@/data-access/users/users.api'
import { LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import { cropPhoto } from '@/features/profile/crop-photo'
import type { PhotoCrop } from '@/features/profile/crop-photo'
import { writeCurrentUser } from '@/features/profile/current-user-cache'
import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'

export function useUpdatePhoto(): UseMutationResult<
  CurrentUserDetailParsed,
  Error,
  PhotoCrop | null
> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (crop: PhotoCrop | null) => {
      if (crop === null) return updateCurrentUser({ clearAvatar: true })
      return uploadCurrentUserPhoto(await cropPhoto(crop))
    },
    meta: { silent: true },
    onSuccess: (user, crop) => {
      writeCurrentUser(queryClient, user)
      void queryClient.invalidateQueries({ queryKey: LISTS_QUERY_KEY })
      notifySuccess({
        title: translate(crop === null ? 'profile.photo.removed' : 'profile.photo.saved'),
      })
    },
  })
}
