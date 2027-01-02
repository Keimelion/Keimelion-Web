'use client'

import { ChevronRightIcon } from '@/components/icons'
import { ChipGroup } from '@/components/shared/chip-group'
import type { ChipOption } from '@/components/shared/chip-group'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'
import {
  FEEDBACK_TYPE_LABEL_IDS,
  FEEDBACK_TYPE_SWATCH_CLASS_NAMES,
} from '@/features/feedback/feedback-labels'
import { useFeedbackForm } from '@/features/feedback/hooks/use-feedback-form'
import type {
  FeedbackFormControl,
  FeedbackReceipt,
} from '@/features/feedback/hooks/use-feedback-form'
import { useFeedbackSender } from '@/features/feedback/hooks/use-feedback-sender'
import { FEEDBACK_TYPE_VALUES } from '@/lib/feedback'
import type { FeedbackRequest } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'
import { FeedbackContextTag } from './feedback-context-tag'
import { ReplyField } from './reply-field'

export const FeedbackSubmitLayouts = {
  BLOCK: 'block',
  INLINE: 'inline',
} as const

export type FeedbackSubmitLayout =
  (typeof FeedbackSubmitLayouts)[keyof typeof FeedbackSubmitLayouts]

interface FeedbackFormProps {
  request: FeedbackRequest
  submitLayout: FeedbackSubmitLayout
  onSent: (receipt: FeedbackReceipt) => void
}

export function FeedbackForm({
  request,
  submitLayout,
  onSent,
}: FeedbackFormProps): React.JSX.Element {
  const sender = useFeedbackSender()
  const { form, submit, isPending, isMessageOptional } = useFeedbackForm({
    request,
    sender,
    onSent,
  })
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex min-w-0 flex-col gap-3"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <TypeField form={form} />
        <MessageField form={form} isMessageOptional={isMessageOptional} />
        <FeedbackContextTag error={request.error} />
        <ReplyField form={form} sender={sender} />
        <RootError message={form.formState.errors.root?.message ?? null} />
        <SubmitButton layout={submitLayout} isPending={isPending} />
      </form>
    </Form>
  )
}

interface FieldProps {
  form: FeedbackFormControl
}

function TypeField({ form }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  const options: readonly ChipOption[] = FEEDBACK_TYPE_VALUES.map((type) => ({
    value: type,
    label: t(FEEDBACK_TYPE_LABEL_IDS[type]),
    count: null,
    icon: null,
    swatchClassName: FEEDBACK_TYPE_SWATCH_CLASS_NAMES[type],
  }))
  return (
    <FormField
      control={form.control}
      name="type"
      render={({ field }) => (
        <ChipGroup
          selectionMode="single"
          label={t('feedback.types.label')}
          options={options}
          value={field.value}
          onValueChange={field.onChange}
        />
      )}
    />
  )
}

interface MessageFieldProps extends FieldProps {
  isMessageOptional: boolean
}

function MessageField({ form, isMessageOptional }: MessageFieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={form.control}
      name="message"
      render={({ field }) => (
        <FormItem>
          <FormLabel className="sr-only">{t('feedback.message.label')}</FormLabel>
          <FormControl>
            <Textarea
              placeholder={t(
                isMessageOptional
                  ? 'feedback.message.placeholder_optional'
                  : 'feedback.message.placeholder',
              )}
              className="max-h-60 min-h-[108px]"
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

interface RootErrorProps {
  message: string | null
}

function RootError({ message }: RootErrorProps): React.JSX.Element | null {
  if (message === null) return null
  return (
    <p role="alert" className="text-sm font-medium text-danger">
      {message}
    </p>
  )
}

interface SubmitButtonProps {
  layout: FeedbackSubmitLayout
  isPending: boolean
}

function SubmitButton({ layout, isPending }: SubmitButtonProps): React.JSX.Element {
  const t = useTranslate()
  if (layout === FeedbackSubmitLayouts.BLOCK) {
    return (
      <Button type="submit" className="mt-1 w-full" isLoading={isPending}>
        {t('feedback.send')}
      </Button>
    )
  }
  return (
    <div className="flex justify-end">
      <Button type="submit" size="sm" isLoading={isPending}>
        {t('feedback.send')}
        <ChevronRightIcon />
      </Button>
    </div>
  )
}
