'use client'

import { LockIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { CHANGE_BUTTON_CLASS_NAME } from './change-button-styles'
import { SecurityRow } from './security-row'
import { SecurityRowIcon } from './security-row-icon'

const MASKED_PASSWORD = '••••••••••'

interface PasswordRowProps {
  hasPassword: boolean
  onEdit: () => void
}

export function PasswordRow({ hasPassword, onEdit }: PasswordRowProps): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  const label = hasPassword
    ? translateRich('profile.password.change', {
        hidden: (chunks) => <span className="sr-only">{chunks}</span>,
      })
    : t('profile.password.set')
  return (
    <SecurityRow
      icon={<SecurityRowIcon icon={LockIcon} />}
      label={t('profile.password.row_title')}
      value={
        hasPassword ? (
          <span aria-hidden="true" className="tracking-[0.15em]">
            {MASKED_PASSWORD}
          </span>
        ) : (
          t('profile.password.not_set')
        )
      }
      hint={hasPassword ? null : t('profile.password.not_set_hint')}
      hasLongAction={!hasPassword}
      action={
        <Button
          variant={hasPassword ? 'ghost' : 'primary'}
          size="sm"
          className={hasPassword ? CHANGE_BUTTON_CLASS_NAME : 'shrink-0'}
          onClick={onEdit}
        >
          <span>{label}</span>
        </Button>
      }
    />
  )
}
