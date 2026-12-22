'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useId, useRef, useState } from 'react'
import { CameraIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import { useUpdatePhoto } from '@/features/profile/hooks/use-update-photo'
import { translate } from '@/lib/i18n/translate'
import { useTranslate } from '@/lib/i18n/use-translate'
import { PHOTO_ACCEPT, photoFileSchema, resolvePhotoErrorId } from '@/lib/photo-upload'

interface PhotoActionsProps {
  user: UserDetailParsed
}

export function PhotoActions({ user }: PhotoActionsProps): React.JSX.Element {
  const t = useTranslate()
  const hintId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const pickButtonRef = useRef<HTMLButtonElement>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const update = useUpdatePhoto()
  const isRemoving = update.isPending && update.variables === null
  const isUploading = update.isPending && !isRemoving
  const savePhoto = (photo: File | null): void => {
    setErrorMessage(null)
    update.mutate(photo, {
      onSuccess: () => {
        if (photo === null) pickButtonRef.current?.focus()
      },
      onError: (error) => {
        setErrorMessage(translate(resolvePhotoErrorId(error) ?? resolveRequestErrorId(error)))
      },
    })
  }
  const choosePhoto = (photo: File): void => {
    const result = photoFileSchema.safeParse(photo)
    if (!result.success) {
      setErrorMessage(result.error.issues[0]?.message ?? null)
      return
    }
    savePhoto(photo)
  }
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex flex-wrap gap-2">
        <Button
          ref={pickButtonRef}
          variant="ghost"
          size="sm"
          aria-describedby={hintId}
          aria-disabled={isRemoving || undefined}
          isLoading={isUploading}
          onClick={() => {
            if (!update.isPending) inputRef.current?.click()
          }}
        >
          {isUploading ? null : <CameraIcon />}
          {t(user.avatar === null ? 'profile.photo.add' : 'profile.photo.change')}
        </Button>
        {user.avatar === null ? null : (
          <Button
            variant="ghost"
            size="sm"
            disabled={isUploading}
            isLoading={isRemoving}
            onClick={() => {
              savePhoto(null)
            }}
          >
            {t('profile.photo.remove')}
          </Button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_ACCEPT}
        hidden
        tabIndex={-1}
        onChange={(event) => {
          const photo = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (photo !== undefined) choosePhoto(photo)
        }}
      />
      <p id={hintId} className="text-small text-muted-foreground">
        {t('profile.photo.hint')}
      </p>
      <p role="alert" className="text-small font-semibold text-danger empty:hidden">
        {errorMessage}
      </p>
    </div>
  )
}
