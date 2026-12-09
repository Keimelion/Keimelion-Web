'use client'

import { useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { AuthPasswordField } from '@/features/auth/components/auth-fields'
import { FormRootError } from '@/components/shared/form-root-error'
import { PasswordStrengthMeter } from '@/features/auth/components/password-strength-meter'
import { useChangePasswordForm } from '@/features/profile/hooks/use-change-password-form'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ChangePasswordFormProps {
  email: string
  onChanged: (() => void) | null
}

export function ChangePasswordForm({
  email,
  onChanged,
}: ChangePasswordFormProps): React.JSX.Element {
  const t = useTranslate()
  const { form, submit, isPending } = useChangePasswordForm({ email, onChanged })
  const newPassword = useWatch({ control: form.control, name: 'newPassword' })
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-3.5"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <div className="grid lg:grid-cols-2 lg:gap-4">
          <AuthPasswordField
            control={form.control}
            name="currentPassword"
            label={t('profile.password.current_label')}
            description={null}
            inputProps={{ autoComplete: 'current-password', disabled: isPending }}
          />
        </div>
        <div className="grid gap-3.5 lg:grid-cols-2 lg:items-start lg:gap-4">
          <AuthPasswordField
            control={form.control}
            name="newPassword"
            label={t('profile.password.new_label')}
            description={<PasswordStrengthMeter password={newPassword} />}
            inputProps={{ autoComplete: 'new-password', disabled: isPending }}
          />
          <AuthPasswordField
            control={form.control}
            name="confirmation"
            label={t('profile.password.confirmation_label')}
            description={null}
            inputProps={{ autoComplete: 'new-password', disabled: isPending }}
          />
        </div>
        <FormRootError message={form.formState.errors.root?.server?.message} />
        <Button type="submit" className="w-full lg:w-auto lg:self-start" isLoading={isPending}>
          {t('profile.password.submit')}
        </Button>
      </form>
    </Form>
  )
}
