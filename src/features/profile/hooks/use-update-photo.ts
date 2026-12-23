'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { updateCurrentUser, uploadCurrentUserPhoto } from '@/data-access/users/users.api'
import { LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import { cropPhoto } from '@/lib/crop-photo'
import type { PhotoCrop } from '@/lib/crop-photo'
import { writeCurrentUser } from '@/features/profile/current-user-cache'
import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'

const MAX_PROFILE_PHOTO_WIDTH_PX = 800

export function useUpdatePhoto(): UseMutationResult<UserDetailParsed, Error, PhotoCrop | null> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (crop: PhotoCrop | null) => {
      if (crop === null) return updateCurrentUser({ clearAvatar: true })
      return uploadCurrentUserPhoto(await cropPhoto(crop, MAX_PROFILE_PHOTO_WIDTH_PX))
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
