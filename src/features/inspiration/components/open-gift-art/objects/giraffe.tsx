import { motion } from 'motion/react'
import { BLINK } from '../effects/blink'
import { PlayOnce } from '../effects/play-once'
import { RockOnChange } from '../effects/rock-on-change'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'

const SWAY_DEGREES = 7
const HEAD_TILT = { rotate: [0, 12, 12, -8, 0], transition: { duration: 1.5 } }
const EAR_WIGGLE = { rotate: [0, 16, -10, 14, 0], transition: { duration: 0.8 } }
const MOUTH_TIMES = [0, 0.15, 0.85, 1]
const MOUTH_S = 1.7
const MOUTH_OPEN = {
  scaleY: [0, 1, 1, 0],
  transition: { duration: MOUTH_S, times: MOUTH_TIMES },
}
const SMILE_BACK = {
  opacity: [0, 0, 1],
  transition: { duration: MOUTH_S, times: [0, 0.92, 1] },
}
const TONGUE_OUT = {
  scaleY: [0, 0, 1, 0.7, 1, 0.7, 0, 0],
  transition: { duration: MOUTH_S, times: [0, 0.15, 0.3, 0.42, 0.54, 0.66, 0.8, 1] },
}
const SPOTS = [
  'M-11-98l9-4 4 9-8 6-7-4z',
  'M3-84l9-2 1 12-9 2z',
  'M-14-74l10-1 2 11-9 5-5-6z',
  'M2-58l11-1 2 12-10 3z',
  'M-18-46l12-2 2 12-11 5z',
  'M1-33l13-1 3 13-13 2z',
] as const

export function Giraffe({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  const isStill = useIsStill()
  const isLicking = taps > 0 && !isStill
  return (
    <RockOnChange trigger={taps + nudges.bounce} degrees={SWAY_DEGREES}>
      <path d="M-11-112h24l8 152h-46z" className="fill-tint-mustard" />
      {SPOTS.map((path) => (
        <path key={path} d={path} className="fill-parcel-edge" />
      ))}
      <PlayOnce taps={taps} animation={HEAD_TILT}>
        <path
          d="M-7-146v-14m14 14v-14"
          strokeWidth="4"
          strokeLinecap="round"
          className="stroke-tint-mustard"
        />
        <circle cx="-7" cy="-162" r="4.5" className="fill-parcel-edge" />
        <circle cx="7" cy="-162" r="4.5" className="fill-parcel-edge" />
        <PlayOnce taps={taps} animation={EAR_WIGGLE}>
          <path
            d="M-15-138c-10-8-18-7-22-2 5 7 13 9 22 7zM15-138c10-8 18-7 22-2-5 7-13 9-22 7z"
            className="fill-tint-mustard"
          />
        </PlayOnce>
        <path
          d="M-19-132a19 17 0 0 1 38 0c0 10-3 14-3 20a16 13 0 0 1-32 0c0-6-3-10-3-20z"
          className="fill-tint-mustard"
        />
        <ellipse cy="-111" rx="17" ry="12" className="fill-gift-ribbon" />
        <g className="fill-footer">
          <PlayOnce taps={nudges.flash} animation={BLINK} originY={0.5}>
            <circle cx="-9" cy="-131" r="3.5" />
            <circle cx="9" cy="-131" r="3.5" />
          </PlayOnce>
          <circle cx="-5" cy="-114" r="1.8" />
          <circle cx="5" cy="-114" r="1.8" />
        </g>
        {isLicking ? (
          <g key={taps}>
            <motion.path
              d="M-7-108h14c0 6-3 9-7 9s-7-3-7-9z"
              style={{ originY: 0 }}
              initial={{ scaleY: 0 }}
              animate={MOUTH_OPEN}
              className="fill-footer"
            />
            <motion.path
              d="M-4-104h8v12a4 4 0 0 1-8 0z"
              style={{ originY: 0 }}
              initial={{ scaleY: 0 }}
              animate={TONGUE_OUT}
              className="fill-brand"
            />
            <motion.g initial={{ opacity: 0 }} animate={SMILE_BACK}>
              <Smile />
            </motion.g>
          </g>
        ) : (
          <Smile />
        )}
      </PlayOnce>
    </RockOnChange>
  )
}

function Smile(): React.JSX.Element {
  return (
    <path
      d="M-6-107c4 3 8 3 12 0"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      className="stroke-footer"
    />
  )
}
