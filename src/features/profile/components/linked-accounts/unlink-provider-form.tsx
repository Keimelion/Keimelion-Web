'use client'

import type { ExternalProvider } from '@keimelion/sdk/enums'
import { FormRootError } from '@/components/shared/form-root-error'
import { Form } from '@/components/ui/form'
import { AuthPasswordField } from '@/features/auth/components/auth-fields'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { DialogFormActions } from '@/features/profile/components/dialog-form-actions'
import { useUnlinkProviderForm } from '@/features/profile/hooks/use-unlink-provider-form'
import { useTranslate } from '@/lib/i18n/use-translate'

interface UnlinkProviderFormProps {
  provider: ExternalProvider
  onUnlinked: () => void
  onCancel: () => void
}

export function UnlinkProviderForm({
  provider,
  onUnlinked,
  onCancel,
}: UnlinkProviderFormProps): React.JSX.Element {
  const t = useTranslate()
  const { form, submit, isPending } = useUnlinkProviderForm(provider, onUnlinked)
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
          label={t('profile.unlink.password_label')}
          description={null}
          inputProps={{ autoComplete: 'current-password', disabled: isPending }}
        />
        <FormRootError message={form.formState.errors.root?.server?.message} />
        <DialogFormActions
          submitLabel={t('profile.unlink.submit', {
            provider: EXTERNAL_PROVIDER_DETAILS[provider].name,
          })}
          submitVariant="danger"
          isPending={isPending}
          onCancel={onCancel}
        />
      </form>
    </Form>
  )
}
