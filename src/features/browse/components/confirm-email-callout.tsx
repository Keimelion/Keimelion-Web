'use client'

import { MailIcon } from '@/components/icons'
import { Callout, CalloutTones } from '@/components/shared/callout'
import { ResendVerificationButton } from '@/features/auth/components/resend-verification-button'
import { ResendVerificationForm } from '@/features/auth/components/resend-verification-form'
import { useStoredUserEmail } from '@/features/auth/hooks/use-stored-user-email'
import { useTranslate } from '@/lib/i18n/use-translate'

export function ConfirmEmailCallout(): React.JSX.Element {
  const t = useTranslate()
  const email = useStoredUserEmail()
  return (
    <Callout
      tone={CalloutTones.WARNING}
      title={t('browse.picker.confirm_email_title')}
      kicker={null}
      icon={MailIcon}
      action={
        email === null ? (
          <ResendVerificationForm defaultEmail="" />
        ) : (
          <ResendVerificationButton email={email} />
        )
      }
      onDismiss={null}
    >
      <span className="wrap-anywhere">
        {email === null
          ? t('browse.picker.confirm_email_description')
          : t('browse.picker.confirm_email_description_with_email', { email })}
      </span>
    </Callout>
  )
}
