'use client'

import { motion } from 'motion/react'
import { FeedbackIcon } from '@/components/icons'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { FEEDBACK_TAB_ATTRIBUTE } from '@/features/feedback/components/feedback-host'
import { isWithinFirstWeek } from '@/features/feedback/feedback-prompts'
import {
  closeFeedback,
  DEFAULT_FEEDBACK_REQUEST,
  openFeedback,
  useFeedbackLauncher,
} from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'
import { wiggle } from '@/lib/motion'
import { useCurrentTime } from '@/lib/use-current-time'

const CLOCK_TICK_MS = 60 * 60 * 1000

export function FeedbackTab(): React.JSX.Element {
  const t = useTranslate()
  const isOpen = useFeedbackLauncher((state) => state.isOpen)
  const isFirstWeek = useIsFirstWeek()
  return (
    <motion.button
      type="button"
      {...{ [FEEDBACK_TAB_ATTRIBUTE]: '' }}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      onClick={() => {
        if (isOpen) {
          closeFeedback()
          return
        }
        openFeedback(DEFAULT_FEEDBACK_REQUEST)
      }}
      {...(isFirstWeek ? wiggle : {})}
      className="fixed bottom-6 left-6 z-40 hidden h-[42px] cursor-pointer items-center gap-2 rounded-pill bg-inverse pr-4 pl-3 text-sm font-bold text-on-inverse shadow-float transition-press outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:scale-[0.96] lg:inline-flex"
    >
      <FeedbackIcon />
      {t('feedback.tab')}
    </motion.button>
  )
}

function useIsFirstWeek(): boolean {
  const { data: user } = useCurrentUser()
  const now = useCurrentTime(CLOCK_TICK_MS)
  return user !== undefined && isWithinFirstWeek(user.createdAt, now)
}
