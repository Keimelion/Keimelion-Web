'use client'

import { MoodFaces, MoodFaceSizes } from '@/components/shared/mood-faces'
import { useMoodAnswer } from '@/features/feedback/hooks/use-mood-answer'
import { FeedbackMoments } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'

export function ReservationFeedback(): React.JSX.Element {
  const t = useTranslate()
  const { selectedMood, answer } = useMoodAnswer(FeedbackMoments.RESERVATION)
  const question = t('feedback.moments.reservation')
  return (
    <div className="flex items-center justify-between gap-2.5 rounded-field px-3.5 py-3 shadow-[inset_0_0_0_1.5px_var(--rule)]">
      <p role="status" className="text-sm leading-[18px] font-bold">
        {selectedMood === null ? question : t('feedback.moments.thanks_short')}
      </p>
      <MoodFaces
        label={question}
        size={MoodFaceSizes.SMALL}
        selectedMood={selectedMood}
        isDisabled={selectedMood !== null}
        onSelect={answer}
      />
    </div>
  )
}
