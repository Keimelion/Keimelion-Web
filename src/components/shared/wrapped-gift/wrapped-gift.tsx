'use client'

import { motion, PresenceContext } from 'motion/react'
import { useEffect, useId } from 'react'
import { BowGlyph } from '@/components/icons'
import { TyingBowGlyph } from '@/components/shared/tying-bow'
import { useShouldReduceMotion } from '@/lib/motion'
import { GiftPatterns } from '@/lib/occasions/gift-pattern'
import type { GiftPattern } from '@/lib/occasions/gift-pattern'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'
import { GiftPaperPattern } from './gift-paper-pattern'
import { paceTimeline, UNWRAP_TIMELINE, WRAP_TIMELINE } from './gift-timelines'
import type { GiftTimeline } from './gift-timelines'

export const WrappedGiftModes = {
  STATIC: 'static',
  WRAP: 'wrap',
  UNWRAP: 'unwrap',
} as const

export type WrappedGiftMode = (typeof WrappedGiftModes)[keyof typeof WrappedGiftModes]

const NO_MOTION: GiftTimeline = {
  paper: {},
  verticalRibbon: {},
  horizontalRibbon: {},
  bow: {},
  bowTieDelay: null,
}

interface WrappedGiftProps {
  paper: OccasionPaper
  pattern?: GiftPattern
  mode: WrappedGiftMode
  onDone: () => void
  isWideOnDesktop?: boolean
  pace?: number
  className?: string | undefined
  children?: React.ReactNode
}

export function WrappedGift({
  paper,
  pattern = GiftPatterns.DOTS,
  mode,
  onDone,
  isWideOnDesktop = false,
  pace = 1,
  className,
  children,
}: WrappedGiftProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  const isAnimated = mode !== WrappedGiftModes.STATIC && !shouldReduceMotion
  const isUnwrapped = mode === WrappedGiftModes.UNWRAP && shouldReduceMotion

  useEffect(() => {
    if (mode !== WrappedGiftModes.STATIC && shouldReduceMotion) onDone()
  }, [mode, shouldReduceMotion, onDone])

  return (
    <span
      data-mode={mode}
      className={cn('relative block overflow-hidden rounded-thumb', className)}
    >
      {children}
      {isUnwrapped ? null : (
        <PresenceContext value={null}>
          <GiftWrapping
            key={`${mode}:${String(isAnimated)}`}
            paper={paper}
            pattern={pattern}
            timeline={isAnimated ? paceTimeline(resolveTimeline(mode), pace) : NO_MOTION}
            onDone={isAnimated ? onDone : null}
            isWideOnDesktop={isWideOnDesktop}
            isBowLast={mode === WrappedGiftModes.WRAP}
          />
        </PresenceContext>
      )}
    </span>
  )
}

function resolveTimeline(mode: WrappedGiftMode): GiftTimeline {
  return mode === WrappedGiftModes.UNWRAP ? UNWRAP_TIMELINE : WRAP_TIMELINE
}

const RIBBON_WIDTH = 9
const RIBBON_OFFSET = 50 - RIBBON_WIDTH / 2

const WIDE_PATTERN_SCALE = 0.4

type WideFillStyle = React.CSSProperties & Record<'--wide-fill', string>

interface GiftWrappingProps {
  paper: OccasionPaper
  pattern: GiftPattern
  timeline: GiftTimeline
  onDone: (() => void) | null
  isWideOnDesktop: boolean
  isBowLast: boolean
}

function GiftWrapping({
  paper,
  pattern,
  timeline,
  onDone,
  isWideOnDesktop,
  isBowLast,
}: GiftWrappingProps): React.JSX.Element {
  const patternId = useId()
  const widePatternId = useId()
  const wideFill: WideFillStyle | undefined = isWideOnDesktop
    ? { '--wide-fill': `url(#${widePatternId})` }
    : undefined
  const paperCompletion = onDone === null || isBowLast ? {} : { onAnimationComplete: onDone }
  const bowCompletion = onDone === null || !isBowLast ? {} : { onAnimationComplete: onDone }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      style={wideFill}
      className="absolute inset-0 size-full"
    >
      <defs>
        <GiftPaperPattern id={patternId} pattern={pattern} paper={paper} />
        {isWideOnDesktop ? (
          <GiftPaperPattern
            id={widePatternId}
            pattern={pattern}
            paper={paper}
            scale={WIDE_PATTERN_SCALE}
          />
        ) : null}
      </defs>
      <motion.rect
        width="100"
        height="100"
        fill={`url(#${patternId})`}
        className={cn(isWideOnDesktop && 'lg:fill-(--wide-fill)')}
        {...timeline.paper}
        {...paperCompletion}
      />
      <motion.rect
        x={RIBBON_OFFSET}
        width={RIBBON_WIDTH}
        height="100"
        className={cn('fill-gift-ribbon', isWideOnDesktop && 'lg:w-[4px] lg:[x:48px]')}
        {...timeline.verticalRibbon}
      />
      <motion.rect
        y={RIBBON_OFFSET}
        width="100"
        height={RIBBON_WIDTH}
        className={cn('fill-gift-ribbon', isWideOnDesktop && 'lg:h-[4px] lg:[y:48px]')}
        {...timeline.horizontalRibbon}
      />
      <g
        transform="translate(20 18) scale(0.6)"
        className={cn(
          'text-brand',
          isWideOnDesktop && 'lg:[transform:translate(37.5px,38.5px)_scale(0.25)]',
        )}
      >
        {timeline.bowTieDelay === null ? (
          <motion.g {...timeline.bow} style={{ originX: 0.5, originY: 0.5 }} {...bowCompletion}>
            <BowGlyph />
          </motion.g>
        ) : (
          <TyingBowGlyph delay={timeline.bowTieDelay} onDone={isBowLast ? onDone : null} />
        )}
      </g>
    </svg>
  )
}
