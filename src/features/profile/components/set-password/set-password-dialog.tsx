'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { useTranslate } from '@/lib/i18n/use-translate'
import { SetPasswordForm } from './set-password-form'

interface SetPasswordDialogProps {
  email: string
  open: boolean
  onClose: () => void
  onSaved: () => void
}

export function SetPasswordDialog({
  email,
  open,
  onClose,
  onSaved,
}: SetPasswordDialogProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      title={t('profile.set_password.title')}
      description={null}
      footer={null}
      size={ResponsiveDialogSizes.DEFAULT}
    >
      <SetPasswordForm email={email} onSaved={onSaved} onCancel={onClose} />
    </ResponsiveDialog>
  )
}
