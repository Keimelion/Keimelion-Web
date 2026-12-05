'use client'

import { motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import type { FeedbackReceipt } from '@/features/feedback/hooks/use-feedback-form'
import { useTranslate } from '@/lib/i18n/use-translate'
import { MotionDurations, useShouldReduceMotion } from '@/lib/motion'
import { SentPlane } from './sent-plane'

const THANKS_DELAY_S = 1.2
const THANKS_RISE_PX = 8

interface FeedbackSentProps {
  receipt: FeedbackReceipt
  backLabel: string
  onBack: () => void
}

export function FeedbackSent({ receipt, backLabel, onBack }: FeedbackSentProps): React.JSX.Element {
  const t = useTranslate()
  const isAnimated = !useShouldReduceMotion()
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div className="flex h-[130px] w-full items-center justify-center">
        <SentPlane isAnimated={isAnimated} />
      </div>
      <motion.div
        role="status"
        className="flex flex-col items-center gap-1.5"
        {...(isAnimated
          ? {
              initial: { opacity: 0, y: THANKS_RISE_PX },
              animate: { opacity: 1, y: 0 },
              transition: { duration: MotionDurations.M, delay: THANKS_DELAY_S },
            }
          : {})}
      >
        <span className="font-hand text-[28px] leading-[26px] font-semibold text-hand">
          {t('feedback.sent.kicker')}
        </span>
        <span className="font-display text-[26px] leading-[30px]">
          {receipt.name === null
            ? t('feedback.sent.title')
            : t('feedback.sent.title_named', { name: receipt.name })}
        </span>
        <span className="max-w-[300px] text-[15px] leading-[22px] text-muted-foreground">
          {receipt.replyEmail === null
            ? t('feedback.sent.description')
            : t('feedback.sent.description_reply', { email: receipt.replyEmail })}
        </span>
      </motion.div>
      <Button variant="ghost" className="mt-3 w-full" autoFocus onClick={onBack}>
        {backLabel}
      </Button>
    </div>
  )
}
