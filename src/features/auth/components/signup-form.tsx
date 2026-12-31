'use client'

import { MIN_PASSWORD_LENGTH } from '@keimelion/sdk/schemas'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { AuthAlert } from '@/features/auth/components/auth-alert'
import { AuthPasswordField, AuthTextField } from '@/features/auth/components/auth-fields'
import { AuthSwitch } from '@/features/auth/components/auth-switch'
import { SignupTerms } from '@/features/auth/components/signup-terms'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import { useSignupForm } from '@/features/auth/hooks/use-signup-form'
import type { SignupFormReturn } from '@/features/auth/hooks/use-signup-form'
import { useTranslate } from '@/lib/i18n/use-translate'

interface SignupFormProps {
  loginHref: string
  returnPath: string | null
  legalDocuments: SignupLegalDocuments
}

export function SignupForm({
  loginHref,
  returnPath,
  legalDocuments,
}: SignupFormProps): React.JSX.Element {
  const t = useTranslate()
  const { form, submit, isPending } = useSignupForm(returnPath)
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <SignupFields form={form} isPending={isPending} />
        <AuthAlert className="mt-5">{form.formState.errors.root?.server?.message}</AuthAlert>
        <Button type="submit" size="lg" className="mt-5 mb-4 w-full" isLoading={isPending}>
          {t('auth.signup.submit')}
        </Button>
        <SignupTerms legalDocuments={legalDocuments} />
        <AuthSwitch
          question={t('auth.signup.have_account')}
          href={loginHref}
          linkLabel={t('auth.signup.log_in')}
        />
      </form>
    </Form>
  )
}

interface SignupFieldsProps {
  form: SignupFormReturn
  isPending: boolean
}

function SignupFields({ form, isPending }: SignupFieldsProps): React.JSX.Element {
  const t = useTranslate()
  const isPasswordRejected = form.formState.errors.password !== undefined
  return (
    <div className="flex flex-col gap-3.5">
      <AuthTextField
        control={form.control}
        name="username"
        type="text"
        label={t('auth.fields.username_label')}
        description={t('auth.fields.username_hint')}
        isOptional
        inputProps={{ autoComplete: 'username', disabled: isPending }}
      />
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
        description={
          isPasswordRejected ? null : t('auth.fields.password_hint', { min: MIN_PASSWORD_LENGTH })
        }
        inputProps={{ autoComplete: 'new-password', disabled: isPending }}
      />
    </div>
  )
}
