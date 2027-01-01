'use client'

import { MailIcon } from '@/components/icons'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ChangeButton } from './change-button'
import { EmailWithStatus } from './email-with-status'
import { SecurityRow } from './security-row'
import { SecurityRowIcon } from './security-row-icon'

interface ConfirmedEmailRowProps {
  email: string
  onChange: (() => void) | null
}

export function ConfirmedEmailRow({ email, onChange }: ConfirmedEmailRowProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <SecurityRow
      icon={<SecurityRowIcon icon={MailIcon} />}
      label={t('profile.email.row_title')}
      value={<EmailWithStatus email={email} isConfirmed />}
      hint={onChange === null ? t('profile.email.needs_password') : null}
      action={
        onChange === null ? null : (
          <ChangeButton labelId="profile.email.change" onClick={onChange} />
        )
      }
    />
  )
}
