'use client'

import { useState } from 'react'
import type { Area } from 'react-easy-crop'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { PhotoCropper } from './photo-cropper'

interface PhotoCropDialogProps {
  photoUrl: string | null
  errorMessage: string | null
  isSaving: boolean
  onSave: (photoUrl: string, area: Area) => void
  onClose: () => void
  onUnreadable: () => void
}

export function PhotoCropDialog({
  photoUrl,
  errorMessage,
  isSaving,
  onSave,
  onClose,
  onUnreadable,
}: PhotoCropDialogProps): React.JSX.Element {
  const t = useTranslate()
  const [area, setArea] = useState<Area | null>(null)
  const [previousPhotoUrl, setPreviousPhotoUrl] = useState(photoUrl)
  if (photoUrl !== previousPhotoUrl) {
    setPreviousPhotoUrl(photoUrl)
    setArea(null)
  }
  return (
    <ResponsiveDialog
      open={photoUrl !== null}
      onOpenChange={(isOpen) => {
        if (!isOpen && !isSaving) onClose()
      }}
      title={t('profile.photo.crop_title')}
      description={t('profile.photo.crop_description')}
      size={ResponsiveDialogSizes.DEFAULT}
      footer={
        <>
          <Button variant="ghost" disabled={isSaving} onClick={onClose}>
            {t('profile.photo.crop_cancel')}
          </Button>
          <Button
            disabled={area === null}
            isLoading={isSaving}
            onClick={() => {
              if (photoUrl !== null && area !== null) onSave(photoUrl, area)
            }}
          >
            {t('profile.photo.crop_save')}
          </Button>
        </>
      }
    >
      {photoUrl === null ? null : (
        <PhotoCropper
          key={photoUrl}
          photoUrl={photoUrl}
          isDisabled={isSaving}
          onAreaChange={setArea}
          onUnreadable={onUnreadable}
        />
      )}
      <p role="alert" className="text-center text-small font-medium text-danger empty:hidden">
        {errorMessage}
      </p>
    </ResponsiveDialog>
  )
}
