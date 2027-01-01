'use client'

import type { ExternalProvider } from '@keimelion/sdk/enums'
import Link from 'next/link'
import { MailIcon } from '@/components/icons'
import { FormRootError } from '@/components/shared/form-root-error'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { AuthPasswordField } from '@/features/auth/components/auth-fields'
import { STANDALONE_AUTH_LINK_CLASS_NAME } from '@/features/auth/components/auth-link-styles'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { useUnlinkProviderForm } from '@/features/profile/hooks/use-unlink-provider-form'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface UnlinkProviderFormProps {
  provider: ExternalProvider
  email: string
  onUnlinked: () => void
  onCancel: () => void
}

export function UnlinkProviderForm({
  provider,
  email,
  onUnlinked,
  onCancel,
}: UnlinkProviderFormProps): React.JSX.Element {
  const t = useTranslate()
  const { form, submit, isPending } = useUnlinkProviderForm(provider, onUnlinked)
  const { name } = EXTERNAL_PROVIDER_DETAILS[provider]
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-3.5"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <p className="flex items-center gap-2.5 rounded-field bg-surface px-4 py-3 font-bold">
          <MailIcon className="size-[18px] shrink-0" />
          <span className="min-w-0 wrap-anywhere">{email}</span>
        </p>
        <div className="flex flex-col">
          <AuthPasswordField
            control={form.control}
            name="currentPassword"
            label={t('profile.unlink.password_label')}
            description={null}
            inputProps={{ autoComplete: 'current-password', disabled: isPending }}
          />
          <Link href={AppPaths.FORGOT_PASSWORD} className={STANDALONE_AUTH_LINK_CLASS_NAME}>
            {t('profile.unlink.forgot_password')}
          </Link>
        </div>
        <p className="text-small text-muted-foreground">
          {t('profile.unlink.note', { provider: name })}
        </p>
        <FormRootError message={form.formState.errors.root?.server?.message} />
        <div className="flex flex-col-reverse gap-2.5 lg:mt-1.5 lg:flex-row lg:justify-end">
          <Button variant="ghost" className="lg:min-h-9 lg:px-3.5 lg:text-sm" onClick={onCancel}>
            {t('profile.unlink.keep')}
          </Button>
          <Button
            type="submit"
            variant="danger"
            className="lg:min-h-9 lg:px-3.5 lg:text-sm"
            isLoading={isPending}
          >
            {t('profile.unlink.submit', { provider: name })}
          </Button>
        </div>
      </form>
    </Form>
  )
}
