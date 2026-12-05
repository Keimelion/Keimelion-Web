'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { FeedbackCreateResponseParsed } from '@keimelion/sdk/schemas'
import { sendFeedback } from '@/data-access/feedback/feedback.api'
import { buildFeedbackPayload } from '@/features/feedback/feedback'
import type { FeedbackSubmission } from '@/features/feedback/feedback'
import { useFeedbackEnvironment } from '@/features/feedback/hooks/use-feedback-environment'

export function useSendFeedback(): UseMutationResult<
  FeedbackCreateResponseParsed,
  Error,
  FeedbackSubmission
> {
  const environment = useFeedbackEnvironment()
  return useMutation({
    mutationFn: (submission: FeedbackSubmission) =>
      sendFeedback(buildFeedbackPayload(submission, environment)),
    meta: { silent: true },
  })
}
