'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { FeedbackCreateResponseParsed } from '@keimelion/sdk/schemas'
import { sendFeedback } from '@/data-access/feedback/feedback.api'
import { buildFeedbackPayload } from '@/features/feedback/feedback'
import type { FeedbackSubmission } from '@/features/feedback/feedback'
import { useFeedbackEnvironment } from '@/features/feedback/hooks/use-feedback-environment'

export const SEND_NOTE_MUTATION_KEY = ['feedback', 'send', 'note'] as const
export const SEND_MOOD_MUTATION_KEY = ['feedback', 'send', 'mood'] as const

interface SendFeedbackOptions {
  mutationKey: typeof SEND_NOTE_MUTATION_KEY | typeof SEND_MOOD_MUTATION_KEY
  onSuccess: (submission: FeedbackSubmission) => void
  onError: (error: Error) => void
}

export function useSendFeedback({
  mutationKey,
  onSuccess,
  onError,
}: SendFeedbackOptions): UseMutationResult<
  FeedbackCreateResponseParsed,
  Error,
  FeedbackSubmission
> {
  const environment = useFeedbackEnvironment()
  return useMutation({
    mutationKey,
    mutationFn: (submission: FeedbackSubmission) =>
      sendFeedback(buildFeedbackPayload(submission, environment)),
    meta: { silent: true },
    onSuccess: (_response, submission) => {
      onSuccess(submission)
    },
    onError,
  })
}
