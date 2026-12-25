'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ChangeEmailPanel } from './change-email-panel'

interface ChangeEmailDialogProps {
  user: UserDetailParsed
  open: boolean
  onClose: () => void
}

export function ChangeEmailDialog({
  user,
  open,
  onClose,
}: ChangeEmailDialogProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      title={t('profile.email.title')}
      description={null}
      footer={null}
      size={ResponsiveDialogSizes.DEFAULT}
    >
      {user.emailVerifiedAt === null ? (
        <p className="text-body text-muted-foreground">{t('profile.email.verify_first')}</p>
      ) : (
        <ChangeEmailPanel currentEmail={user.email} onDone={onClose} />
      )}
    </ResponsiveDialog>
  )
}
