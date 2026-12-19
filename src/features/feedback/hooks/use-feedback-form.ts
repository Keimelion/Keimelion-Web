'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ErrorCode } from '@keimelion/sdk/enums'
import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { FeedbackSubmissionKinds } from '@/features/feedback/feedback'
import type { FeedbackSubmission, NoteSubmission } from '@/features/feedback/feedback'
import { buildFeedbackFormSchema } from '@/features/feedback/feedback.input-schemas'
import type {
  FeedbackFormOutput,
  FeedbackFormValues,
} from '@/features/feedback/feedback.input-schemas'
import type { FeedbackSender } from '@/features/feedback/hooks/use-feedback-sender'
import {
  SEND_NOTE_MUTATION_KEY,
  useSendFeedback,
} from '@/features/feedback/hooks/use-send-feedback'
import { hasErrorCode, isConnectionError } from '@/lib/api-errors'
import type { FeedbackRequest } from '@/lib/feedback'
import type { MessageId } from '@/lib/i18n/messages'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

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
  const isMountedRef = useIsMountedRef()
  const isMessageOptional = request.error !== null
  const form = useForm<FeedbackFormValues, unknown, FeedbackFormOutput>({
    resolver: zodResolver(buildFeedbackFormSchema(isMessageOptional)),
    mode: 'onSubmit',
    defaultValues: { type: request.type, message: '', answerByEmail: true, email: '' },
  })
  const send = useSendFeedback({
    mutationKey: SEND_NOTE_MUTATION_KEY,
    onSuccess: (submission) => {
      onSent({ name: sender?.name ?? null, replyEmail: readReplyEmail(submission) })
    },
    onError: (error) => {
      const message = translate(resolveSendErrorId(error))
      if (isMountedRef.current) {
        form.setError('root', { message })
        return
      }
      notifyError({ title: message })
    },
  })
  const submit = (values: FeedbackFormOutput): void => {
    send.mutate(toNoteSubmission(values, request, sender))
  }
  return { form, submit, isPending: send.isPending, isMessageOptional }
}

function useIsMountedRef(): RefObject<boolean> {
  const isMountedRef = useRef(false)
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])
  return isMountedRef
}

function readReplyEmail(submission: FeedbackSubmission): string | null {
  return submission.kind === FeedbackSubmissionKinds.NOTE ? submission.email : null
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
