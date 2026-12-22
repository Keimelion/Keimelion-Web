'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useRef, useState } from 'react'
import { EditIcon } from '@/components/icons'
import type { PhotoCrop } from '@/features/profile/crop-photo'
import { resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import { usePageFileDrop } from '@/features/profile/hooks/use-page-file-drop'
import { useUpdatePhoto } from '@/features/profile/hooks/use-update-photo'
import { translate } from '@/lib/i18n/translate'
import { useTranslate } from '@/lib/i18n/use-translate'
import { PHOTO_ACCEPT, photoFileSchema, resolvePhotoErrorId } from '@/lib/photo-upload'
import { PhotoDialog } from './photo-dialog'
import { UserAvatar } from './user-avatar'

interface ProfilePhotoProps {
  user: UserDetailParsed
  className: string
}

export function ProfilePhoto({ user, className }: ProfilePhotoProps): React.JSX.Element {
  const t = useTranslate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [pickedUrl, setPickedUrl] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const update = useUpdatePhoto()
  const hasPhoto = user.avatar !== null
  const pickPhoto = (): void => {
    inputRef.current?.click()
  }
  const discardPicked = (): void => {
    if (pickedUrl !== null) URL.revokeObjectURL(pickedUrl)
    setPickedUrl(null)
    setErrorMessage(null)
  }
  const close = (): void => {
    discardPicked()
    setIsOpen(false)
  }
  const openPicked = (photo: File): void => {
    if (update.isPending) return
    if (pickedUrl !== null) URL.revokeObjectURL(pickedUrl)
    const result = photoFileSchema.safeParse(photo)
    setErrorMessage(result.success ? null : (result.error.issues[0]?.message ?? null))
    setPickedUrl(result.success ? URL.createObjectURL(photo) : null)
    setIsOpen(true)
  }
  const savePhoto = (crop: PhotoCrop | null): void => {
    setErrorMessage(null)
    update.mutate(crop, {
      onSuccess: close,
      onError: (error) => {
        setErrorMessage(translate(resolvePhotoErrorId(error) ?? resolveRequestErrorId(error)))
      },
    })
  }
  const isDraggingPhoto = usePageFileDrop(openPicked)
  return (
    <>
      <button
        type="button"
        aria-label={t(hasPhoto ? 'profile.photo.edit' : 'profile.photo.add')}
        data-dragging={isDraggingPhoto || undefined}
        aria-haspopup={hasPhoto ? 'dialog' : undefined}
        className="group/photo relative shrink-0 cursor-pointer rounded-pill outline-none transition-transform focus-ring data-dragging:scale-115"
        onClick={() => {
          if (!hasPhoto) {
            pickPhoto()
            return
          }
          setIsOpen(true)
        }}
      >
        <UserAvatar user={user} className={className} />
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center rounded-pill bg-scrim text-photo-surface opacity-0 transition-opacity group-hover/photo:opacity-100 group-focus-visible/photo:opacity-100 group-data-dragging/photo:opacity-100"
        >
          <EditIcon className="size-6" />
        </span>
        <span
          aria-hidden="true"
          className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-pill border border-rule-strong bg-raised text-ink lg:not-pointer-coarse:hidden"
        >
          <EditIcon className="size-3.5" />
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_ACCEPT}
        hidden
        tabIndex={-1}
        onChange={(event) => {
          const photo = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (photo !== undefined) openPicked(photo)
        }}
      />
      <PhotoDialog
        user={user}
        open={isOpen}
        pickedUrl={pickedUrl}
        errorMessage={errorMessage}
        isSaving={update.isPending}
        onSave={savePhoto}
        onPick={pickPhoto}
        onUnreadable={() => {
          discardPicked()
          setErrorMessage(t('common.photo.invalid_type'))
        }}
        onClose={close}
      />
    </>
  )
}
