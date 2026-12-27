import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { useState } from 'react'
import { MotionDurations, MotionEasings } from '@/lib/motion'
import { RockOnChange } from '../effects/rock-on-change'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'

const WIND_SWAY_DEGREES = 7
const BALLOON_STRETCH = 1.2
const BALLOON_KNOT_HEIGHT = 7
const HIDDEN_IN_BOX_PX = 190
const DEFLATED_SCALE = 0.2
const NEXT_BALLOON_DELAY_S = 2.3
const INFLATE_DELAY_S = 2.75
const INFLATE_DURATION_S = 0.8
export const BALLOONS_DURATION_S = INFLATE_DELAY_S + INFLATE_DURATION_S

const BALLOON_VARIANTS: Variants = {
  hidden: { y: HIDDEN_IN_BOX_PX },
  shown: {
    y: 0,
    transition: {
      duration: MotionDurations.L,
      delay: NEXT_BALLOON_DELAY_S,
      ease: MotionEasings.SOFT_OUT,
    },
  },
  gone: { pointerEvents: 'none' },
}
const STRING_VARIANTS: Variants = {
  shown: { y: 0, rotate: 0 },
  gone: {
    y: HIDDEN_IN_BOX_PX,
    rotate: 14,
    transition: { duration: MotionDurations.L, ease: 'easeIn' },
  },
}
const BODY_VARIANTS: Variants = {
  hidden: { scale: DEFLATED_SCALE },
  shown: {
    scale: 1,
    transition: {
      duration: INFLATE_DURATION_S,
      delay: INFLATE_DELAY_S,
      ease: MotionEasings.SPRING,
    },
  },
  gone: {
    x: [0, 12, -8, 14],
    y: -340,
    opacity: [1, 1, 1, 0],
    transition: { duration: 2, ease: 'easeIn' },
  },
}

export function Balloons({ nudges }: GiftObjectProps): React.JSX.Element {
  return (
    <RockOnChange trigger={nudges.wind} degrees={WIND_SWAY_DEGREES}>
      <Balloon x={24} y={-122} radius={22} className="fill-tint-mustard" />
      <Balloon x={-16} y={-142} radius={27} className="fill-brand" />
    </RockOnChange>
  )
}

interface BalloonProps {
  x: number
  y: number
  radius: number
  className: string
}

function Balloon({ x, y, radius, className }: BalloonProps): React.JSX.Element {
  const isStill = useIsStill()
  const [flownCount, setFlownCount] = useState(0)
  const bottom = y + radius * BALLOON_STRETCH
  const stringTop = bottom + BALLOON_KNOT_HEIGHT - 1

  function letGo(): void {
    if (isStill) return
    setFlownCount((count) => count + 1)
  }

  return (
    <AnimatePresence initial={false}>
      <motion.g
        key={flownCount}
        onClick={letGo}
        variants={BALLOON_VARIANTS}
        initial="hidden"
        animate="shown"
        exit="gone"
      >
        <motion.path
          variants={STRING_VARIANTS}
          d={`M${String(x)} ${String(stringTop)}C${String(x)} ${String(stringTop + 45)} 0 -40 0 20`}
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          className="stroke-footer"
        />
        <motion.g variants={BODY_VARIANTS} style={{ originY: 1 }}>
          <g transform={`translate(${String(x)} ${String(bottom)})`} className={className}>
            <path d="M0-2l5.5 9h-11z" />
          </g>
          <ellipse cx={x} cy={y} rx={radius} ry={radius * BALLOON_STRETCH} className={className} />
          <ellipse
            cx={x - radius * 0.35}
            cy={y - radius * 0.45}
            rx={radius * 0.2}
            ry={radius * 0.34}
            className="fill-gift-ribbon/45"
          />
        </motion.g>
      </motion.g>
    </AnimatePresence>
  )
}
