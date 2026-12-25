'use client'

import type { UseFormReturn } from 'react-hook-form'
import { MailIcon } from '@/components/icons'
import { FormRootError } from '@/components/shared/form-root-error'
import { Form } from '@/components/ui/form'
import { AuthPasswordField, AuthTextField } from '@/features/auth/components/auth-fields'
import { DialogFormActions } from '@/features/profile/components/dialog-form-actions'
import type { ChangeEmailInput } from '@/features/profile/profile.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'

interface ChangeEmailFormProps {
  form: UseFormReturn<ChangeEmailInput>
  submit: (values: ChangeEmailInput) => void
  isPending: boolean
  currentEmail: string
  onCancel: () => void
}

export function ChangeEmailForm({
  form,
  submit,
  isPending,
  currentEmail,
  onCancel,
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
        <p className="text-sm wrap-anywhere text-muted-foreground max-lg:hidden">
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
          inputProps={{ autoComplete: 'email', disabled: isPending }}
        />
        <AuthPasswordField
          control={form.control}
          name="currentPassword"
          label={t('profile.email.password_label')}
          description={null}
          inputProps={{ autoComplete: 'current-password', disabled: isPending }}
        />
        <div className="flex gap-2.5 text-small max-lg:text-muted-foreground lg:rounded-field lg:bg-surface lg:px-3.5 lg:py-3">
          <MailIcon className="mt-0.5 size-4 shrink-0 max-lg:hidden" />
          <p>
            {translateRich('profile.email.link_note', {
              strong: (chunks) => (
                <strong className="lg:font-bold max-lg:font-normal">{chunks}</strong>
              ),
            })}
          </p>
        </div>
        <FormRootError message={form.formState.errors.root?.server?.message} />
        <DialogFormActions
          submitLabel={t('profile.email.submit')}
          isPending={isPending}
          onCancel={onCancel}
        />
      </form>
    </Form>
  )
}
