'use client'

import type { UseFormReturn } from 'react-hook-form'
import { FormRootError } from '@/components/shared/form-root-error'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { AuthPasswordField, AuthTextField } from '@/features/auth/components/auth-fields'
import type { ChangeEmailInput } from '@/features/profile/profile.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'

interface ChangeEmailFormProps {
  form: UseFormReturn<ChangeEmailInput>
  submit: (values: ChangeEmailInput) => void
  isPending: boolean
  currentEmail: string
  isAddressFocused: boolean
}

export function ChangeEmailForm({
  form,
  submit,
  isPending,
  currentEmail,
  isAddressFocused,
}: ChangeEmailFormProps): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-3.5"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <p className="text-sm wrap-anywhere text-muted-foreground">
          {translateRich('profile.email.current', {
            email: currentEmail,
            strong: (chunks) => <strong className="text-ink">{chunks}</strong>,
          })}
        </p>
        <AuthTextField
          control={form.control}
          name="newEmail"
          type="email"
          label={t('profile.email.new_label')}
          description={null}
          inputProps={{ autoComplete: 'email', disabled: isPending, autoFocus: isAddressFocused }}
        />
        <AuthPasswordField
          control={form.control}
          name="currentPassword"
          label={t('profile.email.password_label')}
          description={t('profile.email.password_help')}
          inputProps={{ autoComplete: 'current-password', disabled: isPending }}
        />
        <FormRootError message={form.formState.errors.root?.server?.message} />
        <Button type="submit" className="w-full" isLoading={isPending}>
          {t('profile.email.submit')}
        </Button>
      </form>
    </Form>
  )
}
