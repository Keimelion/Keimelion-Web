'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ErrorCode } from '@keimelion/sdk/enums'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { FeedbackSubmissionKinds } from '@/features/feedback/feedback'
import type { NoteSubmission } from '@/features/feedback/feedback'
import { buildFeedbackFormSchema } from '@/features/feedback/feedback.input-schemas'
import type {
  FeedbackFormOutput,
  FeedbackFormValues,
} from '@/features/feedback/feedback.input-schemas'
import type { FeedbackSender } from '@/features/feedback/hooks/use-feedback-sender'
import { useSendFeedback } from '@/features/feedback/hooks/use-send-feedback'
import { hasErrorCode, isConnectionError } from '@/lib/api-errors'
import type { FeedbackRequest } from '@/lib/feedback'
import type { MessageId } from '@/lib/i18n/messages'
import { translate } from '@/lib/i18n/translate'

export interface FeedbackReceipt {
  name: string | null
  replyEmail: string | null
}

interface FeedbackFormInput {
  request: FeedbackRequest
  sender: FeedbackSender | null
  onSent: (receipt: FeedbackReceipt) => void
}

export type FeedbackFormControl = UseFormReturn<FeedbackFormValues, unknown, FeedbackFormOutput>

interface FeedbackFormState {
  form: FeedbackFormControl
  submit: (values: FeedbackFormOutput) => void
  isPending: boolean
  isMessageOptional: boolean
}

export function useFeedbackForm({ request, sender, onSent }: FeedbackFormInput): FeedbackFormState {
  const send = useSendFeedback()
  const isMessageOptional = request.error !== null
  const form = useForm<FeedbackFormValues, unknown, FeedbackFormOutput>({
    resolver: zodResolver(buildFeedbackFormSchema(isMessageOptional)),
    mode: 'onSubmit',
    defaultValues: { type: request.type, message: '', answerByEmail: true, email: '' },
  })
  const submit = (values: FeedbackFormOutput): void => {
    const submission = toNoteSubmission(values, request, sender)
    send.mutate(submission, {
      onSuccess: () => {
        onSent({ name: sender?.name ?? null, replyEmail: submission.email })
      },
      onError: (error) => {
        form.setError('root', { message: translate(resolveSendErrorId(error)) })
      },
    })
  }
  return { form, submit, isPending: send.isPending, isMessageOptional }
}

function toNoteSubmission(
  values: FeedbackFormOutput,
  request: FeedbackRequest,
  sender: FeedbackSender | null,
): NoteSubmission {
  const replyEmail = resolveReplyEmail(values, sender)
  return {
    kind: FeedbackSubmissionKinds.NOTE,
    request,
    type: values.type,
    message: values.message,
    answerByEmail: replyEmail !== null,
    email: replyEmail,
  }
}

function resolveReplyEmail(
  values: FeedbackFormOutput,
  sender: FeedbackSender | null,
): string | null {
  if (sender !== null) return values.answerByEmail ? sender.email : null
  return values.email === '' ? null : values.email
}

function resolveSendErrorId(error: Error): MessageId {
  if (hasErrorCode(error, ErrorCode.RATE_LIMIT_EXCEEDED)) return 'feedback.errors.rate_limited'
  if (isConnectionError(error)) return 'feedback.errors.connection'
  return 'feedback.errors.server'
}
