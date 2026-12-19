'use client'

import { motion } from 'motion/react'
import { BowGlyph } from '@/components/icons'
import { MotionEasings } from '@/lib/motion'

interface SentPlaneProps {
  isAnimated: boolean
}

const FOLD_DURATION_S = 0.35
const FLIGHT_DELAY_S = 0.25
const FLIGHT_DURATION_S = 2.2
const FLIGHT_TIMES = [0, 0.2, 0.55, 1]
const TRAIL_TIMES = [0, 0.3, 0.45, 0.75, 1]
const SVG_ORIGIN_STYLE = { transformBox: 'fill-box', originX: 0.5, originY: 0.5 } as const

export function SentPlane({ isAnimated }: SentPlaneProps): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      data-testid="sent-plane"
      viewBox="0 0 100 80"
      className="h-[88px] w-[110px] overflow-visible text-ink"
    >
      <motion.path
        d="M-90 70 Q-40 80 0 50"
        fill="none"
        strokeWidth="2.5"
        strokeDasharray="6 7"
        className="stroke-rule-strong"
        {...(isAnimated
          ? {
              initial: { opacity: 0 },
              animate: { opacity: [0, 0, 1, 1, 0] },
              transition: { duration: FLIGHT_DELAY_S + FLIGHT_DURATION_S, times: TRAIL_TIMES },
            }
          : {})}
      />
      {isAnimated ? <FoldingNote /> : null}
      <motion.g
        style={SVG_ORIGIN_STYLE}
        {...(isAnimated
          ? {
              initial: { opacity: 0, scale: 0.4 },
              animate: {
                opacity: [0, 1, 1, 0],
                scale: [0.4, 1, 1, 0.6],
                x: [0, 0, 40, 200],
                y: [0, 0, -14, -120],
                rotate: [0, 0, -6, -20],
              },
              transition: {
                duration: FLIGHT_DURATION_S,
                times: FLIGHT_TIMES,
                delay: FLIGHT_DELAY_S,
                ease: MotionEasings.STANDARD,
              },
            }
          : {})}
      >
        <PaperPlane />
      </motion.g>
    </svg>
  )
}

function FoldingNote(): React.JSX.Element {
  return (
    <motion.rect
      x="22"
      y="8"
      width="56"
      height="64"
      rx="6"
      strokeWidth="3.5"
      className="fill-raised stroke-current"
      style={SVG_ORIGIN_STYLE}
      initial={{ opacity: 1, scaleY: 1, rotate: 0 }}
      animate={{ opacity: 0, scaleY: 0.15, rotate: -12 }}
      transition={{ duration: FOLD_DURATION_S, ease: MotionEasings.STANDARD }}
    />
  )
}

function PaperPlane(): React.JSX.Element {
  return (
    <>
      <path
        d="M4 44 L96 6 L60 72 L46 50 Z"
        strokeWidth="3.5"
        strokeLinejoin="round"
        className="fill-raised stroke-current"
      />
      <path
        d="M46 50 L96 6 L38 58 Z"
        strokeWidth="3.5"
        strokeLinejoin="round"
        className="fill-paper-lilac stroke-current"
      />
      <g transform="translate(52 22) rotate(-20)">
        <svg x="-13" y="-13" width="26" height="26" viewBox="0 0 100 100" className="text-brand">
          <BowGlyph />
        </svg>
      </g>
    </>
  )
}
