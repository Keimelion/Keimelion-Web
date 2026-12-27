import { motion } from 'motion/react'
import { PlayOnce } from '../effects/play-once'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'

const TOASTS = [
  { x: -17, height: -78, spin: -14, delay: 0 },
  { x: 17, height: -92, spin: 16, delay: 0.07 },
] as const
const TOAST_S = 1.6
const TOAST_TIMES = [0, 0.14, 0.4, 0.72, 0.84, 1]
const JOLT = {
  y: [0, 5, -5, 0, 2, 0],
  transition: { duration: 0.9 },
}
const LEVER = { y: [0, 16, 0, 0], transition: { duration: 0.7, times: [0, 0.3, 0.45, 1] } }

export function Toaster({ taps }: GiftObjectProps): React.JSX.Element {
  const isStill = useIsStill()
  const isPopping = taps > 0 && !isStill
  return (
    <g>
      {TOASTS.map(({ x, height, spin, delay }) => (
        <motion.g
          key={`${String(x)}-${String(taps)}`}
          initial={false}
          animate={isPopping ? { y: [0, 10, height, 4, -6, 0], rotate: [0, 0, spin, 0, 0, 0] } : {}}
          transition={{ duration: TOAST_S, delay, times: TOAST_TIMES }}
        >
          <g transform={`translate(${String(x)} 0)`}>
            <path
              d="M-13-30v-32c-6-4-5-16 6-16H7c11 0 12 12 6 16v32z"
              className="fill-parcel-edge"
            />
            <path
              d="M-9-32v-32c-4-3-3-10 3-10H6c6 0 7 7 3 10v32z"
              className="fill-parcel-tape-top"
            />
          </g>
        </motion.g>
      ))}
      <PlayOnce taps={taps} animation={JOLT}>
        <PlayOnce taps={taps} animation={LEVER}>
          <rect x="38" y="-34" width="14" height="8" rx="4" className="fill-footer" />
        </PlayOnce>
        <path
          d="M-42 30v-66a16 16 0 0 1 16-16h52a16 16 0 0 1 16 16v66z"
          className="fill-tint-sky"
        />
        <path
          d="M-30-52h26M4-52h26"
          strokeWidth="5"
          strokeLinecap="round"
          className="stroke-footer"
        />
        <path
          d="M-31-18v-14a8 8 0 0 1 8-8"
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          className="stroke-gift-ribbon/50"
        />
        <circle cx="22" cy="-14" r="7" className="fill-gift-ribbon" />
        <path d="M22-14v-5" strokeWidth="2.5" strokeLinecap="round" className="stroke-footer" />
      </PlayOnce>
    </g>
  )
}
