'use client'

import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { formatProviderNames } from '@/features/auth/format-provider-names'
import { useLocale } from '@/lib/i18n/use-locale'
import { useTranslate } from '@/lib/i18n/use-translate'
import { SetPasswordForm } from './set-password-form'

interface SetPasswordDialogProps {
  user: CurrentUserDetailParsed
  open: boolean
  onClose: () => void
  onSaved: () => void
}

export function SetPasswordDialog({
  user,
  open,
  onClose,
  onSaved,
}: SetPasswordDialogProps): React.JSX.Element {
  const t = useTranslate()
  const locale = useLocale()
  const providers = formatProviderNames(user.linkedProviders, locale)
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      title={<SetPasswordTitle />}
      description={t('profile.set_password.description', { providers })}
      footer={null}
      size={ResponsiveDialogSizes.DEFAULT}
    >
      <SetPasswordForm email={user.email} onSaved={onSaved} onCancel={onClose} />
    </ResponsiveDialog>
  )
}

function SetPasswordTitle(): React.JSX.Element {
  const t = useTranslate()
  return (
    <span className="flex flex-col">
      <span className="font-hand text-[22px] leading-5 font-semibold tracking-normal text-hand">
        {t('profile.set_password.kicker')}
      </span>{' '}
      <span>{t('profile.set_password.title')}</span>
    </span>
  )
}
