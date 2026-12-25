'use client'

import { useId } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'

interface AccountEmailFieldProps {
  email: string
  onChangeRequest: (() => void) | null
}

export function AccountEmailField({
  email,
  onChangeRequest,
}: AccountEmailFieldProps): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  const inputId = useId()
  const noteId = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={inputId}>{t('profile.personal_info.email_label')}</Label>
      <div className="flex items-center gap-2">
        <Input
          id={inputId}
          type="email"
          value={email}
          readOnly
          className="min-w-0 flex-1"
          {...(onChangeRequest === null ? { 'aria-describedby': noteId } : {})}
        />
        {onChangeRequest === null ? null : (
          <Button variant="ghost" size="sm" className="shrink-0" onClick={onChangeRequest}>
            <span>
              {translateRich('profile.email.change', {
                hidden: (chunks) => <span className="sr-only">{chunks}</span>,
              })}
            </span>
          </Button>
        )}
      </div>
      {onChangeRequest === null ? (
        <p id={noteId} className="text-small text-muted-foreground">
          {t('profile.personal_info.email_google')}
        </p>
      ) : null}
    </div>
  )
}
