'use client'

import { EMAIL_CHANGE_TOKEN_TTL_HOURS } from '@keimelion/sdk/schemas'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'

interface ChangeEmailSentProps {
  email: string
  onDone: () => void
  onCorrect: () => void
}

export function ChangeEmailSent({
  email,
  onDone,
  onCorrect,
}: ChangeEmailSentProps): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  return (
    <>
      <div role="status" className="flex flex-col gap-2 text-body text-muted-foreground">
        <h3 className="font-sans text-lg font-bold tracking-normal text-ink">
          {t('profile.email.sent_title')}
        </h3>
        <p className="wrap-anywhere">
          {translateRich('profile.email.sent_description', {
            email,
            hours: EMAIL_CHANGE_TOKEN_TTL_HOURS,
            strong: (chunks) => <strong className="text-ink">{chunks}</strong>,
          })}
        </p>
        <p>{t('profile.email.sent_note')}</p>
      </div>
      <div className="flex flex-col gap-2.5">
        <Button className="w-full" autoFocus onClick={onDone}>
          {t('profile.email.sent_done')}
        </Button>
        <Button variant="ghost" className="w-full" onClick={onCorrect}>
          {t('profile.email.sent_correct')}
        </Button>
      </div>
    </>
  )
}
