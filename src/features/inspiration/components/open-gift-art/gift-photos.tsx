'use client'

import { MotionConfig, motion } from 'motion/react'
import { useId } from 'react'
import { useShouldReduceMotion } from '@/lib/motion'
import { NO_NUDGES, getNudges, isLampLit } from './gift-object-props'
import type { TapCounts } from './gift-object-props'
import { GIFT_OBJECTS } from './gift-objects'
import { SmallObjects } from './pick-gift-contents'
import type { GiftContents } from './pick-gift-contents'
import { LampLight } from './lamp-light'
import { getLampSlot, placeObjects } from './place-objects'
import { StillContext } from './still-context'

const PHOTO_S = 3.4
const PHOTO_TIMES = [0, 0.06, 0.2, 0.32, 0.62, 0.8, 0.94, 1]
const PHOTO_SCALE = 1.25
const LIFT_PX = 30
const DRIFT_PX = 22
const TORN_KEPT_COUNT = 3
const TEAR_S = 1.1
const TEAR_TIMES = [0, 0.12, 0.24, 0.45, 1]
const TORN_HALVES = [
  { path: 'M-30-60H3L-3-44 4-33-4-21 3-9-1 6H-30z', direction: -1 },
  { path: 'M30-60H3L-3-44 4-33-4-21 3-9-1 6H30z', direction: 1 },
] as const
const PAPER_SCRAPS = [
  { x: -24, y: -66, degrees: -160 },
  { x: -10, y: -82, degrees: 120 },
  { x: 8, y: -74, degrees: -90 },
  { x: 22, y: -62, degrees: 200 },
  { x: 2, y: -58, degrees: 60 },
] as const
const DEVELOP = { duration: 1.2, delay: 0.9 }

export interface PhotoSpot {
  x: number
  y: number
  degrees: number
}

interface GiftPhotosProps {
  photos: readonly TapCounts[]
  contents: GiftContents
  cameraTop: Omit<PhotoSpot, 'degrees'>
  spots: readonly PhotoSpot[]
}

export function GiftPhotos({
  photos,
  contents,
  cameraTop,
  spots,
}: GiftPhotosProps): React.JSX.Element {
  const firstVisible = Math.max(photos.length - spots.length, 0)
  return (
    <g className="pointer-events-none">
      {photos.map((counts, shotNumber) => {
        const spot = spots[shotNumber % spots.length]
        if (shotNumber < firstVisible - TORN_KEPT_COUNT || spot === undefined) return null
        return (
          <InstantPhoto
            key={shotNumber}
            counts={counts}
            contents={contents}
            cameraTop={cameraTop}
            spot={spot}
            isTorn={shotNumber < firstVisible}
          />
        )
      })}
    </g>
  )
}

interface InstantPhotoProps {
  counts: TapCounts
  contents: GiftContents
  cameraTop: Omit<PhotoSpot, 'degrees'>
  spot: PhotoSpot
  isTorn: boolean
}

function InstantPhoto({
  counts,
  contents,
  cameraTop,
  spot,
  isTorn,
}: InstantPhotoProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  const { x, y } = cameraTop
  const resting = { x: spot.x, y: spot.y, rotate: spot.degrees, scale: PHOTO_SCALE }
  const flight = {
    x: [x, x, x, x, x, (x + spot.x) / 2 + DRIFT_PX, spot.x, spot.x],
    y: [y, y, y, y - LIFT_PX, y - LIFT_PX, (y + spot.y) / 2, spot.y, spot.y],
    rotate: [0, 0, 0, -5, 4, 16, spot.degrees - 3, spot.degrees],
    scaleX: [1, 1, 1, ...Array.from({ length: 5 }, () => PHOTO_SCALE)],
    scaleY: [0, 0, 1, ...Array.from({ length: 5 }, () => PHOTO_SCALE)],
  }
  return (
    <motion.g
      initial={shouldReduceMotion ? false : { x, y, scaleY: 0 }}
      animate={shouldReduceMotion ? resting : flight}
      transition={{ duration: PHOTO_S, times: PHOTO_TIMES, ease: 'easeInOut' }}
      style={{ originY: 1 }}
    >
      {isTorn ? (
        <TornPhoto counts={counts} contents={contents} />
      ) : (
        <PhotoCard counts={counts} contents={contents} isDeveloping={!shouldReduceMotion} />
      )}
    </motion.g>
  )
}

interface TornPhotoProps {
  counts: TapCounts
  contents: GiftContents
}

function TornPhoto({ counts, contents }: TornPhotoProps): React.JSX.Element | null {
  const tearId = useId()
  const shouldReduceMotion = useShouldReduceMotion()
  if (shouldReduceMotion) return null
  return (
    <>
      {TORN_HALVES.map(({ path, direction }) => (
        <motion.g
          key={path}
          animate={{
            x: [0, direction * -1.5, direction * 1.5, direction * 9, direction * 30],
            y: [0, 0, 0, -12, 34],
            rotate: [0, 0, 0, direction * 10, direction * 65],
            opacity: [1, 1, 1, 1, 0],
          }}
          transition={{ duration: TEAR_S, times: TEAR_TIMES, ease: 'easeInOut' }}
        >
          <clipPath id={`${tearId}${String(direction)}`}>
            <path d={path} />
          </clipPath>
          <g clipPath={`url(#${tearId}${String(direction)})`}>
            <PhotoCard counts={counts} contents={contents} isDeveloping={false} />
          </g>
        </motion.g>
      ))}
      {PAPER_SCRAPS.map(({ x, y, degrees }) => (
        <motion.path
          key={x}
          d="M-2.5-2L2-2.5 3 1.5-1.5 2.5z"
          strokeWidth="0.5"
          className="fill-gift-ribbon stroke-footer/25"
          initial={{ x: 0, y: -28, opacity: 0 }}
          animate={{
            x: [0, 0, x * 0.7, x * 1.4],
            y: [-28, -28, y, 4],
            rotate: [0, 0, degrees / 2, degrees],
            opacity: [0, 1, 1, 0],
          }}
          transition={{ duration: TEAR_S, times: [0, 0.24, 0.5, 1], ease: 'easeInOut' }}
        />
      ))}
    </>
  )
}

interface PhotoCardProps {
  counts: TapCounts
  contents: GiftContents
  isDeveloping: boolean
}

function PhotoCard({ counts, contents, isDeveloping }: PhotoCardProps): React.JSX.Element {
  const windowId = useId()
  return (
    <>
      <clipPath id={windowId}>
        <rect x="-18" y="-48" width="36" height="36" rx="1.5" />
      </clipPath>
      <rect
        x="-22"
        y="-52"
        width="44"
        height="52"
        rx="3"
        strokeWidth="0.75"
        className="fill-gift-ribbon stroke-footer/25"
      />
      <g clipPath={`url(#${windowId})`}>
        <rect x="-18" y="-48" width="36" height="36" className="fill-tint-sky/40" />
        {isLampLit(counts) ? (
          <rect x="-18" y="-48" width="36" height="36" className="fill-footer/65" />
        ) : null}
        <g transform="translate(0 -12) scale(.19) translate(-210 -206)">
          <GiftPicture counts={counts} contents={contents} />
        </g>
        {isDeveloping ? (
          <motion.rect
            x="-18"
            y="-48"
            width="36"
            height="36"
            className="fill-footer"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={DEVELOP}
          />
        ) : null}
      </g>
    </>
  )
}

interface GiftPictureProps {
  counts: TapCounts
  contents: GiftContents
}

function GiftPicture({ counts, contents }: GiftPictureProps): React.JSX.Element {
  const nudges = { ...NO_NUDGES, wind: getNudges(counts).wind }
  return (
    <StillContext value>
      <MotionConfig reducedMotion="always">
        {placeObjects(contents)
          .filter(({ name }) => name !== SmallObjects.CAMERA)
          .map(({ name, slot }) => {
            const GiftObject = GIFT_OBJECTS[name]
            return (
              <g key={name} transform={slot}>
                <GiftObject taps={counts[name] ?? 0} nudges={nudges} />
              </g>
            )
          })}
        <g transform={getLampSlot(contents)}>
          <LampLight isLit={isLampLit(counts)} />
        </g>
      </MotionConfig>
    </StillContext>
  )
}
