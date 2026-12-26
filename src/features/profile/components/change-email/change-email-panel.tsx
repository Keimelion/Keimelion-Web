'use client'

import { useChangeEmailForm } from '@/features/profile/hooks/use-change-email-form'
import { ChangeEmailForm } from './change-email-form'
import { ChangeEmailSent } from './change-email-sent'

interface ChangeEmailPanelProps {
  currentEmail: string
  sentTo: string | null
  onSent: (email: string) => void
  onDone: () => void
}

export function ChangeEmailPanel({
  currentEmail,
  sentTo,
  onSent,
  onDone,
}: ChangeEmailPanelProps): React.JSX.Element {
  const { form, submit, resend, isPending } = useChangeEmailForm({ currentEmail, onSent })
  if (sentTo !== null) {
    return (
      <ChangeEmailSent email={sentTo} isResending={isPending} onResend={resend} onDone={onDone} />
    )
  }
  return (
    <ChangeEmailForm
      form={form}
      submit={submit}
      isPending={isPending}
      currentEmail={currentEmail}
      onCancel={onDone}
    />
  )
}
