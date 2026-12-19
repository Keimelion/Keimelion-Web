'use client'

import { useRef, useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { CameraIcon, CloseIcon } from '@/components/icons'
import { Thumb, THUMB_PREVIEW_BOX_CLASS_NAME, ThumbSizes } from '@/components/shared/thumb'
import { Button } from '@/components/ui/button'
import { FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { giftFormInputSchema, PHOTO_MIME_TYPES } from '@/features/add-gift/add-gift.input-schemas'
import type { GiftFormOutput, GiftFormValues } from '@/features/add-gift/add-gift.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { FILLED_FIELD_CLASS_NAME } from './gift-form-fields'
import type { GiftFormControl } from './gift-form-fields'

const PHOTO_ACCEPT = PHOTO_MIME_TYPES.join(',')

interface PhotoFieldProps {
  control: GiftFormControl
  isDisabled: boolean
  isFilled: boolean
}

export function PhotoField({ control, isDisabled, isFilled }: PhotoFieldProps): React.JSX.Element {
  const t = useTranslate()
  const inputRef = useRef<HTMLInputElement>(null)
  const { setValue } = useFormContext<GiftFormValues, unknown, GiftFormOutput>()
  const imageUrl = useWatch({ control, name: 'imageUrl' })
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const shownImage = photoPreview ?? imageUrl
  const choosePhoto = async (file: File): Promise<void> => {
    setValue('photo', file, { shouldValidate: true, shouldDirty: true })
    const isValid = giftFormInputSchema.shape.photo.safeParse(file).success
    setPhotoPreview(isValid ? await readAsDataUrl(file) : null)
  }
  const removePhoto = (): void => {
    setValue('photo', null, { shouldValidate: true, shouldDirty: true })
    setValue('imageUrl', null, { shouldDirty: true })
    setPhotoPreview(null)
    if (inputRef.current !== null) inputRef.current.value = ''
  }
  return (
    <FormField
      control={control}
      name="photo"
      render={() => (
        <FormItem className="w-fit shrink-0">
          <div
            className={cn(
              'relative',
              THUMB_PREVIEW_BOX_CLASS_NAME,
              isFilled && FILLED_FIELD_CLASS_NAME,
            )}
          >
            {shownImage === null ? null : (
              <Thumb
                kind="photo"
                size={ThumbSizes.PREVIEW}
                src={shownImage}
                alt={t('add_gift.photo.alt')}
              />
            )}
            <FormControl>
              <PickPhotoButton
                hasPhoto={shownImage !== null}
                isDisabled={isDisabled}
                onPick={() => inputRef.current?.click()}
              />
            </FormControl>
            {shownImage === null ? null : (
              <Button
                variant="light"
                size="icon-sm"
                disabled={isDisabled}
                className="absolute top-1 right-1 size-8 shadow-card"
                onClick={removePhoto}
              >
                <CloseIcon />
                <span className="sr-only">{t('add_gift.photo.remove')}</span>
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
              const file = event.currentTarget.files?.[0]
              if (file !== undefined) void choosePhoto(file)
            }}
          />
          <FormMessage className="max-w-24 lg:max-w-[220px]" />
        </FormItem>
      )}
    />
  )
}

interface PickPhotoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  hasPhoto: boolean
  isDisabled: boolean
  onPick: () => void
}

function PickPhotoButton({
  hasPhoto,
  isDisabled,
  onPick,
  ...controlProps
}: PickPhotoButtonProps): React.JSX.Element {
  const t = useTranslate()
  if (hasPhoto) {
    return (
      <button
        type="button"
        disabled={isDisabled}
        onClick={onPick}
        className="absolute inset-0 cursor-pointer rounded-[inherit] outline-none focus-ring"
        {...controlProps}
      >
        <span className="sr-only">{t('add_gift.photo.change')}</span>
      </button>
    )
  }
  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onPick}
      className="flex size-full cursor-pointer flex-col items-center justify-center gap-1 rounded-[inherit] border-2 border-dashed border-rule-strong px-2 text-center text-xs font-semibold text-muted-foreground transition-press outline-none hover:bg-raised focus-ring aria-invalid:border-danger"
      {...controlProps}
    >
      <CameraIcon className="size-6" />
      {t('add_gift.photo.add_label')}
    </button>
  )
}

async function readAsDataUrl(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.addEventListener('load', () => {
      resolve(typeof reader.result === 'string' ? reader.result : null)
    })
    reader.addEventListener('error', () => {
      resolve(null)
    })
    reader.readAsDataURL(file)
  })
}
