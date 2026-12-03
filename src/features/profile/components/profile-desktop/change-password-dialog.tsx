'use client'

import { useState } from 'react'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { ChangePasswordForm } from '@/features/profile/components/change-password-form'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ChangePasswordDialogProps {
  email: string
}

export function ChangePasswordDialog({ email }: ChangePasswordDialogProps): React.JSX.Element {
  const t = useTranslate()
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setIsOpen(true)
        }}
      >
        {t('profile.password.title')}
      </Button>
      <ResponsiveDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={t('profile.password.title')}
        description={null}
        size={ResponsiveDialogSizes.DEFAULT}
        footer={null}
      >
        <ChangePasswordForm
          email={email}
          onChanged={() => {
            setIsOpen(false)
          }}
        />
      </ResponsiveDialog>
    </>
  )
}
