'use client'

import { motion } from 'motion/react'
import { useEffect, useMemo } from 'react'
import { useShouldReduceMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface ConfettiProps {
  onDone: () => void
  pieceCount?: number
  fallDistancePx?: number
}

interface ConfettiPiece {
  leftPercent: number
  colorClassName: string
  isRound: boolean
  delaySeconds: number
  durationSeconds: number
  swayPx: number
  spinDegrees: number
}

const DEFAULT_PIECE_COUNT = 12
const PIECE_COLOR_CLASS_NAMES = [
  'bg-brand',
  'bg-gift-mustard',
  'bg-gift-sky',
  'bg-gift-mint',
  'bg-gift-lilac',
  'bg-gift-rose',
]
const LEFT_START_PERCENT = 5
const LEFT_STEP_PERCENT = 29
const DELAY_STEP_S = 0.07
const ROUND_PIECE_EVERY = 3
const DEFAULT_FALL_DISTANCE_PX = 300
const FALL_ROTATION_DEGREES = 540
const SWAY_BASE_PX = 14
const SWAY_STEP_PX = 7
const SWAY_VARIANTS = 4
const SPIN_VARIANTS = 3
const SPIN_STEP_DEGREES = 180
const DURATION_VARIANTS = 5
const DURATION_STEP_S = 0.15
const SWAY_KEYFRAME_FACTORS = [0, 1, -0.7, 0.8, -0.4, 0.2]
const FLIP_KEYFRAMES = [1, -1, 1, -1, 1, -1, 1]
const FLUTTER_EASE = 'easeInOut'
const FALL_DURATION_S = 2.4
const FALL_EASE = [0.3, 0.6, 0.5, 1] as const
const PERCENT = 100

function buildPieces(pieceCount: number): readonly ConfettiPiece[] {
  const delayStepSeconds =
    (DELAY_STEP_S * DEFAULT_PIECE_COUNT) / Math.max(pieceCount, DEFAULT_PIECE_COUNT)
  return Array.from({ length: pieceCount }, (_, position) => ({
    leftPercent: (LEFT_START_PERCENT + position * LEFT_STEP_PERCENT) % PERCENT,
    colorClassName:
      PIECE_COLOR_CLASS_NAMES[position % PIECE_COLOR_CLASS_NAMES.length] ?? 'bg-brand',
    isRound: position % ROUND_PIECE_EVERY === 0,
    delaySeconds: position * delayStepSeconds,
    durationSeconds: FALL_DURATION_S + ((position % DURATION_VARIANTS) - 2) * DURATION_STEP_S,
    swayPx:
      (SWAY_BASE_PX + (position % SWAY_VARIANTS) * SWAY_STEP_PX) * (position % 2 === 0 ? 1 : -1),
    spinDegrees:
      (FALL_ROTATION_DEGREES + (position % SPIN_VARIANTS) * SPIN_STEP_DEGREES) *
      (position % 2 === 0 ? 1 : -1),
  }))
}

const DEFAULT_PIECES = buildPieces(DEFAULT_PIECE_COUNT)

export function Confetti({
  onDone,
  pieceCount = DEFAULT_PIECE_COUNT,
  fallDistancePx = DEFAULT_FALL_DISTANCE_PX,
}: ConfettiProps): React.JSX.Element | null {
  const shouldReduceMotion = useShouldReduceMotion()
  const pieces = useMemo(
    () => (pieceCount === DEFAULT_PIECE_COUNT ? DEFAULT_PIECES : buildPieces(pieceCount)),
    [pieceCount],
  )
  const lastPiecePosition = pieces.length - 1

  useEffect(() => {
    if (shouldReduceMotion) onDone()
  }, [shouldReduceMotion, onDone])

  if (shouldReduceMotion) return null
  return (
    <span
      aria-hidden="true"
      data-testid="confetti"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {pieces.map((piece, position) => (
        <motion.span
          key={piece.leftPercent}
          className={cn(
            'absolute -top-3',
            piece.colorClassName,
            piece.isRound ? 'size-[9px] rounded-pill' : 'h-3 w-2 rounded-[2px]',
          )}
          style={{ left: `${String(piece.leftPercent)}%` }}
          initial={{ x: 0, y: 0, rotate: 0, scaleX: 1, opacity: 0 }}
          animate={{
            x: SWAY_KEYFRAME_FACTORS.map((factor) => factor * piece.swayPx),
            y: fallDistancePx,
            rotate: piece.spinDegrees,
            scaleX: FLIP_KEYFRAMES,
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: piece.durationSeconds,
            delay: piece.delaySeconds,
            ease: FALL_EASE,
            x: { duration: piece.durationSeconds, delay: piece.delaySeconds, ease: FLUTTER_EASE },
            scaleX: {
              duration: piece.durationSeconds,
              delay: piece.delaySeconds,
              ease: FLUTTER_EASE,
            },
            opacity: {
              duration: piece.durationSeconds,
              delay: piece.delaySeconds,
              times: [0, 0.08, 0.7, 1],
            },
          }}
          {...(position === lastPiecePosition ? { onAnimationComplete: onDone } : {})}
        />
      ))}
    </span>
  )
}
