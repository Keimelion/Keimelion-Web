'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useId, useRef, useState } from 'react'
import { CameraIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import { useUpdatePhoto } from '@/features/profile/hooks/use-update-photo'
import type { PhotoCrop } from '@/features/profile/hooks/use-update-photo'
import { translate } from '@/lib/i18n/translate'
import { useTranslate } from '@/lib/i18n/use-translate'
import { PHOTO_ACCEPT, photoFileSchema, resolvePhotoErrorId } from '@/lib/photo-upload'
import { PhotoCropDialog } from './photo-crop-dialog'

interface PhotoActionsProps {
  user: UserDetailParsed
}

export function PhotoActions({ user }: PhotoActionsProps): React.JSX.Element {
  const t = useTranslate()
  const hintId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const pickButtonRef = useRef<HTMLButtonElement>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const update = useUpdatePhoto()
  const closeCrop = (): void => {
    if (photoUrl !== null) URL.revokeObjectURL(photoUrl)
    setPhotoUrl(null)
    setErrorMessage(null)
  }
  const showError = (error: unknown): void => {
    setErrorMessage(translate(resolvePhotoErrorId(error) ?? resolveRequestErrorId(error)))
  }
  const choosePhoto = (photo: File): void => {
    const result = photoFileSchema.safeParse(photo)
    if (!result.success) {
      setErrorMessage(result.error.issues[0]?.message ?? null)
      return
    }
    setErrorMessage(null)
    setPhotoUrl(URL.createObjectURL(photo))
  }
  const saveCrop = (chosen: PhotoCrop): void => {
    setErrorMessage(null)
    update.mutate(chosen, { onSuccess: closeCrop, onError: showError })
  }
  const removePhoto = (): void => {
    setErrorMessage(null)
    update.mutate(null, {
      onSuccess: () => {
        pickButtonRef.current?.focus()
      },
      onError: showError,
    })
  }
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex flex-wrap gap-2">
        <Button
          ref={pickButtonRef}
          variant="ghost"
          size="sm"
          aria-describedby={hintId}
          aria-disabled={update.isPending || undefined}
          onClick={() => {
            if (!update.isPending) inputRef.current?.click()
          }}
        >
          <CameraIcon />
          {t(user.avatar === null ? 'profile.photo.add' : 'profile.photo.change')}
        </Button>
        {user.avatar === null ? null : (
          <Button
            variant="ghost"
            size="sm"
            isLoading={update.isPending && photoUrl === null}
            onClick={removePhoto}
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
        {photoUrl === null ? errorMessage : null}
      </p>
      <PhotoCropDialog
        photoUrl={photoUrl}
        errorMessage={errorMessage}
        isSaving={update.isPending}
        onSave={(url, area) => {
          saveCrop({ photoUrl: url, area })
        }}
        onClose={closeCrop}
        onUnreadable={() => {
          closeCrop()
          setErrorMessage(t('common.photo.invalid_type'))
        }}
      />
    </div>
  )
}
