'use client'

import { MailIcon } from '@/components/icons'
import { AuthStatusMessage } from '@/features/auth/components/auth-status-message'
import { ResendSubmitButton } from '@/features/auth/components/resend-submit-button'
import { useResendVerificationAction } from '@/features/auth/hooks/use-resend-verification-action'
import { useTranslate } from '@/lib/i18n/use-translate'
import { EmailWithStatus } from './email-with-status'
import { SecurityRow } from './security-row'
import { SecurityRowIcon } from './security-row-icon'

interface UnconfirmedEmailRowProps {
  email: string
}

export function UnconfirmedEmailRow({ email }: UnconfirmedEmailRowProps): React.JSX.Element {
  const t = useTranslate()
  const { resend, isPending, remainingSeconds, outcomeId } = useResendVerificationAction()
  return (
    <SecurityRow
      icon={<SecurityRowIcon icon={MailIcon} />}
      label={t('profile.email.row_title')}
      value={
        <span className="flex flex-col">
          <EmailWithStatus email={email} isConfirmed={false} />
          <AuthStatusMessage
            message={outcomeId === null ? null : t(outcomeId)}
            reservesLine={false}
          />
        </span>
      }
      hasLongAction
      action={
        <form
          noValidate
          className="shrink-0"
          onSubmit={(event) => {
            event.preventDefault()
            resend(email)
          }}
        >
          <ResendSubmitButton
            remainingSeconds={remainingSeconds}
            isPending={isPending}
            size="sm"
            labelId="profile.email.resend_confirmation"
            className="max-lg:-ml-3.5 max-lg:shadow-none max-lg:disabled:bg-transparent max-lg:enabled:text-brand"
          />
        </form>
      }
    />
  )
}
