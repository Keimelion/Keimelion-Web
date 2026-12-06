'use client'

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
  const requestReset = useRequestPasswordReset()
  return (
    <p className="text-sm text-muted-foreground">
      {t('profile.password.forgotten')}{' '}
      <button
        type="button"
        disabled={requestReset.isPending}
        className={cn(INLINE_LINK_CLASS_NAME, 'touch-target disabled:opacity-60')}
        onClick={() => {
          requestReset.mutate(
            { email },
            {
              onSuccess: () => {
                notifySuccess({ title: t('profile.password.reset_sent', { email }) })
              },
              onError: () => {
                notifyError({ title: t('profile.password.reset_failed') })
              },
            },
          )
        }}
      >
        {t('profile.password.reset')}
      </button>
    </p>
  )
}
