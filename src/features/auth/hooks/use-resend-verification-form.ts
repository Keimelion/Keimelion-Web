'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { resendVerificationInputSchema } from '@/features/auth/auth.input-schemas'
import type { ResendVerificationInput } from '@/features/auth/auth.input-schemas'
import { useResendVerificationAction } from '@/features/auth/hooks/use-resend-verification-action'
import type { MessageId } from '@/lib/i18n/messages'

interface ResendVerificationForm {
  form: UseFormReturn<ResendVerificationInput>
  submit: (values: ResendVerificationInput) => void
  isPending: boolean
  remainingSeconds: number
  outcomeId: MessageId | null
}

export function useResendVerificationForm(defaultEmail: string): ResendVerificationForm {
  const { resend, isPending, remainingSeconds, outcomeId } = useResendVerificationAction()
  const form = useForm<ResendVerificationInput>({
    resolver: zodResolver(resendVerificationInputSchema),
    mode: 'onTouched',
    defaultValues: { email: defaultEmail },
  })
  return {
    form,
    submit: ({ email }) => {
      resend(email)
    },
    isPending,
    remainingSeconds,
    outcomeId,
  }
}
