'use client'

import { motion } from 'motion/react'
import { BowGeometry } from '@/components/icons'
import { MotionEasings } from '@/lib/motion'
import { TIE_DURATION_S, TieTiming } from './tie-timing'

const TUG_STRETCH = 1.1
const TUG_SQUASH = 0.9
const INSTANT_S = 0.01

interface UntyingBowGlyphProps {
  delay: number
  pace?: number
}

// Plays TyingBowGlyph backwards: tug, tails, knot, then loops.
export function UntyingBowGlyph({ delay, pace = 1 }: UntyingBowGlyphProps): React.JSX.Element {
  const mirror = (tieDelay: number, duration: number): { delay: number; duration: number } => ({
    delay: delay + (TIE_DURATION_S - tieDelay - duration) * pace,
    duration: duration * pace,
  })
  const loops = mirror(TieTiming.LOOPS_DELAY_S, TieTiming.LOOPS_S)
  return (
    <g transform={BowGeometry.OFFSET_TRANSFORM} fill="currentColor">
      <motion.path
        d={BowGeometry.TAILS_PATH}
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        style={{ originY: 0 }}
        transition={{
          ...mirror(TieTiming.TAILS_DELAY_S, TieTiming.TAILS_S),
          ease: MotionEasings.STANDARD,
        }}
      />
      <motion.g
        initial={{ scaleX: 1, scaleY: 1 }}
        animate={{ scaleX: [1, TUG_STRETCH, 1], scaleY: [1, TUG_SQUASH, 1] }}
        style={{ originX: 0.5, originY: 0.5 }}
        transition={{
          ...mirror(TieTiming.TUG_DELAY_S, TieTiming.TUG_S),
          ease: MotionEasings.STANDARD,
        }}
      >
        <motion.path
          d={BowGeometry.LOOPS_PATH}
          fill="none"
          stroke="currentColor"
          strokeWidth={BowGeometry.LOOPS_STROKE_WIDTH}
          strokeLinejoin="round"
          strokeLinecap="round"
          initial={{ pathLength: 1, opacity: 1 }}
          animate={{ pathLength: 0, opacity: 0 }}
          transition={{
            pathLength: { ...loops, ease: MotionEasings.STANDARD },
            opacity: { duration: INSTANT_S, delay: loops.delay + loops.duration },
          }}
        />
      </motion.g>
      <motion.circle
        cx={BowGeometry.KNOT_CENTER_X}
        cy={BowGeometry.KNOT_CENTER_Y}
        r={BowGeometry.KNOT_RADIUS}
        initial={{ scale: 1 }}
        animate={{ scale: 0 }}
        style={{ originX: 0.5, originY: 0.5 }}
        transition={{
          ...mirror(TieTiming.KNOT_DELAY_S, TieTiming.KNOT_S),
          ease: MotionEasings.STANDARD,
        }}
      />
    </g>
  )
}
