'use client'

import { useState } from 'react'
import { FeedbackSubmissionKinds, resolveMoodType } from '@/features/feedback/feedback'
import { useSendFeedback } from '@/features/feedback/hooks/use-send-feedback'
import { DEFAULT_FEEDBACK_REQUEST, FeedbackMoods, openFeedback } from '@/lib/feedback'
import type { FeedbackMood, FeedbackMoment } from '@/lib/feedback'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

interface MoodAnswer {
  selectedMood: FeedbackMood | null
  answer: (mood: FeedbackMood) => void
}

export function useMoodAnswer(moment: FeedbackMoment): MoodAnswer {
  const send = useSendFeedback()
  const [selectedMood, setSelectedMood] = useState<FeedbackMood | null>(null)
  return {
    selectedMood,
    answer: (mood) => {
      setSelectedMood(mood)
      send.mutate(
        { kind: FeedbackSubmissionKinds.MOOD, mood, moment },
        {
          onError: () => {
            notifyError({ title: translate('feedback.moments.send_failed') })
          },
        },
      )
      if (mood !== FeedbackMoods.SAD) return
      openFeedback({ ...DEFAULT_FEEDBACK_REQUEST, type: resolveMoodType(mood), mood, moment })
    },
  }
}
