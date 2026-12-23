'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useState } from 'react'
import { CameraIcon } from '@/components/icons'
import { PhotoCropFrames, PhotoCropper } from '@/components/shared/photo-cropper'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import type { PhotoCrop } from '@/lib/crop-photo'
import { useTranslate } from '@/lib/i18n/use-translate'
import { PhotoDropFrame } from './photo-drop-frame'
import { UserAvatar } from './user-avatar'

interface PhotoDialogProps {
  user: UserDetailParsed
  open: boolean
  pickedUrl: string | null
  errorMessage: string | null
  isSaving: boolean
  onSave: (crop: PhotoCrop | null) => void
  isDragging: boolean
  onPick: () => void
  onUnreadable: () => void
  onClose: () => void
}

export function PhotoDialog({
  user,
  open,
  pickedUrl,
  errorMessage,
  isSaving,
  onSave,
  isDragging,
  onPick,
  onUnreadable,
  onClose,
}: PhotoDialogProps): React.JSX.Element {
  const t = useTranslate()
  const [latestCrop, setLatestCrop] = useState<PhotoCrop | null>(null)
  const isCropping = pickedUrl !== null
  const crop = latestCrop?.photoUrl === pickedUrl ? latestCrop : null
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && !isSaving) onClose()
      }}
      title={t(isCropping ? 'profile.photo.crop_title' : 'profile.photo.title')}
      description={t(isCropping ? 'profile.photo.crop_description' : 'profile.photo.hint')}
      size={ResponsiveDialogSizes.DEFAULT}
      footer={
        isCropping ? (
          <>
            <Button variant="ghost" disabled={isSaving} onClick={onClose}>
              {t('profile.photo.crop_cancel')}
            </Button>
            <Button
              disabled={crop === null}
              isLoading={isSaving}
              onClick={() => {
                if (crop !== null) onSave(crop)
              }}
            >
              {t('profile.photo.crop_save')}
            </Button>
          </>
        ) : (
          <>
            {user.avatar === null ? null : (
              <Button
                variant="ghost"
                isLoading={isSaving}
                onClick={() => {
                  onSave(null)
                }}
              >
                {t('profile.photo.remove')}
              </Button>
            )}
            <Button disabled={isSaving} onClick={onPick}>
              <CameraIcon />
              {t(user.avatar === null ? 'profile.photo.add' : 'profile.photo.change')}
            </Button>
          </>
        )
      }
    >
      {isCropping ? (
        <PhotoCropper
          key={pickedUrl}
          frame={PhotoCropFrames.CIRCLE}
          photoUrl={pickedUrl}
          isDisabled={isSaving}
          onCropChange={setLatestCrop}
          onUnreadable={onUnreadable}
        />
      ) : user.avatar === null ? (
        <PhotoDropFrame isDragging={isDragging} onPick={onPick} />
      ) : (
        <UserAvatar user={user} className="mx-auto my-2 size-40 text-[72px]" />
      )}
      <p role="alert" className="text-center text-small font-medium text-danger empty:hidden">
        {errorMessage}
      </p>
    </ResponsiveDialog>
  )
}
