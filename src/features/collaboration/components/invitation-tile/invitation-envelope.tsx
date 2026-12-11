'use client'

import { motion } from 'motion/react'
import type { MotionProps } from 'motion/react'
import { envelopeBody, envelopeFlap, envelopeFlapLayer, useShouldReduceMotion } from '@/lib/motion'
import { OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

export const STILL: MotionProps = { initial: false, transition: { duration: 0 } }

const LAYER_CLASS_NAME =
  'pointer-events-none absolute inset-x-3 top-2 bottom-0.5 rotate-2 lg:inset-x-3.5 lg:top-3 lg:bottom-0'
const CORNERS_CLASS_NAME = 'rounded-[14px] lg:rounded-[18px]'

interface InvitationEnvelopeProps {
  paper: OccasionPaper
}

export function InvitationEnvelope({ paper }: InvitationEnvelopeProps): React.JSX.Element {
  const stillness = useShouldReduceMotion() ? STILL : {}
  const { paper: paperClassName } = OCCASION_PAPER_CLASS_NAMES[paper]
  return (
    <>
      <motion.span
        aria-hidden="true"
        {...envelopeBody}
        {...stillness}
        className={cn(LAYER_CLASS_NAME, CORNERS_CLASS_NAME, 'z-0 brightness-90', paperClassName)}
      />
      <motion.span
        aria-hidden="true"
        {...envelopeBody}
        {...stillness}
        className={cn(LAYER_CLASS_NAME, 'z-3 drop-shadow-xs')}
      >
        <span
          className={cn(
            'invitation-envelope-pocket block size-full',
            CORNERS_CLASS_NAME,
            paperClassName,
          )}
        />
      </motion.span>
      <motion.span
        aria-hidden="true"
        {...envelopeFlapLayer}
        {...stillness}
        className={LAYER_CLASS_NAME}
      >
        <motion.span
          {...envelopeFlap}
          {...stillness}
          className="block h-[58%] w-full drop-shadow-sm"
        >
          <span
            className={cn(
              'invitation-envelope-flap block size-full rounded-t-[14px] brightness-95 lg:rounded-t-[18px]',
              paperClassName,
            )}
          />
        </motion.span>
      </motion.span>
    </>
  )
}
