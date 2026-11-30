'use client'

import { Button } from '@/components/ui/button'
import type { ButtonProps } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ResendSubmitButtonProps extends Pick<ButtonProps, 'size' | 'className'> {
  remainingSeconds: number
  isPending: boolean
}

export function ResendSubmitButton({
  remainingSeconds,
  isPending,
  size,
  className,
}: ResendSubmitButtonProps): React.JSX.Element {
  const t = useTranslate()
  const isCoolingDown = remainingSeconds > 0
  return (
    <Button
      type="submit"
      variant="ghost"
      size={size}
      className={className}
      disabled={isCoolingDown}
      isLoading={isPending}
    >
      {isCoolingDown
        ? t('auth.resend_verification.cooldown', { seconds: remainingSeconds })
        : t('auth.resend_verification.submit')}
    </Button>
  )
}
