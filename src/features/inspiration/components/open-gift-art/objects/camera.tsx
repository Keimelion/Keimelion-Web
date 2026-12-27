import { motion } from 'motion/react'
import { MotionDurations } from '@/lib/motion'
import { PlayOnce } from '../effects/play-once'
import { useIsStill } from '../effects/still-context'
import { PHOTO_FLIGHT_S } from '../scene/gift-photos/instant-photo'
import type { GiftObjectProps } from './gift-object-props'

const PHOTO_VIEWING_S = 1.2
export const CAMERA_DURATION_S = PHOTO_FLIGHT_S + PHOTO_VIEWING_S
const CLICK = { y: [0, 4, 0], transition: { duration: MotionDurations.S } }
const FLASH = {
  opacity: [0, 0.95, 0],
  scale: [0.3, 1.2, 1.5],
  transition: { duration: 0.5, times: [0, 0.2, 1] },
}

export function Camera({ taps }: GiftObjectProps): React.JSX.Element {
  const isStill = useIsStill()
  const canFlash = taps > 0 && !isStill
  return (
    <g>
      <PlayOnce taps={taps} animation={CLICK}>
        <g transform="rotate(7)">
          <rect x="-14" y="-56" width="28" height="16" rx="5" className="fill-footer" />
          <rect x="-32" y="-46" width="64" height="60" rx="9" className="fill-tint-lilac" />
          <rect x="-32" y="-36" width="64" height="6" className="fill-gift-ribbon/50" />
          <circle cy="-20" r="17" className="fill-gift-ribbon" />
          <circle cy="-20" r="11" className="fill-footer" />
          <circle cx="-4" cy="-24" r="3" className="fill-gift-ribbon" />
        </g>
      </PlayOnce>
      <g className="pointer-events-none">
        <motion.circle
          key={taps}
          cy="-20"
          r="46"
          className="fill-gift-ribbon"
          initial={{ opacity: 0 }}
          animate={canFlash ? FLASH : { opacity: 0 }}
        />
      </g>
    </g>
  )
}
