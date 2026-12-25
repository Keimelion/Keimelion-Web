'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ChangePasswordForm } from './change-password-form'

interface ChangePasswordDialogProps {
  email: string
  open: boolean
  onClose: () => void
}

export function ChangePasswordDialog({
  email,
  open,
  onClose,
}: ChangePasswordDialogProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      title={t('profile.password.title')}
      description={null}
      footer={null}
      size={ResponsiveDialogSizes.DEFAULT}
    >
      <ChangePasswordForm email={email} onChanged={onClose} onCancel={onClose} />
    </ResponsiveDialog>
  )
}
