import { motion } from 'motion/react'
import { PlayOnce } from '../effects/play-once'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'

const JACK_DURATION_S = 3.2
const POP_TIMES = [0, 0.08, 0.2, 0.28, 0.36, 0.44, 0.8, 0.94, 1]
const POP = { duration: JACK_DURATION_S, times: POP_TIMES }
const HIDDEN_PX = 116
const JACK_OUT = {
  y: [HIDDEN_PX, HIDDEN_PX, -14, 10, -6, 0, 0, HIDDEN_PX, HIDDEN_PX],
  rotate: [0, 0, 7, -7, 5, -3, 3, 0, 0],
  transition: POP,
}
const SPRING_OUT = {
  scaleY: [0.1, 0.1, 1.2, 0.85, 1.08, 1, 1, 0.1, 0.1],
  transition: POP,
}
const LID_OPEN = {
  rotate: [0, -4, -112, -104, -110, -108, -108, 0, 0],
  transition: POP,
}
const CRANK_TURN = { rotate: [0, 360], transition: { duration: 0.5, ease: 'easeIn' as const } }
const STAR_PATH = 'M0-13l4 9 9 1-7 6 2 10-8-5-8 5 2-10-7-6 9-1z'

export function JackInTheBox({ taps }: GiftObjectProps): React.JSX.Element {
  const isStill = useIsStill()
  const isPopping = taps > 0 && !isStill
  return (
    <g transform="translate(0 4) scale(0.88)">
      {isPopping ? (
        <g key={taps} transform="translate(0 -19) scale(0.64)">
          <motion.path
            d="M-9-54l18-5-18-6 18-5-18-6 18-5-18-6 18-5"
            fill="none"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ originY: 1 }}
            initial={{ scaleY: 0.1 }}
            animate={SPRING_OUT}
            className="stroke-footer"
          />
          <motion.g initial={{ y: HIDDEN_PX }} animate={JACK_OUT} style={{ originY: 1 }}>
            <Jack />
          </motion.g>
        </g>
      ) : null}
      <motion.g
        key={`lid-${String(taps)}`}
        style={{ originX: 0, originY: 1 }}
        initial={false}
        animate={isPopping ? LID_OPEN : {}}
      >
        <rect x="-41" y="-62" width="82" height="11" rx="4" className="fill-tint-mustard" />
      </motion.g>
      <rect x="-37" y="-52" width="74" height="82" rx="4" className="fill-tint-lilac" />
      <path d={STAR_PATH} transform="translate(0 -22) scale(1.3)" className="fill-gift-ribbon" />
      <g transform="translate(41 -24)">
        <PlayOnce taps={taps} animation={CRANK_TURN} originY={0.5}>
          <circle r="13" className="fill-transparent" />
          <path d="M0 0v-11" strokeWidth="4" strokeLinecap="round" className="stroke-footer" />
          <circle cy="-12" r="4.5" className="fill-brand" />
        </PlayOnce>
        <circle r="4" className="fill-footer" />
      </g>
    </g>
  )
}

function Jack(): React.JSX.Element {
  return (
    <g>
      <path d="M-20-92l8 8 12-7 12 7 8-8-4 18h-32z" className="fill-tint-mint" />
      <circle cx="-19" cy="-112" r="9" className="fill-tint-mustard" />
      <circle cx="19" cy="-112" r="9" className="fill-tint-mustard" />
      <circle cy="-110" r="20" className="fill-gift-ribbon" />
      <path d="M-17-122C-9-128 9-128 17-122L0-158z" className="fill-brand" />
      <circle cy="-158" r="5.5" className="fill-tint-mustard" />
      <circle cx="-7" cy="-113" r="2.8" className="fill-footer" />
      <circle cx="7" cy="-113" r="2.8" className="fill-footer" />
      <circle cy="-106" r="4.5" className="fill-brand" />
      <path
        d="M-8-100c5 5 11 5 16 0"
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="stroke-footer"
      />
    </g>
  )
}
