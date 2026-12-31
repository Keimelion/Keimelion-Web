'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { AuthAlert } from '@/features/auth/components/auth-alert'
import { AuthPasswordField, AuthTextField } from '@/features/auth/components/auth-fields'
import { STANDALONE_AUTH_LINK_CLASS_NAME } from '@/features/auth/components/auth-link-styles'
import { AuthSwitch } from '@/features/auth/components/auth-switch'
import { useLoginForm } from '@/features/auth/hooks/use-login-form'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface LoginFormProps {
  returnPath: string | null
  signupHref: string
}

export function LoginForm({ returnPath, signupHref }: LoginFormProps): React.JSX.Element {
  const t = useTranslate()
  const { form, submit, isPending } = useLoginForm(returnPath)
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <div className="flex flex-col gap-3.5">
          <AuthTextField
            control={form.control}
            name="email"
            type="email"
            label={t('auth.fields.email_label')}
            description={null}
            inputProps={{ autoComplete: 'email', disabled: isPending }}
          />
          <AuthPasswordField
            control={form.control}
            name="password"
            label={t('auth.fields.password_label')}
            description={null}
            inputProps={{ autoComplete: 'current-password', disabled: isPending }}
          />
        </div>
        <Link
          href={AppPaths.FORGOT_PASSWORD}
          className={cn(STANDALONE_AUTH_LINK_CLASS_NAME, 'mt-1.5 self-end')}
        >
          {t('auth.login.forgot_password')}
        </Link>
        <AuthAlert className="mb-3.5">{form.formState.errors.root?.server?.message}</AuthAlert>
        <Button type="submit" size="lg" className="w-full" isLoading={isPending}>
          {t('auth.login.submit')}
        </Button>
        <AuthSwitch
          question={t('auth.login.new_here')}
          href={signupHref}
          linkLabel={t('auth.login.create_account')}
        />
      </form>
    </Form>
  )
}
