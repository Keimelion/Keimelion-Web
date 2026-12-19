import {
  MAX_FEEDBACK_DESCRIPTION_LENGTH,
  MAX_ITEM_SEARCH_QUERY_LENGTH,
} from '@keimelion/sdk/schemas'
import { z } from 'zod'
import {
  DEFAULT_FEEDBACK_REQUEST,
  FEEDBACK_MOMENT_VALUES,
  FEEDBACK_TYPE_VALUES,
  FeedbackTypes,
} from '@/lib/feedback'
import type { FeedbackRequest } from '@/lib/feedback'
import { translate } from '@/lib/i18n/translate'

const MAX_EMAIL_LENGTH = 254

const feedbackFormObjectSchema = z.object({
  type: z.enum(FEEDBACK_TYPE_VALUES),
  message: z
    .string()
    .trim()
    .max(MAX_FEEDBACK_DESCRIPTION_LENGTH, {
      error: () => translate('feedback.message.too_long', { max: MAX_FEEDBACK_DESCRIPTION_LENGTH }),
    }),
  answerByEmail: z.boolean(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(MAX_EMAIL_LENGTH, { error: () => translate('feedback.guest_email.invalid') })
    .pipe(
      z.union([z.literal(''), z.email({ error: () => translate('feedback.guest_email.invalid') })]),
    ),
})

export type FeedbackFormValues = z.input<typeof feedbackFormObjectSchema>
export type FeedbackFormOutput = z.output<typeof feedbackFormObjectSchema>

export function buildFeedbackFormSchema(
  isMessageOptional: boolean,
): z.ZodType<FeedbackFormOutput, FeedbackFormValues> {
  return feedbackFormObjectSchema.superRefine((values, context) => {
    if (isMessageOptional || values.message !== '') return
    context.addIssue({
      code: 'custom',
      path: ['message'],
      message: translate('feedback.message.required'),
    })
  })
}

const feedbackPageParamsSchema = z.object({
  type: z.enum(FEEDBACK_TYPE_VALUES).catch(FeedbackTypes.IDEA),
  query: z.string().trim().max(MAX_ITEM_SEARCH_QUERY_LENGTH).min(1).nullable().catch(null),
})

interface FeedbackPageParams {
  type: string | null
  query: string | null
}

export function parseFeedbackPageRequest(params: FeedbackPageParams): FeedbackRequest {
  const { type, query } = feedbackPageParamsSchema.parse(params)
  return { ...DEFAULT_FEEDBACK_REQUEST, type, search: query }
}

export const promptHistorySchema = z.object({
  askedMoments: z.array(z.enum(FEEDBACK_MOMENT_VALUES)),
  lastPromptAt: z.number().int().nonnegative().nullable(),
})

export type PromptHistory = z.infer<typeof promptHistorySchema>
