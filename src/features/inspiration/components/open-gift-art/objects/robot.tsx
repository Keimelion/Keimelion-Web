import { motion } from 'motion/react'
import { BLINK } from '../effects/blink'
import { Dance } from '../effects/dance'
import { PlayOnce } from '../effects/play-once'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'

const NOD = { rotate: [0, -9, 9, -6, 0], transition: { duration: 0.9 } }
const LIGHT_COLORS = [
  'fill-tint-mustard',
  'fill-tint-mint',
  'fill-tint-lilac',
  'fill-brand',
] as const
const COLOR_STEP_S = 0.35
const COLOR_DURATION_S = 0.6
const LIGHT_ORDER_STEP_S = 0.12
const HALO_RATIO = 2.1

export function Robot({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  return (
    <Dance rattles={nudges.rattle}>
      <rect x="-9" y="-40" width="18" height="12" className="fill-footer" />
      <PlayOnce taps={taps + nudges.bounce} animation={NOD}>
        <path d="M0-94v-16" strokeWidth="4" strokeLinecap="round" className="stroke-footer" />
        <RobotLight taps={taps} x={0} y={-113} radius={6} order={0} className="fill-brand" />
        <rect x="-42" y="-76" width="84" height="20" rx="6" className="fill-footer" />
        <rect x="-34" y="-96" width="68" height="58" rx="14" className="fill-tint-sky" />
        <rect x="-25" y="-85" width="50" height="34" rx="9" className="fill-gift-ribbon" />
        <g className="fill-footer">
          <PlayOnce taps={nudges.flash} animation={BLINK} originY={0.5}>
            <circle cx="-11" cy="-71" r="5" />
            <circle cx="11" cy="-71" r="5" />
          </PlayOnce>
        </g>
        <path
          d="M-8-60c5 4 11 4 16 0"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="stroke-footer"
        />
      </PlayOnce>
      <rect x="-32" y="-31" width="64" height="60" rx="10" className="fill-tint-sky" />
      <RobotLight taps={taps} x={-14} y={-16} radius={5} order={1} className="fill-brand" />
      <RobotLight taps={taps} x={0} y={-16} radius={5} order={2} className="fill-tint-mustard" />
      <RobotLight taps={taps} x={14} y={-16} radius={5} order={3} className="fill-tint-mint" />
    </Dance>
  )
}

interface RobotLightProps {
  taps: number
  x: number
  y: number
  radius: number
  order: number
  className: string
}

function RobotLight({ taps, x, y, radius, order, className }: RobotLightProps): React.JSX.Element {
  const isStill = useIsStill()
  const isFlashing = taps > 0 && !isStill
  return (
    <g>
      <circle cx={x} cy={y} r={radius} className={className} />
      {isFlashing
        ? LIGHT_COLORS.map((color, step) => (
            <motion.g
              key={`${String(taps)}-${color}`}
              className={color}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{
                duration: COLOR_DURATION_S,
                delay: step * COLOR_STEP_S + order * LIGHT_ORDER_STEP_S,
              }}
            >
              <circle cx={x} cy={y} r={radius * HALO_RATIO} opacity="0.45" />
              <circle cx={x} cy={y} r={radius} />
            </motion.g>
          ))
        : null}
    </g>
  )
}
