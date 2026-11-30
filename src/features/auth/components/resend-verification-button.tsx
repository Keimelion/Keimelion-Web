'use client'

import { AuthStatusMessage } from '@/features/auth/components/auth-status-message'
import { ResendSubmitButton } from '@/features/auth/components/resend-submit-button'
import { useResendVerificationAction } from '@/features/auth/hooks/use-resend-verification-action'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ResendVerificationButtonProps {
  email: string
}

export function ResendVerificationButton({
  email,
}: ResendVerificationButtonProps): React.JSX.Element {
  const t = useTranslate()
  const { resend, isPending, remainingSeconds, outcomeId } = useResendVerificationAction()
  return (
    <form
      noValidate
      className="flex flex-col items-start gap-1"
      onSubmit={(event) => {
        event.preventDefault()
        resend(email)
      }}
    >
      <ResendSubmitButton remainingSeconds={remainingSeconds} isPending={isPending} size="sm" />
      <AuthStatusMessage message={outcomeId === null ? null : t(outcomeId)} reservesLine={false} />
    </form>
  )
}
