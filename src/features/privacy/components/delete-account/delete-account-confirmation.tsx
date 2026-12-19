'use client'

import { useId } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import { DownloadDataButton } from '@/features/privacy/components/download-data'
import { useTranslate } from '@/lib/i18n/use-translate'

interface DeleteAccountConfirmationProps {
  formId: string
  label: string
  typedWord: string
  onTypedWordChange: (typedWord: string) => void
  error: Error | null
  onSubmit: () => void
}

export function DeleteAccountConfirmation({
  formId,
  label,
  typedWord,
  onTypedWordChange,
  error,
  onSubmit,
}: DeleteAccountConfirmationProps): React.JSX.Element {
  const t = useTranslate()
  const inputId = useId()
  const errorId = useId()
  const submit = (event: React.SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault()
    onSubmit()
  }
  return (
    <>
      <form id={formId} noValidate onSubmit={submit} className="flex flex-col gap-2">
        <Label htmlFor={inputId} className="sr-only">
          {label}
        </Label>
        <Input
          id={inputId}
          value={typedWord}
          onChange={(event) => {
            onTypedWordChange(event.target.value)
          }}
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={error === null ? undefined : true}
          aria-describedby={error === null ? undefined : errorId}
          className="font-mono tracking-[0.1em]"
        />
        {error === null ? null : (
          <p id={errorId} role="alert" className="text-small font-semibold text-danger">
            {t('privacy.delete.failed', { reason: t(resolveRequestErrorId(error)) })}
          </p>
        )}
      </form>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-field bg-sunken px-3.5 py-3">
        <p className="text-small">{t('privacy.delete.export_first')}</p>
        <DownloadDataButton label={t('privacy.delete.export_first_action')} size="sm" />
      </div>
    </>
  )
}
