'use client'

import { EMAIL_CHANGE_TOKEN_TTL_HOURS } from '@keimelion/sdk/schemas'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'

interface ChangeEmailSentProps {
  email: string
  isResending: boolean
  onResend: () => void
  onDone: () => void
}

export function ChangeEmailSent({
  email,
  isResending,
  onResend,
  onDone,
}: ChangeEmailSentProps): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  return (
    <>
      <div className="flex flex-col items-center gap-2 pt-1 text-center">
        <WrappedGift
          paper="sky"
          mode={WrappedGiftModes.STATIC}
          onDone={doNothing}
          className="size-[72px] -rotate-6"
        />
        <div role="status" className="flex flex-col gap-2">
          <p className="text-body wrap-anywhere">
            {translateRich('profile.email.sent_description', {
              email,
              strong: (chunks) => <strong className="font-bold">{chunks}</strong>,
            })}
          </p>
          <p className="text-small text-muted-foreground">
            {t('profile.email.sent_note', { hours: EMAIL_CHANGE_TOKEN_TTL_HOURS })}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 pt-1.5">
        <Button
          variant="ghost"
          size="sm"
          className="px-1 text-brand shadow-none"
          isLoading={isResending}
          onClick={onResend}
        >
          {t('profile.email.resend')}
        </Button>
        <Button size="sm" autoFocus onClick={onDone}>
          {t('profile.email.sent_done')}
        </Button>
      </div>
    </>
  )
}

function doNothing(): void {
  return undefined
}
