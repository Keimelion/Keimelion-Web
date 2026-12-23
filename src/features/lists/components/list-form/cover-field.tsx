'use client'

import Image from 'next/image'
import { useRef } from 'react'
import type { Control } from 'react-hook-form'
import { CameraIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { MIN_COVER_HEIGHT_PX, MIN_COVER_WIDTH_PX } from '@/features/lists/cover-size'
import { useCoverPicker } from '@/features/lists/hooks/use-cover-picker'
import type { ListFormInput } from '@/features/lists/lists.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'
import { PHOTO_ACCEPT } from '@/lib/photo-upload'
import { CoverCropDialog } from './cover-crop-dialog'
import { OptionalLabel } from './optional-label'

interface CoverFieldProps {
  control: Control<ListFormInput>
  currentCoverUrl: string | null
  isDisabled: boolean
}

export function CoverField({
  control,
  currentCoverUrl,
  isDisabled,
}: CoverFieldProps): React.JSX.Element {
  const t = useTranslate()
  const inputRef = useRef<HTMLInputElement>(null)
  const picker = useCoverPicker(currentCoverUrl)
  return (
    <FormField
      control={control}
      name="coverChange"
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            <OptionalLabel labelId="lists.form.cover_label" />
          </FormLabel>
          <FormControl>
            <div
              role="group"
              aria-label={t('lists.form.cover_label')}
              className="flex flex-col items-start gap-3"
            >
              {picker.shownUrl === null ? null : <CoverPreview url={picker.shownUrl} />}
              <div className="flex flex-wrap gap-2">
                <Button
                  ref={field.ref}
                  variant="ghost"
                  size="sm"
                  disabled={isDisabled}
                  onBlur={field.onBlur}
                  onClick={() => inputRef.current?.click()}
                >
                  <CameraIcon />
                  {t(picker.shownUrl === null ? 'lists.form.cover_add' : 'lists.form.cover_change')}
                </Button>
                {picker.shownUrl === null ? null : (
                  <Button variant="ghost" size="sm" disabled={isDisabled} onClick={picker.remove}>
                    {t('lists.form.cover_remove')}
                  </Button>
                )}
              </div>
            </div>
          </FormControl>
          <input
            ref={inputRef}
            type="file"
            accept={PHOTO_ACCEPT}
            hidden
            tabIndex={-1}
            onChange={(event) => {
              const photo = event.currentTarget.files?.[0]
              event.currentTarget.value = ''
              if (photo !== undefined) picker.pick(photo)
            }}
          />
          <FormDescription>
            {t('lists.form.cover_hint', {
              width: String(MIN_COVER_WIDTH_PX),
              height: String(MIN_COVER_HEIGHT_PX),
            })}
          </FormDescription>
          <FormMessage />
          <CoverCropDialog
            pickedUrl={picker.pickedUrl}
            isCropping={picker.isCropping}
            onConfirm={picker.confirmCrop}
            onUnreadable={picker.rejectUnreadable}
            onClose={picker.cancelCrop}
          />
        </FormItem>
      )}
    />
  )
}

interface CoverPreviewProps {
  url: string
}

function CoverPreview({ url }: CoverPreviewProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <span className="relative block aspect-3/2 w-full max-w-[280px] overflow-hidden rounded-field bg-sunken">
      <Image
        src={url}
        alt={t('lists.form.cover_alt')}
        fill
        unoptimized
        className="object-cover brightness-(--photo-brightness)"
      />
    </span>
  )
}
