'use client'

import { motion } from 'motion/react'
import { useState } from 'react'
import { flapFall, flapLand, useShouldReduceMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { buildFlapSequence } from './split-flap-sequence'

interface SplitFlapDigitProps {
  digit: number
  column: number
  isRolling: boolean
  isLarge: boolean
}

export function SplitFlapDigit({
  digit,
  column,
  isRolling,
  isLarge,
}: SplitFlapDigitProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  const [step, setStep] = useState(0)
  const sequence = buildFlapSequence(digit, column)
  const shownDigit = sequence[step]
  const nextDigit = sequence[step + 1]
  const isMoving =
    isRolling && !shouldReduceMotion && shownDigit !== undefined && nextDigit !== undefined
  return (
    <span
      className={cn(
        'relative inline-flex font-display leading-none font-extrabold text-ink',
        isLarge
          ? 'h-[42px] w-[27px] text-[34px] [--flap-radius:8px]'
          : 'h-9 w-[22px] text-[28px] [--flap-radius:7px] lg:h-[38px] lg:w-6 lg:text-[30px]',
      )}
    >
      <FlapHalf side="top" digit={isMoving ? nextDigit : digit} className="top-0 h-1/2" />
      <FlapHalf side="bottom" digit={isMoving ? shownDigit : digit} className="bottom-0 h-1/2" />
      {isMoving ? (
        <motion.span
          key={step}
          data-testid="flap"
          className="absolute inset-x-0 top-0 h-1/2 origin-bottom transform-3d"
          {...(step + 2 === sequence.length ? flapLand : flapFall)}
          onAnimationComplete={() => {
            setStep(step + 1)
          }}
        >
          <FlapHalf side="top" digit={shownDigit} className="inset-y-0 backface-hidden" />
          <FlapHalf
            side="bottom"
            digit={nextDigit}
            className="inset-y-0 rotate-x-180 backface-hidden"
          />
        </motion.span>
      ) : null}
      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-ink/20" />
    </span>
  )
}

interface FlapHalfProps {
  side: 'top' | 'bottom'
  digit: number
  className: string
}

function FlapHalf({ side, digit, className }: FlapHalfProps): React.JSX.Element {
  const isTop = side === 'top'
  return (
    <span
      className={cn(
        'absolute inset-x-0 overflow-hidden bg-raised',
        isTop
          ? 'rounded-t-(--flap-radius)'
          : 'rounded-b-(--flap-radius) shadow-[inset_0_-2px_0_color-mix(in_srgb,var(--ink)_12%,transparent)]',
        className,
      )}
    >
      <span
        className={cn(
          'absolute inset-x-0 flex h-[200%] items-center justify-center',
          isTop ? 'top-0' : 'bottom-0',
        )}
      >
        {digit}
      </span>
    </span>
  )
}
