import { motion } from 'motion/react'
import { useId } from 'react'
import { PlayOnce } from '../effects/play-once'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'
import { ShelfFrame } from './shelf-frame'

const FEED_S = 2.8
const FEED_TIMES = [0, 0.18, 0.34, 0.44, 0.54, 0.64, 0.82, 1]
const TILT_DEGREES = 128
const FEED = { duration: FEED_S, times: FEED_TIMES, ease: 'easeInOut' } as const
const BOTTLE_TILT = {
  y: [0, -62, -66, -60, -66, -60, -58, 0],
  rotate: [0, 0, TILT_DEGREES, TILT_DEGREES - 6, TILT_DEGREES, TILT_DEGREES - 6, 0, 0],
  transition: FEED,
}
const MILK_STAYS_LEVEL = {
  rotate: [0, 0, -TILT_DEGREES, 6 - TILT_DEGREES, -TILT_DEGREES, 6 - TILT_DEGREES, 0, 0],
  transition: FEED,
}
const MILK_LEVEL = {
  y: [0, 0, 0, 9, 18, 27, 27, 0],
  transition: FEED,
}
const DROPS = [
  { x: 112, delay: 1 },
  { x: 116, delay: 1.3 },
  { x: 111, delay: 1.6 },
] as const
const DROP_FALL = { y: [0, 62], opacity: [0, 1, 1, 0], scale: [0.4, 1, 1, 0.8] }
const DROP_S = 0.55

export function BabyBottle({ taps }: GiftObjectProps): React.JSX.Element {
  const insideId = useId()
  const isStill = useIsStill()
  return (
    <ShelfFrame size={84} bottom={10}>
      <PlayOnce taps={taps} animation={BOTTLE_TILT} originY={0.5}>
        <clipPath id={insideId}>
          <path d="M40 34h40c8 8 10 16 10 24v46a12 12 0 0 1-12 12H42a12 12 0 0 1-12-12V58c0-8 2-16 10-24z" />
        </clipPath>
        <path d="M52 6h16l4 16H48z" className="fill-tint-mustard" />
        <rect x="38" y="20" width="44" height="14" rx="6" className="fill-tint-sky" />
        <g clipPath={`url(#${insideId})`}>
          <rect x="30" y="34" width="60" height="82" className="fill-gift-ribbon" />
          <PlayOnce taps={taps} animation={MILK_STAYS_LEVEL} originY={0.5}>
            <rect x="-65" y="-50" width="250" height="250" fill="none" />
            <PlayOnce taps={taps} animation={MILK_LEVEL}>
              <rect x="-60" y="60" width="240" height="135" className="fill-object-blush" />
            </PlayOnce>
          </PlayOnce>
        </g>
        <path
          d="M70 72h12M74 85h8M70 98h12"
          strokeWidth="4"
          strokeLinecap="round"
          className="stroke-brand-deep"
        />
      </PlayOnce>
      {taps > 0 && !isStill ? (
        <g key={taps} className="pointer-events-none">
          {DROPS.map(({ x, delay }) => (
            <motion.path
              key={delay}
              d={`M${String(x)} 38c5 7 5 12 0 12s-5-5 0-12z`}
              className="fill-object-blush"
              initial={{ opacity: 0 }}
              animate={DROP_FALL}
              transition={{ duration: DROP_S, delay, ease: 'easeIn' }}
            />
          ))}
        </g>
      ) : null}
    </ShelfFrame>
  )
}
