'use client'

import { Form } from '@/components/ui/form'
import { AuthPasswordField } from '@/features/auth/components/auth-fields'
import { FormRootError } from '@/components/shared/form-root-error'
import { NewPasswordField } from '@/features/auth/components/new-password-field'
import { DialogFormActions } from '@/features/profile/components/dialog-form-actions'
import { useChangePasswordForm } from '@/features/profile/hooks/use-change-password-form'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ChangePasswordFormProps {
  email: string
  onChanged: () => void
  onCancel: () => void
}

export function ChangePasswordForm({
  email,
  onChanged,
  onCancel,
}: ChangePasswordFormProps): React.JSX.Element {
  const t = useTranslate()
  const { form, submit, isPending } = useChangePasswordForm({ email, onChanged })
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-3.5"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <AuthPasswordField
          control={form.control}
          name="currentPassword"
          label={t('profile.password.current_label')}
          description={null}
          inputProps={{ autoComplete: 'current-password', disabled: isPending }}
        />
        <NewPasswordField
          control={form.control}
          name="newPassword"
          label={t('profile.password.new_label')}
          isDisabled={isPending}
        />
        <AuthPasswordField
          control={form.control}
          name="confirmation"
          label={t('profile.password.confirmation_label')}
          description={null}
          inputProps={{ autoComplete: 'new-password', disabled: isPending }}
        />
        <FormRootError message={form.formState.errors.root?.server?.message} />
        <DialogFormActions
          submitLabel={t('profile.password.submit')}
          isPending={isPending}
          onCancel={onCancel}
        />
      </form>
    </Form>
  )
}
