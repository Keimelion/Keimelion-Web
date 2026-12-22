'use client'

import { useId, useRef, useState } from 'react'
import Cropper from 'react-easy-crop'
import type { Area } from 'react-easy-crop'
import { MinusIcon, PlusIcon } from '@/components/icons'
import { useIsSettled } from '@/features/profile/hooks/use-is-settled'
import { useTranslate } from '@/lib/i18n/use-translate'

const SQUARE_ASPECT = 1
const MIN_ZOOM = 1
const MAX_ZOOM = 4
const ZOOM_STEP = 0.05
const KEYBOARD_STEP_PX = 8
const CENTERED = { x: 0, y: 0 }

interface PhotoCropperProps {
  photoUrl: string
  isDisabled: boolean
  onAreaChange: (area: Area) => void
  onUnreadable: () => void
}

export function PhotoCropper({
  photoUrl,
  isDisabled,
  onAreaChange,
  onUnreadable,
}: PhotoCropperProps): React.JSX.Element {
  const t = useTranslate()
  const zoomId = useId()
  const [crop, setCrop] = useState(CENTERED)
  const [zoom, setZoom] = useState(MIN_ZOOM)
  const frameRef = useRef<HTMLDivElement>(null)
  const isSettled = useIsSettled(frameRef)
  return (
    <div className="flex flex-col gap-3" inert={isDisabled}>
      <div
        ref={frameRef}
        className="relative mx-auto aspect-square w-full max-w-[340px] overflow-hidden rounded-card bg-sunken"
      >
        {isSettled ? (
          <Cropper
            image={photoUrl}
            crop={crop}
            zoom={zoom}
            aspect={SQUARE_ASPECT}
            minZoom={MIN_ZOOM}
            maxZoom={MAX_ZOOM}
            cropShape="round"
            showGrid={false}
            objectFit="cover"
            keyboardStep={KEYBOARD_STEP_PX}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_area, areaPixels) => {
              onAreaChange(areaPixels)
            }}
            mediaProps={{ alt: '', onError: onUnreadable }}
            cropperProps={{ role: 'group', 'aria-label': t('profile.photo.crop_area') }}
            classes={{ cropAreaClassName: 'focus-ring' }}
          />
        ) : null}
      </div>
      <div className="mx-auto flex w-full max-w-[340px] items-center gap-3">
        <label htmlFor={zoomId} className="sr-only">
          {t('profile.photo.zoom')}
        </label>
        <MinusIcon className="size-4 shrink-0 text-muted-foreground" />
        <input
          id={zoomId}
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={ZOOM_STEP}
          value={zoom}
          onChange={(event) => {
            setZoom(event.currentTarget.valueAsNumber)
          }}
          className="h-11 min-w-0 flex-1 cursor-pointer rounded-pill accent-brand outline-none focus-ring"
        />
        <PlusIcon className="size-4 shrink-0 text-muted-foreground" />
      </div>
    </div>
  )
}
