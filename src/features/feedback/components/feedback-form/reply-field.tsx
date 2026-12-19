'use client'

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import type { FeedbackFormControl } from '@/features/feedback/hooks/use-feedback-form'
import type { FeedbackSender } from '@/features/feedback/hooks/use-feedback-sender'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ReplyFieldProps {
  form: FeedbackFormControl
  sender: FeedbackSender | null
}

export function ReplyField({ form, sender }: ReplyFieldProps): React.JSX.Element {
  if (sender === null) return <GuestEmailField form={form} />
  return <AnswerByEmailField form={form} accountEmail={sender.email} />
}

interface AnswerByEmailFieldProps {
  form: FeedbackFormControl
  accountEmail: string
}

function AnswerByEmailField({ form, accountEmail }: AnswerByEmailFieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={form.control}
      name="answerByEmail"
      render={({ field }) => (
        <FormItem className="flex-row items-center justify-between gap-2.5">
          <div className="flex min-w-0 flex-col">
            <FormLabel className="text-sm font-bold text-ink">
              {t('feedback.answer.label')}
            </FormLabel>
            <FormDescription className="truncate text-sm">{accountEmail}</FormDescription>
          </div>
          <FormControl>
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          </FormControl>
        </FormItem>
      )}
    />
  )
}

interface GuestEmailFieldProps {
  form: FeedbackFormControl
}

function GuestEmailField({ form }: GuestEmailFieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={form.control}
      name="email"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t('feedback.guest_email.label')}</FormLabel>
          <FormControl>
            <Input type="email" autoComplete="email" inputMode="email" {...field} />
          </FormControl>
          <FormDescription>{t('feedback.guest_email.description')}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
