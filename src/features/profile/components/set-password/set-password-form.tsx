'use client'

import { MIN_PASSWORD_LENGTH } from '@keimelion/sdk/schemas'
import { FormRootError } from '@/components/shared/form-root-error'
import { Form } from '@/components/ui/form'
import { AuthPasswordField } from '@/features/auth/components/auth-fields'
import { DialogFormActions } from '@/features/profile/components/dialog-form-actions'
import { useSetPasswordForm } from '@/features/profile/hooks/use-set-password-form'
import { useTranslate } from '@/lib/i18n/use-translate'

interface SetPasswordFormProps {
  email: string
  onSaved: () => void
  onCancel: () => void
}

export function SetPasswordForm({
  email,
  onSaved,
  onCancel,
}: SetPasswordFormProps): React.JSX.Element {
  const t = useTranslate()
  const { form, submit, isPending } = useSetPasswordForm(onSaved)
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-3.5"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
        <AuthPasswordField
          control={form.control}
          name="newPassword"
          label={t('profile.set_password.new_label')}
          description={t('profile.set_password.hint', { min: MIN_PASSWORD_LENGTH })}
          inputProps={{ autoComplete: 'new-password', disabled: isPending }}
        />
        <AuthPasswordField
          control={form.control}
          name="confirmation"
          label={t('profile.set_password.confirmation_label')}
          description={null}
          inputProps={{ autoComplete: 'new-password', disabled: isPending }}
        />
        <FormRootError message={form.formState.errors.root?.server?.message} />
        <DialogFormActions
          submitLabel={t('profile.set_password.submit')}
          isPending={isPending}
          onCancel={onCancel}
        />
      </form>
    </Form>
  )
}
