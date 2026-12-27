import { motion } from 'motion/react'
import { useShouldReduceMotion } from '@/lib/motion'
import type { GiftContents } from '../../round/pick-gift-contents'
import type { TapCounts } from '../../round/tap-counts'
import { PhotoCard } from './photo-card'
import type { PhotoSpot } from './photo-spot'
import { TornPhoto } from './torn-photo'

export const PHOTO_FLIGHT_S = 3.4
const PHOTO_TIMES = [0, 0.06, 0.2, 0.32, 0.62, 0.8, 0.94, 1]
const PHOTO_SCALE = 1.25
const LIFT_PX = 30
const DRIFT_PX = 22

interface InstantPhotoProps {
  counts: TapCounts
  contents: GiftContents
  cameraTop: Omit<PhotoSpot, 'degrees'>
  spot: PhotoSpot
  isTorn: boolean
}

export function InstantPhoto({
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
      transition={{ duration: PHOTO_FLIGHT_S, times: PHOTO_TIMES, ease: 'easeInOut' }}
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
