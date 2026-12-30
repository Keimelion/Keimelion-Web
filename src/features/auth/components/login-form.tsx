'use client'

import Link from 'next/link'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { AuthPasswordField, AuthTextField } from '@/features/auth/components/auth-fields'
import { FormRootError } from '@/components/shared/form-root-error'
import { STANDALONE_AUTH_LINK_CLASS_NAME } from '@/features/auth/components/auth-link-styles'
import { useLoginForm } from '@/features/auth/hooks/use-login-form'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface LoginFormProps {
  returnPath: string | null
  signupHref: string
  children: React.ReactNode
}

export function LoginForm({ returnPath, signupHref, children }: LoginFormProps): React.JSX.Element {
  const t = useTranslate()
  const { form, submit, isPending } = useLoginForm(returnPath)
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-3.5"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <div className="flex flex-col">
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
          >
            <Link
              href={AppPaths.FORGOT_PASSWORD}
              className={cn(STANDALONE_AUTH_LINK_CLASS_NAME, '-mt-1 self-end')}
            >
              {t('auth.login.forgot_password')}
            </Link>
          </AuthPasswordField>
        </div>
        <FormRootError message={form.formState.errors.root?.server?.message} />
        <Button type="submit" className="w-full" isLoading={isPending}>
          {t('auth.login.submit')}
        </Button>
        {children}
        <p className="text-center text-[15px] text-muted-foreground">
          {t('auth.login.new_here')}{' '}
          <Link href={signupHref} className={INLINE_LINK_CLASS_NAME}>
            {t('auth.login.create_account')}
          </Link>
        </p>
      </form>
    </Form>
  )
}
