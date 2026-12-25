'use client'

import { useState } from 'react'
import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { useRequestPasswordReset } from '@/features/auth/hooks/use-request-password-reset'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifyError, notifySuccess } from '@/lib/notify'
import { cn } from '@/lib/utils'

interface ResetPasswordButtonProps {
  email: string
}

export function ResetPasswordButton({ email }: ResetPasswordButtonProps): React.JSX.Element {
  const t = useTranslate()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const requestReset = useRequestPasswordReset()
  const sendLink = (): void => {
    requestReset.mutate(
      { email },
      {
        onSuccess: () => {
          setIsConfirmOpen(false)
          notifySuccess({ title: t('profile.password.reset_sent', { email }) })
        },
        onError: () => {
          notifyError({ title: t('profile.password.reset_failed') })
        },
      },
    )
  }
  return (
    <>
      <p className="text-sm text-muted-foreground">
        {t('profile.password.forgotten')}{' '}
        <button
          type="button"
          className={cn(INLINE_LINK_CLASS_NAME, 'touch-target')}
          onClick={() => {
            setIsConfirmOpen(true)
          }}
        >
          {t('profile.password.reset')}
        </button>
      </p>
      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={t('profile.password.reset_confirm_title')}
        description={t('profile.password.reset_confirm_description', { email })}
        confirmLabel={t('profile.password.reset_confirm_action')}
        cancelLabel={null}
        tone={ConfirmTones.DEFAULT}
        isPending={requestReset.isPending}
        onConfirm={sendLink}
      />
    </>
  )
}
