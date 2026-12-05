'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId } from 'react'
import { CloseIcon } from '@/components/icons'
import { MoodFaces, MoodFaceSizes } from '@/components/shared/mood-faces'
import { Button } from '@/components/ui/button'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { FEEDBACK_MOMENT_QUESTION_IDS } from '@/features/feedback/feedback-labels'
import { useFeedbackSender } from '@/features/feedback/hooks/use-feedback-sender'
import { useMomentPrompt } from '@/features/feedback/hooks/use-moment-prompt'
import { useMoodAnswer } from '@/features/feedback/hooks/use-mood-answer'
import type { FeedbackMoment } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'
import { land, MotionDurations, MotionEasings } from '@/lib/motion'

export const MOMENT_THANKS_MS = 1600
const LEAVE_DROP_PX = 24

export function FeedbackMomentCard(): React.JSX.Element {
  const sender = useFeedbackSender()
  const createdAt = useCurrentUser().data?.createdAt ?? null
  const prompt = useMomentPrompt({ userId: sender?.userId ?? null, createdAt })
  return (
    <AnimatePresence>
      {prompt.moment === null ? null : (
        <MomentCard key={prompt.moment} moment={prompt.moment} onDone={prompt.dismiss} />
      )}
    </AnimatePresence>
  )
}

interface MomentCardProps {
  moment: FeedbackMoment
  onDone: () => void
}

function MomentCard({ moment, onDone }: MomentCardProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  const { selectedMood, answer } = useMoodAnswer(moment)
  const isAnswered = selectedMood !== null

  useEffect(() => {
    if (!isAnswered) return
    const timeoutId = window.setTimeout(onDone, MOMENT_THANKS_MS)
    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [isAnswered, onDone])

  return (
    <motion.section
      aria-labelledby={titleId}
      {...land}
      exit={{
        opacity: 0,
        y: LEAVE_DROP_PX,
        transition: { duration: MotionDurations.S, ease: MotionEasings.STANDARD },
      }}
      className="fixed inset-x-3 bottom-[96px] z-40 mx-auto flex flex-col gap-2.5 rounded-card bg-raised px-4 py-3.5 text-ink shadow-float md:max-w-tablet lg:right-auto lg:bottom-[78px] lg:left-6 lg:w-[380px]"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id={titleId} className="font-sans text-[15px] font-bold tracking-normal">
          {t(FEEDBACK_MOMENT_QUESTION_IDS[moment])}
        </h2>
        <Button variant="ghost" size="icon-sm" className="-my-1 shrink-0" onClick={onDone}>
          <CloseIcon />
          <span className="sr-only">{t('feedback.moments.dismiss')}</span>
        </Button>
      </div>
      <div className="flex items-center gap-3.5">
        <MoodFaces
          label={t(FEEDBACK_MOMENT_QUESTION_IDS[moment])}
          size={MoodFaceSizes.MEDIUM}
          selectedMood={selectedMood}
          isDisabled={isAnswered}
          onSelect={answer}
        />
        <p role="status" className="ml-1 font-hand text-[20px] leading-5 font-semibold text-hand">
          {t(isAnswered ? 'feedback.moments.thanks' : 'feedback.moments.one_tap')}
        </p>
      </div>
    </motion.section>
  )
}
