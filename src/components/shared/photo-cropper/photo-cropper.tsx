'use client'

import { useId, useRef, useState } from 'react'
import Cropper from 'react-easy-crop'
import { MinusIcon, PlusIcon, RotateIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { QUARTER_TURN_DEGREES } from '@/lib/crop-photo'
import type { PhotoCrop } from '@/lib/crop-photo'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { computeCropLayout } from './crop-layout'
import type { CropFrameMeasure } from './crop-layout'
import { useIsSettled } from './use-is-settled'

export const PhotoCropFrames = {
  CIRCLE: 'circle',
  COVER: 'cover',
} as const

export type PhotoCropFrame = (typeof PhotoCropFrames)[keyof typeof PhotoCropFrames]

interface FrameStyle {
  aspect: number
  cropShape: 'round' | 'rect'
  className: string
  frameShare: number
}

const FRAME_STYLES: Readonly<Record<PhotoCropFrame, FrameStyle>> = {
  circle: {
    aspect: 1,
    cropShape: 'round',
    className: 'aspect-square max-w-[340px]',
    frameShare: 1,
  },
  cover: { aspect: 3 / 2, cropShape: 'rect', className: 'aspect-4/3', frameShare: 0.86 },
}

const MIN_ZOOM = 1
const MAX_ZOOM = 4
const ZOOM_STEP = 0.05
const KEYBOARD_STEP_PX = 8
const UPRIGHT = 0
const QUARTER_TURNS_PER_TURN = 4
const RIGHT_TURN = 1
const LEFT_TURN = QUARTER_TURNS_PER_TURN - RIGHT_TURN
const CENTERED = { x: 0, y: 0 }

interface PhotoCropperProps {
  frame: PhotoCropFrame
  photoUrl: string
  isDisabled: boolean
  onCropChange: (crop: PhotoCrop) => void
  onUnreadable: () => void
}

export function PhotoCropper({
  frame,
  photoUrl,
  isDisabled,
  onCropChange,
  onUnreadable,
}: PhotoCropperProps): React.JSX.Element {
  const t = useTranslate()
  const { aspect, cropShape, className, frameShare } = FRAME_STYLES[frame]
  const [crop, setCrop] = useState(CENTERED)
  const [quarterTurns, setQuarterTurns] = useState(UPRIGHT)
  const [zoom, setZoom] = useState(MIN_ZOOM)
  const [measure, setMeasure] = useState<CropFrameMeasure | null>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const isSettled = useIsSettled(frameRef)
  const { cropSize, minZoom } = computeCropLayout({
    measure,
    aspect,
    frameShare,
    isSideways: quarterTurns % 2 === 1,
  })
  const rotate = (addedTurns: number): void => {
    setCrop(CENTERED)
    setQuarterTurns((turns) => (turns + addedTurns) % QUARTER_TURNS_PER_TURN)
  }
  return (
    <div className="flex flex-col gap-3" inert={isDisabled}>
      <div
        ref={frameRef}
        className={cn(
          'relative mx-auto w-full overflow-hidden rounded-card bg-sunken lg:max-w-none',
          className,
        )}
      >
        {isSettled ? (
          <Cropper
            image={photoUrl}
            crop={crop}
            zoom={zoom * minZoom}
            aspect={aspect}
            rotation={quarterTurns * QUARTER_TURN_DEGREES}
            minZoom={MIN_ZOOM * minZoom}
            maxZoom={MAX_ZOOM * minZoom}
            cropShape={cropShape}
            showGrid={false}
            objectFit="contain"
            keyboardStep={KEYBOARD_STEP_PX}
            onCropChange={setCrop}
            onZoomChange={(nextZoom) => {
              setZoom(nextZoom / minZoom)
            }}
            setMediaSize={(mediaSize) => {
              setMeasure({ frameWidth: frameRef.current?.offsetWidth ?? 0, mediaSize })
            }}
            {...(cropSize === null ? {} : { cropSize })}
            onCropComplete={(_area, areaPixels) => {
              onCropChange({ photoUrl, area: areaPixels, quarterTurns })
            }}
            mediaProps={{ alt: '', onError: onUnreadable }}
            cropperProps={{ role: 'group', 'aria-label': t('common.photo.crop_area') }}
            classes={{ cropAreaClassName: 'focus-ring' }}
          />
        ) : null}
      </div>
      <div className="mx-auto flex w-full max-w-[340px] lg:max-w-none items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t('common.photo.rotate_left')}
          onClick={() => {
            rotate(LEFT_TURN)
          }}
        >
          <RotateIcon className="-scale-x-100" />
        </Button>
        <ZoomSlider zoom={zoom} onZoomChange={setZoom} />
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t('common.photo.rotate_right')}
          onClick={() => {
            rotate(RIGHT_TURN)
          }}
        >
          <RotateIcon />
        </Button>
      </div>
    </div>
  )
}

interface ZoomSliderProps {
  zoom: number
  onZoomChange: (zoom: number) => void
}

function ZoomSlider({ zoom, onZoomChange }: ZoomSliderProps): React.JSX.Element {
  const t = useTranslate()
  const zoomId = useId()
  return (
    <>
      <label htmlFor={zoomId} className="sr-only">
        {t('common.photo.zoom')}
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
          onZoomChange(event.currentTarget.valueAsNumber)
        }}
        className="h-11 min-w-0 flex-1 cursor-pointer rounded-pill accent-brand outline-none focus-ring"
      />
      <PlusIcon className="size-4 shrink-0 text-muted-foreground" />
    </>
  )
}
