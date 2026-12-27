import { motion } from 'motion/react'
import { PlayOnce } from '../effects/play-once'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'

const CUCKOO_DURATION_S = 3
const PROGRESS = [0, 0.1, 0.2, 0.35, 0.45, 0.6, 0.7, 0.88, 1]
const BIRD_OUT = {
  scale: [0, 0, 1.15, 0.9, 1.15, 0.9, 1.15, 0, 0],
  y: [0, 0, -3, 2, -3, 2, -3, 0, 0],
  transition: { duration: CUCKOO_DURATION_S, times: PROGRESS },
}
const DOOR_OPEN = {
  scaleX: [1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 1],
  transition: { duration: CUCKOO_DURATION_S, times: PROGRESS },
}
const SWING = {
  rotate: [0, 18, -18, 16, -16, 12, -10, 5, 0],
  transition: { duration: CUCKOO_DURATION_S },
}
const HOUR_MARKS_DEGREES = [0, 90, 180, 270] as const

export function CuckooClock({ taps }: GiftObjectProps): React.JSX.Element {
  const isStill = useIsStill()
  return (
    <g>
      <rect x="-20" y="-70" width="40" height="110" rx="4" className="fill-parcel-edge" />
      <rect x="-13" y="-62" width="26" height="102" rx="3" className="fill-footer/30" />
      <PlayOnce taps={taps} animation={SWING} originY={0}>
        <path d="M0-66v36" strokeWidth="3" className="stroke-tint-mustard" />
        <circle cy="-26" r="9" className="fill-tint-mustard" />
      </PlayOnce>
      <path d="M-30-128h60v62h-60z" className="fill-parcel-right" />
      <path d="M0-168l42 40-7 8L0-153l-35 33-7-8z" className="fill-tint-mint" />
      <path d="M0-153l30 28h-60z" className="fill-parcel-right" />
      <circle cy="-94" r="20" className="fill-gift-ribbon" />
      {HOUR_MARKS_DEGREES.map((degrees) => (
        <circle
          key={degrees}
          cy="-15"
          r="1.8"
          transform={`translate(0 -94) rotate(${String(degrees)})`}
          className="fill-footer"
        />
      ))}
      <path
        d="M0-94v-10M0-94l8 4"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-footer"
      />
      <rect x="-10" y="-142" width="20" height="22" rx="9" className="fill-footer" />
      <motion.g
        key={`door-${String(taps)}`}
        style={{ originX: 0 }}
        initial={false}
        animate={taps > 0 && !isStill ? DOOR_OPEN : {}}
      >
        <rect x="-10" y="-142" width="20" height="22" rx="9" className="fill-brand" />
        <circle cx="5" cy="-130" r="1.8" className="fill-gift-ribbon" />
      </motion.g>
      {taps > 0 && !isStill ? (
        <motion.g key={`bird-${String(taps)}`} initial={{ scale: 0 }} animate={BIRD_OUT}>
          <circle cy="-131" r="12" className="fill-tint-sky" />
          <path d="M-4-129h8l-4 7z" className="fill-tint-mustard" />
          <circle cx="-5" cy="-134" r="2" className="fill-footer" />
          <circle cx="5" cy="-134" r="2" className="fill-footer" />
          <path
            d="M0-142c-1-5 2-7 5-7"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="stroke-tint-sky"
          />
        </motion.g>
      ) : null}
    </g>
  )
}
