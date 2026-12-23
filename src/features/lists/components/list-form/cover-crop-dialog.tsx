'use client'

import { useState } from 'react'
import { PhotoCropFrames, PhotoCropper } from '@/components/shared/photo-cropper'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { MIN_COVER_HEIGHT_PX, MIN_COVER_WIDTH_PX } from '@/features/lists/cover-size'
import type { PhotoCrop } from '@/lib/crop-photo'
import { useTranslate } from '@/lib/i18n/use-translate'

interface CoverCropDialogProps {
  pickedUrl: string | null
  isCropping: boolean
  onConfirm: (crop: PhotoCrop) => void
  onUnreadable: () => void
  onClose: () => void
}

export function CoverCropDialog({
  pickedUrl,
  isCropping,
  onConfirm,
  onUnreadable,
  onClose,
}: CoverCropDialogProps): React.JSX.Element {
  const t = useTranslate()
  const [latestCrop, setLatestCrop] = useState<PhotoCrop | null>(null)
  const crop = latestCrop?.photoUrl === pickedUrl ? latestCrop : null
  const isTooSmall = crop !== null && crop.area.width < MIN_COVER_WIDTH_PX
  return (
    <ResponsiveDialog
      open={pickedUrl !== null}
      onOpenChange={(isOpen) => {
        if (!isOpen && !isCropping) onClose()
      }}
      title={t('lists.form.cover_crop_title')}
      description={t('lists.form.cover_crop_description')}
      size={ResponsiveDialogSizes.DEFAULT}
      footer={
        <>
          <Button variant="ghost" disabled={isCropping} onClick={onClose}>
            {t('lists.form.cancel')}
          </Button>
          <Button
            disabled={crop === null || isTooSmall}
            isLoading={isCropping}
            onClick={() => {
              if (crop !== null) onConfirm(crop)
            }}
          >
            {t('lists.form.cover_crop_save')}
          </Button>
        </>
      }
    >
      {pickedUrl === null ? null : (
        <PhotoCropper
          key={pickedUrl}
          frame={PhotoCropFrames.COVER}
          photoUrl={pickedUrl}
          isDisabled={isCropping}
          onCropChange={setLatestCrop}
          onUnreadable={onUnreadable}
        />
      )}
      <p role="alert" className="text-center text-small font-medium text-danger empty:hidden">
        {isTooSmall
          ? t('lists.form.cover_too_small', {
              width: String(MIN_COVER_WIDTH_PX),
              height: String(MIN_COVER_HEIGHT_PX),
            })
          : null}
      </p>
    </ResponsiveDialog>
  )
}
